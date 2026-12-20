import { expect, it } from "vitest";
import config from "../../../../next-i18next.config";
import { getDemoNavigationLabels } from "./demoNavigationLabels";

it("localizes the banking and scanner labels in all 47 demo locales", () => {
  expect(config.i18n.locales).toHaveLength(47);
  const english = getDemoNavigationLabels("en");
  for (const locale of config.i18n.locales) {
    const labels = getDemoNavigationLabels(locale);
    expect(labels.bank.trim(), locale).not.toBe("");
    expect(labels.scan.trim(), locale).not.toBe("");
    if (locale !== "en") expect(labels, locale).not.toBe(english);
    if (locale.startsWith("ar-")) expect(labels, locale).toBe(getDemoNavigationLabels("ar"));
  }
  expect(getDemoNavigationLabels("fr")).toEqual({ bank: "Banque", scan: "Scanner" });
  expect(getDemoNavigationLabels("es")).toEqual({ bank: "Banco", scan: "Escanear" });
  expect(getDemoNavigationLabels("unsupported")).toBe(english);
});
