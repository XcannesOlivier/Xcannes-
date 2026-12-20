"use client";

import DemoAccountPill from "../components/DemoAccountPill";
import DemoHomeIndicator from "../components/DemoHomeIndicator";
import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { useTranslation } from "next-i18next";
import TokenAmountInput from "@/components/ui/TokenAmountInput";
import { useModalTransition } from "@/hooks/useModalTransition";
import DemoCurrencyPicker from "../components/DemoCurrencyPicker";
import { useDemoDismissLayer } from "../components/DemoDismissControls";
import { useDemoWalletPortal } from "../components/DemoWalletPortal";
import useDemoDropdownPlacement from "../hooks/useDemoDropdownPlacement";
import useDemoVisibleFrame from "../hooks/useDemoVisibleFrame";
import { getDemoConversionQuote } from "../DemoWalletModel";
import { formatAmountWithSymbol, getCurrencyFlag, getDisplayCurrencyCode } from "../demoWalletDashboardConfig";
import { useDemoCurrencyDescription } from "../utils/demoCurrencyDescriptions";
import styles from "../DemoWalletFrame.module.css";
import conversionStyles from "./DemoConversion.module.css";
import DemoTransactionProgress from "./DemoTransactionProgress";
import useDemoWalletSheetSwipe from "./useDemoWalletSheetSwipe";

const amountBox = `pt-5 pb-5 rounded-[18px] bg-[#111518] ring-1 ring-white/10 ring-inset transition-all duration-200 shadow-[0_4px_18px_rgba(0,0,0,0.6),inset_0_16px_28px_rgba(255,255,255,0.08),inset_0_-14px_24px_rgba(0,0,0,0.30)] focus-within:ring-white/25 focus-within:shadow-[0_4px_18px_rgba(0,0,0,0.6),inset_0_16px_28px_rgba(255,255,255,0.08),inset_0_-14px_24px_rgba(0,0,0,0.30),0_0_0_1px_rgba(255,255,255,0.10),0_0_24px_rgba(255,255,255,0.06)] wallet-amount-shimmer [&_input]:font-light [&_input]:placeholder:text-white/35 ${conversionStyles.amountBox}`;
const currencyButton = "flex w-full items-center justify-between gap-2 bg-gradient-to-b from-[#101415] to-[#0d1214] ring-1 ring-white/[0.07] ring-inset rounded-[14px] px-3.5 text-xl text-white font-light transition-all duration-150 shadow-[0_2px_8px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.06)]";
const activeButton = "!bg-white/10 !ring-1 !ring-white/10 !shadow-[0_8px_18px_rgba(0,0,0,0.45)]";
const rotateStyle = {
  background: "linear-gradient(160deg, #1a1f22 0%, #111518 100%)",
  boxShadow: "0 0 0 1px rgba(255,255,255,0.09), 0 6px 18px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.11), inset 0 -6px 12px rgba(0,0,0,0.35)",
};

function CurrencyFlag({ code, icon, compact }) {
  if (!code) return null;
  if (icon?.src) return <Image src={icon.src} alt="" width={16} height={16} className="h-4 w-4 shrink-0 object-contain" />;
  return <span aria-hidden="true" className={compact ? "shrink-0 text-2xl leading-none opacity-60" : "shrink-0 text-[22px] leading-none"}>{icon || getCurrencyFlag(code)}</span>;
}

function ConversionCurrencySelect({
  label, value, codes, balances, symbols, calculateUnits, formatNumber, open,
  onToggle, onSelect, footer, isTarget = false, aboveBackdrop = false, disabled,
}) {
  const { t } = useTranslation("common");
  const getCurrencyDescription = useDemoCurrencyDescription();
  const triggerRef = useRef(null);
  const dropdownRef = useRef(null);
  const panelId = useId();
  const { shouldRender, isClosing } = useModalTransition(open, { duration: 130, durationMobile: 130 });
  const placement = useDemoDropdownPlacement(triggerRef, dropdownRef, open && shouldRender, isTarget ? 250 : 450);
  const opensAbove = placement?.opensAbove;
  const formatName = (code) => getCurrencyDescription(code) || code;
  const select = (code) => {
    onSelect(code);
    triggerRef.current?.focus({ preventScroll: true });
  };

  return (
    <div className={`relative ${shouldRender ? "z-[75]" : aboveBackdrop ? "z-[70]" : ""}`}>
      <div className={`mb-2 text-[13px] font-light text-white/55 ${conversionStyles.fieldLabel}`}>{label}</div>
      <div className="relative">
        <button
          ref={triggerRef}
          type="button"
          disabled={disabled}
          aria-label={label}
          aria-expanded={open}
          aria-controls={shouldRender ? panelId : undefined}
          onClick={onToggle}
          className={`${currencyButton} ${conversionStyles.currencyTrigger} ${isTarget ? "py-2" : "py-1.5"} ${shouldRender ? `${activeButton} ${opensAbove ? "!rounded-t-none" : "!rounded-b-none"}` : ""}`}
        >
          <span className="flex min-w-0 flex-1 items-center gap-2">
            <CurrencyFlag code={value} icon={symbols?.[value]} />
            <span className="truncate" title={formatName(value)}>{formatName(value)}</span>
            {!open && value ? (
              <span className="ms-auto inline-flex shrink-0 items-center gap-[3px] text-[10px] font-light text-white/30">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0 opacity-50">
                  <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z" stroke="currentColor" strokeWidth="1.5" />
                  <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5" />
                </svg>
                {t("ui_balances_short_label_aa12", "Solde disponible")}
              </span>
            ) : null}
          </span>
          <svg className={`h-3 w-3 shrink-0 transition-transform duration-100 ${open ? "rotate-180" : ""}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="m19 9-7 7-7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        {shouldRender ? (
          <div
            id={panelId}
            ref={dropdownRef}
            data-modal-select-dropdown
            inert={isClosing ? "" : undefined}
            aria-hidden={isClosing || undefined}
            style={{ maxHeight: placement?.maxHeight }}
            className={`absolute z-50 w-full overflow-y-auto overscroll-contain bg-[#101415] pt-1 shadow-2xl ring-1 ring-inset ring-white/10 touch-pan-y ${opensAbove ? "bottom-full origin-bottom rounded-t-[14px]" : "top-full origin-top rounded-b-[14px]"} ${styles.convertMenu} ${isTarget ? "max-h-[250px]" : "max-h-[450px]"} ${isClosing ? styles.convertMenuClosing : ""}`}
          >
            <div className="flex justify-end px-3 pb-1 pt-2">
              <span className={`rounded px-1.5 py-0.5 text-[11px] font-thin leading-none text-white/50 ${styles.convertBalancesHeader}`}>{t("ui_your_balances_header", "Vos soldes")}</span>
            </div>
            {codes.filter((code) => code !== value).map((code) => {
              const isNew = isTarget && !balances.has(code);
              const hint = isNew ? t("ui_new_currency_line_auto_activate_a1b2c3", {
                defaultValue: "the {{currency}} line will be created automatically.",
                currency: code,
              }) : undefined;
              return (
                <button
                  type="button"
                  key={code}
                  onClick={() => select(code)}
                  title={hint}
                  className="flex w-full items-start gap-2 px-3 py-2 text-start text-base font-light text-white/60 hover:bg-white/10"
                >
                  <CurrencyFlag code={code} icon={symbols?.[code]} compact />
                  <span className="min-w-0 flex-1 truncate">
                    {formatName(code)} {hint ? <span className="text-[11px] text-white/35">{hint}</span> : null}
                  </span>
                  <span className="ms-auto inline-flex shrink-0 items-baseline gap-[3px] tabular-nums text-white/30">
                    {formatNumber(calculateUnits(code))}
                    <span className="text-[0.78em]">{code}</span>
                  </span>
                </button>
              );
            })}
            {footer ? <div className="px-2 py-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">{footer(select)}</div> : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default function DemoWalletDashboardSwapModal({
  open, onClose, walletLabel, currencyLines, swapCurrencyOptions,
  convertBaseCurrency, setConvertBaseCurrency: setBase,
  convertQuoteCurrency, setConvertQuoteCurrency: setQuote,
  convertAmount, setConvertAmount, handleDemoConvert, convertProcessing,
  rlusdPerUnitRates, selectIconByCurrency,
}) {
  const renderPortal = useDemoWalletPortal();
  const { t, i18n } = useTranslation("common");
  const locale = i18n?.language || "en";
  const contentRef = useRef(null);
  const invertTimer = useRef(null);
  const submitRevision = useRef(0);
  const [menu, setMenu] = useState(null);
  const [rotating, setRotating] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [receipt, setReceipt] = useState(null);
  const showForm = open && !receipt;
  const showProgress = open && (convertProcessing || Boolean(receipt));
  const { shouldRender, isClosing } = useModalTransition(showForm, { duration: 400, durationMobile: 400 });
  const swipe = useDemoWalletSheetSwipe({
    open: showForm && !showProgress,
    isClosing,
    onClose,
    scrollRef: contentRef,
    blocked: Boolean(menu),
    fullPanelSwipe: true,
  });
  useDemoVisibleFrame(swipe.surfaceProps.ref, showForm && shouldRender && !showProgress);
  useDemoDismissLayer(showForm && !showProgress && Boolean(menu), () => setMenu(null), contentRef, 10011);

  useEffect(() => {
    if (!open) {
      setMenu(null);
      setSubmitError("");
      setRotating(false);
      setReceipt(null);
    }
    return () => {
      submitRevision.current += 1;
      clearTimeout(invertTimer.current);
    };
  }, [open]);

  useEffect(() => {
    if (!showForm || !shouldRender || showProgress) return;
    let frame;

    function keepAmountVisible() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const field = document.activeElement;
        if (field?.matches('input[inputmode="decimal"]') && contentRef.current?.contains(field)) {
          field.scrollIntoView({ block: "nearest" });
        }
      });
    }

    const viewport = window.visualViewport;
    viewport?.addEventListener("resize", keepAmountVisible);
    return () => {
      cancelAnimationFrame(frame);
      viewport?.removeEventListener("resize", keepAmountVisible);
    };
  }, [showForm, shouldRender, showProgress]);

  if (showProgress) return renderPortal(<DemoTransactionProgress kind="conversion" receipt={receipt} onClose={onClose} />);
  if (!shouldRender || receipt) return null;

  const quoteMenuOpen = menu === "quote";
  const base = getDisplayCurrencyCode(convertBaseCurrency);
  const quote = getDisplayCurrencyCode(convertQuoteCurrency);
  const balances = new Map((currencyLines || []).map(({ currencyCode, allocatedRlusd }) => [currencyCode, allocatedRlusd]));
  const codes = [...new Set(["USD", ...(swapCurrencyOptions || []).filter((code) => code !== "RLUSD" && code !== "XRP")])];
  const targetCodes = quote && !codes.includes(quote) ? [...codes, quote] : codes;
  const baseCodes = base && !codes.includes(base) ? [...codes, base] : codes;
  const number = (value, max = 2) => value.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: max });
  const money = (value, code) => formatAmountWithSymbol(locale, value, code, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const units = (code) => (balances.get(code) || 0) / (rlusdPerUnitRates?.[code] || 1);
  const amount = Number(convertAmount);
  const validAmount = Number.isFinite(amount) && amount > 0;
  const same = Boolean(base && quote && base === quote);
  const baseRate = rlusdPerUnitRates?.[base];
  const quoteRate = rlusdPerUnitRates?.[quote];
  const rateValid = baseRate > 0 && quoteRate > 0 && !same;
  const unitRate = rateValid ? getDemoConversionQuote(1, baseRate, quoteRate).toAmount : null;
  const rateText = (max = 2) => unitRate !== null ? `1 ${base} = ${number(unitRate, max)} ${quote}` : "—";
  const estimate = rateValid && validAmount ? getDemoConversionQuote(amount, baseRate, quoteRate) : null;
  const available = units(base);
  const insufficient = validAmount && amount > available + 1e-8;
  const warning = same
    ? t("ui_convert_same_asset_warning_6f13d5c9c2", "Veuillez choisir 2 actifs différents.")
    : insufficient
      ? t("ui_insufficient_balance_convert_a3b4c5d6", {
          defaultValue: "Solde insuffisant. Disponible : {{amount}} {{currency}}",
          amount: available.toLocaleString(locale, { maximumFractionDigits: 2 }),
          currency: base,
        })
      : "";
  const disabled = convertProcessing || !estimate || Boolean(warning);
  const update = (setter) => (value) => {
    setSubmitError("");
    setter(value);
  };
  const choose = (setter) => (value) => {
    update(setter)(value);
    setMenu(null);
  };
  const invert = () => {
    if (!base || !quote || convertProcessing) return;
    setSubmitError("");
    setBase(quote);
    setQuote(base);
    setRotating(true);
    clearTimeout(invertTimer.current);
    invertTimer.current = setTimeout(() => setRotating(false), 420);
  };
  const submit = async () => {
    if (disabled) return;
    const revision = ++submitRevision.current;
    setSubmitError("");
    try {
      const result = await handleDemoConvert();
      if (revision !== submitRevision.current) return;
      if (result?.event) {
        setReceipt({ event: result.event });
      } else {
        setSubmitError(result?.error || t("demo_error_generic", "Action impossible (démo)."));
      }
    } catch {
      if (revision !== submitRevision.current) return;
      setSubmitError(t("demo_error_generic", "Action impossible (démo)."));
    }
  };
  const selectProps = {
    balances,
    symbols: selectIconByCurrency,
    calculateUnits: units,
    formatNumber: number,
    disabled: convertProcessing,
  };

  return renderPortal(
    <>
      <div {...swipe.backdropProps} />
      <div className="pointer-events-none fixed inset-0 z-[10001] flex items-end justify-center">
        <div
          {...swipe.surfaceProps}
          {...swipe.listProps}
          role="dialog"
          aria-modal="true"
          aria-label={t("ui_convert_title_main", "Convertissez vos devises")}
          className={`pointer-events-auto relative flex min-h-0 w-full flex-col overflow-hidden rounded-none bg-elevated wallet-modal-panel wallet-convert-modal shadow-[inset_0_-26px_46px_rgba(0,0,0,0.55)] ${conversionStyles.panel} ${swipe.panelAnimation}`}
          onClick={(event) => event.stopPropagation()}
        >
          {swipe.controls}
          {menu ? (
            <div aria-hidden="true" className="absolute inset-0 z-[45] bg-black/80 backdrop-blur-[4px]" onClick={() => setMenu(null)} />
          ) : null}
          <div ref={contentRef} {...swipe.scrollProps} data-demo-form-scroll className={`min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain p-4 pb-[calc(28px+env(safe-area-inset-bottom,0px))] [scrollbar-width:none] ${conversionStyles.content}`}>
            <div {...swipe.handleProps} className={`relative -mt-1 flex touch-none cursor-grab select-none justify-center pb-2 pt-1 active:cursor-grabbing ${conversionStyles.handle}`} aria-hidden="true">
              <span className="block h-1.5 w-12 rounded-full bg-white/20" />
            </div>
            <div className={`${styles.convertForm} ${conversionStyles.form}`}>
              <div className={`flex flex-col gap-4 pt-1 ${conversionStyles.layout}`}>
                <header className={`relative text-center ${conversionStyles.heading} ${menu ? "z-[70]" : ""}`} {...swipe.handleProps}>
                  <h3 className={`text-[30px] font-light tracking-tight text-white ${conversionStyles.title}`}>{t("ui_convert_title_main", "Convertissez vos devises")}</h3>
                  <p className={`mx-auto mt-2 max-w-[34ch] text-[19px] font-light leading-tight text-white/50 ${conversionStyles.subtitle}`}>{t("ui_convert_subtitle_main", "Choisissez les devises et le montant à convertir.")}</p>
                  <div className={`mt-[14px] mb-[6px] flex justify-center ${conversionStyles.account}`}>
                    <DemoAccountPill accountLabel={walletLabel} variant="convert" />
                  </div>
                </header>

                <div className={`space-y-3 ${conversionStyles.controls}`}>
                  <ConversionCurrencySelect
                    {...selectProps}
                    label={t("ui_convert_from_label", "Vous convertissez")}
                    codes={baseCodes}
                    value={base}
                    aboveBackdrop={quoteMenuOpen}
                    onSelect={choose(setBase)}
                    open={menu === "base"}
                    onToggle={() => setMenu(menu === "base" ? null : "base")}
                  />

                  <div className={`relative ${menu === "base" ? "invisible" : quoteMenuOpen ? "z-[70]" : ""}`}>
                    <div className={`flex items-center gap-3 px-2 pb-2 text-white/45 ${conversionStyles.rate}`}>
                      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-white/20" />
                      <span className="relative -top-px whitespace-nowrap text-[11px] leading-none tracking-[0.02em]" dir="ltr">{rateText()}</span>
                      <span className="h-px flex-1 bg-gradient-to-l from-transparent to-white/20" />
                    </div>
                    <div className="relative mb-6">
                      <TokenAmountInput value={convertAmount} onChange={update(setConvertAmount)} placeholder="0.00" token={base || "USD"} tokenClassName="text-2xl font-light text-white/70 drop-shadow-sm" containerClassName={amountBox} />
                      <button
                        type="button"
                        disabled={convertProcessing}
                        onClick={invert}
                        className={`absolute bottom-0 left-1/2 z-20 flex h-10 w-10 -translate-x-1/2 translate-y-1/2 items-center justify-center rounded-full transition-all duration-200 hover:brightness-125 active:scale-90 ${rotating ? "scale-90" : ""}`}
                        style={rotateStyle}
                        aria-label={t("ui_swap_currencies", "Inverser les devises")}
                      >
                        <svg
                          width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.65)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                          className={`transition-transform duration-[380ms] ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none ${rotating ? "rotate-180" : ""}`} aria-hidden="true"
                        >
                          <polyline points="17 1 21 5 17 9" />
                          <path d="M3 11V9a4 4 0 0 1 4-4h14" />
                          <polyline points="7 23 3 19 7 15" />
                          <path d="M21 13v2a4 4 0 0 1-4 4H3" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  <ConversionCurrencySelect
                    {...selectProps}
                    isTarget
                    label={t("ui_convert_to_label", "Vous recevez")}
                    codes={targetCodes}
                    value={quote}
                    onSelect={choose(setQuote)}
                    open={quoteMenuOpen}
                    onToggle={() => setMenu(quoteMenuOpen ? null : "quote")}
                    footer={(select) => (
                      <DemoCurrencyPicker
                        conversion
                        heldCurrencies={balances}
                        onSelect={select}
                        portalTarget={swipe.surfaceProps.ref.current}
                        triggerClassName="inline-flex w-full items-center justify-center rounded-[8px] px-3 py-1.5 text-[12.5px] font-light leading-tight text-white/50 transition-colors hover:text-white/75"
                        triggerLabel={t("ui_choose_new_currency_plus_account", "+ Ajouter une devise au compte")}
                      />
                    )}
                  />
                </div>

                <div className={`space-y-2 ${conversionStyles.summary}`}>
                  <div className="overflow-hidden rounded-[16px]">
                    <div className={`flex flex-col gap-0.5 px-6 py-2 text-[11px] font-light tabular-nums text-white/40 ${conversionStyles.fees}`}>
                      <span>{t("statement_conversion_fee_label", "Frais")} — {money(estimate?.feeUsd || 0, "USD")}</span>
                      <span>{t("ui_exchange_rate_label", "Taux de change")} — <bdi>{rateText(4)}</bdi></span>
                    </div>
                    <div className={`mt-3 px-3 ${conversionStyles.divider}`}><div className="h-px rounded-full bg-white/45" /></div>
                    <div className={`mx-1 mb-1 mt-0.5 flex items-center justify-between gap-2 rounded-[12px] px-4 py-4 ${conversionStyles.total}`}>
                      <span className="text-[15px] font-light tracking-[0.02em] text-white/45">{t("ui_total_received_label", "Total reçu")}</span>
                      <span className={`text-3xl font-light tracking-tight text-white ${conversionStyles.totalValue}`}>{quote ? money(estimate?.toAmount || 0, quote) : "—"}</span>
                    </div>
                  </div>
                  {submitError ? <p role="alert" className="rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-200 ring-1 ring-inset ring-red-500/30">{submitError}</p> : null}
                </div>

                <div className={`pt-1 ${conversionStyles.footer}`}>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={submit}
                    className={`flex h-[52px] w-full items-center justify-center rounded-[14px] text-[22px] font-light tracking-[-0.01em] transition-all duration-200 ${styles.convertAction} ${disabled ? "cursor-not-allowed text-white/90 ring-[0.5px] ring-inset ring-xcannes-green/30" : "text-white hover:scale-[1.01] active:scale-[0.98]"}`}
                  >
                    {convertProcessing ? t("ui_converting_71c2b9a4e5", "Conversion…") : warning ? (
                      <span className="inline-flex items-center gap-2 px-3 text-[13px] leading-snug">
                        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-white" fill="none" aria-hidden="true">
                          <path d="M12 3.5 21.5 20h-19L12 3.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
                          <path d="M12 10v4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                          <circle cx="12" cy="17.25" r="0.9" fill="currentColor" />
                        </svg>
                        {warning}
                      </span>
                    ) : disabled ? (
                      <span className="inline-flex items-center gap-1.5 text-[14px] text-white/85">
                        {t("ui_swap_fill_cta", "Choisissez les devises et le montant")}
                        <span className="-mb-px inline-flex items-end gap-[3px]" aria-hidden="true">
                          {[0, 0.6, 1.2].map((delay) => <span key={delay} className={styles.processingDot} style={{ animationDelay: `${delay}s` }}>·</span>)}
                        </span>
                      </span>
                    ) : `${t("ui_convert_cta_fr", "Convertir")} ${number(amount)} ${base}`}
                  </button>
                </div>
              </div>
            </div>
          </div>
          <DemoHomeIndicator hideOnMobile />
        </div>
      </div>
    </>,
  );
}
