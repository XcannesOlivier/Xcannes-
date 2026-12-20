import { useEffect, useId, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/router";
import { useTranslation } from "next-i18next";
import { languages, mainLanguages } from "@/i18n/languages";
import LanguageSearchPanel from "./LanguageSearchPanel";

function LanguageMenuIcon({ size = 18 }) {
  return (
    <Image src="/assets/language-globe.svg" alt="" width={size} height={size} unoptimized />
  );
}

function formatLocaleInitials(locale) {
  const base = String(locale || "").split("-")[0] || "";
  if (!base) return "";
  return base.toUpperCase();
}

export default function HeaderLanguageStrip({
  className = "",
  compact = false,
  showEnglishShortcut = true,
  clientNavigation = false,
  globeSize = 18,
}) {
  const router = useRouter();
  const { t, i18n } = useTranslation("common");
  const [menuOpen, setMenuOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const stripRef = useRef(null);
  const shortcutsRef = useRef(null);
  const globeRef = useRef(null);
  const currentRef = useRef(null);
  const panelId = useId();
  const locale = router.locale || "en";

  const supportedLocales = useMemo(
    () => new Set(router?.locales || []),
    [router?.locales]
  );

  const allLanguages = useMemo(
    () =>
      languages.filter((lang) =>
        supportedLocales.size ? supportedLocales.has(lang.code) : true
      ),
    [supportedLocales]
  );

  const currentLanguage = useMemo(() => {
    return (
      allLanguages.find((lang) => lang.code === router.locale) ||
      allLanguages[0] || {
        code: router?.locale || router?.defaultLocale || "en",
        label: "Language",
      }
    );
  }, [allLanguages, router?.defaultLocale, router?.locale]);

  const quickLanguages = useMemo(() => {
    const base = mainLanguages.filter((lang) =>
      supportedLocales.size ? supportedLocales.has(lang.code) : true
    );
    if (!base.find((lang) => lang.code === currentLanguage.code)) {
      return [...base, currentLanguage];
    }
    return base;
  }, [currentLanguage, supportedLocales]);

  const quickOthersDesktop = quickLanguages
    .filter((lang) => lang.code !== currentLanguage.code)
    .slice()
    .reverse();

  const preferredOrder = useMemo(() => ["fr", "es", "en", "de"], []);
  const mobileOthers = useMemo(() => {
    const rankFor = (code) => {
      const base = String(code || "").split("-")[0].toLowerCase();
      const idx = preferredOrder.indexOf(base);
      return idx === -1 ? 999 : idx;
    };
    return quickLanguages
      .filter((lang) => lang.code !== currentLanguage.code)
      .slice()
      .sort((a, b) => rankFor(a.code) - rankFor(b.code));
  }, [currentLanguage.code, preferredOrder, quickLanguages]);

  useEffect(() => {
    if (menuOpen && !compact) setExpanded(true);
  }, [compact, menuOpen]);

  useEffect(() => {
    if (compact || typeof window === "undefined") return;
    const media = window.matchMedia("(max-width: 767px)");
    const sync = () => setIsMobile(media.matches);
    sync();
    if (media.addEventListener) {
      media.addEventListener("change", sync);
      return () => media.removeEventListener("change", sync);
    }
    media.addListener(sync);
    return () => media.removeListener(sync);
  }, [compact]);

  useEffect(() => {
    if (!expanded && !menuOpen) return;

    function handleClickOutside(event) {
      if (stripRef.current?.contains(event.target)) return;
      if (menuOpen) setMenuOpen(false);
      else setExpanded(false);
    }

    document.addEventListener("pointerdown", handleClickOutside);
    return () => document.removeEventListener("pointerdown", handleClickOutside);
  }, [expanded, menuOpen]);

  function handleEscape(event) {
    if (event.key !== "Escape" || event.nativeEvent.isComposing) return;
    if (menuOpen) {
      event.preventDefault();
      event.stopPropagation();
      setMenuOpen(false);
      globeRef.current?.focus();
    } else if (!isMobile && expanded) {
      event.preventDefault();
      event.stopPropagation();
      setExpanded(false);
      currentRef.current?.focus();
    }
  }

  const changeLanguage = (locale) => {
    if (typeof window === "undefined") return;

    localStorage.setItem("NEXT_LOCALE", locale);
    document.cookie = `NEXT_LOCALE=${encodeURIComponent(
      locale
    )}; path=/; max-age=31536000; samesite=lax`;

    setMenuOpen(false);
    setExpanded(false);

    if (clientNavigation) {
      globeRef.current?.focus();
      if (locale !== router.locale) {
        const { pathname, query, asPath } = router;
        router.replace({ pathname, query }, asPath, { locale, scroll: false })
          .then((changed) => {
            if (changed) document.documentElement.dir = i18n.dir(locale);
          })
          .catch(() => setMenuOpen(true));
      }
      return;
    }

    // Hard navigation pour garantir le changement de locale sur Vercel/CDN.
    // router.push({ locale }) échoue silencieusement sur les déploiements statiques
    // car le fetch /_next/data/... peut ne pas aboutir via le CDN.
    const { asPath } = router;
    const defaultLocale = router.defaultLocale || "en";
    const prefix = locale === defaultLocale ? "" : `/${locale}`;
    const target = `${prefix}${asPath === "/" && !prefix ? "/" : asPath}`;
    window.location.assign(target || "/");
  };

  const searchPanel = menuOpen && (
    <LanguageSearchPanel
      id={panelId}
      languages={allLanguages}
      locale={locale}
      currentCode={currentLanguage.code}
      onSelect={changeLanguage}
    />
  );

  if (compact) {
    const english = allLanguages.find((language) => language.code === "en");
    return (
      <div ref={stripRef} onKeyDown={handleEscape} className={`relative flex items-center gap-1 ${className}`}>
        {showEnglishShortcut && english && locale !== english.code && (
          <button
            type="button"
            lang={english.code}
            aria-label={english.label}
            onClick={() => changeLanguage(english.code)}
            className="h-10 px-2 text-lg font-medium transition-colors hover:text-white/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white md:h-7"
          >
            {formatLocaleInitials(english.code)}
          </button>
        )}
        <button
          type="button"
          ref={globeRef}
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={t("langswitcher_open_menu", "Afficher toutes les langues")}
          aria-expanded={menuOpen}
          aria-controls={menuOpen ? panelId : undefined}
          className="flex h-10 w-9 items-center justify-center rounded-md text-white/80 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white md:h-7 md:w-7"
        >
          <LanguageMenuIcon size={globeSize} />
        </button>
        {menuOpen && (
          <div className="max-md:absolute max-md:end-0 max-md:top-[calc(100%+0.5rem)] max-md:z-[60] max-md:w-[min(17.5rem,calc(100vw-6rem))]">
            {searchPanel}
          </div>
        )}
      </div>
    );
  }

  if (isMobile) {
    return (
      <div ref={stripRef} onKeyDown={handleEscape} className={`flex w-full flex-col items-start gap-2 ${className}`}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-sm uppercase tracking-[0.16em] text-white/60">
            {t("langswitcher_label", "Langue")}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => changeLanguage(currentLanguage.code)}
              className="text-lg font-medium text-white underline underline-offset-4"
            >
              {formatLocaleInitials(currentLanguage.code)}
            </button>
            {mobileOthers.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => changeLanguage(lang.code)}
                className="text-lg font-medium text-white/70 hover:text-white hover:underline underline-offset-4 transition-colors"
              >
                {formatLocaleInitials(lang.code)}
              </button>
            ))}
            <button
              type="button"
              ref={globeRef}
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={t("langswitcher_open_menu", "Afficher toutes les langues")}
              aria-expanded={menuOpen}
              aria-controls={menuOpen ? panelId : undefined}
              className="inline-flex h-10 w-9 items-center justify-center rounded-md text-white/75 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            >
              <LanguageMenuIcon />
            </button>
          </div>
        </div>

        {searchPanel}
      </div>
    );
  }

  return (
    <div
      ref={stripRef}
      onKeyDown={handleEscape}
      className={`relative flex items-center ${className}`}
    >
      <div
        ref={shortcutsRef}
        aria-hidden={!expanded}
        className={`flex items-center gap-1 overflow-hidden transition-[max-width,opacity,transform] duration-400 ease-out ${
          expanded
            ? "max-w-[240px] opacity-100 translate-x-0 mr-1"
            : "max-w-0 opacity-0 -translate-x-1 md:translate-x-1 pointer-events-none"
        }`}
      >
        {quickOthersDesktop.map((lang, index) => (
          <button
            key={lang.code}
            type="button"
            onClick={() => changeLanguage(lang.code)}
            tabIndex={expanded ? undefined : -1}
            style={{ transitionDelay: expanded ? `${index * 100}ms` : "0ms" }}
            className={`h-7 px-2 text-lg font-medium transition-[opacity,transform,color] duration-200 ease-out hover:text-white hover:underline underline-offset-4 ${
              expanded ? "opacity-100 translate-x-0" : "opacity-0 translate-x-1"
            }`}
          >
            {formatLocaleInitials(lang.code)}
          </button>
        ))}
        <button
          type="button"
          ref={globeRef}
          tabIndex={expanded ? undefined : -1}
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={t("langswitcher_open_menu", "Show all languages")}
          aria-expanded={menuOpen}
          aria-controls={menuOpen ? panelId : undefined}
          style={{ transitionDelay: expanded ? `${quickOthersDesktop.length * 100}ms` : "0ms" }}
          className={`h-7 w-7 text-lg font-medium transition-[opacity,transform,color] duration-200 ease-out hover:text-white hover:underline underline-offset-4 flex items-center justify-center ${
            expanded ? "opacity-100 translate-x-0 text-white/80" : "opacity-0 translate-x-1 text-white/80"
          }`}
        >
          <LanguageMenuIcon />
        </button>
      </div>

      <button
        type="button"
        ref={currentRef}
        onClick={(event) => {
          if (expanded) setMenuOpen(false);
          else if (event.detail === 0) {
            window.requestAnimationFrame(() => shortcutsRef.current?.querySelector("button")?.focus());
          }
          setExpanded(!expanded);
        }}
        aria-expanded={expanded}
        aria-label={t("langswitcher_current", "Langue actuelle")}
        className={`h-7 px-2.5 text-lg font-medium transition-colors hover:text-white hover:underline underline-offset-4 ${
          expanded ? "text-white/70" : "text-white"
        }`}
      >
        {formatLocaleInitials(currentLanguage.code)}
      </button>

      {searchPanel}
    </div>
  );
}
