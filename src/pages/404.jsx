import Link from "next/link";
import { useTranslation } from "next-i18next";
import PublicPageTranslations from "@/i18n/PublicPageTranslations";
import { getPageTranslations } from "@/i18n/getPageTranslations";
import { NOT_FOUND_TRANSLATION_KEYS } from "@/i18n/secondaryPageTranslationKeys";
import { selectPageTranslationProps } from "@/i18n/selectPageTranslationProps";
import SEOHead from "@/components/layout/SEOHead";

export default function Custom404({ pageTranslations }) {
  if (!pageTranslations) return <NotFoundContent />;
  return (
    <PublicPageTranslations translations={pageTranslations}>
      <NotFoundContent />
    </PublicPageTranslations>
  );
}

function NotFoundContent() {
  const { t } = useTranslation("common");

  return (
    <>
      <SEOHead title="404 - XCANNES" description={t("error_page_not_found_meta_description", "Page not found")} />
      <main className="min-h-screen flex flex-col items-center justify-center bg-xcannes-surface-demo text-white font-montserrat px-4">
        <h1 className="text-6xl font-bold text-[#c9a84c] mb-4">404</h1>
        <p className="text-white/60 text-lg mb-8">
          {t("error_page_not_found", "Cette page n'existe pas.")}
        </p>
        <Link
          href="/"
          className="px-6 py-3 bg-[#c9a84c] hover:bg-[#b89a40] text-[#0a0a0a] font-semibold rounded-xl transition-all duration-200 hover:scale-105 active:scale-95"
        >
          {t("nav_home", "Page d'accueil")}
        </Link>
      </main>
    </>
  );
}

export async function getStaticProps({ locale }) {
  const { _nextI18Next } = await getPageTranslations(locale, ["common"]);
  return { props: selectPageTranslationProps(_nextI18Next, NOT_FOUND_TRANSLATION_KEYS) };
}
