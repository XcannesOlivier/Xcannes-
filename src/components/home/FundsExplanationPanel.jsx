import {
  ArrowDownIcon, ArrowRightIcon, ArrowsRightLeftIcon, BuildingLibraryIcon, CreditCardIcon,
  ShieldCheckIcon, UserIcon,
} from "@heroicons/react/24/outline";
import Image from "next/image";
import { useTranslation } from "next-i18next";
import illustrated from "./SendExplanationPanel.module.css";
import styles from "./FundsExplanationPanel.module.css";

const COPY = "home_funds_explanation";

function PaymentMethods({ t }) {
  return (
    <div className={styles.methods}>
      <p>{t(`${COPY}.method`)}</p>
      <ul>
        <li><span><CreditCardIcon className={styles.cardIcon} aria-hidden="true" /></span>{t(`${COPY}.card`)}</li>
        <li><span className={styles.paymentBrand}>Apple Pay</span></li>
        <li><span className={styles.paymentBrand}>Google Pay</span></li>
        <li><span><BuildingLibraryIcon /></span>{t(`${COPY}.transfer`)}</li>
      </ul>
    </div>
  );
}

function AccountExample({ amount }) {
  return (
    <div className={styles.account}>
      <Image src="/symbols/logoxcannestransaparent.png" alt="XCANNES" width={108} height={36} unoptimized />
      <div className={styles.accountBody}>
        <span><UserIcon /> Alex Morgan</span>
        <div><span><span>🇺🇸</span> USD</span><bdi>{amount}</bdi></div>
      </div>
    </div>
  );
}

function BankExample({ t }) {
  return (
    <div className={styles.bank}>
      <p><BuildingLibraryIcon />{t(`${COPY}.bank`)}</p>
      <ul>
        <li><span><ArrowsRightLeftIcon /></span>{t(`${COPY}.transfer`)}</li>
        <li><span><CreditCardIcon className={styles.cardIcon} aria-hidden="true" /></span>{t(`${COPY}.card`)}</li>
        <li><span className={styles.paypal}>PayPal</span></li>
      </ul>
      <small>{t(`${COPY}.sell.options`)}</small>
    </div>
  );
}

function FundsExample({ buying, t, locale }) {
  const amount = new Intl.NumberFormat(locale, {
    style: "currency", currency: "USD", currencyDisplay: "narrowSymbol", signDisplay: buying ? "always" : "auto",
  }).format(100);
  return (
    <figure className={styles.example} aria-hidden="true">
      {buying ? <PaymentMethods t={t} /> : <AccountExample amount={amount} />}
      <ArrowDownIcon className={styles.arrow} />
      <div className={styles.provider}>
        <Image src="/assets/payment-logos/moonpay.png" alt="MoonPay" width={124} height={32} unoptimized />
        <p>{t(buying ? `${COPY}.provider` : `${COPY}.sell.provider`)}</p>
      </div>
      <ArrowDownIcon className={styles.arrow} />
      {buying ? <AccountExample amount={amount} /> : <BankExample t={t} />}
    </figure>
  );
}

export default function FundsExplanationPanel({
  className, titleId, introId, flows, flowKey, bodyRef, closeButton, onChoose, tryDemo, onTryDemo,
}) {
  const { t, i18n } = useTranslation("common");
  const buying = flowKey === "buy";
  const flow = flows.find(({ key }) => key === flowKey);
  const copy = `${COPY}.${flowKey}`;

  return (
    <div className={`${className} ${illustrated.panel} ${styles.panel}`} data-funds-flow={flowKey}>
      <header className={`${illustrated.header} ${styles.header}`}>
        <div className={illustrated.close}>{closeButton}</div>
        <h2 id={titleId}>
          {t(`${COPY}.title`)}{" "}<strong>{t(`${copy}.headline`)}</strong>
        </h2>
        <p id={introId}>{t(`${copy}.intro`)}</p>
      </header>
      <div className={illustrated.body} ref={bodyRef}>
        <div className={styles.tabs}>
          <button type="button" aria-pressed={buying} onClick={() => onChoose("buy")}>
            <CreditCardIcon aria-hidden="true" /> {t(`${COPY}.buy.label`)}
          </button>
          <button type="button" aria-pressed={!buying} onClick={() => onChoose("sell")}>
            <BuildingLibraryIcon aria-hidden="true" /> {t(`${COPY}.sell.label`)}
          </button>
        </div>
        <div className={styles.layout}>
          <FundsExample buying={buying} t={t} locale={i18n.language} />
          <section className={styles.guide} aria-labelledby={`${titleId}-steps`}>
            <h3 id={`${titleId}-steps`}>{t(`${copy}.heading`, { count: flow.steps.length })}</h3>
            <ol className={styles.steps}>
              {flow.steps.map((step, index) => (
                <li key={index}>
                  <span className={styles.number} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <h4>{t(`${copy}.step_${index + 1}_title`, { defaultValue: step.title })}</h4>
                    <p>{t(`${copy}.step_${index + 1}_description`, { defaultValue: step.desc })}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
      {tryDemo && (
        <footer className={`${illustrated.footer} ${styles.footer}`}>
          <button className={illustrated.tryDemo} type="button" onClick={onTryDemo}>
            {tryDemo} <ArrowRightIcon aria-hidden="true" />
          </button>
          <p><ShieldCheckIcon aria-hidden="true" /> <span>{t(`${copy}.notice`)}</span></p>
        </footer>
      )}
    </div>
  );
}
