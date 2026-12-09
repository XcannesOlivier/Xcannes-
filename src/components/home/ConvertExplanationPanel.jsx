import {
  ArrowDownIcon, ArrowsRightLeftIcon, ArrowRightIcon, ArrowUpIcon, ChartBarIcon,
  ChevronRightIcon, PrinterIcon, ShieldCheckIcon,
} from "@heroicons/react/24/outline";
import { useTranslation } from "next-i18next";
import illustrated from "./SendExplanationPanel.module.css";
import styles from "./ConvertExplanationPanel.module.css";

const COPY = "home_convert_explanation";
const STATEMENT = "home_convert_statement";
const GLOBAL = "home_convert_global_statement";
const EXAMPLE_RATE = 0.9167;
const EXAMPLE_AMOUNT = 100;
const EXAMPLE_FEE_USD = 1;
const EXAMPLE_MOVEMENTS = [
  { key: "sent", value: -10, Icon: ArrowUpIcon },
  { key: "exchange", value: 0.20, Icon: ArrowsRightLeftIcon },
  { key: "received", value: 6, Icon: ArrowDownIcon },
];
const EXAMPLE_BALANCES = [
  { currency: "USD", flag: "🇺🇸", value: 250 },
  { currency: "EUR", flag: "🇪🇺", value: 74.07 },
  { currency: "GBP", flag: "🇬🇧", value: 39.68 },
];

function formatCurrency(locale, currency, value, signDisplay = "auto") {
  return new Intl.NumberFormat(locale, {
    style: "currency", currency, currencyDisplay: "narrowSymbol", signDisplay,
  }).format(value);
}

function GlobalStatementExample({ t, locale }) {
  return (
    <figure className={styles.statement}>
      <figcaption>{t(`${GLOBAL}.balances`)}</figcaption>
      <div className={styles.balance}>
        <p>{t(`${GLOBAL}.total_balance`)}</p>
        <bdi>{formatCurrency(locale, "USD", 1000)}</bdi>
      </div>
      <ul className={styles.movements}>
        {EXAMPLE_BALANCES.map(({ currency, flag, value }) => (
          <li key={currency} data-balance={currency}>
            <span aria-hidden="true">{flag}</span>
            <span>{currency}</span>
            <bdi>{formatCurrency(locale, currency, value)}</bdi>
            <ChevronRightIcon className={styles.movementChevron} aria-hidden="true" />
          </li>
        ))}
      </ul>
      <div className={styles.exportPreview}>
        <PrinterIcon aria-hidden="true" />
        <div><strong>{t(`${GLOBAL}.print_pdf`)}</strong><p>{t(`${GLOBAL}.export_description`)}</p></div>
      </div>
    </figure>
  );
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
    </figure>
  );
}

function Choice({ active, accent, title, description, count, tag, Icon, onClick }) {
  return (
    <button type="button" className={`${illustrated.choice} ${styles.choice}`} data-style={accent}
      aria-pressed={active} onClick={onClick}>
      <span className={`${illustrated.choiceIcon} ${styles.choiceIcon}`} aria-hidden="true"><Icon /></span>
      <span className={illustrated.choiceText}>
        <strong>{title}</strong>
        <span>{description}</span>
        <span className={illustrated.choiceTags}><span>{count}</span><span>{tag}</span></span>
      </span>
    </button>
  );
}

export default function ConvertExplanationPanel({
  className, title, titleId, intro, introId, flows, flowKey, bodyRef, closeButton,
  onChoose, onFollow, tryDemo, onTryDemo,
}) {
  const { t, i18n } = useTranslation("common");
  const locale = i18n.language;
  const languages = [locale, locale.split("-")[0]];
  const conversion = flowKey === "convert";
  const currency = flowKey === "currency";
  const global = flowKey === "global";
  const flow = flows.find(({ key }) => key === flowKey);
  const activityFlows = flows.slice(1);
  const titleParts = title.match(/^(.+?[.!?。！？])\s*(.+)$/u);
  const subtitle = conversion
    ? t(`${COPY}.intro`, { lngs: languages, defaultValue: intro })
    : t(`${COPY}.activity.intro`);

  const stepCopy = conversion ? `${COPY}.convert` : currency ? STATEMENT : GLOBAL;
  const stepLanguages = global ? undefined : languages;
  const guide = (
    <section className={styles.guide} aria-labelledby={`${titleId}-steps`}>
      <h3 id={`${titleId}-steps`}>
        {t(`${stepCopy}.heading`, { count: flow.steps.length })}
      </h3>
      <ol className={styles.steps}>
        {flow.steps.map((step, index) => (
          <li key={index}>
            <span className={styles.number} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
            <div>
              <h4>{t(`${stepCopy}.step_${index + 1}_title`, { lngs: stepLanguages, defaultValue: step.title })}</h4>
              <p>{t(`${stepCopy}.step_${index + 1}_description`, { lngs: stepLanguages, defaultValue: step.desc })}</p>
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
        <h2 id={titleId}>
          {conversion ? (
            titleParts ? <>{titleParts[1]}{" "}<strong>{titleParts[2]}</strong></> : title
          ) : (
            <>{t(`${COPY}.activity.title`)}{" "}<strong>{t(`${COPY}.activity.title_accent`)}</strong></>
          )}
        </h2>
        {subtitle && <p id={introId}>{subtitle}</p>}
      </header>

      <div className={illustrated.body} ref={bodyRef}>
        <div className={illustrated.choices}>
          <Choice active={conversion} accent="green" Icon={ArrowsRightLeftIcon}
            title={t(`${COPY}.convert.label`)} description={t(`${COPY}.convert.description`)}
            count={t("home_send_explanation.count", { count: flows[0].steps.length })}
            tag={t(`${COPY}.convert.tag`)} onClick={() => onChoose("convert")} />
          <Choice active={!conversion} accent="neutral" Icon={ChartBarIcon}
            title={t(`${COPY}.activity.label`)} description={t(`${COPY}.activity.description`)}
            count={t(`${COPY}.activity.count`, { count: activityFlows.length })}
            tag={t(`${COPY}.activity.tag`)} onClick={onFollow} />
        </div>

        <div className={styles.content}>
          <div className={styles.modes} hidden={conversion}>
            {activityFlows.map(({ key, tabLabel }) => (
              <button type="button" key={key} aria-pressed={key === flowKey} onClick={() => onChoose(key)}>
                {tabLabel}
              </button>
            ))}
          </div>
          <div className={styles.layout}>
            {conversion ? <ConversionExample t={t} locale={locale} />
              : global ? <GlobalStatementExample t={t} locale={locale} /> : <StatementExample t={t} locale={locale} />}
            {guide}
          </div>
        </div>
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
