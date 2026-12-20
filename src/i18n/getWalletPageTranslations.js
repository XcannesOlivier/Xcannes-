import { getPageTranslations } from "./getPageTranslations";
import { selectPageTranslationProps } from "./selectPageTranslationProps";
import { WALLET_TRANSLATION_KEYS } from "./walletTranslationKeys";

// Retain the object if a locale stores dotted keys as nested translations.
const catalogRoots = [...new Set(WALLET_TRANSLATION_KEYS.flatMap((key) => [key, key.split(".")[0]]))];

export async function getWalletPageTranslations(locale) {
  const full = await getPageTranslations(locale, ["common"]);
  const translations = full._nextI18Next;
  if (process.env.XCANNES_WALLET_FULL_TRANSLATIONS === "1"
    || !translations?.initialI18nStore?.[translations.initialLocale]?.common
    || !translations.initialI18nStore.en?.common) {
    return full;
  }

  const { _nextI18Next, pageTranslations: walletTranslations } = selectPageTranslationProps(translations, catalogRoots);
  return { ...full, _nextI18Next, walletTranslations };
}
