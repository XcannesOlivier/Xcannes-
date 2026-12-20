import { formatAmountWithSymbol } from '../demoWalletDashboardConfig';
import { getDemoStatementPaymentLabel } from '../locales/demoStatementPaymentLabels';

export function describeDemoGlobalMovement(movement, type, locale, t, usdRates, { status } = {}) {
  const { kind, displayAmount, displayCurrencyCode, fromCurrencyCode, toCurrencyCode } = movement;
  const conversion = type === 'conversion';
  const incoming = kind === 'PAYMENT_IN';
  const payment = incoming || kind === 'PAYMENT_OUT';
  const date = new Date(movement.createdAt).toLocaleString(locale, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
  const sign = type === 'credit' ? '+' : type === 'debit' ? '−' : '';
  const amount = `${sign}${formatAmountWithSymbol(locale, displayAmount, displayCurrencyCode)}`;
  const from = String(fromCurrencyCode || '')
    .trim()
    .toUpperCase();
  const to = String(toCurrencyCode || '')
    .trim()
    .toUpperCase();
  const units = (value, code) =>
    `${Number.isFinite(Number(value)) ? Number(value).toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '—'} ${code || '—'}`;

  const rawParty = String(movement.counterparty || '').trim();
  const counterparty = rawParty.toUpperCase() === 'XCANNES' ? '' : rawParty;
  const label = String(movement.counterpartyLabel || '').trim();
  const knownParty = label.toUpperCase() === 'XCANNES' ? '' : label;
  const shortParty = counterparty.length > 15 ? `${counterparty.slice(0, 8)}…${counterparty.slice(-6)}` : counterparty;
  const party = counterparty ? knownParty || shortParty : '';
  const note = movement.note === 'MoonPay (demo)' ? 'MoonPay' : movement.note;

  let title;
  let detailTitle = t('ui_transaction', 'Transaction');
  let conversionDetails;
  if (payment) {
    title = getDemoStatementPaymentLabel(locale, incoming, party);
    detailTitle = getDemoStatementPaymentLabel(locale, incoming);
  } else if (conversion) {
    const source = units(movement.fromAmount ?? NaN, from);
    const destination = units(movement.toAmount ?? NaN, to);
    title = t('ui_global_tx_conversion_amounts_7b1c2a9d5e', {
      defaultValue: 'Conversion {{base}} → {{quote}}',
      base: source,
      quote: destination,
    });
    detailTitle = t('ui_global_tx_conversion_amounts_7b1c2a9d5e', {
      defaultValue: 'Conversion {{base}} → {{quote}}',
      base: from || '—',
      quote: to || '—',
    });
    const rate = Number(usdRates[to]);
    const fee = Number(movement.feeUsd);
    conversionDetails = {
      source,
      destination,
      fee: fee > 0 && rate > 0 ? units(fee / rate, to) : '—',
    };
  } else if (kind === 'MOONPAY_BUY') {
    title = t('ui_global_tx_moonpay_buy_3c7a1d9b5e', 'Purchase');
  } else if (kind === 'MOONPAY_SELL') {
    title = t('ui_global_tx_moonpay_sell_4c7a1d9b5e', 'Sale');
  } else {
    title = t('demo_statement_fee_spread', 'Frais de conversion (1 %)');
    detailTitle = t('ui_fee', 'Frais');
  }

  return {
    title,
    subtitle:
      payment || conversion
        ? date
        : [from && to ? `${from} → ${to}` : from || to || '—', note].filter(Boolean).join(' · '),
    amount: conversion ? '' : amount,
    amountDate: payment || conversion ? '' : date,
    exportAmount: conversion ? `${conversionDetails.source} → ${conversionDetails.destination}` : amount,
    detail: {
      id: movement.movementId,
      type,
      title: detailTitle,
      counterparty,
      counterpartyLabel: party || '—',
      globalPresentation: {
        date,
        amount,
        status: status ?? (payment || conversion ? t('ui_status_confirmed', 'Confirmé') : t('ui_status_preview', 'Aperçu')),
        counterpartyTitle: payment
          ? incoming
            ? t('ui_sender_label', 'Expéditeur')
            : t('ui_recipient_label', 'Destinataire')
          : null,
        conversion: conversionDetails,
      },
    },
  };
}

export default function DemoGlobalMovementRow({ type, title, subtitle, amount, amountDate, onClick }) {
  const icon = type === 'conversion' ? '⇄' : type === 'credit' ? '↓' : '↑';
  const iconColor = type === 'conversion' ? 'text-blue-400' : type === 'credit' ? 'text-emerald-400' : 'text-red-400';
  const amountColor = type === 'credit' ? 'text-xcannes-green' : 'text-red-400';
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full rounded-[16px] bg-transparent px-3 py-2 text-start ring-1 ring-inset ring-white/[0.06] transition-colors duration-150"
    >
      <span className="flex items-center gap-2.5">
        <span
          className={`flex h-7 w-7 flex-none items-center justify-center text-[17px] leading-none ${iconColor}`}
          aria-hidden="true"
        >
          {icon}
        </span>
        <span className="flex min-w-0 flex-1 items-start justify-between gap-3">
          <span className="min-w-0">
            <span className="block truncate text-[15px] font-light text-white/90">{title}</span>
            <span className="mt-0.5 block truncate text-[11px] text-white/45">{subtitle}</span>
          </span>
          <span className="flex shrink-0 items-center gap-3">
            {amount ? (
              <span className="text-end">
                <span className={`block whitespace-nowrap font-mono text-[15px] font-light ${amountColor}`}>
                  {amount}
                </span>
                {amountDate ? (
                  <span className="mt-0.5 block whitespace-nowrap text-[11px] text-white/45">{amountDate}</span>
                ) : null}
              </span>
            ) : null}
            <svg
              className="h-4 w-4 text-white/35 rtl:rotate-180"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </span>
        </span>
      </span>
    </button>
  );
}
