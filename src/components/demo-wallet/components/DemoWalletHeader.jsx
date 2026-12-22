/**
 * DemoWalletHeader — account selector, settings and total balance.
 *
 * Extracted from DemoWalletDashboard to keep the main component lean.
 */

import { useTranslation } from "next-i18next";
import HeaderLanguageStrip from "@/components/layout/HeaderLanguageStrip";
import { formatMoney } from "../utils/demoWalletHelpers";
import DemoWalletAccountSwitcher from "./DemoWalletAccountSwitcher";
import DemoWalletSettingsDropdown from "./demoWalletsettingsDropdown";
import DemoWalletSetup from "./DemoWalletSetup";
import styles from "../DemoWalletFrame.module.css";

export default function DemoWalletHeader({
  locale,
  displayAmount,
  displayCurrency,
  totalInRlusd,
  walletContextLabel,
  wallet,
  onOpenInfo,
  preferredCurrency,
  onPreferredCurrencyChange,
  walletAddresses = [],
  activeWalletId,
  onSwitchWallet,
  onSelectDemoAccount,
  setupProgress,
  onAdvanceSetup,
  fullscreenControl,
  previewOnly = false,
  pageRevision,
}) {
  const { t } = useTranslation("common");
  const previewInert = previewOnly ? "" : undefined;
  const controlKey = `${previewOnly}-${pageRevision}`;
  return (
    <div className="relative flex flex-col shrink-0 bg-[#0b0f10] px-3 pt-3 pb-2">
      <div className="flex flex-col items-center gap-2">
        <div className="mb-1 flex min-h-10 w-full justify-start">
          <div className="relative flex items-center gap-2.5 w-full">
            <div inert={previewInert} className="contents">
              <DemoWalletAccountSwitcher
                key={controlKey}
                accountLabel={walletContextLabel}
                address={wallet}
                accounts={walletAddresses}
                onSwitchWallet={onSwitchWallet}
              />
            </div>

            <div className={`ms-auto flex shrink-0 items-center ${styles.headerActions}`}>
              <HeaderLanguageStrip
                compact
                clientNavigation
                showEnglishShortcut={false}
                globeSize={22}
                className={styles.headerLanguage}
              />
              <DemoWalletSettingsDropdown
                key={controlKey}
                previewOnly={previewOnly}
                onOpenInfo={onOpenInfo}
                onSelectDemoAccount={onSelectDemoAccount}
                networkBalance={formatMoney(locale, totalInRlusd, "RLUSD")}
                preferredCurrency={preferredCurrency}
                onPreferredCurrencyChange={onPreferredCurrencyChange}
              />
              {fullscreenControl}
            </div>
          </div>
        </div>

        <div className="w-full text-center animate-slide-from-left" style={{ animationDelay: "1000ms" }}>
          <div className="mb-0.5 text-[21px] text-white/55">
            {t("ui_total_balance_label_a91b6b8c1e", "Solde total")}
          </div>
          <p className="text-6xl font-sans font-medium text-white tabular-nums tracking-tight leading-none">
            {formatMoney(locale, displayAmount, displayCurrency)}
          </p>
          {Number.isFinite(totalInRlusd) && totalInRlusd > 0 && displayCurrency !== "RLUSD" && (
            <button
              type="button"
              disabled={previewOnly}
              onClick={onOpenInfo}
              className="mt-0.5 mb-1 text-[11px] text-white/50 hover:text-white/70 transition-colors duration-150"
            >
              {t("ui_digital_currencies_label_demo", "Devises numériques")}
            </button>
          )}
        </div>
        {activeWalletId === "B" && setupProgress !== null && setupProgress < 2 && (
          <div inert={previewInert} className="contents">
            <DemoWalletSetup key={controlKey} progress={setupProgress} onAdvance={onAdvanceSetup} />
          </div>
        )}
      </div>
    </div>
	  );
	}
