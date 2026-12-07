import { useEffect, useRef, useState } from "react";
import { lockBodyScroll } from "@/utils/bodyScrollLock";

const MOBILE_VIEWPORT = "(width < 768px)";
const EXIT_SWIPE_DISTANCE = 56;

function hasOpenDialog(screen) {
  return [...screen.querySelectorAll('[role="dialog"], [aria-modal="true"]')]
    .some((dialog) => dialog.getClientRects().length > 0);
}

export default function useMobileWalletFullscreen(slotRef, screenRef, closeButtonRef) {
  const [fullscreen, setFullscreen] = useState(false);
  const openedAt = useRef(null);
  const touchStart = useRef(null);

  useEffect(() => {
    const slot = slotRef.current;
    const screen = screenRef.current;
    if (!slot || !screen) return;

    const mobile = window.matchMedia(MOBILE_VIEWPORT);
    if (fullscreen) {
      const previousFocus = document.activeElement;
      openedAt.current = window.scrollY;
      const release = lockBodyScroll();
      const closeOnDesktop = () => {
        if (!mobile.matches) setFullscreen(false);
      };
      mobile.addEventListener("change", closeOnDesktop);
      closeOnDesktop();
      closeButtonRef.current?.focus({ preventScroll: true });
      return () => {
        release();
        mobile.removeEventListener("change", closeOnDesktop);
        previousFocus?.focus({ preventScroll: true });
      };
    }

    let frame;
    function checkVisibility() {
      frame = undefined;
      if (!mobile.matches || document.documentElement.style.overflow === "hidden") return;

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

      const position = window.scrollY;
      // Restoring the page can briefly move the layout before its sticky sections settle.
      if (!visible && openedAt.current !== null && Math.abs(position - openedAt.current) > 24) {
        openedAt.current = null;
      } else if (visible && openedAt.current === null && !hasOpenDialog(screen)) {
        openedAt.current = position;
        setFullscreen(true);
      }
    }

    function scheduleCheck() {
      frame ??= window.requestAnimationFrame(checkVisibility);
    }

    const observer = new ResizeObserver(scheduleCheck);
    observer.observe(slot);
    window.addEventListener("scroll", scheduleCheck, { passive: true });
    window.addEventListener("resize", scheduleCheck);
    mobile.addEventListener("change", scheduleCheck);
    scheduleCheck();
    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", scheduleCheck);
      window.removeEventListener("resize", scheduleCheck);
      mobile.removeEventListener("change", scheduleCheck);
    };
  }, [fullscreen, slotRef, screenRef, closeButtonRef]);

  function close() {
    touchStart.current = null;
    setFullscreen(false);
  }

  function onTouchStart(event) {
    touchStart.current = null;
    if (!fullscreen || event.touches.length !== 1 || hasOpenDialog(event.currentTarget)) return;
    for (let element = event.target; element && element !== event.currentTarget; element = element.parentElement) {
      // Pull down to close only at the top of the wallet's own scrollable content.
      if (element.scrollTop > 1) return;
    }
    touchStart.current = event.touches[0];
  }

  function onTouchEnd(event) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || event.touches.length || hasOpenDialog(event.currentTarget)) return;

    const end = event.changedTouches[0];
    const distance = end.clientY - start.clientY;
    if (distance >= EXIT_SWIPE_DISTANCE && distance > Math.abs(end.clientX - start.clientX)) close();
  }

  function onKeyDown(event) {
    if (!fullscreen || event.defaultPrevented || hasOpenDialog(event.currentTarget)) return;
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "Tab") {
      const controls = [...event.currentTarget.querySelectorAll("button, a[href], input, select, textarea, [tabindex]")]
        .filter((element) => element.tabIndex >= 0 && !element.matches(":disabled") && element.getClientRects().length);
      const edge = event.shiftKey ? controls[0] : controls.at(-1);
      if (event.target === edge) {
        event.preventDefault();
        const destination = event.shiftKey ? controls.at(-1) : controls[0];
        destination.focus();
      }
    }
  }

  return {
    fullscreen,
    close,
    screenEvents: { onTouchStart, onTouchEnd, onTouchCancel: () => { touchStart.current = null; }, onKeyDown },
  };
}
