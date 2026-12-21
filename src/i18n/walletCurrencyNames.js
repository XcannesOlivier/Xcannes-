export function getWalletCurrencyNames(locale = "en") {
  if (locale === "en") return {};

  // Resolve names on the server so the browser renders the same names during hydration.
  const locales = locale === "wuu" ? ["wuu", "zh-CN", "en"] : [locale, "en"];
  const names = new Intl.DisplayNames(locales, { type: "currency", fallback: "none" });
  const codes = [...new Set([...Intl.supportedValuesOf("currency"), "CNH", "BYR", "SDD"])];
  return Object.fromEntries(codes.flatMap((code) => {
    const name = names.of(code);
    return name ? [[code, name]] : [];
  }));
}
