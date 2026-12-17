import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { lockBodyScroll } from "@/utils/bodyScrollLock";

const MOBILE_VIEWPORT = "(width < 768px)";

function hasOpenDialog(screen) {
  return document.querySelector("dialog[open]:modal") ||
    [...screen.querySelectorAll('[role="dialog"], [aria-modal="true"], .wallet-modal-panel')]
      .some((dialog) => dialog.getClientRects().length > 0);
}

export default function useMobileWalletFullscreen(slotRef, screenRef, sectionRef) {
  const [isMobile, setIsMobile] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  const openFullscreen = useCallback(() => {
    const slot = slotRef.current;
    const screen = screenRef.current;
    const header = sectionRef.current?.parentElement.previousElementSibling?.querySelector("header");
    if (!window.matchMedia(MOBILE_VIEWPORT).matches || !slot || !screen || !header ||
        document.documentElement.style.overflow === "hidden" || hasOpenDialog(screen)) return false;

    window.scrollBy({ top: slot.getBoundingClientRect().top - header.offsetHeight, behavior: "instant" });
    setFullscreen(true);
    return true;
  }, [slotRef, screenRef, sectionRef]);

  function toggleFullscreen(event) {
    if (!window.matchMedia(MOBILE_VIEWPORT).matches) return;
    event.currentTarget.focus({ preventScroll: true });
    setFullscreen((value) => !value);
  }

  useLayoutEffect(() => {
    const mobile = window.matchMedia(MOBILE_VIEWPORT);
    function onViewportModeChange() {
      setIsMobile(mobile.matches);
      if (!mobile.matches) setFullscreen(false);
    }
    onViewportModeChange();
    mobile.addEventListener("change", onViewportModeChange);
    return () => mobile.removeEventListener("change", onViewportModeChange);
  }, []);

  useLayoutEffect(() => {
    if (!fullscreen) return;
    return lockBodyScroll();
  }, [fullscreen]);

  useEffect(() => {
    const screen = screenRef.current;
    const content = sectionRef.current?.parentElement;
    if (!fullscreen || !screen || !content) return;

    function onKeyDown(event) {
      if (event.key !== "Escape" || event.defaultPrevented || hasOpenDialog(screen)) return;
      event.preventDefault();
      setFullscreen(false);
    }

    // Keep keyboard focus inside the fixed screen while the page is behind it.
    const background = [];
    for (let node = screen; node && node !== content; node = node.parentElement) {
      for (const sibling of node.parentElement.children) {
        if (sibling !== node && sibling instanceof HTMLElement && !sibling.inert) {
          sibling.inert = true;
          background.push(sibling);
        }
      }
    }
    if (!screen.contains(document.activeElement)) screen.focus({ preventScroll: true });

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      for (const element of background) element.inert = false;
    };
  }, [fullscreen, screenRef, sectionRef]);

  return { isMobile, fullscreen, openFullscreen, toggleFullscreen };
}
