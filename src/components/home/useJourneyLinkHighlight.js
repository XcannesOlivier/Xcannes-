import { useEffect } from "react";

const LINK_SELECTOR = "button[data-journey]";
const WALLET_SELECTOR = ".demo-wallet-demo-scope";
const HIGHLIGHT_ATTRIBUTE = "data-journey-highlight";
const HIGHLIGHT_DURATION = 2400;
const IDLE_DURATION = 5000;
const VISIBLE_RATIO = 0.95;

export default function useJourneyLinkHighlight(sectionRef) {
  useEffect(() => {
    const section = sectionRef.current;
    const links = section?.querySelectorAll(LINK_SELECTOR);
    if (!links?.length) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const visibleLinks = new Set();
    const walletPointers = new Set();
    let timer;
    let activeLink;
    let hoveredLink;
    let lastJourney;
    let resumeAt = 0;

    function canRun() {
      return visibleLinks.size > 0 && !document.hidden && !reducedMotion.matches &&
        !hoveredLink && !walletPointers.size && !section.inert &&
        !section.hasAttribute("data-home-demo-fullscreen");
    }

    function stop() {
      window.clearTimeout(timer);
      timer = undefined;
      activeLink?.removeAttribute(HIGHLIGHT_ATTRIBUTE);
      activeLink = undefined;
    }

    function schedule() {
      if (timer !== undefined || !canRun()) return;
      const delay = Math.max(1500 + Math.random() * 1000, resumeAt - performance.now());
      timer = window.setTimeout(highlightNext, delay);
    }

    function highlightNext() {
      timer = undefined;
      if (!canRun()) return;

      const choices = [...visibleLinks].filter((link) => {
        if (link.dataset.journey === lastJourney || link.matches(":focus-visible, :active")) return false;
        // An intersecting link can still be covered by another sticky layer.
        const { left, top, width, height } = link.getBoundingClientRect();
        return link.contains(document.elementFromPoint(left + width / 2, top + height / 2));
      });

      if (!choices.length) {
        schedule();
        return;
      }

      activeLink = choices[Math.floor(Math.random() * choices.length)];
      lastJourney = activeLink.dataset.journey;
      activeLink.setAttribute(HIGHLIGHT_ATTRIBUTE, "");
      timer = window.setTimeout(reset, HIGHLIGHT_DURATION);
    }

    function reset() {
      stop();
      schedule();
    }

    function pause() {
      resumeAt = performance.now() + IDLE_DURATION;
      reset();
    }

    const visibility = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const link = entry.target.querySelector(LINK_SELECTOR);
        if (entry.isIntersecting && entry.intersectionRatio >= VISIBLE_RATIO) {
          visibleLinks.add(link);
        } else {
          visibleLinks.delete(link);
          if (hoveredLink === link) hoveredLink = undefined;
        }
      }
      if (!canRun() || (activeLink && !visibleLinks.has(activeLink))) stop();
      schedule();
    }, { threshold: VISIBLE_RATIO });
    // Observe the wrapper so a scaled link does not change its own visibility threshold.
    links.forEach((link) => visibility.observe(link.parentElement));

    const sectionState = new MutationObserver(reset);
    sectionState.observe(section, { attributes: true, attributeFilter: ["inert", "data-home-demo-fullscreen"] });

    function onPointerOver(event) {
      if (event.pointerType === "touch") return;
      const link = event.target.closest(LINK_SELECTOR);
      if (!link || link === hoveredLink) return;
      hoveredLink = link;
      pause();
    }

    function onPointerOut(event) {
      if (!hoveredLink?.contains(event.target) || hoveredLink.contains(event.relatedTarget)) return;
      hoveredLink = undefined;
      pause();
    }

    function onPointerDown(event) {
      if (event.target.closest(WALLET_SELECTOR)) {
        walletPointers.add(event.pointerId);
      } else if (!event.target.closest(LINK_SELECTOR)) {
        return;
      }
      pause();
    }

    function onPointerEnd(event) {
      if (walletPointers.delete(event.pointerId)) pause();
    }

    function onWalletActivity(event) {
      if (event.target.closest(WALLET_SELECTOR)) pause();
    }

    function onWindowBlur() {
      walletPointers.clear();
      hoveredLink = undefined;
      pause();
    }

    const listeners = new AbortController();
    const options = { capture: true, passive: true, signal: listeners.signal };
    section.addEventListener("pointerover", onPointerOver, options);
    section.addEventListener("pointerout", onPointerOut, options);
    section.addEventListener("pointerdown", onPointerDown, options);
    section.addEventListener("wheel", onWalletActivity, options);
    section.addEventListener("input", onWalletActivity, options);
    document.addEventListener("pointerup", onPointerEnd, options);
    document.addEventListener("pointercancel", onPointerEnd, options);
    document.addEventListener("keydown", pause, options);
    document.addEventListener("visibilitychange", reset, options);
    window.addEventListener("blur", onWindowBlur, options);
    reducedMotion.addEventListener("change", reset, options);

    return () => {
      listeners.abort();
      visibility.disconnect();
      sectionState.disconnect();
      stop();
    };
  }, [sectionRef]);
}
