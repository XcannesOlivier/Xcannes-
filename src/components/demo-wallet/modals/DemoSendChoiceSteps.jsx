import { useId, useRef } from 'react';
import { useTranslation } from 'next-i18next';
import { useModalTransition } from '@/hooks/useModalTransition';
import { useDemoDismissSurface } from '../components/DemoDismissControls';
import styles from './DemoSendChoice.module.css';

export default function DemoSendChoiceSteps({ kind, open, onClose }) {
  const { t } = useTranslation('common');
  const titleId = useId();
  const { shouldRender, isClosing } = useModalTransition(open, { duration: 500 });
  const scrollContainerRef = useRef(null);
  const dismiss = useDemoDismissSurface(open, onClose, 10006, { scrollContainerRef });
  if (!shouldRender) return null;

  const isSimple = kind === 'simple';
  const { style, ...surface } = dismiss.props;
  const swipeOpacity = dismiss.swipeClosing ? 0 : Math.max(0, 1 - dismiss.translateY / 320);
  const swipeTransition = dismiss.dragging ? 'none' : 'opacity 180ms ease-out';

  return (
    <div
      className={`fixed inset-0 z-[10006] pointer-events-none ${styles.steps} ${isClosing ? styles.stepsClosing : ''}`}
    >
      <div
        className={`absolute inset-0 bg-black/35 ${styles.shade} ${open ? 'pointer-events-auto' : ''}`}
        onClick={onClose}
        style={isClosing && !dismiss.swipeClosing ? undefined : {
          opacity: swipeOpacity,
          transition: swipeTransition,
        }}
      />
      <section
        {...surface}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        style={{
          ...style,
          opacity: swipeOpacity,
          transition: dismiss.dragging ? 'none' : `${style.transition}, ${swipeTransition}`,
        }}
        className={`absolute inset-x-0 bottom-0 max-h-full ${open ? 'pointer-events-auto' : ''}`}
      >
        <div
          ref={scrollContainerRef}
          {...dismiss.scrollProps}
          className={`relative max-h-[100cqh] overflow-y-auto overscroll-contain rounded-t-[22px] bg-[#0b0f10] shadow-[0_-18px_44px_rgba(0,0,0,0.62)] px-5 pt-5 pb-[max(env(safe-area-inset-bottom),28px)] ${isSimple ? 'xcannes-sheet-fade-border-green' : 'xcannes-sheet-fade-border-orange'} ${styles.sheet}`}
        >
          {dismiss.button}
          <div
            {...dismiss.handleProps}
            className="relative z-10 flex justify-center touch-none cursor-grab"
            aria-hidden
          >
            <span className="block w-12 h-1.5 rounded-full bg-white/15" />
          </div>
          {isSimple ? (
            <>
              {/* Header icon */}
              <div className="flex justify-center mt-5">
                <div className="w-[68px] h-[68px] rounded-full border border-xcannes-green/40 bg-xcannes-green/[0.08] flex items-center justify-center">
                  <svg
                    viewBox="0 0 24 24"
                    className="w-7 h-7 text-xcannes-green"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden
                  >
                    <line x1="22" y1="2" x2="11" y2="13" />
                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>
                </div>
              </div>
              {/* Title + subtitle */}
              <div className="mt-4 text-center">
                <div id={titleId} className="text-[22px] font-light text-white leading-tight tracking-tight">
                  {t('ui_send_simple_title', 'Envoi simple')}
                </div>
                <div className="mt-1.5 text-[13px] text-white/45 font-light">
                  {t('ui_send_simple_steps_subtitle', 'Envoyez de l’argent en 4 étapes simples')}
                </div>
              </div>
              {/* Steps with vertical connector */}
              <div className="mt-7 flex flex-col">
                {[
                  {
                    title: t('ui_send_simple_step1_title_v3', 'Destinataire'),
                    desc: t('ui_send_simple_step1_desc_v3', 'Ajoutez ou sélectionnez un destinataire.'),
                    icon: (
                      <svg
                        viewBox="0 0 24 24"
                        className="w-5 h-5 text-xcannes-green/80"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden
                      >
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                      </svg>
                    ),
                  },
                  {
                    title: t('ui_send_simple_step2_title_v3', 'Paiement'),
                    desc: t('ui_send_simple_step2_desc_v3', 'Choisissez la devise et le montant.'),
                    icon: (
                      <svg
                        viewBox="0 0 24 24"
                        className="w-5 h-5 text-xcannes-green/80"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden
                      >
                        <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                        <line x1="1" y1="10" x2="23" y2="10" />
                      </svg>
                    ),
                  },
                  {
                    title: t('ui_send_simple_step3_title_v3', 'Vérification'),
                    desc: t(
                      'ui_send_choice_simple_flow_step3_desc_v2',
                      'Contrôlez les informations avant de continuer.',
                    ),
                    icon: (
                      <svg
                        viewBox="0 0 24 24"
                        className="w-5 h-5 text-xcannes-green/80"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden
                      >
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                        <polyline points="9 12 11 14 15 10" />
                      </svg>
                    ),
                  },
                  {
                    title: t('ui_send_simple_step4_title_v3', 'Confirmation'),
                    desc: t('ui_send_simple_step4_desc_v3', 'Validez l’envoi en toute sécurité.'),
                    icon: (
                      <svg
                        viewBox="0 0 24 24"
                        className="w-5 h-5 text-xcannes-green/80"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden
                      >
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                      </svg>
                    ),
                  },
                ].map((step, idx, arr) => (
                  <div key={idx} className="flex gap-3.5 items-start">
                    <div className="flex flex-col items-center flex-none" style={{ width: '32px' }}>
                      <div className="w-8 h-8 rounded-full border border-xcannes-green/50 bg-white/[0.05] flex items-center justify-center text-[13px] text-xcannes-green font-light leading-none shrink-0">
                        {idx + 1}
                      </div>
                      {idx < arr.length - 1 && (
                        <div className="flex-1 w-px bg-xcannes-green/20 my-2" style={{ minHeight: '22px' }} />
                      )}
                    </div>
                    <div className="w-9 h-9 rounded-[10px] bg-white/[0.07] flex items-center justify-center flex-none shrink-0">
                      {step.icon}
                    </div>
                    <div className={`flex-1 min-w-0 ${idx < arr.length - 1 ? 'pb-5' : ''}`}>
                      <div className="text-[15px] font-light text-white leading-tight">{step.title}</div>
                      <div className="mt-1 text-[13px] text-white/50 font-light leading-relaxed">{step.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
              {/* CTA button */}
              <button
                type="button"
                onClick={onClose}
                className="mt-7 w-full h-[52px] rounded-full bg-xcannes-green hover:brightness-110 active:brightness-90 transition-all flex items-center justify-center text-black font-light text-[16px]"
              >
                {t('ui_understood', 'Compris')}
              </button>
              {/* Security note */}
              <div className="mt-3.5 flex items-center justify-center gap-1.5 text-[11px] text-white/30 font-light">
                <svg
                  viewBox="0 0 24 24"
                  className="w-3 h-3 flex-none"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                <span> {t('ui_security_confirmation_note', 'Chaque transaction nécessite une confirmation.')}</span>
              </div>
            </>
          ) : (
            <>
              {/* Header: icon + title row + close is already above */}
              <div className="flex items-start gap-3.5 mt-4">
                <div className="w-10 h-10 rounded-full border border-[#f5a623]/40 bg-[#f5a623]/[0.08] flex items-center justify-center flex-none">
                  <svg
                    viewBox="0 0 24 24"
                    className="w-5 h-5 text-[#f5a623]"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden
                  >
                    <line x1="22" y1="2" x2="11" y2="13" />
                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <div id={titleId} className="text-[19px] font-light text-white leading-tight">
                    {t('ui_send_choice_pay_request_title', 'Payer une demande')}
                  </div>
                  <div className="mt-1 text-[12px] text-white/40 font-light leading-snug">
                    {t('ui_payreq_steps_subtitle', '3 étapes simples pour régler une demande en toute sécurité.')}
                  </div>
                </div>
              </div>
              {/* Steps with vertical dashed connector */}
              <div className="mt-6 flex flex-col">
                {[
                  {
                    title: t('home_v2_essentials_2_modal_flow_1_step_1_title', 'Recevoir la demande'),
                    desc: t(
                      'ui_payreq_step1_desc_v3',
                      'Le destinataire vous envoie le montant, la devise et son compte.',
                    ),
                    icon: (
                      <svg
                        viewBox="0 0 24 24"
                        className="w-5 h-5 text-[#f5a623]/80"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden
                      >
                        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                        <polyline points="22,6 12,13 2,6" />
                      </svg>
                    ),
                  },
                  {
                    title: t('home_v2_essentials_2_modal_flow_1_step_2_title', 'Charger la demande'),
                    desc: t(
                      'ui_payreq_step2_desc_v3',
                      'Importez la demande en scannant le QR code, une image ou en collant le code reçu.',
                    ),
                    icon: (
                      <svg
                        viewBox="0 0 24 24"
                        className="w-5 h-5 text-[#f5a623]/80"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden
                      >
                        <rect x="3" y="3" width="7" height="7" />
                        <rect x="14" y="3" width="7" height="7" />
                        <rect x="14" y="14" width="7" height="7" />
                        <rect x="3" y="14" width="7" height="7" />
                      </svg>
                    ),
                  },
                  {
                    title: t('home_v2_essentials_2_modal_flow_1_step_3_title', 'Vérifier et confirmer'),
                    desc: t(
                      'ui_payreq_step3_desc_v3',
                      'Vérifiez les informations, puis confirmez la transaction en toute sécurité.',
                    ),
                    icon: (
                      <svg
                        viewBox="0 0 24 24"
                        className="w-5 h-5 text-[#f5a623]/80"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden
                      >
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                        <polyline points="9 12 11 14 15 10" />
                      </svg>
                    ),
                  },
                ].map((step, idx, arr) => (
                  <div key={idx} className="flex gap-3 items-start">
                    {/* Number + dashed line */}
                    <div className="flex flex-col items-center flex-none" style={{ width: '32px' }}>
                      <div className="w-8 h-8 rounded-full border border-[#f5a623]/50 bg-white/[0.05] flex items-center justify-center text-[13px] text-[#f5a623] font-light leading-none shrink-0">
                        {idx + 1}
                      </div>
                      {idx < arr.length - 1 && (
                        <div
                          className="flex-1 w-px my-2"
                          style={{
                            minHeight: '22px',
                            background:
                              'repeating-linear-gradient(to bottom, rgba(245,166,35,0.35) 0px, rgba(245,166,35,0.35) 4px, transparent 4px, transparent 8px)',
                          }}
                        />
                      )}
                    </div>
                    {/* Icon box */}
                    <div className="w-10 h-10 rounded-[10px] bg-white/[0.07] flex items-center justify-center flex-none shrink-0">
                      {step.icon}
                    </div>
                    {/* Text */}
                    <div className={`flex-1 min-w-0 ${idx < arr.length - 1 ? 'pb-5' : ''}`}>
                      <div className="text-[15px] font-light text-white leading-tight">{step.title}</div>
                      <div className="mt-1 text-[12px] text-white/45 font-light leading-relaxed">{step.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
              {/* Security note */}
              <div className="mt-5 flex items-start gap-2 rounded-[12px] bg-white/[0.04] px-4 py-3">
                <svg
                  viewBox="0 0 24 24"
                  className="w-4 h-4 text-white/30 flex-none mt-[1px]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                <span className="text-[12px] text-white/35 font-light leading-relaxed">
                  {t(
                    'home_v2_essentials_2_modal_flow_1_step_3_note',
                    'Chaque paiement nécessite une validation explicite pour garantir sécurité et contrôle.',
                  )}
                </span>
              </div>
              {/* CTA button */}
              <button
                type="button"
                onClick={onClose}
                className="mt-5 w-full h-[52px] rounded-full bg-[#f5a623] hover:brightness-110 active:brightness-90 transition-all flex items-center justify-center text-black font-light text-[16px]"
              >
                {t('ui_understood', 'Compris')}
              </button>
            </>
          )}
        </div>
      </section>
      <div
        className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-[max(env(safe-area-inset-bottom),10px)] z-20"
        aria-hidden
      >
        <span className="block w-36 h-1.5 rounded-full bg-white/80" />
      </div>
    </div>
  );
}
