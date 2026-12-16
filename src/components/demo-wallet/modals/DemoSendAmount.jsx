import { useCallback, useEffect, useId, useRef, useState } from 'react';
import Image from 'next/image';
import TokenAmountInput from '@/components/ui/TokenAmountInput';
import DemoAccountPill from '../components/DemoAccountPill';
import { useDemoDismissLayer } from '../components/DemoDismissControls';
import { getCurrencyDescription } from '../utils/demoCurrencyDescriptions';
import { formatAmountWithSymbol, getDisplayCurrencyCode } from '../demoWalletDashboardConfig';
import { modalSelectButtonCls } from './demoWalletModalTokens';
import amountStyles from './DemoSendAmount.module.css';
import styles from './DemoSendRecipient.module.css';

function AssetIcon({ icon, option = false }) {
  if (!icon) return null;
  if (icon.src)
    return (
      <Image
        src={icon.src}
        alt=""
        width={18}
        height={18}
        className={`size-4 object-contain ${option ? 'opacity-70' : ''}`}
      />
    );
  return (
    <span aria-hidden="true" className={option ? 'text-2xl leading-none opacity-60' : 'text-[22px] leading-none'}>
      {icon}
    </span>
  );
}

function BalanceLabel({ value }) {
  if (!value) return null;
  const separator = value.lastIndexOf(' ');
  if (separator < 0) return value;
  return (
    <span className="inline-flex items-baseline gap-[3px]">
      {value.slice(0, separator)}
      <span className="text-[0.78em]">{value.slice(separator + 1)}</span>
    </span>
  );
}

function SendCurrencySelect({ tokens, selectedToken, setSendAssetKey, selectIconByAssetKey, balances, t, locale }) {
  const labelId = useId();
  const listId = useId();
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const dropdownRef = useRef(null);
  const closeTimer = useRef(null);
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(false);
  const [placement, setPlacement] = useState(null);

  const close = useCallback((restoreFocus = false) => {
    setVisible(false);
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(false), 130);
    if (restoreFocus) triggerRef.current?.focus({ preventScroll: true });
  }, []);

  useDemoDismissLayer(open, () => close(true), rootRef, 10002);
  useEffect(() => () => window.clearTimeout(closeTimer.current), []);
  useEffect(() => {
    if (!open) return;
    let secondFrame;
    const frame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => setVisible(true));
    });
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(secondFrame);
    };
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const closeOutside = event => {
      const root = rootRef.current;
      if (root?.closest('[role=dialog]')?.contains(event.target) && !root.contains(event.target)) close();
    };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [open, close]);

  useEffect(() => {
    if (!open) return;
    const trigger = triggerRef.current;
    const dropdown = dropdownRef.current;
    const scrollArea = trigger.closest(`.${amountStyles.content}`);
    if (!scrollArea) return;

    function placeDropdown() {
      const anchor = trigger.getBoundingClientRect();
      const bounds = scrollArea.getBoundingClientRect();
      const spaceAbove = anchor.top - bounds.top;
      const spaceBelow = bounds.bottom - anchor.bottom;
      const preferredHeight = Math.min(420, dropdown.scrollHeight);
      const opensAbove = spaceBelow < preferredHeight && spaceAbove > spaceBelow;
      const space = opensAbove ? spaceAbove : spaceBelow;
      const maxHeight = Math.max(0, Math.floor(Math.min(preferredHeight, space)));
      setPlacement(previous => (
        previous?.opensAbove === opensAbove && previous.maxHeight === maxHeight
          ? previous : { opensAbove, maxHeight }
      ));
    }

    placeDropdown();
    const observer = new ResizeObserver(placeDropdown);
    observer.observe(scrollArea);
    observer.observe(trigger);
    scrollArea.addEventListener('scroll', placeDropdown, { passive: true });
    return () => {
      observer.disconnect();
      scrollArea.removeEventListener('scroll', placeDropdown);
    };
  }, [open]);

  const getIcon = token => selectIconByAssetKey[token?.key] || selectIconByAssetKey[token?.currency];
  const getBalance = token => balances[token?.key] || balances[token?.currency];
  const getName = token => {
    const code = getDisplayCurrencyCode(token?.currency);
    return getCurrencyDescription(code) || code;
  };
  const name = getName(selectedToken);
  const opensAbove = placement?.opensAbove;
  const currencyLabel = locale === 'fr' ? t('ui_currency_1ed55673be', 'Devise') : t('ui_asset_e5170a7a06', 'Devise');

  return (
    <div className={open ? 'relative z-[70]' : undefined}>
      <div className={`relative z-[65] mb-1.5 flex items-baseline justify-between ${amountStyles.fieldLabel}`}>
        <label
          id={labelId}
          className="text-base text-white/60 font-light"
          title={t('ui_send_asset_tip', 'Sélectionnez la devise à envoyer.')}
        >
          {currencyLabel}
        </label>
      </div>
      <div ref={rootRef} className="relative">
        {open && (
          <div
            aria-hidden="true"
            onClick={() => close(true)}
            className={`fixed inset-0 z-[45] bg-black/80 backdrop-blur-[4px] transition-opacity duration-100 ease-[cubic-bezier(0.16,1,0.3,1)] ${visible ? 'opacity-100' : 'opacity-0'}`}
          />
        )}
        <button
          ref={triggerRef}
          type="button"
          disabled={!selectedToken}
          aria-labelledby={`${labelId} ${listId}-selected`}
          aria-expanded={visible}
          aria-controls={listId}
          onClick={() => (open ? close(true) : setOpen(true))}
          className={`relative w-full flex items-center justify-between gap-2 font-light ${modalSelectButtonCls} ${amountStyles.currencyTrigger} ${open ? `z-[70] !bg-white/10 !border !border-white/10 !ring-1 !ring-white/10 !shadow-[0_8px_18px_rgba(0,0,0,0.45)] ${opensAbove ? '!border-t-0 !rounded-t-none' : '!border-b-0 !rounded-b-none'}` : ''}`}
        >
          <span className="flex items-center gap-2 min-w-0 flex-1">
            <AssetIcon icon={getIcon(selectedToken)} />
            <span className="flex items-center gap-2 min-w-0 flex-1">
              <span id={`${listId}-selected`} title={name} className="truncate">
                {name}
              </span>
              <span className="ml-auto shrink-0 text-white/60 tabular-nums">
                {open ? (
                  <BalanceLabel value={getBalance(selectedToken)} />
                ) : (
                  <span className="inline-flex items-center gap-[3px] text-[10px] text-white/30 tracking-normal font-normal">
                    <svg
                      width="11"
                      height="11"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                      className="opacity-50 shrink-0"
                    >
                      <path
                        d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      />
                      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5" />
                    </svg>
                    <span>{t('ui_balances_short_label_aa12', 'Solde disponible')}</span>
                  </span>
                )}
              </span>
            </span>
          </span>
          <svg
            aria-hidden="true"
            className={`pointer-events-none w-3 h-3 shrink-0 transition-transform duration-100 ease-[cubic-bezier(0.16,1,0.3,1)] ${visible ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
        {open && (
          <div
            id={listId}
            ref={dropdownRef}
            inert={!visible ? '' : undefined}
            data-modal-select-dropdown
            style={{ maxHeight: placement?.maxHeight }}
            className={`absolute z-50 w-full max-h-[420px] touch-pan-y overscroll-contain overflow-y-auto bg-[#101415] pt-1 shadow-2xl transition-all duration-100 ${opensAbove ? 'bottom-full rounded-t-[14px] origin-bottom' : 'top-full rounded-b-[14px] origin-top'} ${visible ? 'opacity-100 scale-y-100 translate-y-0 ease-[cubic-bezier(0.16,1,0.3,1)]' : 'opacity-0 scale-y-[0.92] -translate-y-1 ease-[cubic-bezier(0.4,0,1,1)] pointer-events-none'}`}
          >
            <div className="flex items-center justify-end px-3 pt-2 pb-1">
              <span className={`text-[11px] text-white/50 font-thin rounded px-1.5 py-0.5 leading-none ${styles.balancesHeader}`}>
                {t('ui_your_balances_header', 'Vos soldes')}
              </span>
            </div>
            <div className="border-t border-white/10 mx-3 mb-1" />
            {tokens
              .filter(token => token.key !== selectedToken?.key)
              .map(token => {
                const name = getName(token);
                return (
                  <button
                    key={token.key}
                    type="button"
                    onClick={() => {
                      setSendAssetKey(token.key);
                      close(true);
                    }}
                    title={name}
                    className="w-full text-left px-3 py-2 text-base text-white/60 hover:bg-white/10"
                  >
                    <span className="flex items-start gap-2">
                      <AssetIcon icon={getIcon(token)} option />
                      <span className="flex items-center gap-2 min-w-0 flex-1">
                        <span className="truncate">{name}</span>
                        <span className="ml-auto shrink-0 text-white/30 tabular-nums">
                          <BalanceLabel value={getBalance(token)} />
                        </span>
                      </span>
                    </span>
                  </button>
                );
              })}
          </div>
        )}
      </div>
    </div>
  );
}

export function DemoSendSummary({ address, recipientLabel, currency, amount, locale, t, review = false }) {
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef(null);
  useEffect(() => () => window.clearTimeout(copyTimer.current), []);
  const shortAddress = address.length > 14 ? `${address.slice(0, 6)}…${address.slice(-4)}` : address;
  const copyTitle = t('ui_copy_address', 'Copier l’adresse');

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(false), 3500);
    } catch {
      // Clipboard access can be denied by the browser.
    }
  }

  return (
    <div className={`space-y-3 transition-all duration-200 ${amountStyles.summary}`}>
      <div className="rounded-[16px] overflow-hidden">
        <div className={`flex flex-col gap-1 px-6 pt-3 pb-2 ${amountStyles.summaryDetails}`}>
          <span className="text-[13px] !text-white/45 font-normal">
            {t('ui_beneficiary_label', 'Destinataire')} —{' '}
            <span className={review ? 'text-white/85 font-semibold' : 'text-white font-light'}>
              {recipientLabel || t('ui_wallet_unknown', locale === 'fr' ? 'Compte inconnu' : 'Unknown wallet')}
            </span>
          </span>
          <span className="text-[13px] !text-white/45 font-normal tabular-nums">
            {t('ui_account_number_label', 'N° de compte')} —{' '}
            <button
              type="button"
              onClick={copyAddress}
              title={copyTitle}
              aria-label={`${copyTitle} ${shortAddress}`}
              className="font-mono text-xcannes-green/80 hover:text-xcannes-green/95 transition-colors underline decoration-white/25 underline-offset-2 hover:decoration-white/60"
            >
              <bdi>{shortAddress}</bdi>
            </button>
          </span>
        </div>
        <div className={`px-3 mt-3 mb-0 ${amountStyles.summaryDivider}`}>
          <div className="h-px bg-white/45 rounded-full" />
        </div>
        <div className={`flex items-center justify-between gap-2 px-4 py-4 mt-0.5 mx-1 mb-1 rounded-[12px] ${amountStyles.total}`}>
          <span className="text-[15px] !text-white/45 font-normal tracking-[0.02em]">
            {t('ui_total_to_send_label', 'Total à envoyer')}
          </span>
          <span
            className={`min-w-0 break-all text-end text-3xl tracking-tight ${amountStyles.totalValue} ${review ? 'font-bold' : 'font-light'} ${amount > 0 ? 'text-white' : 'text-white/75'}`}
          >
            {formatAmountWithSymbol(locale, amount, currency)}
          </span>
        </div>
      </div>
      {copied && (
        <div role="status" className="pointer-events-none fixed inset-x-3 bottom-4 z-[75] flex justify-center">
          <button
            type="button"
            onClick={() => setCopied(false)}
            className="pointer-events-auto flex w-full max-w-[420px] items-start gap-3 rounded-xl bg-emerald-600/95 px-4 py-3 text-start text-sm leading-snug text-white shadow-lg backdrop-blur-sm motion-safe:animate-[slideUp_0.25s_ease-out] min-[350px]:w-auto min-[350px]:min-w-[280px]"
          >
            <span aria-hidden="true" className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-white/15 leading-none text-white/90">✓</span>
            {t('ui_address_copied', 'Adresse copiée')}
          </button>
        </div>
      )}
    </div>
  );
}

export default function DemoSendAmount({
  titleId,
  accountLabel,
  tokens,
  selectedToken,
  setSendAssetKey,
  balances,
  selectIconByAssetKey,
  sendAmount,
  setSendAmount,
  availableUnits,
  sendFxInfo,
  currency,
  locale,
  t,
}) {
  const amountLabelId = useId();
  const amountFieldRef = useRef(null);

  useEffect(() => {
    let frame;

    function keepAmountVisible() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const field = document.activeElement;
        if (field?.matches('input') && amountFieldRef.current?.contains(field)) {
          field.scrollIntoView({ block: 'nearest' });
        }
      });
    }

    const viewport = window.visualViewport;
    viewport?.addEventListener('resize', keepAmountVisible);
    return () => {
      cancelAnimationFrame(frame);
      viewport?.removeEventListener('resize', keepAmountVisible);
    };
  }, []);

  return (
    <div className={`space-y-4 ${amountStyles.form}`}>
      <header className={amountStyles.heading}>
        <h3
          id={titleId}
          className={`relative z-[50] text-[30px] font-light text-white tracking-tight text-center leading-snug ${amountStyles.title}`}
        >
          {t('ui_send_modal_title', 'Montant à envoyer')}
        </h3>
        <p className={`relative z-[50] text-[19px] font-light text-white/50 text-center leading-tight mt-2 ${amountStyles.subtitle}`}>
          {t('ui_send_devise_hint', 'Choisissez la devise, saisissez le montant, puis vérifiez avant l’envoi.')}
        </p>
        <div className={`flex justify-center relative z-[65] mt-4 ${amountStyles.account}`}>
          <DemoAccountPill accountLabel={accountLabel} mobilePulse />
        </div>
      </header>
      <SendCurrencySelect
        tokens={tokens}
        selectedToken={selectedToken}
        setSendAssetKey={setSendAssetKey}
        selectIconByAssetKey={selectIconByAssetKey}
        balances={balances}
        t={t}
        locale={locale}
      />
      <div ref={amountFieldRef} role="group" aria-labelledby={amountLabelId} className="relative z-[2]">
        <span
          id={amountLabelId}
          className={`mb-1.5 block text-base text-white/60 font-light ${amountStyles.fieldLabel}`}
          title={t('ui_send_amount_tip', 'Saisissez le montant à envoyer.')}
        >
          {t('ui_amount_52cea2dd3d', 'Montant')}
        </span>
        <div className="bg-[#111518] rounded-[18px]">
          <TokenAmountInput
            value={sendAmount}
            onChange={setSendAmount}
            max={sendFxInfo ? undefined : Math.floor(availableUnits * 100) / 100}
            placeholder="0.00"
            token={currency}
            tokenClassName="text-white drop-shadow-sm text-2xl !font-light"
            containerClassName={`pt-5 pb-5 rounded-[18px] bg-[#111518] ring-1 ring-white/10 ring-inset transition-all duration-200 shadow-[0_4px_18px_rgba(0,0,0,0.6),inset_0_16px_28px_rgba(255,255,255,0.08),inset_0_-14px_24px_rgba(0,0,0,0.30)] focus-within:ring-white/25 focus-within:shadow-[0_4px_18px_rgba(0,0,0,0.6),inset_0_16px_28px_rgba(255,255,255,0.08),inset_0_-14px_24px_rgba(0,0,0,0.30),0_0_0_1px_rgba(255,255,255,0.10),0_0_24px_rgba(255,255,255,0.06)] wallet-amount-shimmer [&_input]:placeholder:!text-white/35 ${amountStyles.amountInput}`}
          />
        </div>
      </div>
    </div>
  );
}
