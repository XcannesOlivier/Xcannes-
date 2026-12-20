'use client';

import { useRef, useState } from 'react';
import useDemoWalletSheetSwipe from '../modals/useDemoWalletSheetSwipe';
import { useDemoWalletPortal } from '../components/DemoWalletPortal';
import { useTranslation } from 'next-i18next';
import { escapeHtml, buildDemoStatementHtml } from '../utils/demoStatementExport';
import DemoStatementDetail from './DemoStatementDetail';
import DemoGlobalMovementRow, { describeDemoGlobalMovement } from './DemoGlobalMovementRow';
import DemoStatementPreview from './DemoStatementPreview';
import {
  cleanStatementFilterLabel,
  DemoStatementAccount,
  DemoStatementExportButton,
  DemoStatementFilters,
  DemoStatementFooter,
  DemoStatementGrip,
  getStatementCategoryLabels,
} from './DemoStatementControls';
import { formatAmountWithSymbol } from '../demoWalletDashboardConfig';

function movementType(movement) {
  if (movement.kind === 'CONVERSION') return 'conversion';
  return movement.direction === 'receive' ? 'credit' : 'debit';
}

export default function DemoGlobalStatement({
  tokens = [],
  walletAddress,
  walletLabelOverride = '',
  noticeVariant = 'preview',
  isClosing = false,
  usdRates = {},
  totalBalanceOverride = null,
  movements = [],
  onClose,
}) {
  const renderPortal = useDemoWalletPortal();
  const { t, i18n } = useTranslation('common');
  const locale = i18n?.language || 'en';
  const walletLabel = String(walletLabelOverride || '').trim();
  const recent = movements.slice(0, 20);
  const presentation = movement => describeDemoGlobalMovement(movement, movementType(movement), locale, t, usdRates);
  const dateLabel = movement => new Date(movement.createdAt).toLocaleDateString(locale);
  const period = recent.length ? [...new Set([dateLabel(recent.at(-1)), dateLabel(recent[0])])].join(' – ') : '—';

  function exportStatement() {
    const exportTitle = t('ui_global_statement_13e29aa8aa', 'Historique de vos dernières transactions');
    const totalBalance =
      totalBalanceOverride ??
      tokens.reduce((sum, token) => {
        const rate = usdRates[token.currency] ?? 0;
        return sum + Number(token.value || 0) * rate;
      }, 0);
    const rows = recent
      .map(movement => {
        const row = presentation(movement);
        return `
      <tr>
        <td>${escapeHtml(new Date(movement.createdAt).toLocaleString(locale))}</td>
        <td>${escapeHtml(row.title)}</td>
        <td>${escapeHtml(movement.fromCurrencyCode)}</td>
        <td>${escapeHtml(movement.toCurrencyCode)}</td>
        <td class="right">${escapeHtml(row.exportAmount)}</td>
      </tr>
    `;
      })
      .join('');
    const bodyHtml = `
      <h1>${escapeHtml(exportTitle)}</h1>
      <div class="meta">
        <div><strong>${escapeHtml(t('ui_wallet_address_label_2f7a1c9b5e', 'Wallet address'))}</strong> ${escapeHtml(walletAddress)}</div>
        <div><strong>${escapeHtml(t('ui_statement_period_4674b18f25', 'Statement period'))}</strong> ${escapeHtml(period)}</div>
        <div><strong>${escapeHtml(t('ui_total_balance_label_2c7a1d9b5e', 'Total balance (USD)'))}</strong> ${escapeHtml(formatAmountWithSymbol(locale, totalBalance, 'USD'))}</div>
      </div>
      <h2>${escapeHtml(t('ui_recent_activity_de80b9813c', 'Recent activity'))}</h2>
      <table>
        <thead><tr>
          <th>${escapeHtml(t('ui_date_label_7a2c1b9d5e', 'Date'))}</th>
          <th>${escapeHtml(t('ui_type_label_8b1a4d2c7e', 'Type'))}</th>
          <th>${escapeHtml(t('ui_from_label_2c7a1d9b5e', 'From'))}</th>
          <th>${escapeHtml(t('ui_to_label_7b2c1a9d5e', 'To'))}</th>
          <th class="right">${escapeHtml(t('ui_amount_label_2c7a1d9b5e', 'Amount'))}</th>
        </tr></thead>
        <tbody>${rows || `<tr><td colspan="5" class="muted">${escapeHtml(t('ui_no_movements_found_2b7c1a9d5e', 'No movements available'))}</td></tr>`}</tbody>
      </table>
    `;
    setPreview({ title: exportTitle, html: buildDemoStatementHtml({ title: exportTitle, bodyHtml }) });
  }

  const [filter, setFilter] = useState('all');
  const [detail, setDetail] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [preview, setPreview] = useState(null);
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
  const modalBgClass = noticeVariant === 'demo' ? 'bg-xcannes-surface-demo' : 'bg-elevated';
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const week = new Date(today);
  week.setDate(today.getDate() - today.getDay());
  const month = new Date(now.getFullYear(), now.getMonth(), 1);
  const relativeDate = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  const labels = [
    relativeDate.format(0, 'day'),
    relativeDate.format(0, 'week'),
    relativeDate.format(0, 'month'),
    t('ui_older', locale.startsWith('fr') ? 'Plus ancien' : 'Earlier'),
  ];
  const groups = [[], [], [], []];
  for (const movement of recent) {
    if (filter !== 'all' && movementType(movement) !== filter) continue;
    const date = new Date(movement.createdAt);
    groups[date >= today ? 0 : date >= week ? 1 : date >= month ? 2 : 3].push(movement);
  }
  const monthAgo = new Date(now);
  monthAgo.setMonth(now.getMonth() - 1);
  // The mobile statement counts the full account history over a rolling month.
  // The grouping by calendar date and the visible list's limit are independent.
  const counts = { credit: 0, debit: 0, conversion: 0 };
  for (const movement of movements) {
    if (Date.parse(movement.createdAt) >= monthAgo.getTime()) {
      counts[movementType(movement)] += 1;
    }
  }
  const totalCount = counts.credit + counts.debit + counts.conversion;
  const summaryPeriod = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' }).formatRange(monthAgo, now);
  const categoryLabels = getStatementCategoryLabels(t, locale);
  const summary = [
    ['credit', categoryLabels.credit, 'bg-emerald-500/10', 'text-emerald-400'],
    ['debit', categoryLabels.debit, 'bg-red-500/10', 'text-red-400'],
    ['conversion', t('ui_conversions_b604b5ef8b', 'Conversions'), 'bg-blue-500/10', 'text-blue-400'],
    ['all', t('ui_total', 'Total'), 'bg-white/[0.06]', 'text-white/75'],
  ];
  const title = t('ui_recent_activity_de80b9813c', 'Activité récente');

  function changeFilter(nextFilter) {
    if (nextFilter === filter) return;
    setFilter(nextFilter);
    listRef.current?.scrollTo({ top: 0 });
  }

  return (
    <>
      {renderPortal(
        <div className="fixed inset-0 z-[10200] flex items-stretch justify-center">
          <div {...swipe.backdropProps} aria-hidden="true" />
          <div
            {...swipe.surfaceProps}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className={`relative z-[1] flex min-h-0 w-full flex-col overflow-hidden rounded-none border-0 wallet-modal-panel wallet-modal-no-top-highlight-mobile ${modalBgClass} ${swipe.panelAnimation}`}
          >
            {swipe.controls}
            <div {...swipe.handleProps} className="relative z-10 shrink-0 bg-inherit">
              <div className="px-4 py-4">
                <DemoStatementGrip />
                <div className="flex flex-col gap-3">
                  <h2 className="text-start text-[30px] font-light tracking-tight text-white/80">{title}</h2>
                  <div className="flex items-center justify-between gap-2">
                    <DemoStatementAccount address={walletAddress} name={walletLabel} />
                    <DemoStatementExportButton onClick={exportStatement} />
                  </div>
                </div>
              </div>
              <div className="px-4 pb-1 pt-3">
                <div className="grid grid-cols-2 gap-2 rounded-[18px] bg-white/[0.025] px-4 py-3 ring-1 ring-inset ring-white/[0.06]">
                  {summary.map(([kind, label, background, color]) => {
                    const isTotal = kind === 'all';
                    const isActive = filter === kind;
                    const count = isTotal ? totalCount : counts[kind];
                    const contents = (
                      <>
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${background}`}
                        >
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className={`h-4 w-4 ${isTotal ? 'text-white/50' : color}`}
                            aria-hidden="true"
                          >
                            {kind === 'credit' ? (
                              <path d="M12 19V5m-7 7 7-7 7 7" />
                            ) : kind === 'debit' ? (
                              <path d="M12 5v14m-7-7 7 7 7-7" />
                            ) : kind === 'conversion' ? (
                              <path d="M17 1l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3" />
                            ) : (
                              <>
                                <rect x="3" y="3" width="18" height="18" rx="3" />
                                <path d="M9 9h6m-6 3h6m-6 3h4" />
                              </>
                            )}
                          </svg>
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[11px] font-light text-white/40">
                            {cleanStatementFilterLabel(label)}
                          </span>
                          <span
                            className={`block font-medium leading-tight ${isTotal ? 'text-[14px]' : 'text-[13px]'} ${color}`}
                          >
                            {t('ui_transactions_count_short', {
                              count,
                              defaultValue: '{{count}} transactions',
                              defaultValue_one: '{{count}} transaction',
                            })}
                          </span>
                          {isTotal ? <span className="block text-[10px] text-white/30">{summaryPeriod}</span> : null}
                        </span>
                      </>
                    );
                    return isTotal ? (
                      <div key={kind} className="flex items-center gap-2.5">
                        {contents}
                      </div>
                    ) : (
                      <button
                        key={kind}
                        type="button"
                        aria-pressed={isActive}
                        className="flex items-center gap-2.5 text-start transition-[opacity,filter] duration-[270ms] ease-[ease] motion-reduce:transition-none"
                        style={{
                          opacity: filter === 'all' || isActive ? 1 : 0.45,
                          filter: isActive ? 'brightness(1.25)' : 'brightness(1)',
                        }}
                        onClick={() => changeFilter(kind)}
                      >
                        {contents}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="px-4 pb-2 pt-6">
                <div className="rounded-[16px] bg-gradient-to-b from-[#101415] to-[#0d1214] ring-1 ring-inset ring-white/[0.05]">
                  <DemoStatementFilters value={filter} onChange={changeFilter} />
                </div>
              </div>
            </div>
            <div ref={listRef} {...swipe.listProps} {...swipe.scrollProps} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-3 pt-4 max-md:pb-[calc(0.75rem+var(--demo-wallet-bottom-inset,env(safe-area-inset-bottom,0px)))]">
              {!groups.some(group => group.length) ? (
                <div className="rounded-[20px] bg-white/5 px-3 py-3 text-sm text-white/70 ring-1 ring-inset ring-white/10">
                  {t('ui_no_transactions_found_af217af8de', 'No transactions found')}
                </div>
              ) : (
                <div className="space-y-1.5">
                  {groups.map((group, index) =>
                    group.length ? (
                      <section key={index} className="space-y-1.5">
                        <h3 className="px-1 pb-1 pt-2 text-[11px] font-medium uppercase tracking-wide text-white/35">
                          {labels[index]}
                        </h3>
                        {group.map(movement => {
                          const row = presentation(movement);
                          return (
                            <DemoGlobalMovementRow
                              key={movement.movementId}
                              type={row.detail.type}
                              title={row.title}
                              subtitle={row.subtitle}
                              amount={row.amount}
                              amountDate={row.amountDate}
                              onClick={() => {
                                setDetail(row.detail);
                                setDetailOpen(true);
                              }}
                            />
                          );
                        })}
                      </section>
                    ) : null,
                  )}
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
        name={walletLabel}
        address={walletAddress}
        background={modalBgClass}
        showConfirmationNote
        onClose={() => setDetailOpen(false)}
      />
      <DemoStatementPreview preview={preview} onClose={() => setPreview(null)} />
    </>
  );
}
