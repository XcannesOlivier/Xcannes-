import { useEffect, useState } from "react";

const MOBILE_VIEWPORT = "(width < 768px)";
const SCROLL_IDLE_MS = 140;
const EXIT_SCROLL_DISTANCE = 8;
const SWIPE_DISTANCE = 12;

function hasOpenDialog(screen) {
  return [...screen.querySelectorAll('[role="dialog"], [aria-modal="true"]')]
    .some((dialog) => dialog.getClientRects().length > 0);
}

function pageScrollLocked() {
  return document.documentElement.style.overflow === "hidden";
}

function isFullyVisible(slot) {
  const viewport = window.visualViewport;
  if (viewport && Math.abs(viewport.scale - 1) > 0.01) return false;
  const viewportTop = viewport?.offsetTop ?? 0;
  const viewportBottom = viewportTop + (viewport?.height ?? window.innerHeight);
  const { top, bottom, left, width, height } = slot.getBoundingClientRect();
  if (height <= 0 || top < viewportTop - 1 || bottom > viewportBottom + 1) return false;

  // Sticky sections can cover the wallet even when its bounds fit in the viewport.
  const x = left + width / 2;
  const first = document.elementFromPoint(x, top + 4);
  const last = document.elementFromPoint(x, bottom - 4);
  return slot.contains(first) && slot.contains(last);
}

export default function useMobileWalletFullscreen(slotRef, screenRef) {
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    const slot = slotRef.current;
    const screen = screenRef.current;
    if (!slot || !screen) return;

    const mobile = window.matchMedia(MOBILE_VIEWPORT);
    const viewport = window.visualViewport;
    let visibilityTimer;
    let scrollCheck;
    let slotIntersects = false;
    let openedAt = null;
    let openedDuringVisit = false;
    let touching = false;
    let swipe;

    function canChangeFullscreen() {
      return !pageScrollLocked() && !hasOpenDialog(screen);
    }

    function close() {
      openedAt = null;
      setFullscreen(false);
      scheduleVisibilityCheck();
    }

    function checkVisibility() {
      if (!mobile.matches || touching || openedAt !== null || !canChangeFullscreen()) return;

      if (!isFullyVisible(slot)) {
        openedDuringVisit = false;
        return;
      }
      if (openedDuringVisit) return;

      openedDuringVisit = true;
      openedAt = window.scrollY;
      setFullscreen(true);
    }

    function scheduleVisibilityCheck() {
      window.clearTimeout(visibilityTimer);
      // Let the swipe and its momentum finish before replacing the embedded screen.
      if (mobile.matches && !touching && openedAt === null) {
        visibilityTimer = window.setTimeout(checkVisibility, SCROLL_IDLE_MS);
      }
    }

    function onScroll() {
      if (openedAt === null) {
        scheduleVisibilityCheck();
      } else if (Math.abs(window.scrollY - openedAt) >= EXIT_SCROLL_DISTANCE && canChangeFullscreen()) {
        close();
      }
    }

    function watchSlotScroll() {
      window.clearInterval(scrollCheck);
      if (!mobile.matches || !slotIntersects) return;
      // WebKit can update the scroll position without delivering every scroll event.
      let lastPosition = window.scrollY;
      scrollCheck = window.setInterval(() => {
        const position = window.scrollY;
        if (position === lastPosition) return;
        lastPosition = position;
        onScroll();
      }, 50);
    }

    function onViewportModeChange() {
      if (!mobile.matches) {
        touching = false;
        swipe = undefined;
        openedDuringVisit = false;
        if (openedAt !== null) close();
      }
      watchSlotScroll();
      scheduleVisibilityCheck();
    }

    function onTouchStart(event) {
      if (!mobile.matches) return;
      touching = true;
      swipe = undefined;
      window.clearTimeout(visibilityTimer);
      const target = event.target;
      if (openedAt === null || event.touches.length !== 1 || !(target instanceof Element) || !screen.contains(target) ||
          target.closest('[role="menu"]') || !canChangeFullscreen()) return;

      const { clientX, clientY } = event.touches[0];
      const list = target.closest("[data-demo-wallet-token-scroll]");
      swipe = {
        clientX,
        clientY,
        position: window.scrollY,
        canScrollUp: list?.scrollTop > 1,
        canScrollDown: list ? list.scrollHeight - list.clientHeight - list.scrollTop > 1 : false,
      };
    }

    function onTouchEnd(event) {
      touching = event.touches.length > 0;
      const start = swipe;
      swipe = undefined;
      if (openedAt === null) {
        scheduleVisibilityCheck();
        return;
      }
      if (!start || touching || event.type === "touchcancel" || !canChangeFullscreen()) return;

      const end = event.changedTouches[0];
      const delta = start.clientY - end.clientY;
      const listCanScroll = delta > 0 ? start.canScrollDown : start.canScrollUp;
      if (listCanScroll || Math.abs(delta) < SWIPE_DISTANCE ||
          Math.abs(delta) <= Math.abs(start.clientX - end.clientX)) return;

      close();
      // A swipe on the fixed screen can end without moving the page in WebKit.
      if (Math.abs(window.scrollY - start.position) < EXIT_SCROLL_DISTANCE) {
        window.scrollTo({ top: start.position + delta, behavior: "instant" });
      }
    }

    function onKeyDown(event) {
      if (openedAt !== null && event.key === "Escape" && !event.defaultPrevented && canChangeFullscreen()) {
        event.preventDefault();
        close();
      }
    }

    const size = new ResizeObserver(scheduleVisibilityCheck);
    size.observe(slot);
    const visibility = new IntersectionObserver(([entry]) => {
      slotIntersects = entry.isIntersecting;
      watchSlotScroll();
      onScroll();
    }, { threshold: [0, 1] });
    visibility.observe(slot);
    const touchOptions = { passive: true, capture: true };
    window.addEventListener("touchstart", onTouchStart, touchOptions);
    window.addEventListener("touchend", onTouchEnd, touchOptions);
    window.addEventListener("touchcancel", onTouchEnd, touchOptions);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", scheduleVisibilityCheck);
    window.addEventListener("keydown", onKeyDown);
    viewport?.addEventListener("resize", scheduleVisibilityCheck);
    viewport?.addEventListener("scroll", scheduleVisibilityCheck);
    mobile.addEventListener("change", onViewportModeChange);
    scheduleVisibilityCheck();

    return () => {
      window.clearTimeout(visibilityTimer);
      window.clearInterval(scrollCheck);
      size.disconnect();
      visibility.disconnect();
      window.removeEventListener("touchstart", onTouchStart, touchOptions);
      window.removeEventListener("touchend", onTouchEnd, touchOptions);
      window.removeEventListener("touchcancel", onTouchEnd, touchOptions);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", scheduleVisibilityCheck);
      window.removeEventListener("keydown", onKeyDown);
      viewport?.removeEventListener("resize", scheduleVisibilityCheck);
      viewport?.removeEventListener("scroll", scheduleVisibilityCheck);
      mobile.removeEventListener("change", onViewportModeChange);
    };
  }, [slotRef, screenRef]);

  return fullscreen;
}
