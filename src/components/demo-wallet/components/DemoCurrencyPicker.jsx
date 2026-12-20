import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "next-i18next";
import { ChevronDownIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { DemoDismissButton, useDemoDismissDrag, useDemoDismissLayer, useDemoSwipeScroll } from "./DemoDismissControls";
import styles from "../DemoWalletFrame.module.css";
import { useDemoWalletPageClose, useDemoWalletPortal } from "./DemoWalletPortal";
import { DEMO_RATES_USD_PER_UNIT } from "../DemoWalletModel";
import { useDemoCurrencyDescription } from "../utils/demoCurrencyDescriptions";
import DemoCurrencyAccount from "./DemoCurrencyAccount";

const POPULAR_CODES = ["CNY", "HKD", "NZD", "SEK", "NOK"];
const FLAG_OVERRIDES = { EUR: "🇪🇺", XAF: "🌍" };
const CURRENCIES = Object.keys(DEMO_RATES_USD_PER_UNIT)
  .filter((code) => code !== "USD" && code !== "RLUSD")
  .sort()
  .map((code) => ({
    code,
    flag: FLAG_OVERRIDES[code] ||
      String.fromCodePoint(...Array.from(code.slice(0, 2), (letter) =>
        0x1f1e6 + letter.charCodeAt(0) - "A".charCodeAt(0),
      )),
  }));

function AddCurrencyIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v8M8 12h8" />
    </svg>
  );
}

export default function DemoCurrencyPicker({
  onSelect, portalTarget, triggerClassName, triggerLabel, navigationKey, conversion = false, heldCurrencies,
  walletLabel, walletAddress,
}) {
  const { t } = useTranslation("common");
  const getCurrencyDescription = useDemoCurrencyDescription();
  const currencies = useMemo(() => CURRENCIES.map((currency) => ({
    ...currency,
    name: getCurrencyDescription(currency.code) || currency.code,
  })), [getCurrencyDescription]);
  const renderPortal = useDemoWalletPortal();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const triggerRef = useRef(null);
  const listRef = useRef(null);
  const close = () => {
    setOpen(false);
    triggerRef.current?.focus({ preventScroll: true });
  };
  const closePage = useDemoWalletPageClose(close);
  const { overlayRef, translateY, dragging, maybeStartDrag, handlePointerMove, handlePointerEnd } =
    useDemoDismissDrag({ open, onClose: closePage, scrollContainerRef: listRef });
  const scrollProps = useDemoSwipeScroll(open, conversion ? undefined : listRef);
  const startFixedSwipe = (event) => {
    if (!event.target.closest("input, textarea, select, button, a, label, [role='button']")) {
      maybeStartDrag(event, "fixed");
    }
  };
  useDemoDismissLayer(open, close, overlayRef, 10020);

  useEffect(() => {
    if (open) overlayRef.current?.focus();
  }, [open, overlayRef]);

  const term = search.trim().toLowerCase();
  const filtered = currencies.filter(({ code, name }) =>
    code.toLowerCase().includes(term) || name.toLowerCase().includes(term),
  );
  const popular = [
    ...POPULAR_CODES.map((code) => currencies.find((entry) => entry.code === code)),
    ...currencies.filter(({ code }) => !POPULAR_CODES.includes(code)),
  ]
    .filter(({ code }) => !heldCurrencies?.has(code))
    .slice(0, 5);
  const select = (code) => {
    onSelect(code);
    close();
  };
  const title = conversion
    ? t("ui_select_currency_title", "Ajouter une devise")
    : t("demo_trustlines_add", "Ajouter une devise");

  const panel = open ? (
        <div
          className={`${portalTarget ? "absolute" : "fixed"} inset-0 z-[10020]`}
          onClick={(event) => event.stopPropagation()}
          onMouseDown={(event) => event.stopPropagation()}
          onPointerDown={(event) => event.stopPropagation()}
          onPointerMove={(event) => event.stopPropagation()}
          onPointerUp={(event) => event.stopPropagation()}
          onPointerCancel={(event) => event.stopPropagation()}
          onTouchMove={(event) => event.stopPropagation()}
        >
          <div className="absolute inset-0 bg-black/80" onClick={close} style={conversion ? undefined : {
            opacity: Math.max(0, 1 - translateY / 420),
            transition: dragging ? "none" : "opacity 180ms ease-out",
          }} />
          <div
            ref={overlayRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className={`absolute inset-0 ${conversion ? "bg-elevated" : "bg-[#0b0f10]"} flex flex-col min-h-0 overflow-hidden pb-[env(safe-area-inset-bottom)] outline-none`}
            style={{
              transform: `translateY(${translateY}px)`,
              opacity: conversion ? undefined : Math.max(0, 1 - translateY / 420),
              transition: dragging ? "none" : "transform 180ms ease-out, opacity 180ms ease-out",
            }}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
          >
            <DemoDismissButton onClick={closePage} />
            <header className="touch-none" onPointerDown={(event) => maybeStartDrag(event, "fixed")}>
              <div className=" flex justify-center pt-3 pb-1">
                <div className="flex h-5 w-16 items-center justify-center" aria-hidden="true">
                  <span className="block w-12 h-1.5 rounded-full bg-white/20" />
                </div>
              </div>
              <div className="relative px-4 py-4">
                <div className="flex items-center gap-3">
                  <AddCurrencyIcon className="h-7 w-7 shrink-0 text-xcannes-green" />
                  <h3 className="text-white/80  font-light text-[30px]  tracking-tight">{title}</h3>
                </div>
                <p className="mt-2 text-[15px]  font-light text-white/50 leading-relaxed ">
                  {t("ui_select_currency_subtitle_add_currency", "Choisissez une devise. Elle sera ajoutée automatiquement lors de votre première transaction.")}
                </p>
              </div>
            </header>
            <div
              className={`px-4 pb-4 ${conversion ? "" : "touch-none"}`}
              style={{ paddingTop: conversion ? "clamp(20px, 3vw, 32px)" : 20 }}
              onPointerDown={conversion ? undefined : startFixedSwipe}
            >
              <label className="relative block">
                {conversion ? (
                  <MagnifyingGlassIcon aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45" />
                ) : (
                  <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45">
                    <path fillRule="evenodd" clipRule="evenodd" d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM2 9a7 7 0 1 1 12.391 4.273l2.168 2.168a1 1 0 0 1-1.414 1.414l-2.168-2.168A7 7 0 0 1 2 9Z" />
                  </svg>
                )}
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  aria-label={t("ui_search_currency_045b7c357f", "Rechercher une devise…")}
                  placeholder={t("ui_search_currency_045b7c357f", "Rechercher une devise…")}
                  className="w-full pl-11 pr-4 py-2.5 bg-transparent ring-1 ring-white/10 ring-inset rounded-3xl text-white font-light focus:outline-none focus:ring-white/20 transition-all duration-150"
                />
              </label>
              {popular.length > 0 && <div className="mt-4">
                <div className="mb-2 text-[11px] tracking-[0.14em] text-white/45 font-medium">{t("ui_popular_currencies", "Populaires")}</div>
                <div className="grid grid-cols-5 gap-2">
                  {popular.map(({ code, flag, name }, index) => (
                    <button key={code} type="button" onClick={() => select(code)} className={`rounded-xl px-2 py-1.5 ring-1 bg-white/[0.03] ring-white/[0.07] text-white/80 hover:bg-white/[0.06] hover:ring-white/15 transition-colors flex flex-col items-center text-center gap-0.5 min-h-[64px] ${styles.convertCurrencyEntry}`} style={{ "--entry-offset": "-30px", animationDelay: `${index * 50}ms` }}>
                      <span className="text-xl leading-none">{flag}</span>
                      <span className="text-[13px] font-mono leading-tight">{code}</span>
                      <span className="text-[11px] text-white/55 leading-tight truncate w-full">{name}</span>
                    </button>
                  ))}
                </div>
              </div>}
            </div>
            <div ref={listRef} {...scrollProps} className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y px-4" onPointerDown={(event) => maybeStartDrag(event, "list")}>
              {filtered.length ? filtered.map(({ code, name, flag }, index) => {
                const held = heldCurrencies?.has(code);
                return (
                <button
                  key={code}
                  type="button"
                  disabled={held}
                  onClick={() => select(code)}
                  className={`w-full flex items-center gap-3 px-2 py-3 text-left border-b border-white/5 last:border-b-0 bg-white/[0.03] ${held ? "text-white/40 cursor-default" : "hover:bg-white/[0.06] text-white/80 group"} ${styles.convertCurrencyEntry}`}
                  style={{ "--entry-offset": "30px", animationDelay: `${index * 50}ms` }}
                >
                  <span className="text-lg">{flag}</span>
                  <span className="min-w-0 flex-1 flex items-center gap-2">
                    <span className="text-sm font-light font-mono whitespace-nowrap">{code}</span>
                    <span className="text-sm text-white/55 truncate">{name}</span>
                  </span>
                  {held ? (
                    <span className="inline-flex shrink-0 items-center gap-1.5 text-[12px] text-white/55">
                      <span aria-hidden="true" className="text-[13px] leading-none text-xcannes-green">✓</span>
                      {t("ui_currency_already_added_short", "ajoutée")}
                    </span>
                  ) : (
                    <AddCurrencyIcon className="h-4 w-4 text-xcannes-green shrink-0 transition-transform duration-200 group-hover:scale-125" />
                  )}
                </button>
                );
              }) : (
                <p className="px-4 py-6 text-sm text-white/60">{t("ui_no_currencies_found_b70888825e", "No currencies found.")}</p>
              )}
            </div>
            <div
              className={`px-4 pt-3 pb-4 ${styles.convertCurrencyFooter} ${conversion ? "" : "touch-none"}`}
              onPointerDown={conversion ? undefined : startFixedSwipe}
            >
              {!conversion && walletLabel ? (
                <DemoCurrencyAccount walletLabel={walletLabel} walletAddress={walletAddress} />
              ) : (
                <span className="text-[15px] font-light text-white/55">{t("ui_search_results", "Sélectionnez une devise.")}</span>
              )}
            </div>
          </div>
        </div>
  ) : null;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        data-demo-navigation={navigationKey}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={(event) => {
          event.stopPropagation();
          setSearch("");
          setOpen(true);
        }}
        className={triggerClassName || "w-full bg-white/3 ring-1 ring-white/10 ring-inset rounded-xl px-3.5 py-3 text-base text-white/80 flex items-center justify-between gap-2 hover:ring-white/20 transition-colors duration-150"}
      >
        {triggerLabel || (
          <>
            <span className="truncate">{t("ui_search_all_currencies_c5d6e7f8", "Search all currencies...")}</span>
            <ChevronDownIcon aria-hidden="true" className="h-3 w-3" />
          </>
        )}
      </button>
      {panel && (portalTarget ? createPortal(panel, portalTarget) : renderPortal(panel))}
    </>
  );
}
