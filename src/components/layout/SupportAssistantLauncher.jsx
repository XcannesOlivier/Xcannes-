import { forwardRef, useEffect, useState } from "react";
import Image from "next/image";
import { useTranslation } from "next-i18next";
import { getSupportAssistantLabels } from "./supportAssistantLabels";
import styles from "./SupportAssistantLauncher.module.css";

const HINT_INTERVAL_MS = 10000;
const HINT_DURATION_MS = 2000;

const SupportAssistantLauncher = forwardRef(function SupportAssistantLauncher(
  { open, onToggle, panelId, yielded },
  ref,
) {
  const { t, i18n } = useTranslation("common");
  const [showHint, setShowHint] = useState(false);
  const { title, prompt, open: openLabel } = getSupportAssistantLabels(i18n.language);

  useEffect(() => {
    if (open || yielded) {
      setShowHint(false);
      return;
    }
    let hideTimer;
    const interval = window.setInterval(() => {
      setShowHint(true);
      hideTimer = window.setTimeout(() => setShowHint(false), HINT_DURATION_MS);
    }, HINT_INTERVAL_MS);

    return () => {
      window.clearInterval(interval);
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
      data-hint-visible={showHint || undefined}
      data-yielded={yielded || undefined}
      onClick={onToggle}
    >
      <span className={styles.hint} dir={i18n.dir()} aria-hidden="true">
        <span className={styles.bubble}>
          <span className={styles.title}>{title}</span>
          <span className={styles.prompt}>{prompt}</span>
        </span>
      </span>
      <span className={styles.mark} aria-hidden="true">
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
