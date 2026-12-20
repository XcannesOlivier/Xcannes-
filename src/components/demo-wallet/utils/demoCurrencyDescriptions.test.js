import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import config from "../../../../next-i18next.config";
import { DEMO_RATES_USD_PER_UNIT } from "../DemoWalletModel";
import { DemoCurrencyNamesContext, getDemoCurrencyNames, useDemoCurrencyDescription } from "./demoCurrencyDescriptions";

it("provides display names for every demo currency in all 47 locales", () => {
  expect(config.i18n.locales).toHaveLength(47);
  for (const locale of config.i18n.locales) {
    const names = getDemoCurrencyNames(locale);
    for (const code of Object.keys(DEMO_RATES_USD_PER_UNIT)) {
      if (code === "RLUSD") continue;
      expect(names[code], `${locale}/${code}`).toBeTruthy();
      expect(names[code], `${locale}/${code}`).not.toBe(code);
    }
  }
  expect(getDemoCurrencyNames("es")).toMatchObject({
    CHF: "franco suizo",
    GBP: "libra esterlina",
    CAD: "dólar canadiense",
    JPY: "yen japonés",
  });
});

it("uses the server-provided names and preserves the demo's USD display for RLUSD", () => {
  function CurrencyLabels() {
    const describe = useDemoCurrencyDescription();
    return [describe("CHF"), describe("RLUSD"), describe("XRP") ?? "XRP"].join(" · ");
  }
  const value = JSON.parse(JSON.stringify(getDemoCurrencyNames("es")));
  const content = createElement(DemoCurrencyNamesContext.Provider, { value }, createElement(CurrencyLabels));
  expect(renderToStaticMarkup(content)).toBe("franco suizo · dólar estadounidense · XRP");
});
