import {
  ArrowDownIcon, ArrowDownTrayIcon, ArrowRightIcon, ArrowsRightLeftIcon,
  CircleStackIcon, Cog6ToothIcon, CheckCircleIcon, ChevronDownIcon,
  InformationCircleIcon, PlusIcon,
} from "@heroicons/react/24/outline";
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

export default function ManageExplanationPanel({
  className, title, titleId, intro, introId, flowKey, flows, bodyRef, closeButton,
  onChoose, tryDemo, onTryDemo,
}) {
  const { t, i18n } = useTranslation("common");
  const managing = flowKey === "lines";
  const flow = flows.find(({ key }) => key === flowKey);

  return (
    <div className={`${className} ${illustrated.panel} ${styles.panel}`} data-manage-flow={flowKey}>
      <header className={`${illustrated.header} ${styles.header}`}>
        <div className={illustrated.close}>{closeButton}</div>
        <h2 id={titleId}>{title}</h2>
        <p id={introId}>{t(`${COPY}.intro`, { defaultValue: intro })}</p>
      </header>
      <div className={illustrated.body} ref={bodyRef}>
        <div className={styles.tabs}>
          <button type="button" aria-pressed={managing} onClick={() => onChoose("lines")}>
            <CircleStackIcon aria-hidden="true" /> {t(`${COPY}.label`)}
          </button>
          <button type="button" aria-pressed={!managing} onClick={() => onChoose("config")}>
            <Cog6ToothIcon aria-hidden="true" /> {flows[1].tabLabel}
          </button>
        </div>
        <div className={managing ? styles.layout : undefined}>
          {managing && <CurrencyExample t={t} locale={i18n.language} />}
          <section className={styles.guide} aria-labelledby={`${titleId}-steps`}>
            <h3 id={`${titleId}-steps`}>
              {managing ? t(`${COPY}.heading`, { count: flow.steps.length }) : flow.title}
            </h3>
            {!managing && flow.intro && <p>{flow.intro}</p>}
            <ol className={styles.steps}>
              {flow.steps.map((step, index) => (
                <li key={index}>
                  <span className={styles.number} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    {managing && <h4>{t(`${COPY}.step_${index + 1}_title`)}</h4>}
                    <p>{managing ? t(`${COPY}.step_${index + 1}_description`) : step.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>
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
        </footer>
      )}
    </div>
  );
}
