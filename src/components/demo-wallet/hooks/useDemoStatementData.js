/**
 * useDemoStatementData — wallet events, global movements, per-currency
 * transactions, statement balance & transaction-highlight tracking.
 *
 * Encapsulates the heavy statement-building logic that was inline in the
 * Dashboard so the main component stays focused on orchestration.
 */

import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'next-i18next';
import { useRouter } from 'next/router';
import { getDemoCounterpartyLabel, getWalletAddress } from '../DemoWalletModel';
import { formatDemoAddressShort } from '../utils/demoWalletHelpers';
import { getDisplayCurrencyCode } from '../demoWalletDashboardConfig';
import { DEMO_PRIMARY_RECIPIENT_ADDRESS, getDemoRecipientName } from '../locales/demoRecipientNames';
import { getDemoWalletDisplayLabel } from '../locales/demoAccountLabels';

export function useDemoStatementData({
  state,
  activeWalletId,
  activeWallet,
  demoSavedAddresses,
  rlusdPerUnitRates,
  selectedStatementToken,
}) {
  const { t } = useTranslation('common');
  const router = useRouter();
  const locale = router?.locale || 'en';

  // ── Statement highlight tracking ──
  const [statementHighlightByWallet, setStatementHighlightByWallet] = useState({});

  const recordStatementHighlight = useCallback((walletId, currency, eventId) => {
    if (!walletId || !currency || !eventId) return;
    const walletKey = String(walletId).trim().toUpperCase();
    const currencyKey = String(currency).trim().toUpperCase();
    setStatementHighlightByWallet(prev => {
      const next = { ...prev };
      const walletMap = { ...(next[walletKey] || {}) };
      walletMap[currencyKey] = { eventId, ts: Date.now() };
      next[walletKey] = walletMap;
      return next;
    });
  }, []);

  // ── Wallet events (newest → oldest) ──
  const walletEvents = useMemo(() => {
    const filtered = (state.events || []).filter(evt => {
      if (!evt) return false;
      if (evt.kind === 'send') {
        return evt.from === activeWalletId || evt.to === activeWalletId;
      }
      if (evt.wallet) return evt.wallet === activeWalletId;
      return false;
    });
    return [...filtered].sort((a, b) => {
      const tsA = Number(a?.ts || 0);
      const tsB = Number(b?.ts || 0);
      return tsB - tsA;
    });
  }, [activeWalletId, state.events]);

  // ── Global movements (for the global statement modal) ──
  const savedCounterpartyLabels = useMemo(() => {
    const labels = new Map();
    for (const entry of demoSavedAddresses) {
      const address = String(entry?.address || '').trim();
      const label = String(entry?.label || '').trim();
      if (address && label) labels.set(address, label);
    }
    return labels;
  }, [demoSavedAddresses]);

  const previewGlobalMovements = useMemo(
    () =>
      walletEvents
        .map(event => {
          const createdAt = new Date(event.ts);
          if (!Number.isFinite(createdAt.getTime())) return null;
          const outgoing = event.from === activeWalletId;
          const currency = getDisplayCurrencyCode(event.currency || 'RLUSD');
          const base = {
            movementId: event.id,
            createdAt: createdAt.toISOString(),
            displayCurrencyCode: currency,
            displayAmount: Number(event.amount || 0),
            fromCurrencyCode: currency,
            toCurrencyCode: currency,
            note: event.memo,
          };
          if (event.kind === 'convert') {
            return {
              ...base,
              kind: 'CONVERSION',
              fromCurrencyCode: getDisplayCurrencyCode(event.fromCurrency),
              toCurrencyCode: getDisplayCurrencyCode(event.toCurrency),
              fromAmount: event.fromAmount,
              toAmount: event.toAmount,
              displayCurrencyCode: getDisplayCurrencyCode(event.toCurrency),
              displayAmount: event.toAmount,
              feeUsd: event.feeUsd,
            };
          }
          if (event.kind === 'send') {
            const partyId = outgoing ? event.to : event.from;
            const counterparty = outgoing
              ? event.toAddress || getWalletAddress(state, partyId)
              : event.fromAddress || getWalletAddress(state, partyId);
            return {
              ...base,
              kind: outgoing ? 'PAYMENT_OUT' : 'PAYMENT_IN',
              direction: outgoing ? 'send' : 'receive',
              counterparty,
              feeUsd: outgoing ? event.feeUsd : undefined,
              counterpartyLabel:
                savedCounterpartyLabels.get(String(counterparty || '').trim()) ||
                (counterparty === DEMO_PRIMARY_RECIPIENT_ADDRESS ? getDemoRecipientName(locale) : "") ||
                (outgoing ? event.toLabel : event.fromLabel) ||
                getDemoWalletDisplayLabel(state.wallets?.[partyId], locale) ||
                getDemoCounterpartyLabel(state, partyId, counterparty, locale),
            };
          }
          if (event.kind === 'buy') return { ...base, kind: 'MOONPAY_BUY', direction: 'receive' };
          if (event.kind === 'sell') return { ...base, kind: 'MOONPAY_SELL', direction: 'send' };
          if (event.kind === 'spread_fee') return { ...base, kind: 'FEE', direction: 'send' };
          return null;
        })
        .filter(Boolean),
    [activeWalletId, locale, savedCounterpartyLabels, state, walletEvents],
  );

  // ── Statement balance ──
  const statementBalance = useMemo(() => {
    if (!selectedStatementToken) return null;
    const currency = String(selectedStatementToken.currency || '').toUpperCase();
    const isDerivedUsd = Boolean(selectedStatementToken?.isDerivedUsd);
    let currentBalance = 0;
    if (currency === 'USD' || (currency === 'RLUSD' && isDerivedUsd)) {
      const allocations = activeWallet?.allocations || {};
      const rlusdOnChain = Number(allocations?.RLUSD || 0);
      const totalAllocatedUsd = Object.entries(allocations).reduce((sum, [code, value]) => {
        const upper = String(code || '').toUpperCase();
        if (upper === 'RLUSD' || upper === 'USD') return sum;
        return sum + (Number(value) || 0);
      }, 0);
      currentBalance = Math.max(0, rlusdOnChain - totalAllocatedUsd);
    } else {
      const stored = Number(activeWallet?.allocations?.[currency] || 0);
      if (currency === 'RLUSD') {
        currentBalance = stored;
      } else {
        const rate = Number(rlusdPerUnitRates?.[currency] || 0);
        if (!Number.isFinite(rate) || rate <= 0) return null;
        currentBalance = stored / rate;
      }
    }
    return Number.isFinite(currentBalance) ? currentBalance : null;
  }, [activeWallet?.allocations, rlusdPerUnitRates, selectedStatementToken]);

  // ── Per-currency transactions (for the currency statement modal) ──
  const previewCurrencyTransactions = useMemo(() => {
    if (!selectedStatementToken) return [];
    const selectedCurrency = String(selectedStatementToken.currency || '').toUpperCase();
    const currency = selectedCurrency === 'USD' ? 'RLUSD' : selectedCurrency;
    const events = walletEvents;
    let running = statementBalance;
    const txs = [];

    events.forEach(evt => {
      const createdAt = new Date(evt.ts).toISOString();
      let amount = 0;
      let delta = 0;
      let type = 'credit';
      let category = 'other';
      let description = t('demo_statement_movement', 'Mouvement');
      let counterparty = '';
      let counterpartyLabel = '';

      if (evt.kind === 'send' && String(evt.currency).toUpperCase() === currency) {
        amount = Number(evt.amount || 0);
        if (evt.from === activeWalletId) {
          const fee = Number(evt.feeAmount || 0);
          delta = evt.to === activeWalletId ? -fee : -(amount + fee);
          type = 'debit';
          const destAddress = String(evt.toAddress || (evt.to ? getWalletAddress(state, evt.to) : '')).trim();
          const destLabel =
            String(evt.toLabel || '').trim() || formatDemoAddressShort(destAddress) || (evt.to ? String(evt.to) : '');
          counterparty = destAddress || destLabel;
          counterpartyLabel =
            (destAddress === DEMO_PRIMARY_RECIPIENT_ADDRESS ? getDemoRecipientName(locale) : "") ||
            evt.toLabel ||
            getDemoWalletDisplayLabel(state.wallets?.[evt.to], locale) ||
            getDemoCounterpartyLabel(state, evt.to, destAddress, locale) ||
            t('demo_counterparty_unknown', 'Destination');
          description = evt.to
            ? t('demo_statement_send_to_wallet', {
                defaultValue: 'Envoyé à {{walletId}}',
                walletId: evt.to,
              })
            : t('demo_statement_send_to', {
                defaultValue: 'Envoyé à {{to}}',
                to: destLabel || t('demo_counterparty_unknown', 'Destination'),
              });
        } else if (evt.to === activeWalletId) {
          delta = amount;
          type = 'credit';
          const srcAddress = String(evt.fromAddress || (evt.from ? getWalletAddress(state, evt.from) : '')).trim();
          const srcLabel =
            String(evt.fromLabel || '').trim() ||
            formatDemoAddressShort(srcAddress) ||
            (evt.from ? String(evt.from) : '');
          counterparty = srcAddress || srcLabel;
          counterpartyLabel =
            (srcAddress === DEMO_PRIMARY_RECIPIENT_ADDRESS ? getDemoRecipientName(locale) : "") ||
            evt.fromLabel ||
            getDemoWalletDisplayLabel(state.wallets?.[evt.from], locale) ||
            getDemoCounterpartyLabel(state, evt.from, srcAddress, locale) ||
            t('demo_counterparty_source_unknown', 'Source');
          description = evt.from
            ? t('demo_statement_receive_from_wallet', {
                defaultValue: 'Recevoir depuis le wallet {{walletId}}',
                walletId: evt.from,
              })
            : t('demo_statement_receive_from', {
                defaultValue: 'Reçu de {{from}}',
                from: srcLabel || t('demo_counterparty_source_unknown', 'Source'),
              });
        } else {
          return;
        }
      } else if (evt.kind === 'convert') {
        category = 'exchange';
        if (String(evt.fromCurrency).toUpperCase() === currency) {
          type = 'debit';
          amount = Number(evt.fromAmount || 0);
          delta = -amount;
          description = t('demo_statement_exchange', {
            defaultValue: 'Conversion {{fromCurrency}} → {{toCurrency}}',
            fromCurrency: getDisplayCurrencyCode(evt.fromCurrency),
            toCurrency: getDisplayCurrencyCode(evt.toCurrency),
          });
        } else if (String(evt.toCurrency).toUpperCase() === currency) {
          type = 'credit';
          amount = Number(evt.toAmount || 0);
          delta = amount;
          description = t('demo_statement_exchange', {
            defaultValue: 'Conversion {{fromCurrency}} → {{toCurrency}}',
            fromCurrency: getDisplayCurrencyCode(evt.fromCurrency),
            toCurrency: getDisplayCurrencyCode(evt.toCurrency),
          });
        } else {
          return;
        }
      } else if (evt.kind === 'buy' && String(evt.currency || '').toUpperCase() === currency) {
        category = 'buy';
        type = 'credit';
        amount = Number(evt.amount || 0);
        delta = amount;
        description = t('statement_buy_bank', 'Achat par paiement bancaire');
      } else if (evt.kind === 'sell' && String(evt.currency || '').toUpperCase() === currency) {
        category = 'sell';
        type = 'debit';
        amount = Number(evt.amount || 0);
        delta = -amount;
        description = t('statement_sell_bank', 'Vente vers compte bancaire');
      } else if (
        evt.kind === 'spread_fee' &&
        String(evt.currency).toUpperCase() === currency &&
        evt.wallet === activeWalletId
      ) {
        category = 'fee';
        type = 'debit';
        amount = Number(evt.amount || 0);
        delta = -amount;
        description = t('demo_statement_fee_spread', 'Frais de conversion (1 %)');
      } else {
        return;
      }

      if (!Number.isFinite(amount) || (amount <= 0 && category !== 'operation')) return;

      txs.push({
        id: evt.id,
        date: createdAt,
        createdAt,
        category,
        type,
        description,
        counterparty,
        counterpartyLabel,
        amount,
        runningBalance: running,
        fromCurrencyCode: getDisplayCurrencyCode(evt.fromCurrency),
        toCurrencyCode: getDisplayCurrencyCode(evt.toCurrency),
        fromAmount: evt.fromAmount,
        toAmount: evt.toAmount,
        feeUsd: evt.kind !== 'send' || evt.from === activeWalletId ? evt.feeUsd : undefined,
        note: evt.memo,
      });
      if (running != null) running -= delta;
    });

    return txs;
  }, [activeWalletId, locale, selectedStatementToken, statementBalance, state, t, walletEvents]);

  // ── Highlight transaction ID (for statement modal scroll-to) ──
  const highlightTransactionId = useMemo(() => {
    if (!selectedStatementToken) return null;
    const walletKey = String(activeWalletId || '')
      .trim()
      .toUpperCase();
    const currencyKey = String(selectedStatementToken.currency || '')
      .trim()
      .toUpperCase();
    const walletMap = statementHighlightByWallet[walletKey] || {};
    return walletMap?.[currencyKey]?.eventId || null;
  }, [activeWalletId, selectedStatementToken, statementHighlightByWallet]);

  return {
    recordStatementHighlight,
    previewGlobalMovements,
    previewCurrencyTransactions,
    statementBalance,
    highlightTransactionId,
  };
}
