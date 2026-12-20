import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createInstance } from "i18next";
import { appWithTranslation } from "next-i18next";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { beforeAll, expect, it } from "vitest";
import config from "../../next-i18next.config";
import sourceAudit from "../../scripts/i18n/source.cjs";
import usage from "../../scripts/i18n/usage.json";
import { getPageTranslations } from "./getPageTranslations";
import { HOME_TRANSLATION_KEYS } from "./homeTranslationKeys";
import { selectPageTranslationProps } from "./selectPageTranslationProps";

const readCatalog = (locale) =>
  JSON.parse(readFileSync(new URL(`../../public/locales/${locale}/common.json`, import.meta.url), "utf8"));

const translationKeys = new Set();
const countedKeys = new Set();

beforeAll(() => {
  const root = fileURLToPath(new URL("../../", import.meta.url));
  const { records, errors } = sourceAudit.scanSource(root, usage);
  const files = new Set();
  const pending = ["src/pages/index.jsx"];
  while (pending.length) {
    const file = pending.pop();
    if (files.has(file)) continue;
    files.add(file);
    const record = records.get(file);
    pending.push(...record.imports);
    for (const call of record.calls) {
      const resolved = call.keys ?? usage.dynamicRules[file]?.[call.expression];
      expect(resolved, `${file}:${call.line} ${call.expression}`).toBeDefined();
      expect(call.namespace ?? "common", `${file}:${call.line}`).toBe("common");
      for (const key of resolved) {
        translationKeys.add(key.replace(/^common:/, ""));
        if (call.count) countedKeys.add(key.replace(/^common:/, ""));
      }
    }
  }
  expect(errors.filter(({ file }) => files.has(file))).toEqual([]);
}, 60_000);

function translator(locale, resources) {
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

it("includes the catalog roots for the homepage and every imported demo component", () => {
  const english = readCatalog("en");
  const french = readCatalog("fr");
  const roots = new Set([...translationKeys].map((key) =>
    Object.hasOwn(english, key) || Object.hasOwn(french, key) ? key : key.split(".")[0],
  ));
  expect(new Set(HOME_TRANSLATION_KEYS)).toEqual(roots);
});

it("preserves translations, nested objects, plurals and English fallback in all 47 locales", () => {
  const english = readCatalog("en");
  expect(config.i18n.locales).toHaveLength(47);
  for (const locale of config.i18n.locales) {
    const localized = locale === "en" ? english : readCatalog(locale);
    const initialI18nStore = { en: { common: english }, [locale]: { common: localized } };
    const { _nextI18Next, pageTranslations } = selectPageTranslationProps(
      { initialLocale: locale, initialI18nStore },
      HOME_TRANSLATION_KEYS,
    );
    expect(_nextI18Next).toEqual({ initialLocale: locale, ns: [] });
    for (const [language, { common }] of Object.entries(pageTranslations.initialI18nStore)) {
      expect(Object.hasOwn(common, "wallet.reconciliation.title")).toBe(false);
      for (const key of HOME_TRANSLATION_KEYS) {
        expect(common[key], `${language}/${key}`).toEqual(initialI18nStore[language].common[key]);
      }
    }
    const full = translator(locale, initialI18nStore);
    const scoped = translator(locale, pageTranslations.initialI18nStore);
    for (const key of translationKeys) {
      const options = { defaultValue: "fallback fixture", returnObjects: true };
      expect(scoped.t(key, options), `${locale}/${key}`).toEqual(full.t(key, options));
      if (countedKeys.has(key)) {
        for (const count of [0, 1, 2, 3, 5, 11, 1.5]) {
          expect(scoped.t(key, { ...options, count }), `${locale}/${key}/${count}`)
            .toEqual(full.t(key, { ...options, count }));
        }
      }
    }
  }
}, 60_000);

it("still loads complete wallet catalogs after rendering the homepage shell first", async () => {
  const english = readCatalog("en");
  const arabic = readCatalog("ar");
  const pageProps = selectPageTranslationProps(
    { initialLocale: "en", initialI18nStore: { en: { common: english } } },
    HOME_TRANSLATION_KEYS,
  );
  const app = appWithTranslation(() => null, config);
  renderToString(createElement(app, { pageProps }));
  const { _nextI18Next } = await getPageTranslations("ar", ["common"]);
  expect(_nextI18Next.initialI18nStore).toEqual({ en: { common: english }, ar: { common: arabic } });
});
