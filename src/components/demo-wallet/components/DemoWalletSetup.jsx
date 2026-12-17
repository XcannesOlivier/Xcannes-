import { useDemoDismissSurface } from "./DemoDismissControls";
import { useState } from "react";
import { useTranslation } from "next-i18next";

export default function DemoWalletSetup({ progress, onAdvance }) {
  const { t } = useTranslation("common");
  const [open, setOpen] = useState(false);
  const [confirmStep, setConfirmStep] = useState(false);
  const closeSetup = () => {
    setConfirmStep(false);
    setOpen(false);
  };
  const dismissSetup = useDemoDismissSurface(open, closeSetup, 120);
  const title = t("ui_setup_steps_remaining", "Configuration requise");
  const steps = [
    t("ui_setup_step_xrp", "Activer le wallet"),
    t("ui_setup_step_rlusd", "Configurer le compte"),
  ];

  return (
    <div className="w-full">
      <button
        type="button"
        className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-amber-500/[0.08] hover:bg-amber-500/[0.12] border border-amber-400/20 transition-all"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <span className="flex items-center gap-2.5 text-[11px] font-medium text-amber-200/90">
          <span className="relative h-2.5 w-2.5 shrink-0 rounded-full bg-amber-400">
            <span className="absolute inset-0 rounded-full bg-amber-400/60 motion-safe:animate-ping" />
          </span>
          {title}
        </span>
        <span className="font-mono text-[10px] text-amber-300/70">{progress}/2</span>
      </button>
      {open && (
        <div {...dismissSetup.props} className="fixed inset-0 z-[120] overflow-y-auto bg-[#111418] wallet-modal-lift-in" role="dialog" aria-modal="true" aria-label={title}>
          {dismissSetup.button}
          <div className="flex items-center justify-between px-4 pt-4 pb-2">
            <h3 className="text-sm font-semibold text-white/80">{title}</h3>
            <button
              type="button"
              aria-label={t("close", "Fermer")}
              className="text-xl text-white/60 hover:text-white"
              onClick={dismissSetup.dismiss}
            >✕</button>
          </div>
          <div className="h-1 w-full bg-white/5">
            <div className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all duration-500" style={{ width: `${progress * 50}%` }} />
          </div>
          <div className="p-3 space-y-2">
            {steps.map((label, index) => (
              <button
                key={label}
                type="button"
                disabled={index !== progress}
                className="w-full text-start flex items-center gap-3 px-3 py-2.5 rounded-lg bg-white/5 border border-white/10 disabled:opacity-60"
                onClick={() => setConfirmStep(true)}
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full border border-white/20 bg-white/5 text-[10px] text-white/60">
                  {index < progress ? "✓" : index + 1}
                </span>
                <span className="min-w-0 flex-1 text-[12px] font-semibold text-white/90">{label}</span>
                {index === progress && <span className="text-white/30">›</span>}
              </button>
            ))}
            {confirmStep && (
              <div className="rounded-lg border border-white/10 bg-white/5 p-3">
                <p className="text-sm text-white/70">
                  {t("demo_activation_step_notice", "Cette étape est simulée. Aucun compte ni ordre réel ne sera créé.")}
                </p>
                <button
                  type="button"
                  className="mt-3 w-full rounded-lg px-4 py-2 text-xs font-semibold bg-xcannes-green/20 text-xcannes-green"
                  onClick={() => {
                    setConfirmStep(false);
                    if (progress === 1) setOpen(false);
                    onAdvance();
                  }}
                >
                  {t("ui_confirm", "Confirmer")}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
