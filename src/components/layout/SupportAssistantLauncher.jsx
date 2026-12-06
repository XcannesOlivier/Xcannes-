import { forwardRef, useEffect, useState } from "react";
import Image from "next/image";
import { useTranslation } from "next-i18next";
import { getSupportAssistantLabels } from "./supportAssistantLabels";
import styles from "./SupportAssistantLauncher.module.css";

const INTRO_SESSION_KEY = "xcannes_assistant_intro_seen";
let introSeen = false;

function hasSeenIntro() {
  try {
    return introSeen || window.sessionStorage.getItem(INTRO_SESSION_KEY) === "1";
  } catch {
    return introSeen;
  }
}

function rememberIntro() {
  introSeen = true;
  try {
    window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
  } catch {
    // The in-page state still works when browser storage is unavailable.
  }
}

const SupportAssistantLauncher = forwardRef(function SupportAssistantLauncher(
  { open, onToggle, panelId, yielded },
  ref,
) {
  const { t, i18n } = useTranslation("common");
  const [showIntro, setShowIntro] = useState(false);
  const { title, prompt, open: openLabel, short } = getSupportAssistantLabels(i18n.language, t);

  useEffect(() => {
    if (yielded) {
      setShowIntro(false);
      return;
    }
    if (open || hasSeenIntro()) return;
    let hideTimer;
    const showTimer = window.setTimeout(() => {
      if (hasSeenIntro()) return;
      rememberIntro();
      setShowIntro(true);
      hideTimer = window.setTimeout(() => setShowIntro(false), 8000);
    }, 5000);

    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
    };
  }, [open, yielded]);

  return (
    <button
      type="button"
      ref={ref}
      className={styles.launcher}
      aria-label={open ? t("close", "Close") : openLabel}
      aria-expanded={open}
      aria-controls={open ? panelId : undefined}
      aria-hidden={yielded || undefined}
      tabIndex={yielded ? -1 : undefined}
      data-intro={showIntro || undefined}
      data-yielded={yielded || undefined}
      onClick={() => {
        rememberIntro();
        setShowIntro(false);
        onToggle();
      }}
    >
      <span className={`${styles.hint} ${styles.fullHint}`} dir={i18n.dir()} aria-hidden="true">
        <span className={styles.bubble}>
          <span className={styles.title}>{title}</span>
          <span className={styles.prompt}>{prompt}</span>
        </span>
      </span>
      <span className={`${styles.hint} ${styles.compactHint}`} dir={i18n.dir()} aria-hidden="true">
        <span className={styles.bubble}>{short}</span>
      </span>
      <span className={styles.circle} aria-hidden="true">
        <Image
          className={styles.logo}
          src="/assets/assistant/xcannes-header-x.png"
          width={299}
          height={226}
          alt=""
          unoptimized
        />
        <svg className={styles.close} width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <path d="m6 6 12 12M18 6 6 18" />
        </svg>
      </span>
    </button>
  );
});

export default SupportAssistantLauncher;
