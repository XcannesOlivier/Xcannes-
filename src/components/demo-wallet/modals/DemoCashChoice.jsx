import { useEffect, useState } from 'react';
import { useTranslation } from 'next-i18next';
import DemoHomeIndicator from '../components/DemoHomeIndicator';
import styles from './DemoCash.module.css';

const FundsCardAddIcon = () => (
  <svg viewBox="0 0 48 48" className="w-11 h-11" fill="none" aria-hidden>
    <rect
      x="6"
      y="14"
      width="32"
      height="22"
      rx="6"
      className="fill-xcannes-green/15 stroke-xcannes-green/45"
      strokeWidth="0.9"
    />
    <rect x="10" y="18" width="18" height="4" rx="2" className="fill-xcannes-green/35" />
    <rect x="10" y="26" width="12" height="3" rx="1.5" className="fill-xcannes-green/25" />
    <path d="M36 24v8m-4-4h8" className="stroke-xcannes-green" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

const FundsCardBankIcon = () => (
  <svg viewBox="0 0 48 48" className="w-11 h-11" fill="none" aria-hidden>
    <path
      d="M10 18l14-8 14 8"
      className="stroke-white/80"
      strokeWidth="0.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M14 18h20" className="stroke-white/80" strokeWidth="0.9" strokeLinecap="round" />
    <path d="M16 18v16m6-16v16m6-16v16m6-16v16" className="stroke-white/60" strokeWidth="0.9" strokeLinecap="round" />
    <path d="M12 34h24" className="stroke-white/80" strokeWidth="0.9" strokeLinecap="round" />
    <path d="M10 38h28" className="stroke-white/75" strokeWidth="0.9" strokeLinecap="round" />
  </svg>
);

const FundsCardWalletIcon = () => (
  <svg viewBox="0 0 48 48" className="w-11 h-11" fill="none" aria-hidden>
    <path
      d="M14 18c0-2.2 1.8-4 4-4h16c2.2 0 4 1.8 4 4v16c0 2.2-1.8 4-4 4H18c-2.2 0-4-1.8-4-4V18Z"
      className="fill-[#0870f8]/8 stroke-white/35"
      strokeWidth="0.9"
    />
    <path
      d="M14 20h20c2.2 0 4 1.8 4 4v0H28c-2.2 0-4 1.8-4 4v0H14"
      className="stroke-white/55"
      strokeWidth="0.9"
      strokeLinejoin="round"
    />
    <path
      d="M25 25h11m0 0-3-3m3 3-3 3"
      className="stroke-white/80"
      strokeWidth="1.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M36 31H25m0 0 3-3m-3 3 3 3"
      className="stroke-white/60"
      strokeWidth="1.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const FundsCardSendIcon = () => (
  <svg viewBox="0 0 48 48" className="w-11 h-11" fill="none" aria-hidden>
    <path
      d="M10 22l28-12-10 28-6-10-12-6Z"
      className="fill-[#ff6a00]/8 stroke-white/45"
      strokeWidth="0.9"
      strokeLinejoin="round"
    />
    <path d="M38 10L22 28" className="stroke-white/75" strokeWidth="1.2" strokeLinecap="round" />
    <path d="M22 28l0 10" className="stroke-white/45" strokeWidth="0.9" strokeLinecap="round" />
  </svg>
);

// Sparkle dot — 4-branch star rendered as inline SVG
const SparkleEl = ({ color, size }) => {
  const s = size * 4;
  return (
    <svg
      width={s}
      height={s}
      viewBox="0 0 24 24"
      fill="none"
      className="cc-sparkle absolute"
      style={{
        transform: 'translate(-50%, -50%)',
        filter: `blur(0.4px) drop-shadow(0 0 ${size * 1.5}px ${color})`,
        pointerEvents: 'none',
      }}
      aria-hidden
    >
      {/* 4-branch star */}
      <path d="M12 2L13.2 10.8L22 12L13.2 13.2L12 22L10.8 13.2L2 12L10.8 10.8Z" fill={color} />
    </svg>
  );
};

const cardClassName =
  'w-full text-left rounded-[20px] px-4 py-4 bg-white/[0.02] hover:bg-white/[0.05] active:bg-white/[0.03] ring-1 ring-white/10 ring-inset shadow-[0_8px_26px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.06),inset_0_-22px_34px_rgba(0,0,0,0.68)] transition-all duration-[140ms] ease-[cubic-bezier(0.4,0,0.2,1)] hover:ring-white/20 hover:-translate-y-px active:translate-y-0 active:scale-[0.99]';

function renderStablecoinHint(text, incoming) {
  const pattern = incoming ? /(\([^)]*\)|xcannes|stablecoins?\s+USD)/gi : /(stablecoins?\s+USD|wallet)/gi;
  return text.split('\n').map((line, lineIndex) => (
    <span key={lineIndex}>
      {lineIndex > 0 && <br />}
      {line.split(pattern).map((part, index) => {
        if (/^xcannes$/i.test(part)) {
          return (
            <span key={index} className="uppercase text-[0.9em]">
              XCANNES
            </span>
          );
        }
        if (index % 2 || (incoming && /USDC|USDT|RLUSD/i.test(part))) {
          return (
            <span key={index} className="text-xcannes-green/90">
              {part}
            </span>
          );
        }
        return part;
      })}
    </span>
  ));
}

function ChoiceCard({ card, sparkle, onChoose }) {
  const { id, title, hint, Icon, delay } = card;
  return (
    <div className={`relative ${styles.choiceCard}`}>
      <button
        type="button"
        onClick={() => onChoose(id)}
        className={`cc-enter ${cardClassName} ${styles.choiceCardButton}`}
        style={{ animationDelay: `${delay}ms` }}
      >
        <div className={`flex items-center gap-3 ${styles.choiceCardContent}`}>
          <div
            className={`w-11 h-11 rounded-[16px] bg-transparent flex items-center justify-center shrink-0 cc-enter ${styles.choiceCardIcon}`}
            style={{ animationDelay: `${delay + 50}ms` }}
          >
            <Icon />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p
                className={`text-[20px] text-white font-light truncate cc-enter ${styles.choiceCardTitle}`}
                style={{ animationDelay: `${delay + 70}ms` }}
              >
                {title}
              </p>
              <svg
                className={`w-5 h-5 shrink-0 ${styles.text45} cc-enter ${styles.choiceCardChevron}`}
                style={{ animationDelay: `${delay + 130}ms` }}
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden
              >
                <path
                  d="M9 18L15 12L9 6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <p
              className={`mt-1 text-[15px] leading-snug ${styles.choiceCardHint} ${id === 'buy' ? `${styles.text45} flex items-center gap-1.5` : 'text-white/50'}`}
            >
              {hint}
            </p>
          </div>
        </div>
      </button>
      {sparkle && (
        <div
          key={sparkle.key}
          className="pointer-events-none absolute z-10"
          style={{ top: `${sparkle.top}%`, left: `${sparkle.left}%` }}
        >
          <SparkleEl color={sparkle.color} size={sparkle.size} />
        </div>
      )}
    </div>
  );
}

export default function DemoCashChoice({ open, walletLabel, onChoose, handleProps, scrollRef, scrollProps }) {
  const { t, i18n } = useTranslation('common');
  // The French catalog still contains the previous wording for these entries.
  const isFrench = i18n.language?.split('-')[0] === 'fr';
  const choiceText = (key, frenchText) => (isFrench ? frenchText : t(key, frenchText));
  const withdrawHint = t('ui_funds_withdraw_hint', 'Vers votre compte bancaire');
  const cards = [
    {
      id: 'buy',
      title: t('ui_funds_add_title', 'Ajouter des fonds'),
      Icon: FundsCardAddIcon,
      delay: 330,
      hint: (
        <>
          <span>{t('ui_funds_add_hint_account', 'À votre compte')}</span>
          <span
            className="h-2.5 w-2.5 rounded-full bg-xcannes-green ring-4 ring-xcannes-green/20 shrink-0 animate-[wallet-dot-pulse_3.5s_ease-in-out_infinite] will-change-[transform,opacity]"
            aria-hidden
          />
          <span className="text-white font-light">{walletLabel}</span>
        </>
      ),
    },
    {
      id: 'sell',
      title: t('ui_funds_withdraw_title_mobile', 'Transférer vers la banque'),
      Icon: FundsCardBankIcon,
      delay: 430,
      hint: withdrawHint.startsWith('Vers votre ') ? (
        <>
          <span className="text-white/60">Vers votre </span>
          {withdrawHint.slice('Vers votre '.length)}
        </>
      ) : (
        withdrawHint
      ),
    },
    {
      id: 'stableSell',
      title: choiceText('ui_funds_swap_out_title', 'Vendre vos stablecoins'),
      Icon: FundsCardWalletIcon,
      delay: 700,
      hint: renderStablecoinHint(choiceText('ui_funds_swap_out_hint', 'Créditer votre compte XCANNES'), true),
    },
    {
      id: 'stableBuy',
      title: choiceText('ui_funds_swap_in_title', 'Acheter des stablecoins'),
      Icon: FundsCardSendIcon,
      delay: 800,
      hint: renderStablecoinHint(choiceText('ui_funds_swap_in_hint', 'Envoyer à vos comptes externes'), false),
    },
  ];
  const stablecoinLiquidityNote = choiceText(
    'ui_funds_stablecoin_liquidity_note',
    'Transactions optimisées via les stablecoins en USD et le réseau XRP.',
  );
  // ── Sparkle border animation ─────────────────────────────────
  const [sparkle, setSparkle] = useState(null);

  useEffect(() => {
    if (!open) {
      setSparkle(null);
      return;
    }
    const prefersReduced =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const color = 'rgba(255,255,255,0.90)';
    let nextSparkle;
    let clearSparkle;

    const fire = () => {
      const cardIdx = Math.floor(Math.random() * 4);
      const edge = Math.floor(Math.random() * 4); // 0=top,1=right,2=bottom,3=left
      const pct = 12 + Math.random() * 76;
      const top = edge === 0 ? 0 : edge === 2 ? 100 : pct;
      const left = edge === 1 ? 100 : edge === 3 ? 0 : pct;
      const size = 3 + Math.random() * 2.5;
      setSparkle({ cardIdx, top, left, color, size, key: Date.now() });
      clearSparkle = window.setTimeout(() => setSparkle(null), 950);
      // Schedule next
      nextSparkle = window.setTimeout(fire, 2200 + Math.random() * 2800);
    };

    // Wait for entrance animation to finish, then start
    nextSparkle = window.setTimeout(fire, 1500 + Math.random() * 500);
    return () => {
      window.clearTimeout(nextSparkle);
      window.clearTimeout(clearSparkle);
      setSparkle(null);
    };
  }, [open]);

  const sectionHeader = (label, animDelay) => (
    <div
      key={`sh-${label}`}
      className="cc-enter flex items-center gap-3 px-1"
      style={{ animationDelay: `${animDelay}ms` }}
    >
      <h4 className={`text-[13px] tracking-[0.22em] ${styles.text45} ${styles.choiceGroupTitle}`}>{label}</h4>
      <div className="h-px flex-1 bg-white/10" aria-hidden />
    </div>
  );

  const card = index => (
    <ChoiceCard card={cards[index]} sparkle={sparkle?.cardIdx === index ? sparkle : null} onChoose={onChoose} />
  );

  return (
    <>
      <div className={`pointer-events-none absolute inset-0 ${styles.choiceBackground}`} aria-hidden>
        <div className="absolute inset-0 bg-[radial-gradient(900px_circle_at_12%_0%,rgba(255,255,255,0.08),transparent_55%),radial-gradient(850px_circle_at_95%_92%,rgba(0,255,150,0.06),transparent_55%)]" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/0 via-black/10 to-black/55" />
      </div>

      <div className="relative z-10 flex flex-col flex-1 min-h-0">
        <div
          className="relative z-10 flex shrink-0 justify-center pt-3 cc-enter touch-none cursor-grab"
          {...handleProps}
          aria-hidden
        >
          <span className="block w-12 h-1.5 rounded-full bg-white/20" />
        </div>

        <div ref={scrollRef} {...scrollProps} className={`flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 pb-4 ${styles.choiceContent}`}>
          <div className={styles.choiceLayout}>
            <header className={`pt-6 pb-3 flex flex-col items-center text-center ${styles.choiceHeading}`}>
              <h3
                className={`mt-1 text-[30px] font-light text-white tracking-tight cc-enter ${styles.choiceTitle}`}
                style={{ animationDelay: '80ms' }}
              >
                {t('ui_funds_manage_title', 'Gérer vos fonds')}
              </h3>
              <p
                className={`mt-2 text-[19px] font-light text-white/50 max-w-[34ch] leading-tight cc-enter ${styles.choiceSubtitle}`}
                style={{ animationDelay: '160ms' }}
              >
                {choiceText('ui_funds_manage_subtitle', 'Ajoutez, retirez ou transférez vos fonds facilement.')}
              </p>
            </header>

            <div className={`flex flex-col gap-7 pt-4 pb-2 ${styles.choiceSections}`}>
              <section className={styles.choiceGroup}>
                {sectionHeader(t('ui_funds_section_agent', 'Compte bancaire'), 240)}
                <div className={styles.choiceCards}>
                  {card(0)}
                  {card(1)}
                </div>
              </section>
              <section className={styles.choiceGroup}>
                {sectionHeader(choiceText('ui_funds_section_digital_dollars', 'Stablecoins en USD'), 620)}
                <div className={styles.choiceCards}>
                  {card(2)}
                  {card(3)}
                </div>
                <p className="cc-enter px-2 w-full mx-auto text-center text-[12px] font-light text-white/65 leading-snug" style={{ animationDelay: '980ms' }}>
                  {stablecoinLiquidityNote}
                </p>
              </section>
            </div>
          </div>
        </div>
      </div>

      <DemoHomeIndicator hideOnMobile />
    </>
  );
}
