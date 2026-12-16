import { useEffect } from "react";

export default function useDemoVisibleFrame(surfaceRef, active) {
  useEffect(() => {
    const surface = surfaceRef.current;
    const frame = surface?.parentElement;
    if (!active || !frame) return;

    const touch = window.matchMedia("(pointer: coarse)");
    const viewport = window.visualViewport;

    function fitVisibleFrame() {
      if (viewport && Math.abs(viewport.scale - 1) > 0.01) return;

      // An embedded demo frame can extend beyond the visible viewport.
      const { top, bottom } = frame.getBoundingClientRect();
      const viewportTop = viewport?.offsetTop ?? 0;
      const viewportBottom = viewportTop + (viewport?.height ?? window.innerHeight);
      const intersects = touch.matches && top < viewportBottom && bottom > viewportTop;

      surface.style.setProperty("--demo-frame-clip-top", `${intersects ? Math.max(0, viewportTop - top) : 0}px`);
      surface.style.setProperty("--demo-frame-clip-bottom", `${intersects ? Math.max(0, bottom - viewportBottom) : 0}px`);
    }

    const observer = new ResizeObserver(fitVisibleFrame);
    observer.observe(frame);
    fitVisibleFrame();
    window.addEventListener("scroll", fitVisibleFrame, { passive: true });
    window.addEventListener("resize", fitVisibleFrame);
    viewport?.addEventListener("scroll", fitVisibleFrame);
    viewport?.addEventListener("resize", fitVisibleFrame);

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", fitVisibleFrame);
      window.removeEventListener("resize", fitVisibleFrame);
      viewport?.removeEventListener("scroll", fitVisibleFrame);
      viewport?.removeEventListener("resize", fitVisibleFrame);
    };
  }, [active, surfaceRef]);
}
