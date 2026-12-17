'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'next-i18next';
import { useModalTransition } from '@/hooks/useModalTransition';
import DemoAccountPill from '../components/DemoAccountPill';
import DemoHomeIndicator from '../components/DemoHomeIndicator';
import { DemoSwipeFade, useDemoDismissSurface } from '../components/DemoDismissControls';
import { useDemoWalletPortal } from '../components/DemoWalletPortal';
import { getDisplayCurrencyCode } from '../demoWalletDashboardConfig';
import useDemoVisibleFrame from '../hooks/useDemoVisibleFrame';
import styles from '../DemoWalletFrame.module.css';
import { isDemoSendDestination } from '../utils/demoWalletHelpers';
import DemoSendAmount, { DemoSendSummary } from './DemoSendAmount';
import amountStyles from './DemoSendAmount.module.css';
import DemoTransactionProgress from './DemoTransactionProgress';
import DemoSendRecipient, { getDemoRecipientLabel } from './DemoSendRecipient';
import motionStyles from './DemoSendRecipient.module.css';

function SendWarning({ children }) {
  return (
    <span className="px-3 text-[13px] font-light leading-snug text-white/90">
      <span className="inline-flex items-center gap-1.5">
        <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-white" fill="none" aria-hidden="true">
          <path d="M12 3.5L21.5 20H2.5L12 3.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M12 10v4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="12" cy="17.25" r="0.9" fill="currentColor" />
        </svg>
        <span>{children}</span>
      </span>
    </span>
  );
}

export default function DemoWalletDashboardSendModal({
  open,
  onClose,
  onBackToChoice,
  walletAddress,
  accountLabel,
  augmentedTokens,
  selectedSendToken,
  unallocatedUsd,
  sendFxInfo,
  setSendAssetKey,
  sendAmount,
  setSendAmount,
  selectLabelRightByAssetKey,
  selectIconByAssetKey,
  savedAddresses,
  sendDestination,
  setSendDestination,
  handleSendSubmit,
  sendProcessing,
}) {
  const renderPortal = useDemoWalletPortal();
  const { t, i18n } = useTranslation('common');
  const locale = i18n.language || 'en';
  const titleId = useId();
  const panelRef = useRef(null);
  const scrollRef = useRef(null);
  const submitRevision = useRef(0);
  const [sendStep, setSendStep] = useState('payment');
  const [submitStatus, setSubmitStatus] = useState('idle');
  const [submitError, setSubmitError] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [saveNewAddress, setSaveNewAddress] = useState(false);
  const [saveNewAddressLabel, setSaveNewAddressLabel] = useState('');

  const address = String(sendDestination || '').trim();
  const hasDestination = isDemoSendDestination(address);
  const showRecipient = open && (sendStep === 'recipient' || !hasDestination);
  const isAmount = sendStep === 'payment' || sendStep === 'recipient';
  const isFinal = sendStep === 'confirm';
  const showProgress = open && (submitStatus === 'processing' || submitStatus === 'success');
  const showPanel = open && !showRecipient && submitStatus !== 'success';
  const { shouldRender, isClosing } = useModalTransition(showPanel, { duration: 500, durationMobile: 500 });

  const showPreviousStep = () => {
    if (sendProcessing || submitStatus === 'processing' || submitStatus === 'success') return;
    goToStep('recipient');
  };
  const dismiss = useDemoDismissSurface(showPanel && !showProgress, isAmount ? showPreviousStep : onClose, 10001, {
    ref: panelRef,
    scrollContainerRef: isAmount ? scrollRef : undefined,
  });
  useDemoVisibleFrame(panelRef, isAmount && showPanel && shouldRender);

  useEffect(() => {
    if (!open) {
      setSendStep('payment');
      setSubmitStatus('idle');
      setSubmitError('');
      setReceipt(null);
      setSaveNewAddress(false);
      setSaveNewAddressLabel('');
    }
    return () => {
      submitRevision.current += 1;
    };
  }, [open]);

  function goToStep(step) {
    setSendStep(step);
    setSubmitError('');
    setSubmitStatus('idle');
    scrollRef.current?.scrollTo(0, 0);
  }

  const saved = savedAddresses?.find(entry => entry.address === address);
  const recipientLabel = getDemoRecipientLabel(address, savedAddresses);
  const currency = getDisplayCurrencyCode(selectedSendToken?.currency) || 'USD';
  const parsedAmount = Number(sendAmount);
  const amount = Number.isFinite(parsedAmount) ? parsedAmount : 0;
  const balance = selectedSendToken?.currency === 'RLUSD' ? unallocatedUsd : selectedSendToken?.value;
  const availableUnits = Math.max(0, Number(balance) || 0);
  // Keep the debit check in sync with the existing simulated FX fee.
  const feeUnits = sendFxInfo?.rlusdPerUnit > 0 ? sendFxInfo.spreadFeeRlusd / sendFxInfo.rlusdPerUnit : 0;
  const insufficient = amount > availableUnits || (feeUnits > 0 && amount + feeUnits > availableUnits + 1e-9);
  const selfSend = Boolean(address) && address === walletAddress;
  const canContinue = Boolean(selectedSendToken) && hasDestination && !selfSend && amount > 0 && !insufficient;
  const busy = sendProcessing || submitStatus === 'processing' || submitStatus === 'success';
  const disabled = !canContinue || busy;

  const warning = selfSend
    ? t('ui_cannot_send_to_self', 'Vous ne pouvez pas envoyer à votre propre compte.')
    : insufficient
      ? t('ui_insufficient_balance_manual_short', 'Solde insuffisant. Disponible : {{amount}} {{currency}}', {
          amount: availableUnits.toLocaleString(locale, { maximumFractionDigits: 2 }),
          currency,
        })
      : '';

  const canSaveAddress = !saved && !recipientLabel;

  async function continueSend() {
    if (disabled) return;
    if (!isFinal) {
      goToStep(isAmount ? 'review' : 'confirm');
      return;
    }

    const revision = ++submitRevision.current;
    setSubmitStatus('processing');
    setSubmitError('');
    try {
      const result = await handleSendSubmit({
        saveDestination: saveNewAddress && canSaveAddress ? address : '',
        saveLabel: saveNewAddressLabel,
        closeOnSuccess: false,
      });
      if (revision !== submitRevision.current) return;
      if (result?.ok) {
        setReceipt({ address, recipientLabel, amount, currency, event: result.event });
        setSubmitStatus('success');
      } else {
        setSubmitError(result?.error || t('demo_error_generic', 'Action impossible (démo).'));
        setSubmitStatus('error');
      }
    } catch {
      if (revision !== submitRevision.current) return;
      setSubmitError(t('demo_error_generic', 'Action impossible (démo).'));
      setSubmitStatus('error');
    }
  }

  if (typeof document === 'undefined') return null;

  return renderPortal(
    <>
      {shouldRender && !showProgress && submitStatus !== 'success' && (
        <DemoSwipeFade dismiss={dismiss} enabled={isAmount} className="z-[10001]">
          <div
            aria-hidden="true"
            onClick={isAmount ? showPreviousStep : onClose}
            className={`pointer-events-auto fixed inset-0 z-[10000] bg-black/80 ${motionStyles.modalMotion} ${isClosing ? 'wallet-modal-backdrop-out' : 'wallet-modal-backdrop-in'}`}
          />
          <section
            {...dismiss.props}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className={`wallet-modal-panel wallet-send-modal pointer-events-auto fixed z-[10001] flex flex-col bg-[#0b0f10] px-4 pb-[env(safe-area-inset-bottom)] shadow-[inset_0_-26px_46px_rgba(0,0,0,0.55)] ${isAmount ? `inset-x-0 ${amountStyles.panel}` : 'inset-0'} ${motionStyles.modalMotion} ${isClosing ? 'wallet-modal-lift-out' : 'wallet-modal-lift-in'}`}
          >
            {dismiss.button}
            <div
              className="absolute inset-0 pointer-events-none bg-[radial-gradient(700px_circle_at_100%_50%,rgba(0,255,150,0.07),transparent_60%)]"
              aria-hidden="true"
            />
            <div
              {...dismiss.handleProps}
              aria-hidden="true"
              className={`relative flex shrink-0 justify-center touch-none cursor-grab select-none ${isAmount ? 'pt-4' : 'max-md:pt-4'}`}
            >
              <span className="block w-12 h-1.5 rounded-full bg-white/20" />
            </div>
            <div
              ref={scrollRef}
              {...dismiss.scrollProps}
              data-demo-form-scroll={isAmount ? "" : undefined}
              className={`relative flex-1 min-h-0 overflow-y-auto overscroll-contain -mx-4 px-4 ${isAmount ? amountStyles.content : 'mt-[54px]'}`}
            >
              <div data-demo-send-step={isAmount ? 'payment' : sendStep} className={`flex flex-col gap-3 ${isAmount ? amountStyles.layout : ''}`}>
                {isAmount ? (
                  <DemoSendAmount
                    titleId={titleId}
                    accountLabel={accountLabel}
                    tokens={augmentedTokens}
                    selectedToken={selectedSendToken}
                    setSendAssetKey={setSendAssetKey}
                    balances={selectLabelRightByAssetKey}
                    selectIconByAssetKey={selectIconByAssetKey}
                    sendAmount={sendAmount}
                    setSendAmount={setSendAmount}
                    availableUnits={availableUnits}
                    sendFxInfo={sendFxInfo}
                    currency={currency}
                    locale={locale}
                    t={t}
                  />
                ) : (
                  <div className="space-y-4">
                    <h3 id={titleId} className="text-[30px] font-light text-white tracking-tight text-center">
                      {isFinal
                        ? t('ui_send_simple_step4_title_v3', 'Confirmation')
                        : t('ui_send_simple_step3_title_v3', 'Vérification')}
                    </h3>
                    <p className="px-4 text-center text-[14px] text-white/55 font-light leading-relaxed">
                      {isFinal
                        ? t('ui_send_simple_step4_desc_v3', 'Validez l’envoi en toute sécurité.')
                        : t(
                            'ui_send_choice_simple_flow_step3_desc_v2',
                            'Contrôlez les informations avant de continuer.',
                          )}
                    </p>
                    <div className="flex justify-center">
                      <DemoAccountPill accountLabel={accountLabel} />
                    </div>
                  </div>
                )}
                <DemoSendSummary
                  address={address}
                  recipientLabel={recipientLabel}
                  currency={currency}
                  amount={amount}
                  locale={locale}
                  t={t}
                  review={!isAmount}
                />
                {isFinal && canSaveAddress && (
                  <div className="rounded-lg bg-gradient-to-b from-white/[0.08] to-white/[0.03] px-3 py-2 space-y-2 ring-1 ring-white/10 ring-inset">
                    <label className="flex items-center gap-2 text-xs text-white/60">
                      <input
                        type="checkbox"
                        checked={saveNewAddress}
                        onChange={event => setSaveNewAddress(event.target.checked)}
                        className="accent-xcannes-green"
                      />
                      {t('ui_save_this_address_7ef65aa11c', 'Save this address?')}
                    </label>
                    {saveNewAddress && (
                      <input
                        aria-label={t('ui_label_optional_3b6a3c454c', 'Label (optional)')}
                        type="text"
                        value={saveNewAddressLabel}
                        onChange={event => setSaveNewAddressLabel(event.target.value)}
                        placeholder={t('ui_e_g_exchange_friend_11008b5e9e', 'e.g., Exchange, Friend, ...')}
                        className="w-full bg-black/40 ring-1 ring-white/15 ring-inset rounded-lg px-3 py-2 text-xs text-white outline-none focus:ring-2 focus:ring-xcannes-green/80"
                      />
                    )}
                  </div>
                )}
                <div className={`sticky bottom-0 pt-8 mt-auto space-y-2 z-10 ${isAmount ? `pb-4 ${amountStyles.footer}` : 'pb-6'}`}>
                  {submitStatus === 'error' && (
                    <div
                      role="alert"
                      className="rounded-[16px] ring-1 ring-orange-400/30 ring-inset bg-orange-400/10 px-4 py-3 text-xs text-orange-200/90"
                    >
                      <div className="font-semibold">{t('ui_send_failed', 'Envoi impossible')}</div>
                      <div className="mt-1 text-orange-200/80">{submitError}</div>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={continueSend}
                    disabled={disabled}
                    className={`${styles.convertAction} w-full h-[52px] flex items-center justify-center rounded-[14px] text-[22px] transition-all duration-200 tracking-[-0.01em] ${isAmount ? 'font-light' : 'font-semibold'} ${disabled ? 'text-white/90 cursor-not-allowed ring-[0.5px] ring-xcannes-green/30 ring-inset' : 'text-white hover:scale-[1.01] active:scale-[0.98]'}`}
                  >
                    {busy ? (
                      t('ui_sending_3b8c1a7d5e', 'Sending...')
                    ) : warning ? (
                      <SendWarning>{warning}</SendWarning>
                    ) : disabled ? (
                      <span className="inline-flex items-center gap-1.5 text-white/85">
                        <span className="text-[14px]">
                          {t('ui_send_fill_cta', 'Choisissez la devise et le montant')}
                        </span>
                        <span className="inline-flex items-end gap-[3px] mb-[-1px]" aria-hidden="true">
                          {[0, 0.6, 1.2].map(delay => (
                            <span key={delay} className={styles.processingDot} style={{ animationDelay: `${delay}s` }}>
                              ·
                            </span>
                          ))}
                        </span>
                      </span>
                    ) : isAmount ? (
                      t('ui_send_504b64a87b', 'Envoyer')
                    ) : isFinal ? (
                      t('ui_confirm', 'Confirmer')
                    ) : (
                      t('ui_action_continue', 'Continuer')
                    )}
                  </button>
                  {!isAmount && !busy && (
                    <button
                      type="button"
                      onClick={() => goToStep(isFinal ? 'review' : 'payment')}
                      className="w-full py-2 text-sm text-white/65 hover:text-white"
                    >
                      {t('ui_back', 'Retour')}
                    </button>
                  )}
                </div>
              </div>
            </div>
            <DemoHomeIndicator hideOnMobile={isAmount} />
          </section>
        </DemoSwipeFade>
      )}
      {showProgress && <DemoTransactionProgress receipt={receipt} onClose={onClose} />}
      <DemoSendRecipient
        open={showRecipient}
        onClose={onBackToChoice}
        onContinue={destination => {
          if (destination !== address) {
            setSendAmount('');
            setSaveNewAddress(false);
            setSaveNewAddressLabel('');
          }
          setSendDestination(destination);
          goToStep('payment');
        }}
        accountLabel={accountLabel}
        walletAddress={walletAddress}
        savedAddresses={savedAddresses}
        initialAddress={address}
      />
    </>,
  );
}
