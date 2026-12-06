"use client";

import { useCallback, useState } from "react";
import { DEMO_PAYREQ_SCHEMA, decodeDemoPayreqQR } from "../utils/demoXrplMemo";

// Decode simulated payment requests and fill in the local demo form.
export function useDemoPaymentRequestScanner({
  augmentedTokens,
  setSendDestination,
  setSendAmount,
  setSendAssetKey,
  setSendTab,
  setSendPaymentRequest,
} = {}) {
  const [qrScannerOpen, setQrScannerOpen] = useState(false);
  const handlePaymentRequestScan = useCallback(
    (data) => {
      const raw = String(data || "").trim();
      if (!raw) return false;

      // ── 1) Demo QR format ──────────────────────────────────────
      const payreq = decodeDemoPayreqQR(raw);
      if (payreq?.schema === DEMO_PAYREQ_SCHEMA && payreq.to) {
        const currency = String(payreq.ccy || "").toUpperCase();
        const settlementCurrency = currency === "USD" ? "RLUSD" : currency;
        const amount = payreq.amt != null ? Number(payreq.amt) : null;
        const beneficiary = payreq.b || null;

        const matchingToken = settlementCurrency
          ? (augmentedTokens || []).find(
              (t) => String(t.currency || "").toUpperCase() === settlementCurrency,
            )
          : null;
        const rlusdToken = (augmentedTokens || []).find(
          (t) => String(t.currency || "").toUpperCase() === "RLUSD",
        );

        if (matchingToken && amount != null) {
          setSendAssetKey?.(matchingToken.key);
          setSendAmount?.(String(amount));
        } else if (rlusdToken && amount != null) {
          setSendAssetKey?.(rlusdToken.key);
          setSendAmount?.(String(amount));
        }

        setSendDestination?.(payreq.to);
        setSendPaymentRequest?.({
          schema: DEMO_PAYREQ_SCHEMA,
          to: payreq.to,
          displayCurrency: currency || null,
          targetCurrencyCode: settlementCurrency || null,
          displayAmount: amount,
          beneficiaryLabel: beneficiary,
          memo: typeof payreq.memo === "string" ? payreq.memo.trim() : "",
        });
        setSendTab?.("manual");
        return true;
      }

      if (/^GtxxxxXcannes(?:123|456)x+$/.test(raw)) {
        setSendDestination?.(raw);
        setSendPaymentRequest?.(null);
        setSendTab?.("manual");
        return true;
      }

      // ── 3) Anything else (including real-wallet QR) → rejected ─
      alert("This QR code format is not supported.");
      return false;
    },
    [
      augmentedTokens,
      setSendAmount,
      setSendAssetKey,
      setSendDestination,
      setSendPaymentRequest,
      setSendTab,
    ],
  );

  return {
    qrScannerOpen,
    setQrScannerOpen,
    handlePaymentRequestScan,
  };
}
