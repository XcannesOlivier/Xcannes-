import { useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'next-i18next';
import { QRCodeCanvas } from 'qrcode.react';
import { useModalTransition } from '@/hooks/useModalTransition';
import { DEMO_COUNTERPARTIES, DEMO_RATES_USD_PER_UNIT } from '../DemoWalletModel';
import DemoQRScanner from '../components/DemoQRScanner';
import { decodeDemoQrImage } from '../utils/demoQrImage';
import { isSimulatedDemoAddress } from '../utils/demoWalletHelpers';
import { buildDemoPayreq, DEMO_PAYREQ_SCHEMA, decodeDemoPayreqQR, encodeDemoPayreqQR } from '../utils/demoXrplMemo';
import { EntryAction, EntryField, EntryMethod, EntryMethods, EntrySurface, entryMethodSurface } from './DemoSendEntry';
import styles from './DemoSendRecipient.module.css';

const sampleRecipient = DEMO_COUNTERPARTIES[0];
const sampleRequest = encodeDemoPayreqQR(
  buildDemoPayreq({
    to: sampleRecipient.address,
    beneficiary: sampleRecipient.label,
    currency: 'USD',
    amount: 10,
  }),
);

export default function DemoSendPaymentRequest({ open, onClose, onContinue, accountLabel, walletAddress }) {
  const { t } = useTranslation('common');
  const titleId = useId();
  const readerId = `demo-payreq-qr-${useId().replace(/:/g, '')}`;
  const fileInput = useRef(null);
  const importRevision = useRef(0);
  const importing = useRef(false);
  const { shouldRender, isClosing } = useModalTransition(open, { duration: 500, durationMobile: 500 });
  const [draft, setDraft] = useState('');
  const [manualOpen, setManualOpen] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selection, setSelection] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (open) return;
    importRevision.current += 1;
    setScannerOpen(false);
  }, [open]);

  useEffect(() => {
    if (shouldRender) return;
    setDraft('');
    setManualOpen(false);
    setSelection(null);
    setError(null);
  }, [shouldRender]);

  if (!shouldRender) return null;

  function validate(text, method) {
    importRevision.current += 1;
    const value = text.trim();
    const request = decodeDemoPayreqQR(value);
    setDraft(value);
    setScannerOpen(false);
    setSelection(null);
    if (
      request?.schema !== DEMO_PAYREQ_SCHEMA ||
      typeof request.to !== 'string' ||
      !isSimulatedDemoAddress(request.to) ||
      !Object.hasOwn(DEMO_RATES_USD_PER_UNIT, String(request.ccy || '').toUpperCase()) ||
      !Number.isFinite(request.amt) ||
      request.amt <= 0
    ) {
      setError('invalid');
      return;
    }
    if (request.to === walletAddress) {
      setError('self');
      return;
    }
    setError(null);
    setSelection({ value, method, destination: request.to });
  }

  async function importImage(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || importing.current) return;

    const revision = ++importRevision.current;
    importing.current = true;
    setLoading(true);
    setError(null);
    setSelection(null);
    try {
      const decoded = await decodeDemoQrImage(file, readerId);
      if (revision === importRevision.current) validate(decoded, 'import');
    } catch {
      if (revision === importRevision.current) setError('unreadable');
    } finally {
      importing.current = false;
      setLoading(false);
    }
  }

  const blocked = selection?.destination === walletAddress || error === 'self';
  const warning = blocked
    ? t('ui_cannot_send_to_self_short', 'Comptes expéditeur et destinataire identiques.')
    : error === 'unreadable'
      ? t('ui_qr_decode_failed_short', 'QR illisible. Réessayez avec une image plus nette.')
      : error === 'invalid'
        ? t('ui_invalid_payreq_hint', 'Ce code ne ressemble pas à une demande de paiement.')
        : null;
  const ready = Boolean(selection) && !blocked;
  const scanTitle = t('ui_scan_card_title', 'Scanner un QR code');

  return (
    <>
      <EntrySurface
        active={open && !scannerOpen}
        isClosing={isClosing}
        onClose={onClose}
        accent="amber"
        titleId={titleId}
        title={t('ui_send_pay_request_title', 'Renseigner une demande')}
        subtitle={t('ui_send_pay_request_hint', 'Scannez, importez un QR code ou saisissez une demande de paiement.')}
        accountLabel={accountLabel}
        fileReader={
          <>
            <input ref={fileInput} type="file" accept="image/*" className="hidden" onChange={importImage} />
            <div id={readerId} className="hidden" aria-hidden />
          </>
        }
      >
        <EntryMethods>
          <EntryMethod
            kind="scan"
            accent="amber"
            title={scanTitle}
            description={t('ui_scan_payreq_hint', 'Utilisez la caméra pour scanner une demande de paiement')}
            preview={selection?.method === 'scan' ? selection.value : null}
            onClick={() => setScannerOpen(true)}
          />
          <div className={entryMethodSurface}>
            <EntryMethod
              kind="manual"
              accent="amber"
              title={t('ui_paste_payreq_title', 'Saisir une demande de paiement')}
              description={t('ui_paste_payreq_hint', 'Coller ou saisir une demande de paiement')}
              expanded={manualOpen}
              onClick={() => {
                setError(null);
                setManualOpen(value => !value);
              }}
            />
            {manualOpen && (
              <EntryField
                value={draft}
                onChange={value => {
                  importRevision.current += 1;
                  setDraft(value);
                  setError(null);
                  if (value.trim() !== selection?.value) setSelection(null);
                }}
                onValidate={validate}
                placeholder={t('ui_paste_payreq_placeholder', 'Saisir une demande de paiement')}
                validateLabel={t('ui_go_label', 'Valider')}
              />
            )}
          </div>
          <EntryMethod
            kind="import"
            accent="amber"
            title={t('ui_import_card_title', 'Importer un QR code')}
            description={t('ui_import_payreq_hint', 'Importez une image ou un fichier contenant un QR code')}
            preview={selection?.method === 'import' ? selection.value : null}
            disabled={loading}
            onClick={() => fileInput.current?.click()}
          />
        </EntryMethods>
        <div className={`pt-[34px] ${styles.entryFooter}`}>
          <EntryAction
            accent="amber"
            ready={ready}
            busy={loading}
            warning={warning}
            label={t('ui_validate_payreq', 'Vérifier la demande de paiement')}
            idleLabel={
              loading
                ? t('ui_loading_1386baebe9', 'Chargement…')
                : t('ui_fill_payreq', 'Renseignez la demande de paiement')
            }
            onClick={() => {
              if (ready && !loading) onContinue(selection.value);
            }}
          />
        </div>
      </EntrySurface>

      <DemoQRScanner
        isOpen={open && scannerOpen}
        enableCamera={false}
        showStaticImage
        onClose={() => setScannerOpen(false)}
        onScan={value => validate(value, 'scan')}
        staticContent={
          <button type="button" aria-label={scanTitle} onClick={() => validate(sampleRequest, 'scan')}>
            <QRCodeCanvas value={sampleRequest} size={220} />
          </button>
        }
        staticContentClassName="bg-black/60"
      />
    </>
  );
}
