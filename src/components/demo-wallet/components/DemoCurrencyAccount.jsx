import { useEffect, useRef, useState } from "react";
import { useTranslation } from "next-i18next";

export default function DemoCurrencyAccount({ walletLabel, walletAddress }) {
  const { t } = useTranslation("common");
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [notice, setNotice] = useState("");
  const noticeTimer = useRef(null);
  const addressLabel = t("ui_account_address", "Adresse du compte");
  const copyLabel = t("ui_copy_address", "Copier l'adresse");

  useEffect(() => () => window.clearTimeout(noticeTimer.current), []);

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(walletAddress);
      setNotice(t("ui_copied_address", "Adresse copiée"));
    } catch {
      setNotice(t("ui_copy_unavailable", "Copie indisponible"));
    }
    window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(""), 3000);
  }

  return (
    <div className="w-full rounded-2xl ring-1 ring-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.05)_0%,rgba(255,255,255,0.02)_100%)] px-3.5 py-3">
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 rounded-xl bg-xcannes-green/10 ring-1 ring-xcannes-green/25 text-xcannes-green flex items-center justify-center shrink-0">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="w-[18px] h-[18px]" aria-hidden="true">
            <rect x="3.5" y="4" width="13" height="16" rx="2.2" />
            <path d="M8 9h4.8M8 12h6.8" />
          </svg>
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[11px] text-white/50">{t("ui_added_in_wallet", "Ajout dans")}</div>
          <div className="mt-0.5 inline-flex max-w-full items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-xcannes-green shrink-0 wallet-dot-active" aria-hidden="true" />
            <span className="text-[22px] leading-none text-white/92 font-light truncate">{walletLabel}</span>
          </div>
        </div>
        <button
          type="button"
          className="p-1 text-white/35 hover:text-white/60 transition-colors shrink-0"
          aria-label={addressLabel}
          aria-expanded={open}
          onClick={() => {
            setOpen(!open);
            setExpanded(false);
            setNotice("");
          }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={`w-4 h-4 transition-transform ${open ? "rotate-90" : ""}`} aria-hidden="true">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>
      {open && walletAddress && (
        <div className="mt-3 pt-2.5 border-t border-white/10">
          <p className="text-[12px] text-white/55 mb-1.5">{addressLabel}</p>
          <div className="flex items-center gap-1.5 min-w-0">
            <button
              type="button"
              className={`min-w-0 flex-1 text-left text-xs text-white/55 font-mono font-light ${expanded ? "break-all whitespace-normal" : "truncate"}`}
              title={walletAddress}
              onClick={() => setExpanded(!expanded)}
              aria-label={t("ui_toggle_wallet_address_truncation", "Afficher l'adresse complète")}
            >
              {expanded ? walletAddress : `${walletAddress.slice(0, 8)}…${walletAddress.slice(-6)}`}
            </button>
            <button type="button" onClick={copyAddress} className="shrink-0 text-white/40 hover:text-white/70 transition-colors p-0.5" title={copyLabel} aria-label={copyLabel}>
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
            </button>
          </div>
          <div className={`mt-1 text-[11px] text-xcannes-green/85 transition-opacity duration-200 ${notice ? "opacity-100" : "opacity-0"}`} role="status" aria-live="polite">
            {notice || " "}
          </div>
        </div>
      )}
    </div>
  );
}
