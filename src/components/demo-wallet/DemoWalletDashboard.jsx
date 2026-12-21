"use client";

import { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/router";
import { useTranslation } from "next-i18next";
import {
  buildDefaultDemoState,
  getWalletAddress,
  migrateDemoState,
  walletUsdTotal,
} from "./DemoWalletModel";
import DemoWalletHeader from "./components/DemoWalletHeader";
import DemoWalletActionBar from "./components/DemoWalletActionBar";
import DemoWalletTokenList from "./components/DemoWalletTokenList";
import DemoWalletFooter from "./components/DemoWalletFooter";
import DemoRecentActivity from "./components/DemoRecentActivity";
import DemoStatementDetail from "./statements/DemoStatementDetail";
import { describeDemoGlobalMovement } from "./statements/DemoGlobalMovementRow";
import styles from "./DemoWalletFrame.module.css";
import { DemoWalletPageContext } from "./components/DemoWalletPortal";
import DemoWalletModals from "./components/DemoWalletModals";
import { useDemoSendForm } from "./hooks/useDemoSendForm";
import { useDemoPaymentRequestForm } from "./hooks/useDemoPaymentRequestForm";
import { useDemoPaymentRequestScanner } from "./hooks/useDemoPaymentRequestScanner";
import { lockBodyScroll } from "@/utils/bodyScrollLock";
import { useDemoConvertForm } from "./hooks/useDemoConvertForm";
import { useDemoSavedAddresses } from "./hooks/useDemoSavedAddresses";
import { useDemoRates } from "./hooks/useDemoRates";
import { useDemoActions } from "./hooks/useDemoActions";
import { useDemoTokens, renderDemoTokenIcon } from "./hooks/useDemoTokens";
import { useDemoStatementData } from "./hooks/useDemoStatementData";
import { getDemoWalletDisplayLabel } from "./locales/demoAccountLabels";
import { computeSpreadQuote } from "./utils/demoWalletSpread";
import {
  DEMO_SAVED_ADDRESSES_STORAGE_KEY,
  DEMO_STATE_STORAGE_KEY,
  isValidDemoState,
  needsDemoStateMigration,
} from "./utils/demoWalletHelpers";


export default function DemoWalletDashboard({
  navigationRef,
  defaultWalletId = "A",
  demoReferenceTime,
  demoState,
  setDemoState,
  allowBackgroundScrollOnMobile = false,
  previewOnly = false,
  fullscreenControl,
}) {
  const { t } = useTranslation("common");
  const router = useRouter();
  const locale = router?.locale || "en";

  const resolvedDefaultWalletId = defaultWalletId;
  const [localState, setLocalState] = useState(() => buildDefaultDemoState(demoReferenceTime));
  const [isHydrated, setIsHydrated] = useState(false);
  const isExternalState = demoState && typeof setDemoState === "function";
  const state = isExternalState ? demoState : localState;
  const setState = isExternalState ? setDemoState : setLocalState;
  const [activeWalletId, setActiveWalletId] = useState(resolvedDefaultWalletId);
  const [activeAction, setActiveAction] = useState(null); // sendChoice | send | receive | swap | cash | null
  const [guidedEntry, setGuidedEntry] = useState(null);
  const dashboardRef = useRef(null);
  const [cashModalTab, setCashModalTab] = useState("choice");
  const [showGlobalStatement, setShowGlobalStatement] = useState(false);
  const [showCurrencyStatement, setShowCurrencyStatement] = useState(false);
  const [walletInfoOpen, setWalletInfoOpen] = useState(false);
  const [setupProgress, setSetupProgress] = useState(null);

  const [preferredCurrency, setPreferredCurrency] = useState("USD");
  const [selectedStatementToken, setSelectedStatementToken] = useState(null);
  const [recentDetail, setRecentDetail] = useState(null);
  const [recentDetailOpen, setRecentDetailOpen] = useState(false);
  const [portalTarget, setPortalTarget] = useState(null);
  const [pageRevision, setPageRevision] = useState(0);
  const currentPageRevision = useRef(pageRevision);
  const [tokenListScrolled, setTokenListScrolled] = useState(false);

  const activeWallet = state.wallets[activeWalletId];
  const walletContextLabel =
    getDemoWalletDisplayLabel(activeWallet, locale) ||
    `${t("demo_wallet_label", "Wallet")} ${activeWalletId}`;
  const wallet = getWalletAddress(state, activeWalletId);
  const prevActiveActionRef = useRef(activeAction);

  const { savedAddresses: demoSavedAddresses, saveAddress: saveDemoAddress } =
    useDemoSavedAddresses(DEMO_SAVED_ADDRESSES_STORAGE_KEY);

  useEffect(() => {
    if (isExternalState) return;
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(DEMO_STATE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (isValidDemoState(parsed)) setState(migrateDemoState(parsed));
      }
    } catch (err) {
      console.warn("[demo-wallet] failed to load persisted state:", err);
    } finally {
      setIsHydrated(true);
    }
  }, [isExternalState, setState]);

  useEffect(() => {
    if (isExternalState) return;
    if (!isHydrated) return;
    if (!needsDemoStateMigration(state)) return;
    setState((prev) => migrateDemoState(prev));
  }, [isExternalState, isHydrated, setState, state]);

  useEffect(() => {
    if (isExternalState) return;
    if (!isHydrated) return;
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(
        DEMO_STATE_STORAGE_KEY,
        JSON.stringify(state),
      );
    } catch (err) {
      console.warn("[demo-wallet] failed to persist state:", err);
    }
  }, [isExternalState, isHydrated, state]);

  const {
    sendTab,
    setSendTab,
    sendAssetKey,
    setSendAssetKey,
    sendDestination,
    setSendDestination,
    sendAmount,
    setSendAmount,
    sendProcessing,
    setSendProcessing,
    sendPaymentRequest,
    setSendPaymentRequest,
  } = useDemoSendForm({
    defaultSendTab: "manual",
    defaultSendAssetKey: "RLUSD",
  });
  const hasPayreq = Boolean(sendPaymentRequest);

  const {
    requestAmount,
    setRequestAmount,
    requestCurrency,
    setRequestCurrency,
    requestMemo,
    setRequestMemo,
  } = useDemoPaymentRequestForm({
    defaultCurrency: "RLUSD",
  });

  const {
    convertBaseCurrency,
    setConvertBaseCurrency,
    convertQuoteCurrency,
    setConvertQuoteCurrency,
    convertAmount,
    setConvertAmount,
    convertProcessing,
    setConvertProcessing,
  } = useDemoConvertForm({
    defaultBaseCurrency: "USD",
    defaultQuoteCurrency: "EUR",
  });

  useEffect(() => {
    const prevAction = prevActiveActionRef.current;
    if ((prevAction && !activeAction) || (prevAction === "sendChoice" && activeAction === "send")) {
      setGuidedEntry(null);
    }
    if (prevAction === "send" && activeAction !== "send") {
      setSendTab("manual");
      setSendAssetKey("RLUSD");
      setSendAmount("");
      setSendDestination("");
      setSendPaymentRequest(null);
    }
    if (prevAction === "receive" && activeAction !== "receive") {
      setRequestAmount("");
      setRequestCurrency("RLUSD");
      setRequestMemo("");
    }
    if (prevAction === "swap" && activeAction !== "swap") {
      setConvertBaseCurrency("USD");
      setConvertQuoteCurrency("EUR");
      setConvertAmount("");
    }
    prevActiveActionRef.current = activeAction;
  }, [
    activeAction,
    setConvertAmount,
    setConvertBaseCurrency,
    setConvertQuoteCurrency,
    setRequestAmount,
    setRequestCurrency,
    setRequestMemo,
    setSendAmount,
    setSendAssetKey,
    setSendDestination,
    setSendPaymentRequest,
    setSendTab,
  ]);

  useImperativeHandle(navigationRef, () => ({
    open(destination) {
      const root = dashboardRef.current;
      if (previewOnly || !root?.getClientRects().length) return false;
      if (destination === "globalStatement") {
        setShowGlobalStatement(true);
        return true;
      }
      if (destination === "settings" || destination === "currencyPicker" || destination === "currencyStatement") {
        const control = root.querySelector(`[data-demo-navigation="${destination}"]`);
        if (!control) return false;
        if (control.getAttribute("aria-expanded") !== "true") control.click();
        return true;
      }
      switch (destination) {
        case "payRequest":
        case "sendRecipient":
          setSendTab("manual");
          setGuidedEntry(destination);
          setActiveAction("sendChoice");
          return true;
        case "receiveAddress":
        case "receiveRequest":
          setGuidedEntry(destination);
          setActiveAction("receive");
          return true;
        case "convert":
          setActiveAction("swap");
          return true;
        case "buy":
        case "sell":
          setCashModalTab(destination);
          setActiveAction("cash");
          return true;
        default:
          return false;
      }
    },
  }));

  // ── Business-logic hooks ──────────────────────────────────────
  const rlusdPerUnitRates = useDemoRates(state.wallets);

  const {
    currencyOrderIndex,
    allocationSummary,
    tokens,
    augmentedTokens,
    globalStatementTokens,
    selectableTokens,
    selectLabelByAssetKey,
    selectLabelRightByAssetKey,
    selectLabelMobileByAssetKey,
    selectIconByAssetKey,
    currencyLines,
    swapCurrencyOptions,
  } = useDemoTokens({
    activeWallet,
    effectiveUsdPerUnitRates: rlusdPerUnitRates,
    rlusdPerUnitRates,
    locale,
  });

  const {
    recordStatementHighlight,
    previewGlobalMovements,
    previewCurrencyTransactions,
    statementBalance,
    highlightTransactionId,
  } = useDemoStatementData({
    state,
    activeWalletId,
    activeWallet,
    demoSavedAddresses,
    rlusdPerUnitRates,
    selectedStatementToken,
  });

  const usdTotal = useMemo(
    () => walletUsdTotal(activeWallet),
    [activeWallet],
  );

  const preferredUsdPerUnit = useMemo(() => {
    const code = String(preferredCurrency || "USD").toUpperCase();
    const rate = Number(rlusdPerUnitRates?.[code]);
    return Number.isFinite(rate) && rate > 0 ? rate : 1;
  }, [rlusdPerUnitRates, preferredCurrency]);

  const displayCurrency = String(preferredCurrency || "USD").toUpperCase();
  const displayTotal = usdTotal / preferredUsdPerUnit;

  const walletAddresses = useMemo(() => {
    return Object.values(state?.wallets || {}).map((w) => ({
      id: w?.id,
      label: getDemoWalletDisplayLabel(w, locale),
      address: w?.address,
    }));
  }, [state?.wallets, locale]);

  useEffect(() => {
    const upper = String(requestCurrency || "").toUpperCase();
    if (upper === "USD") setRequestCurrency("RLUSD");
  }, [requestCurrency, setRequestCurrency]);

  const selectedSendToken = useMemo(() => {
    if (!selectableTokens.length) return null;
    return (
      selectableTokens.find((token) => token.key === sendAssetKey) ||
      selectableTokens[0]
    );
  }, [selectableTokens, sendAssetKey]);

  useEffect(() => {
    if (!selectedSendToken) return;
    if (!sendAssetKey) setSendAssetKey(selectedSendToken.key);
  }, [selectedSendToken, sendAssetKey, setSendAssetKey]);

  const sendFxInfo = useMemo(() => {
    if (!selectedSendToken) return null;
    const amountFx = Number.parseFloat(sendAmount || "0");
    if (!Number.isFinite(amountFx) || amountFx <= 0) return null;

    const code = String(selectedSendToken.currency || "").toUpperCase();
    const isFxSend =
      selectedSendToken?.isTrustlineOnly && code !== "RLUSD";
    if (!isFxSend) return null;

    const rlusdPerUnit = Number(rlusdPerUnitRates?.[code] || 0);
    if (!Number.isFinite(rlusdPerUnit) || rlusdPerUnit <= 0) return null;

    const paymentRlusd = amountFx * rlusdPerUnit;
    const spread = computeSpreadQuote({
      base: code,
      quote: "RLUSD",
      amountRlusd: paymentRlusd,
    });
    const spreadFeeRlusd = Number(spread?.spreadFeeRlusd || 0);

    return {
      currency: code,
      fxSource: "DEMO",
      rlusdPerUnit,
      amountFx,
      paymentRlusd,
      spreadFeeRlusd,
      spreadTier: spread?.tier || null,
      spreadPercentTotal:
        spread?.isFx && Number.isFinite(Number(spread?.spreadFraction))
          ? Number(spread.spreadFraction) * 100
          : 0,
    };
  }, [rlusdPerUnitRates, selectedSendToken, sendAmount]);

  const {
    handleSendSubmit,
    handleDemoConvert,
    handleDemoBuy,
    handleDemoSell,
  } = useDemoActions({
    state,
    setState,
    activeWalletId,
    walletAddress: wallet,
    effectiveUsdPerUnitRates: rlusdPerUnitRates,
    recordStatementHighlight,
    selectedSendToken,
    sendAmount,
    sendDestination,
    setSendDestination,
    sendPaymentRequest,
    setSendProcessing,
    setSendPaymentRequest,
    setActiveAction,
    demoSavedAddresses,
    saveDemoAddress,
    convertBaseCurrency,
    convertQuoteCurrency,
    convertAmount,
    setConvertProcessing,
  });

  const { qrScannerOpen, setQrScannerOpen, handlePaymentRequestScan } =
    useDemoPaymentRequestScanner({
      augmentedTokens,
      setSendDestination,
      setSendAmount,
      setSendAssetKey,
      setSendTab,
      setSendPaymentRequest,
    });
  const shouldLockBodyScroll = Boolean(
    !previewOnly &&
    !allowBackgroundScrollOnMobile &&
    (activeAction ||
      showGlobalStatement ||
      recentDetailOpen ||
      showCurrencyStatement ||
      walletInfoOpen ||
      qrScannerOpen),
  );

  const handleDemoQrScan = useCallback(
    (data) => {
      // Keep scan results inside the demo form.
      const accepted = handlePaymentRequestScan(data);
      setQrScannerOpen(false);
      if (accepted) setActiveAction("send");
    },
    [handlePaymentRequestScan, setActiveAction, setQrScannerOpen],
  );

  useEffect(() => {
    if (!shouldLockBodyScroll) return;
    return lockBodyScroll();
  }, [shouldLockBodyScroll]);

  const resetOpenPages = useCallback(() => {
    setActiveAction(null);
    setGuidedEntry(null);
    setShowGlobalStatement(false);
    setShowCurrencyStatement(false);
    setWalletInfoOpen(false);
    setRecentDetailOpen(false);
    setQrScannerOpen(false);
  }, [setQrScannerOpen]);

  const closePages = useCallback(() => {
    // Ignore a delayed swipe completion after another close has already reset these pages.
    if (currentPageRevision.current !== pageRevision) return;
    currentPageRevision.current += 1;
    resetOpenPages();
    setPageRevision(currentPageRevision.current);
  }, [pageRevision, resetOpenPages]);
  const pageContext = useMemo(() => ({ portalTarget, closePages }), [portalTarget, closePages]);

  useEffect(() => {
    if (previewOnly) resetOpenPages();
  }, [previewOnly, resetOpenPages]);

  useLayoutEffect(() => {
    if (pageRevision) dashboardRef.current?.focus({ preventScroll: true });
  }, [pageRevision]);

  const previewInert = previewOnly ? "" : undefined;

  return (
    <div
      ref={dashboardRef}
      tabIndex={-1}
      className="w-full h-full min-h-0 flex justify-center demo-wallet-tooltip-scope demo-wallet-demo-scope"
      onClickCapture={previewOnly ? (event) => {
        if (!(event.target instanceof Element) || !event.target.closest("[inert]")) return;
        event.preventDefault();
        event.stopPropagation();
      } : undefined}
    >
      <div className="w-full max-w-[410px] h-full min-h-0">
        <div className={`h-full min-h-0 overflow-hidden flex flex-col rounded-b-[28px] ring-1 ring-white/[0.06] shadow-[0_20px_60px_rgba(0,0,0,0.55)] relative font-montserrat text-white ${styles.frame}`} onPointerDownCapture={(event) => {
          if (event.pointerType === "mouse") event.currentTarget.dataset.demoMouse = "";
          else delete event.currentTarget.dataset.demoMouse;
        }}>
          <DemoWalletPageContext.Provider value={pageContext}>
            <div className="relative flex min-h-0 flex-1 flex-col bg-[#0b0f10]">
              {/* Header */}
              <DemoWalletHeader
                fullscreenControl={fullscreenControl}
                previewOnly={previewOnly}
                pageRevision={pageRevision}
                locale={locale}
                displayAmount={displayTotal}
                displayCurrency={displayCurrency}
                totalInRlusd={usdTotal}
                walletContextLabel={walletContextLabel}
                wallet={wallet}
                onOpenInfo={() => setWalletInfoOpen(true)}
                preferredCurrency={preferredCurrency}
                onPreferredCurrencyChange={setPreferredCurrency}
                walletAddresses={walletAddresses}
                activeWalletId={activeWalletId}
                onSwitchWallet={setActiveWalletId}
                onSelectDemoAccount={() => {
                  setActiveWalletId("B");
                  setSetupProgress((progress) => progress ?? 0);
                }}
                setupProgress={setupProgress}
                onAdvanceSetup={() => setSetupProgress((progress) => Math.min(progress + 1, 2))}
              />

              {/* Mobile content area */}
              <div inert={previewInert} className="relative flex min-h-0 flex-1 flex-col pb-[20px]">
                <div className="pointer-events-none absolute inset-x-0 top-0 z-[8] bg-[#0b0f10]">
                  <div className="pointer-events-auto">
                    <DemoWalletActionBar
                      setSendTab={setSendTab}
                      setActiveAction={setActiveAction}
                      setCashModalTab={setCashModalTab}
                      scrolled={tokenListScrolled}
                    />
                  </div>
                </div>

                <DemoWalletTokenList
                  onScroll={(event) => setTokenListScrolled(event.currentTarget.scrollTop > 2)}
                  locale={locale}
                  tokens={tokens}
                  augmentedTokens={augmentedTokens}
                  renderDemoTokenIcon={renderDemoTokenIcon}
                  setSelectedStatementToken={setSelectedStatementToken}
                  setShowGlobalStatement={setShowGlobalStatement}
                  setShowCurrencyStatement={setShowCurrencyStatement}
                  headerTitle={
                    <DemoRecentActivity
                      movement={previewGlobalMovements[0]}
                      locale={locale}
                      onOpen={(movement) => {
                        const type = movement.kind === "CONVERSION" ? "conversion" : movement.direction === "receive" ? "credit" : "debit";
                        const { detail } = describeDemoGlobalMovement(movement, type, locale, t, rlusdPerUnitRates, {
                          status: t("ui_status_confirmed", "Confirmé"),
                        });
                        setRecentDetail(detail);
                        setRecentDetailOpen(true);
                      }}
                    />
                  }
                />
              </div>

              <div inert={previewInert} className="absolute inset-x-0 bottom-0 z-30">
                <DemoWalletFooter
                  key={`${previewOnly}-${pageRevision}`}
                  heldCurrencies={new Set(currencyLines.map(({ currencyCode }) => currencyCode))}
                  walletLabel={walletContextLabel}
                  walletAddress={wallet}
                  onAddCurrency={(code) => {
                    setConvertQuoteCurrency(code);
                    setActiveAction("swap");
                  }}
                  onScan={() => setQrScannerOpen(true)}
                  onHistory={() => setShowGlobalStatement(true)}
                />
              </div>
            </div>

            {!previewOnly && (
              <>
                <div ref={setPortalTarget} className={`absolute inset-0 z-[10000] pointer-events-none ${styles.portal}`}>
                  <DemoWalletModals
                    locale={locale}
                    key={pageRevision}
                    walletInfoOpen={walletInfoOpen}
                    setWalletInfoOpen={setWalletInfoOpen}
                    activeAction={activeAction}
                    guidedEntry={guidedEntry}
                    setActiveAction={setActiveAction}
                    hasPayreq={hasPayreq}
                    setSendPaymentRequest={setSendPaymentRequest}
                    selectableTokens={selectableTokens}
                    selectedSendToken={selectedSendToken}
                    sendFxInfo={sendFxInfo}
                    setSendAssetKey={setSendAssetKey}
                    sendAmount={sendAmount}
                    setSendAmount={setSendAmount}
                    selectLabelByAssetKey={selectLabelByAssetKey}
                    selectLabelRightByAssetKey={selectLabelRightByAssetKey}
                    selectIconByAssetKey={selectIconByAssetKey}
                    selectLabelMobileByAssetKey={selectLabelMobileByAssetKey}
                    demoSavedAddresses={demoSavedAddresses}
                    sendDestination={sendDestination}
                    setSendDestination={setSendDestination}
                    handleSendSubmit={handleSendSubmit}
                    sendProcessing={sendProcessing}
                    sendPaymentRequest={sendPaymentRequest}
                    wallet={wallet}
                    receiveAccounts={walletAddresses}
                    activeWalletId={activeWalletId}
                    onSwitchReceiveAccount={setActiveWalletId}
                    requestAmount={requestAmount}
                    setRequestAmount={setRequestAmount}
                    requestCurrency={requestCurrency}
                    setRequestCurrency={setRequestCurrency}
                    allocationSummary={allocationSummary}
                    requestMemo={requestMemo}
                    setRequestMemo={setRequestMemo}
                    rlusdPerUnitRates={rlusdPerUnitRates}
                    currencyLines={currencyLines}
                    swapCurrencyOptions={swapCurrencyOptions}
                    convertBaseCurrency={convertBaseCurrency}
                    setConvertBaseCurrency={setConvertBaseCurrency}
                    convertQuoteCurrency={convertQuoteCurrency}
                    setConvertQuoteCurrency={setConvertQuoteCurrency}
                    convertAmount={convertAmount}
                    setConvertAmount={setConvertAmount}
                    handleDemoConvert={handleDemoConvert}
                    convertProcessing={convertProcessing}
                    walletContextLabel={walletContextLabel}
                    handleDemoBuy={handleDemoBuy}
                    handleDemoSell={handleDemoSell}
                    cashAvailableUsd={allocationSummary.unallocatedRlusd}
                    cashModalTab={cashModalTab}
                    setCashModalTab={setCashModalTab}
                    previewGlobalMovements={previewGlobalMovements}
                    previewCurrencyTransactions={previewCurrencyTransactions}
                    effectiveUsdPerUnitRates={rlusdPerUnitRates}
                    highlightTransactionId={highlightTransactionId}
                    showGlobalStatement={showGlobalStatement}
                    setShowGlobalStatement={setShowGlobalStatement}
                    showCurrencyStatement={showCurrencyStatement}
                    setShowCurrencyStatement={setShowCurrencyStatement}
                    selectedStatementToken={selectedStatementToken}
                    setSelectedStatementToken={setSelectedStatementToken}
                    statementBalance={statementBalance}
                    usdTotal={usdTotal}
                    globalStatementTokens={globalStatementTokens}
                    qrScannerOpen={qrScannerOpen}
                    handleDemoQrScan={handleDemoQrScan}
                    setQrScannerOpen={setQrScannerOpen}
                  />
                </div>
                <DemoStatementDetail
                  key={`${pageRevision}-${recentDetail?.id}`}
                  transaction={recentDetail}
                  open={recentDetailOpen}
                  onClose={() => setRecentDetailOpen(false)}
                  name={walletContextLabel}
                  address={wallet}
                  background="bg-xcannes-surface-demo"
                />
              </>
            )}
          </DemoWalletPageContext.Provider>
        </div>
      </div>
    </div>
  );
}
