"use client";

import DemoAccountPill from "../components/DemoAccountPill";
import DemoHomeIndicator from "../components/DemoHomeIndicator";
import { useEffect, useMemo, useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import ModalSelect from "@/components/ui/ModalSelect";
import TokenAmountInput from "@/components/ui/TokenAmountInput";
import styles from "../DemoWalletFrame.module.css";
import choiceStyles from "./DemoReceiveChoice.module.css";
import { useDemoDismissSurface } from "../components/DemoDismissControls";
import { useDemoWalletPortal } from "../components/DemoWalletPortal";
import { useTranslation } from "next-i18next";
import { getCurrencySymbol, getDisplayCurrencyCode } from "../demoWalletDashboardConfig";
import { buildDemoPayreq, encodeDemoPayreqQR } from "../utils/demoXrplMemo";
import { useModalTransition } from "@/hooks/useModalTransition";
import requestStyles from "./DemoReceiveRequest.module.css";
import qrStyles from "./DemoReceiveQr.module.css";
import useDemoVisibleFrame from "../hooks/useDemoVisibleFrame";
import DemoReceiveAccount from "./DemoReceiveAccount";
import { useDemoCurrencyDescription } from "../utils/demoCurrencyDescriptions";
import useDemoWalletSheetSwipe from "./useDemoWalletSheetSwipe";

const ShareIcon = ({ className = "" }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="17 8 12 3 7 8" />
    <line x1="12" y1="3" x2="12" y2="15" />
  </svg>
);

const ChevronRightIcon = ({ className = "" }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <polyline points="9 18 15 12 9 6" />
  </svg>
);

const ShareAddressIcon = ({ className = "" }) => (
  <svg
    viewBox="0 0 512 512"
    fill="none"
    stroke="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path
      d="m 111.4077,90.352932 h 210 q 30,0 30,29.999998 v 70"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="m 111.4077,90.352932 q -30,0 -30,29.999998 v 270 q 0,30 30,30 h 190"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle
      cx="211.4077"
      cy="180.35294"
      r="40"
      strokeWidth="14"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="m 161.4077,270.35293 q 0,-50 50,-50 50,0 50,50 z"
      strokeWidth="14"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <line
      x1="151.4077"
      y1="320.35294"
      x2="261.40771"
      y2="320.35294"
      strokeWidth="14"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <line
      x1="151.4077"
      y1="360.35294"
      x2="231.4077"
      y2="360.35294"
      strokeWidth="14"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="m 331.4077,230.35293 a 110,110 0 0 1 150,40"
      strokeWidth="14"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="m 482.23792,248.22696 -1.2558,23.90549 -18.84109,-8.17252"
      strokeWidth="14"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle
      cx="380.40771"
      cy="340.35294"
      r="95"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle
      cx="332.08789"
      cy="337.79172"
      r="16"
      strokeWidth="14"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle
      cx="412.25491"
      cy="299.17853"
      r="16"
      strokeWidth="14"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle
      cx="416.71741"
      cy="382.14252"
      r="16"
      strokeWidth="14"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <line
      x1="346.5"
      y1="330.8"
      x2="397.8"
      y2="306.1"
      strokeWidth="14"
      strokeLinecap="round"
    />
    <line
      x1="346.3"
      y1="345.2"
      x2="402.5"
      y2="374.7"
      strokeWidth="14"
      strokeLinecap="round"
    />
  </svg>
);

const RequestIcon = ({ className = '' }) => (
  <svg
    viewBox="0 0 512 512"
    fill="none"
    stroke="currentColor"
    className={className}
    aria-hidden="true"
  >
    {/* Speech bubble — a payment "ask" */}
    <path
      d="M96 132 q0 -40 40 -40 h240 q40 0 40 40 v160 q0 40 -40 40 H236 l-72 72 v-72 h-28 q-40 0 -40 -40 Z"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Dollar sign inside bubble (thick) */}
    <line x1="256" y1="130" x2="256" y2="298" strokeWidth="14" strokeLinecap="round" />
    <path
      d="M302 168 q-16 -22 -46 -22 q-40 0 -40 34 q0 28 40 34 q40 6 40 36 q0 34 -40 34 q-30 0 -48 -22"
      strokeWidth="14"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Small accent network — like share icon */}
    <circle cx="430" cy="380" r="14" strokeWidth="14" />
    <circle cx="378" cy="432" r="10" strokeWidth="14" />
    <circle cx="452" cy="442" r="6" strokeWidth="14" />
    <line x1="420" y1="392" x2="386" y2="424" strokeWidth="3.5" strokeLinecap="round" />
    <line x1="438" y1="392" x2="448" y2="430" strokeWidth="3.5" strokeLinecap="round" />
  </svg>
);

export default function DemoWalletDashboardReceiveModal({
  open,
  initialView = "choice",
  receiveAccounts,
  activeWalletId,
  onSwitchReceiveAccount,
  onClose,
  noticeVariant = "preview",
  accountLabel,
  wallet,
  requestAmount,
  setRequestAmount,
  requestCurrency,
  setRequestCurrency,
  unallocatedUsd = null,
  selectLabelByCurrency,
  selectLabelRightByCurrency,
  selectIconByCurrency,
  selectLabelMobileByCurrency,
  augmentedTokens,
  requestMemo,
  setRequestMemo,
  walletLabel,
}) {
  const renderPortal = useDemoWalletPortal();
  const { t, i18n } = useTranslation("common");
  const locale = i18n?.language || "en";
  const getCurrencyDescription = useDemoCurrencyDescription();
  const [generatedRequest, setGeneratedRequest] = useState(null);
  const [generateError, setGenerateError] = useState(null);
  const [copyToast, setCopyToast] = useState("");
  const copyToastTimerRef = useRef(null);
  const autoCloseTimerRef = useRef(null);
  const receiveQrContainerRef = useRef(null);
  const requestQrContainerRef = useRef(null);
  const receivePanelRef = useRef(null);
  const [qrZoomValue, setQrZoomValue] = useState(null);
  const [requestCurrencyOpen, setRequestCurrencyOpen] = useState(false);
  const [activeView, setReceiveView] = useState("choice");
  const receiveView = activeView === "request" && generatedRequest ? "request_qr" : activeView;
  const qrView = receiveView === "share" || receiveView === "request_qr";
  const formatUnits = (value, currencyCode = "USD") => {
    const num = Number(value);
    if (!Number.isFinite(num)) return "0";
    const symbol = getCurrencySymbol(currencyCode, locale);
    try {
      const formatted = new Intl.NumberFormat(undefined, {
        maximumFractionDigits: 2,
      }).format(num);
      return symbol ? `${formatted} ${symbol}` : formatted;
    } catch {
      const formatted = num.toFixed(2);
      return symbol ? `${formatted} ${symbol}` : formatted;
    }
  };
  const unallocatedUsdValue = Number.isFinite(Number(unallocatedUsd))
    ? Number(unallocatedUsd)
    : null;

  const requestCurrencyCode = useMemo(
    () =>
      String(requestCurrency || "")
        .trim()
        .toUpperCase(),
    [requestCurrency],
  );

  useEffect(() => {
    if (!open) {
      setGeneratedRequest(null);
      setGenerateError(null);
      setQrZoomValue(null);
      setCopyToast("");
      setRequestCurrencyOpen(false);
      setReceiveView("choice");
    } else {
      setReceiveView(initialView);
    }
  }, [open, initialView]);

  useEffect(() => {
    return () => {
      if (copyToastTimerRef.current) {
        window.clearTimeout(copyToastTimerRef.current);
        copyToastTimerRef.current = null;
      }
      if (autoCloseTimerRef.current) {
        window.clearTimeout(autoCloseTimerRef.current);
        autoCloseTimerRef.current = null;
      }
    };
  }, []);

  const switchReceiveView = (nextView) => {
    setGenerateError(null);
    setRequestCurrencyOpen(false);
    setCopyToast("");
    setQrZoomValue(null);
    setReceiveView(nextView);
  };

  const handleGenerateRequest = () => {
    setGenerateError(null);

    const amount = Number.parseFloat(requestAmount || "0");
    if (!Number.isFinite(amount) || amount <= 0) {
      setGenerateError(
        t(
          "ui_request_error_invalid_amount_5bd214c9a7",
          "Please enter a valid amount.",
        ),
      );
      return;
    }

    if (!/^GtxxxxXcannes(?:123|456)x+$/.test(wallet || "")) {
      setGenerateError(
        t(
          "ui_request_error_missing_wallet_4f7a2c9b1e",
          "Wallet address is missing.",
        ),
      );
      return;
    }

    const targetCurrencyCode = requestCurrencyCode || "RLUSD";
    const targetCurrencyUpper = String(targetCurrencyCode || "").toUpperCase();
    const displayCurrencyUpper =
      targetCurrencyUpper === "RLUSD" ? "USD" : targetCurrencyUpper;

    const req = buildDemoPayreq({
      to: wallet,
      currency: displayCurrencyUpper,
      amount,
      memo: requestMemo,
    });

    setGeneratedRequest({ payload: req, date: new Date(), memo: req.memo });
    setCopyToast("");
    receivePanelRef.current?.scrollTo({ top: 0, behavior: "instant" });
  };

  const returnToRequest = () => {
    setGeneratedRequest(null);
    setCopyToast("");
    setQrZoomValue(null);
    receivePanelRef.current?.scrollTo({ top: 0, behavior: "instant" });
  };

  const flashCopyToast = (message, autoClose = false) => {
    const text = String(message || "").trim();
    if (!text) return;
    setCopyToast(text);
    if (copyToastTimerRef.current) {
      window.clearTimeout(copyToastTimerRef.current);
    }
    if (autoCloseTimerRef.current) {
      window.clearTimeout(autoCloseTimerRef.current);
      autoCloseTimerRef.current = null;
    }
    copyToastTimerRef.current = window.setTimeout(() => {
      setCopyToast("");
      copyToastTimerRef.current = null;
    }, 1300);
    if (autoClose) {
      autoCloseTimerRef.current = window.setTimeout(() => {
        autoCloseTimerRef.current = null;
        onClose?.();
      }, 1400);
    }
  };

  const dataUrlToBlob = (url) => {
    const parts = url.split(",");
    if (parts.length !== 2) return null;
    const mime = (parts[0].match(/:(.*?);/) || [])[1] || "image/png";
    const binary = atob(parts[1]);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new Blob([bytes], { type: mime });
  };

  const buildQrBlob = (useRequest) => {
    const container = useRequest
      ? requestQrContainerRef.current
      : receiveQrContainerRef.current;
    const canvas = container?.querySelector?.("canvas");
    if (!canvas) return null;
    const srcWidth = canvas.width;
    const srcHeight = canvas.height;
    const baseScale = useRequest ? 4 : 3;
    const marginRatio = useRequest ? 0.12 : 0.1;
    const margin = Math.max(24, Math.round(srcWidth * marginRatio));
    const maxExportWidth = 1600;
    const safeScale = Math.min(
      baseScale,
      maxExportWidth / (srcWidth + margin * 2),
    );
    const scale = Math.max(1.8, safeScale);
    const exportCanvas = document.createElement("canvas");
    exportCanvas.width = (srcWidth + margin * 2) * scale;
    exportCanvas.height = (srcHeight + margin * 2) * scale;
    const ctx = exportCanvas.getContext("2d");
    if (!ctx) return null;
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
    const offset = margin * scale;
    ctx.drawImage(canvas, offset, offset, srcWidth * scale, srcHeight * scale);
    const dataUrl = exportCanvas.toDataURL("image/png");
    return dataUrlToBlob(dataUrl);
  };

  const downloadBlob = (blob, filename) => {
    if (!blob || !filename) return;
    try {
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch {
      // noop
    }
  };

  const handleCopyQr = async (useRequest) => {
    const fallbackText = useRequest ? requestQrValue : receiveQrValue;
    const blob = buildQrBlob(useRequest);

    if (fallbackText) {
      if (navigator?.clipboard?.writeText) {
        try {
          await navigator.clipboard.writeText(fallbackText);
          flashCopyToast(t("ui_qr_code_copied_5c1d2e", "Code copié"), !useRequest);
          return;
        } catch {
          // fall through to execCommand
        }
      }
      try {
        const el = document.createElement("textarea");
        el.value = fallbackText;
        el.setAttribute("readonly", "");
        el.style.position = "fixed";
        el.style.left = "-9999px";
        document.body.appendChild(el);
        el.focus();
        el.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(el);
        if (ok) {
          flashCopyToast(t("ui_qr_code_copied_5c1d2e", "Code copié"), !useRequest);
          return;
        }
      } catch {
        // fall through
      }
    }

    if (typeof ClipboardItem !== "undefined" && navigator?.clipboard?.write) {
      try {
        if (blob) {
          const items = { "image/png": blob };
          if (fallbackText) {
            items["text/plain"] = new Blob([fallbackText], {
              type: "text/plain",
            });
          }
          const item = new ClipboardItem(items);
          await navigator.clipboard.write([item]);
          flashCopyToast(t("ui_qr_copied_7b1a9c", "QR copié"), !useRequest);
          return;
        }
      } catch {
        // fall through to text copy
      }
    }

    if (navigator?.clipboard?.writeText && fallbackText) {
      try {
        await navigator.clipboard.writeText(fallbackText);
        flashCopyToast(t("ui_qr_code_copied_5c1d2e", "Code copié"), !useRequest);
        return;
      } catch {
        // fall through to execCommand
      }
    }

    if (fallbackText) {
      try {
        const el = document.createElement("textarea");
        el.value = fallbackText;
        el.setAttribute("readonly", "");
        el.style.position = "fixed";
        el.style.left = "-9999px";
        document.body.appendChild(el);
        el.focus();
        el.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(el);
        if (ok) {
          flashCopyToast(t("ui_qr_code_copied_5c1d2e", "Code copié"), !useRequest);
          return;
        }
      } catch {
        // fall through
      }
    }

    flashCopyToast(
      t("ui_qr_copy_failed_a1b2c3", "Impossible de copier le QR"),
    );
  };

  const handleShareQr = async () => {
    const fallbackText = receiveQrValue;
    const blob = buildQrBlob(false);

    if (!navigator?.share) {
      if (blob) {
        downloadBlob(blob, "xcannes-qr.png");
        flashCopyToast(t("ui_qr_downloaded_2f1a7c9d5e", "QR téléchargé"), true);
        return;
      }
      if (fallbackText) {
        downloadBlob(
          new Blob([fallbackText], { type: "text/plain" }),
          "xcannes-qr.txt",
        );
        flashCopyToast(t("ui_code_downloaded_5c1d2e7f9a", "Code téléchargé"), true);
        return;
      }
      flashCopyToast(
        t("ui_share_unavailable_3b7c1a9d5e", "Partager indisponible"),
      );
      return;
    }

    const shareData = {};
    shareData.title = t("ui_share_qr_title_7f2a1b9c5e", "XCANNES QR");

    if (blob && typeof File !== "undefined") {
      const file = new File([blob], "xcannes-qr.png", {
        type: blob.type || "image/png",
      });
      if (!navigator.canShare || navigator.canShare({ files: [file] })) {
        shareData.files = [file];
      }
    }

    if (!shareData.files && fallbackText) shareData.text = fallbackText;

    try {
      await navigator.share(shareData);
      flashCopyToast(t("ui_shared_ok_5c1d2e7f9a", "Partagé"), true);
    } catch (err) {
      if (err?.name === "AbortError") return;
      flashCopyToast(t("ui_share_failed_1a2b3c", "Partage impossible"));
    }
  };

  const requestQrValue = useMemo(
    () => encodeDemoPayreqQR(generatedRequest?.payload),
    [generatedRequest],
  );
  const qrPixelSize = 560;
  const requestDisplayAmountLabel = generatedRequest
    ? formatUnits(generatedRequest.payload.amt, generatedRequest.payload.ccy)
    : "";
  const requestDate = generatedRequest?.date;
  const requestDateLocale = locale === "en" ? "fr-FR" : locale;
  const requestDateLabel = requestDate && Number.isFinite(requestDate.getTime())
    ? `${requestDate.toLocaleDateString(requestDateLocale, { day: "numeric", month: "short", year: "numeric" })} · ${requestDate.toLocaleTimeString(requestDateLocale, { hour: "2-digit", minute: "2-digit" })}`
    : "—";
  const receiveQrValue = useMemo(() => {
    if (!wallet) return "";
    const label = String(walletLabel || "").trim();
    if (!label) return `xrpl:${wallet}`;
    return `xrpl:${wallet}?label=${encodeURIComponent(label)}`;
  }, [wallet, walletLabel]);
  const { shouldRender, isClosing } = useModalTransition(open);
  useDemoVisibleFrame(receivePanelRef, open && shouldRender && qrView);

  const swipe = useDemoWalletSheetSwipe({
    open,
    isClosing,
    onClose,
    scrollRef: receivePanelRef,
    blocked: requestCurrencyOpen || Boolean(qrZoomValue),
    fullPanelSwipe: true,
  });
  const dismissZoom = useDemoDismissSurface(Boolean(qrZoomValue), () => setQrZoomValue(null), 10010);

  if (!shouldRender) return null;

  const canNativeShare =
    typeof navigator !== "undefined" &&
    typeof navigator.share === "function";
  const shareActionLabel = canNativeShare
    ? t("ui_share_qr_cta", "Partager")
    : t("ui_download", "Télécharger");

  const headerTitle =
    receiveView === "choice"
      ? t("ui_receive_title_short", "Recevoir")
      : receiveView === "share"
        ? t("ui_receive_share_header_title", "Votre adresse de compte")
        : receiveView === "request_qr"
          ? t("ui_request_generated_label", "Demande prête")
          : t("ui_receive_choice_request_title", "Demander un paiement");
  const headerSubtitle =
    receiveView === "choice"
      ? t(
          "ui_receive_choice_subtitle",
          "Choisissez comment recevoir un paiement.",
        )
      : receiveView === "share"
        ? t(
            "ui_receive_choice_share_desc",
            "Partagez votre QR code ou votre adresse de réception.",
          )
        : receiveView === "request_qr"
          ? t(
              "ui_request_qr_subtitle",
              "Partagez ce QR code pour recevoir le paiement.",
            )
          : t(
              "ui_receive_choice_request_desc",
              "Créez une demande avec un montant, une devise et un message facultatif.",
            );

  const choiceCardBaseClassName =
    "relative w-full text-left rounded-[20px] px-4 py-[18px] bg-white/[0.02] hover:bg-white/[0.05] active:bg-white/[0.03] ring-1 ring-white/10 ring-inset shadow-[0_8px_26px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.06),inset_0_-22px_34px_rgba(0,0,0,0.68)] transition-all duration-[140ms] ease-[cubic-bezier(0.4,0,0.2,1)] hover:ring-white/20 hover:-translate-y-px active:translate-y-0 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-xcannes-green/60";

  const amountNumber = Number.parseFloat(requestAmount || "0");
  const generateButtonDisabled = !Number.isFinite(amountNumber) || amountNumber <= 0;

  const wrapperClass = `fixed inset-0 z-[10001] flex items-end justify-center pointer-events-none ${swipe.panelAnimation}`;
  const panelClass = [
    "relative w-full wallet-modal-panel wallet-receive-modal p-4 space-y-0 flex flex-col min-h-0 overflow-y-auto overscroll-contain pointer-events-auto pb-[env(safe-area-inset-bottom)]",
    "h-full rounded-none",
    qrView ? qrStyles.panel : "",
    receiveView === "share" ? "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden" : "",
    noticeVariant === "demo" ? "bg-xcannes-surface-demo" : "bg-elevated",
    noticeVariant === "demo" ? "demo-wallet-tooltip-scope" : "",
  ].join(" ");

  const content = (
    <>
      {/* ── QR Fullscreen Zoom Overlay ── */}
      {qrZoomValue ? (
        <div
          {...dismissZoom.props}
          className="fixed inset-0 z-[10010] flex flex-col items-center bg-black/95 backdrop-blur-md"
          onClick={() => setQrZoomValue(null)}
        >
          {dismissZoom.button}
          <button
            type="button"
            onClick={dismissZoom.dismiss}
            className={`absolute top-6 right-6 z-10 w-10 h-10 rounded-full bg-white/10 ring-1 ring-white/20 flex items-center justify-center text-white/80 hover:bg-white/20 transition-colors duration-150 ${styles.touchDismissButton}`}
            aria-label={t("ui_close", "Fermer")}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
          <div
            className="my-auto w-[80vw] max-w-[360px] aspect-square rounded-none border-[20px] border-black flex items-center justify-center max-md:w-[min(92vw,calc(100dvh-5rem))] max-md:border-8"
            style={{ backgroundColor: "#E8E8E8" }}
            onClick={(e) => e.stopPropagation()}
          >
            <QRCodeCanvas
              value={qrZoomValue}
              size={1024}
              style={{ width: "100%", height: "100%", display: "block" }}
              bgColor="#E8E8E8"
              fgColor="#000000"
              includeMargin={true}
              level="M"
            />
          </div>
        </div>
      ) : null}

      {/* Backdrop */}
      <div {...swipe.backdropProps} />
      <div {...swipe.surfaceProps} className={wrapperClass}>
        <div
          {...swipe.listProps}
          {...swipe.scrollProps}
          ref={receivePanelRef}
          className={panelClass}
          style={{ ...swipe.scrollProps?.style, WebkitOverflowScrolling: "touch" }}
          onClick={(e) => {
            e.stopPropagation();
          }}
        >
          {swipe.controls}
          <div className="pointer-events-none absolute inset-0" aria-hidden>
            {receiveView === "request_qr" ? (
              <div className={requestStyles.readyGlow}>
                <div className="absolute inset-0 bg-[radial-gradient(400px_circle_at_88%_0%,rgba(255,255,255,0.07),transparent_50%)]" />
                <div className="request-qr-glow-a absolute inset-0 bg-[radial-gradient(900px_circle_at_100%_75%,rgba(245,166,35,0.30),transparent_60%)]" />
                <div className="request-qr-glow-b request-qr-glow-up absolute inset-0 bg-[radial-gradient(700px_circle_at_0%_100%,rgba(245,166,35,0.20),transparent_65%)]" />
              </div>
            ) : receiveView === "request" ? (
              <div className={requestStyles.glow} />
            ) : receiveView === "share" ? (
              <>
                <div className="share-glow-breathe share-glow-halo-a absolute inset-0 bg-[radial-gradient(700px_circle_at_100%_50%,rgba(0,255,150,0.13),transparent_60%)]" />
                <div className="share-glow-halo-b absolute inset-0 bg-[radial-gradient(900px_circle_at_100%_75%,rgba(0,255,150,0.11),transparent_60%)]" />
                <div className="share-glow-breathe absolute inset-0 bg-[radial-gradient(700px_circle_at_0%_100%,rgba(0,255,150,0.08),transparent_65%)]" />
              </>
            ) : null}
          </div>

          <div
            {...swipe.handleProps}
            className={`relative flex shrink-0 justify-center -mt-1 pt-1 touch-none select-none cursor-grab active:cursor-grabbing ${
              receiveView === "choice" || receiveView === "request_qr" ? "pb-0" : "pb-2"
            }`}
            aria-hidden="true"
          >
            <span className={`block w-12 h-1.5 rounded-full ${
              receiveView === "request" ? "bg-white/[0.13]" : "bg-white/20"
            }`} />
          </div>
          {receiveView === "request" ? (
            <div {...swipe.handleProps} className="relative z-[66] flex flex-col items-start pb-3 pt-2 text-left">
              <h2 className="mt-[23px] text-[30px] font-light tracking-tight text-white">{headerTitle}</h2>
              <p className="mb-[3.5px] mt-px max-w-[34ch] text-[19px] font-light leading-[22.5px] text-white/50">{headerSubtitle}</p>
            </div>
          ) : receiveView === "share" ? (
            <div {...swipe.handleProps} className={`relative z-[66] flex flex-col items-start pb-3 pt-2 text-left ${qrStyles.heading}`}>
              <h2 className="mt-[10px] text-[30px] font-light tracking-tight text-white">{headerTitle}</h2>
              <p className="mb-[3.5px] mt-px max-w-[34ch] text-[19px] font-light leading-[22.5px] text-white/50">{headerSubtitle}</p>
            </div>
          ) : receiveView !== "choice" ? (
            <div {...swipe.handleProps} className={`relative z-[66] pb-3 flex flex-col ${qrStyles.heading} ${receiveView === "request_qr" ? "items-start text-start" : "items-center pt-2 text-center"}`}>
              <h2 className={`text-[30px] tracking-tight ${receiveView === "request_qr" ? "mt-4 font-light text-white" : "mt-[19px] font-bold text-white/95"}`}>
                {headerTitle}
              </h2>

              <p className={`max-w-[34ch] ${receiveView === "request_qr" ? "mb-[3.5px] mt-px text-[19px] font-light leading-[22.5px] text-white/50" : "mt-2 text-[14px] text-white/60 leading-relaxed"}`}>
                {headerSubtitle}
              </p>
            </div>
          ) : null}

          <div className={`flex-1 min-h-0 flex flex-col ${qrView ? qrStyles.content : ""}`}>
            {receiveView === "choice" ? (
              <div className="flex-1 min-h-0 flex flex-col">
                <div {...swipe.handleProps} className="pt-[80px] pb-0 flex flex-col items-center text-center">
                  <h3 className={`mt-1 text-[30px] font-semibold text-white/95 tracking-tight ${choiceStyles.title}`}>
                    {t(
                      "ui_receive_choice_decision_title",
                      "Comment souhaitez-vous recevoir ?",
                    )}
                  </h3>
                  <p className={`mt-2 text-[14px] text-white/60 max-w-[34ch] leading-relaxed ${choiceStyles.subtitle}`}>
                    {t(
                      "ui_receive_choice_decision_subtitle",
                      "Partagez vos coordonnées de réception ou créez une demande de paiement.",
                    )}
                  </p>
                </div>

                <div className="flex-1 min-h-0 flex flex-col justify-center gap-5 pt-[10px] pb-6">
                  <button
                    type="button"
                    className={`${choiceCardBaseClassName} ${choiceStyles.card} ${choiceStyles.share}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      switchReceiveView("share");
                    }}
                  >
                    <span className={choiceStyles.glassClip} aria-hidden="true">
                      <span className={choiceStyles.glass} />
                    </span>
                    <div className="flex items-center gap-3">
                      <div className={`w-13 h-13 rounded-[16px] bg-transparent flex items-center justify-center flex-shrink-0 ${choiceStyles.icon}`}>
                        <ShareAddressIcon className="w-12 h-12" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <div className="text-[18px] font-semibold text-white truncate">
                            {t(
                              "ui_receive_choice_share_title",
                              "Partager votre adresse",
                            )}
                          </div>
                          <ChevronRightIcon className={`w-5 h-5 ${choiceStyles.chevron}`} />
                        </div>
                        <div className="mt-1 text-[15px] leading-snug text-white/60">
                          {t(
                            "ui_receive_display_address_desc",
                            "Affichez votre QR code et votre adresse de réception.",
                          )}
                        </div>
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    className={`${choiceCardBaseClassName} ${choiceStyles.card} ${choiceStyles.request}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      switchReceiveView("request");
                    }}
                  >
                    <span className={choiceStyles.glassClip} aria-hidden="true">
                      <span className={choiceStyles.glass} />
                    </span>
                    <div className="flex items-center gap-3">
                      <div className={`w-13 h-13 rounded-[16px] bg-transparent flex items-center justify-center flex-shrink-0 ${choiceStyles.icon}`}>
                        <RequestIcon className="w-12 h-12" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <div className="text-[18px] font-semibold text-white truncate">
                            {t(
                              "ui_receive_choice_request_title",
                              "Demander un paiement",
                            )}
                          </div>
                          <ChevronRightIcon className={`w-5 h-5 ${choiceStyles.chevron}`} />
                        </div>
                        <div className="mt-1 text-[15px] leading-snug text-white/60">
                          {t(
                            "ui_receive_choice_request_desc",
                            "Créez une demande avec un montant, une devise et un message facultatif.",
                          )}
                        </div>
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            ) : null}

            {receiveView === "share" ? (
              <div className={`space-y-5 pt-2 relative z-[2] ${qrStyles.layout} ${qrStyles.share}`}>
                <DemoReceiveAccount
                  accounts={receiveAccounts}
                  activeId={activeWalletId}
                  accountLabel={accountLabel}
                  variant="share"
                  onSwitch={(id) => {
                    onSwitchReceiveAccount?.(id);
                    setCopyToast("");
                    setQrZoomValue(null);
                  }}
                />

                <div className={`qr-border-animated w-full flex flex-col items-center bg-[#232829] rounded-[20px] pt-10 pb-3 shadow-[0_2px_0_rgba(255,255,255,0.04)_inset,0_-2px_0_rgba(0,0,0,0.6)_inset,-10px_28px_55px_rgba(0,0,0,0.72),18px_10px_42px_rgba(0,0,0,0.38),2px_60px_36px_-16px_rgba(0,0,0,0.65),-6px_-14px_28px_rgba(0,0,0,0.22)] ${qrStyles.card}`}>
                  <span className="share-qr-glass" aria-hidden="true" />
                  <div
                    ref={receiveQrContainerRef}
                    className={`w-[280px] max-w-full aspect-square rounded-none p-3 cursor-pointer border-[20px] border-black ${qrStyles.code}`}
                    style={{ backgroundColor: "#E8E8E8" }}
                    onClick={() => setQrZoomValue(receiveQrValue)}
                  >
                    <QRCodeCanvas
                      value={receiveQrValue || ""}
                      size={qrPixelSize}
                      style={{ width: "100%", height: "100%" }}
                      bgColor="#E8E8E8"
                      fgColor="#000000"
                      includeMargin={false}
                      level="M"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setQrZoomValue(receiveQrValue)}
                    className={`mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[17px] text-white/70 hover:text-white/90 transition-colors duration-150 ${qrStyles.zoom}`}
                    aria-label={t(
                      "ui_enlarge_qr",
                      "Agrandir le QR code",
                    )}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="w-7 h-7"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7"
                      />
                    </svg>
                    {t("ui_enlarge_qr_label", "Agrandir le QR code")}
                  </button>
                </div>

                <div className={`grid grid-cols-2 gap-5 ${qrStyles.actions}`}>
                  <button
                    type="button"
                    onClick={async (e) => {
                      e.stopPropagation();
                      await handleCopyQr(false);
                    }}
                    className={[
                      "shimmer-seq shimmer-seq-2 mt-6 w-full h-11 px-2 rounded-[20px] bg-[#232829] ring-1 ring-white/10 ring-inset text-white/85 text-xs font-semibold",
                      "shadow-[0_4px_12px_rgba(0,0,0,0.4)] hover:ring-white/20 hover:bg-white/[0.04] transition-all duration-[140ms] active:scale-[0.99]",
                    ].join(" ")}
                  >
                    {t("ui_copy_address", "Copier l’adresse")}
                  </button>
                  <button
                    type="button"
                    onClick={async (e) => {
                      e.stopPropagation();
                      await handleShareQr();
                    }}
                    className="shimmer-seq shimmer-seq-1 mt-6 w-full h-11 rounded-[20px] bg-[#232829] text-white text-[17px] font-light tracking-wide py-2 px-3 transition-all duration-[140ms] inline-flex items-center justify-center gap-1.5 hover:bg-white/[0.04] scale-[1.04] active:scale-[0.98]"
                    style={{
                      boxShadow:
                        "0 4px 12px rgba(0,0,0,0.4), inset 0 0 0 1px rgba(255,255,255,0.10), inset 0 1px 0 rgba(255,255,255,0.06), inset 0 -8px 16px rgba(0,0,0,0.25)",
                    }}
                  >
                    <ShareIcon className="w-5 h-5" />
                    <span>{shareActionLabel}</span>
                  </button>
                </div>
              </div>
            ) : null}

            {receiveView === "request" ? (
              <div className="relative flex flex-1 flex-col gap-2 pt-8">
                <DemoReceiveAccount
                  accounts={receiveAccounts}
                  activeId={activeWalletId}
                  onSwitch={onSwitchReceiveAccount}
                  accountLabel={accountLabel}
                />

                <div className="pt-2">
                  <label className="block text-[11px] tracking-[0.22em] text-white/45 mb-2">
                    {t("ui_currency_1ed55673be", "Devise")}
                  </label>
                  <ModalSelect
                    value={requestCurrency}
                    onChange={setRequestCurrency}
                    onOpenChange={setRequestCurrencyOpen}
                    portal={Boolean(receivePanelRef.current)}
                    portalTarget={receivePanelRef.current}
                    options={(augmentedTokens || []).map((token) => {
                      const currencyUpper = String(
                        token.currency || "",
                      ).toUpperCase();
                      const fullName =
                        getCurrencyDescription(currencyUpper) || selectLabelByCurrency?.[token.currency] ||
                        selectLabelByCurrency?.[currencyUpper] ||
                        token.currency;
                      const labelLeft = fullName.length > 15 ? fullName.slice(0, 15) + "…" : fullName;
                      const baseLabelRight =
                        selectLabelRightByCurrency?.[token.currency] ||
                        selectLabelRightByCurrency?.[currencyUpper] ||
                        null;
                      const labelRight =
                        currencyUpper === "RLUSD" && unallocatedUsdValue !== null
                          ? formatUnits(unallocatedUsdValue, "USD")
                          : baseLabelRight;
                      return {
                        value: token.currency,
                        icon:
                          selectIconByCurrency?.[token.currency] ||
                          selectIconByCurrency?.[currencyUpper] ||
                          null,
                        label: labelLeft,
                        labelLeft: <span className="font-light">{labelLeft}</span>,
                        labelRight: !requestCurrencyOpen && token.currency === requestCurrency ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-light tracking-[0.01em] text-white/38">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="opacity-80">
                              <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z" stroke="currentColor" strokeWidth="1.7" />
                              <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.7" />
                            </svg>
                            {t("ui_balances_short_label_aa12", "Solde disponible")}
                          </span>
                        ) : labelRight,
                        labelMobile:
                          selectLabelMobileByCurrency?.[token.currency] ||
                          selectLabelMobileByCurrency?.[currencyUpper] ||
                          labelLeft,
                      };
                    })}
                    useNativeSelect={false}
                    hideSelected
                    showMobileOptionRight={true}
                    backdropClassName="bg-black/80 backdrop-blur-[4px] !z-[65]"
                    iconClassName="text-[22px] leading-none opacity-70 transition-opacity duration-150"
                    optionIconClassName="text-2xl leading-none opacity-60"
                    optionClassName="py-2 !text-base !text-white/60"
                    menuHeader={t("ui_your_balances_header", "Vos soldes")}
                    menuClassName={`bg-[#101415] max-h-[420px] overflow-y-auto overscroll-contain touch-pan-y !border-white/10 !ring-1 !ring-white/10 ring-inset rounded-b-[14px] ${requestStyles.currencyMenu}`}
                    openButtonClassName="!bg-white/10 !border !border-white/10 !border-b-0 !rounded-b-none !ring-1 !ring-white/10 !shadow-[0_8px_18px_rgba(0,0,0,0.45)]"
                    buttonClassName={`${requestStyles.currency} [&_path]:[stroke-width:1.2] bg-gradient-to-b from-[#101415] to-[#0d1214] ring-1 ring-white/[0.07] ring-inset rounded-[14px] px-3.5 py-1.5 text-xl text-white outline-none focus:outline-none cursor-pointer transition-all duration-150 shadow-[0_2px_8px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.06)]`}
                    selectClassName="xcannes-select w-full bg-white/[0.02] ring-1 ring-white/10 ring-inset rounded-[14px] px-3.5 py-1.5 text-xl text-white focus:outline-none transition-colors duration-150"
                  />
                </div>

                <div className="pt-4">
                  <label className="block text-[13px] tracking-normal font-light text-white/75 mb-2">
                    {t("ui_amount_7668986206", "Montant")}
                  </label>
                  <div className="relative z-[2] bg-[#111518] rounded-[18px]">
                    <TokenAmountInput
                      value={requestAmount}
                      onChange={setRequestAmount}
                      placeholder="0.00"
                      token={getDisplayCurrencyCode(requestCurrencyCode) || "USD"}
                      tokenClassName="text-white/70 drop-shadow-sm text-2xl font-light"
                      containerClassName={`${requestStyles.amount} pt-5 pb-5 rounded-[18px] bg-[#111518] ring-1 ring-white/10 ring-inset transition-all duration-200 shadow-[0_4px_18px_rgba(0,0,0,0.6),inset_0_16px_28px_rgba(255,255,255,0.08),inset_0_-14px_24px_rgba(0,0,0,0.30)] focus-within:ring-white/25 focus-within:shadow-[0_4px_18px_rgba(0,0,0,0.6),inset_0_16px_28px_rgba(255,255,255,0.08),inset_0_-14px_24px_rgba(0,0,0,0.30),0_0_0_1px_rgba(255,255,255,0.10),0_0_24px_rgba(255,255,255,0.06)] [&_input]:!text-4xl [&_input]:font-light [&_input]:placeholder:text-white/35`}
                    />
                  </div>
                </div>

                <div className="pt-4">
                  <label className="block text-[11px] tracking-[0.22em] text-white/45 mb-2">
                    {t("ui_message_optional_label", "Message facultatif")}
                  </label>
                  <div className={`relative z-[2] bg-[#101415] rounded-[12px] ${requestStyles.memo}`}>
                    <input
                      type="text"
                      value={requestMemo}
                      onChange={(e) => setRequestMemo(e.target.value.slice(0, 40))}
                      maxLength={40}
                      placeholder={t(
                        "ui_request_memo_placeholder",
                        "Motif de la demande",
                      )}
                      className="w-full ring-1 ring-white/10 ring-inset rounded-[12px] bg-[#101415] px-3.5 py-2 text-base font-light text-white placeholder:text-white/25 focus:outline-none transition-colors duration-150"
                    />
                  </div>
                </div>

                <div className="mt-auto pt-6 pb-[85px]">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleGenerateRequest();
                    }}
                    disabled={generateButtonDisabled}
                    className={[
                      requestStyles.submit,
                      "w-full h-14 rounded-[20px] text-[22px] font-semibold transition-all duration-200 tracking-[-0.01em]",
                      generateButtonDisabled
                        ? "text-white/90 cursor-not-allowed"
                        : "text-white hover:scale-[1.01] active:scale-[0.98]",
                    ].join(" ")}
                  >
                    {generateButtonDisabled ? (
                      <span className="inline-flex items-center gap-1.5 text-white/85">
                        <span className="text-[14px] font-light">
                          {t("ui_complete_request_cta", "Compléter votre demande")}
                        </span>
                        <span className="inline-flex items-end gap-[3px] mb-[-1px]">
                          <span
                            className={requestStyles.dot}
                            style={{ animationDelay: "0s" }}
                          >
                            ·
                          </span>
                          <span
                            className={requestStyles.dot}
                            style={{ animationDelay: "0.6s" }}
                          >
                            ·
                          </span>
                          <span
                            className={requestStyles.dot}
                            style={{ animationDelay: "1.2s" }}
                          >
                            ·
                          </span>
                        </span>
                      </span>
                    ) : (
                      t("ui_generate_request_fr", "Créer la demande")
                    )}
                  </button>

                  {generateError ? (
                    <div className="mt-2 text-xs text-red-300 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                      {generateError}
                    </div>
                  ) : null}
                </div>
              </div>
            ) : null}

            {receiveView === "request_qr" ? (
              <div className={`space-y-5 pt-[18px] pb-4 relative z-[2] ${qrStyles.layout}`}>
                <div className="flex justify-center pt-1 pb-1">
                  <DemoAccountPill
                    accountLabel={accountLabel}
                    prefix={t("ui_receive_receiving_account_label", "Compte de réception")}
                    variant="requestQr"
                    accent="amber"
                  />
                </div>

                <div className={`qr-border-animated shimmer-seq shimmer-seq-1 relative overflow-hidden w-full flex flex-col items-center bg-[#232829] rounded-[20px] pt-5 pb-2 shadow-[0_2px_0_rgba(255,255,255,0.04)_inset,0_-2px_0_rgba(0,0,0,0.6)_inset,12px_36px_52px_rgba(0,0,0,0.68),-14px_14px_38px_rgba(0,0,0,0.42),0_64px_30px_-20px_rgba(0,0,0,0.6),8px_-10px_22px_rgba(0,0,0,0.28)] ${qrStyles.card}`}>
                  <span aria-hidden="true" className="request-qr-glass" />
                  <div
                    ref={requestQrContainerRef}
                    className={`w-[240px] aspect-square rounded-none p-3 cursor-pointer border-[20px] border-black ${qrStyles.code}`}
                    style={{ backgroundColor: "#E8E8E8" }}
                    onClick={() => setQrZoomValue(requestQrValue)}
                  >
                    <QRCodeCanvas
                      value={requestQrValue}
                      size={qrPixelSize}
                      style={{ width: "100%", height: "100%" }}
                      bgColor="#E8E8E8"
                      fgColor="#000000"
                      includeMargin={true}
                      level="M"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setQrZoomValue(requestQrValue)}
                    className={`mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[17px] text-white/70 hover:text-white/90 transition-colors duration-150 ${qrStyles.zoom}`}
                    aria-label={t(
                      "ui_enlarge_qr",
                      "Agrandir le QR code",
                    )}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="w-7 h-7"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7"
                      />
                    </svg>
                    {t("ui_enlarge_qr_label", "Agrandir le QR code")}
                  </button>
                </div>

                <div className="relative z-10 !mt-2 text-center">
                  <div className={`request-qr-amount-breathe wallet-request-amount-shimmer text-[40px] font-light tracking-tight leading-none text-white ${qrStyles.amount}`}>
                    {requestDisplayAmountLabel}
                  </div>
                </div>
                <div className={`shimmer-seq shimmer-seq-5 relative !mt-1.5 flex flex-col gap-1 overflow-hidden rounded-[14px] bg-[#232829] px-3 py-2 ring-1 ring-inset ring-white/15 ${qrStyles.details}`}>
                  <span aria-hidden="true" className="request-qr-glass-details" />
                  <div className="flex items-center justify-between gap-2 text-[13px] font-medium">
                    <span className="text-white/70">{t("ui_date_time_label", "Date & Heure")}</span>
                    <span className="text-white/95">{requestDateLabel}</span>
                  </div>
                  {generatedRequest.memo ? (
                    <div className="flex items-start justify-between gap-2 text-[13px] font-medium">
                      <span className="shrink-0 text-white/70">{t("ui_memo_label", "Motif")}</span>
                      <span className="min-w-0 break-words text-end text-white/95">{generatedRequest.memo}</span>
                    </div>
                  ) : null}
                </div>
                <div className={`grid grid-cols-2 gap-3 ${qrStyles.actions}`}>
                  <button
                    type="button"
                    onClick={async (e) => {
                      e.stopPropagation();
                      await handleCopyQr(true);
                    }}
                    className={[
                      "shimmer-seq shimmer-seq-3 w-full h-11 rounded-[20px] bg-[#232829] ring-1 ring-white/10 ring-inset text-white/85 text-xs font-semibold",
                      "shadow-[0_4px_12px_rgba(0,0,0,0.4)] hover:ring-white/20 hover:bg-white/[0.04] transition-all duration-[140ms] active:scale-[0.99]",
                    ].join(" ")}
                  >
                    {t("ui_copy_request", "Copier la demande")}
                  </button>
                  <button
                    type="button"
                    onClick={() => flashCopyToast(t("ui_shared_ok_5c1d2e7f9a", "Partagé"))}
                    className="shimmer-seq shimmer-seq-2 w-full h-11 rounded-[20px] bg-[#232829] text-white text-[17px] font-light tracking-wide py-2 px-3 transition-all duration-[140ms] inline-flex items-center justify-center gap-2.5 hover:bg-white/[0.04] scale-[1.04] active:scale-[0.98]"
                    style={{
                      boxShadow:
                        "0 4px 12px rgba(0,0,0,0.4), inset 0 0 0 1px rgba(255,255,255,0.10), inset 0 1px 0 rgba(255,255,255,0.06), inset 0 -8px 16px rgba(0,0,0,0.25)",
                    }}
                  >
                    <ShareIcon className="w-5 h-5" />
                    <span>{t("ui_share_qr_cta", "Partager")}</span>
                  </button>
                </div>
                <p role="status" className={`!mt-2 min-h-4 text-center text-[11px] text-xcannes-green/90 ${qrStyles.status}`}>{copyToast}</p>
                <button type="button" onClick={returnToRequest} className="mx-auto block px-3 py-1 text-sm text-white/60 transition-colors hover:text-white max-md:hidden">
                  {t("ui_back", "Retour")}
                </button>
              </div>
            ) : null}

            {copyToast && receiveView !== "request_qr" ? (
              <div role="status" className="mt-3 text-[11px] text-xcannes-green/90 text-center">
                {copyToast}
              </div>
            ) : null}
          </div>
        </div>
        <DemoHomeIndicator
          barClassName={receiveView === "request" ? "bg-white/[0.13]" : undefined}
          hideOnMobile={receiveView === "request" || receiveView === "share"}
        />
      </div>
    </>
  );

  if (typeof document === "undefined") return null;
  return renderPortal(content);
}
