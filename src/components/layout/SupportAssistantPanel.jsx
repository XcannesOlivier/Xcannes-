import { useRef, useState } from "react";
import Image from "next/image";
import { useTranslation } from "next-i18next";
import {
  MinusIcon,
  PaperAirplaneIcon,
  PaperClipIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import styles from "./SupportAssistantPanel.module.css";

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

  function startSwipe(event) {
    if (!open || swipeClosing) return;
    swipe.overlayRef.current = panelRef.current;
    if (swipe.maybeStartDrag(event, "fixed")) {
      swipeStart.current = { pointerId: event.pointerId, y: event.clientY };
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
      onPointerMove={swipe.handlePointerMove}
      onPointerUp={endSwipe}
      onPointerCancel={endSwipe}
      onKeyDown={(event) => {
        if (event.key === "Escape" && !event.defaultPrevented) {
          event.preventDefault();
          closePanel();
        }
      }}
    >
      <div className={styles.dragHandle} onPointerDown={startSwipe} aria-hidden="true" />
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
