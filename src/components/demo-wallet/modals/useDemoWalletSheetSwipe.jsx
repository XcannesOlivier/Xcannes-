import { useEffect, useRef, useState } from "react";
import { DemoDismissButton, demoMouseCloseDistance, useDemoDismissLayer, useDemoSwipeScroll } from "../components/DemoDismissControls";
import { useDemoWalletPageClose } from "../components/DemoWalletPortal";
import styles from "../DemoWalletFrame.module.css";

function capturePointer(surface, pointerId) {
  try {
    surface?.setPointerCapture(pointerId);
    return surface;
  } catch {
    // The pointer may already have been cancelled by the browser.
    return null;
  }
}

function releaseDrag(dragRef) {
  const drag = dragRef.current;
  dragRef.current = null;
  if (drag?.lockedPanel) {
    drag.lockedPanel.style.overflowY = drag.overflowY;
  }
}

export default function useDemoWalletSheetSwipe({
  open, isClosing, onClose, scrollRef, blocked, variant, layerOrder = 10001, allowMouseSwipe = false, fullPanelSwipe = false,
}) {
  const closePage = useDemoWalletPageClose(onClose);
  const surfaceRef = useRef(null);
  const dragRef = useRef(null);
  const closeTimer = useRef(null);
  const [motion, setMotion] = useState(null);
  const bank = variant === "bank";
  const stablecoin = variant === "stablecoin";
  const details = variant === "details";
  const statement = variant === "statement";
  const scrollProps = useDemoSwipeScroll(open, fullPanelSwipe && !blocked ? scrollRef : undefined);
  const closingBySwipe = motion?.closing ?? false;
  const dismiss = () => {
    if (!closingBySwipe) onClose();
  };
  useDemoDismissLayer(open, dismiss, surfaceRef, layerOrder);

  useEffect(() => {
    if (open) setMotion(null);
    return () => {
      releaseDrag(dragRef);
      window.clearTimeout(closeTimer.current);
    };
  }, [open]);

  useEffect(() => {
    if (!statement || !open) return;
    const list = scrollRef.current;
    if (!list) return;

    // Keep native panning until a downward swipe has taken over the list.
    function preventScrollDuringDismiss(event) {
      if (dragRef.current?.lockedPanel === list && event.cancelable) {
        event.preventDefault();
      }
    }

    list.addEventListener("touchmove", preventScrollDuringDismiss, { passive: false });
    return () => list.removeEventListener("touchmove", preventScrollDuringDismiss);
  }, [open, scrollRef, statement]);

  function start(event, fromList = false) {
    if (!open || blocked || closingBySwipe || dragRef.current || !event.isPrimary) return false;
    if (statement && event.pointerType === "mouse" && !allowMouseSwipe) return false;
    if (event.target?.closest('input, textarea, select, [data-modal-select-dropdown], [role="menu"]')) return false;
    if (bank && event.target?.closest("button")) return false;
    if (details && event.target?.closest("button, a")) return false;
    if (fullPanelSwipe && !statement && event.target?.closest('button, a, [role="button"], [contenteditable]')) return false;
    if (event.pointerType === "mouse" && (
      (fromList && !fullPanelSwipe) || event.button !== 0 || event.target?.closest("button, a, [contenteditable]")
    )) return false;
    if (fromList && (
      (statement && !scrollRef.current) || scrollRef.current?.scrollTop > (stablecoin ? 2 : 0)
    )) return false;

    dragRef.current = {
      id: event.pointerId,
      startY: event.clientY,
      startAt: Date.now(),
      distance: 0,
      fromList,
    };
    if (event.pointerType === "mouse") {
      event.preventDefault();
      dragRef.current.captureTarget = capturePointer(surfaceRef.current, event.pointerId);
    }
    return true;
  }

  function move(event) {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;
    const distance = event.clientY - drag.startY;
    const panel = scrollRef.current;
    if ((statement || fullPanelSwipe) && drag.fromList && !drag.distance && (distance <= -8 || panel?.scrollTop > 0)) {
      releaseDrag(dragRef);
      return;
    }
    if (distance <= 0) {
      if (event.pointerType === "mouse" && drag.distance) {
        drag.distance = 0;
        setMotion({ distance: 0, dragging: false, closing: false });
      }
      return;
    }
    if (!drag.distance) {
      if (details ? distance <= 6 : distance < 8) return;
      if (event.pointerType !== "mouse") {
        drag.captureTarget = capturePointer(statement ? surfaceRef.current : panel, event.pointerId);
      }
      if (drag.fromList && panel && panel.scrollTop <= 0 && !drag.lockedPanel) {
        drag.lockedPanel = panel;
        drag.overflowY = panel.style.overflowY;
        panel.style.overflowY = "hidden";
        panel.scrollTop = 0;
      }
    }
    drag.distance = distance;
    setMotion({ distance, dragging: true, closing: false });
  }

  function end(event) {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;
    releaseDrag(dragRef);
    if (!drag.distance && !details) return;

    const { distance, startAt } = drag;
    const velocity = distance / Math.max(1, Date.now() - startAt);
    const height = window.innerHeight;
    const threshold = Math.max(220, Math.min(320, height * 0.28));
    // The browser can cancel a list pointer when it takes over native scrolling.
    const canClose = event.type === "pointerup" ||
      (event.type === "pointercancel" && event.pointerType !== "mouse" && !((statement || fullPanelSwipe) && drag.fromList));
    let reachesThreshold;
    if (details) {
      reachesThreshold = event.clientY - drag.startY > 80;
    } else if (event.pointerType === "mouse") {
      reachesThreshold = distance >= demoMouseCloseDistance(surfaceRef.current);
    } else if (stablecoin) {
      reachesThreshold = distance > 160 || velocity > 1;
    } else {
      reachesThreshold = distance > threshold || (distance > threshold * 0.6 && velocity > 1.25);
    }
    const closing = canClose && reachesThreshold;

    if (details && closing) {
      setMotion(null);
      closePage();
      return;
    }

    setMotion({ distance: closing ? Math.max(distance, height) : 0, dragging: false, closing });
    if (closing) {
      if (statement) closePage();
      else closeTimer.current = window.setTimeout(closePage, 180);
    }
  }

  const opacity = Math.max(0, 1 - (motion?.distance ?? 0) / 420);
  const easing = details ? "200ms ease" : "220ms cubic-bezier(0.2,0,0,1)";
  const transition = bank || stablecoin || details
    ? `transform ${easing}, opacity ${easing}`
    : `transform ${easing}`;
  // Entrance keyframes keep their final opacity until the first swipe takes over.
  const panelAnimation = closingBySwipe
    ? ""
    : isClosing ? "wallet-modal-lift-out" : motion ? "" : "wallet-modal-lift-in";
  const backdropAnimation = closingBySwipe
    ? ""
    : isClosing ? "wallet-modal-backdrop-out" : motion ? "" : "wallet-modal-backdrop-in";

  return {
    panelAnimation,
    backdropProps: {
      className: statement
        ? `absolute inset-0 bg-black/80 md:backdrop-blur-sm ${backdropAnimation}`
        : `fixed inset-0 z-[10000] bg-black/80 ${backdropAnimation}`,
      style: motion && (!details || motion.distance > 0) && (!isClosing || closingBySwipe)
        ? { opacity, ...(details && { transition: "opacity 200ms ease" }) }
        : undefined,
      onClick: dismiss,
    },
    surfaceProps: {
      ref: surfaceRef,
      style: motion ? {
        transform: `translateY(${motion.distance}px)`,
        transition: motion.dragging ? "none" : transition,
        opacity,
        willChange: motion.distance ? (bank || stablecoin || details ? "transform, opacity" : "transform") : undefined,
      } : undefined,
      onPointerMove: move,
      onPointerUp: end,
      onPointerCancel: end,
      onLostPointerCapture(event) {
        if (event.target === dragRef.current?.captureTarget) end(event);
      },
    },
    handleProps: {
      ...(statement && { style: { touchAction: "none" } }),
      onPointerDown(event) {
        if (start(event)) event.stopPropagation();
      },
    },
    scrollProps,
    listProps: {
      onPointerDown(event) {
        if (event.pointerType !== "mouse" || fullPanelSwipe) {
          start(event, true);
          return;
        }
        if (statement) return;
        const top = surfaceRef.current?.getBoundingClientRect().top;
        if (event.clientY - top <= 56) start(event);
      },
    },
    controls: (
      <>
        {!statement && <div aria-hidden="true" className={styles.touchDragEdge} />}
        <DemoDismissButton onClick={() => {
          if (!closingBySwipe) closePage();
        }} />
      </>
    ),
  };
}
