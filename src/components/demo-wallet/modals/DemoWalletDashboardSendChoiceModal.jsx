"use client";

import DemoAccountPill from "../components/DemoAccountPill";
import DemoSendChoiceCards from "./DemoSendChoiceCards";
import DemoSendChoiceSteps from "./DemoSendChoiceSteps";
import DemoSendRecipient from "./DemoSendRecipient";
import DemoSendPaymentRequest from "./DemoSendPaymentRequest";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { canStartDemoDismissDrag, DemoDismissButton, demoMouseCloseDistance, useDemoDismissLayer } from "../components/DemoDismissControls";
import { useDemoWalletPortal } from "../components/DemoWalletPortal";
import { useTranslation } from "next-i18next";
import { useModalTransition } from "@/hooks/useModalTransition";

export default function DemoWalletDashboardSendChoiceModal({
  open,
  initialView = null,
  onClose,
  onChooseSimpleSend,
  onChoosePayRequest,
  accountLabel,
  savedAddresses,
  walletAddress,
}) {
  const titleId = useId();
  const renderPortal = useDemoWalletPortal();
  const { t } = useTranslation("common");
  const { shouldRender, isClosing } = useModalTransition(open);
  const [subModal, setSubModal] = useState(null);
  const [steps, setSteps] = useState(null);
  const closeSteps = () => setSteps(current => current && { ...current, open: false });
  // ── Swipe-to-close (mobile) ────────────────────────────────
  const [overlayDragging, setOverlayDragging] = useState(false);
  const [overlayTranslateY, setOverlayTranslateY] = useState(0);
  const overlayRef = useRef(null);
  const overlayListRef = useRef(null);
  const overlayDragMetaRef = useRef({
    startY: 0,
    startAt: 0,
    pointerId: null,
    lastDelta: 0,
    pending: false,
    source: null,
    dragging: false,
  });
  const closeRequestedRef = useRef(false);

  useEffect(() => {
    if (!open) {
      setOverlayTranslateY(0);
      setOverlayDragging(false);
      closeRequestedRef.current = false;
      setSubModal(null);
      setSteps(null);
      overlayDragMetaRef.current = {
        startY: 0,
        startAt: 0,
        pointerId: null,
        lastDelta: 0,
        pending: false,
        source: null,
        dragging: false,
      };
    } else {
      setSubModal(initialView);
    }
  }, [open, initialView]);

  const maybeStartOverlayDrag = useCallback(
    (event, source) => {

      if (steps?.open || !canStartDemoDismissDrag(event) || closeRequestedRef.current) return;
      if (
        event.target?.closest?.(
          "input,textarea,select,button,a,[role='button']",
        )
      )
        return;

      if (source === "list") {
        const list = overlayListRef.current;
        if (list && list.scrollTop > 0) return;
      }

      if (event.pointerType === "mouse") event.preventDefault();
      const meta = overlayDragMetaRef.current;
      meta.startY = event.clientY;
      meta.startAt = Date.now();
      meta.pointerId = event.pointerId;
      meta.lastDelta = 0;
      meta.pending = true;
      meta.dragging = false;
      meta.source = source;

      try {
        overlayRef.current?.setPointerCapture?.(event.pointerId);
      } catch {
        // ignore
      }
    },
    [steps?.open],
  );

  const handleOverlayPointerMove = useCallback(
    (event) => {

      if (subModal || steps?.open) return;
      const meta = overlayDragMetaRef.current;
      if (!meta.pending || meta.pointerId !== event.pointerId) return;
      const delta = event.clientY - meta.startY;
      if (delta <= 0) {
        meta.lastDelta = 0;
        if (!meta.dragging) return;
      }
      meta.lastDelta = Math.max(0, delta);
      if (!meta.dragging && meta.lastDelta > 2) meta.dragging = true;
      setOverlayDragging(meta.dragging);
      setOverlayTranslateY(meta.lastDelta);
    },
    [subModal, steps?.open],
  );

  const handleOverlayPointerEnd = useCallback(
    (event) => {

      if (subModal || steps?.open) return;
      const meta = overlayDragMetaRef.current;
      if (meta.pointerId !== event.pointerId) return;
      const delta = meta.lastDelta || 0;
      const duration = Math.max(1, Date.now() - (meta.startAt || 0));
      const velocity = delta / duration;
      const height = typeof window !== "undefined" ? window.innerHeight : 800;
      const closeDistance = Math.max(220, Math.min(320, height * 0.28));
      const shouldClose = event.pointerType === "mouse"
        ? event.type === "pointerup" && delta >= demoMouseCloseDistance(overlayRef.current)
        : delta > closeDistance || (delta > closeDistance * 0.6 && velocity > 1.25);

      meta.pending = false;
      meta.dragging = false;
      setOverlayDragging(false);

      if (shouldClose) {
        if (!closeRequestedRef.current) {
          closeRequestedRef.current = true;
          setOverlayTranslateY(Math.max(delta, height));
          window.setTimeout(() => {
            onClose?.();
          }, 180);
        }
        return;
      }

      setOverlayTranslateY(0);
      overlayDragMetaRef.current = {
        startY: 0,
        startAt: 0,
        pointerId: null,
        lastDelta: 0,
        pending: false,
        source: null,
        dragging: false,
      };
    },
    [onClose, subModal, steps?.open],
  );

  const closeSubModal = useCallback(() => {
    setSubModal(null);
    setOverlayTranslateY(0);
    setOverlayDragging(false);
    closeRequestedRef.current = false;
  }, []);

  const dismissSendChoice = () => {
    if (!closeRequestedRef.current) onClose();
  };
  useDemoDismissLayer(open && !subModal && !steps?.open, dismissSendChoice, overlayRef, 10001);

  if (!shouldRender) return null;

  const wrapperClass = "fixed inset-0 z-[10001] flex items-end justify-center pointer-events-none";

  const panelClass = [
    "relative w-full wallet-modal-panel wallet-cash-modal wallet-modal-no-top-highlight-mobile overflow-hidden flex flex-col pointer-events-auto pb-[env(safe-area-inset-bottom)]",
    "h-full rounded-none",
    "bg-xcannes-surface-demo demo-wallet-tooltip-scope",
    isClosing
        ? "wallet-modal-lift-out"
        : "wallet-modal-lift-in",
  ].join(" ");

  const content = (
    <>
      <div
          className={`fixed inset-0 z-[10000] bg-black/80 ${
            isClosing ? "wallet-modal-backdrop-out" : "wallet-modal-backdrop-in"
          }`}
          onClick={onClose}
          style={
            subModal
              ? { opacity: 0 }
              : overlayTranslateY > 0
                ? {
                    opacity: Math.max(
                      0,
                      Math.min(1, 1 - overlayTranslateY / 420),
                    ),
                  }
                : undefined
          }
        />     <div className={wrapperClass}>
        <div
          ref={overlayRef}
          className="pointer-events-auto h-full min-h-0 w-full"
          style={
            {
                  transform: `translateY(${Math.max(0, overlayTranslateY)}px)`,
                  transition: overlayDragging
                    ? "none"
                    : "transform 220ms cubic-bezier(0.2,0,0,1)",
                  opacity:
                    overlayTranslateY > 0
                      ? Math.max(0, Math.min(1, 1 - overlayTranslateY / 420))
                      : undefined,
                  willChange: overlayTranslateY ? "transform" : undefined,
                  visibility: subModal ? "hidden" : undefined,
                }
          }
          onPointerMove={handleOverlayPointerMove}
          onPointerUp={handleOverlayPointerEnd}
          onPointerCancel={handleOverlayPointerEnd}
        >
          <div
            className={panelClass}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            onClick={(e) => {
              e.stopPropagation();
            }}
          >
            <DemoDismissButton onClick={dismissSendChoice} />
            <div className="relative z-10 flex flex-col flex-1 min-h-0">
              <div
                  className="flex justify-center pt-3 touch-none cursor-grab sc-enter"
                  aria-hidden
                  onPointerDown={(event) => {
                    maybeStartOverlayDrag(event, "handle");
                  }}
                >
                  <span className="block w-12 h-1.5 rounded-full bg-white/20" />
              </div>
              <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-[max(env(safe-area-inset-bottom),10px)] z-20" aria-hidden>
                <span className="block w-36 h-1.5 rounded-full bg-white/80" />
              </div>
              <div className="flex-1 min-h-0 flex flex-col">
                <div
                  className="pt-[40px]  pb-3 flex flex-col items-center text-center"
                  onPointerDown={(event) => {
                    maybeStartOverlayDrag(event, "fixed");
                  }}
                >
                  <h3 id={titleId} className="mt-1 px-4 text-[30px] font-light text-white tracking-tight [text-wrap:balance] sc-enter" style={{ animationDelay: "80ms" }}>
                    {t(
                      "ui_send_choice_subtitle",
                      "Comment souhaitez-vous envoyer de l'argent ?",
                    )}
                  </h3>
                  <div
                    className="sc-enter mt-[40px] flex w-full justify-center px-4 motion-reduce:animate-none"
                    style={{ animationDelay: "180ms" }}
                  >
                    <DemoAccountPill accountLabel={accountLabel} mobilePulse />
                  </div>
                </div>

              <div
                ref={overlayListRef}
                className="flex-1 min-h-0 flex flex-col justify-start gap-[32px] mt-8 pt-1 px-4 overflow-y-auto overscroll-contain"
                onPointerDown={(event) => {
                  maybeStartOverlayDrag(event, "list");
                }}
              >
                <DemoSendChoiceCards
                  onChoose={setSubModal}
                  onShowSteps={type => setSteps(current => ({ type, open: !(current?.open && current.type === type) }))}
                  openSteps={steps?.open ? steps.type : null}
                />
              </div>
            </div>
          </div>
          </div>
        </div>
      </div>

      <DemoSendChoiceSteps kind={steps?.type} open={open && Boolean(steps?.open)} onClose={closeSteps} />

      <DemoSendRecipient
        open={open && subModal === "quickscan"}
        onClose={closeSubModal}
        onContinue={onChooseSimpleSend}
        accountLabel={accountLabel}
        walletAddress={walletAddress}
        savedAddresses={savedAddresses}
      />

      <DemoSendPaymentRequest
        open={open && subModal === "payreq"}
        onClose={closeSubModal}
        onContinue={onChoosePayRequest}
        accountLabel={accountLabel}
        walletAddress={walletAddress}
      />
    </>
  );


  if (typeof document === "undefined") return null;
  return renderPortal(content);
}
