import { useTranslation } from "next-i18next";
import DemoCurrencyPicker from "./DemoCurrencyPicker";
import { getDemoNavigationLabels } from "../locales/demoNavigationLabels";

const BUTTON = "w-full h-full flex flex-col items-center justify-center gap-[3px] text-white/75 transition-opacity duration-150 hover:opacity-75 active:opacity-50 group";
const LABEL = "text-[14px] font-light tracking-wide leading-none text-white/55 group-hover:text-white/75 transition-colors";

export default function DemoWalletFooter({ onScan, onHistory, onAddCurrency, heldCurrencies, walletLabel, walletAddress }) {
  const { t, i18n } = useTranslation("common");

  return (
    <div className="relative z-30 shrink-0 bg-[#0b0f10]" style={{ paddingBottom: "var(--demo-wallet-bottom-inset, env(safe-area-inset-bottom, 0px))" }}>
      <div className="flex h-[62px] items-center">
        <div className="flex h-full min-w-0 flex-1 items-center justify-center">
          <DemoCurrencyPicker
            onSelect={onAddCurrency}
            heldCurrencies={heldCurrencies}
            walletLabel={walletLabel}
            walletAddress={walletAddress}
            navigationKey="currencyPicker"
            triggerClassName={BUTTON}
            triggerLabel={
              <>
                <span aria-hidden="true" className="text-[20px] font-light leading-none">+</span>
                <span className={LABEL}>{t("ui_currencies_5e5bf1a8a1", "Devises")}</span>
              </>
            }
          />
        </div>
        <div aria-hidden="true" className="h-6 w-px shrink-0 bg-white/[0.08]" />
        <div className="flex h-full flex-1 items-center justify-center">
          <button type="button" className={BUTTON} onClick={onScan} aria-label={t("ui_scan_qr_code_12fa63d927", "Scan QR Code")}>
            <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M2.5 10V2.5H10M22 2.5H29.5V10M10 29.5H2.5V22M29.5 22V29.5H22" />
            </svg>
            <span className={LABEL}>{getDemoNavigationLabels(i18n.language).scan}</span>
          </button>
        </div>
        <div aria-hidden="true" className="h-6 w-px shrink-0 bg-white/[0.08]" />
        <div className="flex h-full min-w-0 flex-1 items-center justify-center">
          <button type="button" className={BUTTON} onClick={onHistory} aria-label={t("ui_open_statement", "Ouvrir le relevé des transactions")}>
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <polyline points="12 7 12 12 15.5 14.5" />
            </svg>
            <span className={LABEL}>{t("ui_wallet_activity_tab", "Activité")}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
