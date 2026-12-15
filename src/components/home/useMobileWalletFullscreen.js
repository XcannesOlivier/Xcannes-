import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { lockBodyScroll } from "@/utils/bodyScrollLock";

const MOBILE_VIEWPORT = "(width < 768px)";
const VISIBILITY_DELAY_MS = 90;
const OPEN_VISIBLE_RATIO = 0.8;
const REARM_VISIBLE_RATIO = 0.65;
const SWIPE_DISTANCE = 12;

function scrollRoom(list, direction) {
  if (!list) return 0;
  return Math.max(0, direction > 0 ? list.scrollHeight - list.clientHeight - list.scrollTop : list.scrollTop);
}

function verticalDelta(start, touch) {
  const delta = start.clientY - touch.clientY;
  return Math.abs(delta) > Math.abs(start.clientX - touch.clientX) ? delta : 0;
}

export default function useMobileWalletFullscreen(slotRef, screenRef, sectionRef) {
  const [fullscreen, setFullscreen] = useState(false);
  const exitDistance = useRef(0);
  const open = useRef(null);
  const openFullscreen = useCallback(() => open.current?.() ?? false, []);

  useEffect(() => {
    const slot = slotRef.current;
    const screen = screenRef.current;
    const header = sectionRef.current?.parentElement.previousElementSibling?.querySelector("header");
    if (!slot || !screen || !header) return;

    const mobile = window.matchMedia(MOBILE_VIEWPORT);
    const viewport = window.visualViewport;
    let visibilityTimer;
    let slotIntersects = false;
    let active = false;
    let waitingForReturn = false;
    let touching = false;
    let swipe;

    function canChangeFullscreen() {
      return (active || document.documentElement.style.overflow !== "hidden") &&
        !document.querySelector("dialog[open]:modal") &&
        ![...screen.querySelectorAll('[role="dialog"], [aria-modal="true"]')]
          .some((dialog) => dialog.getClientRects().length > 0);
    }

    function cancelVisibilityCheck() {
      window.clearTimeout(visibilityTimer);
      visibilityTimer = undefined;
    }

    function activate() {
      cancelVisibilityCheck();
      active = true;
      waitingForReturn = false;
      setFullscreen(true);
    }

    function close(distance = 0) {
      active = false;
      waitingForReturn = true;
      exitDistance.current = distance;
      const focused = document.activeElement;
      if (distance && focused instanceof HTMLElement && screen.contains(focused)) focused.blur();
      setFullscreen(false);
    }

    function openFromLink() {
      if (!mobile.matches || !canChangeFullscreen()) return false;

      window.scrollBy({ top: slot.getBoundingClientRect().top - header.offsetHeight, behavior: "instant" });
      activate();
      return true;
    }

    function visibleRatio() {
      const viewportTop = viewport?.offsetTop ?? 0;
      const availableTop = viewportTop + header.offsetHeight;
      const availableBottom = viewportTop + (viewport?.height ?? window.innerHeight);
      const { top, bottom, width, height } = slot.getBoundingClientRect();
      if (!width || !height) return 0;
      return Math.max(0, Math.min(bottom, availableBottom) - Math.max(top, availableTop)) / height;
    }

    function checkVisibility() {
      visibilityTimer = undefined;
      if (!mobile.matches || touching || active || waitingForReturn || !slotIntersects || !canChangeFullscreen()) return;
      if (viewport && Math.abs(viewport.scale - 1) > 0.01) return;
      if (visibleRatio() >= OPEN_VISIBLE_RATIO) activate();
    }

    function scheduleVisibilityCheck() {
      cancelVisibilityCheck();
      if (mobile.matches && slotIntersects && !active) {
        // Require a clearer exit before rearming, so a small swipe cannot reopen the wallet.
        if (waitingForReturn && visibleRatio() < REARM_VISIBLE_RATIO) {
          waitingForReturn = false;
        }
        if (!touching && !waitingForReturn) visibilityTimer = window.setTimeout(checkVisibility, VISIBILITY_DELAY_MS);
      }
    }

    function onViewportModeChange() {
      if (!mobile.matches) {
        if (active) close();
        waitingForReturn = false;
        touching = false;
        swipe = undefined;
      }
      scheduleVisibilityCheck();
    }

    function onTouchStart(event) {
      if (!mobile.matches) return;
      touching = true;
      swipe = undefined;
      cancelVisibilityCheck();
      const target = event.target;
      if (!active || event.touches.length !== 1 || !(target instanceof Element) || !screen.contains(target) ||
          target.closest('[role="menu"]') || !canChangeFullscreen()) return;

      const { clientX, clientY } = event.touches[0];
      const list = target.closest("[data-demo-wallet-token-scroll]");
      swipe = {
        clientX,
        clientY,
        list,
        roomUp: scrollRoom(list, -1),
        roomDown: scrollRoom(list, 1),
      };
    }

    function onTouchEnd(event) {
      touching = event.touches.length > 0;
      const start = swipe;
      swipe = undefined;
      if (!active) {
        scheduleVisibilityCheck();
        return;
      }
      if (!start || touching || event.type === "touchcancel" || !canChangeFullscreen()) return;

      const delta = verticalDelta(start, event.changedTouches[0]);
      if (!delta) return;
      const initialRoom = delta > 0 ? start.roomDown : start.roomUp;
      const remainingGesture = Math.abs(delta) - initialRoom;
      if (remainingGesture < SWIPE_DISTANCE || scrollRoom(start.list, delta) > 1) return;

      close(Math.sign(delta) * remainingGesture);
    }

    function onTouchMove(event) {
      if (!swipe || event.touches.length !== 1 || !event.cancelable) return;
      const delta = verticalDelta(swipe, event.touches[0]);
      if (delta && scrollRoom(swipe.list, delta) <= 1) event.preventDefault();
    }

    function onWheel(event) {
      const target = event.target;
      if (!active || event.defaultPrevented || event.ctrlKey || event.shiftKey ||
          Math.abs(event.deltaY) <= Math.abs(event.deltaX) || !(target instanceof Element) ||
          target.closest('[role="menu"]') || !canChangeFullscreen()) return;
      const list = target.closest("[data-demo-wallet-token-scroll]");
      if (scrollRoom(list, event.deltaY) > 1) return;

      event.preventDefault();
      const scale = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16
        : event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? window.innerHeight : 1;
      close(event.deltaY * scale);
    }

    function onKeyDown(event) {
      if (active && event.key === "Escape" && !event.defaultPrevented && canChangeFullscreen()) {
        event.preventDefault();
        close();
      }
    }

    const size = new ResizeObserver(scheduleVisibilityCheck);
    size.observe(slot);
    const visibility = new IntersectionObserver(([entry]) => {
      slotIntersects = entry.isIntersecting;
      if (!slotIntersects) waitingForReturn = false;
      scheduleVisibilityCheck();
    });
    visibility.observe(slot);

    open.current = openFromLink;
    const touchOptions = { passive: true, capture: true };
    window.addEventListener("touchstart", onTouchStart, touchOptions);
    window.addEventListener("touchend", onTouchEnd, touchOptions);
    window.addEventListener("touchcancel", onTouchEnd, touchOptions);
    screen.addEventListener("touchmove", onTouchMove, { passive: false });
    screen.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", scheduleVisibilityCheck, { passive: true });
    window.addEventListener("resize", scheduleVisibilityCheck);
    window.addEventListener("keydown", onKeyDown);
    viewport?.addEventListener("resize", scheduleVisibilityCheck);
    viewport?.addEventListener("scroll", scheduleVisibilityCheck);
    mobile.addEventListener("change", onViewportModeChange);

    return () => {
      open.current = null;
      cancelVisibilityCheck();
      size.disconnect();
      visibility.disconnect();
      window.removeEventListener("touchstart", onTouchStart, touchOptions);
      window.removeEventListener("touchend", onTouchEnd, touchOptions);
      window.removeEventListener("touchcancel", onTouchEnd, touchOptions);
      screen.removeEventListener("touchmove", onTouchMove);
      screen.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", scheduleVisibilityCheck);
      window.removeEventListener("resize", scheduleVisibilityCheck);
      window.removeEventListener("keydown", onKeyDown);
      viewport?.removeEventListener("resize", scheduleVisibilityCheck);
      viewport?.removeEventListener("scroll", scheduleVisibilityCheck);
      mobile.removeEventListener("change", onViewportModeChange);
    };
  }, [slotRef, screenRef, sectionRef]);

  useLayoutEffect(() => {
    if (!fullscreen) return;
    return lockBodyScroll();
  }, [fullscreen]);

  useLayoutEffect(() => {
    if (fullscreen || !exitDistance.current) return;
    const distance = exitDistance.current;
    exitDistance.current = 0;
    window.scrollBy({ top: distance, behavior: "instant" });
  }, [fullscreen]);

  useEffect(() => {
    const screen = screenRef.current;
    const content = sectionRef.current?.parentElement;
    if (!fullscreen || !screen || !content) return;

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
    screen.focus({ preventScroll: true });
    return () => {
      for (const element of background) element.inert = false;
    };
  }, [fullscreen, screenRef, sectionRef]);

  return { fullscreen, openFullscreen };
}
