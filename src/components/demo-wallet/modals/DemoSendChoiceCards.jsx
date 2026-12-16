import { useTranslation } from 'next-i18next';
import styles from './DemoSendChoice.module.css';

const QuickScanIcon = () => (
  <svg viewBox="0 0 48 48" className="w-9 h-9" fill="none" aria-hidden>
    {/* Arrow shaft — bottom-left to top-right */}
    <line x1="14" y1="34" x2="34" y2="14" className="stroke-xcannes-green/70" strokeWidth="2" strokeLinecap="round" />
    {/* Arrow head */}
    <path
      d="M20 14H34V28"
      className="stroke-xcannes-green/90"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </svg>
);

// Payer une demande — QR code frame with a scan corner indicator
const PayRequestIcon = () => (
  <svg viewBox="0 0 48 48" className="w-9 h-9" fill="none" aria-hidden>
    {/* QR corner brackets */}
    <path
      d="M8 17V8h9"
      className="stroke-[#f5a623]/55"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M40 17V8h-9"
      className="stroke-[#f5a623]/55"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M8 31v9h9"
      className="stroke-[#f5a623]/55"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M40 31v9h-9"
      className="stroke-[#f5a623]/55"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Text lines */}
    <line x1="15" y1="20" x2="33" y2="20" className="stroke-[#f5a623]/55" strokeWidth="1.4" strokeLinecap="round" />
    <line x1="15" y1="24" x2="33" y2="24" className="stroke-[#f5a623]/45" strokeWidth="1.4" strokeLinecap="round" />
    <line x1="15" y1="28" x2="26" y2="28" className="stroke-[#f5a623]/35" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

const Badge = ({ children, className = '' }) => (
  <span
    className={[
      'inline-flex items-center rounded-full px-2.5 py-1 text-[10px] leading-none',
      'bg-white/[0.03] text-white/70 ring-inset',
      className,
    ].join(' ')}
  >
    {children}
  </span>
);

const cardClassName =
  `relative shrink-0 overflow-hidden w-full text-left rounded-[18px] bg-white/[0.02] hover:bg-white/[0.035] active:bg-white/[0.03] transition-all duration-[140ms] ease-[cubic-bezier(0.4,0,0.2,1)] hover:-translate-y-px active:translate-y-0 active:scale-[0.99] ${styles.card}`;

// Helper: className + style for staggered entrance animation
const scStyle = delayMs => ({ animationDelay: `${delayMs}ms` });

export default function DemoSendChoiceCards({ onChoose, onShowSteps, openSteps }) {
  const { t } = useTranslation('common');
  return (
    <>
      {/* ── 1. Envoi simple ── */}
      <div
        className={`${cardClassName} xcannes-irregular-green-border xcannes-sendchoice-accent-green sc-enter`}
        style={scStyle(280)}
      >
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className={`absolute z-10 ${styles.borderFade} ${styles.green}`} />
          {/* Ambient halo — breathing glow */}
          <div className="sc-halo-green absolute -inset-8 rounded-full blur-[60px] bg-[radial-gradient(ellipse_at_30%_50%,rgba(0,255,150,1)_0%,transparent_65%)]" />
          {/* Border shimmer sweep */}
          <div className="absolute inset-0 overflow-hidden rounded-[18px] z-20">
            <div className="sc-shimmer-green absolute top-0 left-0 w-1/3 h-full bg-[linear-gradient(105deg,transparent_0%,rgba(0,255,150,0.18)_45%,rgba(255,255,255,0.10)_50%,rgba(0,255,150,0.18)_55%,transparent_100%)]" />
          </div>
          <div className="absolute inset-0 bg-[radial-gradient(190px_190px_at_-8%_18%,rgba(0,255,150,0.55)_0%,rgba(0,255,150,0.22)_22%,rgba(0,255,150,0.08)_38%,transparent_62%)]" />
          <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] via-transparent to-black/40" />
        </div>
        <button type="button" onClick={() => onChoose('quickscan')} className="relative w-full text-left">
          <div className={`grid items-start ${styles.cardBody}`}>
            <div className="relative self-center sc-enter" style={scStyle(350)}>
              <div className={`relative rounded-[16px] bg-[#0b0f10] xcannes-irregular-green-border-icon flex items-center justify-center ${styles.cardIcon}`}>
                <QuickScanIcon />
              </div>
            </div>
            <div
              className="self-stretch w-px opacity-90 bg-[linear-gradient(to_bottom,transparent_0%,rgba(0,255,150,0.22)_50%,transparent_100%)]"
              aria-hidden
            />
            <div className="min-w-0 sc-enter" style={scStyle(380)}>
              <div className="flex items-start justify-between gap-2">
                <p className={`text-[18px] text-white font-light tracking-tight ${styles.cardTitle}`}>
                  {t('ui_send_simple_title', 'Envoi simple')}
                </p>
              </div>
              <p className="mt-1 text-[14px] font-light leading-snug text-white/50">
                {t('ui_send_simple_hint_long', 'Saisissez une adresse, choisissez la devise et indiquez le montant.')}
              </p>
              <div className={`flex flex-wrap items-center sc-enter ${styles.cardBadges}`} style={scStyle(430)}>
                <Badge className="bg-transparent ring-[0.3px] ring-xcannes-green/70 font-light">
                  {t('ui_send_choice_simple_badge_steps', '4 étapes')}
                </Badge>
                <span className="w-1 h-1 rounded-full bg-xcannes-green/80" aria-hidden />
                <span className="inline-flex items-center text-[10px] text-white/65 font-light">
                  {t('ui_send_choice_simple_badge_secure', 'Rapide & sécurisé')}
                </span>
              </div>
            </div>
            <div className={`self-center flex justify-end sc-enter ${styles.cardChevron}`} style={scStyle(480)}>
              <svg className="w-7 h-7 text-xcannes-green/90 flex-shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path
                  d="M7 18L13 12L7 6"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M13 18L19 12L13 6"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onShowSteps('simple')}
          aria-expanded={openSteps === 'simple'}
          className={`relative flex items-center justify-between text-[13px] text-white/75 hover:text-white transition-colors duration-150 w-full ${styles.cardSteps}`}
        >
          <div
            className="absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-xcannes-green/45 to-transparent"
            aria-hidden
          />
          <span className="inline-flex items-center gap-2">
            <span className="text-xcannes-green/85 text-[22px] font-light leading-none" aria-hidden>
              {openSteps === 'simple' ? '−' : '+'}
            </span>
            <span className="text-[14px] font-light text-white">{t('ui_open_flow', 'Voir les étapes')}</span>
          </span>
        </button>
      </div>

      {/* ── 2. Payer une demande ── */}
      <div
        className={`${cardClassName} xcannes-irregular-amber-border xcannes-sendchoice-accent-amber sc-enter`}
        style={scStyle(440)}
      >
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className={`absolute z-10 ${styles.borderFade} ${styles.amber}`} />
          {/* Ambient halo — breathing glow */}
          <div className="sc-halo-amber absolute -inset-8 rounded-full blur-[60px] bg-[radial-gradient(ellipse_at_30%_50%,rgba(245,166,35,1)_0%,transparent_65%)]" />
          {/* Border shimmer sweep */}
          <div className="absolute inset-0 overflow-hidden rounded-[18px] z-20">
            <div className="sc-shimmer-amber absolute top-0 left-0 w-1/3 h-full bg-[linear-gradient(105deg,transparent_0%,rgba(245,166,35,0.16)_45%,rgba(255,255,255,0.09)_50%,rgba(245,166,35,0.16)_55%,transparent_100%)]" />
          </div>
          <div className="absolute inset-0 bg-[radial-gradient(190px_190px_at_-8%_18%,rgba(245,166,35,0.46)_0%,rgba(245,166,35,0.20)_22%,rgba(245,166,35,0.08)_38%,transparent_62%)]" />
          <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] via-transparent to-black/40" />
        </div>
        <button type="button" onClick={() => onChoose('payreq')} className="relative w-full text-left">
          <div className={`grid items-start ${styles.cardBody}`}>
            <div className="relative self-center sc-enter" style={scStyle(510)}>
              <div className={`relative rounded-[16px] bg-[#0b0f10] xcannes-irregular-amber-border-icon flex items-center justify-center ${styles.cardIcon}`}>
                <PayRequestIcon />
              </div>
            </div>
            <div
              className="self-stretch w-px opacity-90 bg-[linear-gradient(to_bottom,transparent_0%,rgba(245,166,35,0.22)_50%,transparent_100%)]"
              aria-hidden
            />
            <div className="min-w-0 sc-enter" style={scStyle(540)}>
              <div className="flex items-start justify-between gap-2">
                <p className={`text-[18px] text-white font-light tracking-tight ${styles.cardTitle}`}>
                  {t('ui_send_choice_pay_request_title', 'Payer une demande')}
                </p>
              </div>
              <p className="mt-1 text-[14px] font-light leading-snug text-white/50">
                {t('ui_send_pay_request_hint', 'Scannez, importez un QR code ou saisissez une demande de paiement.')}
              </p>
              <div className={`flex flex-wrap items-center sc-enter ${styles.cardBadges}`} style={scStyle(590)}>
                <Badge className="bg-transparent ring-[0.3px] ring-[#f5a623]/60 font-light">
                  {t('ui_send_choice_payreq_badge_modes', 'QR, import, saisie')}
                </Badge>
                <span className="w-1 h-1 rounded-full bg-[#f5a623]/80" aria-hidden />
                <span className="inline-flex items-center text-[10px] text-white/65 font-light">
                  {t('ui_send_choice_payreq_badge_flexible', 'Flexible & pratique')}
                </span>
              </div>
            </div>
            <div className={`self-center flex justify-end sc-enter ${styles.cardChevron}`} style={scStyle(640)}>
              <svg className="w-7 h-7 text-[#f5a623]/90 flex-shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path
                  d="M7 18L13 12L7 6"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M13 18L19 12L13 6"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onShowSteps('payreq')}
          aria-expanded={openSteps === 'payreq'}
          className={`relative flex items-center justify-between text-[13px] text-white/75 hover:text-white transition-colors duration-150 w-full ${styles.cardSteps}`}
        >
          <div
            className="absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-[#f5a623]/40 to-transparent"
            aria-hidden
          />
          <span className="inline-flex items-center gap-2">
            <span className="text-[#f5a623]/85 text-[22px] font-light leading-none" aria-hidden>
              {openSteps === 'payreq' ? '−' : '+'}
            </span>
            <span className="text-[14px] font-light text-white">{t('ui_open_flow', 'Voir les étapes')}</span>
          </span>
        </button>
      </div>
    </>
  );
}
