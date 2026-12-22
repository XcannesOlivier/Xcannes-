import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useWallet } from '@/context/WalletContext';
import { apiUrl } from '@/lib/runtimeConfig';
import TransactionProgressModal from './modals/TransactionProgressModal';

import { useWalletCurrencyLines } from './hooks/useWalletCurrencyLines';
import { useCurrencyLinesForm } from './hooks/useCurrencyLinesForm';
import { useCurrencyLinesActions } from './hooks/useCurrencyLinesActions';
import { useWalletTokens } from './hooks/useWalletTokens';
import { useRlusdPerUnitRates } from './hooks/useRlusdPerUnitRates';
import { useUsdTotalLabel } from './hooks/useUsdTotalLabel';
import { useWalletMeta } from './hooks/useWalletMeta';
import { lockBodyScroll } from '@/utils/bodyScrollLock';
import { useXrplConnectionIndicator } from './hooks/useXrplConnectionIndicator';
import { useWalletLabel } from './hooks/useWalletLabel';
import { useWalletDisplayLabels } from './hooks/useWalletDisplayLabels';
import WalletDashboardFooter from './components/WalletDashboardFooter';
import WalletDashboardHeader from './components/WalletDashboardHeader';
import WalletDashboardActionRow from './components/WalletDashboardActionRow';
import WalletDashboardTokenList from './components/WalletDashboardTokenList';
import WalletDashboardTokenRow from './components/WalletDashboardTokenRow';
import { useWalletModalProps } from './hooks/useWalletModalProps';
import { useWalletActivation } from './hooks/useWalletActivation';
import { useTransactionProgress } from './hooks/useTransactionProgress';
import useIsDesktop from './hooks/useIsDesktop';
import { useWalletToast } from './hooks/useWalletToast';
import WalletDesktopModals from './desktop/WalletDesktopModals';
import WalletMobileModals from './mobile/WalletMobileModals';
import WalletToastOverlay from './components/WalletToastOverlay';
import { useWalletNavigation } from './hooks/useWalletNavigation';
import { useTokenDisplayLabels } from './hooks/useTokenDisplayLabels';
import WalletPendingPayreqs from './components/WalletPendingPayreqs';
import ReconciliationBanner from './components/ReconciliationBanner';
import { useTranslation } from 'next-i18next';
import GlobalStatement from './statements/GlobalStatement';
import { WALLET_LAYOUT, USD_STABLECOINS } from './walletDashboardConfig';
import { isAcceptedOnChainToken, normalizeMovementKind, resolveIncomingXrpAmount } from './utils/movementUtils';
import ActivityIconSvg from './components/ActivityIconSvg';

// Sub-orchestrator hooks
import { useWalletSendOrchestrator } from './hooks/useWalletSendOrchestrator';
import { useWalletSwapOrchestrator } from './hooks/useWalletSwapOrchestrator';
import { useWalletIncomingToast } from './hooks/useWalletIncomingToast';
import { useMoonpayBuySettlement } from './hooks/useMoonpayBuySettlement';
import { useActivityBanner } from './hooks/useActivityBanner';
import { useDesktopInlineFlags } from './hooks/useDesktopInlineFlags';
import { useAugmentedCurrencyLines } from './hooks/useAugmentedCurrencyLines';
import { useReconciliation } from './hooks/useReconciliation';
import { usePreferredCurrency } from './hooks/usePreferredCurrency';
import WalletCurrencySelector from '@/components/ui/WalletCurrencySelector';
import WalletSettingsDropdown from '@/components/wallet/components/WalletSettingsDropdown';

export default function WalletDashboard({
  currencyNames,
  showDesktopStatement = false,
  qrSizingVariant = 'default',
  showMobileHomeLink = false,
  allowBackgroundScrollOnMobile = false,
  initialMoonpaySellRequest = null,
}) {
  const { t, i18n } = useTranslation('common');
  const locale = i18n?.language || 'en';
  const showDesktopStatementPanel = Boolean(showDesktopStatement);

  // ── Core wallet context ────────────────────────────────────
  const {
    wallet,
    isConnected,
    isConnecting,
    balance,
    isWalletActivated,
    refreshBalance,
    connect,
    signTransaction,
    closeQrModal,
    walletAddresses,
    switchWallet,
  } = useWallet();

  const { toasts, confirmState, toast, confirm, dismissToast, resolveConfirm } = useWalletToast();

  // ── Wallet switch (instant) ─────────────────────────────────
  const handleSwitchWallet = useCallback((addr) => {
    if (!addr || addr === wallet) return;
    switchWallet(addr);
  }, [wallet, switchWallet]);

  // ── UI state (needs to exist before callbacks deps) ───────
  const [activeAction, setActiveAction] = useState(null);
  // Nonce that bumps on every desktop navigation action to force-close currency selectors
  const [desktopCsNonce, setDesktopCsNonce] = useState(0);

  // ── Transaction progress modal ─────────────────────────────
  const {
    txProgress,
    setTxProgress,
    signTransactionWithProgress,
    handleTxProgressClose,
  } = useTransactionProgress({ signTransaction, t, setActiveAction });

  // ── Token computation ──────────────────────────────────────
  const baseTokens = useMemo(
    () => (balance?.tokens || []).filter(tok => isAcceptedOnChainToken(tok?.currency)),
    [balance?.tokens],
  );
  const hasOnChainRlusd = (baseTokens || []).some(tok => String(tok?.currency || '').toUpperCase() === 'RLUSD');
  const xrpAmount = parseFloat(balance?.xrp || 0) || 0;

  const isStablecoin = useCallback(currency => USD_STABLECOINS.includes(String(currency || '').toUpperCase()), []);
  const stableUsd = useMemo(
    () =>
      baseTokens
        .filter(tok => isStablecoin(tok.currency))
        .reduce((sum, tok) => {
          const v = parseFloat(tok.value);
          return sum + (Number.isFinite(v) ? v : 0);
        }, 0),
    [baseTokens, isStablecoin],
  );
  const displayTokens = useMemo(
    () => [{ key: 'XRP', currency: 'XRP', issuer: 'Native', value: xrpAmount }],
    [xrpAmount],
  );

  // ── UI state ───────────────────────────────────────────────
  const [showActivationModal, setShowActivationModal] = useState(false);
  const [showActivationRequestModal, setShowActivationRequestModal] = useState(false);
  const [showGlobalStatement, setShowGlobalStatement] = useState(false);
  const [showCurrencyStatement, setShowCurrencyStatement] = useState(false);
  const [walletInfoOpen, setWalletInfoOpen] = useState(false);
  const [desktopSettingsPage, setDesktopSettingsPage] = useState(null);
  const [selectedStatementToken, setSelectedStatementToken] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [tokenListScrolled, setTokenListScrolled] = useState(false);
  const [activityCardHidden, setActivityCardHidden] = useState(false);
  const tokenListScrollTopRef = useRef(0);
  const scrollingTimerRef = useRef(null);
  const [isScrolling, setIsScrolling] = useState(false);
  const [tokenListScrollTop, setTokenListScrollTop] = useState(0);
  const handleTokenListScroll = useCallback((e) => {
    const st = e.target.scrollTop;
    const prev = tokenListScrollTopRef.current;
    setTokenListScrolled(st > 2);
    setTokenListScrollTop(st);
    if (st > prev && st > 20) {
      setActivityCardHidden(true);
    } else if (st <= prev) {
      setActivityCardHidden(false);
    }
    tokenListScrollTopRef.current = st;
    setIsScrolling(true);
    if (scrollingTimerRef.current) clearTimeout(scrollingTimerRef.current);
    scrollingTimerRef.current = setTimeout(() => setIsScrolling(false), 180);
  }, []);
  const [activitySkeletonExpired, setActivitySkeletonExpired] = useState(false);
  const desktopDefaultActionSetRef = useRef(false);

  // ── Desktop panel media query ──────────────────────────────
  // ── Desktop panel: derived from showDesktopStatementPanel + media query
  const isWideViewport = useIsDesktop(showDesktopStatementPanel ? 768 : 1024);
  const isDesktopPanel = showDesktopStatementPanel && isWideViewport;

  useEffect(() => {
    if (!isDesktopPanel) desktopDefaultActionSetRef.current = false;
  }, [isDesktopPanel]);

  useEffect(() => {
    if (isDesktopPanel) return;
    setDesktopSettingsPage(null);
  }, [isDesktopPanel]);

  // ── Currency lines (backend) — called first so label can feed useWalletLabel
  const backendWalletAddress = wallet || null;

  const {
    lines: currencyLines,
    summary: currencyLinesSummary,
    reconciliation: reconciliationData,
    walletLabel: clWalletLabel,
    defaultCurrency: clDefaultCurrency,
    loading: currencyLinesLoading,
    error: currencyLinesError,
    refresh: refreshCurrencyLines,
    upsertCurrencyLine,
  } = useWalletCurrencyLines(backendWalletAddress);

  // ── Wallet label (fed by currency-lines, no extra XRPL call) ──
  const {
    walletLabel,
    isWalletLabelLocked,
    defaultCurrency,
    walletHeaderToast,
    flashWalletHeaderToast,
    loadWalletLabel,
  } = useWalletLabel({
    walletAddress: wallet,
    isConnected,
    defaultLabel: t('nav_wallet', 'Wallet'),
    externalLabel: clWalletLabel,
    externalDefaultCurrency: clDefaultCurrency,
    onRefresh: refreshCurrencyLines,
  });
  const walletHasCustomLabel = Boolean(
    String(walletLabel || '').trim() && String(walletLabel || '').trim() !== t('nav_wallet', 'Wallet'),
  );
  const { activeWalletLabel, otherWalletEntries } = useWalletDisplayLabels(
    walletAddresses, wallet, clWalletLabel, t("ui_account", "Compte"),
  );
  const { renderWalletMeta } = useWalletMeta({
    walletAddress: wallet,
    walletLabel: activeWalletLabel,
    hideAddress: true,
    labelPrefix: t('ui_current_account_prefix', 'Compte actuel:'),
  });

  // ── Preferred currency ─────────────────────────────────────
  const {
    preferredCurrency,
    setPreferredCurrency,
    topCurrencies: prefTopCurrencies,
    fawazCurrencies: prefFawazCurrencies,
    fawazLoading: prefFawazLoading,
    loadFawazCurrencies: prefLoadFawazCurrencies,
  } = usePreferredCurrency({
    defaultCurrency,
  });

  const { currencyLineCode, setCurrencyLineCode, currencyLineAllocatedRlusd, setCurrencyLineAllocatedRlusd } =
    useCurrencyLinesForm();

  const { handleUpsertCurrencyLine: handleUpsertCurrencyLineReal } = useCurrencyLinesActions({
    backendWalletAddress,
    currencyLineCode,
    currencyLineAllocatedRlusd,
    setCurrencyLineCode,
    setCurrencyLineAllocatedRlusd,
    upsertCurrencyLine,
    toast,
  });

  // ── Reconciliation (external spend detection) ──────────────
  const reconciliation = useReconciliation({
    reconciliation: reconciliationData,
    address: wallet,
    signTransaction: signTransactionWithProgress,
    onComplete: () => {
      refreshBalance();
      refreshCurrencyLines();
    },
  });

  // ── Augmented currency lines (defaults + sorting + deficit) ─
  const { augmentedCurrencyLines, currencyLineCodes } = useAugmentedCurrencyLines({
    currencyLines,
    currencyLinesSummary,
    backendWalletAddress,
    refreshCurrencyLines,
  });

  const activeFiatCurrencyCodes = useMemo(() => {
    const codes = (Array.isArray(augmentedCurrencyLines) ? augmentedCurrencyLines : [])
      .map((line) => String(line?.currencyCode || "").trim().toUpperCase())
      .filter(Boolean);
    if (preferredCurrency) codes.push(String(preferredCurrency).toUpperCase());
    return Array.from(new Set(codes)).sort((a, b) => a.localeCompare(b));
  }, [augmentedCurrencyLines, preferredCurrency]);

  const addedCurrencyCodes = useMemo(() => {
    return (Array.isArray(currencyLines) ? currencyLines : [])
      .filter((line) => {
        if (!line) return false;
        if (line.active === true) return true;
        // Backward compatibility: old payloads may omit "active" for existing lines.
        return line.active == null;
      })
      .map((line) => String(line?.currencyCode || "").trim().toUpperCase())
      .filter(Boolean);
  }, [currencyLines]);

  // ── Tokens (augmented with currency lines) ─────────────────
  const { augmentedTokens, allocatedRlusdByCurrency, swapCurrencyOptions } = useWalletTokens({
    displayTokens,
    currencyLines: augmentedCurrencyLines,
  });

  const selectableTokens = useMemo(
    () =>
      (augmentedTokens || []).filter(token => {
        const code = String(token?.currency || '')
          .trim()
          .toUpperCase();
        return code !== 'XRP' && code !== 'RLUSD';
      }),
    [augmentedTokens],
  );

  // ===== SUB-ORCHESTRATORS ===================================
  // swapState MUST be created before useRlusdPerUnitRates so that
  // the currently selected swap currencies (which may not yet exist
  // as wallet lines) are included in the rate-fetching codes.

  const swapState = useWalletSwapOrchestrator({
    isConnected,
    backendWalletAddress,
    wallet,
    signTransaction: signTransactionWithProgress,
    refreshBalance,
    hasOnChainRlusd,
    swapCurrencyOptions,
    currencyLinesSummary,
    allocatedRlusdByCurrency,
    refreshCurrencyLines,
    toast,
    setActiveAction,
  });
  const { setCashModalTab } = swapState;

  // Auto-resume MoonPay after a reconnect (iOS Apple flows can background the page).
  // If a MoonPay iframe was active before the disconnect, reopen the Cash modal
  // and let the MoonPay modal restore/generate the widget URL.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!isConnected) return;
    if (activeAction) return;
    // When the wallet is rendered inside a third-party iframe (ex: MoonPay confirm step),
    // never auto-open the Cash modal: it would duplicate the UI inside the widget.
    if (window.self !== window.top) return;
    try {
      const tab = window.sessionStorage?.getItem('xcannes_moonpay_autoopen_tab');
      if (tab !== 'buy' && tab !== 'sell') return;
      setCashModalTab(tab);
      setActiveAction('cash');
      window.sessionStorage?.removeItem('xcannes_moonpay_autoopen_tab');
    } catch {
      // Ignore
    }
  }, [activeAction, isConnected, setActiveAction, setCashModalTab]);

  // Augment currency line codes with whatever the user has currently
  // selected in the swap modal — this ensures we fetch rates for new
  // currencies that are not yet in the wallet.
  const rateCodes = useMemo(() => {
    const codes = new Set(currencyLineCodes || []);
    const base = String(swapState.convertBaseCurrency || '')
      .trim()
      .toUpperCase();
    const quote = String(swapState.convertQuoteCurrency || '')
      .trim()
      .toUpperCase();
    if (base && base !== 'USD' && base !== 'RLUSD' && base !== 'XRP') codes.add(base);
    if (quote && quote !== 'USD' && quote !== 'RLUSD' && quote !== 'XRP') codes.add(quote);
    const pref = String(preferredCurrency || '')
      .trim()
      .toUpperCase();
    if (pref && pref !== 'USD' && pref !== 'RLUSD' && pref !== 'XRP') codes.add(pref);
    return Array.from(codes);
  }, [currencyLineCodes, swapState.convertBaseCurrency, swapState.convertQuoteCurrency, preferredCurrency]);

  const { usdPerUnit: rlusdPerUnitRates, sourceByCode: rlusdPerUnitSources } = useRlusdPerUnitRates(rateCodes);

  const sendState = useWalletSendOrchestrator({
    wallet,
    isConnected,
    isDesktopPanel,
    backendWalletAddress,
    signTransaction: signTransactionWithProgress,
    hasOnChainRlusd,
    augmentedTokens,
    selectableTokens,
    rlusdPerUnitRates,
    rlusdPerUnitSources,
    allocatedRlusdByCurrency,
    closeQrModal,
    toast,
    confirm,
    setActiveAction,
  });
  const { startMoonpaySellRequest } = sendState;

  const handledMoonpaySellRequestRef = useRef('');

  useEffect(() => {
    const request = initialMoonpaySellRequest;
    if (!request?.depositWalletAddress) return;

    const requestKey =
      String(request?.flowId || '').trim() ||
      String(request?.transactionId || '').trim() ||
      [request.depositWalletAddress, request.baseCurrencyCode, request.baseCurrencyAmount]
        .map(value => String(value || '').trim())
        .join(':');

    if (!requestKey) return;
    if (handledMoonpaySellRequestRef.current === requestKey) return;

    const started = startMoonpaySellRequest?.(request);
    if (!started) return;

    handledMoonpaySellRequestRef.current = requestKey;
    setActiveAction('send');
  }, [initialMoonpaySellRequest, setActiveAction, startMoonpaySellRequest]);

  useWalletIncomingToast({ backendWalletAddress, flashWalletHeaderToast });

  useMoonpayBuySettlement({
    wallet,
    isConnected,
    activeAction,
    setActiveAction,
    setCashModalTab: swapState.setCashModalTab,
  });

  // ── Recent activity banner ─────────────────────────────────────
  const {
    recentActivityMessage,
    recentActivityMovement,
    recentSummaryOpen,
    setRecentSummaryOpen,
    activityTooltipOpen,
    setActivityTooltipOpen,
    activityTooltipTriggerRef,
    highlightTransactionId,
    setHighlightTransactionId,
    flashRecentActivity,
    recentActivityWhen,
    recentActivityMessageParts,
    recentActivityReceiveParts,
    recentActivitySendParts,
    recentActivityIcon,
    recentActivityLabel,
    recentActivityShortLabel,
  } = useActivityBanner({
    backendWalletAddress,
    rlusdPerUnitRates,
    savedAddresses: sendState?.savedAddresses || [],
    locale,
    t,
  });

  // ── Skeleton expiration après 5s sans activité récente ──────
  useEffect(() => {
    if (recentActivityMessage) {
      setActivitySkeletonExpired(false);
      return;
    }
    setActivitySkeletonExpired(false);
    const timer = setTimeout(() => setActivitySkeletonExpired(true), 5000);
    return () => clearTimeout(timer);
  }, [recentActivityMessage]);

  // ── Reset previous action state on desktop inline switch ──
  const prevActionRef = useRef(null);
  const { resetSendForm, resetReceiveForm } = sendState;
  const { resetSwapForm, resetCashForm } = swapState;
  useEffect(() => {
    const prev = prevActionRef.current;
    prevActionRef.current = activeAction;
    if (prev && prev !== activeAction) {
      if (prev === 'send') resetSendForm?.();
      if (prev === 'receive') resetReceiveForm?.();
      if (prev === 'swap') resetSwapForm?.();
      if (prev === 'cash') resetCashForm?.();
    }
  }, [activeAction, resetSendForm, resetReceiveForm, resetSwapForm, resetCashForm]);

  // ── Token display labels ───────────────────────────────────
  const {
    displayTokensWithCurrencyLines,
    selectLabelByAssetKey,
    selectLabelRightByAssetKey,
    selectLabelMobileByAssetKey,
    selectIconByAssetKey,
    tokenListTokens,
  } = useTokenDisplayLabels({
    augmentedTokens,
    allocatedRlusdByCurrency,
    rlusdPerUnitRates,
    locale,
  });

  // ── Statement balance override (USD = unallocated RLUSD) ─────────
  const statementBalance = useMemo(() => {
    const token = selectedStatementToken;
    if (!token) return null;
    const code = String(token.currency || '')
      .trim()
      .toUpperCase();
    if (!code) return null;

    // USD statement shows the unallocated RLUSD pool (1:1).
    if (code === 'USD') {
      const unallocated = Number(currencyLinesSummary?.unallocatedRlusd);
      return Number.isFinite(unallocated) ? unallocated : null;
    }

    // For other currency lines (trustline-only), convert allocated RLUSD → units.
    if (token.isTrustlineOnly) {
      const allocated = allocatedRlusdByCurrency?.get?.(code);
      if (!Number.isFinite(allocated)) return null;
      const rawRate = code === 'USD' || code === 'RLUSD' ? 1 : Number(rlusdPerUnitRates?.[code]);
      if (!Number.isFinite(rawRate) || rawRate <= 0) return allocated;
      return allocated / rawRate;
    }

    return null;
  }, [selectedStatementToken, currencyLinesSummary, allocatedRlusdByCurrency, rlusdPerUnitRates]);

  // ── Activation ─────────────────────────────────────────────
  const {
    handleInstallRequiredTrustline,
    handleRlusdSetupConfirm,
    handleOpenActivationModal,
    handleActivationRequestFromThirdParty,
    handleActivationBuyViaMoonpay,
    handleActivationSendFromWallet,
  } = useWalletActivation({
    isConnected,
    wallet,
    signTransaction: signTransactionWithProgress,
    refreshBalance,
    loadWalletLabel,
    hasRlusdTrustline: hasOnChainRlusd,
    toast,
    confirm,
    closeInlineQr: sendState.closeInlineQr,
    setWalletInfoOpen,
    setShowActivationModal,
    setShowActivationRequestModal,
    setCashBuyPrefill: swapState.setCashBuyPrefill,
    setCashModalTab: swapState.setCashModalTab,
    setActiveAction,
  });

  // ── Navigation ─────────────────────────────────────────────
  const {
    handleActivateCurrencyLine,
    handleUpsertCurrencyLine,
    handleAction,
    handleOpenCurrencyStatement,
    handleOpenInfo,
    handleOpenDesktopSettingsPage,
    handleOpenGlobalStatement,
    handleCopyAddress,
    handleRefreshWallet,
  } = useWalletNavigation({
    wallet,
    isConnected,
    backendWalletAddress,
    isDesktopPanel,
    isConnecting,
    isRefreshing,
    setIsRefreshing,
    refreshBalance,
    currencyLines,
    handleUpsertCurrencyLineReal,
    activeAction,
    closeInlineQr: sendState.closeInlineQr,
    setActiveAction,
    setWalletInfoOpen,
    setDesktopSettingsPage,
    setSwapDefaultView: swapState.setSwapDefaultView,
    setSwapLockedView: swapState.setSwapLockedView,
    setCashBuyPrefill: swapState.setCashBuyPrefill,
    setShowActivationModal,
    setShowActivationRequestModal,
    setShowGlobalStatement,
    setShowCurrencyStatement,
    setSelectedStatementToken,
    setConvertBaseCurrency: swapState.setConvertBaseCurrency,
    setConvertQuoteCurrency: swapState.setConvertQuoteCurrency,
    setConvertAmount: swapState.setConvertAmount,
    flashWalletHeaderToast,
    t,
    toast,
    resetSendForm,
    resetReceiveForm,
    resetSwapForm,
    resetCashForm,
  });

  const handleOpenRecentSummary = useCallback(() => {
    setActivityTooltipOpen(false);
    setRecentSummaryOpen(true);
  }, [setActivityTooltipOpen, setRecentSummaryOpen]);

  const handleOpenGlobalStatementPlain = useCallback(() => {
    setHighlightTransactionId(null);
    handleOpenGlobalStatement?.();
  }, [handleOpenGlobalStatement, setHighlightTransactionId]);

  // ── Desktop currency selector close nonce ──────────────────
  // Bumps on every navigation action so the desktop WalletCurrencySelector
  // (Ajouter une devise) always closes, even when activeAction stays the same.
  useEffect(() => {
    if (!isDesktopPanel) return;
    setDesktopCsNonce(n => n + 1);
  }, [activeAction, desktopSettingsPage, showCurrencyStatement, walletInfoOpen, isDesktopPanel]);

  const handleActionWithCsClose = useCallback((action) => {
    if (isDesktopPanel) setDesktopCsNonce(n => n + 1);
    handleAction(action);
  }, [handleAction, isDesktopPanel]);

  const handleAddDevise = useCallback(
    async (code) => {
      if (!code) return;
      await handleActivateCurrencyLine?.(code);
    },
    [handleActivateCurrencyLine],
  );

  // ── Token row renderer ─────────────────────────────────────
  const renderTokenRow = useCallback(
    (token, index) => (
      <WalletDashboardTokenRow
        key={token.key}
        token={token}
        currencyNames={currencyNames}
        compactOnTablet={showDesktopStatementPanel}
        onClick={() => handleOpenCurrencyStatement(token)}
        animationDelay={1000 + index * 55}
      />
    ),
    [currencyNames, handleOpenCurrencyStatement, showDesktopStatementPanel],
  );

  const handleOpenXrplActivity = useCallback(() => {
    const xrpToken = (augmentedTokens || []).find(tok => String(tok?.currency || '').toUpperCase() === 'XRP') || {
      currency: 'XRP',
      issuer: null,
      value: 0,
    };
    handleOpenCurrencyStatement(xrpToken);
  }, [augmentedTokens, handleOpenCurrencyStatement]);

  // ── Total label ────────────────────────────────────────────
  const { usdRates, totalLabel, totalInUsd } = useUsdTotalLabel({
    augmentedTokens,
    isPreviewMode: false,
    stableUsd,
    demoTotalUsd: 0,
    isStablecoin,
    fiatRates: rlusdPerUnitRates,
    rlusdOnChain: currencyLinesSummary?.rlusdOnChain ?? null,
    preferredCurrency,
    locale,
  });

  const xrplConnectionIndicator = useXrplConnectionIndicator({
    isPreviewMode: false,
    isConnecting,
    isConnected,
  });

  // ── Desktop: default action on mount ───────────────────────
  useEffect(() => {
    if (!isDesktopPanel) {
      desktopDefaultActionSetRef.current = false;
      return;
    }
    if (desktopDefaultActionSetRef.current) return;
    if (activeAction || showActivationModal || showActivationRequestModal || walletInfoOpen || showCurrencyStatement) {
      return;
    }
    swapState.setSwapDefaultView('convert');
    swapState.setSwapLockedView(null);
    setActiveAction('sendChoice');
    desktopDefaultActionSetRef.current = true;
  }, [
    activeAction,
    isDesktopPanel,
    showActivationModal,
    showActivationRequestModal,
    showCurrencyStatement,
    walletInfoOpen,
    swapState,
  ]);

  // ── Desktop: reset to sendChoice on wallet switch ──────────
  const prevWalletForResetRef = useRef(wallet);
  useEffect(() => {
    if (!isWideViewport) return;
    if (wallet === prevWalletForResetRef.current) return;
    prevWalletForResetRef.current = wallet;
    desktopDefaultActionSetRef.current = false;
    setActiveAction('sendChoice');
    desktopDefaultActionSetRef.current = true;
  }, [wallet, isWideViewport]);

  // ── Desktop inline flags ───────────────────────────────────
  const inlineFlags = useDesktopInlineFlags({
    isDesktopPanel,
    qrScannerOpen: sendState.qrScannerOpen,
    activeAction,
    sendPaymentRequest: sendState.sendPaymentRequest,
    showActivationModal,
    showActivationRequestModal,
    walletInfoOpen,
    desktopSettingsPage,
    showCurrencyStatement,
    selectedStatementToken,
  });

  // ── Modal props (shared desktop & mobile) ──────────────────
  const modalProps = useWalletModalProps({
    currencyNames,
    wallet,
    walletAddresses,
    switchWallet,
    isConnected,
    isWalletActivated,
    hasOnChainRlusd,
    walletLabel,
    walletHasCustomLabel,
    renderWalletMeta,
    signTransaction: signTransactionWithProgress,
    connect,
    activeAction,
    setActiveAction,
    qrSizingVariant,
    selectableTokens,
    augmentedTokens,
    selectLabelByAssetKey,
    selectLabelRightByAssetKey,
    selectIconByAssetKey,
    selectLabelMobileByAssetKey,
    rlusdPerUnitRates,
    rlusdPerUnitSources,
    handleCopyAddress,
    handleInstallRequiredTrustline,
    handleActivateCurrencyLine,
    effectiveRefreshCurrencyLines: refreshCurrencyLines,
    effectiveCurrencyLinesLoading: currencyLinesLoading,
    effectiveCurrencyLinesError: currencyLinesError,
    effectiveCurrencyLinesSummary: currencyLinesSummary,
    effectiveCurrencyLines: augmentedCurrencyLines,
    currencyLineCode,
    setCurrencyLineCode,
    currencyLineAllocatedRlusd,
    setCurrencyLineAllocatedRlusd,
    handleUpsertCurrencyLine,
    showActivationModal,
    setShowActivationModal,
    handleActivationSendFromWallet,
    handleActivationRequestFromThirdParty,
    handleActivationBuyViaMoonpay,
    showActivationRequestModal,
    setShowActivationRequestModal,
    handleRlusdSetupConfirm,
    walletInfoOpen,
    setWalletInfoOpen,
    displayTokensWithCurrencyLines,
    backendWalletAddress,
    isFullPageView: true,
    statementVariant: WALLET_LAYOUT.statementVariant,
    usdRates,
    preferredCurrency,
    showGlobalStatement,
    setShowGlobalStatement,
    showCurrencyStatement,
    setShowCurrencyStatement,
    selectedStatementToken,
    setSelectedStatementToken,
    statementBalance,
    highlightTransactionId,
    toast,
    // Spread sub-orchestrator state (keys match useWalletModalProps params)
    ...sendState,
    ...swapState,
  });

  // ── Body scroll lock ───────────────────────────────────────
  const allowBackgroundScrollForStatements = !isDesktopPanel && (showGlobalStatement || showCurrencyStatement);
  const allowBackgroundScrollForActions =
    !isDesktopPanel &&
    (activeAction === 'cash' ||
      activeAction === 'cashChoice' ||
      activeAction === 'sendChoice' ||
      activeAction === 'cashUsdSwapOut' ||
      activeAction === 'cashUsdSwapIn' ||
      (activeAction === 'swap' && swapState.swapLockedView === 'lines'));
  const lockForActiveAction = Boolean(activeAction && !allowBackgroundScrollForActions);
  const lockForStatements = Boolean(
    (showGlobalStatement || showCurrencyStatement) && !allowBackgroundScrollForStatements,
  );
  const shouldLockBodyScroll =
    !isDesktopPanel &&
    !allowBackgroundScrollOnMobile &&
    Boolean(
      lockForActiveAction ||
      showActivationModal ||
      showActivationRequestModal ||
      walletInfoOpen ||
      sendState.qrScannerOpen ||
      sendState.showSaveAddressPrompt ||
      lockForStatements,
    );

  useEffect(() => {
    if (!shouldLockBodyScroll) return;
    return lockBodyScroll();
  }, [shouldLockBodyScroll]);

  // ── Render ─────────────────────────────────────────────────

  return (
    <>
      <div
        className={`bg-xcannes-surface-demo h-full min-h-0 overflow-hidden ${
          showDesktopStatementPanel
            ? 'flex flex-col md:grid md:grid-cols-[minmax(0,1fr)_min(46.5%,calc(30%_+_8rem))]'
            : 'flex flex-col'
        }`}
      >
        <div className={`flex flex-col min-h-0 relative inline-panel-left ${showDesktopStatementPanel ? 'md:max-lg:after:!block' : ''}`}>
          {/* Header */}
          <WalletDashboardHeader
            isConnected={isConnected}
            wallet={wallet}
            totalLabel={totalLabel}
            totalInUsd={totalInUsd}
            xrplConnectionIndicator={xrplConnectionIndicator}
            walletLabel={walletLabel}
            activeWalletLabel={activeWalletLabel}
            otherWalletEntries={otherWalletEntries}
            walletHeaderToast={walletHeaderToast}
            onCopyAddress={handleCopyAddress}
            onRefreshWallet={handleRefreshWallet}
            isConnecting={isConnecting}
            isRefreshing={isRefreshing}
            isWalletLabelLocked={isWalletLabelLocked}
            showMobileHomeLink={showMobileHomeLink}
            walletAddresses={walletAddresses}
            onSwitchWallet={handleSwitchWallet}
            isDesktopPanel={isDesktopPanel}
            onOpenInfo={handleOpenInfo}
            onOpenXrplActivity={handleOpenXrplActivity}
            onOpenSecurity={() => handleOpenDesktopSettingsPage('security')}
            onOpenHelp={() => handleOpenDesktopSettingsPage('help')}
            onOpenTerms={() => handleOpenDesktopSettingsPage('terms')}
            isWalletActivated={isWalletActivated}
            hasRlusdTrustline={hasOnChainRlusd}
            onActivateWallet={handleOpenActivationModal}
            onConfirmSetup={handleRlusdSetupConfirm}
            activeAction={activeAction}
            preferredCurrency={preferredCurrency}
            topCurrencies={prefTopCurrencies}
            fawazCurrencies={prefFawazCurrencies}
            fawazLoading={prefFawazLoading}
            onLoadFawazCurrencies={prefLoadFawazCurrencies}
            onPreferredCurrencyChange={setPreferredCurrency}
            allowedCurrencyCodes={activeFiatCurrencyCodes}
            isScrolling={isScrolling}
            isScrolled={tokenListScrolled}
            scrollTop={tokenListScrollTop}
          />

          {/* Reconciliation banner (external RLUSD spend detected) */}
          <ReconciliationBanner
            visible={reconciliation.visible}
            deficit={reconciliation.deficit}
            operationsSummary={reconciliation.operationsSummary}
            submitting={reconciliation.submitting}
            error={reconciliation.error}
            txHash={reconciliation.txHash}
            onConfirm={reconciliation.confirm}
            onDismiss={reconciliation.dismiss}
          />

          {/* Pending payment requests */}
          {sendState.pendingCount > 0 ? (
            <div className="px-1">
              <WalletPendingPayreqs
                pendingPayreqs={sendState.pendingPayreqs}
                onResume={sendState.handleResumePayreq}
                onRemove={sendState.removePayreq}
              />
            </div>
          ) : null}

          {/* Token list */}
          <div className={`relative flex-1 flex flex-col min-h-0 ${showDesktopStatementPanel ? 'md:flex-row' : 'lg:flex-row'}`}>
            <div className={`absolute top-0 left-0 right-0 z-[8] pointer-events-none bg-[#0b0f10] ${showDesktopStatementPanel ? 'md:hidden' : 'lg:hidden'}`} data-scrolled={tokenListScrolled}>
              <div className="pointer-events-auto">
                <WalletDashboardActionRow onAction={handleAction} />
              </div>
            </div>
            <div key={wallet} className="flex-1 min-w-0 flex flex-col min-h-0 pb-[20px] md:pb-0">
            <WalletDashboardTokenList
              tokens={tokenListTokens}
              renderTokenRow={renderTokenRow}
              headerTitle={
                <>
                  {/* Spacer mobile : pousse la carte sous l'ActionRow flottant (≈88px) */}
                  <div className="md:hidden h-[92px] shrink-0" aria-hidden />
                  <div className="w-full flex flex-col gap-y-0 sticky top-[92px] md:top-0 z-[5] bg-transparent relative" data-activity-hidden={activityCardHidden}>
                  {/* Mobile: clip container so card slides out without creating horizontal scroll */}
                  <div className="overflow-x-hidden md:overflow-x-visible">
                  <div className="activity-card-slide animate-slide-from-left" style={{ animationDelay: '1000ms' }}>
                  <div
                    className="w-full min-w-0 overflow-visible relative"
                    aria-live="polite"
                  >
                    {!recentActivityMessage ? (
                      activitySkeletonExpired ? (
                      /* ── Message vide après 5s ── */
	                      <div
	                        className="relative mx-0 mb-0 px-4 py-[9px] animate-fade-in recent-activity-fade-border overflow-hidden"
	                      >
	                        <div className="relative z-10">
	                        <div className="flex items-center gap-2 min-h-[52px] lg:min-h-[38px]">
	                          <svg className="w-4 h-4 shrink-0 text-white/20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
	                            <circle cx="12" cy="12" r="9" />
	                            <polyline points="12 7 12 12 15.5 14.5" />
	                          </svg>
	                          <span className="text-[13px] text-white/30">
	                            {t('ui_no_recent_activity', 'Aucune transaction détectée pour le moment')}
	                          </span>
	                        </div>
	                        </div>
	                      </div>
                      ) : (
                      /* ── Skeleton pendant le chargement ── */
	                      <div
	                        className="relative mx-0 mb-0 px-4 py-[9px] recent-activity-fade-border overflow-hidden"
	                      >
	                        <div className="relative z-10">
	                        {/* Mobile : deux lignes skeleton */}
	                        <div className="lg:hidden flex flex-col justify-center gap-[5px] min-h-[52px]">
	                          {/* Ligne 1 : titre + date */}
	                          <div className="flex items-center justify-between gap-2">
	                            <div className="h-2 w-28 rounded bg-white/[0.07] animate-pulse" />
	                            <div className="h-2.5 w-12 rounded bg-white/[0.07] animate-pulse" />
	                          </div>
	                          {/* Ligne 2 : type + montant + heure */}
	                          <div className="flex items-center justify-between gap-2">
	                            <div className="flex items-center gap-1.5">
	                              <div className="h-4 w-4 rounded-full bg-white/[0.07] animate-pulse shrink-0" />
	                              <div className="h-2.5 w-16 rounded bg-white/[0.07] animate-pulse" />
	                            </div>
	                            <div className="flex items-center gap-1">
	                              <div className="h-2.5 w-14 rounded bg-white/[0.07] animate-pulse" />
	                              <div className="h-2.5 w-10 rounded bg-white/[0.07] animate-pulse" />
	                        </div>
	                        </div>
	                      </div>
	                        </div>
                        {/* Desktop : une ligne skeleton */}
                        <div className="hidden lg:flex items-center gap-3 min-h-[38px]">
                          <div className="h-4 w-4 rounded-full bg-white/[0.07] animate-pulse shrink-0" />
                          <div className="h-2.5 w-16 rounded bg-white/[0.07] animate-pulse shrink-0" />
                          <div className="h-3 w-40 rounded bg-white/[0.07] animate-pulse flex-1 max-w-[200px]" />
                          <div className="h-2.5 w-20 rounded bg-white/[0.07] animate-pulse shrink-0" />
                        </div>
                      </div>
                      )
                    ) : (
                    <button
                      type="button"
                      ref={activityTooltipTriggerRef}
                      title={
                        recentActivityWhen?.label
                          ? `${recentActivityWhen.label} — ${recentActivityMessage}`
                          : recentActivityMessage
                      }
                      onClick={handleOpenRecentSummary}
                      onMouseEnter={() => setActivityTooltipOpen(true)}
                      onMouseLeave={() => setActivityTooltipOpen(false)}
                      onBlur={() => setActivityTooltipOpen(false)}
                      className="w-full text-left focus:outline-none animate-fade-in"
                    >
                      {/* Mini-card activité récente */}
	                      <div
	                        className="relative mx-0 mb-0 px-4 py-[9px] transition-colors recent-activity-fade-border overflow-hidden"
	                      >
	                        <div className="relative z-10">
	                        {/* Mobile : deux lignes */}
	                        <div className="lg:hidden flex flex-col justify-center gap-[4px] min-h-[52px]">
	                          {/* Ligne 1 : "Dernière transaction" + date + heure */}
                          <div className="flex items-center justify-between gap-2">
	                            <span className="text-[11px] font-light tracking-wider text-white/30">
	                              {t('ui_last_transaction_title', 'Activités récentes')}
	                            </span>
	                            <div className="shrink-0 flex items-center gap-1.5">
	                              {recentActivityWhen?.date ? (
	                                <span className="text-[12px] text-white/35 whitespace-nowrap">{recentActivityWhen.date}</span>
	                              ) : null}
	                              {recentActivityWhen?.time ? (
	                                <span className="text-[12px] text-white/35 whitespace-nowrap">{recentActivityWhen.time}</span>
	                              ) : null}
	                            </div>
	                          </div>
	                          {/* Ligne 2 : icône + type d'opération + montant + chevron */}
	                          <div className="flex items-center justify-between gap-2">
	                            <div className="flex items-center gap-1.5 min-w-0">
	                              <div
	                                className={[
	                                  "shrink-0 flex items-center justify-center opacity-70",
	                                  recentActivityIcon === "receive"
	                                    ? "text-xcannes-green"
	                                    : recentActivityIcon === "send"
	                                      ? "text-red-400"
	                                      : "text-xcannes-green",
	                                ].join(" ")}
	                                aria-hidden
	                              >
	                                <ActivityIconSvg icon={recentActivityIcon} size={16} />
	                              </div>
	                              <span className="text-[14px] font-light text-white/70 truncate">
	                                {recentActivityShortLabel}
	                              </span>
	                            </div>
	                            <div className="shrink-0 flex items-center gap-1.5">
	                              <span className="text-[14px] font-light whitespace-nowrap">
	                                {recentActivityMessageParts.isConversion ? (
	                                  <span className="text-white/65">{recentActivityMessageParts.left}{" "}{recentActivityMessageParts.arrow}{" "}{recentActivityMessageParts.right}</span>
	                                ) : recentActivityIcon === "receive" && recentActivityReceiveParts ? (
	                                  <span className="text-xcannes-green">+{recentActivityReceiveParts.amount} {recentActivityReceiveParts.currency}</span>
	                                ) : recentActivityIcon === "send" && recentActivitySendParts ? (
	                                  <span className="text-red-400">−{recentActivitySendParts.amount} {recentActivitySendParts.currency}</span>
	                                ) : null}
	                              </span>
	                              <svg className="w-[13px] h-[13px] text-white/30 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
	                                <polyline points="9 18 15 12 9 6" />
	                              </svg>
	                            </div>
	                          </div>
	                        </div>

                        {/* Desktop : une seule ligne */}
	                        <div className="hidden lg:flex items-center justify-between gap-3 min-h-[38px]">
                          {/* Gauche : titre */}
                          <span className="shrink-0 text-[11px] font-light tracking-wider text-white/30 whitespace-nowrap">
                            {t('ui_last_transaction_title', 'Activités récentes')}
                          </span>
                          {/* Centre : icône + type + montant */}
                          <div className="flex items-center gap-2 min-w-0 flex-1 justify-center">
                            <div
                              className={[
                                "shrink-0 flex items-center justify-center opacity-70",
                                recentActivityIcon === "receive" ? "text-xcannes-green"
                                  : recentActivityIcon === "send" ? "text-red-400"
                                  : "text-xcannes-green",
                              ].join(" ")}
                              aria-hidden
                            >
                              <ActivityIconSvg icon={recentActivityIcon} size={14} />
                            </div>
                            <span className="shrink-0 text-[13px] font-light text-white/60 whitespace-nowrap">
                              {recentActivityShortLabel}
                            </span>
                            <span className="text-white/20 text-[11px]">·</span>
                            <span className="text-[13px] font-light whitespace-nowrap">
                              {recentActivityMessageParts.isConversion ? (
                                <span className="text-white/65">{recentActivityMessageParts.left}{" "}{recentActivityMessageParts.arrow}{" "}{recentActivityMessageParts.right}</span>
                              ) : recentActivityIcon === "receive" && recentActivityReceiveParts ? (
                                <span className="text-xcannes-green">+{recentActivityReceiveParts.amount} {recentActivityReceiveParts.currency}</span>
                              ) : recentActivityIcon === "send" && recentActivitySendParts ? (
                                <span className="text-red-400">−{recentActivitySendParts.amount} {recentActivitySendParts.currency}</span>
                              ) : <span className="text-white/65">{recentActivityMessage}</span>}
                            </span>
                          </div>
                          {/* Droite : date + heure + chevron */}
                          <div className="shrink-0 flex items-center gap-1.5 text-white/35">
                            {recentActivityWhen?.date ? (
                              <span className="text-[12px] whitespace-nowrap">{recentActivityWhen.date}</span>
                            ) : null}
                            {recentActivityWhen?.time ? (
                              <span className="text-[12px] whitespace-nowrap">{recentActivityWhen.time}</span>
                            ) : null}
                            <svg className="w-[13px] h-[13px] text-white/30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                              <polyline points="9 18 15 12 9 6" />
                            </svg>
	                        </div>
	                        </div>
	                      </div>
                      </div>
                    </button>
                    )}
                    {activityTooltipOpen && recentActivityMessage ? (
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 w-max max-w-[260px] bg-[#1e2628] text-white/85 text-[11px] leading-snug rounded-lg px-3 py-2 shadow-xl ring-1 ring-white/10 pointer-events-none">
                        {recentActivityWhen?.label ? (
                          <div className="text-white/60 text-[11px] md:text-[12px] mb-1">
                            <span>{recentActivityWhen.label}</span>
                          </div>
                        ) : null}
                        <div>
                          <span className="md:hidden text-[13px] text-white/65 font-light">
                            {recentActivityMessageParts.isConversion ? (
                              <>
                                {recentActivityMessageParts.left} {recentActivityMessageParts.arrow}{' '}
                                <span className="text-[14px] text-white/90 font-light">
                                  {recentActivityMessageParts.right}
                                </span>
                              </>
                            ) : recentActivityIcon === "receive" && recentActivityReceiveParts ? (
                              <>
                                {recentActivityReceiveParts.prefix}{" "}
                                <span className="text-[14px] text-[#16A34A] font-light">
                                  + {recentActivityReceiveParts.amount} {recentActivityReceiveParts.currency}
                                </span>
                                {recentActivityReceiveParts.suffix}
                              </>
                            ) : recentActivityIcon === "send" && recentActivitySendParts ? (
                              <>
                                {recentActivitySendParts.prefix}{" "}
                                <span className="text-[14px] text-red-300 font-light">
                                  - {recentActivitySendParts.amount} {recentActivitySendParts.currency}
                                </span>
                                {recentActivitySendParts.suffix}
                              </>
                            ) : (
                              recentActivityMessageParts.text
                            )}
                          </span>
                          <span className="hidden md:inline text-[14px] text-white/85 font-light">
                            {recentActivityMessageParts.isConversion ? (
                              <>
                                {recentActivityMessageParts.left} {recentActivityMessageParts.arrow}{" "}
                                <span className="text-[16px] text-white/90 font-light">
                                  {recentActivityMessageParts.right}
                                </span>
                              </>
                            ) : recentActivityIcon === "receive" && recentActivityReceiveParts ? (
                              <>
                                {recentActivityReceiveParts.prefix}{" "}
                                <span className="text-[15px] text-[#16A34A] font-light">
                                  + {recentActivityReceiveParts.amount} {recentActivityReceiveParts.currency}
                                </span>
                                {recentActivityReceiveParts.suffix}
                              </>
                            ) : recentActivityIcon === "send" && recentActivitySendParts ? (
                              <>
                                {recentActivitySendParts.prefix}{" "}
                                <span className="text-[15px] text-red-300 font-light">
                                  - {recentActivitySendParts.amount} {recentActivitySendParts.currency}
                                </span>
                                {recentActivitySendParts.suffix}
                              </>
                            ) : (
                              recentActivityMessage
                            )}
                          </span>
                        </div>
                        <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-[#1e2628]" />
                      </div>
                    ) : null}
                  </div>
                  {/* Barre des vues intégrées sur tablette */}
                  <div className={`hidden lg:hidden items-center justify-between gap-x-2 ${showDesktopStatementPanel ? '' : 'md:flex'}`}>
                    <span className="pl-0.5 text-[13px] font-light text-white/30 tracking-wide uppercase">
                      {t('ui_currencies_5e5bf1a8a1', 'Devises')}
                    </span>
                    <div className="flex items-center gap-x-2">
                    <WalletCurrencySelector
                      value=""
                      onChange={handleAddDevise}
                      triggerVariant="text"
                      triggerLabel={<span>+ {t('demo_trustlines_add', 'Ajouter une devise')}</span>}
                      buttonClassName="shrink-0 inline-flex items-center gap-1 text-[15px] font-normal text-white/55 hover:text-white/85 transition-colors px-3 py-1.5 rounded-lg -ml-1"
                      placeholder={t('ui_search_all_currencies_c5d6e7f8', 'Search currency...')}
                      excludeCodes={['USD', 'RLUSD', 'XRP']}
                      showQuickAdd={false}
                      closeSignal={activeAction}
                      walletLabel={walletLabel || null}
                      walletAddress={backendWalletAddress || null}
                      addedCurrencyCodes={addedCurrencyCodes}
                      fullscreenPortalTarget={
                        typeof document !== 'undefined' && isDesktopPanel
                          ? document.getElementById('wallet-desktop-inline-panel')
                          : null
                      }
                      fullscreen={true}
                    />
                    <div className="flex items-center justify-center px-1.5 pointer-events-none" aria-hidden>
                      <div className="w-px h-6 bg-white/10" />
                    </div>
                    <button
                      type="button"
                      onClick={handleOpenGlobalStatementPlain}
                      className="inline-flex shrink-0 items-center gap-1.5 text-[15px] font-normal text-white/55 hover:text-white/85 transition-colors px-3 py-1.5 rounded-lg"
                      title={
                        recentActivityMessage
                          ? recentActivityMessage
                          : t('ui_open_statement', 'Ouvrir le relevé des transactions')
                      }
                      aria-label={t('ui_open_statement', 'Ouvrir le relevé des transactions')}
                    >
                      <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <circle cx="12" cy="12" r="9" />
                        <polyline points="12 7 12 12 15.5 14.5" />
                      </svg>
                      <span>{t('ui_consult_global_statement_desktop', "Voir l'activité")}</span>
                    </button>
                    </div>
                  </div>
                  </div>{/* /activity-card-slide */}
                  </div>{/* /overflow-x-hidden clip */}
                </div>
              </>
              }
              onScroll={handleTokenListScroll}
              className="relative z-[1] touch-pan-y"
              style={isWideViewport ? undefined : { WebkitOverflowScrolling: 'touch' }}
            />
            </div>
            <div className={`hidden lg:flex flex-col min-h-0 border-l border-white/5 w-[230px] shrink-0 ${showDesktopStatementPanel ? 'md:flex md:max-lg:w-[132px]' : ''}`}>
              <WalletDashboardActionRow onAction={handleActionWithCsClose} vertical scrolled={tokenListScrolled} />
              <div className="border-t border-white/5 flex flex-col gap-1 px-5 py-5 md:max-lg:px-2 md:max-lg:py-3">
                <WalletCurrencySelector
                  value=""
                  onChange={handleAddDevise}
                  triggerVariant="text"
                  triggerLabel={
                    <span className="flex items-center gap-2">
                      <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                      <span>{t('demo_trustlines_add', 'Ajouter une devise')}</span>
                    </span>
                  }
                  buttonClassName="w-full flex items-center gap-2 text-base font-light text-white/45 hover:text-white/80 transition-colors px-3 py-2 rounded-lg md:max-lg:px-2 md:max-lg:text-sm"
                  placeholder={t('ui_search_all_currencies_c5d6e7f8', 'Search currency...')}
                  excludeCodes={['USD', 'RLUSD', 'XRP']}
                  showQuickAdd={false}
                  closeSignal={desktopCsNonce}
                  walletLabel={walletLabel || null}
                  walletAddress={backendWalletAddress || null}
                  addedCurrencyCodes={addedCurrencyCodes}
                  fullscreenPortalTarget={
                    typeof document !== 'undefined' && isDesktopPanel
                      ? document.getElementById('wallet-desktop-inline-panel')
                      : null
                  }
                  fullscreen={true}
                />
                <button
                  type="button"
                  onClick={() => { if (isDesktopPanel) setDesktopCsNonce(n => n + 1); handleOpenGlobalStatementPlain(); }}
                  className="w-full flex items-center gap-2 text-base font-light text-white/45 hover:text-white/80 transition-colors px-3 py-2 rounded-lg md:max-lg:px-2 md:max-lg:text-sm"
                  aria-label={t('ui_open_statement', 'Ouvrir le relevé des transactions')}
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <circle cx="12" cy="12" r="9" />
                    <polyline points="12 7 12 12 15.5 14.5" />
                  </svg>
                  <span>{t('ui_consult_global_statement_desktop', "Voir l'activité")}</span>
                </button>
                <div className="border-t border-white/5 mt-1 pt-1">
                  <WalletSettingsDropdown
                    position="inline-column"
                    isDesktopPanel={isDesktopPanel}
                    onOpen={() => setDesktopCsNonce(n => n + 1)}
                    onOpenInfo={handleOpenInfo}
                    onOpenXrplActivity={handleOpenXrplActivity}
                    onOpenSecurity={() => handleOpenDesktopSettingsPage('security')}
                    onOpenHelp={() => handleOpenDesktopSettingsPage('help')}
                    onOpenTerms={() => handleOpenDesktopSettingsPage('terms')}
                    preferredCurrency={preferredCurrency}
                    topCurrencies={prefTopCurrencies}
                    fawazCurrencies={prefFawazCurrencies}
                    fawazLoading={prefFawazLoading}
                    onLoadFawazCurrencies={prefLoadFawazCurrencies}
                    onPreferredCurrencyChange={setPreferredCurrency}
                    allowedCurrencyCodes={activeFiatCurrencyCodes}
                    setDesktopSettingsPage={setDesktopSettingsPage}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className={`lg:mr-[229px] ${showDesktopStatementPanel ? 'md:max-lg:mr-[131px]' : ''}`}>
          <WalletDashboardFooter
            scrolled={tokenListScrolled}
            onScan={
              !isDesktopPanel
                ? () => {
                    sendState.setQrScannerOpen?.(true);
                  }
                : null
            }
            addCurrencySlot={
              !isDesktopPanel ? (
                <div className="w-full"><WalletCurrencySelector
                  value=""
                  onChange={handleAddDevise}
                  triggerVariant="text"
                  triggerLabel={
                    <span className="flex flex-col items-center justify-center gap-[3px]">
                      <span className="text-[20px] font-light leading-none text-white/75 group-hover:text-white/90 transition-colors">+</span>
                      <span className="text-[14px] font-light tracking-wide leading-none text-white/55 group-hover:text-white/75 transition-colors">{t('ui_currencies_5e5bf1a8a1', 'Devises')}</span>
                    </span>
                  }
                  buttonClassName="w-full h-full flex flex-col items-center justify-center gap-[3px] transition-opacity hover:opacity-75 active:opacity-50 focus-visible:outline-none px-3 group"
                  buttonStyle={undefined}
                  placeholder={t('ui_search_all_currencies_c5d6e7f8', 'Search currency...')}
                  excludeCodes={['USD', 'RLUSD', 'XRP']}
                  showQuickAdd={false}
                  fullscreen={true}
                  walletLabel={walletLabel || null}
                  walletAddress={backendWalletAddress || null}
                  addedCurrencyCodes={addedCurrencyCodes}
                /></div>
              ) : null
            }
            onHistory={!isDesktopPanel ? handleOpenGlobalStatementPlain : null}
          />
          </div>
          {!isDesktopPanel ? (
            <WalletMobileModals
              {...modalProps}
              signTransaction={signTransactionWithProgress}
              showSaveAddressPrompt={sendState.showSaveAddressPrompt}
              setShowSaveAddressPrompt={sendState.setShowSaveAddressPrompt}
              addressToSave={sendState.addressToSave}
              setAddressToSave={sendState.setAddressToSave}
              saveAddress={sendState.saveAddress}
            />
          ) : null}
        </div>

        {isDesktopPanel ? (
          <WalletDesktopModals
            {...inlineFlags}
            {...modalProps}
            wallet={wallet}
            signTransaction={signTransactionWithProgress}
            setDesktopSettingsPage={setDesktopSettingsPage}
          />
        ) : null}
      </div>
      <TransactionProgressModal
        visible={txProgress.visible}
        status={txProgress.status}
        actionLabel={txProgress.actionLabel}
        actionKey={txProgress.actionKey}
        errorMessage={txProgress.errorMessage}
        details={txProgress.details}
        autoCloseMs={
          txProgress.actionKey === 'wallet:convert'
            ? 1600
            : txProgress.actionKey === 'wallet:send' || txProgress.actionKey === 'moonpay:sell'
              ? 2000
              : null
        }
        onClose={handleTxProgressClose}
      />
      <WalletToastOverlay
        toasts={toasts}
        confirmState={confirmState}
        dismissToast={dismissToast}
        resolveConfirm={resolveConfirm}
      />
      {recentSummaryOpen && recentActivityMovement ? (
        <GlobalStatement
          detailOnly
          initialDetailMovement={recentActivityMovement}
          tokens={displayTokensWithCurrencyLines || augmentedTokens}
          walletAddress={wallet}
          isPreviewMode={false}
          noticeVariant="preview"
          variant="full"
          usdRates={usdRates}
          preferredCurrency={preferredCurrency}
          rlusdPerUnitRates={rlusdPerUnitRates}
          movements={[recentActivityMovement]}
          movementsLoading={false}
          movementsError={null}
          onClose={() => setRecentSummaryOpen(false)}
          onViewCurrency={null}
          toast={toast}
        />
      ) : null}
    </>
  );
}
