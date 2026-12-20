import { useEffect, useRef, useState } from "react";
import { useTranslation } from "next-i18next";
import { getDemoNavigationLabels } from "../locales/demoNavigationLabels";
import styles from "./DemoWalletActionBar.module.css";

const CARD_CLASS =
  "rounded-[16px] bg-gradient-to-b from-[#101415] to-[#0d1214] ring-1 ring-white/[0.04] ring-inset shadow-[-3px_3px_10px_2px_rgba(255,255,255,0.03),0_4px_12px_rgba(0,0,0,0.50),inset_0_-12px_18px_rgba(0,0,0,0.75)]";

function ActionButton({ action, label, onClick, children }) {
  const [touched, setTouched] = useState(false);
  const touchTimer = useRef(null);

  useEffect(() => () => clearTimeout(touchTimer.current), []);

  function startTouch() {
    clearTimeout(touchTimer.current);
    setTouched(true);
  }

  function endTouch() {
    clearTimeout(touchTimer.current);
    touchTimer.current = setTimeout(() => setTouched(false), 300);
  }

  return (
    <div className={`${styles.card} ${CARD_CLASS}`}>
      <button
        type="button"
        className={styles.button}
        data-demo-action={action}
        data-touched={touched}
        onClick={onClick}
        onTouchStart={startTouch}
        onTouchEnd={endTouch}
        onTouchCancel={endTouch}
      >
        <div className={styles.icon} aria-hidden="true">{children}</div>
        <span className={styles.label}>{label}</span>
      </button>
    </div>
  );
}

export default function DemoWalletActionBar({
  setSendTab,
  setActiveAction,
  setCashModalTab,
  scrolled,
}) {
  const { t, i18n } = useTranslation("common");

  return (
    <div className="relative px-3 pt-[24px]" data-demo-actions-scrolled={scrolled}>
      <div className="relative z-[1] grid grid-cols-4 gap-2">
        <ActionButton
          action="send"
          label={t("ui_send_bee4f9e2f5", "Envoyer")}
          onClick={() => {
            setSendTab("manual");
            setActiveAction("sendChoice");
          }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="19" x2="12" y2="5" />
            <polyline points="5 12 12 5 19 12" />
          </svg>
        </ActionButton>

        <ActionButton action="receive" label={t("ui_receive_127eab0703", "Recevoir")} onClick={() => setActiveAction("receive")}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <polyline points="19 12 12 19 5 12" />
          </svg>
        </ActionButton>

        <ActionButton action="swap" label={t("ui_convert_e0fbc97f15", "Convertir")} onClick={() => setActiveAction("swap")}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="17 1 21 5 17 9" />
            <path d="M3 11V9a4 4 0 0 1 4-4h14" />
            <polyline points="7 23 3 19 7 15" />
            <path d="M21 13v2a4 4 0 0 1-4 4H3" />
          </svg>
        </ActionButton>

        <ActionButton
          action="bank"
          label={getDemoNavigationLabels(i18n.language).bank}
          onClick={() => {
            setCashModalTab("choice");
            setActiveAction("cash");
          }}
        >
          <svg viewBox="0 0 24 24" fill="none">
            <text x="12" y="17" textAnchor="middle" fill="currentColor" fontSize="18" fontWeight="700" fontFamily="system-ui, sans-serif">
              +/−
            </text>
          </svg>
        </ActionButton>
      </div>
    </div>
  );
}
