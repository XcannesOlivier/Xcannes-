import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import dynamic from "next/dynamic";
import { ComputerDesktopIcon, DevicePhoneMobileIcon } from "@heroicons/react/24/outline";
import { QRCodeSVG } from "qrcode.react";
import Header from "@/components/layout/Header";
import FooterPro from "@/components/layout/FooterPro";
import SEOHead from "@/components/layout/SEOHead";
import SupportAssistantWidget from "@/components/layout/SupportAssistantWidget";
import { useTranslation } from "next-i18next";
import WalletProductSection from "@/components/home/WalletProductSection";
import { getWalletProductCopy } from "@/components/home/walletProductCopy";
import HomePillarFront from "@/components/home/HomePillarFront";
import HomePillarBack from "@/components/home/HomePillarBack";
import flipStyles from "@/components/home/HomePillarFlip.module.css";
import HomeValuesCarousel from "@/components/home/HomeValuesCarousel";
import MobileHeroCarousel from "@/components/home/MobileHeroCarousel";
import HomeConclusion from "@/components/home/HomeConclusion";
import primaryButtonStyles from "@/components/home/HomePrimaryButton.module.css";
import { getHomeConclusionCopy } from "@/components/home/homeConclusionCopy";
import HomeScrollSeparator from "@/components/home/HomeScrollSeparator";
import useHomeImmersiveScroll from "@/components/home/useHomeImmersiveScroll";
import useHomeScrollStops from "@/components/home/useHomeScrollStops";
import immersiveStyles from "@/components/home/HomeImmersive.module.css";
import { lockBodyScroll } from "@/utils/bodyScrollLock";

const HOME_INTRO_DURATION_MS = 2000;
const AnimatedWorldMap = dynamic(() => import("@/components/home/AnimatedWorldMap"), { ssr: false });

export default function Home({ introSlogan, heroTitleLineOne, heroTitleLineTwo, heroTitleEmphasis, heroSubtitle, heroSignupMessage, discoverWalletLabel, heroInstall, nativeAppsAvailability, heroValues, heroPillarFronts, heroPillarBacks, pillarFlipLabels, demoHeading, demoJourneys, conclusionCopy }) {
  const { t } = useTranslation("common");
  const [keyboardFlippedCard, setKeyboardFlippedCard] = useState(null);
  const [frontFacingCard, setFrontFacingCard] = useState(null);
  const [speedModalRoot, setSpeedModalRoot] = useState(null);
  const [speedModalOpen, setSpeedModalOpen] = useState(false);
  const [speedModalClosing, setSpeedModalClosing] = useState(false);
  const speedModalCloseTimerRef = useRef(null);
  const [securityModalRoot, setSecurityModalRoot] = useState(null);
  const [securityModalOpen, setSecurityModalOpen] = useState(false);
  const [securityModalClosing, setSecurityModalClosing] = useState(false);
  const securityModalCloseTimerRef = useRef(null);
  const [feesModalRoot, setFeesModalRoot] = useState(null);
  const [feesModalOpen, setFeesModalOpen] = useState(false);
  const [feesModalClosing, setFeesModalClosing] = useState(false);
  const feesModalCloseTimerRef = useRef(null);
  const [valueModalRoot, setValueModalRoot] = useState(null);
  const [valueModalOpen, setValueModalOpen] = useState(false);
  const [valueModalClosing, setValueModalClosing] = useState(false);
  const valueModalCloseTimerRef = useRef(null);
  const [isMobile, setIsMobile] = useState(false);
  const [walletAppUrl, setWalletAppUrl] = useState("/wallet-app/");
  const [visibleCards, setVisibleCards] = useState(new Set());
  const cardRefs = useRef([]);
  const pillarGridRef = useRef(null);
  const pillarsLayerRef = useRef(null);
  const headerShellRef = useRef(null);
  const homeContentRef = useRef(null);
  const walletSectionRef = useRef(null);
  const openWalletDemoRef = useRef(null);
  const coverLayerRef = useRef(null);
  const conclusionRunwayRef = useRef(null);
  const footerLayerRef = useRef(null);
  const updateImmersiveScroll = useHomeImmersiveScroll(headerShellRef, pillarsLayerRef, walletSectionRef, coverLayerRef, conclusionRunwayRef, footerLayerRef);
  useHomeScrollStops(homeContentRef, headerShellRef);
  const heroLayerRef = useRef(null);
  const heroContentRef = useRef(null);
  const heroIntroRef = useRef(null);
  const [pillarGridVisible, setPillarGridVisible] = useState(false);
  const isHeroModalOpen =
    speedModalOpen || securityModalOpen || feesModalOpen || valueModalOpen;
  
  // États pour l'animation séquencée du hero après l'animation du header
  // Comme le header, les animations ne jouent qu'une seule fois par session.
  // On init à false pour éviter le mismatch SSR/client (sessionStorage n'existe pas côté serveur).
  const [showHeroTitle, setShowHeroTitle] = useState(false);
  const [showHeroSubtitle, setShowHeroSubtitle] = useState(false);
  const [showHeroCarousel, setShowHeroCarousel] = useState(false);
  const [showHeroBadges, setShowHeroBadges] = useState(false);
  const [showHeroCards, setShowHeroCards] = useState(false);
  const heroAnimationRef = useRef(false);

  useEffect(() => {
    const layer = heroLayerRef.current;
    const content = heroContentRef.current;
    const intro = heroIntroRef.current;
    if (!layer || !content || !intro) return;

    const updateHeight = () => {
      const bottomPadding = Number.parseFloat(window.getComputedStyle(content).paddingBottom);
      const visibleContentHeight = Math.ceil(content.getBoundingClientRect().height - bottomPadding);
      layer.style.setProperty("--home-hero-content-height", `${visibleContentHeight}px`);
      intro.style.setProperty("--home-hero-intro-height", `${intro.offsetHeight}px`);
    };
    updateHeight();

    const observer = new ResizeObserver(updateHeight);
    observer.observe(content);
    observer.observe(intro);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const layer = pillarsLayerRef.current;
    if (!layer) return;

    const updateHeight = () => {
      layer.style.setProperty("--home-pillars-height", `${layer.offsetHeight}px`);
    };
    updateHeight();

    const observer = new ResizeObserver(updateHeight);
    observer.observe(layer);
    return () => observer.disconnect();
  }, []);

  // Lecture sessionStorage côté client uniquement (après hydration)
  // Si déjà animé dans cette session, on affiche tout immédiatement
  useEffect(() => {
    let showImmediately = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    try {
      showImmediately ||= sessionStorage.getItem("xcannes_hero_animated") === "1";
    } catch {}
    if (!showImmediately) return;
    heroAnimationRef.current = true;
    setShowHeroTitle(true);
    setShowHeroSubtitle(true);
    setShowHeroCarousel(true);
    setShowHeroBadges(true);
    setShowHeroCards(true);
  }, []);

  const getModalCloseDelay = () => {
    if (typeof window === "undefined") return 400;
    return window.matchMedia("(max-width: 767px)").matches ? 500 : 400;
  };
  useEffect(() => {
    if (typeof window === "undefined") return;
    setWalletAppUrl(`${window.location.origin}/wallet-app/`);
    const mediaQuery = window.matchMedia("(max-width: 767px)");
    const handleChange = () => setIsMobile(mediaQuery.matches);
    handleChange();
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener("change", handleChange);
      return () => mediaQuery.removeEventListener("change", handleChange);
    }
    mediaQuery.addListener(handleChange);
    return () => mediaQuery.removeListener(handleChange);
  }, []);
  useEffect(() => {
    if (typeof document === "undefined") return;
    const el = document.createElement("div");
    el.id = "speed-details-modal-root";
    document.body.appendChild(el);
    setSpeedModalRoot(el);
    return () => {
      if (speedModalCloseTimerRef.current) {
        window.clearTimeout(speedModalCloseTimerRef.current);
        speedModalCloseTimerRef.current = null;
      }
      if (document.body.contains(el)) document.body.removeChild(el);
    };
  }, []);
  useEffect(() => {
    if (!speedModalOpen) return;
    setSpeedModalClosing(false);
    if (speedModalCloseTimerRef.current) {
      window.clearTimeout(speedModalCloseTimerRef.current);
      speedModalCloseTimerRef.current = null;
    }
  }, [speedModalOpen]);
  useEffect(() => {
    if (!isHeroModalOpen) return;
    if (typeof window === "undefined") return lockBodyScroll();
    const isMobile = window.matchMedia("(max-width: 767px)").matches;
    const allowScrollOnMobile =
      isMobile && (securityModalOpen || speedModalOpen);
    if (allowScrollOnMobile) return;
    return lockBodyScroll();
  }, [isHeroModalOpen, securityModalOpen, speedModalOpen]);
  useEffect(() => {
    if (typeof document === "undefined") return;
    const el = document.createElement("div");
    el.id = "security-details-modal-root";
    document.body.appendChild(el);
    setSecurityModalRoot(el);
    return () => {
      if (securityModalCloseTimerRef.current) {
        window.clearTimeout(securityModalCloseTimerRef.current);
        securityModalCloseTimerRef.current = null;
      }
      if (document.body.contains(el)) document.body.removeChild(el);
    };
  }, []);
  useEffect(() => {
    if (!securityModalOpen) return;
    setSecurityModalClosing(false);
    if (securityModalCloseTimerRef.current) {
      window.clearTimeout(securityModalCloseTimerRef.current);
      securityModalCloseTimerRef.current = null;
    }
  }, [securityModalOpen]);
  useEffect(() => {
    if (typeof document === "undefined") return;
    const el = document.createElement("div");
    el.id = "fees-details-modal-root";
    document.body.appendChild(el);
    setFeesModalRoot(el);
    return () => {
      if (feesModalCloseTimerRef.current) {
        window.clearTimeout(feesModalCloseTimerRef.current);
        feesModalCloseTimerRef.current = null;
      }
      if (document.body.contains(el)) document.body.removeChild(el);
    };
  }, []);
  useEffect(() => {
    if (!feesModalOpen) return;
    setFeesModalClosing(false);
    if (feesModalCloseTimerRef.current) {
      window.clearTimeout(feesModalCloseTimerRef.current);
      feesModalCloseTimerRef.current = null;
    }
  }, [feesModalOpen]);
  useEffect(() => {
    if (typeof document === "undefined") return;
    const el = document.createElement("div");
    el.id = "value-details-modal-root";
    document.body.appendChild(el);
    setValueModalRoot(el);
    return () => {
      if (valueModalCloseTimerRef.current) {
        window.clearTimeout(valueModalCloseTimerRef.current);
        valueModalCloseTimerRef.current = null;
      }
      if (document.body.contains(el)) document.body.removeChild(el);
    };
  }, []);
  useEffect(() => {
    if (!valueModalOpen) return;
    setValueModalClosing(false);
    if (valueModalCloseTimerRef.current) {
      window.clearTimeout(valueModalCloseTimerRef.current);
      valueModalCloseTimerRef.current = null;
    }
  }, [valueModalOpen]);

  // Révéler le hero pendant le fondu de sortie de l'introduction.
  // Ne joue qu'une seule fois par session (comme le header)
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (heroAnimationRef.current) return;
    
    const heroRevealDelay = HOME_INTRO_DURATION_MS * 0.75;
    
    const timer1 = setTimeout(() => {
      setShowHeroTitle(true);
    }, heroRevealDelay);
    
    const timer2 = setTimeout(() => {
      setShowHeroSubtitle(true);
    }, heroRevealDelay + 200);
    
    const timer3 = setTimeout(() => {
      setShowHeroCarousel(true);
    }, heroRevealDelay + 300);
    
    const timer4 = setTimeout(() => {
      setShowHeroBadges(true);
    }, heroRevealDelay + 400);
    
    const timer5 = setTimeout(() => {
      setShowHeroCards(true);
      // Ne verrouiller la séquence qu'une fois terminée, même si React rejoue l'effet.
      heroAnimationRef.current = true;
      try { sessionStorage.setItem("xcannes_hero_animated", "1"); } catch {}
    }, HOME_INTRO_DURATION_MS);
    
    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      clearTimeout(timer4);
      clearTimeout(timer5);
    };
  }, []);

  // Intersection Observer pour l'animation au scroll des cartes hero
  useEffect(() => {
    if (typeof window === "undefined") return;
    
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = cardRefs.current.indexOf(entry.target);
            if (index !== -1) {
              setVisibleCards((prev) => new Set([...prev, index]));
            }
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px",
      }
    );

    cardRefs.current.forEach((ref) => {
      if (ref) observer.observe(ref);
    });

    return () => {
      observer.disconnect();
    };
  }, []);

  // Intersection Observer pour le conteneur grille des 3 cartes images (desktop)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const el = pillarGridRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setPillarGridVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const closeValueModal = () => {
    if (valueModalClosing) return;
    setValueModalClosing(true);
    if (valueModalCloseTimerRef.current) {
      window.clearTimeout(valueModalCloseTimerRef.current);
    }
    valueModalCloseTimerRef.current = window.setTimeout(() => {
      setValueModalOpen(false);
      setValueModalClosing(false);
      valueModalCloseTimerRef.current = null;
    }, getModalCloseDelay());
  };

  const openSecurityModal = () => {
    setSecurityModalClosing(false);
    setSecurityModalOpen(true);
  };

  const closeSecurityModal = () => {
    if (securityModalClosing) return;
    setSecurityModalClosing(true);
    if (securityModalCloseTimerRef.current) {
      window.clearTimeout(securityModalCloseTimerRef.current);
    }
    securityModalCloseTimerRef.current = window.setTimeout(() => {
      setSecurityModalOpen(false);
      setSecurityModalClosing(false);
      securityModalCloseTimerRef.current = null;
    }, getModalCloseDelay());
  };

  const openSpeedModal = () => {
    setSpeedModalClosing(false);
    setSpeedModalOpen(true);
  };

  const closeSpeedModal = () => {
    if (speedModalClosing) return;
    setSpeedModalClosing(true);
    if (speedModalCloseTimerRef.current) {
      window.clearTimeout(speedModalCloseTimerRef.current);
    }
    speedModalCloseTimerRef.current = window.setTimeout(() => {
      setSpeedModalOpen(false);
      setSpeedModalClosing(false);
      speedModalCloseTimerRef.current = null;
    }, getModalCloseDelay());
  };

  const openFeesModal = () => {
    setFeesModalClosing(false);
    setFeesModalOpen(true);
  };

  const closeFeesModal = () => {
    if (feesModalClosing) return;
    setFeesModalClosing(true);
    if (feesModalCloseTimerRef.current) {
      window.clearTimeout(feesModalCloseTimerRef.current);
    }
    feesModalCloseTimerRef.current = window.setTimeout(() => {
      setFeesModalOpen(false);
      setFeesModalClosing(false);
      feesModalCloseTimerRef.current = null;
    }, getModalCloseDelay());
  };

  const discoverWalletLink = (
    <a
      href="#demo"
      className={`${primaryButtonStyles.primary} mt-3 inline-flex min-h-11 items-center justify-center px-5 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white md:mt-5`}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
        if (openWalletDemoRef.current?.open()) event.preventDefault();
      }}
    >
      {discoverWalletLabel}
    </a>
  );

  return (
    <>
      <SEOHead
        title={t("ui_xcannes_multi_currency_walle_51c5a96da0", "XCANNES - Multi-currency wallet with stable USD value")}
        description="A non-custodial multi-currency wallet with a local-currency experience and stable USD value in the background. Send, pay, receive, and convert with clarity."
        canonical="/" />


      <div ref={headerShellRef} className={`${immersiveStyles.headerShell} page-fixed-layer`}>
        <Header introDuration={HOME_INTRO_DURATION_MS} introSlogan={introSlogan} onPageScroll={updateImmersiveScroll} />
      </div>

      <div ref={homeContentRef} className={`pt-16 home-content-wrapper ${immersiveStyles.content}`}>

        {/* LAYER 1 : Hero – reste derrière la section suivante */}
        <div ref={heroLayerRef} className="sticky-layer sticky-layer--hero z-[1] bg-xcannes-surface-demo">
        <main className={`${immersiveStyles.heroMain} relative md:overflow-hidden`}>
          <div className="absolute inset-0 bg-xcannes-surface-demo bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.05),transparent_60%),radial-gradient(ellipse_at_bottom,rgba(255,255,255,0.025),transparent_55%)]" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-b from-transparent to-xcannes-surface-demo md:h-36" />

            <div ref={heroContentRef} className="relative z-10 max-w-[1600px] mx-auto pb-24 md:px-6 md:pt-16 md:pb-32">
            <div className="mx-auto max-w-6xl text-center">
                <div ref={heroIntroRef} className={immersiveStyles.heroIntro}>
                  <div className={`${immersiveStyles.heroHeading} font-montserrat transition-all duration-700 ${
                    showHeroTitle ? 'opacity-100 translate-x-0 translate-y-0' : 'opacity-0 -translate-x-16 translate-y-8'
                  }`}>
                    <h1 className="break-words text-[42px] md:text-[60px] lg:text-[80px] font-bold text-white leading-[1.05] tracking-tight">
                      <span className="block">{heroTitleLineOne}</span>
                      <span className="block text-[color:var(--xcannes-emerald)]">{heroTitleLineTwo}</span>
                    </h1>
                    <p className="mt-3 md:mt-4 text-[20px] md:text-[24px] lg:text-[30px] font-normal leading-tight text-white/90">
                      {heroTitleEmphasis}
                    </p>
                    <div className="hidden md:block">{discoverWalletLink}</div>
                  </div>

                  {isMobile && (
                    <div className={`${immersiveStyles.heroMap} md:hidden`}>
                      <AnimatedWorldMap />
                    </div>
                  )}

                  {/* Sous-titre sur mobile */}
                  <div className={`${immersiveStyles.heroMobileSubtitle} text-[16px] text-white/85 font-light leading-relaxed md:hidden transition-all duration-700 delay-200 ${
                    showHeroSubtitle ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                  }`}>
                    <p dangerouslySetInnerHTML={{
                      __html: heroSubtitle.replace('⮕', '<span class="inline-block text-xcannes-green animate-pulse">⮕</span>')
                    }} />
                    <p className="mt-[clamp(0.75rem,2.5svh,1.5rem)] text-center font-medium text-white">{heroSignupMessage}</p>
                    {discoverWalletLink}
                  </div>
                </div>

                {/* Texte sur desktop uniquement */}
                <div className={`mt-8 md:mt-12 text-[18px] lg:text-[20px] text-white/90 font-light leading-relaxed hidden md:block transition-all duration-700 delay-200 ${
                  showHeroSubtitle ? 'opacity-100 translate-x-0 translate-y-0' : 'opacity-0 translate-x-16 translate-y-8'
                }`}>
                  <p dangerouslySetInnerHTML={{
                    __html: heroSubtitle.replace('⮕', '<span class="inline-block text-xcannes-green animate-pulse">⮕</span>')
                  }} />
                  <p className="mt-3 text-center font-medium text-white">{heroSignupMessage}</p>
                </div>

                <div aria-hidden="true" className="mx-auto my-4 hidden h-px w-[70%] max-w-[1000px] bg-[linear-gradient(to_right,transparent,rgba(255,255,255,0.15),transparent)] md:block" />

                <section
                  aria-labelledby="home-install-title"
                  className={`${immersiveStyles.heroInstall} mx-auto max-w-[1100px] md:transition-all md:duration-700 md:delay-500 ${
                    showHeroBadges ? 'md:opacity-100 md:translate-x-0' : 'md:opacity-0 md:translate-x-16'
                  }`}
                >
                  <HomeScrollSeparator className={immersiveStyles.installSeparator} />
                  <h2 id="home-install-title" className="text-lg font-medium text-white md:text-xl lg:text-2xl">
                    {heroInstall.title}
                  </h2>
                  <div className={`${immersiveStyles.heroInstallOptions} mt-2 grid items-start gap-4 md:grid-cols-3 md:gap-5 lg:gap-8`}>
                    <div className={`${immersiveStyles.heroInstallDownload} min-w-0`}>
                      <p className="mb-2 text-[15px] font-medium leading-[19px] text-white/95">
                        {nativeAppsAvailability}
                      </p>
                      <ul className="flex flex-wrap justify-center gap-2 text-sm text-white/75">
                        {["App Store", "Google Play"].map((store) => (
                          <li key={store} className="rounded-md border border-white/15 px-3 py-2">
                            {store}
                          </li>
                        ))}
                      </ul>
                      {/* Lien PWA install — mobile uniquement */}
                      <a
                        href="/wallet-app/"
                        className="mt-2 inline-flex md:hidden items-center gap-2 text-xs text-white/75 hover:text-white transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M12 3v12m0 0l-4-4m4 4l4-4" />
                        </svg>
                        {t("home_install_pwa_link", "Installer Xcannes App sur l'écran d'accueil")}
                      </a>
                    </div>

                    <div className="hidden min-w-0 flex-col items-center gap-1 md:flex">
                      <p className="text-[15px] leading-[19px] text-white/95">{heroInstall.web}</p>
                      <div className="inline-block rounded-xl bg-white p-2">
                        <QRCodeSVG
                          value={walletAppUrl}
                          size={120}
                          level="M"
                          includeMargin={false}
                        />
                      </div>
                      <p className="text-[13px] leading-4 text-white/85">{heroInstall.scan}</p>
                    </div>

                    <div className={`${immersiveStyles.heroInstallDevices} mx-auto grid min-w-0 max-w-sm gap-2 text-start md:mx-0`}>
                      <div className="flex items-start gap-2.5">
                        <DevicePhoneMobileIcon aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-[#00D084]" strokeWidth={1.5} />
                        <div className="min-w-0">
                          <h3 className="text-[15px] font-semibold leading-[18px] text-white">{heroInstall.mobileTitle}</h3>
                          <p className="text-[13px] leading-4 text-white/85">{heroInstall.mobileBody}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <ComputerDesktopIcon aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-[#00D084]" strokeWidth={1.5} />
                        <div className="min-w-0">
                          <h3 className="text-[15px] font-semibold leading-[18px] text-white">{heroInstall.desktopTitle}</h3>
                          <p className="text-[13px] leading-4 text-white/85">{heroInstall.desktopBody}</p>
                        </div>
                      </div>
                      <p className="text-[13px] font-medium leading-4 text-[#00D084]">{heroInstall.smartphoneOnly}</p>
                    </div>
                  </div>
                  <p className="mt-2 text-xs leading-snug text-white/80">{heroInstall.identityNotice}</p>
                </section>

            </div>
          </div>
        </main>
        </div>

        {/* LAYER 2 : Pillar cards – sticky, recouvrent le Hero */}
        <div ref={pillarsLayerRef} className="sticky-layer home-pillars-surface z-[2]">
          <HomeScrollSeparator />
          <div className="relative z-10 max-w-[1600px] mx-auto px-6 pb-10 md:pt-6 md:pb-8 overflow-visible">
            <div className="mx-auto max-w-6xl overflow-visible">

                <div className="mb-4 md:mb-3 lg:hidden">
                  <HomeValuesCarousel values={heroValues} />
                </div>

                {/* Carrousel des cartes sur mobile et tablette */}
                <MobileHeroCarousel 
                  show={showHeroCarousel}
                  pillarFronts={heroPillarFronts}
                  pillarBacks={heroPillarBacks}
                  pillarFlipLabels={pillarFlipLabels}
                  onSpeedClick={openSpeedModal}
                  onSecurityClick={openSecurityModal}
                  onFeesClick={openFeesModal}
                />

                {/* Grille des trois cartes sur ordinateur */}
                <div
                  ref={pillarGridRef}
                  className="hidden lg:grid grid-cols-3 gap-3 overflow-visible"
                >
                  {(() => {
                    const allCards = [
                  {
                  title: t("home_v2_hero_pillar_1_title", "Exécution instantanée"),
                  stat: t("home_v2_hero_pillar_1_stat", "≤ 3 s"),
                  subtitle: t("home_v2_hero_pillar_1_caption", "Paiement et conversion en temps réel."),
                  showLinkButton: false,
                  image: "/images/Rapidit%C3%A9%20transactions.png",
                  link: {
                    label: t("home_v2_hero_pillar_1_link", "Détails"),
                    onClick: () => openSpeedModal(),
                  },
                  icon:
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="text-black/65">
                        <path d="M10 13l2 2 7-7" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M12 22A10 10 0 1 0 2 12" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>

                },
                {
                  title: t("home_v2_hero_pillar_2_title", "Contrôle des transactions"),
                  desc: t(
                    "home_v2_hero_pillar_2_desc",
                    "Validation sécurisée sous votre autorité."
                  ),
                  showLinkButton: false,
                  image: "/images/Contr%C3%B4le%20s%C3%A9curis%C3%A9%20des%20transactions%20num%C3%A9riques.png",
                  link: {
                    label: t("home_v2_hero_pillar_2_link", "Détails"),
                    onClick: () => openSecurityModal(),
                  },
                  icon:
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="text-black/65">
                        <path d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 0 0 8 11a4 4 0 1 1 8 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0 0 15.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 0 0 8 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457.39-2.823 1.07-4" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>

                },
                {
                  title: t("home_v2_hero_pillar_3_title", "Transparence des frais"),
                  desc: t(
                    "home_v2_hero_pillar_3_desc",
                    "Frais affichés avant chaque confirmation."
                  ),
                  showLinkButton: false,
                  image: "/images/Transparence%20des%20frais%20en%20Suisse%20et%20Colombie.png",
                  link: {
                    label: t("home_v2_hero_pillar_3_link", "Détails"),
                    onClick: () => openFeesModal(),
                  },
                  icon:
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="text-black/65">
                        <path d="M7 7h11l-2-2" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M17 17H6l2 2" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>

                }];
                    
                    return (
                      <>
                        {/* 3 premières cartes */}
                        {allCards.map((item, index) => {
                          const isClickable = Boolean(item.link?.onClick);
                          const isVisible = pillarGridVisible || visibleCards.has(index);
                  return (
                    <div
                      key={item.title}
                      ref={(el) => (cardRefs.current[index] = el)}
                      role={isClickable ? "button" : undefined}
                      tabIndex={isClickable ? 0 : undefined}
                      aria-label={item.image ? heroPillarFronts[index].title : undefined}
                      aria-pressed={item.image ? keyboardFlippedCard === index : undefined}
                      onBlur={item.image ? () => setKeyboardFlippedCard(null) : undefined}
                      onClick={isClickable ? (event) => {
                        if (item.image) {
                          const badge = event.target.closest("[data-pillar-flip]");
                          const touch = event.nativeEvent.pointerType === "touch" || window.matchMedia("(hover: none)").matches;
                          if (badge || touch) {
                            const showFront = badge ? badge.dataset.pillarFlip === "back" : keyboardFlippedCard === index;
                            setFrontFacingCard(showFront ? index : null);
                            setKeyboardFlippedCard(showFront ? null : index);
                            return;
                          }
                        }
                        item.link.onClick();
                      } : undefined}
                      onKeyDown={
                        isClickable
                          ? (event) => {
                              if (event.key === "Enter" || event.key === " ") {
                                event.preventDefault();
                                if (item.image) {
                                  setKeyboardFlippedCard((current) => current === index ? null : index);
                                } else {
                                  item.link.onClick();
                                }
                              } else if (event.key === "Escape" && item.image) {
                                setKeyboardFlippedCard(null);
                              }
                            }
                          : undefined
                        }
		                      className={[
		                        "relative rounded-md",
		                        !item.image && "flex items-start gap-2.5 bg-white/90 px-4 py-7 md:py-4 overflow-hidden",
		                        !item.image && "md:hover:scale-[1.05] md:hover:shadow-[0_8px_30px_rgba(0,0,0,0.12)] md:hover:z-10 transition-all duration-300",
		                        isClickable
		                          ? "cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black/30"
		                          : "",
		                        item.className,
		                        "transition-[opacity,transform] duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
		                        isVisible 
		                          ? "opacity-100 translate-x-0 translate-y-0" 
		                          : [
		                              "opacity-0",
		                              // Desktop : gauche / bas / droite selon index
		                              index === 0 ? "md:-translate-x-[100vw] -translate-x-0 translate-y-8" :
		                              index === 1 ? "md:translate-y-[100vh] translate-y-8" :
		                              "md:translate-x-[100vw] translate-x-0 translate-y-8"
		                            ].join(" ")
	                      ].filter(Boolean).join(" ")}
	                      style={{
	                        transitionDelay: isVisible ? `${index * 350}ms` : "0ms"
	                      }}>

                    {item.image ? (
                      <div
                        className="flip-card rounded-md"
                        data-home-pillar-card={index}
                        data-keyboard-flipped={keyboardFlippedCard === index}
                        data-flip-front={frontFacingCard === index ? "" : undefined}
                        onPointerLeave={() => setFrontFacingCard((card) => card === index ? null : card)}
                        style={{ perspective: '1200px' }}
                      >
                        <div className="flip-card-inner">
                          {/* RECTO */}
                          <div className={`flip-card-front ${flipStyles.frontFace}`}>
                            <HomePillarFront image={item.image} imageAlt={item.title} content={heroPillarFronts[index]} flipLabel={pillarFlipLabels.front} />
                          </div>
                          {/* VERSO */}
                          <div className="flip-card-back home-pillar-back">
                            <HomePillarBack content={heroPillarBacks[index]} flipLabel={pillarFlipLabels.back} />
                          </div>
                        </div>
                      </div>
                    ) : (
                    <>
                    <div
                      className={[
                        "mt-0.5 flex items-center justify-center w-8 h-8 shrink-0",
                        item.iconWrapperClassName
                      ].filter(Boolean).join(" ")}
                    >
                      {item.icon}
                    </div>
                    <div className="min-w-0 text-left flex-1 h-full flex flex-col">
                    <div className="flex w-full items-baseline justify-between gap-3">
                      <div className="text-[18px] sm:text-[17px] font-semibold text-black/90">{item.title}</div>
                    </div>
                    {item.subtitle ? (
                      <div className="mt-0.5 text-[17.5px] sm:text-[14.5px] text-black/75 italic">
                        {item.subtitle}
                      </div>
                    ) : null}
                    {item.stat ? (
                      <div className="mt-2 text-center">
                        <div className="text-3xl font-semibold text-black/90 leading-tight">
                          {item.stat}
                        </div>
                      </div>
                    ) : null}
                    {item.desc ? (
                      <div
                        className={[
                          "text-[17.5px] sm:text-[14.5px] text-black/75 leading-relaxed italic whitespace-pre-line",
                          item.stat ? "mt-1 text-center" : "",
                          item.descClassName
                        ].filter(Boolean).join(" ")}
                      >
                        {item.desc}
                      </div>
                    ) : null}
                    {item.link && item.showLinkButton !== false ? (
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          item.link.onClick();
                        }}
                        className="inline-flex items-center gap-1 text-[11px] text-black/70 hover:text-xcannes-green/80 transition-colors shrink-0 mt-auto self-end pt-3"
                      >
                        {item.link.label}
                      </button>
                    ) : null}
                  </div>
                  </>
                    )}
                  </div>
                );
              })}
                
                <div className="order-first col-span-full min-w-0">
                  <HomeValuesCarousel values={heroValues} />
                </div>
              </>
            );
          })()}
        </div>
              <p className="mt-4 hidden text-center text-xs italic text-white/70 lg:block">
                {t("home_hero_pillar_grid_hint", "Click the card to learn more")}
              </p>
            </div>
          </div>
        </div>

        <WalletProductSection sectionRef={walletSectionRef} openDemoRef={openWalletDemoRef} heading={demoHeading} journeys={demoJourneys} />

        <div ref={coverLayerRef} className={`sticky-layer--cover z-[4] ${immersiveStyles.coverLayer}`}>
          <HomeScrollSeparator />
          <HomeConclusion
            firstLine={heroTitleLineOne}
            controlDescription={heroPillarFronts[1].subtitle}
            copy={conclusionCopy}
          />
        </div>

        <div ref={conclusionRunwayRef} aria-hidden="true" />
        <div ref={footerLayerRef} className={`relative z-[5] ${immersiveStyles.footerLayer}`}>
          <HomeScrollSeparator />
          <FooterPro showBrandLogo />
        </div>

        {speedModalRoot &&
          (speedModalOpen || speedModalClosing) &&
          createPortal(
            <div
              className="fixed inset-0 z-[10050] flex items-center justify-center bg-black/70 backdrop-blur-sm px-4"
              onClick={(e) => {
                if (e.target === e.currentTarget) closeSpeedModal();
              }}
            >
              <div
                className={`w-full max-w-[560px] rounded-xl border border-white/10 bg-elevated p-6 sm:p-7 flex flex-col ${
                  speedModalClosing ? "modal-slide-left-out" : "modal-slide-right-in"
                } motion-reduce:animate-none`}
              >
                <div className="flex items-start justify-between gap-4 mb-5">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-xcannes-green/90">
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M13 2L3 14h7l-1 8 10-12h-7l1-8z" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                    <div>
                      <h4 className="text-[21px] sm:text-[24px] font-semibold text-white leading-tight">
                        {t("home_v2_hero_speed_modal_title", "Pourquoi c'est rapide")}
                      </h4>
                      <p className="mt-1.5 text-[17.5px] sm:text-[13.5px] text-white/65 leading-[1.5]">
                        {t(
                          "home_v2_hero_speed_modal_subtitle",
                          "XCANNES s'appuie sur le réseau XRP Ledger pour valider les transactions en quelques secondes."
                        )}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => closeSpeedModal()}
                    className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 hover:text-white transition-colors shrink-0"
                    aria-label={t("home_v2_hero_speed_modal_close", "Fermer")}
                  >
                    ✕
                  </button>
                </div>

                <div className="mt-5 flex-1 min-h-0 overflow-y-auto pr-2 md:overflow-visible md:pr-0">
                  <div className="space-y-3">
                    {[
                      t(
                        "home_v2_hero_speed_modal_point_1",
                        "Transactions XRPL natives : validation on-chain en quelques secondes."
                      ),
                      t(
                        "home_v2_hero_speed_modal_point_2",
                        "Signature immédiate dans votre wallet, sans délais bancaires."
                      ),
                      t(
                        "home_v2_hero_speed_modal_point_3",
                        "Transactions préremplies : vous validez, c'est terminé."
                      ),
                      t(
                        "home_v2_hero_speed_modal_point_4",
                        "Engagement XCANNES : < 3 s en conditions normales."
                      ),
                    ].map((line) => (
                      <div key={line} className="flex items-start gap-3">
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-xcannes-green/70 flex-shrink-0" />
                        <span className="text-[18.5px] sm:text-[14.5px] text-white/80 leading-relaxed">{line}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 text-[16.5px] sm:text-[12.5px] text-white/50 italic leading-relaxed">
                    {t(
                      "home_v2_hero_speed_modal_note",
                      "En cas de congestion rare du réseau, le délai peut être légèrement supérieur."
                    )}
                  </div>
                </div>

                <div className="mt-6 flex justify-end">
                  <button
                    type="button"
                    onClick={() => closeSpeedModal()}
                    className="px-6 py-2 rounded-lg border border-white/15 bg-white/[0.04] text-white text-[14px] font-medium backdrop-blur-md transition-all duration-200 hover:border-xcannes-green/40 hover:bg-white/[0.08] hover:shadow-[0_0_18px_rgba(24,169,113,0.25)]"
                  >
                    {t("home_v2_hero_speed_modal_cta", "Compris")}
                  </button>
                </div>
              </div>
            </div>,
            speedModalRoot
          )}
        {securityModalRoot &&
          (securityModalOpen || securityModalClosing) &&
          createPortal(
            <div
              className="fixed inset-0 z-[10050] flex items-center justify-center bg-black/70 backdrop-blur-sm px-4"
              onClick={(e) => {
                if (e.target === e.currentTarget) closeSecurityModal();
              }}
            >
              <div
                className={`w-full max-w-[560px] rounded-xl border border-white/10 bg-elevated p-6 sm:p-7 flex flex-col ${
                  securityModalClosing ? "modal-slide-down-out" : "modal-slide-up-in"
                } motion-reduce:animate-none`}
              >
                <div className="flex items-start justify-between gap-4 mb-5">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-xcannes-green/90">
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M12 3l8 4v6c0 5-4 7.5-8 8-4-0.5-8-3-8-8V7l8-4z" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                    <div>
                      <h4 className="text-[23px] sm:text-[24px] font-semibold text-white leading-tight">
                        {t("home_v2_hero_security_modal_title", "Sécurisé")}
                      </h4>
                      <p className="mt-1.5 text-[15.5px] sm:text-[13.5px] text-white/65 leading-[1.5]">
                        {t(
                          "home_v2_hero_security_modal_subtitle",
                          "Chaque transaction est validée sous votre contrôle exclusif."
                        )}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => closeSecurityModal()}
                    className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 hover:text-white transition-colors shrink-0"
                    aria-label={t("home_v2_hero_security_modal_close", "Fermer")}
                  >
                    ✕
                  </button>
                </div>

                <div className="mt-5 flex-1 min-h-0 overflow-y-auto pr-2 md:overflow-visible md:pr-0">
                  <div className="space-y-3">
                    {[
                      t(
                        "home_v2_hero_security_modal_point_1",
                        "Non‑custodial : XCANNES ne détient pas vos fonds."
                      ),
                      t(
                        "home_v2_hero_security_modal_point_2",
                        "Chaque action est validée par vous, jamais automatiquement."
                      ),
                      t(
                        "home_v2_hero_security_modal_point_3",
                        "Transactions enregistrées sur le réseau, traçables et vérifiables."
                      ),
                      t(
                        "home_v2_hero_security_modal_point_5",
                        "XCANNES renforce la sécurité des transactions grâce à un wallet non-custodial intégré à l’écosystème XRPL."
                      ),
                      t(
                        "home_v2_hero_security_modal_point_4",
                        "Les transactions ne peuvent être validées qu’après authentification sur l’appareil de l’utilisateur, par code PIN ou biométrie."
                      ),
                    ].map((line) => (
                      <div key={line} className="flex items-start gap-3">
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-xcannes-green/70 flex-shrink-0" />
                        <span className="text-[16.5px] sm:text-[14.5px] text-white/80 leading-relaxed">{line}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 text-[14.5px] sm:text-[12.5px] text-white/50 italic leading-relaxed">
                    {t(
                      "home_v2_hero_security_modal_note",
                      "Vous gardez le contrôle, XCANNES n’agit jamais à votre place."
                    )}
                  </div>
                </div>

                <div className="mt-6 flex justify-end">
                  <button
                    type="button"
                    onClick={() => closeSecurityModal()}
                    className="px-6 py-2 rounded-lg border border-white/15 bg-white/[0.04] text-white text-[14px] font-medium backdrop-blur-md transition-all duration-200 hover:border-xcannes-green/40 hover:bg-white/[0.08] hover:shadow-[0_0_18px_rgba(24,169,113,0.25)]"
                  >
                    {t("home_v2_hero_security_modal_cta", "Compris")}
                  </button>
                </div>
              </div>
            </div>,
            securityModalRoot
          )}
        {feesModalRoot &&
          (feesModalOpen || feesModalClosing) &&
          createPortal(
            <div
              className="fixed inset-0 z-[10050] flex items-center justify-center bg-black/70 backdrop-blur-sm px-4"
              onClick={(e) => {
                if (e.target === e.currentTarget) closeFeesModal();
              }}
            >
              <div
                className={`w-full max-w-[560px] rounded-xl border border-white/10 bg-elevated p-6 sm:p-7 ${
                  feesModalClosing ? "modal-slide-right-out" : "modal-slide-left-in"
                } motion-reduce:animate-none`}
              >
                <div className="flex items-start justify-between gap-4 mb-5">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-xcannes-green/90">
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M4 6h16M7 12h10M10 18h4" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                    <div>
                      <h4 className="text-[23px] sm:text-[24px] font-semibold text-white leading-tight">
                        {t("home_v2_hero_fees_modal_title", "Économique")}
                      </h4>
                      <p className="mt-1.5 text-[19.5px] sm:text-[13.5px] text-white/65 leading-[1.5]">
                        {t(
                          "home_v2_hero_fees_modal_subtitle",
                          "Des coûts maîtrisés, affichés avant confirmation."
                        )}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => closeFeesModal()}
                    className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 hover:text-white transition-colors shrink-0"
                    aria-label={t("home_v2_hero_fees_modal_close", "Fermer")}
                  >
                    ✕
                  </button>
                </div>

                <div className="mt-5 space-y-3">
                  {[
                    t(
                      "home_v2_hero_fees_modal_point_2",
                      "Frais de conversion : 1 % quelle que soit la devise."
                    ),
                    t(
                      "home_v2_hero_fees_modal_point_3",
                      "Aucun frais XCANNES sur l’envoi et la réception."
                    ),
                    t(
                      "home_v2_hero_fees_modal_point_currency_lines_free_f5",
                      "Activation ou désactivation d’une ligne de compte : gratuit (hors frais réseau XRPL)."
                    ),
                  ].map((line) => (
                    <div key={line} className="flex items-start gap-3">
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-xcannes-green/70 flex-shrink-0" />
                      <span className="text-[20.5px] sm:text-[14.5px] text-white/80 leading-relaxed">{line}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-5 text-[18.5px] sm:text-[12.5px] text-white/50 italic leading-relaxed">
                  {t(
                    "home_v2_hero_fees_modal_note_currency_lines_free_f5",
                    "Aucun frais XCANNES n’est prélevé pour activer une devise."
                  )}
                </div>

                <div className="mt-6 flex justify-end">
                  <button
                    type="button"
                    onClick={() => closeFeesModal()}
                    className="px-6 py-2 rounded-lg border border-white/15 bg-white/[0.04] text-white text-[14px] font-medium backdrop-blur-md transition-all duration-200 hover:border-xcannes-green/40 hover:bg-white/[0.08] hover:shadow-[0_0_18px_rgba(24,169,113,0.25)]"
                  >
                    {t("home_v2_hero_fees_modal_cta", "Compris")}
                  </button>
                </div>
              </div>
            </div>,
            feesModalRoot
          )}
        {valueModalRoot &&
          (valueModalOpen || valueModalClosing) &&
          createPortal(
            <div
              className="fixed inset-0 z-[10050] flex items-center justify-center bg-black/70 backdrop-blur-sm px-4"
              onClick={(e) => {
                if (e.target === e.currentTarget) closeValueModal();
              }}
            >
              <div
                className={`w-full max-w-[560px] rounded-xl border border-white/10 bg-elevated p-6 sm:p-7 ${
                  valueModalClosing ? "modal-slide-up" : "modal-slide-down"
                } motion-reduce:animate-none`}
              >
                {/* Header avec icône */}
                <div className="flex items-start justify-between gap-4 mb-5">
                  <div className="flex items-start gap-3">
                    {/* Icône ancre/bouclier */}
                    <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
                      <svg className="w-5 h-5 text-xcannes-green" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                      </svg>
                    </div>
                    <div>
                      <h4 className="text-[23px] sm:text-[24px] font-semibold text-white leading-tight">
                        {t("home_v2_hero_value_modal_title", "Protégé contre la volatilité")}
                      </h4>
                      <p className="mt-1.5 text-[13.5px] text-white/65 leading-[1.5]">
                        {t(
                          "home_v2_hero_value_modal_subtitle",
                          "Même si la devise locale bouge, votre référence USD (RLUSD) reste la même."
                        )}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => closeValueModal()}
                    className="flex-shrink-0 inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 hover:text-white transition-colors"
                    aria-label={t("home_v2_hero_value_modal_close", "Fermer")}
                  >
                    ✕
                  </button>
                </div>

                {/* Points principaux */}
                <div className="mt-5 space-y-3">
                  {(
                    isMobile
                      ? [
                          {
                            key: "point_1",
                            text: t(
                              "home_v2_hero_value_modal_point_1",
                              "Le montant que vous validez est en devise locale."
                            ),
                          },
                        ]
                      : [
                          {
                            key: "point_1",
                            text: t(
                              "home_v2_hero_value_modal_point_1",
                              "Le montant que vous validez est en devise locale."
                            ),
                          },
                          {
                            key: "point_2",
                            text: t(
                              "home_v2_hero_value_modal_point_2",
                              "Les montants locaux suivent le taux du marché."
                            ),
                          },
                          {
                            key: "point_3",
                            text: t(
                              "home_v2_hero_value_modal_point_3",
                              "La référence USD (RLUSD) reste stable et lisible."
                            ),
                          },
                        ]
                  ).map((line) => (
                    <div key={line.key} className="flex items-start gap-3">
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-xcannes-green/70 flex-shrink-0" />
                      <span className="text-[14.5px] text-white/80 leading-relaxed">{line.text}</span>
                    </div>
                  ))}
                </div>

                {/* Bloc Exemple visuel */}
                <div className="mt-6">
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <div className="text-[12px] font-semibold text-xcannes-green uppercase tracking-[0.2em]">
                      {t("home_v2_hero_value_modal_example_title", "Exemple")}
                    </div>
                    {t("home_v2_hero_value_modal_example_rate", "").trim() ? (
                      <div className="text-[11px] text-white/50">
                        {t("home_v2_hero_value_modal_example_rate", "Taux initial 1,18 → 1,10")}
                      </div>
                    ) : null}
                  </div>

                  {t("home_v2_hero_value_modal_example_intro", "").trim() ? (
                    <p className="text-[13.5px] text-white/65 leading-relaxed mb-4">
                      {t(
                        "home_v2_hero_value_modal_example_intro",
                        "Si vous convertissez 1 EUR au taux 1,18, votre référence devient 1,18 RLUSD."
                      )}
                    </p>
                  ) : null}

                  {/* Mini-schéma visuel */}
                  <div className="mb-4">
                    <div className="flex items-center gap-2 text-[12px] text-white/60 mb-3">
                      <div className="flex items-center justify-center w-7 h-7 rounded-md border border-white/10 bg-white/[0.03] text-xcannes-green/90">
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M4 7l6 6 4-4 6 6" strokeLinecap="round" strokeLinejoin="round" />
                          <path d="M20 19H4" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </div>
                      <span className="font-medium">{t("home_v2_hero_value_modal_example_if_eur_falls", "Si l'euro baisse")}</span>
                    </div>

                    <div className="grid gap-3">
                      <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
                        <div className="text-[10px] text-white/45 uppercase tracking-[0.18em] mb-1">
                          {t("home_v2_hero_value_modal_example_today", "Aujourd'hui")}
                        </div>
                        <div className="text-[14px] text-white">1 EUR = 1,18$</div>
                        <div className="text-[12px] text-white/55">
                          {t("home_v2_hero_value_modal_example_ref", "Réf")} : 1,18$
                        </div>
                      </div>

                      {t("home_v2_hero_value_modal_example_rate_moves", "").trim() ? (
                        <div className="flex items-center justify-center gap-2 text-[11px] text-white/45">
                          <span>{t("home_v2_hero_value_modal_example_rate_moves", "Le taux change")}</span>
                          <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M12 5v14" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M7 14l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </div>
                      ) : null}

                      <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
                        <div className="text-[10px] text-white/45 uppercase tracking-[0.18em] mb-1">
                          {t("home_v2_hero_value_modal_example_later", "Plus tard")}
                        </div>
                        <div className="text-[14px] text-white">1 EUR = 1,10$</div>
                        <div className="mt-2 space-y-1">
                          <div className="flex items-center justify-between text-[12px]">
                            <span className="text-white">EUR ≈ 1,07</span>
                            <span className="text-[10px] text-white/45 uppercase tracking-wide">
                              {t("home_v2_hero_value_modal_example_change", "change")}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-[12px]">
                            <span className="text-xcannes-green">USD = 1,18$</span>
                            <span className="text-[10px] text-white/45 uppercase tracking-wide">
                              {t("home_v2_hero_value_modal_example_stable", "stable")}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center gap-2 text-[12px] text-white/60">
                      <div className="flex items-center justify-center w-6 h-6 rounded-md border border-white/10 bg-white/[0.03] text-xcannes-green/90">
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M12 3l8 4v6c0 5-4 7.5-8 8-4-0.5-8-3-8-8V7l8-4z" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </div>
                      <span>{t("home_v2_hero_value_modal_example_usd_anchor", "Référence USD inchangée")}</span>
                    </div>
                  </div>

                  {t("home_v2_hero_value_modal_example_conclusion", "").trim() ? (
                    <div className="mt-4 text-[13.5px] text-white/65 leading-relaxed border-t border-white/10 pt-3">
                      {t(
                        "home_v2_hero_value_modal_example_conclusion",
                        "Si le taux passe à 1,10, l'affichage devient ≈ 1,07 EUR, mais la référence reste 1,18 RLUSD. Vous décidez quand reconvertir."
                      )}
                    </div>
                  ) : null}
                </div>

                {/* Note finale */}
                <div className="mt-5 text-[12.5px] text-white/50 italic leading-relaxed">
                  {t(
                    "home_v2_hero_value_modal_note",
                    "L'affichage local varie avec le marché ; la référence reste USD (RLUSD)."
                  )}
                </div>

                {/* Bouton CTA discret */}
                <div className="mt-6 flex justify-end">
                  <button
                    type="button"
                    onClick={() => closeValueModal()}
                    className="px-6 py-2 rounded-lg border border-white/15 bg-white/[0.04] text-white text-[14px] font-medium backdrop-blur-md transition-all duration-200 hover:border-xcannes-green/40 hover:bg-white/[0.08] hover:shadow-[0_0_18px_rgba(24,169,113,0.25)]"
                  >
                    {t("home_v2_hero_value_modal_cta", "Compris")}
                  </button>
                </div>
              </div>
            </div>,
            valueModalRoot
          )}
      </div>

      <SupportAssistantWidget />
    </>);

}

export async function getServerSideProps({ locale }) {
  const activeLocale = locale || "en";
  // Bundle the homepage catalogs so this route does not depend on public files at runtime.
  const loadCatalog = require.context("../../public/locales", true, /\/common\.json$/, "lazy");
  const english = await loadCatalog("./en/common.json");
  const localized = activeLocale === "en" ? english : await loadCatalog(`./${activeLocale}/common.json`);
  const messages = { ...english, ...localized };
  return {
    props: {
      _nextI18Next: {
        initialLocale: activeLocale,
        ns: ["common"],
        initialI18nStore: {
          en: { common: english },
          [activeLocale]: { common: localized },
        },
      },
      introSlogan: messages.home_intro_slogan || "Your money. Without borders.",
      heroTitleLineOne: messages.home_hero_title_line_one || "Your money.",
      heroTitleLineTwo: messages.home_hero_title_line_two || "Without borders.",
      heroTitleEmphasis: messages.home_v2_hero_title_emphasis || "Send, receive, and manage your money worldwide.",
      heroSubtitle: messages.home_v2_hero_subtitle || "A dollar-based account, accessible in more than 160 reference currencies.",
      heroSignupMessage: messages.home_hero_signup_message,
      discoverWalletLabel: messages.home_hero_discover_xcannes || "Discover XCANNES",
      heroInstall: messages.home_hero_install,
      nativeAppsAvailability: messages.home_hero_native_apps_coming_soon || "Coming soon",
      demoJourneys: messages.home_demo_journeys,
      demoHeading: {
        title: messages.home_v2_demo_title,
        emphasis: getWalletProductCopy(activeLocale).emphasis,
      },
      heroValues: messages.home_hero_values,
      heroPillarFronts: messages.home_hero_pillar_fronts,
      heroPillarBacks: messages.home_hero_pillar_backs,
      pillarFlipLabels: {
        front: messages.home_v2_hero_pillar_1_link || "Learn more",
        back: messages.home_hero_pillar_flip_back || "Back",
      },
      conclusionCopy: getHomeConclusionCopy(activeLocale),
    }
  };
}
