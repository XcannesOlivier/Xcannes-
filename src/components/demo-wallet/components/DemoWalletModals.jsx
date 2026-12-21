/**
 * DemoWalletModals — all modal orchestration for the demo wallet.
 *
 * Groups DemoWalletInfoModal, SendModal, PayreqModal, ReceiveModal,
 * SwapModal, CashModal, StatementModals and QRScanner into a single
 * render-slot so that DemoWalletDashboard stays focused on state logic.
 */

import { useMemo } from "react";
import DemoWalletDashboardSendModal from "../modals/DemoWalletDashboardSendModal";
import DemoWalletDashboardPayreqModal from "../modals/DemoWalletDashboardPayreqModal";
import DemoWalletDashboardSendChoiceModal from "../modals/DemoWalletDashboardSendChoiceModal";
import DemoWalletDashboardReceiveModal from "../modals/DemoWalletDashboardReceiveModal";
import DemoWalletDashboardSwapModal from "../modals/DemoWalletDashboardSwapModal";
import DemoWalletDashboardCashModal from "../modals/DemoWalletDashboardCashModal";
import DemoWalletDashboardStatementModals from "../modals/DemoWalletDashboardStatementModals";
import DemoWalletInfoModal from "../modals/DemoWalletInfoModal";
import DemoWalletScanPage from "./DemoWalletScanPage";
import { DEMO_FAUX_PAYREQ_EXAMPLE } from "../utils/demoWalletHelpers";
import { DEMO_COUNTERPARTIES, DEMO_EXTERNAL_RECIPIENTS } from "../DemoWalletModel";

import { DEMO_PRIMARY_RECIPIENT_ADDRESS, getDemoRecipientName } from "../locales/demoRecipientNames";

export default function DemoWalletModals({
  locale,
  // Info modal
  walletInfoOpen,
  setWalletInfoOpen,
  // Send modal
  activeAction,
  guidedEntry,
  setActiveAction,
  hasPayreq,
  setSendPaymentRequest,
  selectableTokens,
  selectedSendToken,
  sendFxInfo,
  setSendAssetKey,
  sendAmount,
  setSendAmount,
  selectLabelByAssetKey,
  selectLabelRightByAssetKey,
  selectIconByAssetKey,
  selectLabelMobileByAssetKey,
  demoSavedAddresses,
  sendDestination,
  setSendDestination,
  handleSendSubmit,
  sendProcessing,
  // Payreq modal
  sendPaymentRequest,
  // Receive modal
  wallet,
  receiveAccounts,
  activeWalletId,
  onSwitchReceiveAccount,
  requestAmount,
  setRequestAmount,
  requestCurrency,
  setRequestCurrency,
  allocationSummary,
  requestMemo,
  setRequestMemo,
  rlusdPerUnitRates,
  // Swap modal
  currencyLines,
  swapCurrencyOptions,
  convertBaseCurrency,
  setConvertBaseCurrency,
  convertQuoteCurrency,
  setConvertQuoteCurrency,
  convertAmount,
  setConvertAmount,
  handleDemoConvert,
  convertProcessing,
  // Cash modal
  walletContextLabel,
  handleDemoBuy,
  handleDemoSell,
  cashModalTab,
  cashAvailableUsd,
  setCashModalTab,
  // Statement modals
  previewGlobalMovements,
  previewCurrencyTransactions,
  effectiveUsdPerUnitRates,
  highlightTransactionId,
  showGlobalStatement,
  setShowGlobalStatement,
  showCurrencyStatement,
  setShowCurrencyStatement,
  selectedStatementToken,
  setSelectedStatementToken,
  statementBalance,
  usdTotal,
  globalStatementTokens,
  // QR Scanner
  qrScannerOpen,
  handleDemoQrScan,
  setQrScannerOpen,
}) {
  const sendRecipients = useMemo(() => {
    const excludedAddresses = new Set(
      [...receiveAccounts, ...DEMO_COUNTERPARTIES, ...DEMO_EXTERNAL_RECIPIENTS].map(({ address }) => address),
    );
    return [
      ...receiveAccounts.map((account) => ({ ...account, internal: true })),
      ...DEMO_EXTERNAL_RECIPIENTS.map((recipient) =>
        recipient.address === DEMO_PRIMARY_RECIPIENT_ADDRESS
          ? { ...recipient, label: getDemoRecipientName(locale) }
          : recipient,
      ),
      ...demoSavedAddresses.filter((entry) => !excludedAddresses.has(entry?.address)),
    ];
  }, [receiveAccounts, demoSavedAddresses, locale]);

  return (
    <>
      <DemoWalletDashboardSendChoiceModal
        open={activeAction === "sendChoice"}
        initialView={guidedEntry === "payRequest" ? "payreq" : guidedEntry === "sendRecipient" ? "quickscan" : null}
        onClose={() => setActiveAction(null)}
        accountLabel={walletContextLabel}
        savedAddresses={sendRecipients}
        walletAddress={wallet}
        onChooseSimpleSend={(destination = "") => {
          if (destination) setSendDestination(destination);
          setSendPaymentRequest(null);
          setActiveAction("send");
        }}
        onChoosePayRequest={handleDemoQrScan}
      />

      <DemoWalletInfoModal
        isOpen={walletInfoOpen}
        onClose={() => setWalletInfoOpen(false)}
        isPreviewMode={true}
      />

      <DemoWalletDashboardSendModal
        open={activeAction === "send" && !hasPayreq}
        onClose={() => {
          setActiveAction(null);
          setSendPaymentRequest(null);
        }}
        onBackToChoice={() => setActiveAction("sendChoice")}
        walletAddress={wallet}
        accountLabel={walletContextLabel}
        augmentedTokens={selectableTokens}
        selectedSendToken={selectedSendToken}
        unallocatedUsd={allocationSummary.unallocatedRlusd}
        sendFxInfo={sendFxInfo}
        setSendAssetKey={setSendAssetKey}
        sendAmount={sendAmount}
        setSendAmount={setSendAmount}
        selectLabelRightByAssetKey={selectLabelRightByAssetKey}
        selectIconByAssetKey={selectIconByAssetKey}
        savedAddresses={sendRecipients}
        sendDestination={sendDestination}
        setSendDestination={setSendDestination}
        handleSendSubmit={handleSendSubmit}
        sendProcessing={sendProcessing}
      />

      <DemoWalletDashboardPayreqModal
        open={activeAction === "send" && hasPayreq}
        onClose={() => {
          setActiveAction(null);
          setSendPaymentRequest(null);
        }}
        accountLabel={walletContextLabel}
        walletAddress={wallet}
        selectedSendToken={selectedSendToken}
        unallocatedUsd={allocationSummary.unallocatedRlusd}
        sendFxInfo={sendFxInfo}
        sendPaymentRequest={sendPaymentRequest}
        sendDestination={sendDestination}
        sendAmount={sendAmount}
        sendProcessing={sendProcessing}
        handleSendSubmit={handleSendSubmit}
        savedAddresses={sendRecipients}
        enableSaveAddress={true}
      />

      <DemoWalletDashboardReceiveModal
        open={activeAction === "receive"}
        initialView={guidedEntry === "receiveAddress" ? "share" : guidedEntry === "receiveRequest" ? "request" : "choice"}
        receiveAccounts={receiveAccounts}
        activeWalletId={activeWalletId}
        onSwitchReceiveAccount={onSwitchReceiveAccount}
        onClose={() => setActiveAction(null)}
        isPreviewMode={true}
        noticeVariant="demo"
        accountLabel={walletContextLabel}
        wallet={wallet}
        handleCopyAddress={async () => {
          try {
            await navigator.clipboard.writeText(wallet);
          } catch {
            // noop
          }
        }}
        requestAmount={requestAmount}
        setRequestAmount={setRequestAmount}
        requestCurrency={requestCurrency}
        setRequestCurrency={setRequestCurrency}
        unallocatedUsd={allocationSummary?.unallocatedRlusd ?? 0}
        selectLabelByCurrency={selectLabelByAssetKey}
        selectLabelRightByCurrency={selectLabelRightByAssetKey}
        selectIconByCurrency={selectIconByAssetKey}
        selectLabelMobileByCurrency={selectLabelMobileByAssetKey}
        augmentedTokens={selectableTokens}
        requestMemo={requestMemo}
        setRequestMemo={setRequestMemo}
      />

      <DemoWalletDashboardSwapModal
        open={activeAction === "swap"}
        onClose={() => setActiveAction(null)}
        walletLabel={walletContextLabel}
        currencyLines={currencyLines}
        swapCurrencyOptions={swapCurrencyOptions}
        convertBaseCurrency={convertBaseCurrency}
        setConvertBaseCurrency={setConvertBaseCurrency}
        convertQuoteCurrency={convertQuoteCurrency}
        setConvertQuoteCurrency={setConvertQuoteCurrency}
        convertAmount={convertAmount}
        setConvertAmount={setConvertAmount}
        selectIconByCurrency={selectIconByAssetKey}
        handleDemoConvert={handleDemoConvert}
        convertProcessing={convertProcessing}
        rlusdPerUnitRates={rlusdPerUnitRates}
      />

      <DemoWalletDashboardCashModal
        open={activeAction === "cash"}
        onClose={() => setActiveAction(null)}
        walletLabel={walletContextLabel}
        availableUsd={cashAvailableUsd}
        onDemoBuy={handleDemoBuy}
        onDemoSell={handleDemoSell}
        cashModalTab={cashModalTab}
        setCashModalTab={setCashModalTab}
        availableTokens={selectableTokens}
        rlusdPerUnitRates={rlusdPerUnitRates}
        selectLabelRightByCurrency={selectLabelRightByAssetKey}
        selectIconByCurrency={selectIconByAssetKey}
      />

      <DemoWalletDashboardStatementModals
        augmentedTokens={selectableTokens}
        wallet={wallet}
        walletDisplayLabel={walletContextLabel}
        noticeVariant="demo"
        previewGlobalMovements={previewGlobalMovements}
        previewCurrencyTransactions={previewCurrencyTransactions}
        usdRates={effectiveUsdPerUnitRates}
        highlightTransactionId={highlightTransactionId}
        showGlobalStatement={showGlobalStatement}
        setShowGlobalStatement={setShowGlobalStatement}
        showCurrencyStatement={showCurrencyStatement}
        setShowCurrencyStatement={setShowCurrencyStatement}
        selectedStatementToken={selectedStatementToken}
        setSelectedStatementToken={setSelectedStatementToken}
        statementBalance={statementBalance}
        statementTotalBalanceUsd={usdTotal}
        globalStatementTokens={globalStatementTokens}
      />

      {qrScannerOpen && (
        <DemoWalletScanPage
          onClose={() => setQrScannerOpen(false)}
          onSimulate={() => handleDemoQrScan(DEMO_FAUX_PAYREQ_EXAMPLE)}
        />
      )}
    </>
  );
}
