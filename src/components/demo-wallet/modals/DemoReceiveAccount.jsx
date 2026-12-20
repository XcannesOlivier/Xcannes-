import { useEffect, useRef, useState } from "react";
import { useTranslation } from "next-i18next";
import { getDemoAccountLabels } from "../locales/demoAccountLabels";
import styles from "./DemoReceiveRequest.module.css";

export default function DemoReceiveAccount({ accounts = [], activeId, accountLabel, onSwitch, variant = "request" }) {
  const { t, i18n } = useTranslation("common");
  const [open, setOpen] = useState(false);
  const [showAddresses, setShowAddresses] = useState(false);
  const [expanded, setExpanded] = useState({});
  const [copied, setCopied] = useState(false);
  const root = useRef(null);
  const trigger = useRef(null);
  const selected = accounts.find(({ id }) => id === activeId);
  const canSwitch = accounts.length > 1 && Boolean(onSwitch);

  useEffect(() => {
    if (!open) return;
    function closeOutside(event) {
      if (!root.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  function addressLine(account) {
    if (!account?.address) return null;
    const { id, address } = account;
    return (
      <div className="flex items-start gap-2">
        <button type="button" title={address} className="min-w-0 flex-1 text-start break-all font-mono text-[13px] font-light text-white/70"
          onClick={() => setExpanded((current) => ({ ...current, [id]: !current[id] }))}>
          {expanded[id] ? address : `${address.slice(0, 8)}…${address.slice(-6)}`}
        </button>
        <button type="button" className="shrink-0 rounded-md p-1 text-white/45 transition-colors hover:text-white/80"
          aria-label={t("ui_copy_wallet_address", "Copier l’adresse du wallet")}
          onClick={async () => {
            try { await navigator.clipboard.writeText(address); setCopied(true); } catch { setCopied(false); }
          }}>
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 9h10v12H9zM5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" />
          </svg>
        </button>
      </div>
    );
  }

  const share = variant === "share";
  const accent = share ? "text-xcannes-green" : "text-[#f5a623]";
  const accentDivider = share ? "bg-xcannes-green/40" : "bg-[#f5a623]/40";
  const toggleLabel = showAddresses
    ? t("ui_hide_wallet_addresses", "Masquer les adresses")
    : t("ui_view_wallet_addresses", "Voir les adresses");
  const toggleAddresses = () => {
    setShowAddresses(!showAddresses);
    setExpanded({});
  };

  const name = accountLabel || t("nav_wallet", "Wallet");
  return (
    <div className={`relative z-[85] flex justify-center pt-1 ${share ? "pb-1" : "pb-[15px]"}`}>
      {open && <div aria-hidden="true" className="pointer-events-none fixed inset-0 bg-black/10 backdrop-blur-[3px]" />}
      <div ref={root} data-open={open || undefined} className={`relative max-w-[76%] ${styles.account}`}
        onKeyDown={(event) => {
          if (event.key !== "Escape" || !open) return;
          event.preventDefault();
          event.stopPropagation();
          setOpen(false);
          trigger.current?.focus({ preventScroll: true });
        }}>
        <button ref={trigger} type="button" aria-haspopup={canSwitch ? "menu" : undefined} aria-expanded={canSwitch ? open : undefined}
          onClick={canSwitch ? () => {
            if (share && !open) {
              setShowAddresses(false);
              setExpanded({});
              setCopied(false);
            }
            setOpen(!open);
          } : undefined}
          className={`relative flex max-w-full flex-col items-center gap-1 px-6 py-2 ring-inset ${share ? "shimmer-seq shimmer-seq-3" : ""} ${share && !open ? "bg-[#232829]" : "bg-[#0f1314]"} ${open ? "rounded-t-3xl after:pointer-events-none after:absolute after:inset-0 after:rounded-t-3xl after:border after:border-b-0 after:border-white/25" : "rounded-[28px] ring-1 ring-white/[0.08]"}`}>
          <span className="whitespace-nowrap text-[14px] font-light tracking-wide text-white/70">{share ? t("ui_receive_account_info_label", "Choisissez le compte") : t("ui_receive_receiving_account_label", "Compte de réception")}</span>
          <span className="flex min-w-0 items-center gap-2">
            <span aria-hidden="true" className={`wallet-dot-active h-2.5 w-2.5 shrink-0 rounded-full ring-4 ${share ? "bg-xcannes-green ring-xcannes-green/20" : "bg-[#f5a623] ring-[#f5a623]/20"}`} />
            <span className={`truncate text-[14px] text-white ${share ? "font-semibold" : "font-medium"}`}>{name}</span>
            {canSwitch && <svg aria-hidden="true" className={`h-3 w-3 shrink-0 text-white/50 transition-transform duration-150 ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m19 9-7 7-7-7" /></svg>}
          </span>
        </button>
        {open && (
          <div role="menu" className={`absolute inset-x-0 top-full z-10 rounded-b-[20px] bg-[#0f1314]/90 backdrop-blur-md ${styles.menu}`}>
            <div className="px-3 pb-1.5">
              {showAddresses && <div className="mb-3">{addressLine(selected)}</div>}
              {share && showAddresses && <div aria-hidden="true" className={`mb-1.5 h-px ${accentDivider}`} />}
              <div className="flex items-center justify-between gap-2">
                <button type="button" onClick={toggleAddresses}
                  className={`min-w-0 flex-1 text-start text-[13px] transition-colors duration-200 ${share ? "" : "font-light"} ${showAddresses ? accent : "text-white/40 hover:text-white/60"}`}>
                  {toggleLabel}
                </button>
                <button type="button" onClick={toggleAddresses} aria-label={toggleLabel}
                  className={`shrink-0 rounded-md bg-white/[0.06] p-1 transition-colors duration-200 hover:bg-white/[0.10] ${showAddresses ? accent : "text-white/35 hover:text-white/55"}`}>
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" />
                    <circle cx="12" cy="12" r="2.6" />
                    {showAddresses && <path d="M4 20L20 4" />}
                  </svg>
                </button>
              </div>
            </div>
            <div className={`mx-3 h-px transition-colors duration-200 ${showAddresses ? accentDivider : "bg-white/10"}`} />
            <div className={`px-3 pt-1.5 text-[11px] transition-opacity duration-200 ${share ? "text-xcannes-green/80" : "text-[#f5a623]/80"} ${copied ? "opacity-100" : "opacity-0"}`} role="status">{copied ? t("ui_address_copied", "Adresse copiée") : " "}</div>
            <div className="wallet-switch-label px-3 pb-1 pt-2 text-[13px]">{getDemoAccountLabels(i18n.language).switchAccount}</div>
            <div className="max-h-[220px] overflow-y-auto overscroll-contain touch-pan-y">
              {accounts.filter(({ id }) => id !== activeId).map((account) => (
                <div key={account.id} className="px-3 py-2.5 ps-7 transition-colors duration-150 hover:bg-white/[0.06]">
                  <button type="button" role="menuitem" className={`block w-full truncate text-start text-[16px] text-white/80 ${share ? "font-medium" : "font-light"}`}
                    onClick={() => { onSwitch(account.id); setOpen(false); trigger.current?.focus({ preventScroll: true }); }}>
                    {account.label}
                  </button>
                  {showAddresses && <div className="mt-0.5">{addressLine(account)}</div>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
