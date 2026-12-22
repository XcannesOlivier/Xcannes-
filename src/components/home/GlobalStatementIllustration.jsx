import {
  ArrowDownIcon, ArrowDownTrayIcon, ArrowsRightLeftIcon, ArrowUpIcon, ChartBarIcon,
  ChevronRightIcon, EyeIcon, FunnelIcon, Square2StackIcon,
} from "@heroicons/react/24/outline";
import { getDemoAccountLabels } from "../demo-wallet/locales/demoAccountLabels";
import { getDemoRecipientName } from "../demo-wallet/locales/demoRecipientNames";
import { getDemoStatementPaymentLabel } from "../demo-wallet/locales/demoStatementPaymentLabels";
import StatementFeatureGuide from "./StatementFeatureGuide";
import styles from "./GlobalStatementIllustration.module.css";

const examples = [
  { kind: "conversion", Icon: ArrowsRightLeftIcon, date: "2026-12-20T18:08:00Z" },
  { kind: "outgoing", Icon: ArrowUpIcon, date: "2026-12-07T20:06:00Z", amount: -10 },
  { kind: "incoming", Icon: ArrowDownIcon, date: "2026-11-04T12:00:00Z", amount: 6 },
];

export default function GlobalStatementIllustration({ t, locale, titleId }) {
  const incoming = t("home_convert_global_statement.incoming");
  const outgoing = t("home_convert_global_statement.outgoing");
  const conversions = t("home_convert_global_statement.conversions");
  const summary = [
    { kind: "incoming", label: incoming, count: 3, Icon: ArrowUpIcon },
    { kind: "outgoing", label: outgoing, count: 5, Icon: ArrowDownIcon },
    { kind: "conversion", label: conversions, count: 4, Icon: ArrowsRightLeftIcon },
    { kind: "total", label: t("ui_total"), count: 12, Icon: Square2StackIcon },
  ];
  const features = [
    { Icon: ChartBarIcon, title: t("home_convert_global_statement.overview_title"), description: t("home_convert_global_statement.overview_description") },
    { Icon: FunnelIcon, title: t("home_convert_global_statement.details_title"), description: t("home_convert_global_statement.details_description") },
    { Icon: ArrowDownTrayIcon, title: t("home_convert_global_statement.sharing_title"), description: t("home_convert_global_statement.sharing_description") },
  ];
  const dateFormat = new Intl.DateTimeFormat(locale, { dateStyle: "short", timeStyle: "short", timeZone: "UTC" });
  const amountFormat = new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const signedUsd = new Intl.NumberFormat(locale, { style: "currency", currency: "USD", currencyDisplay: "narrowSymbol", signDisplay: "always" });
  const exampleConversion = `${amountFormat.format(100)} USD → ${amountFormat.format(91.67)} EUR`;

  return (
    <div className={styles.layout}>
      <figure className={styles.statement}>
        <figcaption>{t("home_convert_global_statement.recent_activity")}</figcaption>
        <div className={styles.accountRow}>
          <span className={styles.account}><i aria-hidden="true" /><bdi>{getDemoAccountLabels(locale).A}</bdi><EyeIcon aria-hidden="true" /></span>
          <span className={styles.download}><ArrowDownTrayIcon aria-hidden="true" />{t("home_convert_global_statement.download")}</span>
        </div>
        <dl className={styles.summary}>
          {summary.map(({ kind, label, count, Icon }) => (
            <div key={kind} data-tone={kind}>
              <span className={styles.badge}><Icon aria-hidden="true" /></span>
              <div><dt>{label}</dt><dd>{t("ui_transactions_count_short", { count })}</dd></div>
            </div>
          ))}
        </dl>
        <ul className={styles.filters}>
          {[t("home_convert_global_statement.all"), incoming, outgoing, conversions].map((label, index) => <li key={index}>{label}</li>)}
        </ul>
        <ul className={styles.movements}>
          {examples.map(({ kind, Icon, date, amount }) => (
            <li key={kind} data-tone={kind}>
              <span className={styles.badge}><Icon aria-hidden="true" /></span>
              <div className={styles.movementCopy}>
                <p>
                  {kind === "conversion" ? <>{t("statement_conversion_label")} <bdi>{exampleConversion}</bdi></>
                    : kind === "outgoing" ? getDemoStatementPaymentLabel(locale, false, getDemoRecipientName(locale))
                      : getDemoStatementPaymentLabel(locale, true, "Payroll")}
                </p>
                <time dateTime={date}>{dateFormat.format(new Date(date))}</time>
              </div>
              {amount === undefined ? <ChevronRightIcon className={styles.chevron} aria-hidden="true" /> : <bdi className={styles.amount}>{signedUsd.format(amount)}</bdi>}
            </li>
          ))}
        </ul>
      </figure>

      <StatementFeatureGuide
        className={styles.guide}
        headingId={`${titleId}-overview`}
        heading={t("home_convert_global_statement.overview_heading")}
        features={features}
      />
    </div>
  );
}
