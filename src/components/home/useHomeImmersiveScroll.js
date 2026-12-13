import { useCallback, useEffect, useRef } from "react";

const clampProgress = (value) => Math.min(1, Math.max(0, value));

export default function useHomeImmersiveScroll(shellRef, sectionRef) {
  const onScroll = useRef(null);

  useEffect(() => {
    const shell = shellRef.current;
    const header = shell?.querySelector("header");
    const section = sectionRef.current;
    const tabletStage = section?.querySelector("[data-demo-stage]");
    if (!header || !section || !tabletStage) return;

    const mobile = window.matchMedia("(width < 768px)");
    const desktop = window.matchMedia("(min-width: 1024px)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let headerHeight = header.offsetHeight;
    let headerFade = 0;
    let productProgress = 0;

    function refresh() {
      frame = 0;
      const bounds = section.getBoundingClientRect();
      const viewportHeight = document.documentElement.clientHeight;
      const nextProductProgress = desktop.matches && !reducedMotion.matches
        ? clampProgress(1 - bounds.top / viewportHeight)
        : 0;
      let fade;
      if (mobile.matches) {
        fade = section.hasAttribute("data-home-demo-fullscreen") ? 1 : 0;
      } else {
        const stageBottom = desktop.matches ? bounds.bottom : tabletStage.getBoundingClientRect().bottom;
        fade = clampProgress(Math.min(1 - bounds.top / headerHeight, (stageBottom - headerHeight) / headerHeight));
        if (reducedMotion.matches) fade = fade >= 0.5 ? 1 : 0;
      }

      const focused = document.activeElement;
      const headerInUse = fade > 0 && (
        (header.contains(focused) && focused.matches(":focus-visible")) ||
        [...header.querySelectorAll('button[aria-expanded="true"]')].some((button) => button.offsetWidth)
      );
      const nextFade = headerInUse && !mobile.matches ? 0 : fade;
      if (nextProductProgress !== productProgress) {
        productProgress = nextProductProgress;
        section.style.setProperty("--home-product-progress", String(productProgress));
      }
      if (nextFade === headerFade) return;

      headerFade = nextFade;
      shell.style.setProperty("--home-demo-header-fade", String(headerFade));
      shell.toggleAttribute("data-demo-header-fading", headerFade > 0);
      shell.toggleAttribute("inert", headerFade === 1);
    }

    function queueRefresh() {
      if (!frame) frame = window.requestAnimationFrame(refresh);
    }

    onScroll.current = queueRefresh;
    const changes = new MutationObserver(queueRefresh);
    changes.observe(header, { subtree: true, attributes: true, attributeFilter: ["aria-expanded"] });
    changes.observe(section, { attributes: true, attributeFilter: ["data-home-demo-fullscreen"] });
    const sizes = new ResizeObserver(() => {
      headerHeight = header.offsetHeight;
      queueRefresh();
    });
    sizes.observe(header);
    sizes.observe(section);
    shell.addEventListener("focusin", queueRefresh);
    shell.addEventListener("focusout", queueRefresh);
    window.addEventListener("resize", queueRefresh);
    window.addEventListener("pageshow", queueRefresh);
    mobile.addEventListener("change", queueRefresh);
    desktop.addEventListener("change", queueRefresh);
    reducedMotion.addEventListener("change", queueRefresh);
    queueRefresh();

    return () => {
      onScroll.current = null;
      window.cancelAnimationFrame(frame);
      changes.disconnect();
      sizes.disconnect();
      shell.style.removeProperty("--home-demo-header-fade");
      shell.removeAttribute("data-demo-header-fading");
      shell.removeAttribute("inert");
      section.style.removeProperty("--home-product-progress");
      shell.removeEventListener("focusin", queueRefresh);
      shell.removeEventListener("focusout", queueRefresh);
      window.removeEventListener("resize", queueRefresh);
      window.removeEventListener("pageshow", queueRefresh);
      mobile.removeEventListener("change", queueRefresh);
      desktop.removeEventListener("change", queueRefresh);
      reducedMotion.removeEventListener("change", queueRefresh);
    };
  }, [shellRef, sectionRef]);

  return useCallback(() => onScroll.current?.(), []);
}
