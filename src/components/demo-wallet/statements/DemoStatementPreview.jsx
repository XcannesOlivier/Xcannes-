import { useRef } from 'react';
import { useDemoDismissSurface } from '../components/DemoDismissControls';
import { useDemoWalletPortal } from '../components/DemoWalletPortal';

export default function DemoStatementPreview({ preview, onClose }) {
  const renderPortal = useDemoWalletPortal();
  const frameRef = useRef(null);
  const dismiss = useDemoDismissSurface(Boolean(preview), onClose, 10410);
  if (!preview) return null;

  return renderPortal(
    <div className="fixed inset-0 z-[10410] flex items-center justify-center p-2">
      <div className="absolute inset-0 bg-black/55" onClick={onClose} />
      <div
        {...dismiss.props}
        role="dialog"
        aria-modal="true"
        aria-label={preview.title}
        className="relative z-10 flex h-[94%] w-full flex-col overflow-hidden rounded-[16px] shadow-[0_32px_80px_rgba(0,0,0,0.7)]"
      >
        <div {...dismiss.handleProps} className="flex shrink-0 touch-none items-center justify-between gap-3 border-b border-gray-200 bg-white px-4 py-3">
          <span className="min-w-0 truncate text-[13px] font-semibold text-gray-700">{preview.title}</span>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => frameRef.current?.contentWindow?.print()}
              className="inline-flex items-center gap-1.5 rounded-[8px] bg-gray-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-gray-700"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-3.5 w-3.5"
                aria-hidden="true"
              >
                <polyline points="6 9 6 2 18 2 18 9" />
                <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                <rect x="6" y="14" width="12" height="8" />
              </svg>
              Imprimer / PDF
            </button>
            <button
              type="button"
              onClick={dismiss.dismiss}
              className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-gray-100 text-sm font-bold leading-none text-gray-500 hover:bg-gray-200 hover:text-gray-800"
              aria-label="Fermer l’aperçu"
            >
              ✕
            </button>
          </div>
        </div>
        <iframe
          ref={frameRef}
          sandbox="allow-same-origin allow-modals"
          srcDoc={preview.html}
          onLoad={event => {
            event.currentTarget.contentDocument?.addEventListener('keydown', keyboardEvent => {
              if (keyboardEvent.key === 'Escape' && !keyboardEvent.repeat) onClose();
            });
          }}
          title="Aperçu du relevé"
          className="min-h-0 w-full flex-1 border-0 bg-white"
        />
      </div>
    </div>,
  );
}
