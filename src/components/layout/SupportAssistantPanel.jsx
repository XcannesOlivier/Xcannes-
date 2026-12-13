import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useTranslation } from "next-i18next";
import {
  MinusIcon,
  PaperAirplaneIcon,
  PaperClipIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import styles from "./SupportAssistantPanel.module.css";

const MOBILE_SWIPE = "(max-width: 767px), (hover: none) and (pointer: coarse)";
const TOP_TOUCH_ACTION = "pan-x pan-down pinch-zoom";

function isDownward(start, point) {
  return point.clientY - start.y > Math.abs(point.clientX - start.x);
}

function touchPointerId(touch) {
  return -1 - touch.identifier;
}

export default function SupportAssistantPanel({
  id, panelRef, open, onDismiss, swipe, anchorClassName, title, closeLabel,
  messageTitle, messageBody, placeholder, sendLabel,
}) {
  const { t, i18n } = useTranslation("common");
  const [draft, setDraft] = useState("");
  const [attachment, setAttachment] = useState("");
  const [showUnavailable, setShowUnavailable] = useState(false);
  const attachmentRef = useRef(null);
  const swipeStart = useRef(null);
  const swipeClosing = open && swipe.closeRequestedRef.current;
  const swipeOpacity = swipeClosing ? 0 : Math.max(0, 1 - swipe.translateY / 420);

  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    if (!panel) return;

    function updateScrollState() {
      panel.dataset.swipeScroll = panel.scrollHeight <= panel.clientHeight + 1
        ? "static"
        : panel.scrollTop <= 0 ? "top" : "scrolling";
    }

    function preventDownwardScroll(event) {
      const start = swipeStart.current;
      if (start?.touchFallback && event.touches.length === 1 && event.cancelable &&
          (start.direction === "down" || (!start.direction && isDownward(start, event.touches[0])))) {
        event.preventDefault();
      }
    }

    const layout = new ResizeObserver(updateScrollState);
    layout.observe(panel);
    for (const child of panel.children) layout.observe(child);
    panel.addEventListener("scroll", updateScrollState, { passive: true });
    if (!CSS.supports("touch-action", TOP_TOUCH_ACTION)) {
      panel.addEventListener("touchmove", preventDownwardScroll, { passive: false });
    }
    updateScrollState();

    return () => {
      layout.disconnect();
      panel.removeEventListener("scroll", updateScrollState);
      panel.removeEventListener("touchmove", preventDownwardScroll);
      panel.removeAttribute("data-swipe-scroll");
      swipeStart.current = null;
    };
  }, [open, panelRef]);

  function startSwipe(event, touchFallback = false) {
    if (!open || swipeClosing || !window.matchMedia(MOBILE_SWIPE).matches ||
        event.target.closest("a, label, [contenteditable]")) return;
    const handle = event.target.closest(`.${styles.dragHandle}`);
    if (!handle && event.pointerType === "touch" && !touchFallback &&
        !CSS.supports("touch-action", TOP_TOUCH_ACTION)) return;
    swipe.overlayRef.current = panelRef.current;
    if (swipe.maybeStartDrag(event, handle ? "fixed" : "list")) {
      swipeStart.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, touchFallback };
    }
  }

  function moveSwipe(event) {
    const start = swipeStart.current;
    if (start?.pointerId !== event.pointerId) return;
    if (!start.direction && Math.max(Math.abs(event.clientX - start.x), Math.abs(event.clientY - start.y)) >= 8) {
      start.direction = isDownward(start, event) ? "down" : "other";
    }
    if (start.direction === "down") {
      swipe.handlePointerMove({ pointerId: start.pointerId, clientY: Math.max(start.y + 1, event.clientY) });
    }
  }

  function endSwipe(event) {
    const start = swipeStart.current;
    if (start?.pointerId !== event.pointerId) return;
    swipeStart.current = null;
    if (event.type === "pointercancel") {
      swipe.handlePointerMove({ pointerId: start.pointerId, clientY: start.y + 1 });
    }
    swipe.handlePointerEnd(event);
  }

  function startTouchSwipe(event) {
    if (CSS.supports("touch-action", TOP_TOUCH_ACTION) || event.target.closest(`.${styles.dragHandle}`)) return;
    if (event.touches.length !== 1) {
      if (swipeStart.current?.touchFallback) endSwipe({ ...swipeStart.current, type: "pointercancel" });
      return;
    }
    const touch = event.touches[0];
    startSwipe({ isPrimary: true, pointerType: "touch", pointerId: touchPointerId(touch),
      clientX: touch.clientX, clientY: touch.clientY, target: event.target }, true);
  }

  function moveTouchSwipe(event) {
    if (!swipeStart.current?.touchFallback || event.touches.length !== 1) return;
    const touch = event.touches[0];
    moveSwipe({ pointerId: touchPointerId(touch), clientX: touch.clientX, clientY: touch.clientY });
  }

  function endTouchSwipe(event) {
    if (!swipeStart.current?.touchFallback) return;
    for (const touch of Array.from(event.changedTouches)) {
      endSwipe({ pointerId: touchPointerId(touch), type: event.type === "touchcancel" ? "pointercancel" : "pointerup" });
    }
  }

  function closePanel() {
    if (swipeClosing) return;
    setDraft("");
    setAttachment("");
    setShowUnavailable(false);
    onDismiss();
  }

  return (
    <section
      id={id}
      ref={panelRef}
      tabIndex={-1}
      hidden={!open}
      aria-label={title}
      dir={i18n.dir()}
      className={`${anchorClassName} ${styles.panel}`}
      data-swipe-dragging={swipe.dragging || undefined}
      data-swipe-closing={swipeClosing || undefined}
      style={{ "--chat-swipe-offset": `${swipe.translateY}px`, "--chat-swipe-opacity": swipeOpacity }}
      onPointerDown={startSwipe}
      onPointerMove={moveSwipe}
      onPointerUp={endSwipe}
      onPointerCancel={endSwipe}
      onTouchStart={startTouchSwipe}
      onTouchMove={moveTouchSwipe}
      onTouchEnd={endTouchSwipe}
      onTouchCancel={endTouchSwipe}
      onKeyDown={(event) => {
        if (event.key === "Escape" && !event.defaultPrevented) {
          event.preventDefault();
          closePanel();
        }
      }}
    >
      <div className={styles.dragHandle} aria-hidden="true" />
      <header className={styles.header}>
        <div className={styles.identity}>
          <Image src="/assets/assistant/xcannes-header-x.png" alt="" width={39} height={30} unoptimized />
          <h2>{title}</h2>
        </div>
        <div className={styles.controls}>
          <button type="button" onClick={onDismiss} aria-label={t("home_support_minimize", "Minimize chat")}>
            <MinusIcon aria-hidden="true" />
          </button>
          <button type="button" onClick={closePanel} aria-label={closeLabel}>
            <XMarkIcon aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className={styles.welcome}>
        <div className={styles.greeting}>
          <Image src="/assets/assistant/support-robot.webp" alt="" width={128} height={128} unoptimized />
          <div className={styles.intro}>
            <h3>{messageTitle}</h3>
            <p>{messageBody}</p>
          </div>
        </div>
      </div>

      <form
        className={styles.form}
        onSubmit={(event) => {
          event.preventDefault();
          if (draft.trim() || attachment) setShowUnavailable(true);
        }}
      >
        {attachment && (
          <div className={styles.attachment}>
            <span title={attachment}>{attachment}</span>
            <button type="button" onClick={() => setAttachment("")} aria-label={t("remove", "Remove")}>
              <XMarkIcon aria-hidden="true" />
            </button>
          </div>
        )}
        <div className={styles.compose}>
          <div className={styles.field}>
            <input
              type="text"
              aria-label={placeholder}
              placeholder={placeholder}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
            />
            <input
              ref={attachmentRef}
              type="file"
              hidden
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) setAttachment(file.name);
                event.target.value = "";
              }}
            />
            <button type="button" onClick={() => attachmentRef.current?.click()} aria-label={t("home_support_attach", "Attach a file")}>
              <PaperClipIcon aria-hidden="true" />
            </button>
          </div>
          <button type="submit" className={styles.send} aria-label={sendLabel}>
            <PaperAirplaneIcon aria-hidden="true" />
          </button>
        </div>
        <p className={styles.status} role="status">
          {showUnavailable && t("home_support_unavailable", "AI chat is not connected yet.")}
        </p>
      </form>
    </section>
  );
}
