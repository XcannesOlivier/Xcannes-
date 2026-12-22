import { useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "next-i18next";
import { useModalTransition } from "@/hooks/useModalTransition";
import { useDemoDismissLayer } from "./DemoDismissControls";
import { getDemoAccountLabels } from "../locales/demoAccountLabels";
import styles from "../DemoWalletFrame.module.css";

function AccountName({ name, limit, className = "" }) {
  const characters = Array.from(name);
  const shortName = characters.length > limit ? `${characters.slice(0, limit).join("")}…` : name;

  return (
    <span aria-hidden="true" className={`block min-w-0 ${className}`}>
      <span className={`block truncate ${styles.accountNameShort}`}>{shortName}</span>
      <span className={`whitespace-normal [overflow-wrap:anywhere] ${styles.accountNameFull}`}>{name}</span>
    </span>
  );
}

function EyeIcon({ slashed }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
      <path d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" />
      <circle cx="12" cy="12" r="2.6" />
      {slashed ? <path d="M4 20L20 4" /> : null}
    </svg>
  );
}

function AddressRow({ address, expanded, active, onToggle, onCopy }) {
  const { t } = useTranslation("common");
  return (
    <div className="flex items-start gap-2">
      <button
        type="button"
        dir="ltr"
        aria-label={t("ui_toggle_wallet_address_truncation", "Afficher l’adresse complète")}
        aria-expanded={expanded}
        onClick={onToggle}
        className={`min-w-0 flex-1 text-left font-mono text-[13px] font-light leading-snug ${active ? "text-white/85" : "text-white/70"} ${expanded ? "whitespace-normal break-all" : "truncate"}`}
      >
        {expanded ? address : `${address.slice(0, 8)}…${address.slice(-6)}`}
      </button>
      <button
        type="button"
        aria-label={t("ui_copy_wallet_address", "Copier l’adresse du wallet")}
        onClick={() => onCopy(address)}
        className="shrink-0 rounded-md p-1 text-white/45 transition-colors hover:text-white/80"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
          <path d="M9 9h10v12H9z" />
          <path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" />
        </svg>
      </button>
    </div>
  );
}

export default function DemoWalletAccountSwitcher({
  accountLabel, address, accounts = [], onSwitchWallet,
}) {
  const { t, i18n } = useTranslation("common");
  const [open, setOpen] = useState(false);
  const [switched, setSwitched] = useState(false);
  const [shownAddresses, setShownAddresses] = useState(false);
  const [expandedAddresses, setExpandedAddresses] = useState({});
  const [copyToast, setCopyToast] = useState("");
  const selectorRef = useRef(null);
  const triggerRef = useRef(null);
  const shadeRef = useRef(null);
  const copyTimer = useRef(null);
  const menuId = useId();
  const { shouldRender } = useModalTransition(open, { duration: switched ? 1850 : 130, durationMobile: 0 });

  const otherAccounts = [];
  const seen = new Set([address]);
  for (const account of accounts) {
    if (!account?.address || seen.has(account.address)) continue;
    seen.add(account.address);
    otherAccounts.push(account);
  }
  const canSwitch = otherAccounts.length > 0;
  const walletLabel = t("demo_wallet_label", "Wallet");
  const name = String(accountLabel || "").trim() || walletLabel;
  const viewAddresses = t("ui_view_wallet_addresses", "Voir les adresses");
  const switchLabel = getDemoAccountLabels(i18n.language).switchAccount;

  useEffect(() => {
    if (!open) return;
    const outside = (event) => {
      if (!selectorRef.current?.contains(event.target) && event.target !== shadeRef.current) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  useEffect(() => () => clearTimeout(copyTimer.current), []);

  useDemoDismissLayer(open, () => {
    setOpen(false);
    triggerRef.current?.focus({ preventScroll: true });
  }, selectorRef, 20);

  function toggle() {
    if (!canSwitch) return;
    if (open) {
      setOpen(false);
    } else if (!shouldRender) {
      clearTimeout(copyTimer.current);
      setCopyToast("");
      setShownAddresses(false);
      setExpandedAddresses({});
      setSwitched(false);
      setOpen(true);
    }
  }

  function toggleAddresses() {
    setShownAddresses((value) => !value);
    setExpandedAddresses({});
  }

  async function copy(addressToCopy) {
    if (!navigator.clipboard?.writeText) return;
    try {
      await navigator.clipboard.writeText(addressToCopy);
      setCopyToast(t("ui_address_copied", "Adresse copiée"));
      clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopyToast(""), 3000);
    } catch {
      // Keep the menu open if clipboard permissions are unavailable.
    }
  }

  function renderAddress(addressToShow, active = false) {
    return (
      <AddressRow
        address={addressToShow}
        active={active}
        expanded={Boolean(expandedAddresses[addressToShow])}
        onToggle={() => setExpandedAddresses((modes) => ({ ...modes, [addressToShow]: !modes[addressToShow] }))}
        onCopy={copy}
      />
    );
  }

  return (
    <>
      {shouldRender && canSwitch ? (
        <div
          ref={shadeRef}
          aria-hidden="true"
          data-closing={!open || undefined}
          className={`fixed inset-0 z-[11] backdrop-blur-[3px] ${styles.accountSwitcherShade}`}
          onClick={() => setOpen(false)}
        />
      ) : null}
      <div
        ref={selectorRef}
        className={`relative z-50 ms-1 min-w-0 shrink rounded-[12px] px-2 py-1.5 transition-all duration-150 ${shouldRender && canSwitch ? "w-[260px] border-x border-t border-white/[0.18]" : "max-w-[220px]"} ${open && canSwitch ? "rounded-b-none bg-white/[0.05]" : ""}`}
      >
        <div className="flex min-w-0 items-center justify-between gap-1.5">
          <button
            ref={triggerRef}
            type="button"
            onClick={toggle}
            aria-label={name}
            aria-expanded={canSwitch ? open : undefined}
            aria-controls={shouldRender && canSwitch ? menuId : undefined}
            className={`min-w-0 flex-1 text-start ${canSwitch ? "cursor-pointer" : "cursor-default"}`}
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <span
                className="wallet-dot-active h-2 w-2 shrink-0 rounded-full bg-xcannes-green ring-4 ring-xcannes-green/20"
                title={t("demo_xrpl_indicator", "XRPL (démo)")}
                aria-hidden="true"
              />
              <span className="min-w-0 whitespace-normal text-[17px] leading-5 font-light text-white [overflow-wrap:anywhere]">
                {name}
              </span>
            </span>
          </button>
          {canSwitch ? (
            <button
              type="button"
              onClick={toggle}
              aria-label={switchLabel}
              aria-expanded={open}
              aria-controls={shouldRender ? menuId : undefined}
              className="shrink-0 rounded-md border border-transparent bg-transparent p-0.5 text-white/55 transition-all hover:text-white/80 active:scale-95"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`h-4 w-4 transition-transform duration-[550ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${open ? "rotate-180" : ""}`} aria-hidden="true">
                <path d="m19 9-7 7-7-7" />
              </svg>
            </button>
          ) : null}
        </div>

        {shouldRender && canSwitch ? (
          <div
            id={menuId}
            role="group"
            aria-label={switchLabel}
            aria-hidden={!open || undefined}
            inert={!open ? "" : undefined}
            data-closing={!open || undefined}
            className={`absolute inset-x-[-1px] top-full z-50 max-h-[70vh] origin-top overflow-x-hidden overflow-y-auto overscroll-contain rounded-b-[12px] border-x border-b border-white/[0.18] bg-[#171B1C] shadow-[0_12px_48px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.06),inset_1px_0_0_rgba(255,255,255,0.04),inset_-1px_0_0_rgba(255,255,255,0.04)] ${styles.accountSwitcherMenu}`}
          >
            <div className="flex items-center justify-between gap-2 px-2.5 pb-1.5 pt-2">
              {shownAddresses ? (
                <span className="text-[13px] text-white/60">{viewAddresses}</span>
              ) : (
                <button type="button" onClick={toggleAddresses} className="min-w-0 flex-1 text-start text-[13px] text-white/40 transition-colors hover:text-white/60">
                  {viewAddresses}
                </button>
              )}
              <button
                type="button"
                aria-label={viewAddresses}
                aria-pressed={shownAddresses}
                onClick={toggleAddresses}
                className="shrink-0 rounded-md bg-white/[0.06] p-1 text-white/35 transition-colors hover:bg-white/10 hover:text-white/55"
              >
                <EyeIcon slashed={shownAddresses} />
              </button>
            </div>

            {shownAddresses && address ? <div className="px-2.5 pb-1.5">{renderAddress(address, true)}</div> : null}
            <div className="mx-2.5 h-px bg-white/10" aria-hidden="true" />
            <div className={`px-2.5 pt-1.5 text-[11px] text-xcannes-green/80 transition-opacity duration-200 ${copyToast ? "opacity-100" : "opacity-0"}`} role="status" aria-live="polite">
              {copyToast || " "}
            </div>
            <div className="px-2.5 pb-1 pt-2 text-[13px] text-white/60">{switchLabel}</div>

            {otherAccounts.map((account, index) => {
              const displayName = String(account.label || "").trim() || `${walletLabel} ${index + 1}`;
              return (
                <div key={account.address} className="relative flex items-center gap-2 px-2.5 py-2.5 transition-colors duration-150 hover:bg-white/[0.06]">
                  <span className="h-2 w-2 shrink-0" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <button
                      type="button"
                      aria-label={displayName}
                      onClick={() => {
                        onSwitchWallet?.(account.id);
                        setSwitched(true);
                        setOpen(false);
                        triggerRef.current?.focus({ preventScroll: true });
                      }}
                      className="block max-w-full text-start text-[16px] font-light text-white/80 before:absolute before:inset-0 focus-visible:outline-none focus-visible:before:ring-2 focus-visible:before:ring-inset focus-visible:before:ring-white/20"
                    >
                      <AccountName name={displayName} limit={18} />
                    </button>
                    {shownAddresses ? <div className="relative mt-0.5">{renderAddress(account.address)}</div> : null}
                  </div>
                </div>
              );
            })}
          </div>
        ) : null}
      </div>
    </>
  );
}
