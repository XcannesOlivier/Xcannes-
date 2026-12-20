/**
 * DemoWalletTokenList — scrollable token/currency row list + global statement link.
 *
 * Extracted from DemoWalletDashboard to keep the main component lean.
 */

import { useTranslation } from "next-i18next";
import { getDisplayCurrencyCode } from "../demoWalletDashboardConfig";
import { formatDemoNumber } from "../utils/demoLocaleFormatting";
import { useDemoCurrencyDescription } from "../utils/demoCurrencyDescriptions";

export default function DemoWalletTokenList({
  locale,
  tokens,
  augmentedTokens,
  renderDemoTokenIcon,
  setSelectedStatementToken,
  setShowGlobalStatement,
  setShowCurrencyStatement,
  headerTitle,
  onScroll,
}) {
  const { t } = useTranslation("common");
  const getCurrencyDescription = useDemoCurrencyDescription();
  const rowSurfaceClass = [
    "bg-[#0b0f10]",
    "border border-white/[0.03] border-b-0",
    "bg-[linear-gradient(to_bottom,rgba(255,255,255,0.04),rgba(255,255,255,0)_85%)]",
    "[@media(hover:hover)]:hover:bg-none [@media(hover:hover)]:hover:border-b [@media(hover:hover)]:hover:border-white/[0.05] active:!bg-none active:!border active:!border-white/[0.05]",
    "transition-colors duration-150",
  ].join(" ");

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        data-demo-wallet-token-scroll
        onScroll={onScroll}
        className="min-h-0 flex-1 touch-pan-y overflow-y-auto overscroll-contain rounded-2xl px-3 pb-[calc(50px+var(--demo-wallet-bottom-inset,env(safe-area-inset-bottom,0px)))] scroll-pb-[calc(50px+var(--demo-wallet-bottom-inset,env(safe-area-inset-bottom,0px)))]"
      >
        <div className="h-[92px]" aria-hidden="true" />
        <div className="relative z-[5] overflow-x-clip">{headerTitle}</div>
        <div className="space-y-2">
          {tokens.map((row, index) => {
          const upperCode = String(row.code || "").toUpperCase();
          if (upperCode === "RLUSD") return null;
          const displayCode = getDisplayCurrencyCode(upperCode);
          const nativeAsset = upperCode === "XRP";
          const iconSizeClass = nativeAsset
            ? "w-[50px] h-[50px] text-3xl rounded-lg ml-1"
            : "w-[52px] h-[52px] text-[31px] opacity-65";
          const label = getCurrencyDescription(row.code) || displayCode;
          const rawUnits = Number(row.units);
          const formattedUnits =
            Number.isFinite(rawUnits)
              ? formatDemoNumber(locale, rawUnits, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })
              : "0.00";
          return (
            <div key={row.code} className="w-full animate-slide-from-right" style={{ animationDelay: `${1000 + index * 55}ms` }}>
              <button
                type="button"
                onClick={() => {
                  const statementCode =
                    upperCode === "USD" ? "RLUSD" : upperCode;
                  const token = augmentedTokens.find(
                    (tok) =>
                      String(tok?.currency || "").toUpperCase() ===
                      statementCode,
                  ) || {
                    currency: statementCode,
                    value: row.units,
                    isDerivedUsd: upperCode === "USD",
                  };
                  if (upperCode === "USD" && token) {
                    token.isDerivedUsd = true;
                  }
                  setSelectedStatementToken(token);
                  setShowGlobalStatement(false);
                  setShowCurrencyStatement(true);
                }}
                className="block w-full text-left"
                data-demo-navigation="currencyStatement"
                title={t("demo_open_statement", "Ouvrir le relevé")}
              >
                <div
                  className={`flex items-center gap-3 rounded-[14px] px-3.5 py-2 cursor-pointer ${rowSurfaceClass}`}
                >
                  <div className={`${iconSizeClass} ${displayCode === "CHF" ? "scale-[1.35]" : ""} shrink-0 flex items-center justify-center font-light text-primary overflow-hidden leading-none`}>
                    {renderDemoTokenIcon(row.code)}
                  </div>
                  <div className="min-w-0 flex flex-1 flex-col justify-center">
                    <span className="text-[18px] text-white/70 truncate leading-tight">
                      {label.length > 22 ? `${label.slice(0, 22)}…` : label}
                    </span>
                    <div className="flex items-center gap-1.5 mt-[3px]">
                      <span className="text-[16px] font-mono text-white/90 leading-tight">{formattedUnits}</span>
                      <span className="text-[12px] font-light text-white/50">{displayCode}</span>
                    </div>
                  </div>
                  <div className="shrink-0">
                    <span className="text-base font-light text-white/30 leading-none" aria-hidden="true">+</span>
                  </div>
                </div>
              </button>
            </div>
          );
          })}

          {tokens.length === 0 ? (
            <div className="text-sm text-white/60">
              {t("demo_no_lines", "Aucune ligne pour le moment.")}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
