import { expect, it } from "vitest";
import { buildDefaultDemoState } from "../DemoWalletModel";
import { formatDemoActivityDateTime, formatDemoCurrencySymbol, formatDemoNumber } from "./demoLocaleFormatting";
import { formatMoney, formatUnits } from "./demoWalletHelpers";

const regionalLocales = ["lb", "rm-CH", "is-IS"];

it("uses a fixed Chinese formatting locale for Wu amounts and activity dates", () => {
  expect(formatMoney("wuu", 1000, "USD")).toBe("1,000.00 $");
  expect(formatUnits("wuu", 1234.567)).toBe("1,234.57");
  expect(formatDemoCurrencySymbol("wuu", "CNY")).toBe(formatDemoCurrencySymbol("zh-CN", "CNY"));
  const when = new Date(Date.UTC(2026, 11, 20, 9, 5));
  expect(formatDemoActivityDateTime("wuu", when, false)).toEqual(formatDemoActivityDateTime("zh-CN", when, false));
});

it.each(regionalLocales)("matches the regional number and currency formats for %s", (locale) => {
  const options = { minimumFractionDigits: 2, maximumFractionDigits: 2 };
  const native = new Intl.NumberFormat(locale, options);
  for (const value of [-1234567.895, -0.005, -0, 0, 0.005, 999.999, 1000, 1234567.891]) {
    expect(formatDemoNumber(locale, value, options)).toBe(native.format(value));
  }

  for (const currency of ["USD", "EUR", "CHF", "JPY", "TWD", "DKK", "ISK", "NOK", "SEK"]) {
    const nativeSymbol = new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      currencyDisplay: "narrowSymbol",
    }).formatToParts(0).find(({ type }) => type === "currency").value;
    expect(formatDemoCurrencySymbol(locale, currency)).toBe(nativeSymbol);
  }
});

it.each(regionalLocales)("uses regional date and time labels at midnight and throughout the year for %s", (locale) => {
  const date = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone: "UTC" });
  const time = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "UTC" });
  for (let month = 0; month < 12; month++) {
    const when = new Date(Date.UTC(2026, month, 1, 0, 5));
    expect(formatDemoActivityDateTime(locale, when, false)).toEqual({
      date: date.format(when),
      time: time.format(when),
    });
  }
});

it("uses the transmitted reference time instead of the runtime clock for demo history", () => {
  const reference = Date.UTC(2026, 11, 31, 23, 59, 59);
  const history = (anchor) => buildDefaultDemoState(anchor).events.map(({ id, ...movement }) => movement);
  const initialHistory = history(reference);
  expect(initialHistory.length).toBeGreaterThan(0);
  expect(history(reference)).toEqual(initialHistory);
  expect(history(reference + 1000)).not.toEqual(initialHistory);
});
