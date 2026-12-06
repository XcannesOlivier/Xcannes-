/**
 * useDemoActions — all demo-wallet transactional handlers.
 *
 * Encapsulates:
 * - submitSend (FX spread, payreq validation, address normalization)
 * - handleSendSubmit (full UI-level send flow with address save)
 * - submitConvert / handleDemoConvert
 * - handleDemoBuy / handleDemoSell
 */

import { useTranslation } from "next-i18next";
import { useRouter } from "next/router";
import {
  applyDemoBuySell,
  applyDemoConvert,
  applyDemoSend,
  ensureAllocation,
  getWalletAddress,
} from "../DemoWalletModel";
import { computeSpreadQuote } from "../utils/demoWalletSpread";
import {
  clone,
  getDemoLatencyMs,
  getMinUnitsForCurrency,
  sleep,
} from "../utils/demoWalletHelpers";

export function useDemoActions({
  state,
  setState,
  activeWalletId,
  walletAddress,
  effectiveUsdPerUnitRates,
  recordStatementHighlight,
  // send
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
  // convert
  convertBaseCurrency,
  convertQuoteCurrency,
  convertAmount,
  setConvertProcessing,
}) {
  const { t } = useTranslation("common");
  const router = useRouter();
  const locale = router?.locale || "en";

  // ── Submit send (core logic) ─────────────────────────────────
  const submitSend = ({
    amount,
    currency,
    memo,
    toAddress,
    isFxSend,
    paymentRequest,
  }) => {
    const minUnits = getMinUnitsForCurrency(currency);
    if (!Number.isFinite(Number(amount)) || Number(amount) < minUnits) {
      return {
        error: t("demo_error_amount_too_small", "Amount too small (demo)."),
      };
    }

    let spreadFeeRlusd = 0;
    let fxRate = null;

    if (isFxSend) {
      const requestedFxRate =
        paymentRequest?.fxRate != null
          ? Number(paymentRequest.fxRate)
          : Number.NaN;
      const rawRate = Number(effectiveUsdPerUnitRates?.[currency]);
      const effectiveRate =
        Number.isFinite(requestedFxRate) && requestedFxRate > 0
          ? requestedFxRate
          : rawRate;
      if (!Number.isFinite(effectiveRate) || effectiveRate <= 0) {
        return {
          error: t(
            "demo_error_rates_stale",
            "Rates temporarily unavailable (demo). Please retry.",
          ),
        };
      }

      fxRate = effectiveRate;
      const paymentRlusd = Number(amount) * effectiveRate;
      const requestedRlusd =
        paymentRequest?.amountRlusd != null
          ? Number(paymentRequest.amountRlusd)
          : Number.NaN;
      if (Number.isFinite(requestedRlusd) && requestedRlusd > 0) {
        const diff = Math.abs(paymentRlusd - requestedRlusd);
        if (diff > Math.max(0.01, requestedRlusd * 0.005)) {
          const requestedLabel = requestedRlusd.toLocaleString(locale, {
            maximumFractionDigits: 2,
          });
          const computedLabel = paymentRlusd.toLocaleString(locale, {
            maximumFractionDigits: 2,
          });
          return {
            error: t("demo_error_payment_request_mismatch", {
              defaultValue:
                "Demande de paiement incohérente (démo).\n\nDemandé : ≈ {{requested}} USD\nCalculé : ≈ {{computed}} USD\n\nResscanez la demande ou réessayez.",
              requested: requestedLabel,
              computed: computedLabel,
            }),
          };
        }
      }

      const spread = computeSpreadQuote({
        base: currency,
        quote: "RLUSD",
        amountRlusd: paymentRlusd,
      });
      spreadFeeRlusd = Number(spread?.spreadFeeRlusd || 0);
    }

    const nextState = clone(state);

    if (isFxSend && spreadFeeRlusd > 0) {
      const fromWallet = nextState.wallets?.[activeWalletId];
      const availableUsd = Number(fromWallet?.allocations?.[currency] || 0);
      const amountUsd = Number(amount) * Number(fxRate || 0);
      const totalDebitUsd = amountUsd + Number(spreadFeeRlusd || 0);
      if (
        !Number.isFinite(availableUsd) ||
        availableUsd + 1e-9 < totalDebitUsd
      ) {
        return {
          error: t("demo_error_insufficient", "Solde insuffisant (démo)."),
        };
      }
    }

    const destination = String(toAddress || "").trim();
    const toWalletId = destination
      ? Object.keys(nextState.wallets || {}).find((id) =>
          destination === getWalletAddress(nextState, id) ||
          (id === activeWalletId && destination === String(walletAddress || "").trim()),
        ) ?? null
      : null;

    const result = applyDemoSend({
      state: nextState,
      fromWalletId: activeWalletId,
      toWalletId,
      toAddress,
      currencyCode: currency,
      amountUnits: amount,
      memo,
      ratesUsdPerUnit: effectiveUsdPerUnitRates,
    });
    if (!result.ok) {
      const message =
        result.error === "insufficient_funds"
          ? t("demo_error_insufficient", "Solde insuffisant (démo).")
          : result.error === "unsupported_currency"
            ? t("demo_error_unsupported", "Devise non supportée (démo).")
            : t("demo_error_generic", "Action impossible (démo).");
      return { error: message };
    }
    const sendEvent = result?.event || null;
    if (sendEvent?.id) {
      recordStatementHighlight(activeWalletId, currency, sendEvent.id);
    }

    if (isFxSend && spreadFeeRlusd > 0) {
      if (sendEvent) {
        sendEvent.feeUsd = spreadFeeRlusd;
        sendEvent.feeAmount = spreadFeeRlusd / Number(effectiveUsdPerUnitRates[currency]);
      }
      const fromWallet = nextState.wallets?.[activeWalletId];
      if (fromWallet) {
        ensureAllocation(fromWallet, currency);
        fromWallet.allocations[currency] = Number(
          (
            Number(fromWallet.allocations[currency] || 0) -
            Number(spreadFeeRlusd)
          ).toFixed(6),
        );
        ensureAllocation(fromWallet, "RLUSD");
        fromWallet.allocations.RLUSD = Number(
          (
            Number(fromWallet.allocations.RLUSD || 0) - Number(spreadFeeRlusd)
          ).toFixed(6),
        );
      }
    }

    setState(nextState);
    return { ok: true, event: sendEvent };
  };

  // ── Submit convert (core logic) ──────────────────────────────
  const submitConvert = ({ amount, from, to }) => {
    const minUnits = getMinUnitsForCurrency(from);
    if (!Number.isFinite(Number(amount)) || Number(amount) < minUnits) {
      return {
        error: t("demo_error_amount_too_small", "Amount too small (demo)."),
      };
    }
    const nextState = clone(state);
    const result = applyDemoConvert({
      state: nextState,
      walletId: activeWalletId,
      fromCurrencyCode: from,
      toCurrencyCode: to,
      amountUnits: amount,
      ratesUsdPerUnit: effectiveUsdPerUnitRates,
    });
    if (!result.ok) {
      const message =
        result.error === "insufficient_funds"
          ? t("demo_error_insufficient", "Solde insuffisant (démo).")
          : result.error === "invalid_pair"
            ? t("demo_error_pair", "Paire invalide (démo).")
            : t("demo_error_generic", "Action impossible (démo).");
      return { error: message };
    }
    setState(nextState);
    return { ok: true, event: result?.event || nextState?.events?.[0] || null };
  };

  // ── UI-level send handler ────────────────────────────────────
  const handleSendSubmit = async ({
    saveDestination = "",
    saveLabel = "",
    closeOnSuccess = true,
  } = {}) => {
    if (!selectedSendToken) return { ok: false };
    const amountNum = Number.parseFloat(sendAmount || "0");
    if (!Number.isFinite(amountNum) || amountNum <= 0) return { ok: false };

    const normalizeDestination = (value) => {
      const raw = String(value || "").trim();
      if (!raw) return "";
      if (/^xrpl:/i.test(raw)) {
        const cleaned = raw
          .replace(/^xrpl:\/\//i, "xrpl://")
          .replace(/^xrpl:/i, "xrpl://");
        try {
          const url = new URL(cleaned);
          const candidate =
            url.searchParams.get("to") ||
            url.searchParams.get("destination") ||
            (url.hostname && url.hostname !== "xrpl" ? url.hostname : "") ||
            (url.pathname || "").replace(/^\/+/, "");
          if (candidate) return candidate;
        } catch {
          // fall back to stripping prefix
        }
        return raw.replace(/^xrpl:\/*/i, "");
      }
      if (/^https?:/i.test(raw)) {
        try {
          const url = new URL(raw);
          const candidate =
            url.searchParams.get("to") ||
            url.searchParams.get("destination") ||
            "";
          if (candidate) return candidate;
          const host = url.hostname || "";
          const path = (url.pathname || "").replace(/^\/+/, "");
          if (/^r[1-9A-HJ-NP-Za-km-z]{24,34}$/.test(host)) return host;
          if (/^r[1-9A-HJ-NP-Za-km-z]{24,34}$/.test(path)) return path;
        } catch {
          // ignore
        }
      }
      return raw;
    };
    const dest = normalizeDestination(sendDestination);
    if (dest && dest !== String(sendDestination || "").trim()) {
      setSendDestination(dest);
    }
    if (!dest) {
      return {
        ok: false,
        error: t(
          "demo_error_destination_required",
          "Veuillez saisir une adresse de destination (démo).",
        ),
      };
    }
    if (
      sendPaymentRequest?.to &&
      dest !== String(sendPaymentRequest.to).trim()
    ) {
      return {
        ok: false,
        error: t(
          "demo_error_request_destination_mismatch",
          "La destination de la demande de paiement ne correspond pas (démo).",
        ),
      };
    }

    const currency = String(selectedSendToken.currency || "").toUpperCase();
    const requestTargetCurrency = String(
      sendPaymentRequest?.targetCurrencyCode || "",
    )
      .trim()
      .toUpperCase();
    if (requestTargetCurrency && requestTargetCurrency !== currency) {
      return {
        ok: false,
        error: t("demo_error_request_currency_mismatch", {
          defaultValue:
            "Cette demande est en {{currency}}.\nVeuillez sélectionner {{currency}} pour payer.",
          currency: requestTargetCurrency,
        }),
      };
    }

    const isFxSend =
      selectedSendToken?.isTrustlineOnly && currency !== "RLUSD";

    setSendProcessing(true);
    try {
      await sleep(getDemoLatencyMs());
      const res = submitSend({
        amount: amountNum,
        currency,
        memo: sendPaymentRequest?.memo || "",
        toAddress: dest,
        isFxSend,
        paymentRequest: sendPaymentRequest,
      });
      if (res?.error) {
        return { ok: false, error: res.error };
      }
      const normalizedSaveDestination = String(saveDestination || "").trim();
      if (normalizedSaveDestination && normalizedSaveDestination === dest) {
        const isAlreadySaved = (demoSavedAddresses || []).some(
          (entry) => entry.address === normalizedSaveDestination,
        );
        if (!isAlreadySaved) {
          saveDemoAddress(
            normalizedSaveDestination,
            String(saveLabel || "").trim(),
          );
        }
      }
      if (closeOnSuccess) {
        setActiveAction(null);
        setSendPaymentRequest(null);
      }
      return { ok: true, event: res?.event || null };
    } finally {
      setSendProcessing(false);
    }
  };

  // ── Convert handler ──────────────────────────────────────────
  const handleDemoConvert = async () => {
    const amount = Number(convertAmount || 0);
    const from = convertBaseCurrency === "USD" ? "RLUSD" : convertBaseCurrency;
    const to = convertQuoteCurrency === "USD" ? "RLUSD" : convertQuoteCurrency;
    setConvertProcessing(true);
    try {
      await sleep(getDemoLatencyMs());
      const result = submitConvert({ amount, from, to });
      if (result.error) return result;
      if (result.event?.id) {
        recordStatementHighlight(activeWalletId, from, result.event.id);
        recordStatementHighlight(activeWalletId, to, result.event.id);
      }
      return result;
    } finally {
      setConvertProcessing(false);
    }
  };

  // ── Cash (buy / sell) ────────────────────────────────────────
  const submitCashOperation = async ({ side, amount, currency, stablecoin }) => {
    const nextState = clone(state);
    const result = applyDemoBuySell({
      state: nextState,
      walletId: activeWalletId,
      side,
      amountUnits: amount,
      currency,
      ratesUsdPerUnit: effectiveUsdPerUnitRates,
      memo: stablecoin ? "SimpleSwap" : "MoonPay (demo)",
    });
    if (!result.ok) {
      return {
        error: result.error === "insufficient_funds"
          ? t("demo_error_insufficient", "Solde insuffisant (démo).")
          : t("demo_error_generic", "Action impossible (démo)."),
      };
    }
    recordStatementHighlight(activeWalletId, currency, result.event.id);
    setState(nextState);
    await sleep(getDemoLatencyMs());
    return { ok: true };
  };

  const handleDemoBuy = (details) => submitCashOperation({ ...details, side: "buy" });
  const handleDemoSell = (details) => submitCashOperation({ ...details, side: "sell" });

  return {
    handleSendSubmit,
    handleDemoConvert,
    handleDemoBuy,
    handleDemoSell,
  };
}
