import {
  ArrowDownIcon, ArrowDownTrayIcon, ArrowsRightLeftIcon, ArrowRightIcon, ArrowUpIcon,
  ChevronRightIcon, ShieldCheckIcon, WalletIcon,
} from "@heroicons/react/24/outline";
import StatementFeatureGuide from "./StatementFeatureGuide";
import GlobalStatementIllustration from "./GlobalStatementIllustration";
import ExplanationTitle from "./ExplanationTitle";
import { useTranslation } from "next-i18next";
import illustrated from "./SendExplanationPanel.module.css";
import styles from "./ConvertExplanationPanel.module.css";

const COPY = "home_convert_explanation";
const STATEMENT = "home_convert_statement";
const EXAMPLE_RATE = 0.9167;
const EXAMPLE_AMOUNT = 100;
const EXAMPLE_FEE_USD = 1;
const EXAMPLE_MOVEMENTS = [
  { key: "sent", value: -10, Icon: ArrowUpIcon },
  { key: "exchange", value: 0.20, Icon: ArrowsRightLeftIcon },
  { key: "received", value: 6, Icon: ArrowDownIcon },
];

function ListFilterIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <path d="M3 6h18M6 12h12m-9 6h6" />
    </svg>
  );
}

function formatCurrency(locale, currency, value, signDisplay = "auto") {
  return new Intl.NumberFormat(locale, {
    style: "currency", currency, currencyDisplay: "narrowSymbol", signDisplay,
  }).format(value);
}

function ExampleAmount({ currency, flag, value, label, locale }) {
  return (
    <div>
      <p className={styles.amountLabel}>{label}</p>
      <div className={styles.amountRow}>
        <span className={styles.currency}>
          <span aria-hidden="true">{flag}</span>
          {currency}
        </span>
        {value !== undefined && <bdi>{formatCurrency(locale, currency, value)}</bdi>}
      </div>
    </div>
  );
}

function ConversionExample({ t, locale }) {
  const rate = new Intl.NumberFormat(locale, { maximumFractionDigits: 4 }).format(EXAMPLE_RATE);
  return (
    <figure className={styles.example}>
      <figcaption>{t(`${COPY}.example`)}</figcaption>
      <ExampleAmount currency="USD" flag="🇺🇸" value={EXAMPLE_AMOUNT} label={t(`${COPY}.from`)} locale={locale} />
      <div className={styles.rate}>
        <span aria-hidden="true"><ArrowsRightLeftIcon /></span>
        <p><bdi>1 USD = {rate} EUR</bdi></p>
      </div>
      <ExampleAmount currency="EUR" flag="🇪🇺" label={t(`${COPY}.to`)} locale={locale} />
      <dl className={styles.quote}>
        <div><dt>{t(`${COPY}.fees`)}</dt><dd><bdi>{formatCurrency(locale, "USD", EXAMPLE_FEE_USD)}</bdi></dd></div>
        <div className={styles.total}><dt>{t(`${COPY}.total_received`)}</dt><dd><bdi>{formatCurrency(locale, "EUR", EXAMPLE_AMOUNT * EXAMPLE_RATE)}</bdi></dd></div>
      </dl>
    </figure>
  );
}

function StatementExample({ t, locale }) {
  const today = new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(0, "day");
  return (
    <figure className={styles.statement}>
      <figcaption><span aria-hidden="true">🇺🇸</span> {t(`${STATEMENT}.currency`)}</figcaption>
      <div className={styles.balance}>
        <p>{t(`${STATEMENT}.balance`)}</p>
        <bdi>{formatCurrency(locale, "USD", 250)}</bdi>
      </div>
      <ul className={styles.filters}>
        {["all", "incoming", "outgoing", "conversions"].map(filter => <li key={filter}>{t(`${STATEMENT}.${filter}`)}</li>)}
      </ul>
      <p className={styles.movementDate}>{today}</p>
      <ul className={styles.movements}>
        {EXAMPLE_MOVEMENTS.map(({ key, value, Icon }) => (
          <li key={key} data-movement={key}>
            <Icon className={styles.movementIcon} aria-hidden="true" />
            <span>{key === "exchange" ? <bdi>GBP → USD</bdi> : t(`${STATEMENT}.${key}`)}</span>
            <bdi>{formatCurrency(locale, "USD", value, "always")}</bdi>
            <ChevronRightIcon className={styles.movementChevron} aria-hidden="true" />
          </li>
        ))}
      </ul>
      <div className={styles.exportPreview}>
        <ArrowDownTrayIcon aria-hidden="true" />
        <strong>{t("home_convert_global_statement.download")}</strong>
      </div>
    </figure>
  );
}

export default function ConvertExplanationPanel({
  className, title, titleId, intro, introId, flow, bodyRef, closeButton,
  tryDemo, onTryDemo,
}) {
  const flowKey = flow.key;
  const { t, i18n } = useTranslation("common");
  const locale = i18n.language;
  const languages = [locale, locale.split("-")[0]];
  const conversion = flowKey === "convert";
  const global = flowKey === "global";
  const guide = conversion && (
    <section className={styles.guide} aria-labelledby={`${titleId}-steps`}>
      <h3 id={`${titleId}-steps`}>
        {t("home_convert_explanation.convert.heading", { count: flow.steps.length })}
      </h3>
      <ol className={styles.steps}>
        {flow.steps.map((step, index) => (
          <li key={index}>
            <span className={styles.number} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
            <div>
              <h4>{t(`${COPY}.convert.step_${index + 1}_title`, { lngs: languages, defaultValue: step.title })}</h4>
              <p>{t(`${COPY}.convert.step_${index + 1}_description`, { lngs: languages, defaultValue: step.desc })}</p>
              {step.note && <p>{step.note}</p>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );

  return (
    <div className={`${className} ${illustrated.panel} ${styles.panel}`} data-convert-flow={flowKey}>
      <header className={`${illustrated.header} ${styles.header}`}>
        <div className={illustrated.close}>{closeButton}</div>
        <ExplanationTitle id={titleId} title={title} />
        {intro && <p id={introId}>{global ? t("home_convert_global_statement.activity_intro") : intro}</p>}
      </header>

      <div className={illustrated.body} ref={bodyRef}>
        {global ? <GlobalStatementIllustration t={t} locale={locale} titleId={titleId} /> : (
          <div className={styles.layout}>
            {conversion ? <ConversionExample t={t} locale={locale} /> : <StatementExample t={t} locale={locale} />}
            {conversion ? guide : (
              <StatementFeatureGuide
                className={`${styles.guide} ${styles.currencyGuide}`}
                headingId={`${titleId}-overview`}
                heading={t("home_convert_statement.features_heading")}
                features={[
                  { Icon: WalletIcon, title: t("home_convert_statement.tracking_title"), description: t("home_convert_statement.tracking_description") },
                  { Icon: ListFilterIcon, title: t("home_convert_statement.history_title"), description: t("home_convert_statement.history_description") },
                  { Icon: ArrowDownTrayIcon, title: t("home_convert_statement.sharing_title"), description: t("home_convert_statement.sharing_description") },
                ]}
              />
            )}
          </div>
        )}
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
