import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createInstance } from "i18next";
import { appWithTranslation } from "next-i18next";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import config from "../../next-i18next.config";
import sourceAudit from "../../scripts/i18n/source.cjs";
import usage from "../../scripts/i18n/usage.json";
import { getPageTranslations } from "./getPageTranslations";
import { DISCLAIMER_TRANSLATION_KEYS, NOT_FOUND_TRANSLATION_KEYS } from "./secondaryPageTranslationKeys";
import { selectPageTranslationProps } from "./selectPageTranslationProps";

const readCatalog = (locale) =>
  JSON.parse(readFileSync(new URL(`../../public/locales/${locale}/common.json`, import.meta.url), "utf8"));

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

const pages = [
  { route: "/disclaimer", keys: DISCLAIMER_TRANSLATION_KEYS, entry: "src/pages/disclaimer.jsx" },
  { route: "/404", keys: NOT_FOUND_TRANSLATION_KEYS, entry: "src/pages/404.jsx" },
];

it("includes every translation used by the pages and their imported components", () => {
  const root = fileURLToPath(new URL("../../", import.meta.url));
  const { records, errors } = sourceAudit.scanSource(root, usage);
  for (const { entry, keys, route } of pages) {
    const files = new Set();
    const pending = [entry];
    const used = new Set();
    while (pending.length) {
      const file = pending.pop();
      if (files.has(file)) continue;
      files.add(file);
      const record = records.get(file);
      pending.push(...record.imports);
      for (const call of [...record.calls, ...record.reads]) {
        const resolved = call.keys ?? usage.dynamicRules[file]?.[call.expression];
        expect(resolved, `${file}:${call.line} ${call.expression}`).toBeDefined();
        for (const key of resolved) used.add(key);
      }
    }
    expect(errors.filter(({ file }) => files.has(file)), route).toEqual([]);
    expect(used, route).toEqual(new Set(keys));
  }
}, 60_000);

describe.each(pages)("$route", ({ keys }) => {
  it("keeps the same translations and fallback in all 47 locales", () => {
    const english = readCatalog("en");
    expect(config.i18n.locales).toHaveLength(47);
    for (const locale of config.i18n.locales) {
      const localized = locale === "en" ? english : readCatalog(locale);
      const initialI18nStore = { en: { common: english }, [locale]: { common: localized } };
      const { _nextI18Next, pageTranslations } = selectPageTranslationProps(
        { initialLocale: locale, initialI18nStore },
        keys,
      );
      expect(_nextI18Next).toEqual({ initialLocale: locale, ns: [] });
      expect(pageTranslations.initialI18nStore.en.common.nav_sign_in).toBeUndefined();
      const full = translator(locale, initialI18nStore);
      const scoped = translator(locale, pageTranslations.initialI18nStore);
      for (const key of keys) {
        const fallback = { defaultValue: "fallback fixture" };
        expect(scoped.t(key, fallback), `${locale}/${key}`).toBe(full.t(key, fallback));
      }
    }
  });
});

it("loads full catalogs for other pages after rendering a scoped page first", async () => {
  const app = appWithTranslation(() => null, config);
  const english = readCatalog("en");
  const french = readCatalog("fr");
  const initialI18nStore = { en: { common: english }, fr: { common: french } };
  const pageProps = selectPageTranslationProps({ initialLocale: "fr", initialI18nStore }, NOT_FOUND_TRANSLATION_KEYS);
  renderToString(createElement(app, { pageProps }));

  const { _nextI18Next } = await getPageTranslations("fr", ["common"]);
  expect(_nextI18Next.initialI18nStore).toEqual(initialI18nStore);
});
