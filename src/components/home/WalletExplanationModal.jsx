import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "next-i18next";
import { lockBodyScroll } from "@/utils/bodyScrollLock";
import { getWalletExplanationCopy } from "./walletExplanationCopy";
import styles from "./WalletExplanationModal.module.css";

const DEMO_DESTINATIONS = {
  pay_request: "payRequest",
  simple_send: "sendRecipient",
  receive: "receiveAddress",
  request: "receiveRequest",
  convert: "convert",
  global: "globalStatement",
  currency: "currencyStatement",
  buy: "buy",
  sell: "sell",
  lines: "currencyPicker",
  config: "settings",
};

// The path continues inside the visible demo only after this dialog releases the page.
const CLOSE_DURATION = 240;

function Tab({ active, children, onClick, disabled }) {
  return (
    <button type="button" aria-pressed={active} disabled={disabled} className={styles.tab} onClick={onClick}>
      {children}
    </button>
  );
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

export default function WalletExplanationModal({ action, onClose, onOpenDemo }) {
  const { t, i18n } = useTranslation("common");
  const { title, intro, tryDemo } = getWalletExplanationCopy(i18n.language, action.key);
  const titleId = useId();
  const introId = useId();
  const flows = action.modalLayout?.flows || [];
  const [flowKey, setFlowKey] = useState(flows[0]?.key);
  const [closing, setClosing] = useState(false);
  const lastFollowFlow = useRef("global");
  const dialogRef = useRef(null);
  const bodyRef = useRef(null);
  const closeRef = useRef(null);
  const closeTimer = useRef(null);
  const unlock = useRef(null);
  const activeFlow = flows.find((flow) => flow.key === flowKey);
  const destination = DEMO_DESTINATIONS[activeFlow?.key];
  const canTry = Boolean(title && onOpenDemo && destination);
  const following = action.key === "convert" && flowKey !== "convert";
  const introText = intro || action.modalLayout?.intro;

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    unlock.current = lockBodyScroll();
    closeRef.current.focus({ preventScroll: true });
    return () => {
      if (dialog.open) dialog.close();
      unlock.current?.();
    };
  }, []);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  function choose(key) {
    setFlowKey(key);
    bodyRef.current?.scrollTo({ top: 0 });
    if (key === "global" || key === "currency") lastFollowFlow.current = key;
  }

  function close(nextDestination) {
    if (closing || closeTimer.current) return;
    const finish = () => {
      dialogRef.current.close();
      unlock.current?.();
      onClose();
      if (nextDestination) onOpenDemo(nextDestination);
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
    } else {
      setClosing(true);
      closeTimer.current = window.setTimeout(finish, CLOSE_DURATION);
    }
  }

  return createPortal(
    <>
      <div className={styles.scrim} data-closing={closing || undefined} aria-hidden="true" />
      <dialog
        ref={dialogRef}
        dir={i18n.dir()}
        className={styles.dialog}
        data-closing={closing || undefined}
        aria-labelledby={titleId}
        aria-describedby={introText ? introId : undefined}
        onCancel={(event) => { event.preventDefault(); close(); }}
        onKeyDown={(event) => {
          if (event.key !== "Escape") return;
          event.preventDefault();
          event.stopPropagation();
          close();
        }}
        onClick={(event) => { if (event.target === event.currentTarget) close(); }}
      >
        <div className={styles.panel}>
          <header className={styles.header}>
            <h2 id={titleId}>{title || action.title}</h2>
            <button ref={closeRef} type="button" className={styles.close} onClick={() => close()} aria-label={t("ui_close_ed73c869c7", "Close")}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                <path d="m6 6 12 12M6 18 18 6" />
              </svg>
            </button>
          </header>

          <div className={styles.body} ref={bodyRef}>
            {introText && <p id={introId} className={styles.intro}>{introText}</p>}
            {flows.length > 1 && (action.key === "convert" ? (
              <>
                <div className={styles.tabs}>
                  <Tab active={!following} onClick={() => choose("convert")}>{flows[0].tabLabel}</Tab>
                  <Tab active={following} onClick={() => choose(lastFollowFlow.current)}>{t("home_v2_essentials_follow_tab", "Activity")}</Tab>
                </div>
                <div className={styles.subtabs} aria-hidden={!following}>
                  {flows.slice(1).map((flow) => (
                    <Tab key={flow.key} active={flow.key === flowKey} disabled={!following} onClick={() => choose(flow.key)}>
                      {flow.tabLabel}
                    </Tab>
                  ))}
                </div>
              </>
            ) : (
              <div className={styles.tabs}>
                {flows.map((flow) => (
                  <Tab key={flow.key} active={flow.key === flowKey} onClick={() => choose(flow.key)}>
                    {flow.tabLabel || flow.title}
                  </Tab>
                ))}
              </div>
            ))}
            {flows.length > 0 && (
              <div className={styles.paths}>
                {flows.map((flow) => (
                  <section key={flow.key} data-current={flow.key === flowKey} aria-hidden={flow.key !== flowKey}>
                    <Path flow={flow} />
                  </section>
                ))}
              </div>
            )}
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
        </div>
      </dialog>
    </>,
    document.body,
  );
}
