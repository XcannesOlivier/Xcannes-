import { useEffect, useId, useImperativeHandle, useRef, useState } from "react";
import { ArrowsPointingInIcon, ArrowsPointingOutIcon } from "@heroicons/react/24/outline";
import { useTranslation } from "next-i18next";
import DemoWalletDashboard from "@/components/demo-wallet/DemoWalletDashboard";
import DemoSmartphoneFrame from "./DemoSmartphoneFrame";
import WalletEssentialsCards from "@/components/home/WalletEssentialsCards";
import immersiveStyles from "./HomeImmersive.module.css";
import useJourneyLinkHighlight from "./useJourneyLinkHighlight";
import useWalletProductLayout from "./useWalletProductLayout";
import useMobileWalletFullscreen from "./useMobileWalletFullscreen";

export default function WalletProductSection({ sectionRef, openDemoRef, heading, journeys, fullscreenLabels, demoReferenceTime }) {
  const { t } = useTranslation("common");
  const { title, emphasis } = heading;
  const subtitle = t("home_v2_demo_subtitle", "Les essentiels, au quotidien.");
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
  const [mobileCardsVisible, setMobileCardsVisible] = useState(false);
  const [fullscreenDestination, setFullscreenDestination] = useState(null);
  const { isMobile, fullscreen, openFullscreen, toggleFullscreen } = useMobileWalletFullscreen(mobilePhoneRef, mobileScreenRef, sectionRef);
  const previewOnly = isMobile && !fullscreen;
  const fullscreenHintId = useId();
  const fullscreenLabel = fullscreen ? fullscreenLabels.reduce : fullscreenLabels.expand;
  const FullscreenIcon = fullscreen ? ArrowsPointingInIcon : ArrowsPointingOutIcon;
  useJourneyLinkHighlight(sectionRef);

  useEffect(() => {
    if (!fullscreenDestination) return;
    if (fullscreen) mobileNavigation.current?.open(fullscreenDestination);
    setFullscreenDestination(null);
  }, [fullscreen, fullscreenDestination]);

  useImperativeHandle(openDemoRef, () => ({
    open() {
      if (openFullscreen()) return true;
      const section = sectionRef.current;
      if (!section) return false;
      window.scrollBy({ top: section.getBoundingClientRect().top, behavior: "instant" });
      const target = phoneRef.current?.offsetWidth ? phoneRef.current : section;
      target.focus({ preventScroll: true });
      return true;
    },
  }), [openFullscreen, sectionRef]);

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
    if (!section || !frame || !navigation) return;

    if (previewOnly) {
      if (openFullscreen()) setFullscreenDestination(destination);
      return;
    }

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

    window.scrollBy({
      top: desktop ? section.getBoundingClientRect().top : box.top - headerBottom,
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

  return (
    <section
      id="demo"
      ref={sectionRef}
      tabIndex={-1}
      data-product-layout={layout ? "" : undefined}
      data-home-demo-fullscreen={fullscreen ? "" : undefined}
      className={`${immersiveStyles.walletLayer} ${immersiveStyles.product}`}
    >
      {/* ===== Titre (commun mobile + desktop) ===== */}
      <div className={`${immersiveStyles.heading} px-4 sm:px-6`}>
        <div ref={headingRef} className="relative max-w-7xl mx-auto text-center">
          <h2 className="relative whitespace-pre-line text-3xl sm:text-4xl font-montserrat font-semibold mb-3 text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]">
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

      <div className="lg:hidden">
        <div data-demo-stage className={immersiveStyles.mobileDemoStage}>
          <div className="px-4 sm:px-6 pt-[var(--home-demo-padding)] pb-4">
            <div className="relative max-w-7xl mx-auto flex justify-center max-md:flex-col max-md:items-center">
              <p
                id={fullscreenHintId}
                className={`mb-2 w-full max-w-[440px] px-3 text-end text-xs leading-snug text-white/60 md:hidden${fullscreen ? " invisible" : ""}`}
              >
                <span aria-hidden="true" className="me-1 font-semibold text-emerald-400/80">*</span>
                {fullscreenLabels.hint}
              </p>
              <div ref={mobilePhoneRef} className={`w-full max-w-[440px] ${immersiveStyles.mobileDemoSlot}`}>
                <DemoSmartphoneFrame>
                  <div
                    ref={mobileScreenRef}
                    tabIndex={-1}
                    className={`${immersiveStyles.demoScreen} ${immersiveStyles.mobileDemoScreen}`}
                  >
                    <DemoWalletDashboard
                      navigationRef={mobileNavigation}
                      defaultWalletId="A"
                      demoReferenceTime={demoReferenceTime}
                      allowBackgroundScrollOnMobile={!fullscreen}
                      previewOnly={previewOnly}
                      fullscreenControl={
                        <button
                          type="button"
                          onClick={toggleFullscreen}
                          className="relative grid size-11 shrink-0 place-items-center rounded-md text-white/60 hover:text-white focus-visible:outline focus-visible:outline-1 focus-visible:outline-white/70 active:scale-95 md:hidden"
                          aria-label={fullscreenLabel}
                          aria-describedby={fullscreen ? undefined : fullscreenHintId}
                        >
                          <FullscreenIcon className="size-[22px]" aria-hidden="true" />
                          {!fullscreen && (
                            <span aria-hidden="true" className="absolute end-1 top-1.5 text-xs font-semibold leading-none text-emerald-400/80">*</span>
                          )}
                        </button>
                      }
                      mobilePresentation
                    />
                  </div>
                </DemoSmartphoneFrame>
              </div>
            </div>
          </div>
        </div>

        <div data-home-demo-cards className={immersiveStyles.demoCardsLayer}>
          <div
            ref={mobileCardsRef}
            className={`${immersiveStyles.demoCardsContent} px-4 sm:px-6 pt-6 pb-16 mobile-cards-slide-in${mobileCardsVisible ? ' is-visible' : ''}`}
          >
            <div className={`${immersiveStyles.demoCardsBody} relative max-w-7xl mx-auto md:max-w-lg`}>
              <WalletEssentialsCards className={immersiveStyles.demoCardsList} variant="home" journeys={journeys} onOpenDemo={openDemoPath} />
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
                  journeys={journeys}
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
                      demoReferenceTime={demoReferenceTime}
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
