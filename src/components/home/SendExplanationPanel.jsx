import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  CheckIcon,
  ClipboardDocumentCheckIcon,
  DocumentArrowDownIcon,
  QrCodeIcon,
  ShieldCheckIcon,
  UserIcon,
} from "@heroicons/react/24/outline";
import { useTranslation } from "next-i18next";
import sendChoice from "../demo-wallet/modals/DemoSendChoice.module.css";
import styles from "./SendExplanationPanel.module.css";

const COPY = "home_send_explanation";
const RECIPIENT = "Sofia García";
const AMOUNT = 10;
const CURRENCY = "USD";

function ScanQrCodeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7.5 3.75H6A2.25 2.25 0 0 0 3.75 6v1.5m12.75-3.75H18A2.25 2.25 0 0 1 20.25 6v1.5m0 9V18A2.25 2.25 0 0 1 18 20.25h-1.5m-9 0H6A2.25 2.25 0 0 1 3.75 18v-1.5" />
      <path d="M8 8h2.5v2.5H8zm5.5 0H16v2.5h-2.5zM8 13.5h2.5V16H8zm5.5 0h1.25V16H16" />
    </svg>
  );
}

function getExamples({ locale, payment, requestLabel, scanLabel, recipientLabel, confirmationLabel }) {
  const borderClass = payment ? "xcannes-irregular-amber-border" : "xcannes-irregular-green-border";
  const exampleClass = `${styles.example} ${borderClass}`;
  const amount = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(AMOUNT);
  const total = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: CURRENCY,
    currencyDisplay: "narrowSymbol",
  }).format(AMOUNT);
  const confirmation = (
    <div key="confirmation" className={styles.confirmationExample}>
      <span className={styles.confirmation}><CheckIcon aria-hidden="true" /></span>
      <span>{confirmationLabel}</span>
    </div>
  );
  const summary = (
    <div key="summary" className={exampleClass}>
      <span className={styles.exampleIcon}><ClipboardDocumentCheckIcon /></span>
      <span className={styles.recipient}>
        {RECIPIENT}
        <small>{recipientLabel}</small>
      </span>
      <span className={styles.total}>
        <bdi>{total}</bdi>
        <small>{CURRENCY}</small>
      </span>
    </div>
  );

  if (payment) {
    return [
      <div key="request" className={exampleClass}>
        <span className={styles.exampleIcon}><DocumentArrowDownIcon /></span>
        <span className={styles.recipient}>{requestLabel}</span>
        <span className={styles.total}><bdi>{total}</bdi></span>
      </div>,
      <div key="scan" className={exampleClass}>
        <span className={styles.exampleIcon}><ScanQrCodeIcon /></span>
        <span className={styles.recipient}>{scanLabel}</span>
      </div>,
      summary,
    ];
  }

  return [
    <div key="recipient" className={exampleClass}>
      <span className={styles.exampleIcon}><UserIcon /></span>
      <span className={styles.recipient}>{RECIPIENT}</span>
    </div>,
    <div key="amount" className={exampleClass}>
      <span className={styles.currency}><span>🇺🇸</span> {CURRENCY}</span>
      <bdi className={styles.amount}>{amount}</bdi>
    </div>,
    summary,
    confirmation,
  ];
}

function StepGuide({ flow, active, titleId, t, locale }) {
  const { key, steps } = flow;
  const titleLanguages = [locale, locale.split("-")[0]];
  const examples = getExamples({
    locale,
    payment: key === "pay_request",
    requestLabel: t(`${COPY}.request`),
    scanLabel: t("ui_scan_qr_code_12fa63d927", "Scan a QR code"),
    recipientLabel: t("home_send_explanation_recipient"),
    confirmationLabel: t("home_send_explanation_confirmed", {
      lngs: titleLanguages,
      defaultValue: t("success_title"),
    }),
  });

  return (
    <section className={styles.guide} aria-hidden={!active} aria-labelledby={titleId}>
      <h3 id={titleId}>{t(`${COPY}.${key}.heading`, { count: steps.length })}</h3>
      <ol className={styles.steps}>
        {steps.map((step, index) => (
          <li className={`${styles.step} xcannes-fade-border-y`} key={index}>
            <span className={`${styles.stepNumber} xcannes-fade-ring-y`} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
            <div className={styles.stepCopy}>
              <h4>{t(`${COPY}.${key}.step_${index + 1}_title`, { lngs: titleLanguages, defaultValue: step.title })}</h4>
              <p>{t(`${COPY}.${key}.step_${index + 1}_description`, { defaultValue: step.desc })}</p>
            </div>
            <div className={styles.preview} aria-hidden="true">{examples[index]}</div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function SendExplanationPanel({
  className, title, titleId, intro, introId, flows, flowKey, bodyRef,
  closeButton, onChoose, tryDemo, onTryDemo,
}) {
  const { t, i18n } = useTranslation("common");
  const titleParts = title.match(/^(.+?[.!?。！？])\s*(.+)$/u);

  return (
    <div className={`${className} ${styles.panel}`} data-send-flow={flowKey}>
      <header className={styles.header}>
        <div className={styles.close}>{closeButton}</div>
        <h2 id={titleId}>
          {titleParts ? <>{titleParts[1]}{" "}<strong>{titleParts[2]}</strong></> : title}
        </h2>
        {intro && <p id={introId}>{intro}</p>}
      </header>

      <div className={styles.body} ref={bodyRef}>
        <div className={styles.choices}>
          {flows.map(({ key, steps }) => {
            const simple = key === "simple_send";
            const Icon = simple ? ArrowUpRightIcon : QrCodeIcon;
            const tone = simple ? "green" : "amber";
            const active = key === flowKey;
            const cardBorder = active ? `xcannes-irregular-${tone}-border xcannes-sendchoice-accent-${tone}` : "";
            const iconBorder = active ? `xcannes-irregular-${tone}-border-icon` : "xcannes-fade-ring-y";
            return (
              <button
                className={`${styles.choice} ${cardBorder}`}
                type="button"
                key={key}
                data-flow={key}
                aria-pressed={active}
                onClick={() => onChoose(key)}
              >
                {active && <span className={styles.choiceLighting} aria-hidden="true">
                  <span className={`absolute z-10 ${sendChoice.borderFade} ${sendChoice[tone]}`} />
                  <span className={`${styles.choiceHalo} sc-halo-${tone}`} />
                  <span className={`${styles.choiceShimmer} sc-shimmer-${tone}`} />
                  <span className={styles.choiceShade} />
                </span>}
                <span className={`${styles.choiceIcon} ${iconBorder}`} aria-hidden="true"><Icon /></span>
                <span className={styles.choiceText}>
                  <strong>{t(`${COPY}.${key}.label`)}</strong>
                  <span>{t(`${COPY}.${key}.description`)}</span>
                  <span className={styles.choiceTags}>
                    <span>{t(`${COPY}.count`, { count: steps.length })}</span>
                    <span>{t(`${COPY}.${key}.tag`)}</span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <div className={styles.guides}>
          {flows.map((flow) => (
            <StepGuide
              key={flow.key}
              flow={flow}
              active={flow.key === flowKey}
              titleId={`${titleId}-${flow.key}-steps`}
              t={t}
              locale={i18n.language}
            />
          ))}
        </div>
      </div>

      {tryDemo && (
        <footer className={styles.footer}>
          <button className={styles.tryDemo} type="button" onClick={onTryDemo}>
            {tryDemo} <ArrowRightIcon aria-hidden="true" />
          </button>
          <p><ShieldCheckIcon aria-hidden="true" /> {t(`${COPY}.demo_notice`)}</p>
        </footer>
      )}
    </div>
  );
}
