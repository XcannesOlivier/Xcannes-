import { useCallback, useEffect, useRef, useState } from "react";
import { HOME_DEMO_FULLSCREEN_REACHED } from "./useHomeScrollStops";

const MOBILE_VIEWPORT = "(width < 768px)";
const EXIT_SCROLL_DISTANCE = 8;

function hasOpenDialog(screen) {
  return [...screen.querySelectorAll('[role="dialog"], [aria-modal="true"]')]
    .some((dialog) => dialog.getClientRects().length > 0);
}

export default function useMobileWalletFullscreen(slotRef, screenRef) {
  const [fullscreen, setFullscreen] = useState(false);
  const expanded = useRef(false);
  const openedAt = useRef(null);
  const touchStart = useRef(null);

  const close = useCallback(() => {
    expanded.current = false;
    setFullscreen(false);
  }, []);

  useEffect(() => {
    const slot = slotRef.current;
    const screen = screenRef.current;
    if (!slot || !screen) return;

    const mobile = window.matchMedia(MOBILE_VIEWPORT);
    let visibilityCheck;
    let scrollCheck;

    function checkExpandedScroll() {
      const moved = Math.abs(window.scrollY - openedAt.current) >= EXIT_SCROLL_DISTANCE;
      if (expanded.current && (!mobile.matches || (moved && document.documentElement.style.overflow !== "hidden" && !hasOpenDialog(screen)))) {
        close();
      }
      if (!expanded.current) window.clearInterval(scrollCheck);
    }

    function checkVisibility() {
      visibilityCheck = undefined;
      if (expanded.current) {
        checkExpandedScroll();
        return;
      }
      if (!mobile.matches || document.documentElement.style.overflow === "hidden") return;

      const position = window.scrollY;

      const { top, bottom, height, left, width } = slot.getBoundingClientRect();
      const viewport = window.innerHeight;
      // On short viewports the embedded wallet can be taller than the screen.
      const fillsView = height > viewport
        ? top <= 1 && bottom >= viewport - 24
        : top >= -1 && bottom <= viewport + 1;
      const x = left + width / 2;
      const first = document.elementFromPoint(x, Math.max(2, top + 4));
      const last = document.elementFromPoint(x, Math.min(viewport - 2, bottom - 4));
      const visible = height > 0 && fillsView && slot.contains(first) && slot.contains(last);

      // Wait until the embedded wallet leaves view before offering fullscreen again.
      if (!visible && openedAt.current !== null && Math.abs(position - openedAt.current) > 24) {
        openedAt.current = null;
      } else if (visible && openedAt.current === null && !hasOpenDialog(screen)) {
        openedAt.current = position;
        expanded.current = true;
        slot.dispatchEvent(new Event(HOME_DEMO_FULLSCREEN_REACHED, { bubbles: true }));
        setFullscreen(true);
        // WebKit can move the page beneath a fixed surface without dispatching scroll.
        window.clearInterval(scrollCheck);
        scrollCheck = window.setInterval(checkExpandedScroll, 50);
      }
    }

    function scheduleCheck() {
      visibilityCheck ??= window.setTimeout(checkVisibility, 32);
    }

    const observer = new ResizeObserver(scheduleCheck);
    observer.observe(slot);
    const visibility = new IntersectionObserver(scheduleCheck, { threshold: [0, 0.75, 0.95, 1] });
    visibility.observe(slot);
    window.addEventListener("scroll", scheduleCheck, { passive: true });
    window.addEventListener("resize", scheduleCheck);
    mobile.addEventListener("change", scheduleCheck);
    scheduleCheck();
    return () => {
      window.clearTimeout(visibilityCheck);
      window.clearInterval(scrollCheck);
      observer.disconnect();
      visibility.disconnect();
      window.removeEventListener("scroll", scheduleCheck);
      window.removeEventListener("resize", scheduleCheck);
      mobile.removeEventListener("change", scheduleCheck);
    };
  }, [close, slotRef, screenRef]);

  function onTouchStart(event) {
    touchStart.current = null;
    if (!fullscreen || event.touches.length !== 1 || hasOpenDialog(event.currentTarget)) return;

    const { clientX, clientY } = event.touches[0];
    const list = event.target.closest("[data-demo-wallet-token-scroll]");
    touchStart.current = {
      clientX,
      clientY,
      position: window.scrollY,
      canScrollUp: list?.scrollTop > 1,
      canScrollDown: list ? list.scrollHeight - list.clientHeight - list.scrollTop > 1 : false,
    };
  }

  function onTouchEnd(event) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!fullscreen || !start || event.touches.length || hasOpenDialog(event.currentTarget)) return;

    const end = event.changedTouches[0];
    const delta = start.clientY - end.clientY;
    const listCanScroll = delta > 0 ? start.canScrollDown : start.canScrollUp;
    if (listCanScroll || Math.abs(delta) < 12 || Math.abs(delta) <= Math.abs(start.clientX - end.clientX)) return;

    // Some browsers keep a touch gesture on the fixed wallet even at the list's edge.
    if (Math.abs(window.scrollY - start.position) < EXIT_SCROLL_DISTANCE) {
      window.scrollTo({ top: start.position + delta, behavior: "instant" });
    }
    close();
  }

  function onKeyDown(event) {
    if (fullscreen && event.key === "Escape" && !event.defaultPrevented && !hasOpenDialog(event.currentTarget)) {
      event.preventDefault();
      close();
    }
  }

  return {
    fullscreen,
    screenEvents: {
      onKeyDown,
      onTouchStart,
      onTouchEnd,
      onTouchCancel: () => { touchStart.current = null; },
    },
  };
}
