const variantSuffix = /_(?:ordinal_)?(?:zero|one|two|few|many|other)$/;

export function selectPageTranslationProps({ initialLocale, initialI18nStore }, keys) {
  const selected = new Set(keys);
  const resources = Object.fromEntries(
    Object.entries(initialI18nStore).map(([locale, { common }]) => [
      locale,
      {
        common: Object.fromEntries(Object.entries(common).filter(([key]) =>
          selected.has(key) || selected.has(key.replace(variantSuffix, "")),
        )),
      },
    ]),
  );

  return {
    // Keep these resources out of the shared next-i18next instance.
    // Server-side clones must still be able to load complete catalogs.
    _nextI18Next: { initialLocale, ns: [] },
    pageTranslations: { initialLocale, ns: ["common"], initialI18nStore: resources },
  };
}
