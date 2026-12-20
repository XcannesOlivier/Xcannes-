import { isValidElement, useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'next-i18next';
import {
  ArrowPathIcon,
  BanknotesIcon,
  CheckCircleIcon,
  CreditCardIcon,
  MagnifyingGlassIcon,
  PaperAirplaneIcon,
  ShieldCheckIcon,
  WalletIcon,
} from '@heroicons/react/24/outline';
import { QRCodeCanvas } from 'qrcode.react';
import { useDemoCurrencyDescription } from '../utils/demoCurrencyDescriptions';
import DemoAccountPill from '../components/DemoAccountPill';
import DemoHomeIndicator from '../components/DemoHomeIndicator';
import { useDemoDismissSurface } from '../components/DemoDismissControls';
import useDemoDropdownPlacement from '../hooks/useDemoDropdownPlacement';
import useDemoVisibleFrame from '../hooks/useDemoVisibleFrame';
import useDemoWalletSheetSwipe from './useDemoWalletSheetSwipe';
import { formatUnitsWithSymbol } from '../utils/demoWalletHelpers';
import { modalSelectButtonCls } from './demoWalletModalTokens';
import styles from './DemoCash.module.css';

const stablecoins = [
  ['USDT', 'ETH', 'Tether'],
  ['USDC', 'ETH', 'USD Coin'],
  ['USDT', 'TRON', 'Tether'],
  ['USDT', 'BSC', 'Tether'],
  ['USDC', 'SOL', 'USD Coin'],
  ['USDC', 'ARBITRUM', 'USD Coin'],
  ['USDC', 'BASE', 'USD Coin'],
  ['USDC', 'POLYGON', 'USD Coin'],
  ['USDC', 'OPTIMISM', 'USD Coin'],
].map(([code, network, name]) => ({ id: `${code}-${network}`, code, network, name }));

function Chevron() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 shrink-0" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 10.94l3.71-3.71a.75.75 0 1 1 1.06 1.06l-4.24 4.24a.75.75 0 0 1-1.06 0L5.21 8.29a.75.75 0 0 1 .02-1.08z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function AssetIcon({ icon, className = '' }) {
  if (icon?.src?.startsWith('/')) {
    return <img src={icon.src} alt="" width="18" height="18" className="w-4 h-4 object-contain shrink-0" />;
  }
  return typeof icon === 'string' || isValidElement(icon) ? (
    <span className={`inline-flex items-center shrink-0 ${className}`} aria-hidden="true">
      {icon}
    </span>
  ) : (
    <span className="block w-5 h-5 shrink-0 rounded-full bg-white/10 ring-1 ring-white/10" aria-hidden="true" />
  );
}

function Handle({ drag, className }) {
  return (
    <div
      {...drag}
      className={`relative z-10 flex justify-center touch-none cursor-grab select-none ${className}`}
      aria-hidden="true"
    >
      <span className="block w-12 h-1.5 rounded-full bg-white/20" />
    </div>
  );
}

function ContinueButton({ children, prompt, disabled, stable, onClick, className = '' }) {
  return (
    <button
      type="button"
      data-stable={stable || undefined}
      onClick={onClick}
      disabled={disabled}
      className={`${styles.cta} ${className} flex h-[52px] w-full items-center justify-center rounded-[14px] text-[22px] tracking-[-0.01em] ${stable ? 'font-semibold' : 'font-light'} text-white !transition-all duration-200 enabled:hover:scale-[1.01] enabled:active:scale-[0.98] disabled:cursor-not-allowed`}
    >
      {disabled && prompt ? (
        <span className="inline-flex items-center gap-1.5 text-white/85">
          <span className="text-[14px]">{prompt}</span>
          <span className="inline-flex items-end gap-[3px] mb-[-1px]" aria-hidden="true">
            {[0, 0.6, 1.2].map(delay => (
              <span key={delay} className={styles.dot} style={{ animationDelay: `${delay}s` }}>
                ·
              </span>
            ))}
          </span>
        </span>
      ) : (
        children
      )}
    </button>
  );
}

function DetailsSheet({ onClose, title, children, accent, stable }) {
  const scrollRef = useRef(null);
  const swipe = useDemoWalletSheetSwipe({
    open: true,
    onClose,
    scrollRef,
    variant: 'details',
    layerOrder: 10040,
    fullPanelSwipe: !stable,
  });
  const border = stable
    ? accent === 'stableBuy'
      ? 'xcannes-sheet-fade-border-yellow'
      : 'xcannes-sheet-fade-border-blue'
    : accent === 'bankBuy'
      ? 'xcannes-sheet-fade-border-green'
      : 'xcannes-sheet-fade-border-violet';

  return (
    <div className="absolute inset-0 z-[90] flex items-end">
      <div {...swipe.backdropProps} className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <section
        {...swipe.surfaceProps}
        {...swipe.scrollProps}
        style={{ ...swipe.surfaceProps.style, ...swipe.scrollProps?.style }}
        ref={node => {
          swipe.surfaceProps.ref.current = node;
          scrollRef.current = node;
        }}
        onPointerDown={event => {
          swipe.listProps.onPointerDown(event);
          event.stopPropagation();
        }}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative w-full max-h-full overflow-y-auto overscroll-contain rounded-t-[26px] px-6 pt-5 pb-8 shadow-2xl ${swipe.panelAnimation} ${styles.panel} ${border}`}
      >
        {swipe.controls}
        <Handle drag={swipe.handleProps} className="mb-4" />
        {children}
        <DemoHomeIndicator />
      </section>
    </div>
  );
}

function ChoiceOverlay({ surface, name, subtitle, options, selected, onChoose, footer, t }) {
  const [search, setSearch] = useState('');
  const results = options.filter(({ code, network, name, balance }) =>
    `${code} ${network || ''} ${name} ${balance || ''}`.toLowerCase().includes(search.trim().toLowerCase()),
  );
  return (
    <section
      {...surface.props}
      onPointerDown={event => {
        surface.props.onPointerDown(event);
        event.stopPropagation();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={name}
      className={`absolute inset-0 z-[90] flex flex-col overflow-hidden wallet-modal-lift-in ${styles.panel}`}
    >
      {surface.button}
      <Handle drag={surface.handleProps} className="pt-3" />
      <div className="px-4 py-4 border-b border-white/10">
        <div className="min-w-0">
          <h4 className="text-white font-semibold text-lg leading-tight">{name}</h4>
          {subtitle && <p className="mt-0.5 text-[11px] text-white/50">{subtitle}</p>}
        </div>
        <label className="relative block mt-4">
          <MagnifyingGlassIcon
            className={`absolute left-4 inset-y-0 my-auto w-4 h-4 ${styles.text45}`}
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder={t('ui_search', 'Rechercher…')}
            className="w-full pl-11 pr-4 py-3 bg-black/30 ring-1 ring-white/15 ring-inset rounded-xl text-white focus:outline-none focus:ring-2 transition-all duration-150"
          />
        </label>
        {subtitle && !search.trim() && (
          <div className="mt-3">
            <p className={`px-1 text-[10px] tracking-[0.22em] uppercase ${styles.text45}`}>
              {t('ui_popular', 'Populaires')}
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {options.slice(0, 4).map(item => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChoose(item)}
                  className={`flex items-center gap-2 rounded-xl px-3 py-3 ring-1 ring-inset !transition-all duration-[120ms] text-left ${selected === item.id ? styles.popularActive : 'bg-black/20 ring-white/10 text-white/70 hover:bg-black/30 hover:text-white/90 hover:ring-white/15'}`}
                >
                  <AssetIcon icon={item.icon} />
                  <span className="min-w-0 flex-1 text-sm font-semibold truncate">
                    {item.code} ({item.network})
                  </span>
                  {selected === item.id && <span className={`font-semibold text-xs ${styles.accent}`}>✓</span>}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
        {results.length === 0 && (
          <p className="px-4 py-6 text-sm text-white/60">{t('ui_no_results', 'Aucun résultat.')}</p>
        )}
        {results.map(item => (
          <button
            key={item.id}
            type="button"
            onClick={() => onChoose(item)}
            aria-pressed={selected === item.id}
            className={`w-full flex items-center gap-3 px-4 py-3 text-left border-b border-white/5 last:border-b-0 text-white/80 hover:bg-white/[0.04] ${selected === item.id ? styles.selectedRow : ''}`}
          >
            <AssetIcon icon={item.icon} className="text-xl leading-none" />
            <span className="min-w-0 flex-1 truncate text-[15px] font-semibold">
              {item.code}
              {item.network && <span className="text-white/50 font-normal"> ({item.network})</span>}
              <span className="mx-1.5 text-white/30 font-normal">—</span>
              <span className={`font-normal text-[13px] ${styles.text55}`}>{item.name}</span>
            </span>
            {!item.network && (
              <span className="shrink-0 text-white/70 font-mono tabular-nums text-sm">{item.balance}</span>
            )}
            {selected === item.id && <span className={`font-semibold text-xs ${styles.accent}`}>✓</span>}
          </button>
        ))}
      </div>
      <div className={`px-3 py-2 text-[11px] text-center bg-white/[0.02] border-t border-white/5 ${styles.text55}`}>
        {footer}
      </div>
    </section>
  );
}

function OperationTimeline({ t, stable, outgoing, partner }) {
  const conversion = t('ui_op_flow_step2_subtitle', 'Conversion automatique via les services de liquidité.');
  const steps = stable
    ? [
        [
          outgoing ? CheckCircleIcon : PaperAirplaneIcon,
          outgoing
            ? t('ui_op_flow_swap_step1_out', 'Vous confirmez la conversion')
            : t('ui_op_flow_swap_step1_in', 'Vous envoyez vos stablecoins'),
          outgoing
            ? t('ui_op_flow_swap_step1_out_sub', 'Vous validez l’opération sur XCannes.')
            : t('ui_op_flow_swap_step1_in_sub', 'Vous envoyez les fonds à l’adresse SimpleSwap.'),
        ],
        [
          ArrowPathIcon,
          t('ui_op_flow_step2_title', { defaultValue: 'SimpleSwap traite l’opération', partner }),
          conversion,
        ],
        [
          outgoing ? PaperAirplaneIcon : CreditCardIcon,
          outgoing
            ? t('ui_op_flow_swap_step3_out', 'Le stablecoin est envoyé')
            : t('ui_op_flow_swap_step3_in', 'Votre compte XCannes est crédité'),
          outgoing
            ? t('ui_op_flow_swap_step3_out_sub', 'Envoi vers l’adresse de réception une fois validé.')
            : t('ui_op_flow_swap_step3_in_sub', 'Crédit RLUSD après réception des XRP.'),
        ],
      ]
    : [
        [
          CheckCircleIcon,
          outgoing
            ? t('ui_op_flow_sell_step1_title', 'Vous confirmez le retrait')
            : t('ui_op_flow_step1_title', 'Vous confirmez le paiement'),
          outgoing
            ? t('ui_op_flow_sell_step1_conversion_subtitle', 'Conversion automatique via les services de liquidité.')
            : t('ui_op_flow_step1_subtitle', 'Vous validez l’opération chez {{partner}}.', { partner }),
        ],
        [
          ShieldCheckIcon,
          t('ui_op_flow_step2_title', { defaultValue: '{{partner}} traite l’opération', partner }),
          outgoing
            ? t('ui_op_flow_sell_step2_validation_subtitle', 'Vous validez l’opération chez {{partner}}.', { partner })
            : conversion,
        ],
        [
          outgoing ? BanknotesIcon : WalletIcon,
          outgoing
            ? t('ui_op_flow_sell_step3_title', 'Les fonds sont transférés vers votre banque')
            : t('ui_op_flow_step3_title', 'Votre compte XCANNES est crédité'),
          outgoing
            ? t('ui_op_flow_sell_step3_subtitle', 'Virement vers votre compte bancaire une fois validé.')
            : t('ui_op_flow_step3_subtitle', 'Le montant apparaît sur votre solde dès validation.'),
        ],
      ];

  return (
    <div className="rounded-[26px] bg-black/40 backdrop-blur-sm ring-1 ring-white/10 ring-inset p-4 shadow-[0_14px_28px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.05)]">
      <p className={`mb-5 rounded-[26px] px-4 py-3 text-[13px] leading-snug ${styles.controlCard}`}>
        {t('ui_op_flow_control_card', 'Aucune opération n’est effectuée sans votre validation.')}
      </p>
      <ol className="space-y-8 text-[14px] leading-snug text-white/80">
        {steps.map(([Icon, title, subtitle], index) => (
          <li className="relative isolate flex gap-4" key={index}>
            <Icon
              className={`relative z-10 h-10 w-10 shrink-0 ${styles.flowAccent}`}
              strokeWidth={1.25}
              aria-hidden="true"
            />
            <div className="relative z-10 min-w-0">
              <p className={`text-white/90 ${stable ? 'font-semibold' : 'font-light'}`}>{title}</p>
              <p className={`mt-1 ${styles.text55}`}>{subtitle}</p>
            </div>
            {index + 1 < steps.length && (
              <span
                className={`pointer-events-none absolute left-5 top-5 w-px h-[calc(100%_+_32px)] ${styles.flowLine}`}
                aria-hidden="true"
              >
                <span
                  className={`absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full motion-safe:animate-pulse ${styles.flowDot}`}
                />
              </span>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function DemoCashOperation({
  open,
  view,
  handleProps,
  scrollRef: scrollRoot,
  scrollProps,
  overlay,
  setOverlay,
  walletLabel,
  availableTokens,
  availableUsd,
  rates,
  balances,
  icons,
  onSubmit,
  onClose,
  titleId,
  panelRef,
}) {
  const { t, i18n } = useTranslation('common');
  const getCurrencyDescription = useDemoCurrencyDescription();
  const stable = view === 'stableBuy' || view === 'stableSell';
  const outgoing = view === 'sell' || view === 'stableBuy';
  const accent = stable ? view : outgoing ? 'bankSell' : 'bankBuy';
  const currencyOptions = availableTokens
    .filter(({ currency }) => currency !== 'XRP' && (currency === 'RLUSD' || Number(rates[currency]) > 0))
    .map(({ currency, value }) => {
      const code = stable && currency === 'RLUSD' ? 'USD' : currency;
      const displayCode = code === 'RLUSD' ? 'USD' : code;
      const name = getCurrencyDescription(displayCode) || displayCode;
      return {
        id: currency,
        code,
        name,
        value: currency === 'RLUSD' ? availableUsd : value,
        balance: balances[currency],
        icon: icons[currency],
      };
    });
  const bankOptions = [...currencyOptions].sort((a, b) => Number(b.id === 'RLUSD') - Number(a.id === 'RLUSD'));
  const [currency, setCurrency] = useState('RLUSD');
  const [stablecoin, setStablecoin] = useState(null);
  const [amount, setAmount] = useState('');
  const [step, setStep] = useState('form');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const submitting = useRef(false);
  const bankMenu = useRef(null);
  const bankTrigger = useRef(null);
  const amountField = useRef(null);
  const amountGroup = useRef(null);
  const inputId = useId();
  const isBankForm = !stable && step === 'form';
  const bankMenuOpen = overlay === 'bank';
  const bankPlacement = useDemoDropdownPlacement(bankTrigger, bankMenu, isBankForm && bankMenuOpen, 450);
  const opensAbove = isBankForm && bankPlacement?.opensAbove;
  const selected = (stable ? currencyOptions : bankOptions).find(({ id }) => id === currency) || bankOptions[0];
  const quantity = Number(amount.trim().replace(',', '.'));
  const insufficientBalance = outgoing && quantity > selected?.value;
  useDemoVisibleFrame(panelRef, open && isBankForm);

  useEffect(() => {
    if (!open || !isBankForm) return;
    let frame;

    function keepAmountVisible() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const field = amountField.current;
        if (!field || document.activeElement !== field) return;
        const group = amountGroup.current;
        const fits = group && group.offsetHeight <= scrollRoot.current?.clientHeight;
        (fits ? group : field).scrollIntoView({ block: 'nearest' });
      });
    }

    const viewport = window.visualViewport;
    viewport?.addEventListener('resize', keepAmountVisible);
    if (insufficientBalance) keepAmountVisible();
    return () => {
      cancelAnimationFrame(frame);
      viewport?.removeEventListener('resize', keepAmountVisible);
    };
  }, [open, isBankForm, insufficientBalance, scrollRoot]);

  const closeOverlay = () => setOverlay(null);
  const childDismiss = useDemoDismissSurface(open && Boolean(overlay) && overlay !== 'details', closeOverlay, 10040, { ref: bankMenu });
  const rate = selected?.id === 'RLUSD' ? 1 : Number(rates[selected?.id]);
  const ledgerAmount = stable && !outgoing ? quantity / rate : quantity;
  const receiveAmount = outgoing ? quantity * rate : ledgerAmount;
  const validAmount = Boolean(selected && Number.isFinite(ledgerAmount) && ledgerAmount >= 0.000001);
  const valid = validAmount && (!outgoing || ledgerAmount <= selected.value);
  const amountLabel = (value, code) => formatUnitsWithSymbol(i18n.language, value, code);
  const formatted = value => new Intl.NumberFormat(i18n.language, { maximumFractionDigits: 6 }).format(value);
  const title = stable
    ? outgoing
      ? 'Acheter des stablecoins'
      : 'Vendre vos stablecoins'
    : outgoing
      ? t('moonpay_sell_withdraw_title_prefix', 'Transférer vers la banque')
      : t('ui_funds_add_title', 'Ajouter des fonds');
  const account = (
    <span className="inline-flex items-center gap-2 whitespace-nowrap align-middle ml-1">
      <span
        className={`w-2.5 h-2.5 rounded-full ring-4 shrink-0 wallet-dot-active ${styles.accentDot}`}
        aria-hidden="true"
      />
      <span className="font-medium text-white/90">{walletLabel}</span>
    </span>
  );

  function goTo(next) {
    setStep(next);
    setError('');
    setCopied(false);
    scrollRoot.current?.scrollTo(0, 0);
  }

  async function submit() {
    if (submitting.current || !valid || (stable && !stablecoin)) return;
    submitting.current = true;
    setBusy(true);
    setError('');
    try {
      const result = await onSubmit({ amount: ledgerAmount, currency: selected.id, stablecoin: stablecoin?.id });
      if (result?.ok) goTo('success');
      else setError(result?.error || t('demo_error_generic', 'Action impossible (démo).'));
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  const choose = item => {
    if (overlay === 'stable') setStablecoin(item);
    else setCurrency(item.id);
    setError('');
    closeOverlay();
    if (isBankForm && bankMenuOpen) bankTrigger.current?.focus({ preventScroll: true });
  };

  const summary =
    selected &&
    validAmount &&
    (stable
      ? t(
          outgoing ? 'ui_usd_swap_recipient_receives' : 'ui_usd_swap_credited_in',
          outgoing ? 'Le destinataire reçoit' : 'Crédité en',
        )
      : t(outgoing ? 'ui_sell_summary_line' : 'ui_buy_summary_line', {
          defaultValue: outgoing
            ? 'Vous transférez {{amount}} {{currency}} vers votre compte bancaire'
            : 'Votre compte sera crédité de {{amount}} {{currency}}.',
          amount: formatted(ledgerAmount),
          currency: selected.code,
        }));
  const detailsTitle = stable
    ? t('ui_op_details_swap_header_title', 'Conversion sécurisée')
    : outgoing
      ? t('ui_op_details_sell_header_title', 'Retrait sécurisé')
      : t('ui_op_details_buy_header_title', 'Paiement sécurisé');
  const detailsSubtitle = stable
    ? t('ui_op_details_swap_header_subtitle', 'Conversion automatique via SimpleSwap')
    : outgoing
      ? t('ui_op_details_sell_header_subtitle', 'Recevez vos fonds sur votre compte bancaire')
      : t('ui_op_details_buy_header_subtitle', 'Ajoutez des fonds en quelques secondes');
  const partner = stable ? 'SimpleSwap' : 'MoonPay';
  const maskedAddress =
    stablecoin && `xcannes-demo:${outgoing ? 'destination' : 'depot'}/${stablecoin.id.toLowerCase()}`;
  const bankSubtitle = outgoing
    ? t('moonpay_sell_bank_methods_full', 'Recevez vos fonds par virement bancaire, carte ou PayPal selon votre pays.')
    : t('moonpay_buy_payment_methods_list', 'Payez par carte, Apple Pay, Google Pay ou virement bancaire.');
  const stableSubtitle = outgoing ? (
    <>Depuis le compte {account}, sélectionnez la devise et le montant, puis choisissez le stablecoin à recevoir.</>
  ) : (
    <>
      Sélectionnez le stablecoin, indiquez le montant et choisissez la devise qui sera créditée à votre compte {account}
    </>
  );

  const currencySelect = isStablecoin => {
    const option = isStablecoin ? stablecoin : selected;
    return (
      <button
        type="button"
        onClick={() => setOverlay(isStablecoin ? 'stable' : 'currency')}
        aria-expanded={overlay === (isStablecoin ? 'stable' : 'currency')}
        className="inline-flex items-center gap-2 rounded-full bg-[#0b0f10] ring-1 ring-white/10 px-3 py-1.5 text-white/85 hover:ring-white/20 transition-colors"
      >
        <AssetIcon icon={option?.icon} className="text-xl leading-none" />
        <span className="text-sm font-semibold">{option?.code || t('ui_choose', 'Choisir')}</span>
        {isStablecoin ? (
          <span className="text-[10px] tracking-[0.18em] uppercase px-2 py-0.5 rounded-full bg-white/10 text-white/70">
            {option?.network || '—'}
          </span>
        ) : outgoing ? (
          <span className="text-white/70 font-mono tabular-nums text-sm whitespace-nowrap">{option?.balance}</span>
        ) : null}
        <Chevron />
      </button>
    );
  };

  const amountInput = className => (
    <input
      id={inputId}
      ref={isBankForm ? amountField : undefined}
      aria-describedby={isBankForm && insufficientBalance ? `${inputId}-balance-warning` : undefined}
      inputMode="decimal"
      type={stable || outgoing ? 'text' : 'number'}
      step="0.0001"
      min="0"
      value={amount}
      onChange={event => {
        setAmount(event.target.value);
        setError('');
      }}
      placeholder={
        stable
          ? outgoing
            ? '25'
            : '100'
          : outgoing
            ? t('ui_enter_amount_placeholder_zero', '0.00')
            : '0.00'
      }
      className={`${className} ${styles.amount} min-w-0 w-full bg-transparent text-4xl tracking-tight text-white focus:outline-none`}
    />
  );

  const balanceWarning = insufficientBalance && (
    <p id={`${inputId}-balance-warning`} role="alert" className={`text-[11px] text-red-300 ${isBankForm ? styles.bankBalanceWarning : ''}`}>
      {t('demo_error_insufficient', 'Solde insuffisant')}
    </p>
  );

  return (
    <div className={`contents ${styles[accent]}`}>
      {step === 'form' && <div className={`absolute inset-0 pointer-events-none ${styles.glow}`} aria-hidden="true" />}
      <Handle drag={handleProps} className={stable ? 'pt-[14px] pb-3' : 'pt-2 pb-3'} />
      <div ref={scrollRoot} {...scrollProps} data-demo-form-scroll={isBankForm ? '' : undefined} className={`relative z-[2] flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 pb-8 ${isBankForm ? styles.bankForm : ''}`}>
        <div className={stable ? 'space-y-5' : `wallet-tab-unfold-in ${isBankForm ? styles.bankLayout : 'space-y-5'}`}>
          {(step === 'form' || step === 'address') && (
            <header className={`px-4 pb-4 text-center ${stable || !valid ? 'pt-[40px]' : 'pt-4'} ${isBankForm ? styles.bankHeading : ''}`}>
              <h3
                id={titleId}
                className={`tracking-tight ${stable ? 'mb-2 text-[26px] font-medium text-white/95' : 'text-[30px] font-light text-white/80'}`}
              >
                {title}
              </h3>
              {stable ? (
                <p className="mb-4 text-[14px] text-white/80 leading-relaxed">{stableSubtitle}</p>
              ) : (
                <>
                  <p
                    className={`mt-2 mx-auto max-w-[34ch] text-[19px] font-light leading-snug text-white/50 ${outgoing ? 'mb-4' : 'mb-6'}`}
                  >
                    {bankSubtitle}
                  </p>
                  <DemoAccountPill
                    accountLabel={walletLabel}
                    variant="bank"
                    accent={outgoing ? 'bankViolet' : 'bankGreen'}
                    prefix={t('moonpay_from_account', outgoing ? 'Compte source' : 'Compte de réception')}
                  />
                </>
              )}
            </header>
          )}

          {step === 'form' &&
            (stable ? (
              <div className="overflow-hidden rounded-[18px] ring-1 ring-inset ring-white/10 bg-[#101415] shadow-[0_4px_12px_rgba(0,0,0,0.4)]">
                <div
                  className={`grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-3 items-end p-4 pb-8 text-[12px] ${styles.text55}`}
                >
                  <label htmlFor={inputId}>{t('ui_usd_swap_enter_amount_label', 'Indiquer le montant')}</label>
                  <div className="text-center">
                    {outgoing
                      ? t('ui_usd_swap_choose_wallet_currency_label', 'Choisissez la devise')
                      : t('ui_usd_swap_choose_stablecoin_label', 'Choisissez le stablecoin')}
                  </div>
                  {amountInput('font-semibold')}
                  {currencySelect(!outgoing)}
                </div>
                <div className="relative border-t border-white/10">
                  <div
                    className={`absolute -top-4 left-1/2 -translate-x-1/2 w-11 h-11 rounded-full flex items-center justify-center text-white`}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="w-6 h-6"
                      aria-hidden="true"
                    >
                      <polyline strokeLinecap="round" strokeLinejoin="round" points="17 1 21 5 17 9" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 11V9a4 4 0 0 1 4-4h14" />
                      <polyline strokeLinecap="round" strokeLinejoin="round" points="7 23 3 19 7 15" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 13v2a4 4 0 0 1-4 4H3" />
                    </svg>
                  </div>
                </div>
                <div
                  className={`grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-3 items-end p-4 pt-8 text-[12px] ${styles.text55}`}
                >
                  <div>{t('ui_usd_swap_received_amount', 'Montant reçu')}</div>
                  <div className="text-center">
                    {outgoing
                      ? t('ui_usd_swap_choose_stablecoin_label', 'Choisissez le stablecoin')
                      : t('ui_usd_swap_receive_currency', 'Devise de réception')}
                  </div>
                  <div className="text-white text-4xl font-semibold tracking-tight truncate">
                    {valid && stablecoin ? `≈${formatted(receiveAmount)}` : '—'}
                  </div>
                  <div className="pb-1">{currencySelect(outgoing)}</div>
                </div>
              </div>
            ) : (
              <>
                <div className="relative z-20">
                  <p className={`text-[13px] font-light mb-2 ${styles.text55} ${styles.bankLabel}`}>
                    {outgoing
                      ? t('moonpay_sell_send_currency_label', 'Devise à transférer')
                      : t('moonpay_buy_receive_currency_label', 'Devise à recevoir')}
                  </p>
                  <div className="relative">
                    <button
                      ref={bankTrigger}
                      type="button"
                      aria-expanded={bankMenuOpen}
                      onClick={() => setOverlay(bankMenuOpen ? null : 'bank')}
                      className={`w-full flex items-center justify-between gap-3 min-h-11 ${modalSelectButtonCls} ${bankMenuOpen ? `!bg-white/10 !ring-white/10 ${opensAbove ? '!rounded-t-none' : '!rounded-b-none'}` : ''}`}
                    >
                      <span className="flex min-w-0 items-center gap-2 text-base font-light">
                        <AssetIcon icon={selected?.icon} className="text-[22px] leading-none" />
                        <span className="truncate" title={selected?.name}>{selected?.name}</span>
                      </span>
                      <span className="flex items-center gap-2 shrink-0">
                        {!bankMenuOpen && (
                          <span className="inline-flex items-center gap-[3px] text-[10px] text-white/30">
                            <svg
                              width="11"
                              height="11"
                              viewBox="0 0 24 24"
                              fill="none"
                              className="opacity-50 shrink-0"
                              aria-hidden="true"
                            >
                              <path
                                d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"
                                stroke="currentColor"
                                strokeWidth="1.5"
                              />
                              <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5" />
                            </svg>
                            {t('ui_balances_short_label_aa12', 'Solde disponible')}
                          </span>
                        )}
                        <Chevron />
                      </span>
                    </button>
                    {bankMenuOpen && (
                      <>
                        <div className="fixed inset-0 -z-10" onClick={closeOverlay} aria-hidden="true" />
                        <div
                          ref={bankMenu}
                          data-modal-select-dropdown
                          style={{ maxHeight: bankPlacement?.maxHeight }}
                          className={`absolute z-30 w-full max-h-[min(450px,35cqh)] overflow-y-auto overscroll-contain bg-[#101415] ring-1 ring-inset ring-white/10 shadow-2xl touch-pan-y ${opensAbove ? 'bottom-full rounded-t-[14px]' : 'top-full rounded-b-[14px]'}`}
                        >
                          <p className="flex justify-end px-3 pb-1 pt-2">
                            <span className="rounded border border-white/20 px-1.5 py-0.5 text-[11px] font-thin leading-none text-white/50">
                              {t('ui_your_balances_header', 'Vos soldes')}
                            </span>
                          </p>
                          {bankOptions
                            .filter(({ id }) => id !== selected?.id)
                            .map(item => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => choose(item)}
                                className="flex items-center gap-2 w-full px-3.5 py-2 text-left text-base font-light text-white/60 hover:bg-white/5"
                              >
                                <AssetIcon icon={item.icon} className="text-2xl leading-none opacity-60" />
                                <span className="flex-1 truncate">{item.name}</span>
                                <span>{item.balance}</span>
                              </button>
                            ))}
                        </div>
                      </>
                    )}
                  </div>
                </div>
                <div ref={amountGroup} className="mt-6">
                  <label htmlFor={inputId} className={`block text-[13px] font-light mb-2 ${styles.text55} ${styles.bankLabel}`}>
                    {outgoing
                      ? t('moonpay_amount_to_sell', 'Montant')
                      : t('moonpay_buy_selected_asset_amount', 'Montant')}
                  </label>
                  <div className="rounded-[18px] bg-[#111518]">
                    <div className={`relative flex items-center gap-3 p-5 overflow-hidden rounded-[18px] bg-black/40 backdrop-blur-sm ring-1 ring-white/10 ring-inset wallet-amount-shimmer !transition-all duration-200 shadow-[0_4px_18px_rgba(0,0,0,0.6),inset_0_16px_28px_rgba(255,255,255,0.08),inset_0_-14px_24px_rgba(0,0,0,0.30)] focus-within:ring-white/25 focus-within:shadow-[0_4px_18px_rgba(0,0,0,0.6),inset_0_16px_28px_rgba(255,255,255,0.08),inset_0_-14px_24px_rgba(0,0,0,0.30),0_0_0_1px_rgba(255,255,255,0.10),0_0_24px_rgba(255,255,255,0.06)] ${styles.bankAmountBox}`}>
                      {amountInput('flex-1 font-light placeholder:text-white/35')}
                      <span className="shrink-0 text-white/70 drop-shadow-sm text-2xl font-light">
                        {selected?.code === 'RLUSD' ? 'USD' : selected?.code}
                      </span>
                    </div>
                  </div>
                  {balanceWarning}
                </div>
              </>
            ))}

          {step === 'form' && (
            <>
              {valid && (!stable || stablecoin) && (
                <div className={`mt-4 flex flex-col gap-2 animate-fade-in ${isBankForm ? styles.bankDetails : ''}`}>
                  {!stable && <p className={`text-[13px] font-light leading-snug ${styles.text45}`}>{summary}</p>}
                  <button
                    type="button"
                    onClick={() => setOverlay('details')}
                    className={`self-center text-[13px] font-light underline underline-offset-[3px] decoration-1 transition-opacity hover:opacity-75 ${styles.accent}`}
                  >
                    {t('ui_op_details_link', 'Détails de l’opération')}
                  </button>
                </div>
              )}
              {stable && balanceWarning}
              <div className={`px-1 py-2 ${isBankForm ? styles.bankSpacer : ''}`} aria-hidden="true" />
              <ContinueButton
                disabled={!valid || (stable && !stablecoin)}
                prompt={
                  stable
                    ? t('ui_usdswap_fill_cta', 'Choisissez les actifs et le montant')
                    : t(outgoing ? 'ui_sell_fill_cta' : 'ui_buy_fill_cta', 'Choisissez la devise et le montant')
                }
                stable={stable}
                className={stable ? '!mt-11' : styles.bankContinue}
                onClick={() => goTo(stable ? (outgoing ? 'address' : 'deposit') : 'confirm')}
              >
                {stable
                  ? t('ui_action_continue', 'Continuer')
                  : t(outgoing ? 'ui_continue' : 'moonpay_action_continue_buy_8d2a1c6b9f', 'Continuer')}
              </ContinueButton>
              {stable ? (
                <p className="text-center text-[11px] text-white/60 !mt-2">
                  {t('ui_simpleswap_secure_partner_note_f1d7a9c2b3', 'Conversion sécurisée via')}{' '}
                  <span className="text-[13px] font-bold text-white/95 drop-shadow-sm">SimpleSwap</span>
                </p>
              ) : (
                <div className={`text-center text-[12px] font-light text-white/50 leading-relaxed ${styles.bankNotice}`}>
                  <p>
                    {outgoing
                      ? t('moonpay_sell_bank_partner_notice_full', 'Transfert sécurisé via MoonPay ou Topper.')
                      : t(
                          'moonpay_info_buy_live_3c8a1d6b2f',
                          'Paiement traité de manière sécurisée par MoonPay ou Topper.',
                        )}
                  </p>
                  <p>
                    {outgoing
                      ? t('moonpay_sell_partner_location_note_cta', 'Conversion automatique si nécessaire.')
                      : t(
                          'moonpay_buy_partner_location_note_cta',
                          'La conversion est effectuée automatiquement si nécessaire.',
                        )}
                  </p>
                </div>
              )}
            </>
          )}

          {step === 'confirm' && (
            <div className="wallet-tab-unfold-in space-y-5 pt-8">
              <h3 id={titleId} className="text-2xl text-white font-light text-center">
                {outgoing ? t('moonpay_header_sell', 'MoonPay Sell') : t('moonpay_header_buy', 'MoonPay Buy')}
              </h3>
              <p className="rounded-[26px] bg-black/40 ring-1 ring-inset ring-white/10 p-4 text-[13px] text-white/80">
                {summary}
              </p>
              <ContinueButton disabled={busy} onClick={submit}>
                {busy
                  ? t('moonpay_action_loading_7c2b1d9a3e', 'Chargement…')
                  : t(
                      outgoing ? 'moonpay_action_simulate_sell_4d1a9c7b2e' : 'moonpay_action_simulate_buy_5a1c9d7b3e',
                      outgoing ? 'Simuler la vente' : 'Simuler l’achat',
                    )}
              </ContinueButton>
            </div>
          )}

          {step === 'address' && (
            <>
              <p className="px-1 font-semibold text-sm text-white/80">{t('ui_enter_address', 'Entrer l’adresse')}</p>
              <div className="rounded-[14px] p-4 ring-1 ring-inset ring-white/10 bg-black/20 text-sm text-white/80">
                <p>
                  {t('ui_swap_you_send', 'Vous envoyez')} <strong>{amountLabel(ledgerAmount, selected.code)}</strong>
                </p>
                <p className="mt-1">
                  {summary}{' '}
                  <strong>
                    {formatted(receiveAmount)} {stablecoin.code} ({stablecoin.network})
                  </strong>
                </p>
              </div>
              <label className="block text-[11px] tracking-[0.22em] uppercase">
                {t('ui_usd_swap_receive_address', 'Adresse de réception')}
                <input
                  readOnly
                  value={maskedAddress}
                  className="block w-full p-4 mt-2 bg-black/30 ring-1 ring-inset ring-white/15 rounded-xl text-white text-sm normal-case tracking-normal"
                />
              </label>
              <ContinueButton stable className="!mt-11 !h-14 !rounded-[20px] !text-lg" onClick={() => goTo('transfer')}>
                {t('ui_action_continue', 'Continuer')}
              </ContinueButton>
            </>
          )}

          {(step === 'deposit' || step === 'transfer') && (
            <div className="wallet-tab-unfold-in space-y-5 pt-8">
              <h3 id={titleId} className="text-white font-semibold text-2xl text-center">
                {step === 'transfer'
                  ? t('ui_execute_swap_and_send', 'Swap XRPL puis dépôt partenaire')
                  : t('ui_deposit_your_stablecoins', 'Déposez vos stablecoins')}
              </h3>
              <div className="rounded-[14px] p-4 ring-1 ring-inset ring-white/10 bg-black/20">
                <p className="text-xs text-white/60">{t('ui_to_send_short', 'À envoyer')}</p>
                <p className="text-lg font-semibold">
                  {step === 'transfer'
                    ? amountLabel(ledgerAmount, selected.code)
                    : `${formatted(quantity)} ${stablecoin.code}`}
                </p>
                {step === 'transfer' && (
                  <p className="mt-1 text-sm text-white/80">
                    {t('ui_usd_swap_recipient_receives', 'Le destinataire reçoit')}{' '}
                    <strong>
                      {formatted(receiveAmount)} {stablecoin.code}
                    </strong>
                  </p>
                )}
                <p className="mt-1 text-sm text-white/70">
                  {t('ui_network_label', { defaultValue: 'Réseau : {{network}}', network: stablecoin.network })}
                </p>
                <div className="mt-3 border-t border-white/10 pt-3 space-y-2">
                  <p className="text-xs text-white/60">{t('ui_usd_swap_receive_address', 'Adresse de réception')}</p>
                  <p className="font-mono text-sm break-all">{maskedAddress}</p>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(maskedAddress);
                        setCopied(true);
                      } catch {
                        setCopied(false);
                      }
                    }}
                    className="rounded-lg bg-white/10 hover:bg-white/15 text-white/80 text-xs font-semibold px-3 py-2"
                  >
                    {copied ? t('ui_copied', 'Copié') : t('ui_copy_address', 'Copier l’adresse')}
                  </button>
                  {step === 'deposit' && (
                    <div className="flex justify-center pt-2">
                      <div className="bg-white p-2 rounded-xl">
                        <QRCodeCanvas value={maskedAddress} size={148} />
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <ContinueButton stable disabled={busy} onClick={submit}>
                {step === 'transfer'
                  ? t('moonpay_action_simulate_buy_5a1c9d7b3e', 'Simuler l’achat')
                  : t('ui_check_reception', 'Vérifier la réception')}
              </ContinueButton>
            </div>
          )}

          {step === 'success' && (
            <div className="wallet-tab-unfold-in flex flex-col items-center justify-center py-12 text-center">
              <CheckCircleIcon className={`w-12 h-12 mb-4 ${styles.accent}`} aria-hidden="true" />
              <h3 id={titleId} className="text-xl font-bold text-white mb-2">
                {stable
                  ? t('ui_usd_swap_success_title', 'Échange confirmé')
                  : outgoing
                    ? t('moonpay_sell_success_title', 'Vente terminée !')
                    : t('moonpay_buy_success_title', 'Transaction terminée !')}
              </h3>
              <p className="text-white/70">{amountLabel(ledgerAmount, selected.code)}</p>
              <ContinueButton stable={stable} className="mt-6" onClick={onClose}>
                {t('close', 'Fermer')}
              </ContinueButton>
            </div>
          )}
          {error && (
            <p role="alert" className="rounded-[20px] bg-red-500/10 p-3 text-sm text-red-400">
              {error}
            </p>
          )}
          {step !== 'form' && step !== 'success' && (
            <button
              type="button"
              disabled={busy}
              className="w-full py-2 text-white/60 hover:text-white"
              onClick={() => goTo(step === 'transfer' ? 'address' : 'form')}
            >
              {t('ui_back', 'Retour')}
            </button>
          )}
        </div>
      </div>
      <DemoHomeIndicator />

      {overlay === 'details' && (
        <DetailsSheet
          onClose={closeOverlay}
          title={detailsTitle}
          accent={accent}
          stable={stable}
        >
          <div className="flex items-start gap-3 mb-5">
            <span
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-white/80"
              aria-hidden="true"
            >
              {stable ? (
                <ShieldCheckIcon className="h-10 w-10" strokeWidth={1.25} />
              ) : outgoing ? (
                <BanknotesIcon className="h-10 w-10" strokeWidth={0.5} />
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-10 h-10"
                >
                  <path strokeWidth="0.5" d="M2 7a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7z" />
                  <path strokeWidth="0.7" d="M2 10h20" />
                </svg>
              )}
            </span>
            <div>
              <h4 className={`text-white text-lg leading-tight ${stable ? 'font-semibold' : 'font-light'}`}>
                {detailsTitle}
              </h4>
              <p className={`mt-1 text-[13px] leading-snug ${styles.text55}`}>{detailsSubtitle}</p>
            </div>
          </div>
          <div className="mb-5 rounded-[26px] bg-black/40 backdrop-blur-sm ring-1 ring-white/10 ring-inset p-4 shadow-[0_14px_28px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.05)]">
            {stable ? (
              <dl>
                <div className="flex items-center justify-between gap-3">
                  <dt className={`text-[12px] ${styles.text55}`}>{t('ui_op_details_summary_send', 'Vous envoyez')}</dt>
                  <dd className="text-white/90 font-semibold text-[15px]">
                    {formatted(quantity)} {outgoing ? selected.code : stablecoin.code}
                  </dd>
                </div>
                <div className="mt-2.5 flex items-center justify-between gap-3">
                  <dt className={`text-[12px] ${styles.text55}`}>
                    {t('ui_op_details_summary_receive', 'Vous recevez')}
                  </dt>
                  <dd className="text-white/90 font-semibold text-[15px]">
                    {formatted(receiveAmount)} {outgoing ? stablecoin.code : selected.code}
                  </dd>
                </div>
              </dl>
            ) : (
              <div className="space-y-1.5">
                <p className="text-[13px] text-white/80">
                  {outgoing
                    ? t(
                        'ui_op_details_sell_bank_transfer_notice',
                        'Vous transférez {{amount}} vers votre compte bancaire *',
                        { amount: amountLabel(ledgerAmount, selected.code) },
                      )
                    : t('ui_op_details_buy_credit_notice', 'Votre compte sera crédité de {{amount}}.', {
                        amount: amountLabel(ledgerAmount, selected.code),
                      })}
                </p>
                {outgoing && (
                  <p className={`text-[11px] leading-snug ${styles.text45}`}>
                    {t(
                      'ui_op_details_sell_bank_transfer_variation_note',
                      'Le montant reçu peut varier selon le mode de transfert utilisé via MoonPay.',
                    )}
                  </p>
                )}
              </div>
            )}
            <div className="mt-2.5 flex items-center justify-between gap-3">
              <span className={`text-[12px] ${styles.text55}`}>
                {t('ui_op_details_summary_processing', 'Traitement')}
              </span>
              <span className="rounded-full bg-white/5 ring-1 ring-white/10 px-2.5 py-1 text-white/80 font-light text-[13px]">
                {partner}
              </span>
            </div>
            <p className="mt-3 inline-flex rounded-[26px] bg-white/5 ring-1 ring-white/10 px-3 py-1 text-[11px] text-white/70">
              {t('ui_op_details_summary_auto_conversion', 'Conversion automatique')}
            </p>
          </div>
          <OperationTimeline t={t} stable={stable} outgoing={outgoing} partner={partner} />
        </DetailsSheet>
      )}
      {(overlay === 'stable' || overlay === 'currency') && (
        <ChoiceOverlay
          key={overlay}
          surface={childDismiss}
          t={t}
          name={
            overlay === 'stable'
              ? t('ui_choose_stablecoin_title', 'Choisir un stablecoin USD')
              : outgoing
                ? t('ui_choose_wallet_currency', 'Choisir une devise')
                : t('ui_choose_wallet_currency_receive', 'Choisir une devise de réception')
          }
          subtitle={overlay === 'stable' ? t('ui_choose_stablecoin_subtitle', 'Ticker / réseau (USDT, USDC…)') : null}
          options={overlay === 'stable' ? stablecoins : currencyOptions}
          selected={overlay === 'stable' ? stablecoin?.id : selected?.id}
          onChoose={choose}
          footer={
            <>
              {outgoing
                ? t('ui_wallet_debit_target', 'Compte à débiter')
                : t('ui_wallet_credit_target', 'Compte à créditer')}{' '}
              {account}
            </>
          }
        />
      )}
    </div>
  );
}
