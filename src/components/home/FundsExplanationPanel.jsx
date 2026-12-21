import { getDemoAccountLabels } from "@/components/demo-wallet/locales/demoAccountLabels";
import {
  ArrowDownIcon, ArrowRightIcon, ArrowsRightLeftIcon, BuildingLibraryIcon, CreditCardIcon,
  ShieldCheckIcon, UserIcon,
} from "@heroicons/react/24/outline";
import Image from "next/image";
import { useId } from "react";
import ExplanationTitle from "./ExplanationTitle";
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

function AccountExample({ amount, accountName }) {
  return (
    <div className={styles.account}>
      <Image src="/symbols/logoxcannestransaparent.png" alt="XCANNES" width={108} height={36} unoptimized />
      <div className={styles.accountBody}>
        <span><UserIcon /> {accountName}</span>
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
  const logoFilterId = useId();
  const amount = new Intl.NumberFormat(locale, {
    style: "currency", currency: "USD", currencyDisplay: "narrowSymbol", signDisplay: buying ? "always" : "auto",
  }).format(100);
  return (
    <figure className={styles.example} aria-hidden="true">
      {buying ? <PaymentMethods t={t} /> : <AccountExample amount={amount} accountName={getDemoAccountLabels(locale).A} />}
      <ArrowDownIcon className={styles.arrow} />
      <div className={styles.provider}>
        <svg className={styles.providerLogo} viewBox="0 0 1325 338" width="124" height="32" role="img" aria-label="MoonPay">
          <defs>
            <filter id={logoFilterId} colorInterpolationFilters="sRGB">
              {/* The dark logo becomes white and the light background becomes transparent. */}
              <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -0.5315 -1.788 -0.1805 0 1.75" />
              <feComposite in2="SourceGraphic" operator="in" />
            </filter>
          </defs>
          <image
            href="/assets/payment-logos/moonpay.png"
            width="1325"
            height="338"
            filter={`url(#${logoFilterId})`}
          />
        </svg>
        <p>{t(buying ? `${COPY}.provider` : `${COPY}.sell.provider`)}</p>
      </div>
      <ArrowDownIcon className={styles.arrow} />
      {buying ? <AccountExample amount={amount} accountName={getDemoAccountLabels(locale).A} /> : <BankExample t={t} />}
    </figure>
  );
}

export default function FundsExplanationPanel({
  className, title, titleId, intro, introId, flow, bodyRef, closeButton, tryDemo, onTryDemo,
}) {
  const flowKey = flow.key;
  const { t, i18n } = useTranslation("common");
  const buying = flowKey === "buy";
  const copy = `${COPY}.${flowKey}`;

  return (
    <div className={`${className} ${illustrated.panel} ${styles.panel}`} data-funds-flow={flowKey}>
      <header className={`${illustrated.header} ${styles.header}`}>
        <div className={illustrated.close}>{closeButton}</div>
        <ExplanationTitle id={titleId} title={title} />
        <p id={introId}>{intro}</p>
      </header>
      <div className={illustrated.body} ref={bodyRef}>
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
        <p className={styles.providerNotice}>{t(`${copy}.notice`)}</p>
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
