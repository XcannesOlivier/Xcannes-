"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslation } from "next-i18next";
import { useModalTransition } from "@/hooks/useModalTransition";
import DemoAccountPill from "../components/DemoAccountPill";
import { DemoSwipeFade, useDemoDismissSurface } from "../components/DemoDismissControls";
import DemoHomeIndicator from "../components/DemoHomeIndicator";
import DemoTransactionProgress from "./DemoTransactionProgress";
import { useDemoWalletPortal } from "../components/DemoWalletPortal";
import { formatAmountWithSymbol, getDisplayCurrencyCode } from "../demoWalletDashboardConfig";
import useDemoVisibleFrame from "../hooks/useDemoVisibleFrame";
import styles from "./DemoPayreqSummary.module.css";

const enabledButtonStyle = {
  background: "linear-gradient(180deg, #f5a623 0%, #d98c0f 100%)",
  boxShadow: "0 22px 42px rgba(0,0,0,0.78), 0 10px 22px rgba(0,0,0,0.55), 0 4px 10px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.18), inset 0 -16px 26px rgba(0,0,0,0.55), inset 0 12px 22px rgba(0,0,0,0.18)",
};
const disabledButtonStyle = {
  background: "linear-gradient(180deg, rgba(245,166,35,0.34) 0%, rgba(217,140,15,0.34) 100%)",
  boxShadow: "0 12px 24px rgba(0,0,0,0.44), 0 5px 12px rgba(0,0,0,0.24), inset 0 1px 0 rgba(255,255,255,0.12), inset 0 -10px 16px rgba(0,0,0,0.24)",
};
const summaryRow = `flex items-baseline justify-between gap-4 ${styles.row}`;
const summaryLabel = "shrink-0 text-[15px] text-white/50";

export default function DemoWalletDashboardPayreqModal({
  open,
  onClose,
  accountLabel,
  walletAddress,
  selectedSendToken,
  unallocatedUsd,
  sendFxInfo,
  sendPaymentRequest,
  sendDestination,
  sendAmount,
  sendProcessing,
  handleSendSubmit,
  savedAddresses = [],
  enableSaveAddress = false,
}) {
  const renderPortal = useDemoWalletPortal();
  const { t, i18n } = useTranslation("common");
  const locale = i18n?.language || "en";
  const [saveNewAddress, setSaveNewAddress] = useState(false);
  const [showFullAddress, setShowFullAddress] = useState(false);
  const [submitStatus, setSubmitStatus] = useState("idle");
  const [submitError, setSubmitError] = useState("");
  const [receipt, setReceipt] = useState(null);
  const panelRef = useRef(null);
  const scrollRef = useRef(null);
  const submitRevision = useRef(0);
  const showSummary = open && submitStatus !== "success";
  const showProgress = open && (submitStatus === "processing" || submitStatus === "success");
  const { shouldRender, isClosing } = useModalTransition(showSummary);
  const dismiss = useDemoDismissSurface(showSummary && !showProgress, onClose, 10001, {
    ref: panelRef,
    scrollContainerRef: scrollRef,
  });
  useDemoVisibleFrame(panelRef, showSummary && shouldRender && !showProgress);

  const destination = String(sendPaymentRequest?.to || sendDestination || "").trim();
  const compactAddress = destination.length > 14
    ? `${destination.slice(0, 6)}...${destination.slice(-4)}`
    : destination;
  const savedRecipient = savedAddresses.find(({ address }) => address?.trim() === destination);
  const beneficiary = String(sendPaymentRequest?.beneficiaryLabel || savedRecipient?.label || "").trim();
  const memo = String(sendPaymentRequest?.memo || "").trim();
  const canSaveDestination = Boolean(enableSaveAddress && destination && !savedRecipient && !beneficiary);
  const currency = getDisplayCurrencyCode(sendPaymentRequest?.displayCurrency || sendPaymentRequest?.targetCurrencyCode || selectedSendToken?.currency);
  const amount = Number(sendAmount);
  const requestAmount = Number(sendPaymentRequest?.displayAmount ?? sendPaymentRequest?.amountRlusd ?? amount);
  const requestAmountLabel = currency && Number.isFinite(requestAmount) && requestAmount > 0
    ? formatAmountWithSymbol(locale, requestAmount, currency, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : "—";

  const balance = selectedSendToken?.currency === "RLUSD" ? unallocatedUsd : selectedSendToken?.value;
  const availableUnits = Math.max(0, Number(balance) || 0);
  const feeUnits = sendFxInfo?.rlusdPerUnit > 0 ? sendFxInfo.spreadFeeRlusd / sendFxInfo.rlusdPerUnit : 0;
  const selfSend = Boolean(destination && destination === walletAddress);
  const insufficient = Boolean(selectedSendToken) && (amount > availableUnits || (feeUnits > 0 && amount + feeUnits > availableUnits + 1e-9));
  const warning = selfSend
    ? t("ui_cannot_send_to_self_short", "Comptes expéditeur et destinataire identiques.")
    : insufficient
      ? t("ui_insufficient_balance_short", "Solde insuffisant. Disponible : {{amount}} {{currency}}", {
          amount: availableUnits.toLocaleString(locale, { maximumFractionDigits: 2 }),
          currency: getDisplayCurrencyCode(selectedSendToken?.currency),
        })
      : "";
  const processing = sendProcessing || submitStatus === "processing";
  const disabled = processing || submitStatus === "success" || Boolean(warning) ||
    !selectedSendToken || !destination || !Number.isFinite(amount) || amount <= 0;

  useEffect(() => {
    if (!open) {
      setSaveNewAddress(false);
      setShowFullAddress(false);
      setSubmitStatus("idle");
      setSubmitError("");
      setReceipt(null);
    }
    return () => {
      submitRevision.current += 1;
    };
  }, [open]);

  useEffect(() => {
    if (!canSaveDestination) setSaveNewAddress(false);
  }, [canSaveDestination]);

  async function confirmPayment() {
    if (disabled) return;
    const revision = ++submitRevision.current;
    setSubmitStatus("processing");
    setSubmitError("");
    try {
      const result = await handleSendSubmit?.({
        saveDestination: saveNewAddress && canSaveDestination ? destination : "",
        saveLabel: "",
        closeOnSuccess: false,
      });
      if (revision !== submitRevision.current) return;
      if (result?.ok) {
        setSaveNewAddress(false);
        setReceipt({ address: destination, recipientLabel: beneficiary, amount: requestAmount, currency, event: result.event });
        setSubmitStatus("success");
      } else {
        setSubmitError(result?.error || t("demo_error_generic", "Action impossible (démo)."));
        setSubmitStatus("error");
      }
    } catch {
      if (revision !== submitRevision.current) return;
      setSubmitError(t("demo_error_generic", "Action impossible (démo)."));
      setSubmitStatus("error");
    }
  }

  if (showProgress) return renderPortal(<DemoTransactionProgress receipt={receipt} onClose={onClose} />);
  if (!shouldRender || submitStatus === "success") return null;

  const title = t("ui_payreq_summary_title", "Résumé de la demande");
  const buttonLabel = processing
    ? t("ui_sending_3b8c1a7d5e", "Envoi en cours…")
    : t("ui_payreq_verify_validate", "Vérifier et valider");

  return renderPortal(
    <DemoSwipeFade dismiss={dismiss} className="z-[10001]">
      <div aria-hidden="true" className={`absolute inset-0 bg-black/80 ${isClosing ? "wallet-modal-backdrop-out" : "wallet-modal-backdrop-in"}`} />
      <section
        {...dismiss.props}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`wallet-modal-panel wallet-send-modal wallet-payreq-modal pointer-events-auto relative flex w-full flex-col bg-[#0b0f10] pt-4 shadow-[inset_0_-26px_46px_rgba(0,0,0,0.55)] ${styles.panel} ${isClosing ? "wallet-modal-lift-out" : "wallet-modal-lift-in"}`}
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(700px_circle_at_100%_50%,rgba(245,166,35,0.07),transparent_60%)]" />
        {dismiss.button}
        <div {...dismiss.handleProps} className={`relative flex shrink-0 touch-none justify-center pb-[110px] ${styles.handle}`} aria-hidden="true">
          <span className="block h-1.5 w-12 rounded-full bg-white/20" />
        </div>
        <button type="button" onClick={dismiss.dismiss} className="sr-only">{t("close", "Fermer")}</button>
        <div
          ref={scrollRef}
          {...dismiss.scrollProps}
          className={`relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-8 ${styles.content}`}
        >
          <div className={`flex flex-col gap-3 ${styles.layout}`}>
            <div className={styles.body}>
              <header className={`pt-1 text-center ${styles.heading}`}>
                <h3 className={`text-[30px] font-light tracking-tight text-white ${styles.title}`}>{title}</h3>
                <p className={`mx-auto max-w-[34ch] text-[19px] font-light leading-tight text-white/50 ${styles.subtitle}`}>
                  {t("ui_payreq_summary_subtitle", "Vérifiez les détails avant de confirmer le paiement.")}
                </p>
                <div className={`flex justify-center ${styles.account}`}>
                  <DemoAccountPill accountLabel={accountLabel} accent="amber" raised />
                </div>
              </header>

              <div className={styles.details}>
                <div className={summaryRow}>
                  <span className={summaryLabel}>{t("ui_payreq_requested_by_label", "Demandé par")}</span>
                  <span className={`truncate text-right text-[22px] font-light text-white ${styles.beneficiary}`}>
                    {beneficiary || t("ui_wallet_unknown", "Wallet inconnu")}
                  </span>
                </div>
                <div className={summaryRow}>
                  <span className={summaryLabel}>{t("ui_address", "Adresse")}</span>
                  <button
                    type="button"
                    aria-expanded={showFullAddress}
                    onClick={() => setShowFullAddress((current) => !current)}
                    className={`max-w-[60%] text-right font-mono text-[15px] text-white/70 underline decoration-white/25 underline-offset-2 transition-colors hover:decoration-white/60 ${styles.address} ${showFullAddress ? "break-all" : "truncate"}`}
                    title={t("ui_toggle_full_account_number", "Afficher/masquer l’adresse complète")}
                  >
                    {showFullAddress ? destination : compactAddress || "—"}
                  </button>
                </div>
                <div className={summaryRow}>
                  <span className={summaryLabel}>{t("ui_currency_label", "Devise")}</span>
                  <span className="text-[17px] text-white/90">{currency || "—"}</span>
                </div>
                {memo && (
                  <div className={`${summaryRow} ${styles.memoRow}`}>
                    <span className={summaryLabel}>{t("ui_memo_label", "Motif")}</span>
                    <span className="max-w-[60%] break-words text-right text-[15px] text-white/80">{memo}</span>
                  </div>
                )}
                <div className={`${summaryRow} ${styles.totalRow}`}>
                  <span className={`text-[20px] text-white ${styles.totalLabel}`}>{t("ui_total_to_send_label", "Total à envoyer")}</span>
                  <span className={`text-right text-3xl font-light text-white ${styles.totalAmount}`}>{requestAmountLabel}</span>
                </div>
              </div>

              {canSaveDestination && (
                <div className="rounded-lg bg-gradient-to-b from-white/[0.08] to-white/[0.03] px-3 py-2 ring-1 ring-inset ring-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),inset_0_-18px_28px_rgba(0,0,0,0.55)]">
                  <label className="flex items-center gap-2 text-xs text-white/60">
                    <input type="checkbox" checked={saveNewAddress} onChange={(event) => setSaveNewAddress(event.target.checked)} className="accent-xcannes-green" />
                    {t("ui_save_this_address_7ef65aa11c", "Enregistrer cette adresse ?")}
                  </label>
                </div>
              )}
            </div>

            <div className={`space-y-2 pt-8 pb-3 ${styles.footer}`}>
              {submitError && <p role="alert" className="rounded-[16px] bg-orange-400/10 px-4 py-3 text-xs text-orange-200/90 ring-1 ring-inset ring-orange-400/30">{submitError}</p>}
              <button
                type="button"
                onClick={confirmPayment}
                disabled={disabled}
                className={`flex min-h-[52px] w-full items-center justify-center rounded-[14px] font-light tracking-[-0.01em] text-white transition-all duration-200 ${disabled ? "cursor-not-allowed ring-[0.5px] ring-inset ring-[#f5a623]/30" : "hover:scale-[1.01] active:scale-[0.98]"}`}
                style={{ ...(disabled ? disabledButtonStyle : enabledButtonStyle), color: processing ? "rgba(255,255,255,0.4)" : undefined }}
              >
                {warning && !processing ? (
                  <span className="inline-flex items-start gap-1.5 px-3 text-[15px] leading-snug text-white/90">
                    <svg viewBox="0 0 24 24" className="mt-0.5 size-4 shrink-0" fill="none" aria-hidden="true">
                      <path d="M12 3.5 21.5 20h-19L12 3.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
                      <path d="M12 10v4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                      <circle cx="12" cy="17.25" r="0.9" fill="currentColor" />
                    </svg>
                    {warning}
                  </span>
                ) : <span className={`text-[22px] ${styles.buttonLabel}`}>{buttonLabel}</span>}
              </button>
            </div>
          </div>
        </div>
        <DemoHomeIndicator hideOnMobile />
      </section>
    </DemoSwipeFade>,
  );
}
