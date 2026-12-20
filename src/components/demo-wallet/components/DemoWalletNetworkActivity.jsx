import Image from "next/image";
import { useState } from "react";
import { useTranslation } from "next-i18next";

const CARD = "rounded-[14px] ring-1 ring-white/10 ring-inset bg-gradient-to-b from-white/[0.08] to-white/[0.03] shadow-[inset_0_1px_0_rgba(255,255,255,0.05),inset_0_-18px_28px_rgba(0,0,0,0.55)] overflow-hidden";

export default function DemoWalletNetworkActivity({ displayBalance }) {
  const { t } = useTranslation("common");
  const [expanded, setExpanded] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  return (
    <div className="flex flex-col gap-4">
      <div className={CARD}>
        <div className="p-4">
          <div className="flex items-center justify-between gap-3 text-sm font-semibold">
            <span className="text-white/85">{t("ui_activation_reserve", "Activation Reserve")}</span>
            <span>1 XRP</span>
          </div>
          <div className="mt-3 h-2 rounded-full bg-black/40 ring-1 ring-white/10 overflow-hidden">
            <div className="h-full w-[40%] rounded-full bg-xcannes-green/70" />
          </div>
          <div className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between gap-3">
              <span className="text-white/75">{t("ui_available_for_fees", "Available for Fees")}</span>
              <strong>1.50 XRP</strong>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-white/75">{t("ui_total_fees_paid", "Total Fees Paid")}</span>
              <strong>0.00003 XRP</strong>
            </div>
          </div>
        </div>
      </div>

      <div className={CARD}>
        <h3 className="px-4 py-3 border-b border-white/10 text-sm font-semibold text-white/85">
          {t("ui_active_trustlines", "Active Trustlines")}
        </h3>
        <button
          type="button"
          className="w-full px-4 py-4 flex items-center justify-between gap-3 text-start hover:bg-white/[0.04] transition-colors"
          aria-expanded={showDetails}
          onClick={() => setShowDetails((previous) => !previous)}
        >
          <span className="flex items-center gap-3 min-w-0">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/5 border border-white/10 shrink-0">
              <Image src="/symbols/rlusd.png" alt="" width={28} height={28} className="rounded-md" />
            </span>
            <span>
              <strong className="block text-sm">RLUSD</strong>
              <span className="block text-[12px] text-white/55">{t("ui_1_rlusd_equals_1_usd", "1 RLUSD = 1 USD")}</span>
            </span>
          </span>
          <strong className="text-sm">{displayBalance}</strong>
        </button>
        {showDetails && (
          <p className="px-4 pb-4 text-[12px] text-white/60">
            {t("demo_xrp_explainer_trustlines_desc", "Une ligne RLUSD permet de recevoir et de convertir dans le compte.")}
          </p>
        )}
      </div>

      <div className={CARD}>
        <div className="p-4">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-sm font-bold text-white/85">
              {t("ui_xrp_network_explainer_title", "Comprendre la réserve, les fees et les trustlines")}
            </h3>
            <button
              type="button"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white/70"
              aria-expanded={expanded}
              aria-label={t("ui_expand_details", "Afficher les détails")}
              onClick={() => setExpanded((previous) => !previous)}
            >
              {expanded ? "−" : "+"}
            </button>
          </div>
          <p className="mt-2 text-[12px] text-white/65 leading-relaxed">
            {t("demo_xrp_network_explainer_intro", "Cette réserve fictive illustre l’activation du compte et les frais réseau.")}
          </p>
          {expanded && (
            <p className="mt-2 text-[12px] text-white/60">
              {t("demo_network_reserve_note", "Les soldes, la réserve et les frais affichés sont des exemples fictifs.")}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
