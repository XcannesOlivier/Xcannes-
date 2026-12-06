import { useCallback, useEffect, useRef } from "react";

const clampProgress = (value) => Math.min(1, Math.max(0, value));
const PILLARS_FADE_HEIGHT = 30;

function getEntranceProgress(section, pillars) {
  const viewport = window.innerHeight;
  const { top } = section.getBoundingClientRect();
  if (top >= viewport) return 0;
  if (top <= 0) return 1;

  // Start at the same edge where the demo first covers the visible pillars.
  const coverEdge = Math.min(viewport, pillars.getBoundingClientRect().bottom);
  return coverEdge > 0 ? clampProgress(1 - top / coverEdge) : 0;
}

export default function useHomeImmersiveHeader(shellRef, pillarsRef, sectionRef, coverRef, runwayRef, footerRef) {
  const onScroll = useRef(null);

  useEffect(() => {
    const shell = shellRef.current;
    const header = shell?.querySelector("header");
    const pillars = pillarsRef.current;
    const section = sectionRef.current;
    const cover = coverRef.current;
    const runway = runwayRef.current;
    const footer = footerRef.current;
    if (!header || !pillars || !section || !cover || !runway || !footer) return;
    const conclusion = cover.querySelector("[data-home-conclusion]");
    const conclusionTitle = conclusion?.querySelector("#home-conclusion-title");
    const conclusionSteps = conclusion?.querySelectorAll("[data-conclusion-step]");
    const conclusionAction = conclusionSteps?.[conclusionSteps.length - 1];
    const bodyViewport = conclusion?.querySelector("[data-conclusion-viewport]");
    const conclusionBody = bodyViewport?.querySelector("[data-conclusion-body]");

    const wideScreen = window.matchMedia("(min-width: 768px)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const productMotion = window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)");
    let frame = 0;
    let resumeTimer = 0;
    let progress = 0;
    let productProgress = 0;
    let pillarsBackdropOpacity = 0;
    let busy = false;
    let covered = false;
    let sectionHeight;
    let viewportInset;
    let fadeEnd;
    let conclusionDepth = 0;
    let conclusionRevealEnd = 0;
    let conclusionStop;
    let conclusionHeight;
    let conclusionMinHeight;
    let bodyStart = 0;
    let bodyHeight = 0;
    let bodyOverflow = 0;
    let bodyScroll = 0;
    let bottomPaddingLimit;
    let actionCenter = 0;
    let actionCovered = false;

    function stopResume() {
      if (!resumeTimer) return;
      window.clearTimeout(resumeTimer);
      resumeTimer = 0;
      shell.removeAttribute("data-immersive-resuming");
    }

    function render(next) {
      if (next === progress) return;
      progress = next;
      shell.style.setProperty("--home-immersive-progress", String(progress));
      shell.toggleAttribute("data-immersive-active", progress > 0);
      shell.toggleAttribute("data-immersive-hidden", progress === 1);
      shell.toggleAttribute("inert", progress === 1);
    }

    function refresh() {
      frame = 0;
      const viewport = document.documentElement.clientHeight;
      const pillarsTop = pillars.getBoundingClientRect().top;
      const pillarsStop = parseFloat(getComputedStyle(pillars).top);
      // Keep the entrance fade, then back it with a solid surface as the pillars pin.
      const backdropOpacity = clampProgress(1 - (pillarsTop - pillarsStop) / PILLARS_FADE_HEIGHT);
      const coverTop = cover.getBoundingClientRect().top;
      let flowTop = coverTop;
      let footerTop;
      if (coverTop < viewport && (bodyOverflow > 0 || (conclusionStop > fadeEnd && coverTop > fadeEnd))) {
        // The footer marks the end of the fourth block's natural scroll distance.
        footerTop = footer.getBoundingClientRect().top;
        flowTop = Math.min(coverTop, footerTop - conclusionHeight - bodyOverflow);
      }
      const nextBodyScroll = Math.min(bodyOverflow, Math.max(0, conclusionStop - flowTop));
      if (conclusion && nextBodyScroll !== bodyScroll) {
        bodyScroll = nextBodyScroll;
        conclusion.style.setProperty("--conclusion-body-scroll", `${bodyScroll}px`);
      }
      const depth = viewport - flowTop;
      const covering = clampProgress(depth / Math.max(1, viewport - fadeEnd));
      const revealDepth = Math.min(conclusionRevealEnd, Math.max(0, depth));
      if (conclusion && revealDepth !== conclusionDepth) {
        conclusionDepth = revealDepth;
        conclusion.style.setProperty("--conclusion-depth", String(revealDepth));
      }
      if (conclusionAction && (bodyOverflow > 0 || covering === 1 || actionCovered)) {
        const visibleCenter = actionCenter - bodyScroll;
        const clipped = bodyOverflow > 0 && visibleCenter > bodyStart + bodyHeight;
        const nextActionCovered = clipped ||
          (footerTop ?? footer.getBoundingClientRect().top) <= coverTop + visibleCenter;
        if (nextActionCovered !== actionCovered) {
          actionCovered = nextActionCovered;
          conclusionAction.toggleAttribute("inert", actionCovered);
        }
      }
      const product = covering > 0 ? 1 : wideScreen.matches ? getEntranceProgress(section, pillars) : 0;
      const headerFadeEnd = Math.max(fadeEnd, conclusionStop);
      const headerCovering = clampProgress(depth / Math.max(1, viewport - headerFadeEnd));
      const next = wideScreen.matches ? product * (1 - headerCovering) : 0;
      render(busy ? 0 : next);
      if (backdropOpacity !== pillarsBackdropOpacity) {
        pillarsBackdropOpacity = backdropOpacity;
        pillars.style.setProperty("--home-pillars-backdrop-opacity", String(backdropOpacity));
        pillars.toggleAttribute("data-pillars-fade-settled", backdropOpacity === 1);
      }
      const nextProduct = productMotion.matches ? product : 0;
      if (nextProduct !== productProgress) {
        productProgress = nextProduct;
        section.style.setProperty("--home-product-progress", String(nextProduct));
      }
      if ((covering === 1) !== covered) {
        covered = covering === 1;
        section.toggleAttribute("data-wallet-covered", covered);
        section.toggleAttribute("inert", covered);
      }
    }

    function queueRefresh() {
      if (!frame) frame = window.requestAnimationFrame(refresh);
    }

    function measureLayout() {
      // When the fade is under the header, its opaque surface covers the entire wallet.
      const coverStyle = getComputedStyle(cover);
      const fade = parseFloat(coverStyle.getPropertyValue("--home-cover-fade")) || 0;
      const headerHeight = header.offsetHeight;
      fadeEnd = Math.max(0, headerHeight - fade);
      const viewport = document.documentElement.clientHeight;
      const titleGap = parseFloat(coverStyle.getPropertyValue("--conclusion-title-gap")) || 0;
      const stop = conclusionTitle
        ? headerHeight + titleGap - (conclusionTitle.getBoundingClientRect().top - cover.getBoundingClientRect().top)
        : fadeEnd;
      if (conclusionStop !== stop) {
        conclusionStop = stop;
        cover.style.setProperty("--conclusion-stop", `${stop}px`);
      }
      if (conclusion && bodyViewport && conclusionBody) {
        bodyStart = bodyViewport.getBoundingClientRect().top - cover.getBoundingClientRect().top;
        // On very short windows, trade decorative bottom padding for usable content space.
        const paddingLimit = reducedMotion.matches
          ? viewport
          : Math.max(0, viewport - stop - bodyStart - (conclusionAction?.offsetHeight || 0) - 32);
        if (bottomPaddingLimit !== paddingLimit) {
          bottomPaddingLimit = paddingLimit;
          conclusion.style.setProperty("--conclusion-bottom-padding-limit", `${paddingLimit}px`);
        }
        const paddingBottom = parseFloat(getComputedStyle(conclusion).paddingBottom) || 0;
        const naturalBodyHeight = conclusionBody.getBoundingClientRect().height;
        // Keep one pixel clear of the scroll container's rounded bottom limit.
        const availableBodyHeight = Math.max(1, Math.floor(viewport - stop - bodyStart - paddingBottom - 1));
        const overflow = naturalBodyHeight - availableBodyHeight;
        // Leave room for the button's 2px focus outline and its 4px offset before the footer enters.
        const nextOverflow = !reducedMotion.matches && overflow > 0 ? overflow + 6 : 0;
        if (bodyHeight !== availableBodyHeight) {
          bodyHeight = availableBodyHeight;
          conclusion.style.setProperty("--conclusion-body-height", `${bodyHeight}px`);
        }
        if (bodyOverflow !== nextOverflow) {
          bodyOverflow = nextOverflow;
          conclusion.toggleAttribute("data-conclusion-overflow", bodyOverflow > 0);
          runway.style.height = `${bodyOverflow}px`;
        }
      }
      const footerHeight = footer.getBoundingClientRect().height;
      // Leave a short overlap even when the two natural heights barely fill the screen.
      const minHeight = Math.max(0, viewport - Math.min(fadeEnd, stop) - footerHeight + Math.min(fade, footerHeight));
      if (conclusionMinHeight !== minHeight) {
        conclusionMinHeight = minHeight;
        cover.style.setProperty("--conclusion-min-height", `${minHeight}px`);
      }
      const coverHeight = cover.getBoundingClientRect().height;
      conclusionHeight = coverHeight;
      const inset = Math.max(0, window.innerHeight - viewport);
      if (viewportInset !== inset) {
        viewportInset = inset;
        section.style.setProperty("--wallet-viewport-inset", `${inset}px`);
      }
      const height = section.getBoundingClientRect().height;
      if (sectionHeight !== height) {
        sectionHeight = height;
        section.style.setProperty("--wallet-layer-height", `${height}px`);
      }
      if (conclusionSteps?.length) {
        // Keep reveals ordered even when commitments share the same row.
        const stepTop = (step) => conclusionBody?.contains(step) ? bodyStart + step.offsetTop : step.offsetTop;
        let start = 0;
        for (const step of conclusionSteps) {
          start = Math.max(start + 24, stepTop(step) - 28);
          step.style.setProperty("--reveal-start", String(start));
        }
        conclusionRevealEnd = conclusion.offsetHeight + bodyOverflow;
        actionCenter = stepTop(conclusionAction) + conclusionAction.offsetHeight / 2;
        conclusion.setAttribute("data-conclusion-ready", "");
      }
      queueRefresh();
    }

    function updateInteraction() {
      const wasBusy = busy;
      busy = wideScreen.matches && (header.contains(document.activeElement) ||
        [...header.querySelectorAll('button[aria-expanded="true"]')].some((button) => button.offsetWidth));
      if (wasBusy && !busy && wideScreen.matches) {
        shell.setAttribute("data-immersive-resuming", "");
        window.clearTimeout(resumeTimer);
        resumeTimer = window.setTimeout(stopResume, 180);
      }
      queueRefresh();
    }

    function syncViewport() {
      stopResume();
      if (!wideScreen.matches) render(0);
      measureLayout();
      updateInteraction();
    }

    function updateAfterFocus() {
      // Wait for focus to settle before deciding whether to resume.
      queueMicrotask(updateInteraction);
    }

    onScroll.current = () => {
      stopResume();
      queueRefresh();
    };

    const menus = new MutationObserver(updateInteraction);
    menus.observe(header, { subtree: true, attributes: true, attributeFilter: ["aria-expanded"] });
    const layout = new ResizeObserver(measureLayout);
    layout.observe(document.body);
    layout.observe(pillars);
    layout.observe(section);
    layout.observe(header);
    layout.observe(cover);
    layout.observe(footer);
    if (conclusion) layout.observe(conclusion);
    if (conclusionBody) layout.observe(conclusionBody);
    shell.addEventListener("focusin", updateInteraction);
    shell.addEventListener("focusout", updateAfterFocus);
    window.addEventListener("resize", syncViewport);
    window.addEventListener("pageshow", syncViewport);
    wideScreen.addEventListener("change", syncViewport);
    productMotion.addEventListener("change", queueRefresh);
    reducedMotion.addEventListener("change", measureLayout);
    syncViewport();

    return () => {
      onScroll.current = null;
      window.cancelAnimationFrame(frame);
      stopResume();
      render(0);
      pillars.style.removeProperty("--home-pillars-backdrop-opacity");
      pillars.removeAttribute("data-pillars-fade-settled");
      section.style.removeProperty("--home-product-progress");
      section.style.removeProperty("--wallet-layer-height");
      section.style.removeProperty("--wallet-viewport-inset");
      section.removeAttribute("data-wallet-covered");
      section.removeAttribute("inert");
      conclusion?.removeAttribute("data-conclusion-ready");
      conclusion?.style.removeProperty("--conclusion-depth");
      conclusion?.style.removeProperty("--conclusion-body-height");
      conclusion?.style.removeProperty("--conclusion-body-scroll");
      conclusion?.style.removeProperty("--conclusion-bottom-padding-limit");
      conclusion?.removeAttribute("data-conclusion-overflow");
      conclusionAction?.removeAttribute("inert");
      runway.style.removeProperty("height");
      cover.style.removeProperty("--conclusion-stop");
      cover.style.removeProperty("--conclusion-min-height");
      menus.disconnect();
      layout.disconnect();
      shell.removeEventListener("focusin", updateInteraction);
      shell.removeEventListener("focusout", updateAfterFocus);
      window.removeEventListener("resize", syncViewport);
      window.removeEventListener("pageshow", syncViewport);
      wideScreen.removeEventListener("change", syncViewport);
      productMotion.removeEventListener("change", queueRefresh);
      reducedMotion.removeEventListener("change", measureLayout);
    };
  }, [shellRef, pillarsRef, sectionRef, coverRef, runwayRef, footerRef]);

  return useCallback(() => onScroll.current?.(), []);
}
