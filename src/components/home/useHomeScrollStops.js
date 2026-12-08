import { useEffect } from "react";
import { homeLayerPositions } from "./homeLayerPositions";

export const HOME_DEMO_FULLSCREEN_REACHED = "home-demo-fullscreen-reached";

const GESTURE_IDLE_MS = 180;
const STOP_TOLERANCE = 1;
const SCROLL_KEYS = {
  ArrowDown: 1,
  ArrowUp: -1,
  PageDown: 1,
  PageUp: -1,
};

function getStops(content, headerHeight) {
  const stops = [0];
  const { scrollHeight, clientHeight } = document.documentElement;

  for (const { layer, bounds, top } of homeLayerPositions(content)) {
    for (const separator of layer.querySelectorAll("[data-home-scroll-separator]")) {
      if (!separator.offsetHeight) continue;
      const layoutInset = parseFloat(getComputedStyle(separator).getPropertyValue("--home-scroll-stop-inset"));
      const headerInset = Number.isFinite(layoutInset) ? layoutInset : headerHeight;
      const inset = separator.dataset.homeScrollSeparator === "viewport-top" ? 0 : headerInset;
      const stop = Math.ceil(top + separator.getBoundingClientRect().top - bounds.top - inset);
      stops.push(Math.min(stop, scrollHeight - clientHeight));
    }
  }

  return stops;
}

function canScrollInside(target, direction) {
  if (!(target instanceof Element)) return false;
  for (let element = target; element && element !== document.body; element = element.parentElement) {
    if (!/^(auto|scroll)$/.test(getComputedStyle(element).overflowY)) continue;
    const room = direction > 0
      ? element.scrollHeight - element.clientHeight - element.scrollTop
      : element.scrollTop;
    if (room > STOP_TOLERANCE) return true;
  }
  return false;
}

export default function useHomeScrollStops(contentRef, headerRef) {
  useEffect(() => {
    const content = contentRef.current;
    const header = headerRef.current?.querySelector("header");
    if (!content || !header) return;

    let gesture;
    let touch;
    let idle;

    function reset() {
      window.clearTimeout(idle);
      gesture = undefined;
    }

    function resetWhenIdle() {
      window.clearTimeout(idle);
      idle = window.setTimeout(reset, GESTURE_IDLE_MS);
    }

    function start(kind, direction, position = window.scrollY) {
      const stops = getStops(content, header.offsetHeight);
      const stop = direction > 0
        ? stops.find((value) => value > position + STOP_TOLERANCE)
        : stops.findLast((value) => value < position - STOP_TOLERANCE);
      gesture = { kind, direction, stop, reached: false };
    }

    function documentScrollLocked() {
      return document.documentElement.style.overflow === "hidden";
    }

    function reachesStop(position) {
      return gesture?.stop !== undefined && gesture.direction * (position - gesture.stop) >= 0;
    }

    function stopAtSeparator() {
      gesture.reached = true;
      if (window.scrollY !== gesture.stop) {
        window.scrollTo({ top: gesture.stop, behavior: "instant" });
      }
    }

    function onDemoFullscreenReached() {
      if (!gesture || gesture.reached) return;
      // Hold the gesture that opened the demo, including any remaining momentum.
      gesture.stop = window.scrollY;
      stopAtSeparator();
    }

    function onScroll() {
      if (!gesture || documentScrollLocked()) return;
      if (gesture.kind !== "touch" || !touch) resetWhenIdle();
      if (gesture.reached || reachesStop(window.scrollY)) stopAtSeparator();
    }

    function onWheel(event) {
      const mode = event.deltaMode;
      if (event.defaultPrevented || event.ctrlKey || event.shiftKey ||
        Math.abs(event.deltaY) <= Math.abs(event.deltaX) || documentScrollLocked()) return;

      const direction = Math.sign(event.deltaY);
      if (canScrollInside(event.target, direction)) {
        reset();
        return;
      }

      if (gesture?.kind !== "wheel" || gesture.direction !== direction) start("wheel", direction);
      resetWhenIdle();
      const scale = mode === WheelEvent.DOM_DELTA_PAGE ? window.innerHeight : mode === WheelEvent.DOM_DELTA_LINE ? 16 : 1;
      if (gesture.reached || reachesStop(window.scrollY + event.deltaY * scale)) {
        event.preventDefault();
        stopAtSeparator();
      }
    }

    function onTouchStart(event) {
      if (event.touches.length !== 1 || documentScrollLocked()) return;
      reset();
      const point = event.touches[0];
      touch = { x: point.clientX, y: point.clientY, scrollY: window.scrollY };
    }

    function onTouchMove(event) {
      if (!touch || gesture || event.touches.length !== 1 || event.defaultPrevented) return;
      const point = event.touches[0];
      const delta = touch.y - point.clientY;
      if (Math.abs(delta) <= Math.max(8, Math.abs(touch.x - point.clientX))) return;
      start("touch", Math.sign(delta), touch.scrollY);
    }

    function onTouchEnd() {
      touch = undefined;
      if (gesture?.kind === "touch") resetWhenIdle();
    }

    function onKeyDown(event) {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || documentScrollLocked()) return;
      const direction = event.key === " " ? (event.shiftKey ? -1 : 1) : SCROLL_KEYS[event.key];
      const target = event.target instanceof Element ? event.target : document.body;
      if (!direction || target.closest("input, textarea, select, [contenteditable], [role='dialog'], [role='menu'], [role='listbox'], [role='slider']") ||
        (event.key === " " && target.closest("button, a, [role='button']")) ||
        canScrollInside(target, direction)) {
        reset();
        return;
      }

      if (!event.repeat || gesture?.kind !== "key" || gesture.direction !== direction) start("key", direction);
      resetWhenIdle();
      event.preventDefault();
      if (gesture.reached) return;

      const step = event.key.startsWith("Arrow") ? 40 : Math.max(40, window.innerHeight - header.offsetHeight - 32);
      const position = window.scrollY + step * direction;
      if (reachesStop(position)) {
        stopAtSeparator();
      } else {
        window.scrollTo({ top: position, behavior: "instant" });
      }
    }

    function onResize() {
      if (!touch) reset();
    }

    content.addEventListener(HOME_DEMO_FULLSCREEN_REACHED, onDemoFullscreenReached);
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointerdown", reset);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);

    return () => {
      reset();
      content.removeEventListener(HOME_DEMO_FULLSCREEN_REACHED, onDemoFullscreenReached);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointerdown", reset);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [contentRef, headerRef]);
}
