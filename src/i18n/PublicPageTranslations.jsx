import React, { useContext, useMemo } from "react";
import { createInstance } from "i18next";
import { I18nContext } from "next-i18next";
import nextI18NextConfig from "../../next-i18next.config";

export function usePageTranslationContext(translations) {
  const inherited = useContext(I18nContext);
  const context = useMemo(() => {
    if (!translations) return null;
    const instance = createInstance();
    const { defaultNS, fallbackLng, postProcess, use } = nextI18NextConfig;

    for (const plugin of use) {
      instance.use(plugin);
    }

    // Render with the same catalog snapshot that Next.js sends to the browser.
    instance.init({
      lng: translations.initialLocale,
      resources: translations.initialI18nStore,
      ns: translations.ns,
      defaultNS,
      fallbackLng,
      postProcess,
      load: "currentOnly",
      initAsync: false,
      interpolation: { escapeValue: false },
      react: { useSuspense: false },
    });

    return { i18n: instance, defaultNS };
  }, [translations]);

  return context ?? inherited;
}

export default function PublicPageTranslations({ translations, children }) {
  const context = usePageTranslationContext(translations);
  return <I18nContext.Provider value={context}>{children}</I18nContext.Provider>;
}
