import { useRef, useState } from 'react';
import Image from 'next/image';
import { useTranslation } from 'next-i18next';
import { useModalTransition } from '@/hooks/useModalTransition';
import { formatAmountWithSymbol } from '../demoWalletDashboardConfig';
import { DemoSwipeFade, useDemoDismissSurface } from '../components/DemoDismissControls';
import { useDemoWalletPortal } from '../components/DemoWalletPortal';
import { DemoStatementBottomBar, DemoStatementCopy, DemoStatementGrip } from './DemoStatementControls';

const colors = {
  conversion: ['text-blue-400', 'border-blue-400/40', 'bg-blue-400/10', 'bg-blue-400'],
  credit: ['text-xcannes-green', 'border-green-500/40', 'bg-green-500/10', 'bg-xcannes-green'],
  debit: ['text-red-400', 'border-red-400/40', 'bg-red-400/10', 'bg-red-400'],
};
const card = 'rounded-[14px] border border-white/[0.06] bg-white/[0.03] px-3 py-2';
const caption = 'mb-1 text-[11px] tracking-[0.08em] text-[#8B98A5]';

function shorten(value, head, tail, limit) {
  return value.length > limit ? `${value.slice(0, head)}…${value.slice(-tail)}` : value;
}

function Mark({ kind, className, strokeWidth = 2.5 }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {kind === 'conversion' ? (
        <path d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4" />
      ) : kind === 'credit' ? (
        <polyline points="20 6 9 17 4 12" />
      ) : (
        <path d="M12 19V5M5 12l7-7 7 7" />
      )}
    </svg>
  );
}

function DetailRow({ label, children, tone = 'text-white/90', bold = false }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="min-w-0 text-xs text-white/60">{label}</span>
      <span className={`text-end font-mono text-sm ${bold ? 'font-bold' : 'font-semibold'} ${tone}`}>{children}</span>
    </div>
  );
}

export default function DemoStatementDetail({ transaction, open, name, address, onClose, background, showConfirmationNote }) {
  const { t, i18n } = useTranslation('common');
  const renderPortal = useDemoWalletPortal();
  const { shouldRender, isClosing } = useModalTransition(open);
  const [copied, setCopied] = useState(null);
  const panelRef = useRef(null);
  const dismiss = useDemoDismissSurface(open, onClose, 10300, {
    ref: panelRef,
    scrollContainerRef: panelRef,
  });

  if (!transaction || !shouldRender) return null;

  const locale = i18n?.language || 'en';
  const {
    type,
    title,
    amount,
    currency,
    fromAmount,
    fromCurrency,
    toAmount,
    toCurrency,
    feeUsd,
    balance,
    separateBalance,
    status: transactionStatus,
    date,
    counterparty,
    counterpartyLabel,
    id,
    note,
    globalPresentation,
  } = transaction;
  const [text, border, fill, dot] = colors[type] ?? colors.debit;
  const walletName = String(name || t('nav_wallet', 'Wallet')).trim();
  const format = (value, code) =>
    formatAmountWithSymbol(locale, Number(value), code, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const amountLabel =
    globalPresentation?.amount ?? `${type === 'debit' ? '−' : type === 'credit' ? '+' : ''}${format(amount, currency)}`;
  const dateLabel =
    globalPresentation?.date ??
    new Date(date).toLocaleString(locale, {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  const status = globalPresentation?.status ?? transactionStatus ?? t('ui_status_recorded', 'Enregistré');
  const conversion = globalPresentation?.conversion;
  const partyTitle = globalPresentation
    ? globalPresentation.counterpartyTitle
    : counterparty && (type === 'debit' ? t('ui_recipient_label', 'Destinataire') : t('ui_sender_label', 'Expéditeur'));

  async function copy(value, label) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
    } catch {
      setCopied(null);
    }
  }

  return renderPortal(
    <DemoSwipeFade dismiss={dismiss} className="z-[10300] flex items-center justify-center p-4">
      <div
        className={`pointer-events-auto absolute inset-0 bg-black/80 backdrop-blur-sm ${isClosing ? 'wallet-modal-backdrop-out' : 'wallet-modal-backdrop-in'}`}
        onClick={onClose}
      />
      <DemoStatementBottomBar />
      <div
        {...dismiss.props}
        {...dismiss.scrollProps}
        style={{ ...dismiss.props.style, ...dismiss.scrollProps.style }}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`pointer-events-auto relative z-[21] max-h-[92%] w-full max-w-md overflow-y-auto overscroll-contain rounded-[20px] px-4 pt-2 pb-3 ring-1 ring-inset ring-white/10 shadow-[0_24px_60px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.06),inset_0_-26px_46px_rgba(0,0,0,0.55)] ${background} ${isClosing ? 'wallet-modal-lift-out' : 'wallet-modal-lift-in'}`}
      >
        {dismiss.button}
        <div className="mb-2">
          <DemoStatementGrip {...dismiss.handleProps} />
        </div>
        <div className="mb-2 flex items-center gap-2.5">
          <div className="relative shrink-0">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-full border-2 font-bold text-white ${border} ${fill}`}
            >
              {walletName.charAt(0).toUpperCase()}
            </div>
            <span className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-[#0b0f10] ${dot}`} />
          </div>
          <div className="min-w-0">
            <div className="truncate text-[13px] font-semibold text-white/85">{walletName}</div>
            {address ? (
              <div className="truncate font-mono text-[11px] text-white/50">{shorten(address, 8, 6, 18)}</div>
            ) : null}
          </div>
        </div>
        <div className="mb-1.5 flex justify-center">
          <div className={`flex h-12 w-12 items-center justify-center rounded-full border-2 ${border} ${fill}`}>
            <Mark kind={type} className={`h-5 w-5 ${text}`} />
          </div>
        </div>
        <div className="mb-1 text-center text-xl font-extrabold text-white">{title}</div>
        <div className={`mb-2 text-center font-mono text-[1.75rem] font-extrabold leading-tight ${text}`}>
          {amountLabel}
        </div>
        <div className="mb-2 h-px bg-white/[0.07]" />
        <div className={caption}>{t('ui_status_and_date', 'Statut & date')}</div>
        <div className="mb-2 grid grid-cols-2 gap-2">
          <div className={`${card} flex items-center gap-2 ${border}`}>
            <Mark kind="credit" strokeWidth={globalPresentation ? 2 : 2.5} className={`h-4 w-4 shrink-0 ${text}`} />
            <div className="min-w-0">
              <div className="text-xs text-white/60">{t('ui_status_label', 'Statut')}</div>
              <div className={`truncate text-sm font-bold ${text}`}>{status}</div>
            </div>
          </div>
          <div className={`${card} flex items-center gap-2`}>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-4 w-4 shrink-0 text-white/50"
              aria-hidden="true"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <path d="M16 2v4M8 2v4M3 10h18" />
            </svg>
            <div className="min-w-0">
              <div className="text-xs text-white/60">{t('ui_date_label_7a2c1b9d5e', 'Date')}</div>
              <div className="truncate text-sm font-semibold leading-tight text-white/90" title={dateLabel}>
                {dateLabel}
              </div>
            </div>
          </div>
        </div>
        {partyTitle ? (
          <div className="mb-2">
            <div className={caption}>{partyTitle}</div>
            <div className={`${card} flex items-center justify-between gap-3`}>
              <div className="min-w-0">
                <div className="truncate text-[15px] font-bold text-white">{counterpartyLabel || '—'}</div>
                {counterparty ? (
                  <div className="mt-0.5 truncate font-mono text-[11px] text-white/50">
                    {shorten(counterparty, 8, 6, 18)}
                  </div>
                ) : null}
              </div>
              {counterparty ? (
                <DemoStatementCopy
                  label={t('ui_copy_address', 'Copier l’adresse')}
                  onClick={() => copy(counterparty, 'address')}
                  tile={Boolean(globalPresentation)}
                />
              ) : null}
            </div>
          </div>
        ) : null}
        <div className={caption}>{t('ui_details', 'Détails')}</div>
        <div className={`${card} mb-2 space-y-1.5`}>
          {type === 'conversion' ? (
            <>
              <DetailRow
                label={t('ui_from_label_2c7a1d9b5e', conversion ? 'From' : 'De')}
                tone={text}
                bold={Boolean(conversion)}
              >
                {conversion?.source ?? (fromCurrency ? format(fromAmount, fromCurrency) : '—')}
              </DetailRow>
              <div className="h-px bg-white/[0.06]" />
              <DetailRow
                label={t('ui_to_label_7b2c1a9d5e', conversion ? 'To' : 'Vers')}
                tone={text}
                bold={Boolean(conversion)}
              >
                {conversion?.destination ?? (toCurrency ? format(toAmount, toCurrency) : '—')}
              </DetailRow>
              {conversion ? (
                <>
                  <div className="h-px bg-white/[0.06]" />
                  <DetailRow label={t('ui_fees', 'Frais')}>{conversion.fee}</DetailRow>
                </>
              ) : null}
            </>
          ) : (
            <DetailRow label={t('ui_amount_label', 'Montant')} tone={text} bold={Boolean(globalPresentation)}>
              {amountLabel}
            </DetailRow>
          )}
          {feeUsd != null ? <DetailRow label={t('ui_fees', 'Frais')}>{format(feeUsd, 'USD')}</DetailRow> : null}
          {balance != null ? (
            <>
              {separateBalance ? <div className="h-px bg-white/[0.06]" /> : null}
              <DetailRow label={t('ui_balance_after_label', 'Solde après')}>{format(balance, currency)}</DetailRow>
            </>
          ) : null}
          {note ? <p className="break-words text-xs text-white/60">{note}</p> : null}
        </div>
        {id ? (
          <div className={`${card} mb-2 flex items-center justify-between gap-3`}>
            <div className="flex min-w-0 items-center gap-2">
              {globalPresentation ? (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4 shrink-0 text-white/50"
                  aria-hidden="true"
                >
                  <path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18" />
                </svg>
              ) : null}
              <div className="min-w-0">
                <div className="text-xs text-white/60">{t('ui_tx_id', 'ID de transaction')}</div>
                <div className="truncate font-mono text-[11px] text-white/85">{shorten(String(id), 10, 10, 22)}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => copy(String(id), 'id')}
              className={`h-8 shrink-0 rounded-[12px] border px-3 text-xs font-semibold ${text} ${border} ${fill}`}
            >
              {copied === 'id' ? t('ui_copied', 'Copié') : t('ui_copy_action', 'Copier')}
            </button>
          </div>
        ) : null}
        {showConfirmationNote ? (
          <div className="mb-1 flex items-center gap-2">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4 shrink-0 text-white/30"
              aria-hidden="true"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            <span className="text-[11px] text-white/40">
              {t('ui_security_confirmation_note', 'Chaque transaction nécessite une confirmation.')}
            </span>
          </div>
        ) : null}
        <div className="flex flex-col items-end gap-1">
          <button
            type="button"
            onClick={() => copy([title, amountLabel, dateLabel].join('\n'), 'share')}
            className="inline-flex h-8 items-center gap-2 px-2 text-sm font-semibold text-white/80 hover:text-white"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-4 w-4"
              aria-hidden="true"
            >
              {globalPresentation ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 8l5 5 5-5M12 3v12"
                />
              ) : (
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4m4-7 5-5 5 5m-5-5v12" />
              )}
            </svg>
            {t('ui_share', 'Partager')}
          </button>
          <span role="status" className="text-xs text-xcannes-green/90">
            {copied === 'address'
              ? t('ui_copied_address', 'Adresse copiée')
              : copied === 'share'
                ? t('ui_copied', 'Copié')
                : null}
          </span>
        </div>
        {/* Crop the existing logo to the wordmark. */}
        <Image
          src="/symbols/Logo%20complet%20blanc.png"
          alt="XCANNES"
          width={1066}
          height={235}
          className="mx-auto mt-1.5 h-3 w-24 object-cover object-[center_20%]"
          loading="eager"
          unoptimized
          draggable={false}
        />
      </div>
    </DemoSwipeFade>,
  );
}
