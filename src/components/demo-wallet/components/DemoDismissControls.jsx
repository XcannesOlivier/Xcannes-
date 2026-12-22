import { useEffect, useRef, useState } from "react";
import { useTranslation } from "next-i18next";
import { useModalDragToClose } from "@/components/wallet/hooks/useModalDragToClose";
import { useDemoWalletPageClose } from "./DemoWalletPortal";
import styles from "../DemoWalletFrame.module.css";

const layers = new Set();
const interactive = "input, textarea, select, button, a[href], [role='button'], [contenteditable]";

function handleEscape(event) {
  if (event.key !== "Escape" || event.defaultPrevented || event.isComposing) return;
  const visibleLayers = [...layers].filter(({ ref }) => {
    const node = ref.current;
    return node?.isConnected && node.getClientRects().length &&
      window.getComputedStyle(node).visibility !== "hidden";
  });
  const front = visibleLayers.reduce((current, layer) => {
    if (!current || current.ref.current.contains(layer.ref.current)) return layer;
    if (layer.ref.current.contains(current.ref.current)) return current;
    return layer.order >= current.order ? layer : current;
  }, null);
  if (!front) return;

  event.preventDefault();
  if (!event.repeat) front.dismiss();
}

export function useDemoDismissLayer(open, onDismiss, ref, order = 0) {
  const dismissRef = useRef(onDismiss);
  useEffect(() => {
    dismissRef.current = onDismiss;
  }, [onDismiss]);
  useEffect(() => {
    if (!open) return;
    const layer = { ref, order, dismiss: () => dismissRef.current() };
    if (!layers.size) window.addEventListener("keydown", handleEscape);
    layers.add(layer);
    return () => {
      layers.delete(layer);
      if (!layers.size) window.removeEventListener("keydown", handleEscape);
    };
  }, [open, ref, order]);
}

export function canStartDemoDismissDrag(event) {
  if (!event?.isPrimary) return false;
  if (event.pointerType !== "mouse") return true;
  return event.button === 0 && !event.target?.closest?.(interactive);
}

export function demoMouseCloseDistance(node) {
  return Math.max(48, Math.min(112, (node?.offsetHeight || 400) * 0.2));
}

export function useDemoDismissDrag(options) {
  const active = useRef(options.open);
  const touch = useModalDragToClose({
    ...options,
    onClose: () => {
      if (active.current) options.onClose?.();
    },
  });
  const mouse = useRef(null);
  const closeTimer = useRef(null);
  const [mouseOffset, setMouseOffset] = useState(0);
  const [mouseDragging, setMouseDragging] = useState(false);

  useEffect(() => {
    active.current = options.open;
    mouse.current = null;
    setMouseDragging(false);
    setMouseOffset(0);
    return () => {
      active.current = false;
      window.clearTimeout(closeTimer.current);
    };
  }, [options.open]);

  return {
    ...touch,
    dragging: touch.dragging || mouseDragging,
    translateY: mouseOffset || touch.translateY,
    maybeStartDrag(event, source) {
      if (!canStartDemoDismissDrag(event)) return false;
      if (event.pointerType !== "mouse") return touch.maybeStartDrag(event, source);
      if (!options.open || options.extraGuard?.() || touch.closeRequestedRef.current) return false;
      if (source === "list" && options.scrollContainerRef?.current?.scrollTop > 0) return false;
      mouse.current = { id: event.pointerId, start: event.clientY, distance: 0 };
      event.preventDefault();
      try {
        touch.overlayRef.current?.setPointerCapture(event.pointerId);
      } catch {
        // Capture may fail if the mouse was released in the meantime.
      }
      return true;
    },
    handlePointerMove(event) {
      if (event.pointerType !== "mouse") return touch.handlePointerMove(event);
      const drag = mouse.current;
      if (!drag || drag.id !== event.pointerId) return;
      drag.distance = Math.max(0, event.clientY - drag.start);
      const moving = drag.distance >= 8;
      setMouseDragging(moving);
      setMouseOffset(moving ? drag.distance : 0);
    },
    handlePointerEnd(event) {
      if (event.pointerType !== "mouse") return touch.handlePointerEnd(event);
      const drag = mouse.current;
      if (!drag || drag.id !== event.pointerId) return;
      mouse.current = null;
      setMouseDragging(false);
      const panel = touch.overlayRef.current;
      if (event.type === "pointerup" && drag.distance >= demoMouseCloseDistance(panel)) {
        touch.closeRequestedRef.current = true;
        setMouseOffset(Math.max(drag.distance, panel?.offsetHeight || 0));
        closeTimer.current = window.setTimeout(options.onClose, 180);
      } else {
        setMouseOffset(0);
      }
    },
  };
}

export function useDemoSwipeScroll(open, scrollContainerRef) {
  const [atTop, setAtTop] = useState(true);

  useEffect(() => {
    if (open && scrollContainerRef) setAtTop((scrollContainerRef.current?.scrollTop ?? 0) <= 0);
  }, [open, scrollContainerRef]);

  return scrollContainerRef ? {
    onScroll: (event) => setAtTop(event.currentTarget.scrollTop <= 0),
    style: { touchAction: atTop ? "pan-x pan-down pinch-zoom" : "pan-x pan-y pinch-zoom" },
  } : undefined;
}

export function useDemoDismissSurface(open, onClose, order, { ref, scrollContainerRef, closeAllPages = true } = {}) {
  const closeWalletPages = useDemoWalletPageClose(onClose);
  const closePage = closeAllPages ? closeWalletPages : onClose;
  const gesture = useDemoDismissDrag({ open, onClose: closePage, scrollContainerRef });
  const surfaceRef = ref || gesture.overlayRef;
  const scrollProps = useDemoSwipeScroll(open, scrollContainerRef);
  const dismiss = () => {
    if (!gesture.closeRequestedRef.current) closePage();
  };
  const startDrag = (event, source = "fixed") => {
    if (gesture.closeRequestedRef.current || event.target?.closest?.(interactive)) return false;
    if (source === "list" && event.target?.closest?.('[data-modal-select-dropdown], [role="menu"]')) return false;
    return gesture.maybeStartDrag(event, source);
  };
  useDemoDismissLayer(open, () => {
    if (!gesture.closeRequestedRef.current) onClose();
  }, surfaceRef, order);

  return {
    dismiss,
    translateY: gesture.translateY,
    dragging: gesture.dragging,
    swipeClosing: gesture.closeRequestedRef.current,
    scrollProps,
    handleProps: {
      onPointerDown(event) {
        if (startDrag(event)) event.stopPropagation();
      },
    },
    props: {
      ref(node) {
        surfaceRef.current = node;
        gesture.overlayRef.current = node;
      },
      style: {
        translate: `0 ${gesture.translateY}px`,
        transition: gesture.dragging ? "none" : "translate 180ms ease-out",
      },
      onPointerDown(event) {
        if (scrollContainerRef?.current?.contains(event.target)) {
          startDrag(event, "list");
          return;
        }
        const top = event.currentTarget.getBoundingClientRect().top;
        if (event.clientY - top <= 56) startDrag(event);
      },
      onPointerMove: gesture.handlePointerMove,
      onPointerUp: gesture.handlePointerEnd,
      onPointerCancel: gesture.handlePointerEnd,
    },
    button: (
      <>
        <div aria-hidden="true" className={styles.touchDragEdge} />
        <DemoDismissButton onClick={dismiss} />
      </>
    ),
  };
}

export function DemoSwipeFade({ dismiss, enabled = true, className, children }) {
  const opacity = dismiss.swipeClosing ? 0 : Math.max(0, 1 - dismiss.translateY / 420);

  return (
    <div
      className={`pointer-events-none fixed inset-0 transition-opacity duration-[180ms] ease-out motion-reduce:transition-none ${className}`}
      style={{
        opacity: enabled ? opacity : 1,
        transitionProperty: enabled && dismiss.dragging ? 'none' : undefined,
      }}
    >
      {children}
    </div>
  );
}

export function DemoDismissButton({ onClick }) {
  const { t } = useTranslation("common");
  return (
    <button
      type="button"
      className={styles.dismissButton}
      aria-label={t("close", "Fermer")}
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
    >
      <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
        <path d="m6 6 12 12M18 6 6 18" />
      </svg>
    </button>
  );
}
