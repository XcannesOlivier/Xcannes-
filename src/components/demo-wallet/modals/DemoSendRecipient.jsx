import { useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'next-i18next';
import { QRCodeCanvas } from 'qrcode.react';
import { useModalTransition } from '@/hooks/useModalTransition';
import { DEMO_COUNTERPARTIES } from '../DemoWalletModel';
import { useDemoDismissLayer } from '../components/DemoDismissControls';
import DemoQRScanner from '../components/DemoQRScanner';
import { decodeDemoQrImage } from '../utils/demoQrImage';
import { isSimulatedDemoAddress } from '../utils/demoWalletHelpers';
import recipientCategoryLabels from '../locales/recipientCategories.json';
import styles from './DemoSendRecipient.module.css';
import {
  EntryAction,
  EntryField,
  EntryIcon,
  EntryMethod,
  EntryMethods,
  EntrySurface,
  entryMethodSurface,
  entryTitleStyle,
} from './DemoSendEntry';

const SCAN_EXAMPLE = 'rDEMO_SCAN_RECIPIENT';
export function getDemoRecipientLabel(address, savedAddresses) {
  const saved = savedAddresses?.find(entry => entry.address === address);
  return String(saved?.label || DEMO_COUNTERPARTIES.find(entry => entry.address === address)?.label || '').trim();
}

function SavedRecipients({ entries, selected, onSelect, open, onToggle, onClose, t, locale = 'en' }) {
  const listId = useId();
  const pickerRef = useRef(null);
  const triggerRef = useRef(null);
  const dropdownRef = useRef(null);
  const recipientsRef = useRef(null);
  const [category, setCategory] = useState('external');
  const [placement, setPlacement] = useState(null);
  const [showAddresses, setShowAddresses] = useState(false);
  const [expandedAddresses, setExpandedAddresses] = useState({});
  const visibilityLabel = t('ui_toggle_saved_addresses_visibility', 'Afficher les adresses');
  // Keep the current locale when the server's common bundle predates these keys.
  const baseLocale = locale.split('-')[0];
  const labels = recipientCategoryLabels[locale] ?? recipientCategoryLabels[baseLocale] ?? recipientCategoryLabels.en;
  const lngs = locale === baseLocale ? [locale] : [locale, baseLocale];
  const groups = [
    { key: 'own', title: t('demo_recipient_own_accounts', { lngs, defaultValue: labels.own }) },
    { key: 'external', title: t('demo_recipient_external_accounts', { lngs, defaultValue: labels.external }) },
  ];
  const recipients = entries.filter(entry => entry.internal === (category === 'own'));

  useDemoDismissLayer(open, () => {
    onClose();
    triggerRef.current?.focus({ preventScroll: true });
  }, pickerRef, 10101);
  useEffect(() => {
    if (!open) {
      setCategory('external');
      setShowAddresses(false);
      setExpandedAddresses({});
      if (recipientsRef.current) recipientsRef.current.scrollTop = 0;
      return;
    }
    const closeOutside = event => {
      if (!pickerRef.current?.contains(event.target)) onClose();
    };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const picker = pickerRef.current;
    const dropdown = dropdownRef.current;
    const viewport = picker.closest('.overflow-y-auto');
    if (!viewport) return;

    function fitDropdown() {
      const anchor = picker.getBoundingClientRect();
      const bounds = viewport.getBoundingClientRect();
      const above = anchor.top - bounds.top - 6;
      const below = bounds.bottom - anchor.bottom - 6;
      const preferredHeight = dropdown.offsetHeight - recipientsRef.current.offsetHeight + 208;
      const opensAbove = below < preferredHeight && above > below;
      const maxHeight = Math.max(0, Math.floor(opensAbove ? above : below));
      setPlacement(previous => (
        previous?.opensAbove === opensAbove && previous.maxHeight === maxHeight
          ? previous : { opensAbove, maxHeight }
      ));
    }

    function preventBackgroundWheel(event) {
      if (!recipientsRef.current.contains(event.target)) event.preventDefault();
    }

    fitDropdown();
    const resize = new ResizeObserver(fitDropdown);
    resize.observe(viewport);
    resize.observe(picker);
    viewport.addEventListener('scroll', fitDropdown, { passive: true });
    dropdown.addEventListener('wheel', preventBackgroundWheel, { passive: false });
    return () => {
      resize.disconnect();
      viewport.removeEventListener('scroll', fitDropdown);
      dropdown.removeEventListener('wheel', preventBackgroundWheel);
    };
  }, [open]);

  function changeCategory(key) {
    if (key === category) return;
    recipientsRef.current.scrollTop = 0;
    setCategory(key);
  }

  return (
    <div className="relative" ref={pickerRef}>
      <button
        ref={triggerRef}
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={listId}
        className={`w-full grid grid-cols-[56px_1fr] gap-3 pl-2 pr-3 py-4 text-left ${styles.savedRecipientTrigger}`}
      >
        <EntryIcon kind="contact" />
        <span className="min-w-0">
          <span className={`block ${entryTitleStyle}`}>{t('ui_saved_recipient_title', 'Destinataire enregistré')}</span>
          <span className="relative xcannes-irregular-green-border mt-2 flex items-center justify-between rounded-xl pl-3 pr-2.5 py-2 bg-black/60 shadow-[inset_0_-30px_30px_-20px_rgba(0,0,0,0.92)]">
            <span className={`text-[11px] truncate ${selected ? 'text-white/85' : 'text-white/55'}`}>
              {selected?.label || t('ui_saved_recipient_hint', 'Sélectionnez un destinataire')}
            </span>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden
              className={`ml-2 size-4 shrink-0 text-xcannes-green transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
            >
              <path
                d="M6 9l6 6 6-6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </span>
      </button>

      <div
        id={listId}
        ref={dropdownRef}
        aria-hidden={!open || undefined}
        inert={!open ? '' : undefined}
        onPointerDown={event => event.stopPropagation()}
        style={{ maxHeight: placement?.maxHeight }}
        className={`absolute inset-x-0 z-[100] flex flex-col xcannes-irregular-green-border rounded-xl bg-black shadow-[inset_0_-30px_30px_-20px_rgba(0,0,0,0.92)] transition-[opacity,transform] duration-200 ${placement?.opensAbove ? 'bottom-full mb-1.5 origin-bottom' : 'top-full mt-1.5 origin-top'} ${open ? 'opacity-100 scale-y-100' : 'opacity-0 scale-y-95 pointer-events-none'}`}
      >
        <div className="flex shrink-0 touch-none items-center justify-between gap-2 border-b border-white/[0.04] px-4 py-2.5">
          <p id={`${listId}-title`} className="text-[13px] text-white/40 font-normal">
            {t('ui_saved_addresses_label', 'Adresses enregistrées')}
          </p>
          <button
            type="button"
            aria-label={visibilityLabel}
            aria-pressed={showAddresses}
            title={visibilityLabel}
            className="shrink-0 rounded-md bg-white/[0.06] p-1 text-white/35 hover:bg-white/[0.10] hover:text-white/55 transition-colors"
            onClick={() => {
              setShowAddresses(value => !value);
              setExpandedAddresses({});
            }}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-4"
              aria-hidden
            >
              <path d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" />
              <circle cx="12" cy="12" r="2.6" />
              {showAddresses && <path d="M4 20L20 4" />}
            </svg>
          </button>
        </div>
        <div role="group" aria-labelledby={`${listId}-title`} className="grid shrink-0 touch-none grid-cols-2 gap-1 px-3 pb-2 pt-1">
          {groups.map(({ key, title }) => (
            <button
              key={key}
              type="button"
              aria-pressed={key === category}
              aria-controls={`${listId}-recipients`}
              onClick={() => changeCategory(key)}
              className={`min-w-0 px-1 leading-[14px] [overflow-wrap:anywhere] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-1 focus-visible:outline-[#6ee7b7] ${styles.recipientSegment}`}
            >
              {title}
            </button>
          ))}
        </div>
        <div id={`${listId}-recipients`} ref={recipientsRef} className="h-52 min-h-0 touch-pan-y overflow-y-auto overscroll-contain">
          {recipients.map(({ address, label }, index) => {
            const isSelected = selected?.address === address;
            const expanded = expandedAddresses[address];
            const shortAddress = address.length > 18 ? `${address.slice(0, 8)}…${address.slice(-4)}` : address;
            return (
              <div
                key={address}
                className={`relative px-4 py-3 flex items-center gap-3 transition-colors ${isSelected ? 'bg-xcannes-green/10' : 'hover:bg-white/5'} ${index < recipients.length - 1 ? 'border-b border-white/[0.04]' : ''}`}
              >
                <div className="flex-1 min-w-0">
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onSelect(address, label)}
                    className={`block max-w-full text-left truncate before:absolute before:inset-0 text-[16px] font-semibold ${isSelected ? 'text-xcannes-green' : 'text-white/90'}`}
                  >
                    {label}
                  </button>
                  {showAddresses ? (
                    <div className="mt-0.5 relative z-10 flex items-start gap-2">
                      <button
                        type="button"
                        title={address}
                        aria-label={t('ui_toggle_wallet_address_truncation', "Afficher l'adresse complète")}
                        className={`min-w-0 flex-1 text-left text-[13px] font-mono font-light ${expanded ? 'text-white/55 break-all' : 'text-white/40 truncate'}`}
                        onClick={() =>
                          setExpandedAddresses(previous => ({ ...previous, [address]: !previous[address] }))
                        }
                      >
                        {expanded ? address : shortAddress}
                      </button>
                      <button
                        type="button"
                        aria-label={t('ui_copy_address', "Copier l'adresse")}
                        className="shrink-0 rounded-md p-1 text-white/45 hover:text-white/80 transition-colors"
                        onClick={() => navigator.clipboard?.writeText?.(address).catch(() => {})}
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.7"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="size-4"
                          aria-hidden
                        >
                          <path d="M9 9h10v12H9z" />
                          <path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" />
                        </svg>
                      </button>
                    </div>
                  ) : (
                    <p className="mt-0.5 text-[13px] font-mono font-light text-white/30">••••••••</p>
                  )}
                </div>
                {isSelected && (
                  <svg
                    className="size-4 shrink-0 text-xcannes-green"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                    aria-hidden
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z"
                      clipRule="evenodd"
                    />
                  </svg>
                )}
              </div>
            );
          })}
          {recipients.length === 0 && (
            <div className="px-4 py-6 text-center">
              <EntryIcon kind="contact" empty />
              <p className="text-[13px] text-white/40">{t('ui_no_saved_addresses', 'Aucune adresse enregistrée')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function DemoSendRecipient({
  open,
  onClose,
  onContinue,
  accountLabel,
  walletAddress,
  savedAddresses = [],
  initialAddress = '',
}) {
  const { t, i18n } = useTranslation('common');
  const titleId = useId();
  const readerId = `demo-recipient-qr-${useId().replace(/:/g, '')}`;
  const fileInputRef = useRef(null);
  const manualInputRef = useRef(null);
  const importRevision = useRef(0);
  const importInProgress = useRef(false);
  const [draft, setDraft] = useState('');
  const [selection, setSelection] = useState(null);
  const [error, setError] = useState(null);
  const [manualOpen, setManualOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [importing, setImporting] = useState(false);
  const { shouldRender, isClosing } = useModalTransition(open, { duration: 500, durationMobile: 500 });

  useEffect(() => {
    if (!manualOpen) return;
    const field = manualInputRef.current;
    if (!field) return;

    function keepFieldVisible() {
      if (document.activeElement === field) field.scrollIntoView({ block: 'nearest' });
    }

    field.focus();
    const viewport = window.visualViewport;
    viewport?.addEventListener('resize', keepFieldVisible);
    return () => viewport?.removeEventListener('resize', keepFieldVisible);
  }, [manualOpen]);

  useEffect(() => {
    if (open) {
      if (initialAddress !== walletAddress && isSimulatedDemoAddress(initialAddress)) {
        const label = getDemoRecipientLabel(initialAddress, savedAddresses);
        setDraft(initialAddress);
        setSelection({ address: initialAddress, label, method: label ? 'saved' : 'manual' });
      }
      return;
    }
    importRevision.current += 1;
    setScannerOpen(false);
    setPickerOpen(false);
  }, [open, initialAddress, savedAddresses, walletAddress]);

  useEffect(() => {
    if (shouldRender) return;
    setDraft('');
    setSelection(null);
    setError(null);
    setManualOpen(false);
  }, [shouldRender]);

  if (!shouldRender) return null;

  const entries = [
    ...new Map(
      savedAddresses
        .filter(entry => entry?.address !== walletAddress && isSimulatedDemoAddress(entry?.address))
        .map(entry => [entry.address, {
          address: entry.address,
          label: entry.label || entry.address,
          internal: entry.internal === true,
        }]),
    ).values(),
  ];

  function chooseRecipient(value, method, label = '') {
    importRevision.current += 1;
    setPickerOpen(false);
    setScannerOpen(false);
    const address = String(value || '').trim();
    setDraft(address);
    const problem = address === walletAddress ? 'self' : !isSimulatedDemoAddress(address) ? 'invalid' : null;
    setError(problem && { type: problem, method });
    setSelection(problem ? null : { address, label, method });
  }

  async function importImage(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || importInProgress.current) return;
    importInProgress.current = true;
    const revision = ++importRevision.current;
    setImporting(true);
    setError(null);
    setSelection(null);
    try {
      const decoded = await decodeDemoQrImage(file, readerId);
      if (revision === importRevision.current) chooseRecipient(decoded, 'import');
    } catch {
      if (revision === importRevision.current) setError({ type: 'decode', method: 'import' });
    } finally {
      importInProgress.current = false;
      setImporting(false);
    }
  }

  const errorText =
    error?.type === 'self'
      ? t('ui_cannot_send_to_self', 'Vous ne pouvez pas envoyer à votre propre compte.')
      : error?.type === 'decode'
        ? t('ui_qr_decode_failed_3b5d7f9a2c', 'Impossible de décoder cette image. Essayez une capture plus nette.')
        : t('demo_error_destination_required', 'Veuillez saisir une adresse de démonstration valide.');
  const errorNotice = error && (
    <div
      role="alert"
      className="mt-2 rounded-lg ring-1 ring-orange-400/30 ring-inset bg-orange-400/10 px-3 py-2.5 text-xs text-orange-200/90"
    >
      <p className="font-semibold">{t('ui_invalid_recipient_title', 'Destinataire invalide')}</p>
      <p className="mt-0.5 text-orange-200/70">{errorText}</p>
    </div>
  );
  const shortAddress =
    selection?.address.length > 24
      ? `${selection.address.slice(0, 12)}…${selection.address.slice(-8)}`
      : selection?.address;

  return (
    <>
      <EntrySurface
        active={open && !scannerOpen}
        recipientLayout
        isClosing={isClosing}
        onClose={onClose}
        titleId={titleId}
        title={t('ui_send_choose_recipient_title', 'Envoyer à un destinataire')}
        subtitle={t(
          'ui_send_choose_recipient_hint_mobile',
          'Choisissez une adresse enregistrée ou scannez un QR code.',
        )}
        accountLabel={accountLabel}
        topSpacing={selection ? 'pt-[3px]' : 'pt-[10px]'}
        fileReader={
          <>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={importImage} />
            <div id={readerId} className="hidden" aria-hidden />
          </>
        }
      >
        <EntryMethods className={styles.recipientMethods}>
          <SavedRecipients
            entries={entries}
            selected={selection?.method === 'saved' ? selection : null}
            t={t}
            locale={i18n.language}
            open={pickerOpen}
            onToggle={() => setPickerOpen(value => !value)}
            onClose={() => setPickerOpen(false)}
            onSelect={(address, label) => chooseRecipient(address, 'saved', label)}
          />
          <div className={entryMethodSurface}>
            <EntryMethod
              kind="scan"
              title={t('ui_scan_card_title', 'Scanner un QR code')}
              description={t('ui_scan_card_hint', 'Utilisez la caméra pour scanner une adresse')}
              preview={selection?.method === 'scan' ? selection.address : null}
              onClick={() => setScannerOpen(true)}
            />
          </div>
          <div className={entryMethodSurface}>
            <EntryMethod
              kind="manual"
              title={t('ui_manual_entry_title', 'Entrer une adresse manuellement')}
              description={t('ui_manual_entry_hint', 'Coller ou saisir une adresse de compte')}
              expanded={manualOpen}
              onClick={() => {
                importRevision.current += 1;
                setPickerOpen(false);
                setError(null);
                setManualOpen(value => !value);
              }}
            />
            {manualOpen && (
              <EntryField
                inputRef={manualInputRef}
                value={draft}
                onChange={value => {
                  setDraft(value);
                  setError(null);
                  if (value.trim() !== selection?.address) setSelection(null);
                }}
                onValidate={chooseRecipient}
                placeholder={t('ui_paste_address_placeholder', 'Entrez manuellement une adresse')}
                validateLabel={t('ui_go_label', 'Valider')}
              >
                {error?.method === 'manual' && errorNotice}
              </EntryField>
            )}
          </div>
          <div className={entryMethodSurface}>
            <EntryMethod
              kind="import"
              title={t('ui_import_card_title', 'Importer un QR code')}
              description={t('ui_import_card_hint', 'Depuis une image ou un fichier')}
              preview={selection?.method === 'import' ? selection.address : null}
              disabled={importing}
              onClick={() => fileInputRef.current?.click()}
            />
          </div>
          {error && error.method !== 'manual' && errorNotice}
        </EntryMethods>

        <div className={`${selection ? 'pt-2' : 'pt-6'} ${styles.recipientFooter}`}>
          {selection && (
            <div className="mb-2 flex items-center gap-2 min-w-0">
              <span className={`shrink-0 text-[11px] tracking-wide font-light ${styles.text45}`}>
                {t('ui_recipient_label', 'Destinataire')}
              </span>
              <span className="text-white/20">·</span>
              <div className="min-w-0 flex-1 flex items-center gap-2 overflow-hidden">
                {selection.label && selection.label !== selection.address && (
                  <>
                    <span className="min-w-0 truncate text-[13px] text-white/90 font-light">{selection.label}</span>
                    <span className="shrink-0 text-white/30">·</span>
                  </>
                )}
                <span className="min-w-0 truncate font-mono text-[12px] text-white/80 font-light">{shortAddress}</span>
              </div>
            </div>
          )}
          <EntryAction
            ready={Boolean(selection)}
            busy={importing}
            onClick={() => selection && onContinue(selection.address)}
            label={t('ui_continue', 'Continuer')}
            idleLabel={t('ui_fill_recipient_address', "Renseigner l'adresse du destinataire")}
          />
        </div>
      </EntrySurface>

      <DemoQRScanner
        isOpen={open && scannerOpen}
        onClose={() => setScannerOpen(false)}
        onScan={address => chooseRecipient(address, 'scan')}
        enableCamera={false}
        showStaticImage
        staticContent={
          <button
            type="button"
            aria-label={t('ui_scan_card_title', 'Scanner un QR code')}
            onClick={() => chooseRecipient(SCAN_EXAMPLE, 'scan')}
          >
            <QRCodeCanvas value={SCAN_EXAMPLE} size={220} />
          </button>
        }
        staticContentClassName="bg-black/60"
      />
    </>
  );
}
