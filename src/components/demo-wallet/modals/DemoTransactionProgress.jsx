import { useEffect, useId, useRef, useState } from 'react';
import Image from 'next/image';
import { useTranslation } from 'next-i18next';
import { useDemoDismissLayer } from '../components/DemoDismissControls';
import DemoHomeIndicator from '../components/DemoHomeIndicator';
import { getDisplayCurrencyCode } from '../demoWalletDashboardConfig';
import { formatMoney } from '../utils/demoWalletHelpers';
import { useDemoCurrencyDescription } from '../utils/demoCurrencyDescriptions';
import styles from './DemoTransactionProgress.module.css';

const stepIntervalMs = 750;
const stepCount = 4;
const confirmationPauseMs = 420;

const icons = {
  amount: 'M5 19 19 5M9 5h10v10',
  recipient: 'M20 21a8 8 0 0 0-16 0M16 8a4 4 0 1 0-8 0 4 4 0 1 0 8 0',
  date: 'M20 12a8 8 0 1 0-16 0 8 8 0 1 0 16 0M12 8v4l2.5 2',
  id: 'M20 12a8 8 0 1 0-16 0 8 8 0 1 0 16 0M9 12l2 2 4-4',
  fee: 'M5 12h14M12 5v14',
};

function ReceiptRow({ icon, label, children }) {
  return (
    <div className="flex items-start gap-3 border-b border-white/[0.08] py-3 first:pt-0 last:border-0 last:pb-0">
      <span className={`mt-0.5 grid size-9 shrink-0 place-items-center rounded-full border ${icon === 'date' ? 'border-white/20 bg-[#0f1317] text-white/80' : 'border-xcannes-green/45 bg-[#061a12] text-xcannes-green'}`}>
        <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d={icons[icon]} />
        </svg>
      </span>
      <div className="min-w-0 flex-1">
        <dt className="text-xs text-white/55">{label}</dt>
        {children}
      </div>
    </div>
  );
}

function ConversionDetails({ event, locale, t }) {
  const from = getDisplayCurrencyCode(event.fromCurrency);
  const to = getDisplayCurrencyCode(event.toCurrency);
  const source = formatMoney(locale, event.fromAmount, from);
  const destination = formatMoney(locale, event.toAmount, to);
  const rate = (event.toAmount / event.fromAmount).toLocaleString(locale, { maximumFractionDigits: 4 });
  const getCurrencyDescription = useDemoCurrencyDescription();

  return (
    <>
      <div className="border-b border-white/[0.08] pb-3 text-center">
        <dt className="text-sm text-white/55">{t('ui_tx_conversion_completed_amounts', 'Vous avez converti')}</dt>
        <dd className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <div className="min-w-0">
            <p className="break-words text-[24px] font-semibold leading-none text-white">{source}</p>
            <p className="mt-1 text-xs text-white/50">{getCurrencyDescription(from) || from}</p>
          </div>
          <span aria-hidden="true" className="grid size-10 place-items-center rounded-full border border-xcannes-green/45 bg-[#061a12] text-xl text-xcannes-green">→</span>
          <div className="min-w-0">
            <p className="break-words text-[24px] font-semibold leading-none text-white">{destination}</p>
            <p className="mt-1 text-xs text-white/50">{getCurrencyDescription(to) || to}</p>
          </div>
        </dd>
      </div>
      <ReceiptRow icon="id" label={t('ui_exchange_rate_label', 'Taux de change')}>
        <dd className="mt-0.5 text-[15px] text-white/85">{`1 ${from} ≈ ${rate} ${to}`}</dd>
      </ReceiptRow>
      <ReceiptRow icon="fee" label={t('statement_conversion_fee_label', 'Frais')}>
        <dd className="mt-0.5 text-[15px] text-white/85">{formatMoney(locale, event.feeUsd, 'USD')}</dd>
      </ReceiptRow>
    </>
  );
}

function ProgressTimeline({ completedSteps, t }) {
  const steps = [
    t('demo_transaction_step_prepare', 'Préparation'),
    t('demo_transaction_step_verify', 'Vérification'),
    t('demo_transaction_step_record', 'Enregistrement'),
    t('demo_transaction_step_confirm', 'Confirmation'),
  ];

  return (
    <ol className="relative mt-9 w-full space-y-4 rounded-2xl border border-white/5 bg-[#070b10]/80 px-5 py-5 backdrop-blur-sm">
      {steps.map((label, index) => {
        const complete = index < completedSteps;
        const current = index === completedSteps;
        return (
          <li key={label} data-complete={complete} aria-current={current ? 'step' : undefined} className="relative flex min-h-7 items-center gap-4 text-sm font-semibold text-white/85">
            {index < steps.length - 1 && <span aria-hidden="true" className="absolute start-[13px] top-7 h-4 w-px bg-white/15" />}
            <span aria-hidden="true" className={`grid size-7 shrink-0 place-items-center rounded-full border ${complete ? 'border-xcannes-green bg-xcannes-green text-white' : current ? 'border-2 border-xcannes-green bg-[#03130a] shadow-[0_0_12px_rgba(18,198,104,0.55)]' : 'border-white/35'}`}>
              {complete && <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 4 4L19 6" /></svg>}
            </span>
            {label}
            {complete && <span className="sr-only">{t('demo_transaction_step_complete', 'Terminée')}</span>}
          </li>
        );
      })}
    </ol>
  );
}

export default function DemoTransactionProgress({ receipt, onClose, kind = 'send' }) {
  const { t, i18n } = useTranslation('common');
  const locale = i18n.language || 'en';
  const panel = useRef(null);
  const closeRef = useRef(onClose);
  const titleId = useId();
  const conversion = kind === 'conversion';
  const autoCloseMs = conversion ? 1600 : 2000;
  const [elapsedSteps, setElapsedSteps] = useState(0);
  const [showReceipt, setShowReceipt] = useState(false);
  // The final check depends on the actual result of the local transaction.
  const completedSteps = Math.min(elapsedSteps, receipt ? stepCount : stepCount - 1);
  useDemoDismissLayer(true, () => { if (showReceipt) onClose(); }, panel, 10200);
  useEffect(() => { panel.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => { closeRef.current = onClose; }, [onClose]);
  useEffect(() => {
    if (elapsedSteps === stepCount) return;
    const timer = window.setTimeout(() => setElapsedSteps(elapsedSteps + 1), stepIntervalMs);
    return () => window.clearTimeout(timer);
  }, [elapsedSteps]);
  useEffect(() => {
    if (completedSteps !== stepCount) return;
    const timer = window.setTimeout(() => setShowReceipt(true), confirmationPauseMs);
    return () => window.clearTimeout(timer);
  }, [completedSteps]);
  useEffect(() => {
    if (!showReceipt) return;
    const timer = window.setTimeout(() => closeRef.current(), autoCloseMs);
    return () => window.clearTimeout(timer);
  }, [autoCloseMs, showReceipt]);

  const event = receipt?.event;
  const transactionId = event?.id;
  const pendingTitle = conversion ? t('ui_tx_conversion_in_progress', 'Conversion en cours') : t('ui_tx_sending_eta', 'Envoi en cours');
  const successTitle = conversion ? t('demo_convert_progress_success', 'Conversion réussie !') : t('ui_tx_sent_success', 'Paiement envoyé avec succès');
  const message = conversion
    ? showReceipt
      ? t('demo_convert_progress_done', 'Votre conversion fictive a été enregistrée dans le wallet démo.')
      : t('demo_convert_progress_pending', 'Votre conversion fictive est en cours de traitement.')
    : showReceipt
      ? t('demo_send_progress_done', 'Votre paiement fictif a été enregistré dans le wallet démo.')
      : t('demo_send_progress_pending', 'Votre paiement fictif est en cours de traitement.');

  return (
    <section ref={panel} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} className="pointer-events-auto absolute inset-0 z-[10200] overflow-hidden bg-black outline-none">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 left-1/2 h-72 w-[520px] -translate-x-1/2 rounded-full bg-xcannes-green/10 blur-3xl" />
        <div className="absolute -bottom-24 left-1/2 h-72 w-[520px] -translate-x-1/2 rounded-full bg-white/5 blur-3xl" />
      </div>
      <div className="relative h-full overflow-y-auto overscroll-contain px-6 pt-8 pb-9">
        <div className="mx-auto flex w-full max-w-[440px] flex-col items-center">
          <Image src="/symbols/logoxcannestransaparent.png" alt="XCANNES" width={164} height={55} className="h-auto w-[164px] max-w-[70%] opacity-95" draggable={false} />
          <div role="status" className="contents">
            {showReceipt && (
              <svg aria-hidden="true" className={`mt-6 size-[120px] text-xcannes-green drop-shadow-[0_0_22px_rgba(0,255,166,0.22)] ${styles.check}`} viewBox="0 0 120 120" fill="none">
                <circle cx="60" cy="60" r="50" stroke="currentColor" strokeOpacity="0.12" strokeWidth="8" />
                <path d="M20 64 50 88 100 34" stroke="currentColor" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" pathLength="1" className={styles.stroke} />
              </svg>
            )}
            <h2 id={titleId} className={`text-center font-bold leading-tight tracking-[-0.02em] ${showReceipt ? 'mt-2 max-w-[19ch] text-[24px] text-xcannes-green' : 'mt-6 text-[30px] text-white'}`}>
              {showReceipt ? successTitle : pendingTitle}
            </h2>
            <p className="mt-4 text-center text-sm leading-snug text-white/75">
              {message}
            </p>
          </div>

          {showReceipt ? (
            <>
              <dl className="mt-7 w-full rounded-2xl border border-white/10 bg-[#070b10]/85 px-5 py-4 backdrop-blur-sm">
                {conversion ? <ConversionDetails event={event} locale={locale} t={t} /> : (
                  <>
                    <ReceiptRow icon="amount" label={t('ui_amount_sent', 'Montant envoyé')}>
                      <dd className="mt-0.5 text-[28px] font-semibold leading-none text-white">{formatMoney(locale, event?.amount ?? receipt.amount, receipt.currency)}</dd>
                    </ReceiptRow>
                    <ReceiptRow icon="recipient" label={t('ui_beneficiary_label', 'Bénéficiaire')}>
                      <dd className="mt-0.5 break-words text-[22px] font-semibold leading-none text-xcannes-green">
                        {receipt.recipientLabel || t('ui_no_name_found', 'Aucun nom trouvé')}
                      </dd>
                      <dd className="mt-1 break-all font-mono text-xs text-white/50">{receipt.address}</dd>
                    </ReceiptRow>
                  </>
                )}
                {event?.ts && (
                  <ReceiptRow icon="date" label={t('ui_date_and_time', 'Date et heure')}>
                    <dd className="mt-0.5 text-[15px] text-white/85">{new Date(event.ts).toLocaleString(locale, { dateStyle: 'short', timeStyle: 'medium' })}</dd>
                  </ReceiptRow>
                )}
                {!conversion && transactionId && (
                  <ReceiptRow icon="id" label={t('ui_tx_id', 'ID de transaction')}>
                    <dd title={transactionId} className="mt-0.5 break-all font-mono text-[15px] text-white/85">{`${transactionId.slice(0, 8)}...${transactionId.slice(-8)}`}</dd>
                  </ReceiptRow>
                )}
              </dl>
              <button type="button" onClick={onClose} className="mt-8 h-12 w-full shrink-0 rounded-xl bg-xcannes-green font-semibold text-black transition-colors hover:bg-xcannes-green/90">
                {t('ui_close', 'Fermer')}
              </button>
            </>
          ) : (
            <>
              <ProgressTimeline completedSteps={completedSteps} t={t} />
              <div className="relative mt-8 grid size-[120px] place-items-center" aria-hidden="true">
                <svg className="absolute inset-0 size-full -rotate-90" viewBox="0 0 120 120" fill="none">
                  <circle cx="60" cy="60" r="48" stroke="rgba(255,255,255,0.04)" strokeWidth="10" />
                  <circle cx="60" cy="60" r="48" pathLength="1" stroke="rgba(18,198,104,0.95)" strokeWidth="10" strokeLinecap="round" strokeDashoffset={(stepCount - completedSteps) / (stepCount + 1)} className={`${styles.progress} drop-shadow-[0_0_12px_rgba(18,198,104,0.45)]`} />
                </svg>
                <Image src="/symbols/xlogovert.png" alt="" width={48} height={38} className="h-auto w-12" draggable={false} />
              </div>
            </>
          )}
        </div>
      </div>
      <DemoHomeIndicator />
    </section>
  );
}
