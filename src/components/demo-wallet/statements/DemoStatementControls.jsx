import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'next-i18next';
import { useDemoDismissLayer } from '../components/DemoDismissControls';
import DemoHomeIndicator from '../components/DemoHomeIndicator';

const filterColors = {
  all: ['rgba(255,255,255,0.10)', 'rgba(255,255,255,0.85)'],
  credit: ['rgba(34,197,94,0.13)', '#86efac'],
  debit: ['rgba(239,68,68,0.13)', '#fca5a5'],
  conversion: ['rgba(59,130,246,0.13)', '#93c5fd'],
};

export const cleanStatementFilterLabel = label => label.replace(/\s*[(（]\s*(?:\p{Nd}+\s*[)）])?\s*$/u, '').trim();

export function getStatementCategoryLabels(t, locale) {
  const isFrench = locale?.split('-')[0] === 'fr';
  return {
    credit: isFrench ? 'Entrées' : t('ui_credits_b8166276a0', 'Entrées'),
    debit: isFrench ? 'Sorties' : t('ui_debits_38c870b18f', 'Sorties'),
  };
}

export function DemoStatementFilters({ value, onChange }) {
  const { t, i18n } = useTranslation('common');
  const categoryLabels = getStatementCategoryLabels(t, i18n.language);
  const tabs = [
    ['all', t('ui_all_0c90d41d71', 'Tout')],
    ['credit', categoryLabels.credit],
    ['debit', categoryLabels.debit],
    ['conversion', t('ui_conversions_b604b5ef8b', 'Conversions')],
  ];
  return (
    <div className="relative flex w-full min-w-0 items-stretch rounded-[14px] p-[3px]">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-[3px] w-1/4 rounded-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_1px_3px_rgba(0,0,0,0.3)] transition-[inset-inline-start,background-color] duration-[270ms] motion-reduce:transition-none"
        style={{
          insetInlineStart: `${tabs.findIndex(([key]) => key === value) * 25}%`,
          backgroundColor: filterColors[value][0],
          transitionTimingFunction: 'cubic-bezier(0.34, 1.18, 0.64, 1), ease',
        }}
      />
      {tabs.map(([key, label]) => (
        <button
          key={key}
          type="button"
          aria-pressed={value === key}
          onClick={() => {
            if (key !== value) onChange(key);
          }}
          className="relative z-[1] min-w-0 flex-1 truncate py-[10px] text-center text-sm font-light select-none transition-colors duration-[270ms] ease-[ease] motion-reduce:transition-none"
          style={{ color: value === key ? filterColors[key][1] : 'rgba(255,255,255,0.45)' }}
          title={cleanStatementFilterLabel(label)}
        >
          {cleanStatementFilterLabel(label)}
        </button>
      ))}
    </div>
  );
}

export function DemoStatementGrip(props) {
  return (
    <div {...props} className="relative -mt-1 flex touch-none select-none justify-center pb-2 pt-1" aria-hidden="true">
      <span className="block h-1.5 w-12 rounded-full bg-white/20" />
    </div>
  );
}

export function DemoStatementAccount({ address, name, currency = false }) {
  const { t } = useTranslation('common');
  const root = useRef(null);
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);

  function close() {
    setOpen(false);
    setExpanded(false);
    setCopied(false);
  }

  useDemoDismissLayer(open, close, root, 10202);
  useEffect(() => {
    if (!open) return;
    const outside = event => {
      if (!root.current?.contains(event.target)) close();
    };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <div ref={root} className={`relative z-[65] min-w-0 ${currency ? 'max-w-[200px]' : 'max-w-[220px]'}`}>
      <button
        type="button"
        aria-expanded={open}
        title={t('ui_current_account_plain', 'Compte actuel')}
        onClick={() => (open ? close() : address && setOpen(true))}
        className={`inline-flex min-w-0 max-w-full items-center rounded-[10px] bg-transparent py-1.5 transition-all ${currency ? 'gap-1 px-1' : 'gap-2 px-3'}`}
      >
        <span
          className="wallet-dot-active h-2.5 w-2.5 shrink-0 rounded-full bg-xcannes-green ring-4 ring-xcannes-green/20"
          aria-hidden="true"
        />
        <span
          className={`min-w-0 truncate text-sm ${currency ? 'font-semibold text-white/95' : 'font-light text-white/70'}`}
        >
          {name || t('nav_wallet', 'Wallet')}
        </span>
        <svg
          className="h-3.5 w-3.5 shrink-0 text-white/35"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" />
          <circle cx="12" cy="12" r="2.6" />
          {open ? <path d="M4 20L20 4" /> : null}
        </svg>
      </button>
      {open ? (
        <div className="absolute start-0 top-full z-[200] mt-1 w-full min-w-[180px] rounded-[10px] bg-elevated px-4 py-3 shadow-[0_8px_18px_rgba(0,0,0,0.45)] ring-1 ring-inset ring-white/20">
          <p className="mb-2 text-[13px] text-white/60">{t('ui_account_address', 'Adresse du compte')}</p>
          <div className="flex min-w-0 items-center gap-1.5">
            <button
              type="button"
              dir="ltr"
              aria-expanded={expanded}
              aria-label={t('ui_toggle_wallet_address_truncation', 'Afficher l’adresse complète')}
              onClick={() => setExpanded(value => !value)}
              className={`min-w-0 flex-1 text-left font-mono text-xs font-light text-white/55 ${expanded ? 'break-all whitespace-normal' : 'truncate'}`}
            >
              {expanded ? address : `${address.slice(0, 8)}…${address.slice(-6)}`}
            </button>
            <DemoStatementCopy
              label={t('ui_copy_address', 'Copier l’adresse')}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(address);
                  setCopied(true);
                  clearTimeout(timer.current);
                  timer.current = setTimeout(() => setCopied(false), 3000);
                } catch {
                  setCopied(false);
                }
              }}
            />
          </div>
          <p role="status" className="mt-1.5 min-h-4 text-[11px] text-xcannes-green/85">
            {copied ? t('ui_copied_address', 'Adresse copiée') : null}
          </p>
        </div>
      ) : null}
    </div>
  );
}

export function DemoStatementCopy({ label, onClick, tile = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={
        tile
          ? 'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[14px] border border-white/[0.06] bg-white/[0.04] text-white/70 transition-colors hover:bg-white/[0.06] hover:text-white'
          : 'shrink-0 p-0.5 text-white/40 transition-colors hover:text-white/70'
      }
    >
      <svg
        className="h-3.5 w-3.5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
      </svg>
    </button>
  );
}

// The statements' shared export key includes a PDF-specific label.
// Keep the short download label local to the demo, including regional locales.
const downloadLabels = {
  ar: 'تنزيل',
  bn: 'ডাউনলোড করুন',
  da: 'Download',
  de: 'Herunterladen',
  el: 'Λήψη',
  en: 'Download',
  es: 'Descargar',
  fi: 'Lataa',
  fr: 'Télécharger',
  hi: 'डाउनलोड करें',
  is: 'Sækja',
  it: 'Scarica',
  ja: 'ダウンロード',
  ko: '다운로드',
  lb: 'Eroflueden',
  nl: 'Downloaden',
  no: 'Last ned',
  pl: 'Pobierz',
  pt: 'Baixar',
  rm: 'Telechargiar',
  ru: 'Скачать',
  sv: 'Ladda ner',
  sw: 'Pakua',
  th: 'ดาวน์โหลด',
  tr: 'İndir',
  ur: 'ڈاؤن لوڈ کریں',
  vi: 'Tải xuống',
  wuu: '下载',
  zh: '下载',
};

export function DemoStatementExportButton({ onClick, currency = false }) {
  const { t, i18n } = useTranslation('common');
  const language = i18n.language?.split('-')[0].toLowerCase();
  const label = t('ui_download', { defaultValue: downloadLabels[language] ?? downloadLabels.en });
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={currency ? label : undefined}
      className={`inline-flex shrink-0 items-center justify-end rounded-[10px] py-1.5 text-sm transition-colors hover:bg-white/[0.04] ${currency ? 'gap-1.5 px-1 font-medium text-white/70 hover:text-white' : 'gap-1.5 px-3 font-light text-white/50 hover:text-white/80'}`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={currency ? 'h-4 w-4' : 'h-3.5 w-3.5'}
        aria-hidden="true"
      >
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="17 8 12 3 7 8" />
        <line x1="12" y1="3" x2="12" y2="15" />
      </svg>
      <span>{label}</span>
    </button>
  );
}

export { DemoHomeIndicator as DemoStatementBottomBar };

export function DemoStatementFooter() {
  return (
    <footer
      aria-hidden="true"
      className="pointer-events-none shrink-0 border-t border-white/5 bg-[#101415] pb-[var(--demo-wallet-bottom-inset,env(safe-area-inset-bottom,0px))]"
    >
      <div className="flex h-3 items-center justify-center md:h-[25px]">
        <DemoHomeIndicator className="shrink-0" hideOnMobile />
      </div>
    </footer>
  );
}

export function DemoStatementRow({ type, direction = type, title, amount, rowRef, onClick }) {
  const icon = type === 'conversion' ? '⇄' : type === 'credit' ? '↓' : '↑';
  const iconColor = type === 'conversion' ? 'text-blue-300' : type === 'credit' ? 'text-green-300' : 'text-red-300';
  const amountColor = direction === 'debit' ? 'text-red-400' : 'text-xcannes-green';
  return (
    <button
      type="button"
      ref={rowRef}
      onClick={onClick}
      className="flex w-full items-center gap-1.5 rounded-[16px] bg-transparent px-3 py-2 text-start text-white/90 ring-1 ring-inset ring-white/[0.06] transition-colors duration-150 hover:text-white"
    >
      <span
        className={`flex h-7 w-7 shrink-0 items-center justify-center text-[15px] leading-none ${iconColor}`}
        aria-hidden="true"
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 break-words text-sm font-light">{title}</span>
      </span>
      <span className="flex max-w-[48%] shrink-0 items-center gap-2">
        {amount ? <span className={`truncate font-mono font-light ${amountColor}`}>{amount}</span> : null}
        <span className="shrink-0 text-[16px] leading-none text-white/35 rtl:rotate-180" aria-hidden="true">
          ›
        </span>
      </span>
    </button>
  );
}
