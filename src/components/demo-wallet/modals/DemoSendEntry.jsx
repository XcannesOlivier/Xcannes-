import { useEffect, useRef } from 'react';
import DemoAccountPill from '../components/DemoAccountPill';
import DemoHomeIndicator from '../components/DemoHomeIndicator';
import { DemoSwipeFade, useDemoDismissSurface } from '../components/DemoDismissControls';
import useDemoVisibleFrame from '../hooks/useDemoVisibleFrame';
import frameStyles from '../DemoWalletFrame.module.css';
import styles from './DemoSendRecipient.module.css';

const accents = {
  green: {
    icon: 'text-xcannes-green',
    ring: 'ring-xcannes-green/30',
    glow: 'bg-[radial-gradient(260px_circle_at_70%_25%,rgba(0,255,150,0.16),transparent_70%)]',
    start: '44,185,103',
    end: '14,103,58',
  },
  amber: {
    icon: 'text-[#f5a623]',
    ring: 'ring-[#f5a623]/30',
    glow: 'bg-[radial-gradient(260px_circle_at_30%_25%,rgba(245,166,35,0.16),transparent_70%)]',
    start: '245,166,35',
    end: '217,140,15',
  },
};

const paths = {
  contact: 'M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0',
  scan: 'M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z',
  manual:
    'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z',
  import: 'M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1M12 4v12m0 0l-3-3m3 3l3-3',
};

export const entryMethodSurface = 'xcannes-fade-border-y rounded-[20px] shadow-[inset_0_-14px_18px_rgba(0,0,0,0.55)]';
export const entryTitleStyle = `truncate text-[15px] font-light text-white ${styles.entryLabel}`;

export function EntryIcon({ kind, empty = false, accent = 'green' }) {
  const icon = (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      aria-hidden
      className={empty ? 'mx-auto mb-2 size-8 text-white/20' : `size-[26px] ${accents[accent].icon}`}
    >
      <path d={paths[kind]} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
  if (empty) return icon;

  return (
    <span className={`w-14 flex items-center justify-center shrink-0 ${styles.entryIcon}`}>
      <span className="xcannes-fade-ring-y size-[52px] rounded-full bg-black/20 bg-[linear-gradient(180deg,rgba(255,255,255,0.06)_0%,rgba(255,255,255,0.02)_50%,rgba(255,255,255,0)_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] flex items-center justify-center">
        {icon}
      </span>
    </span>
  );
}

export function EntryMethod({ kind, title, description, preview, onClick, expanded, disabled, accent = 'green' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-expanded={expanded}
      className={`w-full grid grid-cols-[56px_1fr_24px] items-center gap-2 pl-2 pr-3 py-4 hover:bg-white/[0.02] transition-colors duration-150 text-left ${styles.entryMethod} ${kind !== 'manual' ? (accent === 'amber' ? entryMethodSurface : 'rounded-[20px]') : ''}`}
    >
      <EntryIcon kind={kind} accent={accent} />
      <span className="min-w-0">
        <span className={`block ${entryTitleStyle}`}>{title}</span>
        {preview ? (
          <span className="flex items-center mt-1.5 bg-black/80 ring-1 ring-white/10 ring-inset rounded-xl px-3 py-2">
            <span className="text-[13px] truncate text-white/85">{preview}</span>
          </span>
        ) : (
          <span className="block mt-0.5 text-[12px] font-light text-white/50">{description}</span>
        )}
      </span>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden
        className={`size-5 ${accents[accent].icon} shrink-0 ${kind === 'manual' ? `transition-transform duration-200 ${expanded ? 'rotate-90' : ''}` : ''}`}
      >
        <path d="M8 18L14 12L8 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path
          d="M13.5 18L19.5 12L13.5 6"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}

export function EntrySurface({
  active,
  isClosing,
  onClose,
  titleId,
  title,
  subtitle,
  accountLabel,
  accent = 'green',
  topSpacing,
  children,
  fileReader,
}) {
  const surfaceRef = useRef(null);
  const scrollContainerRef = useRef(null);
  const dismiss = useDemoDismissSurface(active, onClose, 10100, { ref: surfaceRef, scrollContainerRef });
  useDemoVisibleFrame(surfaceRef, active);
  const amber = accent === 'amber';
  return (
    <DemoSwipeFade dismiss={dismiss} className="z-[10100]">
      <div
        className={`pointer-events-auto fixed inset-0 bg-black/70 ${styles.modalMotion} ${isClosing ? 'wallet-modal-backdrop-out' : 'wallet-modal-backdrop-in'}`}
        onClick={onClose}
      />
      <section
        {...dismiss.props}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`wallet-modal-panel wallet-cash-modal pointer-events-auto fixed inset-x-0 flex flex-col overflow-hidden bg-[#0b0f10] shadow-[8px_16px_48px_rgba(255,255,255,0.07),0_0_0_1px_rgba(255,255,255,0.06)] pb-[env(safe-area-inset-bottom)] ${styles.entryPanel} ${styles.modalMotion} ${isClosing ? 'wallet-modal-lift-out' : 'wallet-modal-lift-in'}`}
      >
        {dismiss.button}
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className={`absolute inset-0 ${accents[accent].glow}`} />
          <div className="absolute inset-0 bg-[radial-gradient(400px_circle_at_0%_100%,rgba(255,255,255,0.03),transparent_55%)]" />
        </div>
        <div
          {...dismiss.handleProps}
          className="relative z-10 flex justify-center pt-3 touch-none cursor-grab"
          aria-hidden
        >
          <span className="block w-12 h-1.5 rounded-full bg-white/20" />
        </div>
        <div
          ref={scrollContainerRef}
          {...dismiss.scrollProps}
          className={`relative z-10 flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 pb-5 ${amber ? 'pt-[70px] flex flex-col' : topSpacing} ${styles.entryContent}`}
        >
          <header className={`flex flex-col items-center text-center mb-[40px] ${styles.entryHeading}`}>
            <h3 id={titleId} className={`mt-1 text-[30px] font-light text-white tracking-tight ${styles.entryTitle}`}>
              {title}
            </h3>
            <p className={`mt-px text-[19px] font-light text-white/50 max-w-[34ch] leading-[22.5px] ${styles.entrySubtitle}`}>{subtitle}</p>
            <div className={`flex justify-center px-4 w-full ${amber ? 'mt-[40px]' : 'mt-6'} ${styles.entryAccount}`}>
              <DemoAccountPill accountLabel={accountLabel} accent={accent} mobilePulse />
            </div>
          </header>
          {children}
        </div>
        {fileReader}
        <DemoHomeIndicator hideOnMobile />
      </section>
    </DemoSwipeFade>
  );
}

export function EntryMethods({ children }) {
  return (
    <div className={`rounded-[26px] bg-[#0b0f10]/40 ring-1 ring-white/10 ring-inset shadow-[inset_0_1px_0_rgba(255,255,255,0.05),inset_0_-26px_46px_rgba(0,0,0,0.55)] p-3 flex flex-col gap-3 ${styles.entryMethods}`}>
      {children}
    </div>
  );
}

export function EntryField({ value, onChange, onValidate, placeholder, validateLabel, children }) {
  const inputRef = useRef(null);

  useEffect(() => {
    const field = inputRef.current;

    function keepFieldVisible() {
      if (document.activeElement === field) field.scrollIntoView({ block: 'nearest' });
    }

    field.focus();
    const viewport = window.visualViewport;
    viewport?.addEventListener('resize', keepFieldVisible);
    return () => viewport?.removeEventListener('resize', keepFieldVisible);
  }, []);

  const submit = event => {
    event.preventDefault();
    if (value.trim()) onValidate(value, 'manual');
  };
  return (
    <form className={`pl-2 pr-3 pb-4 -mt-2 ${styles.entryField}`} onSubmit={submit}>
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={event => onChange(event.target.value)}
          onKeyDown={event => {
            if (event.key === 'Enter') submit(event);
          }}
          onPaste={event => {
            const text = event.clipboardData.getData('text').trim();
            if (!text) return;
            event.preventDefault();
            onValidate(text, 'manual');
          }}
          aria-label={placeholder}
          placeholder={placeholder}
          className="w-full bg-black ring-1 ring-white/10 ring-inset rounded-xl pl-3 pr-10 py-2 text-[13px] text-white placeholder:text-white/55 outline-none focus:ring-white/25 transition-all duration-200"
        />
        {value.trim() && (
          <button
            type="submit"
            title={validateLabel}
            aria-label={validateLabel}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-lg text-white/30 hover:text-white/60 transition-colors"
          >
            <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </button>
        )}
      </div>
      {children}
    </form>
  );
}

export function EntryAction({ ready, busy, onClick, label, idleLabel, warning, accent = 'green' }) {
  const enabled = ready && !busy;
  const { start, end, ring } = accents[accent];
  const opacity = enabled ? 1 : 0.34;
  return (
    <button
      type="button"
      aria-busy={busy || undefined}
      disabled={!enabled}
      onClick={onClick}
      className={`w-full shrink-0 flex items-center justify-center rounded-[14px] font-light transition-all duration-200 ${accent === 'amber' ? 'min-h-[52px] px-2 py-2 text-center text-[17px]' : 'h-[52px] text-[22px]'} ${enabled ? 'text-white hover:scale-[1.01] active:scale-[0.98]' : `text-white/90 cursor-not-allowed ring-[0.5px] ${ring} ring-inset`}`}
      style={{
        background: `linear-gradient(180deg, rgba(${start},${opacity}) 0%, rgba(${end},${opacity}) 100%)`,
        boxShadow: enabled
          ? '0 22px 42px rgba(0,0,0,0.78), 0 10px 22px rgba(0,0,0,0.55), 0 4px 10px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.18), inset 0 -16px 26px rgba(0,0,0,0.55), inset 0 12px 22px rgba(255,255,255,0.18)'
          : '0 12px 24px rgba(0,0,0,0.44), 0 5px 12px rgba(0,0,0,0.24), inset 0 1px 0 rgba(255,255,255,0.12), inset 0 -10px 16px rgba(0,0,0,0.24)',
      }}
    >
      {enabled ? (
        label
      ) : warning ? (
        <span
          role="status"
          className="inline-flex items-center gap-2 px-3 text-[13px] leading-snug text-white normal-case whitespace-normal"
        >
          <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-white" fill="none" aria-hidden>
            <path d="M12 3.5L21.5 20H2.5L12 3.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M12 10v4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="12" cy="17.25" r="0.9" fill="currentColor" />
          </svg>
          <span>{warning}</span>
        </span>
      ) : (
        <span className="inline-flex items-center justify-center gap-1.5 text-white/85 font-light">
          <span className="text-[14px]">{idleLabel}</span>
          <span className="inline-flex items-end gap-[3px] mb-[-1px]" aria-hidden>
            {[0, 0.6, 1.2].map(delay => (
              <span key={delay} className={frameStyles.requestDot} style={{ animationDelay: `${delay}s` }}>
                ·
              </span>
            ))}
          </span>
        </span>
      )}
    </button>
  );
}
