import { useEffect, useRef, useState } from "react";
import { useTranslation } from "next-i18next";
import { DemoSwipeFade, useDemoDismissSurface } from "./DemoDismissControls";
import DemoHomeIndicator from "./DemoHomeIndicator";
import { useDemoWalletPortal } from "./DemoWalletPortal";

function cameraMessage(t, status) {
  switch (status) {
    case "starting":
      return t("demo_scan_camera_starting", "Activation de la caméra…");
    case "NotFoundError":
      return t("ui_camera_not_found_9a1c3b4d5e", "Aucune caméra détectée sur cet appareil.");
    case "NotAllowedError":
      return t("ui_camera_access_denied_5b9f8c2a10", "Accès à la caméra refusé.");
    case "NotReadableError":
      return t("ui_camera_in_use_6d8f2a1c0b", "La caméra est déjà utilisée par une autre application.");
    default:
      return t("ui_camera_access_failed_2c4e6f8a1b", "Impossible d’accéder à la caméra.");
  }
}

export default function DemoWalletScanPage({ onClose, onSimulate, recipient = false, returnToEntry = false }) {
  const { t } = useTranslation("common");
  const renderPortal = useDemoWalletPortal();
  const videoRef = useRef(null);
  const [cameraStatus, setCameraStatus] = useState("starting");
  const dismiss = useDemoDismissSurface(true, onClose, 10100, { closeAllPages: !returnToEntry });

  useEffect(() => {
    const video = videoRef.current;
    const devices = navigator.mediaDevices;
    let closed = false;
    let stream;

    function stopPreview() {
      stream?.getTracks().forEach(track => track.stop());
      if (video && stream && video.srcObject === stream) video.srcObject = null;
    }

    async function startPreview() {
      if (!devices?.getUserMedia) {
        setCameraStatus(window.isSecureContext ? "NotFoundError" : "unavailable");
        return;
      }

      try {
        stream = await devices.getUserMedia({ audio: false, video: { facingMode: { ideal: "environment" } } });
        if (closed || !video) {
          stopPreview();
          return;
        }
        video.srcObject = stream;
        await video.play();
        if (!closed) setCameraStatus("ready");
      } catch (error) {
        stopPreview();
        if (!closed) setCameraStatus(error?.name || "unavailable");
      }
    }

    startPreview();
    return () => {
      closed = true;
      stopPreview();
    };
  }, []);

  const ready = cameraStatus === "ready";
  return renderPortal(
    <DemoSwipeFade dismiss={dismiss} className="z-[10100]">
      <section
        {...dismiss.props}
        onPointerDown={dismiss.handleProps.onPointerDown}
        role="dialog"
        aria-modal="true"
        aria-label={t("ui_scan_qr_code_481606b590", "Scanner un code QR")}
        className="pointer-events-auto relative flex h-full touch-none flex-col items-center bg-[#0b0f10]"
      >
        <div aria-hidden="true" className="shrink-0 pt-3 pb-2">
          <span className="block h-1.5 w-12 rounded-full bg-white/20" />
        </div>
        <button
          type="button"
          aria-label={t("close", "Fermer")}
          onClick={dismiss.dismiss}
          className="absolute end-2 top-1 z-20 hidden size-9 place-items-center text-white/60 hover:text-white [@media(any-pointer:fine)]:grid"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[17px]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </button>
        <p className="w-full shrink-0 px-6 pt-4 text-center text-sm text-white/45">
          {t("demo_scan_frame_instructions", "Scannez une adresse, une demande de paiement ou un QR de connexion.")}
        </p>

        <div className="relative grid min-h-0 w-full flex-1 place-items-center px-4 [container-type:size]">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(700px_circle_at_100%_50%,rgba(0,255,150,0.07),transparent_60%)]" />
          <div className="relative w-full pb-[18px]">
            <div className="relative isolate mx-auto grid aspect-square w-[min(90cqw,calc(100cqh_-_120px))] place-items-center overflow-hidden rounded-lg bg-black">
              <video ref={videoRef} playsInline autoPlay muted aria-hidden="true" className="absolute inset-0 size-full object-cover" />
              <div aria-hidden="true" className="pointer-events-none absolute inset-[15%]">
                <span className="absolute -left-1 -top-1 size-6 rounded-tl-md border-l-[3px] border-t-[3px] border-xcannes-accent-green/90" />
                <span className="absolute -right-1 -top-1 size-6 rounded-tr-md border-r-[3px] border-t-[3px] border-xcannes-accent-green/90" />
                <span className="absolute -bottom-1 -left-1 size-6 rounded-bl-md border-b-[3px] border-l-[3px] border-xcannes-accent-green/90" />
                <span className="absolute -bottom-1 -right-1 size-6 rounded-br-md border-b-[3px] border-r-[3px] border-xcannes-accent-green/90" />
                {ready && (
                  <span className="absolute inset-x-1 top-1/2 h-0.5 animate-[qr-scanline_2.2s_ease-in-out_infinite] rounded-full bg-[linear-gradient(90deg,transparent,#22c55e_30%,#22c55e_70%,transparent)] shadow-[0_0_8px_2px_rgba(34,197,94,0.4)] motion-reduce:animate-none" />
                )}
              </div>
              <div role="status" className="relative mx-auto max-w-[64%] text-center text-sm text-white/75">
                {ready ? null : cameraMessage(t, cameraStatus)}
              </div>
            </div>
            <button type="button" onClick={onSimulate} className="mt-4 block w-full rounded-lg border border-xcannes-green/30 bg-xcannes-green/10 p-3 text-center text-sm text-white/80 hover:bg-xcannes-green/20 hover:text-white">
              {recipient
                ? t("demo_scan_simulate_recipient", "Simuler le scan d’une adresse")
                : t("demo_scan_simulate", "Simuler le scan d’une demande")}
            </button>
            <p className="mt-2 text-center text-xs text-white/50">
              {t("demo_scan_preview_only", "Aperçu vidéo uniquement")}
            </p>
          </div>
        </div>
        <DemoHomeIndicator />
      </section>
    </DemoSwipeFade>,
  );
}
