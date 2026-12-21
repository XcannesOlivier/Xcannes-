import { getDemoAccountLabels } from "@/components/demo-wallet/locales/demoAccountLabels";
import {
  ArrowDownIcon, ArrowDownTrayIcon, ArrowRightIcon, ArrowsRightLeftIcon,
  CheckCircleIcon, ChevronDownIcon,
  InformationCircleIcon, PlusIcon, AdjustmentsHorizontalIcon, ChevronRightIcon,
  ChatBubbleBottomCenterTextIcon, ShareIcon, ShieldCheckIcon, UserIcon,
} from "@heroicons/react/24/outline";
import Image from "next/image";
import ExplanationTitle from "./ExplanationTitle";
import { useTranslation } from "next-i18next";
import illustrated from "./SendExplanationPanel.module.css";
import styles from "./ManageExplanationPanel.module.css";

const COPY = "home_manage_explanation";

function CurrencyExample({ t, locale }) {
  const amount = new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const currency = t(`${COPY}.aud`);

  return (
    <figure className={styles.example}>
      <figcaption>{t(`${COPY}.example`)}</figcaption>
      <div className={styles.picker}>
        <span aria-hidden="true">🇦🇺</span><span>AUD – {currency}</span><PlusIcon aria-hidden="true" />
      </div>
      <div className={styles.split} aria-hidden="true" />
      <div className={styles.branches}>
        <div className={styles.branch}>
          <ArrowsRightLeftIcon aria-hidden="true" />
          <div><strong>{t(`${COPY}.convert`)}</strong><small>{t(`${COPY}.convert_desc`)}</small></div>
          <div className={styles.amounts}>
            <p><span><span aria-hidden="true">🇺🇸</span> USD</span><bdi>{amount.format(10)}</bdi></p>
            <ChevronDownIcon aria-hidden="true" />
            <p><span><span aria-hidden="true">🇦🇺</span> AUD</span><bdi>{amount.format(15.23)}</bdi></p>
          </div>
        </div>
        <div className={styles.branch}>
          <ArrowDownTrayIcon aria-hidden="true" />
          <div><strong>{t(`${COPY}.receive`)}</strong><small>{t(`${COPY}.receive_desc`)}</small></div>
          <div className={styles.amounts}>
            <p><span aria-hidden="true">🇦🇺</span><bdi>+{amount.format(15)} AUD</bdi></p>
          </div>
        </div>
      </div>
      <div className={styles.merge} aria-hidden="true"><ArrowDownIcon /></div>
      <div className={styles.result}>
        <strong><CheckCircleIcon aria-hidden="true" /> {t(`${COPY}.added`)}</strong>
        <p><span aria-hidden="true">🇦🇺</span> AUD – {currency}</p>
        <small>{t(`${COPY}.available`)}</small>
      </div>
    </figure>
  );
}

const SETTINGS = "home_manage_settings";
const SUPPORT = [
  ["fees", InformationCircleIcon], ["faq", ChatBubbleBottomCenterTextIcon],
  ["security", ShieldCheckIcon], ["stablecoin", ShareIcon],
];

function XrplIcon() {
  return <Image src="/symbols/xrp.png" alt="" width={24} height={24} unoptimized />;
}

function SettingsCard({ title, icon: Icon, framed = true, children }) {
  return (
    <article className={styles.settingsCard}>
      <h4><span className={styles.settingsIcon} data-framed={framed}><Icon aria-hidden="true" /></span>{title}</h4>
      {children}
    </article>
  );
}

function SettingsExample({ t, titleId, accountName }) {
  return (
    <section className={styles.settings} aria-labelledby={titleId}>
      <h3 id={titleId}>{t(`${SETTINGS}.heading`)}</h3>
      <div className={styles.settingsGrid}>
        <SettingsCard title={t(`${SETTINGS}.accounts`)} icon={PlusIcon}>
          <p className={styles.settingsRow}><UserIcon aria-hidden="true" />{accountName}</p>
          <p className={styles.settingsRow}><PlusIcon aria-hidden="true" />{t(`${SETTINGS}.add_account`)}</p>
          <p>{t(`${SETTINGS}.accounts_help`)}</p>
        </SettingsCard>
        <SettingsCard title={t(`${SETTINGS}.preferences`)} icon={AdjustmentsHorizontalIcon} framed={false}>
          <p>{t(`${SETTINGS}.currency`)}</p>
          <p className={`${styles.settingsRow} ${styles.settingsCurrency}`}>
            <span aria-hidden="true">🇺🇸</span><strong>USD</strong><small>US Dollar</small><ChevronDownIcon aria-hidden="true" />
          </p>
          <p>{t(`${SETTINGS}.currency_help`)}</p>
        </SettingsCard>
        <SettingsCard title={t(`${SETTINGS}.network`)} icon={XrplIcon}>
          <span className={styles.networkBadge}>XRPL</span>
          <p>{t(`${SETTINGS}.network_help`)}</p>
        </SettingsCard>
        <SettingsCard title={t(`${SETTINGS}.support`)} icon={ShieldCheckIcon} framed={false}>
          <ul className={styles.settingsSupport}>
            {SUPPORT.map(([key, Icon]) => (
              <li key={key}><Icon aria-hidden="true" />{t(`${SETTINGS}.${key}`)}<ChevronRightIcon aria-hidden="true" /></li>
            ))}
          </ul>
          <p>{t(`${SETTINGS}.support_help`)}</p>
        </SettingsCard>
      </div>
    </section>
  );
}

export default function ManageExplanationPanel({
  className, title, titleId, intro, introId, flow, bodyRef, closeButton,
  tryDemo, onTryDemo,
}) {
  const flowKey = flow.key;
  const { t, i18n } = useTranslation("common");
  const managing = flowKey === "lines";

  return (
    <div className={`${className} ${illustrated.panel} ${styles.panel}`} data-manage-flow={flowKey}>
      <header className={`${illustrated.header} ${styles.header}`}>
        <div className={illustrated.close}>{closeButton}</div>
        <ExplanationTitle id={titleId} title={title} />
        <p id={introId}>{intro}</p>
      </header>
      <div className={illustrated.body} ref={bodyRef}>
        {managing ? <div className={styles.layout}>
          <CurrencyExample t={t} locale={i18n.language} />
          <section className={styles.guide} aria-labelledby={`${titleId}-steps`}>
            <h3 id={`${titleId}-steps`}>
              {t(`${COPY}.heading`, { count: flow.steps.length })}
            </h3>
            <ol className={styles.steps}>
              {flow.steps.map((step, index) => (
                <li key={index}>
                  <span className={styles.number} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <h4>{t(`${COPY}.step_${index + 1}_title`)}</h4>
                    <p>{t(`${COPY}.step_${index + 1}_description`)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div> : <SettingsExample accountName={getDemoAccountLabels(i18n.language).A} t={t} titleId={`${titleId}-settings`} />}
        {managing && (
          <>
            <ul className={styles.benefits}>
              <li><CheckCircleIcon aria-hidden="true" /><strong>{t(`${COPY}.minimum`)}</strong></li>
              <li><CheckCircleIcon aria-hidden="true" /><strong>{t(`${COPY}.automatic`)}</strong></li>
              <li><CheckCircleIcon aria-hidden="true" /><div><strong>{t(`${COPY}.fees`)}</strong><small>{t(`${COPY}.fee_note`)}</small></div></li>
            </ul>
            <p className={styles.control}>
              <InformationCircleIcon aria-hidden="true" />
              <span><strong>{t(`${COPY}.control`)}</strong> {t(`${COPY}.control_desc`)}</span>
            </p>
          </>
        )}
      </div>
      {tryDemo && (
        <footer className={`${illustrated.footer} ${styles.footer}`}>
          <button className={illustrated.tryDemo} type="button" onClick={onTryDemo}>
            {tryDemo} <ArrowRightIcon aria-hidden="true" />
          </button>
          <p>{t("home_send_explanation.demo_notice")}</p>
        </footer>
      )}
    </div>
  );
}
