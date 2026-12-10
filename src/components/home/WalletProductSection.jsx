import { useEffect, useRef, useState } from "react";
import { useTranslation } from "next-i18next";
import { ChevronDownIcon, ChevronUpIcon } from "@heroicons/react/24/outline";
import DemoWalletDashboard from "@/components/demo-wallet/DemoWalletDashboard";
import DemoSmartphoneFrame from "./DemoSmartphoneFrame";
import HomeScrollSeparator from "./HomeScrollSeparator";
import WalletEssentialsCards from "@/components/home/WalletEssentialsCards";
import immersiveStyles from "./HomeImmersive.module.css";
import useWalletProductLayout from "./useWalletProductLayout";
import useMobileWalletFullscreen from "./useMobileWalletFullscreen";
import { getWalletProductCopy } from "./walletProductCopy";
import { getHomeLayerTop } from "./homeLayerPositions";

export default function WalletProductSection({ sectionRef }) {
  const { t, i18n } = useTranslation("common");
  const title = t("home_v2_demo_title", "Une interface de compte multi-devises.");
  const subtitle = t("home_v2_demo_subtitle", "Les essentiels, au quotidien.");
  const { emphasis } = getWalletProductCopy(i18n.language);
  const headingRef = useRef(null);
  const gridRef = useRef(null);
  const featuresRef = useRef(null);
  const phoneRef = useRef(null);
  const mobilePhoneRef = useRef(null);
  const mobileScreenRef = useRef(null);
  const desktopNavigation = useRef(null);
  const mobileNavigation = useRef(null);
  const layout = useWalletProductLayout(sectionRef, headingRef, gridRef, featuresRef, phoneRef, title, subtitle);
  const mobileCardsRef = useRef(null);
  const mobileCardsLayerRef = useRef(null);
  const [cardsSeparatorVisible, setCardsSeparatorVisible] = useState(false);
  const [mobileCardsVisible, setMobileCardsVisible] = useState(false);
  const { fullscreen, navigateOut } = useMobileWalletFullscreen(mobilePhoneRef, mobileScreenRef, sectionRef);

  function renderTitle(text, offset = 0) {
    const start = title.indexOf(emphasis);
    if (start < 0) return text;
    const from = Math.max(0, start - offset);
    const to = Math.min(text.length, start + emphasis.length - offset);
    if (from >= to) return text;
    return <>{text.slice(0, from)}<span className="text-[color:var(--xcannes-emerald)]">{text.slice(from, to)}</span>{text.slice(to)}</>;
  }

  function openDemoPath(destination) {
    const section = sectionRef.current;
    const desktop = phoneRef.current?.getClientRects().length > 0;
    const frame = desktop ? phoneRef.current : mobilePhoneRef.current;
    const navigation = desktop ? desktopNavigation.current : mobileNavigation.current;
    if (!section || !frame || !navigation || section.hasAttribute("data-wallet-covered")) return;

    const header = section.parentElement.previousElementSibling?.querySelector("header");
    const headerBottom = header?.parentElement.hasAttribute("inert") ? 0 : header?.getBoundingClientRect().bottom || 0;
    const box = frame.getBoundingClientRect();
    const firstVisibleY = Math.max(headerBottom + 8, box.top + 8);
    const lastVisibleY = Math.min(window.innerHeight - 8, box.bottom - 8);
    const centerX = box.left + box.width / 2;
    const visible = box.top >= headerBottom - 8 && lastVisibleY > firstVisibleY &&
      frame.contains(document.elementFromPoint(centerX, firstVisibleY)) &&
      frame.contains(document.elementFromPoint(centerX, lastVisibleY));
    if (!navigation.open(destination)) return;
    if (visible) return;

    let top = Math.ceil(getHomeLayerTop(section));
    if (!desktop) {
      const framePadding = parseFloat(getComputedStyle(frame.parentElement.parentElement).paddingTop);
      top += headingRef.current.parentElement.offsetTop + headingRef.current.parentElement.offsetHeight + framePadding;
    }
    window.scrollTo({
      top,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  useEffect(() => {
    if (typeof window === "undefined") return;
    const el = mobileCardsRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setMobileCardsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.05, rootMargin: "0px 0px -40px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const layer = mobileCardsLayerRef.current;
    if (!layer) return;
    const observer = new IntersectionObserver(
      ([entry]) => setCardsSeparatorVisible(entry.intersectionRatio >= 0.25),
      { threshold: 0.25 }
    );
    observer.observe(layer);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="demo"
      ref={sectionRef}
      data-product-layout={layout ? "" : undefined}
      data-home-demo-fullscreen={fullscreen ? "" : undefined}
      className={`sticky-layer sticky-layer--cover z-[3] ${immersiveStyles.walletLayer} ${immersiveStyles.product}`}
    >
      <HomeScrollSeparator atViewportTop />

      {/* ===== Titre (commun mobile + desktop) ===== */}
      <div className={`${immersiveStyles.heading} px-4 sm:px-6`}>
        <div ref={headingRef} className="relative max-w-7xl mx-auto text-center">
          <h2 className="relative text-3xl sm:text-4xl font-montserrat font-semibold mb-3 text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]">
            <span className={immersiveStyles.sourceText}>{renderTitle(title)}</span>
            {layout?.title.map(({ text, start, style }, index) => (
              <span key={index} aria-hidden="true" className={immersiveStyles.movingText} style={style}>{renderTitle(text, start)}</span>
            ))}
          </h2>
          <p className="relative text-lg sm:text-lg text-white/80 font-[400] max-w-3xl mx-auto">
            <span className={immersiveStyles.sourceText}>{subtitle}</span>
            {layout?.subtitle.map(({ text, style, direct }, index) => (
              <span key={index} aria-hidden="true" data-direct-motion={direct ? "" : undefined} className={immersiveStyles.movingText} style={style}>{text}</span>
            ))}
          </p>
        </div>
      </div>

      {/* ===== MOBILE : stacked sticky layout ===== */}
      <div className="lg:hidden">
        {/* Wallet demo – sticky, reste derrière */}
        <div className={`sticky z-[1] bg-xcannes-surface-demo ${immersiveStyles.mobileDemoStage}`}>
          <div className="px-4 sm:px-6 pt-[var(--home-demo-padding)] pb-4">
            <div className="relative max-w-7xl mx-auto flex justify-center">
              <div ref={mobilePhoneRef} className={`w-full max-w-[440px] ${immersiveStyles.mobileDemoSlot}`}>
                <DemoSmartphoneFrame>
                  <div
                    ref={mobileScreenRef}
                    className={`${immersiveStyles.demoScreen} ${immersiveStyles.mobileDemoScreen}`}
                  >
                    {fullscreen && (
                      <button
                        type="button"
                        className={immersiveStyles.demoFullscreenExit}
                        aria-label={t("home_v2_demo_previous_section")}
                        onClick={() => navigateOut(-1)}
                      >
                        <ChevronUpIcon aria-hidden="true" className="h-5 w-5" />
                      </button>
                    )}
                    <DemoWalletDashboard
                      navigationRef={mobileNavigation}
                      defaultWalletId="A"
                      allowBackgroundScrollOnMobile={!fullscreen}
                      mobilePresentation
                    />
                    {fullscreen && (
                      <button
                        type="button"
                        className={immersiveStyles.demoFullscreenExit}
                        aria-label={t("home_v2_demo_next_section")}
                        onClick={() => navigateOut(1)}
                      >
                        <ChevronDownIcon aria-hidden="true" className="h-5 w-5" />
                      </button>
                    )}
                  </div>
                </DemoSmartphoneFrame>
              </div>
            </div>
          </div>
        </div>

        {/* Cartes explicatives – scrollent par-dessus le wallet demo */}
        <div ref={mobileCardsLayerRef} data-home-demo-cards className={`${immersiveStyles.demoCardsLayer} sticky-layer--cover relative z-[2] bg-xcannes-surface-demo overflow-x-clip`}>
          <HomeScrollSeparator className={cardsSeparatorVisible ? undefined : immersiveStyles.cardsSeparatorHidden} />
          <div
            ref={mobileCardsRef}
            className={`${immersiveStyles.demoCardsContent} px-4 sm:px-6 pt-6 pb-16 mobile-cards-slide-in${mobileCardsVisible ? ' is-visible' : ''}`}
          >
            <div className={`${immersiveStyles.demoCardsBody} relative max-w-7xl mx-auto md:max-w-lg`}>
              <WalletEssentialsCards className={immersiveStyles.demoCardsList} variant="home" onOpenDemo={openDemoPath} />
            </div>
          </div>
        </div>
      </div>

      {/* ===== DESKTOP : layout grid côte à côte ===== */}
      <div className={`hidden lg:block px-4 sm:px-6 pb-24 ${immersiveStyles.desktop}`}>
        <div className="relative max-w-7xl mx-auto">
          <div ref={gridRef} className={`${immersiveStyles.columns} grid lg:grid-cols-[1.05fr_0.95fr] lg:gap-0 items-start`}>
            <div className={`relative flex flex-col gap-8 lg:pr-10 lg:border-r lg:border-white/10 ${immersiveStyles.featureColumn}`}>
              <div ref={featuresRef} className={immersiveStyles.features}>
                <WalletEssentialsCards
                  variant="home"
                  onOpenDemo={openDemoPath}
                  onDiscover={() => phoneRef.current?.focus({ preventScroll: true })}
                />
              </div>
            </div>

            <div className="flex justify-center">
              <div ref={phoneRef} tabIndex={-1} className={`w-full max-w-[440px] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-emerald-400 ${immersiveStyles.phone}`}>
                <DemoSmartphoneFrame>
                  <div className={immersiveStyles.demoScreen}>
                    <DemoWalletDashboard
                      navigationRef={desktopNavigation}
                      defaultWalletId="A"
                      allowBackgroundScrollOnMobile
                      mobilePresentation
                    />
                  </div>
                </DemoSmartphoneFrame>
              </div>
            </div>
          </div>
        </div>
      </div>

    </section>
  );
}
