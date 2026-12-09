import {
  ArrowDownIcon, ArrowRightIcon, ChatBubbleOvalLeftIcon, ChevronRightIcon,
  CurrencyDollarIcon, EnvelopeIcon, ShareIcon, ShieldCheckIcon,
} from "@heroicons/react/24/outline";
import { QRCodeSVG } from "qrcode.react";
import { useTranslation } from "next-i18next";
import illustrated from "./SendExplanationPanel.module.css";
import choiceStyles from "../demo-wallet/modals/DemoReceiveChoice.module.css";
import { RequestIcon, ShareAddressIcon } from "./ReceiveExplanationChoiceIcons";
import styles from "./ReceiveExplanationPanel.module.css";

const COPY = "home_receive_explanation";
const CHOICES = { receive: ShareAddressIcon, request: RequestIcon };

function SharePreview() {
  return (
    <div className={styles.sharePreview}>
      <span><ChatBubbleOvalLeftIcon /></span>
      <span><EnvelopeIcon /></span>
      <span><ShareIcon /></span>
    </div>
  );
}

function AddressPreview({ account }) {
  return (
    <div className={styles.addressPreview}>
      <div className={styles.qr}>
        <QRCodeSVG value="XCANNES DEMO" size={49} bgColor="#d8eee3" fgColor="#07231b" marginSize={1} />
      </div>
      {account && <span className={styles.account}><i />Alex Morgan</span>}
    </div>
  );
}

export default function ReceiveExplanationPanel({
  className, title, titleId, intro, introId, flows, flowKey, bodyRef,
  closeButton, onChoose, tryDemo, onTryDemo,
}) {
  const { t, i18n } = useTranslation("common");
  const flow = flows.find(({ key }) => key === flowKey);
  const isRequest = flowKey === "request";
  const titleParts = title.match(/^(.+?[.!?。！？,،])\s*(.+)$/u);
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
    : [<AddressPreview key="address" account />, <SharePreview key="share" />, paymentPreview];

  return (
    <div className={`${className} ${illustrated.panel} ${styles.panel}`} data-receive-flow={flowKey}>
      <header className={`${illustrated.header} ${styles.heading}`}>
        <div className={illustrated.close}>{closeButton}</div>
        <h2 id={titleId}>
          {titleParts ? <>{titleParts[1]}{" "}<strong>{titleParts[2]}</strong></> : title}
        </h2>
        {intro && <p id={introId}>{intro}</p>}
      </header>

      <div className={`${illustrated.body} ${styles.body}`} ref={bodyRef}>
        <div className={illustrated.choices}>
          {flows.map(({ key, steps }) => {
            const Icon = CHOICES[key];
            const theme = key === "request" ? choiceStyles.request : choiceStyles.share;
            return (
              <button key={key} type="button" className={`${illustrated.choice} ${styles.choice} ${choiceStyles.card} ${theme}`}
                data-flow={key} aria-pressed={key === flowKey} onClick={() => onChoose(key)}>
                {key === flowKey && (
                  <span className={choiceStyles.glassClip} aria-hidden="true"><span className={choiceStyles.glass} /></span>
                )}
                <span className={`${illustrated.choiceIcon} ${styles.choiceIcon} ${choiceStyles.icon}`} aria-hidden="true"><Icon /></span>
                <span className={illustrated.choiceText}>
                  <strong className={styles.choiceLabel}>{t(`${COPY}.${key}.label`)}<ChevronRightIcon className={choiceStyles.chevron} aria-hidden="true" /></strong>
                  <span className={styles.choiceDescription}>{t(`${COPY}.${key}.description`)}</span>
                  <span className={illustrated.choiceTags}>
                    <span>{t("home_send_explanation.count", { count: steps.length })}</span>
                    <span>{t(`${COPY}.${key}.tag`)}</span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>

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
