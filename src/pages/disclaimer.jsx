import Head from "next/head";
import Link from "next/link";
import { useTranslation } from "next-i18next";
import PublicPageTranslations from "@/i18n/PublicPageTranslations";
import { getPageTranslations } from "@/i18n/getPageTranslations";
import { DISCLAIMER_TRANSLATION_KEYS } from "@/i18n/secondaryPageTranslationKeys";
import { selectPageTranslationProps } from "@/i18n/selectPageTranslationProps";

export default function Disclaimer({ pageTranslations }) {
  return (
    <PublicPageTranslations translations={pageTranslations}>
      <DisclaimerContent />
    </PublicPageTranslations>
  );
}

function DisclaimerContent() {
  const { t } = useTranslation("common");

  const companyName = "XCANNES LLC";
  const companyLocation = "Delaware, USA";
  const contactEmail = "contact@xcannes.com";
  const sections = [
    {
      anchor: "terms",
      icon: "📋",
      title: t("legal_public_wallet_heading"),
      content: [
        t("legal_public_wallet"),
        t("legal_public_currency_lines"),
        t("legal_public_providers"),
      ],
    },
    {
      anchor: "privacy",
      icon: "🔒",
      title: t("legal_public_privacy"),
      content: [t("legal_public_data"), t("legal_public_chain")],
    },
    {
      anchor: "cookies",
      icon: "⚙️",
      title: t("legal_public_cookies"),
      content: [t("legal_public_storage")],
    },
  ];

  return (
    <>
      <Head>
        <title>{t("legal_public_title") + " – XCANNES"}</title>
        <meta
          name="description"
          content={t("legal_public_intro")}
        />

        <meta name="robots" content="index, follow" />
      </Head>

      <div className="min-h-screen bg-xcannes-background py-16 px-6">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="text-center mb-16">
            <p className="text-sm uppercase tracking-widest text-xcannes-green mb-3 font-light">{t("ui_legal_documentation_781292209b", "Legal Documentation")}

            </p>
            <h1 className="text-4xl md:text-5xl font-orbitron font-bold text-white mb-4">{t("legal_public_title")}

            </h1>
            <p className="text-lg text-white/60 max-w-2xl mx-auto mb-6">{t("legal_public_intro")}


            </p>
            <div className="flex items-center justify-center gap-6 text-sm text-white/40 flex-wrap">
              <span>{t("legal_public_draft")}</span>
            </div>
          </div>

          {/* ============= SECTION 1: LLC INFORMATION ============= */}
          <div id="legal-notice" className="mb-16">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-orbitron font-bold text-white mb-3">{t("legal_public_company")}

              </h2>
            </div>

            <div className="grid gap-6">
              {/* Company Card */}
              <div className="bg-black/40 backdrop-blur-sm border border-xcannes-green/30 rounded-xl overflow-hidden">
                <div className="bg-xcannes-green/10 border-b border-xcannes-green/30 p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-xcannes-green/20 flex items-center justify-center">
                      <span className="text-3xl">🏢</span>
                    </div>
                    <div>
                      <h3 className="text-2xl font-orbitron font-bold text-white">
                        {companyName}
                      </h3>
                    </div>
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                      <p className="text-white font-semibold text-lg">
                        <span aria-hidden="true">🇺🇸</span>{" "}{companyLocation}
                      </p>
                    </div>
                    <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                      <a
                        href="https://icis.corp.delaware.gov/ecorp/EntitySearch/NameSearch.aspx"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xcannes-green text-xs hover:underline flex items-center gap-1 mt-1">
                        <span>{t("ui_verify_on_delaware_registry_899aca1343", "Verify on Delaware Registry")}</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                      <p className="text-white/60 text-sm mb-1">{t("ui_official_email_53074980fe", "Official Email")}

                      </p>
                      <a
                        href={`mailto:${contactEmail}`}
                        className="text-xcannes-green hover:text-xcannes-green/80 font-medium flex items-center gap-2">

                        <span aria-hidden="true">📧</span>
                        <span>{contactEmail}</span>
                      </a>
                    </div>
                    <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                      <p className="text-white/60 text-sm mb-1">{t("ui_website_f0096ff250", "Website")}</p>
                      <a
                        href="https://xcannes.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xcannes-green hover:text-xcannes-green/80 font-medium flex items-center gap-2">

                        <span>🌐</span>
                        <span>{t("ui_xcannes_com_b16eef4f0a", "xcannes.com")}</span>
                        <span>↗</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* ============= SECTION 2: TERMS & DISCLAIMER ============= */}
          <div id="terms-of-use" className="mb-16">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-orbitron font-bold text-white mb-3">{t("legal_public_terms")}

              </h2>
            </div>

            {/* Avertissement principal */}
            <div className="bg-black/40 backdrop-blur-sm border border-xcannes-green/30 rounded-xl p-8 mb-12">
              <div className="flex items-start gap-4">
                <span className="text-4xl">⚠️</span>
                <div className="flex-1">
                  <h2 className="text-xl font-orbitron font-bold text-xcannes-green mb-3">{t("legal_public_risk_heading")}

                  </h2>
                  <div className="text-white/70 space-y-2 text-sm leading-relaxed">
                    <p>{t("legal_public_risks")}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Sections */}
            <div className="space-y-6">
              {sections.map((section, index) =>
              <div
                id={section.anchor}
                key={section.anchor}
                className="bg-black/40 backdrop-blur-sm border border-white/10 rounded-xl overflow-hidden hover:border-xcannes-green/20 transition-all duration-300">

                  {/* Header de section */}
                  <div className="p-6 border-b border-white/10">
                    <div className="flex items-center gap-4">
                      <div className="flex-shrink-0 w-12 h-12 rounded-full bg-xcannes-green/10 flex items-center justify-center">
                        <span className="text-sm font-orbitron font-bold text-xcannes-green">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 flex-1">
                        <span className="text-2xl">{section.icon}</span>
                        <h2 className="text-xl md:text-2xl font-orbitron font-semibold text-white">
                          {section.title}
                        </h2>
                      </div>
                    </div>
                  </div>

                  {/* Contenu de section */}
                  <div className="p-6">
                    <div className="space-y-3 text-white/70 leading-relaxed">
                      {section.content.map((item, index) => (
                        <p key={index} className="text-sm md:text-base">{item}</p>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Section Contact */}
          <div className="bg-black/40 backdrop-blur-sm border border-white/10 rounded-xl p-8 mt-12">
            <div className="text-center">
              <span className="text-4xl mb-4 block">💬</span>
              <h2 className="text-2xl font-orbitron font-bold text-white mb-6">{t("ui_contact_et_support_5cff667ee2", "Contact et Support")}

              </h2>
              <div className="space-y-3 text-white/70">
                <p className="flex items-center justify-center gap-2">
                  <span>📧</span>
                  <strong className="text-white">{t("ui_email_b5eb68bc3b", "Email :")}</strong>
                  <a
                    href={`mailto:${contactEmail}`}
                    className="text-xcannes-green hover:text-xcannes-green/80 underline transition-colors">{contactEmail}


                  </a>
                </p>
                <p className="flex items-center justify-center gap-2">
                  <span>🌐</span>
                  <strong className="text-white">{t("ui_site_officiel_e58deb83b5", "Site officiel :")}</strong>
                  <a
                    href="https://xcannes.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xcannes-green hover:text-xcannes-green/80 underline transition-colors">{t("ui_xcannes_com_b16eef4f0a", "xcannes.com")}


                  </a>
                </p>
                <p className="flex items-center justify-center gap-2">
                  <span>🐦</span>
                  <strong className="text-white">{t("ui_twitter_1014f5d22d", "Twitter :")}</strong>
                  <a
                    href="https://twitter.com/XCannes"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xcannes-green hover:text-xcannes-green/80 underline transition-colors">{t("ui_xcannes_4358ba4add", "@XCannes")}


                  </a>
                </p>
              </div>
            </div>
          </div>

          {/* Footer avec boutons */}
          <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-xcannes-green hover:bg-xcannes-green/90 text-black font-semibold px-8 py-3 rounded-lg transition-all duration-300 hover:scale-105">

              <span>←</span>
              <span>{t("ui_back_l_home_2ed294cda3", "Retour à l’accueil")}</span>
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 bg-white/5 hover:bg-white/10 text-white border border-white/10 font-medium px-8 py-3 rounded-lg transition-all duration-300">

              <span>💬</span>
              <span>{t("ui_contact_us_1ad93ce64f", "Nous contacter")}</span>
            </Link>
          </div>

          {/* Footer legal */}
          <div className="mt-12 pt-8 border-t border-white/10 text-center text-white/40 text-xs">
            <p>{t("ui_2025_xcannes_llc_all_droits_175b1d1aaf", "© 2025 XCANNES LLC. Tous droits réservés.")}</p>

          </div>
        </div>
      </div>

    </>);

}

export async function getServerSideProps({ locale }) {
  const { _nextI18Next } = await getPageTranslations(locale, ["common"]);
  return { props: selectPageTranslationProps(_nextI18Next, DISCLAIMER_TRANSLATION_KEYS) };
}
