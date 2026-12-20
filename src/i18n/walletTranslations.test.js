import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createInstance } from "i18next";
import { appWithTranslation, I18nContext, useTranslation } from "next-i18next";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { beforeAll, expect, it, vi } from "vitest";
import config from "../../next-i18next.config";
import sourceAudit from "../../scripts/i18n/source.cjs";
import usage from "../../scripts/i18n/usage.json";
import { getPageTranslations } from "./getPageTranslations";
import { getWalletPageTranslations } from "./getWalletPageTranslations";
import { usePageTranslationContext } from "./PublicPageTranslations";
import { WALLET_TRANSLATION_KEYS } from "./walletTranslationKeys";

const readCatalog = (locale) =>
  JSON.parse(readFileSync(new URL(`../../public/locales/${locale}/common.json`, import.meta.url), "utf8"));

const used = new Set();
const counted = new Set();

beforeAll(() => {
  const root = fileURLToPath(new URL("../../", import.meta.url));
  const { records, errors } = sourceAudit.scanSource(root, usage);
  const files = new Set();
  const pending = ["src/pages/wallet.jsx", "src/pages/_app.jsx"];
  while (pending.length) {
    const file = pending.pop();
    if (files.has(file)) continue;
    files.add(file);
    const record = records.get(file);
    pending.push(...record.imports);
    for (const call of [...record.calls, ...record.reads]) {
      const label = `${file}:${call.line} ${call.expression}`;
      const manual = usage.dynamicRules[file]?.[call.expression];
      expect(call.keys ?? manual, label).toBeDefined();
      expect(call.namespace ?? "common", label).toBe("common");
      for (const input of [...(call.keys ?? []), ...(manual ?? [])]) {
        const key = input.replace(/^common:/, "");
        expect(key, label).not.toContain(":");
        used.add(key);
        if (call.count) counted.add(key);
      }
    }
  }
  expect(errors.filter(({ file }) => files.has(file))).toEqual([]);
}, 60_000);

function translator(locale, resources, load) {
  const instance = createInstance();
  for (const plugin of config.use) instance.use(plugin);
  instance.init({
    lng: locale,
    resources,
    ns: ["common"],
    defaultNS: config.defaultNS,
    fallbackLng: config.fallbackLng,
    postProcess: config.postProcess,
    load,
    initAsync: false,
    interpolation: { escapeValue: false },
  });
  return instance;
}

it("accounts for every imported wallet and global translation", () => {
  expect(new Set(WALLET_TRANSLATION_KEYS)).toEqual(new Set([...used, "buy", "sell"]));
  expect(used.has("wallet_relay_title_sign")).toBe(true);
  expect(counted.has("ui_transactions_count_short")).toBe(true);
});

it("keeps the same catalog resolution for each key in the 47 locales", async () => {
  vi.stubEnv("XCANNES_WALLET_FULL_TRANSLATIONS", "0");
  try {
    expect(config.i18n.locales).toHaveLength(47);
    const en = readCatalog("en");
    for (const locale of config.i18n.locales) {
      const { _nextI18Next, walletTranslations } = await getWalletPageTranslations(locale);
      expect(_nextI18Next).toEqual({ initialLocale: locale, ns: [] });
      expect(walletTranslations.initialLocale).toBe(locale);
      const resources = walletTranslations.initialI18nStore;
      expect(Object.keys(resources).sort()).toEqual([...new Set([locale, "en"])].sort());
      expect(resources.en.common.home_hero_title_line_one).toBeUndefined();

      const full = translator(locale, { en: { common: en }, [locale]: { common: readCatalog(locale) } }, "all");
      const scoped = translator(locale, resources, "currentOnly");
      for (const key of used) {
        const options = {
          defaultValue: "fixture default value", returnDetails: true, returnObjects: true,
          amount: "42.35", currency: "USD", partner: "Fixture Partner", detail: "Fixture Detail",
        };
        expect(scoped.t(key, options), `${locale}/${key}`).toEqual(full.t(key, options));
        if (counted.has(key)) {
          for (const count of [0, 1, 2, 3, 5, 11, 21, 101, 1.5]) {
            expect(scoped.t(key, { ...options, count }), `${locale}/${key}/${count}`)
              .toEqual(full.t(key, { ...options, count }));
          }
        }
      }
    }
  } finally {
    vi.unstubAllEnvs();
  }
}, 60_000);

it("keeps simultaneous scoped responses isolated and restores full catalogs with the server switch", async () => {
  const Translated = ({ label }) => {
    const { t } = useTranslation("common");
    return createElement("span", null, t(label));
  };
  const App = appWithTranslation(function TestApp({ pageProps }) {
    const context = usePageTranslationContext(pageProps.walletTranslations);
    return createElement(I18nContext.Provider, { value: context }, createElement(Translated, { label: pageProps.label }));
  }, config);
  const render = (pageProps, label) => renderToString(createElement(App, { pageProps: { ...pageProps, label } }));

  try {
    vi.stubEnv("XCANNES_WALLET_FULL_TRANSLATIONS", "0");
    const locales = ["ar", "fr", "ja", "es", "en"];
    const scoped = await Promise.all(locales.map(getWalletPageTranslations));
    for (const [index, pageProps] of scoped.entries()) {
      const label = "wallet_relay_title_sign";
      expect(render(pageProps, label)).toContain(readCatalog(locales[index])[label]);
      expect(pageProps._nextI18Next.initialI18nStore).toBeUndefined();
    }

    const complete = await getPageTranslations("fr", ["common"]);
    expect(complete._nextI18Next.initialI18nStore).toEqual({ en: { common: readCatalog("en") }, fr: { common: readCatalog("fr") } });
    vi.stubEnv("XCANNES_WALLET_FULL_TRANSLATIONS", "1");
    const restored = await getWalletPageTranslations("fr");
    expect(restored).toEqual(complete);
    expect(restored.walletTranslations).toBeUndefined();
    expect(render(restored, "home_hero_title_line_one")).toContain(readCatalog("fr").home_hero_title_line_one);
  } finally {
    vi.unstubAllEnvs();
  }
}, 60_000);
