import { getDemoAccountLabels } from "@/components/demo-wallet/locales/demoAccountLabels";
import {
  ArrowDownIcon, ArrowRightIcon, ChatBubbleOvalLeftIcon,
  CurrencyDollarIcon, EnvelopeIcon, ShareIcon, ShieldCheckIcon,
} from "@heroicons/react/24/outline";
import { QRCodeSVG } from "qrcode.react";
import ExplanationTitle from "./ExplanationTitle";
import { useTranslation } from "next-i18next";
import illustrated from "./SendExplanationPanel.module.css";
import styles from "./ReceiveExplanationPanel.module.css";

const COPY = "home_receive_explanation";

function SharePreview() {
  return (
    <div className={styles.sharePreview}>
      <span><ChatBubbleOvalLeftIcon /></span>
      <span><EnvelopeIcon /></span>
      <span><ShareIcon /></span>
    </div>
  );
}

function AddressPreview({ accountName }) {
  return (
    <div className={styles.addressPreview}>
      <div className={styles.qr}>
        <QRCodeSVG value="XCANNES DEMO" size={49} bgColor="#d8eee3" fgColor="#07231b" marginSize={1} />
      </div>
      {accountName && <span className={styles.account}><i />{accountName}</span>}
    </div>
  );
}

export default function ReceiveExplanationPanel({
  className, title, titleId, intro, introId, flow, bodyRef,
  closeButton, tryDemo, onTryDemo,
}) {
  const flowKey = flow.key;
  const { t, i18n } = useTranslation("common");
  const isRequest = flowKey === "request";
  const amount = new Intl.NumberFormat(i18n.language, {
    style: "currency", currency: "USD", currencyDisplay: "narrowSymbol",
    signDisplay: isRequest ? "auto" : "always",
  }).format(100);
  const paymentPreview = (
    <div className={styles.payment}>
      <span className={styles.paymentIcon}>{isRequest ? <CurrencyDollarIcon /> : <ArrowDownIcon />}</span>
      <strong>{t(`${COPY}.${isRequest ? "requested" : "received"}`)}</strong>
      <span className={styles.amount}><bdi>{amount}</bdi><small>USD</small></span>
    </div>
  );
  const previews = isRequest
    ? [paymentPreview, <AddressPreview key="qr" />, <SharePreview key="share" />]
    : [<AddressPreview key="address" accountName={getDemoAccountLabels(i18n.language).A} />, <SharePreview key="share" />, paymentPreview];

  return (
    <div className={`${className} ${illustrated.panel} ${styles.panel}`} data-receive-flow={flowKey}>
      <header className={`${illustrated.header} ${styles.heading}`}>
        <div className={illustrated.close}>{closeButton}</div>
        <ExplanationTitle id={titleId} title={title} />
        {intro && <p id={introId}>{intro}</p>}
      </header>

      <div className={`${illustrated.body} ${styles.body}`} ref={bodyRef}>
        <h3 className={styles.guideTitle}>{t(`${COPY}.${flowKey}.heading`, { count: flow.steps.length })}</h3>
        <ol className={styles.timeline}>
          {flow.steps.map((step, index) => (
            <li className={styles.step} key={index}>
              <span className={styles.number} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <div className={styles.stepCard}>
                <div className={styles.stepCopy}>
                  <h4>{t(`${COPY}.${flowKey}.step_${index + 1}_title`, { defaultValue: step.title })}</h4>
                  <p>{t(`${COPY}.${flowKey}.step_${index + 1}_description`, { defaultValue: step.desc })}</p>
                  {isRequest && step.details?.length > 0 && (
                    <ul>{step.details.map(detail => <li key={detail}>{detail}</li>)}</ul>
                  )}
                  {isRequest && step.note && <p>{step.note}</p>}
                </div>
                <div className={styles.preview} aria-hidden="true">{previews[index]}</div>
              </div>
            </li>
          ))}
        </ol>
      </div>

      {tryDemo && (
        <footer className={`${illustrated.footer} ${styles.footer}`}>
          <button className={illustrated.tryDemo} type="button" onClick={onTryDemo}>
            {tryDemo} <ArrowRightIcon aria-hidden="true" />
          </button>
          <p><ShieldCheckIcon aria-hidden="true" /> {t("home_send_explanation.demo_notice")}</p>
        </footer>
      )}
    </div>
  );
}
