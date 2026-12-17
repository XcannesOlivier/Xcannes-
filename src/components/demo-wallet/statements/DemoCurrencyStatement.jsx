'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useTranslation } from 'next-i18next';
import useDemoWalletSheetSwipe from '../modals/useDemoWalletSheetSwipe';
import { useDemoWalletPortal } from '../components/DemoWalletPortal';
import { formatAmountWithSymbol, getCurrencyFlag, getDisplayCurrencyCode } from '../demoWalletDashboardConfig';
import { getCurrencyDescription } from '../utils/demoCurrencyDescriptions';
import { CRYPTO_ICONS } from '../utils/demoMarketConstants';
import { buildDemoStatementHtml, escapeHtml } from '../utils/demoStatementExport';
import {
  cleanStatementFilterLabel,
  DemoStatementAccount,
  DemoStatementExportButton,
  DemoStatementFilters,
  DemoStatementFooter,
  DemoStatementGrip,
  DemoStatementRow,
} from './DemoStatementControls';
import DemoStatementMonthSelect from './DemoStatementMonthSelect';
import DemoStatementDetail from './DemoStatementDetail';
import DemoStatementPreview from './DemoStatementPreview';

const monthKey = date => date.slice(0, 7);

export default function DemoCurrencyStatement({
  currency,
  balance,
  walletAddress,
  walletLabelOverride,
  noticeVariant,
  transactions = [],
  highlightTransactionId,
  isClosing,
  usdRates,
  onClose,
}) {
  const { t, i18n } = useTranslation('common');
  const locale = i18n?.language || 'en';
  const portal = useDemoWalletPortal();
  const displayCurrency = getDisplayCurrencyCode(currency);
  const title = getCurrencyDescription(currency) || displayCurrency;
  const icon = CRYPTO_ICONS[displayCurrency];
  const [filter, setFilter] = useState('all');
  const [selectedMonth, setSelectedMonth] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [preview, setPreview] = useState(null);
  const highlightRef = useRef(null);
  const listRef = useRef(null);
  const swipe = useDemoWalletSheetSwipe({
    open: !isClosing,
    isClosing,
    onClose,
    scrollRef: listRef,
    variant: 'statement',
    layerOrder: 10201,
    allowMouseSwipe: true,
    fullPanelSwipe: true,
  });
  const background = noticeVariant === 'demo' ? 'bg-xcannes-surface-demo' : 'bg-elevated';
  const now = new Date();
  const activityMonths = [...new Set(transactions.map(entry => monthKey(entry.createdAt)))].sort().reverse();
  const availableMonths = activityMonths.length
    ? activityMonths
    : Array.from({ length: 13 }, (_, index) =>
        monthKey(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - index, 1)).toISOString()),
      );
  const formatMonth = key =>
    new Date(`${key}-01T00:00:00Z`).toLocaleDateString(locale, {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    });
  const recentMonths = availableMonths.slice(0, 12);
  const months = recentMonths.map(key => ({ value: key, label: formatMonth(key) }));
  if (availableMonths.length > 12) {
    months.push({ value: 'archives', label: t('ui_archives_12plus_7b3c9a1d5e', 'Archives (12+ months)') });
  }
  const highlighted = transactions.find(entry => entry.id === highlightTransactionId);
  const highlightMonth = highlighted ? monthKey(highlighted.createdAt) : null;
  const requestedMonth =
    selectedMonth ?? (highlightMonth && !recentMonths.includes(highlightMonth) ? 'archives' : highlightMonth);
  const activeMonth = months.find(option => option.value === requestedMonth)?.value ?? recentMonths[0];
  const period = months.find(option => option.value === activeMonth).label;
  const transactionsByMonth = new Map();
  for (const entry of transactions) {
    const key = monthKey(entry.createdAt);
    if (!transactionsByMonth.has(key)) transactionsByMonth.set(key, []);
    transactionsByMonth.get(key).push(entry);
  }
  const displayedMonths =
    activeMonth === 'archives' ? availableMonths.slice(12) : recentMonths.slice(recentMonths.indexOf(activeMonth));
  const periodTransactions = [];
  for (const key of displayedMonths) {
    for (const entry of transactionsByMonth.get(key) || []) periodTransactions.push(entry);
    if (activeMonth !== 'archives' && periodTransactions.length >= 10) break;
  }
  const matching = periodTransactions.filter(entry => {
    if (filter === 'all') return true;
    if (filter === 'conversion') return entry.category === 'exchange';
    return entry.type === filter;
  });

  const groups = new Map();
  const relativeDate = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  const today = now.toDateString();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  for (const entry of matching) {
    const date = new Date(entry.createdAt);
    const key = date.toDateString();
    if (!groups.has(key)) {
      const label =
        key === today
          ? relativeDate.format(0, 'day')
          : key === yesterday.toDateString()
            ? relativeDate.format(-1, 'day')
            : date.toLocaleDateString(locale, { day: '2-digit', month: 'long', year: 'numeric' });
      groups.set(key, { label, entries: [] });
    }
    groups.get(key).entries.push(entry);
  }

  useEffect(() => {
    const row = highlightRef.current;
    const list = listRef.current;
    if (!highlightTransactionId || !row || !list) return;
    list.scrollTop += row.getBoundingClientRect().top - list.getBoundingClientRect().top;
  }, [highlightTransactionId, transactions]);

  const format = (amount, code = displayCurrency) =>
    formatAmountWithSymbol(locale, amount, code, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  const signedAmount = entry => `${entry.type === 'debit' ? '−' : '+'}${format(entry.amount)}`;
  const usdRate = usdRates?.[currency];
  const equivalent = Number.isFinite(usdRate) && usdRate > 0
    ? balance * usdRate
    : displayCurrency === 'USD' ? balance : null;
  const balanceLabel = t('ui_balance_445d830d72', 'Solde disponible');
  const balanceHeading = locale.split('-')[0] === 'fr' ? 'Solde disponible' : balanceLabel;
  const empty = t('ui_no_transactions_found_af217af8de', 'No transactions found');

  function labelFor(entry) {
    if (entry.category === 'exchange') return `${entry.fromCurrencyCode} → ${entry.toCurrencyCode}`;
    if (entry.category !== 'other') return entry.description;
    const incoming = entry.type === 'credit';
    const label = incoming ? t('statement_xrpl_mobile_in', 'Reçu') : t('statement_xrpl_mobile_out', 'Envoyé');
    const preposition = incoming ? 'de' : 'à';
    return entry.counterpartyLabel ? `${label} ${preposition} ${entry.counterpartyLabel}` : label;
  }

  function openDetail(entry) {
    const conversion = entry.category === 'exchange';
    const payment = entry.category === 'other';
    const outgoingPayment = payment && entry.type === 'debit';
    const demoPaymentNote = outgoingPayment ? 'Payment (demo)' : 'Settlement (demo)';
    let detailTitle = labelFor({ ...entry, counterpartyLabel: '' });
    if (conversion) detailTitle = t('statement_conversion_label', 'Conversion');
    if (outgoingPayment) detailTitle = t('statement_xrpl_payment_out', 'Paiement envoyé');

    setDetail({
      id: entry.id,
      type: conversion ? 'conversion' : entry.type,
      title: detailTitle,
      status: payment ? t('ui_status_confirmed', 'Confirmé') : undefined,
      amount: entry.amount,
      currency: displayCurrency,
      date: entry.createdAt,
      balance: entry.runningBalance,
      separateBalance: payment,
      counterparty: entry.counterparty,
      counterpartyLabel: entry.counterpartyLabel,
      fromAmount: entry.fromAmount,
      toAmount: entry.toAmount,
      fromCurrency: entry.fromCurrencyCode,
      toCurrency: entry.toCurrencyCode,
      feeUsd: entry.feeUsd,
      note: payment && entry.note === demoPaymentNote ? undefined : entry.note,
    });
    setDetailOpen(true);
  }

  function exportPeriod() {
    const exportTitle = `${displayCurrency} ${t('ui_statement_a87c93acb8', 'Statement')}`;
    const rows = matching
      .map(
        entry => `
      <tr>
        <td>${escapeHtml(new Date(entry.createdAt).toLocaleDateString(locale))}</td>
        <td>${escapeHtml(labelFor(entry))}</td>
        <td>${escapeHtml(entry.category === 'exchange' ? t('statement_conversion_label', 'Conversion') : entry.type === 'credit' ? cleanStatementFilterLabel(t('ui_credits_b8166276a0', 'Credits')) : cleanStatementFilterLabel(t('ui_debits_38c870b18f', 'Debits')))}</td>
        <td class="right">${escapeHtml(signedAmount(entry))}</td>
        <td class="right">${entry.runningBalance == null ? '—' : escapeHtml(format(entry.runningBalance))}</td>
      </tr>
    `,
      )
      .join('');
    const oldest = matching.at(-1);
    const oldestKey = oldest && monthKey(oldest.createdAt);
    const exportPeriodLabel =
      activeMonth !== 'archives' && oldestKey && oldestKey !== activeMonth
        ? `${formatMonth(oldestKey)} – ${period}`
        : period;
    const bodyHtml = `
      <h1>${escapeHtml(exportTitle)}</h1>
      <div class="meta">
        <div>${escapeHtml(walletLabelOverride)} · ${escapeHtml(walletAddress)}</div>
        <div><strong>${escapeHtml(t('ui_statement_period_4674b18f25', 'Statement period'))}</strong> ${escapeHtml(exportPeriodLabel)}</div>
        <div><strong>${escapeHtml(balanceLabel)}</strong> ${escapeHtml(format(balance))}</div>
        <div><strong>${escapeHtml(t('ui_generated_on_ae324c9048', 'Generated on'))}</strong> ${escapeHtml(now.toLocaleString(locale))}</div>
      </div>
      <table>
        <thead><tr>
          <th>${escapeHtml(t('ui_date_label_7a2c1b9d5e', 'Date'))}</th>
          <th>${escapeHtml(t('ui_description_4c9f6b1a2d', 'Description'))}</th>
          <th>${escapeHtml(t('ui_type_label_8b1a4d2c7e', 'Type'))}</th>
          <th class="right">${escapeHtml(t('ui_amount_0bb3c64b1d', 'Amount'))}</th>
          <th class="right">${escapeHtml(t('ui_balance_label_7f2a1b9c5e', 'Balance'))}</th>
        </tr></thead>
        <tbody>${rows || `<tr><td colspan="5" class="muted">${escapeHtml(empty)}</td></tr>`}</tbody>
      </table>
    `;
    setPreview({ title: exportTitle, html: buildDemoStatementHtml({ title: exportTitle, bodyHtml }) });
  }

  return (
    <>
      {portal(
        <div className="fixed inset-0 z-[10200] flex items-stretch justify-center">
          <div {...swipe.backdropProps} aria-hidden="true" />
          <div
            {...swipe.surfaceProps}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className={`relative z-[1] flex min-h-0 w-full flex-col overflow-hidden rounded-none border-0 wallet-modal-panel wallet-modal-no-top-highlight-mobile ${background} ${swipe.panelAnimation}`}
          >
            {swipe.controls}
            <div {...swipe.handleProps} className="relative z-10 shrink-0 bg-inherit px-4 py-3">
                <DemoStatementGrip />
              <div className="mb-3 flex min-w-0 items-center gap-2">
                {icon ? (
                  <Image
                    width={24}
                    height={24}
                    src={icon}
                    alt=""
                    unoptimized={icon.endsWith('.svg')}
                    className="h-6 w-6 shrink-0 rounded-md"
                  />
                ) : (
                  <span className="shrink-0 text-2xl leading-none" aria-hidden="true">
                    {getCurrencyFlag(displayCurrency)}
                  </span>
                )}
                <h2 className="min-w-0 truncate text-[22px] font-light tracking-tight text-white/80">{title}</h2>
              </div>
            </div>
            <div {...swipe.handleProps} className="mx-4 shrink-0 rounded-[20px] ring-1 ring-inset ring-white/[0.07]">
              <div className="mx-auto my-3 flex w-fit max-w-full flex-col items-center gap-0.5 px-8 py-4 text-center">
                <p className="text-[18px] text-white/60">{balanceHeading}</p>
                <p className="max-w-full break-words text-4xl font-bold text-white">{format(balance)}</p>
                {Number.isFinite(equivalent) ? (
                  <p className="mt-1 text-[12px] text-white/50">
                    <span className="me-1 text-white/40">{t('ui_digital_usd_label', 'Équivalent USD numérique')}</span>
                    ≈ {format(equivalent, 'RLUSD')}
                  </p>
                ) : null}
              </div>
              <div className="mx-4 h-px rounded-full bg-white/[0.07]" aria-hidden="true" />
              <div className="flex p-[3px]">
                <DemoStatementFilters
                  value={filter}
                  onChange={value => {
                    setFilter(value);
                    if (listRef.current) listRef.current.scrollTop = 0;
                  }}
                />
              </div>
            </div>
            <div {...swipe.handleProps} className="relative z-[9] mb-4 mt-2 grid w-full shrink-0 grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)_auto] items-center gap-2 px-4">
              <DemoStatementAccount address={walletAddress} name={walletLabelOverride} currency />
              <DemoStatementMonthSelect
                value={activeMonth}
                onChange={value => {
                  setSelectedMonth(value);
                  if (listRef.current) listRef.current.scrollTop = 0;
                }}
                options={months}
              />
              <DemoStatementExportButton currency onClick={exportPeriod} />
            </div>
            <div ref={listRef} {...swipe.listProps} {...swipe.scrollProps} className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain pb-3 max-md:pb-[calc(0.75rem+var(--demo-wallet-bottom-inset,env(safe-area-inset-bottom,0px)))]">
              {activeMonth === 'archives' ? (
                <p className="mx-4 rounded-[20px] bg-blue-500/10 p-3 text-sm text-blue-300">
                  <strong>{t('ui_archives_743254edfe', 'Archives:')}</strong>{' '}
                  {t('ui_displaying_transactions_olde_e408b4a17d', 'Displaying transactions older than 12 months.')}
                </p>
              ) : null}
              {!groups.size ? (
                <p className="py-14 text-center text-sm text-white/40">{empty}</p>
              ) : (
                <div className="space-y-1 py-1">
                  {[...groups].map(([key, group]) => (
                    <section key={key}>
                      <h3 className="px-4 pb-0.5 pt-1 text-[11px] font-light tracking-wide text-white/50">
                        {group.label}
                      </h3>
                      <div className="flex flex-col gap-1.5 px-3 pb-1">
                        {group.entries.map(entry => (
                          <DemoStatementRow
                            key={entry.id}
                            rowRef={entry.id === highlightTransactionId ? highlightRef : null}
                            type={entry.category === 'exchange' ? 'conversion' : entry.type}
                            direction={entry.type}
                            title={labelFor(entry)}
                            amount={signedAmount(entry)}
                            onClick={() => openDetail(entry)}
                          />
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              )}
            </div>
            <DemoStatementFooter />
          </div>
        </div>,
      )}
      <DemoStatementDetail
        key={detail?.id}
        transaction={detail}
        open={detailOpen}
        name={walletLabelOverride}
        address={walletAddress}
        background={background}
        showConfirmationNote
        onClose={() => setDetailOpen(false)}
      />
      <DemoStatementPreview preview={preview} onClose={() => setPreview(null)} />
    </>
  );
}
