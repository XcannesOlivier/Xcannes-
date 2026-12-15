import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "next-i18next";
import { useModalDragToClose } from "@/components/wallet/hooks/useModalDragToClose";
import { lockBodyScroll } from "@/utils/bodyScrollLock";
import { getWalletExplanationCopy } from "./walletExplanationCopy";
import { DEMO_PATHS } from "./walletExplanationJourneys";
import ConvertExplanationPanel from "./ConvertExplanationPanel";
import FundsExplanationPanel from "./FundsExplanationPanel";
import ManageExplanationPanel from "./ManageExplanationPanel";
import ReceiveExplanationPanel from "./ReceiveExplanationPanel";
import SendExplanationPanel from "./SendExplanationPanel";
import styles from "./WalletExplanationModal.module.css";

// The path continues inside the visible demo only after this dialog releases the page.
const CLOSE_DURATION = 240;
const MOBILE = "(max-width: 520px), (max-width: 960px) and (max-height: 520px) and (orientation: landscape) and (pointer: coarse)";
const SCROLL_TOUCH_ACTION = "pan-x pan-down pinch-zoom";
const SPACING_REDUCTION = "--explanation-space-saved";
const MOBILE_SCROLL_FLOWS = new Set(["buy", "sell", "lines", "config"]);

function touchPointerId(touch) {
  return -1 - touch.identifier;
}

function fitMobileExplanation(dialog, body) {
  const scrollTop = body.scrollTop;
  const setReduction = (pixels) => dialog.style.setProperty(SPACING_REDUCTION, `${pixels}px`);
  const fits = () => body.scrollHeight <= body.clientHeight + 1;

  dialog.removeAttribute("data-compact-layout");
  setReduction(0);
  if (fits()) return;

  // Try easing the spacing before switching to the compact illustration layouts.
  let maxReduction = 4;
  setReduction(maxReduction);
  if (!fits()) {
    dialog.setAttribute("data-compact-layout", "");
    maxReduction = 16;
    setReduction(maxReduction);
  }

  if (fits()) {
    let minReduction = 0;
    while (minReduction < maxReduction) {
      const reduction = Math.floor((minReduction + maxReduction) / 2);
      setReduction(reduction);
      if (fits()) maxReduction = reduction;
      else minReduction = reduction + 1;
    }
    setReduction(maxReduction);
  }

  body.scrollTop = scrollTop;
}

function useMobileExplanationLayout(dialogRef, bodyRef, flowKey, language) {
  useLayoutEffect(() => {
    const body = bodyRef.current;
    const dialog = dialogRef.current;
    const mobile = window.matchMedia(MOBILE);
    let observer;
    let pendingFit = null;

    function update() {
      const { scrollTop, scrollHeight, clientHeight } = body;
      const remaining = Math.max(0, scrollHeight - clientHeight);
      const top = Math.max(0, Math.min(scrollTop, remaining));
      const bottom = remaining - top;
      const fadeSize = 14;

      body.dataset.swipeScroll = remaining <= 1 ? "static" : top === 0 ? "top" : "scrolling";
      if (remaining > 1) {
        body.tabIndex = 0;
      } else {
        body.removeAttribute("tabindex");
      }
      body.toggleAttribute("data-scroll-fades", top > 1 || bottom > 1);
      body.style.setProperty("--explanation-fade-top", top > 1 ? Math.max(0, 1 - top / fadeSize) : 1);
      body.style.setProperty("--explanation-fade-bottom", bottom > 1 ? Math.max(0, 1 - bottom / fadeSize) : 1);
    }

    function fitAndUpdate() {
      if (!MOBILE_SCROLL_FLOWS.has(flowKey)) fitMobileExplanation(dialog, body);
      update();
    }

    function scheduleFit() {
      if (pendingFit !== null) return;
      pendingFit = window.setTimeout(() => {
        pendingFit = null;
        fitAndUpdate();
      }, 0);
    }

    function disconnect() {
      observer?.disconnect();
      window.clearTimeout(pendingFit);
      pendingFit = null;
      body.removeEventListener("scroll", update);
      window.removeEventListener("resize", scheduleFit);
      window.visualViewport?.removeEventListener("resize", scheduleFit);
      document.fonts?.removeEventListener("loadingdone", scheduleFit);
      dialog.style.removeProperty(SPACING_REDUCTION);
      dialog.removeAttribute("data-compact-layout");
      body.removeAttribute("data-scroll-fades");
      body.removeAttribute("data-swipe-scroll");
      body.removeAttribute("tabindex");
      body.style.removeProperty("--explanation-fade-top");
      body.style.removeProperty("--explanation-fade-bottom");
    }

    function watchMobileBody() {
      disconnect();
      if (!mobile.matches) return;

      body.addEventListener("scroll", update, { passive: true });
      window.addEventListener("resize", scheduleFit);
      window.visualViewport?.addEventListener("resize", scheduleFit);
      document.fonts?.addEventListener("loadingdone", scheduleFit);
      observer = new ResizeObserver((entries) => {
        if (entries.some(({ target }) => target === dialog)) scheduleFit();
        else update();
      });
      observer.observe(dialog);
      observer.observe(body);
      for (const child of body.children) observer.observe(child);
      fitAndUpdate();
    }

    watchMobileBody();
    mobile.addEventListener("change", watchMobileBody);
    return () => {
      mobile.removeEventListener("change", watchMobileBody);
      disconnect();
    };
  }, [dialogRef, bodyRef, flowKey, language]);
}

function Bullets({ items }) {
  return (
    <ul className={styles.bullets}>
      {items.map((item, index) => <li key={index}>{item}</li>)}
    </ul>
  );
}

function Path({ flow }) {
  return (
    <>
      <h3>{flow.title}</h3>
      {flow.intro && <p className={styles.pathIntro}>{flow.intro}</p>}
      <ol className={styles.timeline}>
        {flow.steps.map((entry, index) => {
          const step = typeof entry === "string" ? { title: entry } : entry;
          return (
            <li key={index} className={styles.step}>
              <span className={styles.number} aria-hidden="true">{index + 1}</span>
              <div className={styles.stepCopy}>
                {step.title && <h4>{step.title}</h4>}
                {step.desc && <p>{step.desc}</p>}
                {step.details?.length > 0 && <Bullets items={step.details} />}
                {step.note && <p className={styles.note}>{step.note}</p>}
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}

export default function WalletExplanationModal({ action, flow, journeys, trigger, onClose, onOpenDemo }) {
  const { t, i18n } = useTranslation("common");
  const { title: defaultTitle, intro, tryDemo } = getWalletExplanationCopy(i18n.language, action.key);
  const titleId = useId();
  const introId = useId();
  const flowKey = flow?.key;
  const titles = journeys?.headings;
  let title = titles?.[flowKey] || journeys?.labels[flowKey] || defaultTitle || action.title;
  if (defaultTitle && ["simple_send", "receive", "convert"].includes(flowKey)) {
    title = titles?.[flowKey] || defaultTitle.replace(/([.!?。！？])\s*(?=.+)/u, "$1\n");
  }
  const [closing, setClosing] = useState(false);
  const dialogRef = useRef(null);
  const bodyRef = useRef(null);
  const closeRef = useRef(null);
  const closeTimer = useRef(null);
  const unlock = useRef(null);
  const swipeStart = useRef(null);
  const suppressSwipeClick = useRef(false);
  const swipe = useModalDragToClose({ open: true, scrollContainerRef: bodyRef, onClose: () => close(undefined, true) });
  const swipeClosing = swipe.closeRequestedRef.current;
  const swipeOpacity = swipeClosing ? 0 : Math.max(0, 1 - swipe.translateY / 420);
  const { destination, accent } = DEMO_PATHS[flowKey] || {};
  const canTry = Boolean(title && onOpenDemo && destination);
  const introText = journeys?.descriptions[flowKey] || intro || action.modalLayout?.intro;
  const IllustratedPanel = action.key === "pay" ? SendExplanationPanel
    : action.key === "receive_request" ? ReceiveExplanationPanel
    : (action.key === "convert" || action.key === "statements") ? ConvertExplanationPanel
    : action.key === "buy" ? FundsExplanationPanel
    : action.key === "lines" ? ManageExplanationPanel : null;

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    unlock.current = lockBodyScroll();
    dialog.showModal();
    const title = window.matchMedia(MOBILE).matches ? document.getElementById(titleId) : null;
    if (title) {
      title.tabIndex = -1;
      title.focus({ preventScroll: true });
    } else {
      closeRef.current.focus({ preventScroll: true });
    }
    return () => {
      if (dialog.open) dialog.close();
      unlock.current?.();
    };
  }, [titleId]);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  useEffect(() => {
    if (CSS.supports("touch-action", SCROLL_TOUCH_ACTION)) return;
    const dialog = dialogRef.current;

    function preventDownwardScroll(event) {
      const start = swipeStart.current;
      if (!start?.touchFallback || event.touches.length !== 1 || bodyRef.current.scrollTop > 0) return;
      const touch = event.touches[0];
      const downward = touch.clientY - start.y > Math.abs(touch.clientX - start.x);
      if ((downward || suppressSwipeClick.current) && event.cancelable) event.preventDefault();
    }

    dialog.addEventListener("touchmove", preventDownwardScroll, { passive: false });
    return () => dialog.removeEventListener("touchmove", preventDownwardScroll);
  }, []);

  useMobileExplanationLayout(dialogRef, bodyRef, flowKey, i18n.language);

  function close(nextDestination, fromSwipe = false) {
    if (!dialogRef.current?.open || closing || closeTimer.current || (swipeClosing && !fromSwipe)) return;
    const finish = () => {
      dialogRef.current.close();
      unlock.current?.();
      onClose();
      if (nextDestination) onOpenDemo(nextDestination);
      else trigger?.focus({ preventScroll: true });
    };
    if (fromSwipe || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
    } else {
      setClosing(true);
      closeTimer.current = window.setTimeout(finish, CLOSE_DURATION);
    }
  }

  function startSwipe(event, touchFallback = false) {
    if (!event.isPrimary) return;
    suppressSwipeClick.current = false;
    if (closing || swipeClosing || event.target === event.currentTarget || !window.matchMedia(MOBILE).matches) return;
    swipe.overlayRef.current = event.currentTarget;
    const source = bodyRef.current.contains(event.target) ? "list" : "fixed";
    if (source === "list" && event.pointerType === "touch" && !touchFallback && !CSS.supports("touch-action", SCROLL_TOUCH_ACTION)) return;
    if (swipe.maybeStartDrag(event, source)) {
      swipeStart.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, touchFallback };
    }
  }

  function moveSwipe(event) {
    const start = swipeStart.current;
    if (start?.pointerId !== event.pointerId) return;
    if (Math.abs(event.clientY - start.y) >= 8) suppressSwipeClick.current = true;
    swipe.handlePointerMove({ pointerId: event.pointerId, clientY: Math.max(event.clientY, start.y + 1) });
  }

  function endSwipe(event) {
    const start = swipeStart.current;
    if (start?.pointerId !== event.pointerId) return;
    swipeStart.current = null;
    if (event.type === "pointercancel") {
      // A cancelled gesture must return, even if it had passed the close threshold.
      suppressSwipeClick.current = true;
      swipe.handlePointerMove({ pointerId: event.pointerId, clientY: start.y + 1 });
    }
    swipe.handlePointerEnd(event);
    if (swipe.closeRequestedRef.current && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      close(undefined, true);
    }
  }

  function startTouchSwipe(event) {
    if (CSS.supports("touch-action", SCROLL_TOUCH_ACTION)) return;
    if (event.touches.length !== 1) {
      if (swipeStart.current?.touchFallback) endSwipe({ pointerId: swipeStart.current.pointerId, type: "pointercancel" });
      return;
    }
    if (!bodyRef.current.contains(event.target)) return;
    const touch = event.touches[0];
    startSwipe({
      isPrimary: true, pointerType: "touch", pointerId: touchPointerId(touch),
      clientX: touch.clientX, clientY: touch.clientY, target: event.target, currentTarget: event.currentTarget,
    }, true);
  }

  function moveTouchSwipe(event) {
    if (!swipeStart.current?.touchFallback || !event.defaultPrevented || event.touches.length !== 1) return;
    const touch = event.touches[0];
    moveSwipe({ pointerId: touchPointerId(touch), clientY: touch.clientY });
  }

  function endTouchSwipe(event) {
    if (!swipeStart.current?.touchFallback) return;
    for (const touch of Array.from(event.changedTouches)) {
      endSwipe({ pointerId: touchPointerId(touch), type: event.type === "touchcancel" ? "pointercancel" : "pointerup" });
    }
  }

  const closeButton = (
    <button ref={closeRef} type="button" className={`${styles.close} ${styles.dismissButton}`}
      onClick={() => close()} aria-label={t("ui_close_ed73c869c7", "Close")}>
      <svg className={styles.dismissCross} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
        <path d="m6 6 12 12M6 18 18 6" />
      </svg>
      <span className={styles.dismissHandle} aria-hidden="true" />
    </button>
  );

  return createPortal(
    <>
      <div className={styles.scrim} data-closing={closing || undefined} data-swipe-dragging={swipe.dragging || undefined}
        style={{ "--explanation-swipe-opacity": swipeOpacity }} aria-hidden="true" />
      <dialog
        ref={dialogRef}
        dir={i18n.dir()}
        className={styles.dialog}
        data-accent={accent}
        data-closing={closing || undefined}
        data-swipe-dragging={swipe.dragging || undefined}
        data-swipe-closing={swipeClosing || undefined}
        style={{ "--explanation-swipe-offset": `${swipe.translateY}px`, "--explanation-swipe-opacity": swipeOpacity }}
        aria-labelledby={titleId}
        aria-describedby={introText ? introId : undefined}
        onPointerDown={startSwipe}
        onPointerMove={moveSwipe}
        onPointerUp={endSwipe}
        onPointerCancel={endSwipe}
        onTouchStart={startTouchSwipe}
        onTouchMove={moveTouchSwipe}
        onTouchEnd={endTouchSwipe}
        onTouchCancel={endTouchSwipe}
        onClickCapture={(event) => {
          if (event.detail === 0 || !suppressSwipeClick.current) return;
          suppressSwipeClick.current = false;
          event.preventDefault();
          event.stopPropagation();
        }}
        onCancel={(event) => { event.preventDefault(); close(); }}
        onKeyDown={(event) => {
          if (event.key !== "Escape") return;
          event.preventDefault();
          event.stopPropagation();
          close();
        }}
        onClick={(event) => { if (event.target === event.currentTarget) close(); }}
      >
        {IllustratedPanel ? (
          <IllustratedPanel
            className={styles.panel}
            title={title}
            titleId={titleId}
            intro={introText}
            introId={introId}
            flow={flow}
            statementBalances={journeys?.statementBalances}
            bodyRef={bodyRef}
            closeButton={closeButton}
            tryDemo={canTry ? tryDemo : undefined}
            onTryDemo={() => close(destination)}
          />
        ) : <div className={styles.panel}>
          <header className={styles.header}>
            <h2 id={titleId}>{title}</h2>
            {closeButton}
          </header>

          <div className={styles.body} ref={bodyRef}>
            {introText && <p id={introId} className={styles.intro}>{introText}</p>}
            {flow && <Path flow={flow} />}
            {action.modalLayout?.note?.trim() && <p className={styles.note}>{action.modalLayout.note}</p>}
            {action.modalSections?.map((section) => (
              <section key={section.title}><h3>{section.title}</h3><Bullets items={section.items} /></section>
            ))}
            {action.modalPoints?.length > 0 && <Bullets items={action.modalPoints} />}
          </div>

          {canTry && (
            <footer className={styles.footer}>
              <button type="button" className={styles.cta} onClick={() => close(destination)}>
                {tryDemo} <span aria-hidden="true">→</span>
              </button>
            </footer>
          )}
        </div>}
      </dialog>
    </>,
    document.body,
  );
}
