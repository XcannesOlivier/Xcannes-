import { selectPageTranslationProps } from "@/i18n/selectPageTranslationProps";

export const CONTACT_TRANSLATION_KEYS = [
  "contact_back_home",
  "contact_intro_title",
  "contact_intro_accent",
  "contact_title",
  "contact_subtitle",
  "contact_form_title",
  "contact_form_name",
  "contact_form_name_placeholder",
  "contact_form_email",
  "contact_form_email_placeholder",
  "contact_form_message",
  "contact_form_message_placeholder",
  "contact_form_send",
  "contact_form_sending",
  "contact_form_success_title",
  "contact_form_success_text",
  "contact_form_error_title",
  "contact_form_error_text",
  "contact_form_temporarily_unavailable",
  "ui_contact_xcannes_0ab0a4c3d1",
  "contact_meta_description",
  "seo_default_title",
  "seo_default_description",
  "seo_financial_service_type",
];

export function contactI18nProps(locale, english, localized) {
  const initialI18nStore = { en: { common: english } };
  if (locale !== "en") initialI18nStore[locale] = { common: localized };
  const { _nextI18Next, pageTranslations } = selectPageTranslationProps(
    { initialLocale: locale, initialI18nStore },
    CONTACT_TRANSLATION_KEYS,
  );
  return { _nextI18Next, contactTranslations: pageTranslations };
}

