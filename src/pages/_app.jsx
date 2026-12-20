import "@/styles/globals.css";
import "@/styles/animations.css";
import "@/styles/wallet-actions.css";
import "@/styles/demo-wallet.css";
import { appWithTranslation, I18nContext } from "next-i18next";
import nextI18NextConfig from "../../next-i18next.config";
import { usePageTranslationContext } from "@/i18n/PublicPageTranslations";
import { NativeWalletProvider } from "@/context/NativeWalletContext";
import { PwaEmbeddedProvider } from "@/context/PwaEmbeddedContext";
import { WalletProviderSwitch } from "@/context/WalletContext";
import wsClient from "@/lib/xcannesWebSocket";
import WalletRelayQRModal from "@/components/wallet/WalletRelayQRModal";
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";

function App({ Component, pageProps = {} }) {
  const router = useRouter();
  const walletTranslations = pageProps.walletTranslations;
  const translationContext = usePageTranslationContext(walletTranslations);
  const lastWalletContext = useRef(null);
  const previousWallet = lastWalletContext.current;
  const locale = pageProps._nextI18Next?.initialLocale ?? router.locale;
  // A pending signing relay can remain open after leaving the wallet.
  const relayContext = previousWallet && router.pathname !== "/wallet"
    && previousWallet.i18n.language === locale
    && !translationContext?.i18n?.hasResourceBundle(locale, "common")
    ? previousWallet
    : translationContext;
  useEffect(() => {
    if (router.pathname === "/wallet") {
      lastWalletContext.current = walletTranslations ? translationContext : null;
    }
  }, [router.pathname, translationContext, walletTranslations]);

  const [isRouteChanging, setIsRouteChanging] = useState(false);
  const [transitionDirection, setTransitionDirection] = useState("from-right");
  // L'animation d'entrée ne joue qu'au tout premier chargement
  const hasNavigatedRef = useRef(false);

  // ── WebSocket: connexion précoce au boot ──
  useEffect(() => {
    wsClient.connect().catch(() => {});
  }, []);

  // ── Screen Orientation: verrouillage portrait (PWA / fullscreen) ──
  useEffect(() => {
    try {
      if (screen?.orientation?.lock) {
        screen.orientation.lock("portrait").catch(() => {});
      }
    } catch {
      // API non disponible (Safari, navigateur classique) — le CSS overlay prend le relai
    }
  }, []);

  useEffect(() => {
    if (!router?.events) return;
    const normalizePath = (value) => {
      if (!value) return "";
      try {
        const url = new URL(String(value), window.location.origin);
        return url.pathname;
      } catch {
        return String(value).split("?")[0].split("#")[0];
      }
    };
    const stripLocalePrefix = (path) => {
      const normalized = normalizePath(path);
      const locales = router?.locales || [];
      for (const locale of locales) {
        const prefix = `/${locale}`;
        if (normalized === prefix) return "/";
        if (normalized.startsWith(`${prefix}/`)) {
          return normalized.slice(prefix.length) || "/";
        }
      }
      return normalized || "/";
    };

    let safetyTimer;
    const handleStart = (url) => {
      // Après la première navigation, plus d'animation de transition
      hasNavigatedRef.current = true;
      setIsRouteChanging(true);
      const fromPath = stripLocalePrefix(router.asPath || "/");
      const toPath = stripLocalePrefix(url || "/");
      if (fromPath === "/" && toPath === "/wallet") {
        setTransitionDirection("from-left");
      } else if (toPath === "/" && fromPath === "/wallet") {
        setTransitionDirection("from-left");
      } else {
        setTransitionDirection("from-right");
      }
      // Sécurité : si la transition se bloque (CDN lent, fetch échoué),
      // force la fin de l'animation après 1.5s pour ne pas rester bloqué
      if (safetyTimer) clearTimeout(safetyTimer);
      safetyTimer = setTimeout(() => setIsRouteChanging(false), 1500);
    };
    const handleEnd = () => {
      if (safetyTimer) clearTimeout(safetyTimer);
      setIsRouteChanging(false);
    };
    router.events.on("routeChangeStart", handleStart);
    router.events.on("routeChangeComplete", handleEnd);
    router.events.on("routeChangeError", handleEnd);
    return () => {
      if (safetyTimer) clearTimeout(safetyTimer);
      router.events.off("routeChangeStart", handleStart);
      router.events.off("routeChangeComplete", handleEnd);
      router.events.off("routeChangeError", handleEnd);
    };
  }, [router?.events, router.asPath, router?.locales]);

  // Pas d'animation d'entrée après le premier chargement → navigation instantanée
  const transitionClass = hasNavigatedRef.current
    ? ""
    : `page-transition page-transition--${transitionDirection}`;

  return (
    <I18nContext.Provider value={translationContext}>
      <NativeWalletProvider>
        <PwaEmbeddedProvider>
          <WalletProviderSwitch>
            <I18nContext.Provider value={relayContext}>
              <WalletRelayQRModal />
            </I18nContext.Provider>
            <div className="font-sans">
              <div
                className={`${transitionClass}${
                  isRouteChanging ? " page-transition--exit" : ""
                }`}
              >
                <Component {...pageProps} />
              </div>
            </div>
          </WalletProviderSwitch>
        </PwaEmbeddedProvider>
      </NativeWalletProvider>
    </I18nContext.Provider>
  );
}

export default appWithTranslation(App, nextI18NextConfig); // ✅ conserve la trad
/* rebuild 20260227-2324 */
