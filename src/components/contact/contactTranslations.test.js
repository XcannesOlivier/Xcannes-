import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { parse } from "@babel/parser";
import { createInstance } from "i18next";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { appWithTranslation } from "next-i18next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { expect, it } from "vitest";
import config from "../../../next-i18next.config";
import {
  CONTACT_TRANSLATION_KEYS,
  contactI18nProps,
} from "./contactTranslations";

const traverse = createRequire(import.meta.url)("@babel/traverse").default;
const readCatalog = (locale) =>
  JSON.parse(readFileSync(new URL(`../../../public/locales/${locale}/common.json`, import.meta.url), "utf8"));

function createTranslation(locale, resources) {
  const instance = createInstance();
  for (const plugin of config.use) instance.use(plugin);
  instance.init({
    lng: locale,
    ns: ["common"],
    defaultNS: "common",
    fallbackLng: config.fallbackLng,
    load: "currentOnly",
    initAsync: false,
    interpolation: { escapeValue: false },
    postProcess: config.postProcess,
    resources,
  });
  return instance;
}

it("covers every translation call in Contact and its shared SEO component", () => {
  const files = ["src/pages/contact.jsx", "src/components/layout/SEOHead.jsx"];
  const keys = new Set();
  for (const file of files) {
    const source = readFileSync(new URL(`../../../${file}`, import.meta.url), "utf8");
    const tree = parse(source, { sourceType: "module", plugins: ["jsx"] });
    traverse(tree, {
      CallExpression({ node }) {
        if (node.callee.type !== "Identifier" || node.callee.name !== "t") return;
        const [key] = node.arguments;
        expect(key?.type, file).toBe("StringLiteral");
        keys.add(key.value);
      },
    });
  }
  expect(keys).toEqual(new Set(CONTACT_TRANSLATION_KEYS));
});

it("preserves Contact's translations and the English fallback for all 47 locales", () => {
  const english = readCatalog("en");
  expect(config.i18n.locales).toHaveLength(47);
  for (const locale of config.i18n.locales) {
    const localized = locale === "en" ? english : readCatalog(locale);
    const { _nextI18Next, contactTranslations } = contactI18nProps(locale, english, localized);
    expect(_nextI18Next).toEqual({ initialLocale: locale, ns: [] });
    expect(Object.keys(contactTranslations.initialI18nStore)).toEqual(locale === "en" ? ["en"] : ["en", locale]);
    for (const resource of Object.values(contactTranslations.initialI18nStore)) {
      expect(resource.common.nav_sign_in).toBeUndefined();
    }
    const original = createTranslation(locale, { en: { common: english }, [locale]: { common: localized } });
    const filtered = createTranslation(locale, contactTranslations.initialI18nStore);
    for (const key of CONTACT_TRANSLATION_KEYS) {
      expect(filtered.t(key), `${locale}/${key}`).toBe(original.t(key));
      const noFallback = { fallbackLng: false, defaultValue: "" };
      expect(filtered.t(key, noFallback), `${locale}/${key} sans repli`).toBe(original.t(key, noFallback));
    }
  }
});

it("retains empty strings, interpolation and locale-specific plural variants", () => {
  const english = { contact_intro_title: "Contact", contact_form_name: "Name", unrelated: "Excluded" };
  const arabic = {
    contact_intro_title: "",
    contact_form_name_two: "{{count}} اسمان",
    contact_form_name_ordinal_other: "{{count}} اسم",
  };
  const { contactTranslations: { initialI18nStore } } = contactI18nProps("ar", english, arabic);
  const filtered = createTranslation("ar", initialI18nStore);
  expect(filtered.t("contact_intro_title")).toBe("");
  expect(filtered.t("contact_form_name", { count: 2 })).toBe("2 اسمان");
  expect(filtered.t("contact_form_name", { count: 3, ordinal: true })).toBe("3 اسم");
  expect(filtered.t("contact_form_name")).toBe("Name");
  expect(Object.hasOwn(initialI18nStore.en.common, "unrelated")).toBe(false);
});

it("keeps the full common namespace available when a server process renders Contact first", async () => {
  const app = appWithTranslation(() => null, config);
  const english = readCatalog("en");
  const french = readCatalog("fr");
  renderToString(createElement(app, { pageProps: contactI18nProps("fr", english, french) }));

  const { _nextI18Next } = await serverSideTranslations("fr", ["common"], config, ["en"]);
  expect(_nextI18Next.initialI18nStore.fr.common).toEqual(french);
  expect(_nextI18Next.initialI18nStore.en.common).toEqual(english);
});
