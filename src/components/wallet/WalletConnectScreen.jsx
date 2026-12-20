/**
 * WalletConnectScreen — Full-page wallet connection screen
 *
 * Two independent modes:
 *
 * 1. DESKTOP → QR code relay challenge (scan with mobile wallet app)
 * 2. MOBILE  → Embedded wallet-app iframe for direct onboarding
 *    (Welcome → Terms → PIN → Create/Import → Backup)
 *    Listens for postMessage(WALLET_CREATED) to get the address.
 *
 * wallet-app and the site connection are independent flows.
 * After connection, isConnected flips → parent (wallet.jsx) swaps to Dashboard.
 */

import { useEffect, useState, useCallback, useRef } from "react";
import { useWallet } from "@/context/WalletContext";
import { useTranslation } from "next-i18next";
import Image from "next/image";
import dynamic from "next/dynamic";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { ArrowLeftIcon, FingerPrintIcon, LockClosedIcon, ShieldCheckIcon } from "@heroicons/react/24/outline";
import { isMobileDevice } from "@/utils/deviceDetect";
import styles from "./WalletConnectScreen.module.css";

const QRCodeCanvas = dynamic(
  () => import("qrcode.react").then((m) => m.QRCodeCanvas),
  { ssr: false }
);

const NATIVE_WALLET_KEY = "xcannes_native_wallet";

// ── Helpers ────────────────────────────────────────────────────
function useIsMobile() {
  const [mobile, setMobile] = useState(false);
  useEffect(() => setMobile(isMobileDevice()), []);
  return mobile;
}

function AppStoreBadges() {
  return (
    <ul className={styles.stores}>
      <li>
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
          <path d="M17.1 12.4c0-2 1-3 2.1-3.7-1-1.5-2.6-2-3.7-2-1.6-.2-3.1 1-3.9 1-.8 0-2-1-3.3-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.2-.5 7.8 1.3 10.4.9 1.3 1.9 2.6 3.3 2.5 1.3-.1 1.8-.9 3.4-.9s2.1.9 3.5.9c1.5 0 2.4-1.3 3.2-2.5.9-1.4 1.4-2.8 1.4-2.9-1.8-.8-3.1-2.3-3.1-4.5ZM14.7 5c.7-.8 1.2-2 1.1-3.2-1 .1-2.3.7-3.1 1.6-.6.7-1.3 1.9-1.2 3.1 1.2.1 2.4-.6 3.2-1.5Z" />
        </svg>
        App Store
      </li>
      <li>
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path fill="#00d2ff" d="M3 2.8v18.4c0 .4.2.7.5.8L14 12 3.5 2c-.3.2-.5.5-.5.8Z" />
          <path fill="#00ef70" d="M3.5 2c.3-.2.7-.2 1.1 0l12 6.8L14 12Z" />
          <path fill="#ffce00" d="m16.6 8.8 4.1 2.3c.8.4.8 1.4 0 1.8l-4.1 2.3L14 12Z" />
          <path fill="#ff445e" d="M3.5 22c.3.2.7.2 1.1 0l12-6.8L14 12Z" />
        </svg>
        Google Play
      </li>
    </ul>
  );
}

// ── Main Component ─────────────────────────────────────────────
export default function WalletConnectScreen() {
  const { t } = useTranslation("common");
  const {
    connect,
    isConnecting,
    isConnected,
    qrModalData,
    closeQrModal,
  } = useWallet();

  const isMobile = useIsMobile();

  // ── Mobile: embedded wallet-app iframe ───────────────────────
  const [mobileConnected, setMobileConnected] = useState(false);

  useEffect(() => {
    if (!isMobile) return;

    function handleMessage(event) {
      const msg = event.data;
      if (!msg || msg.type !== "WALLET_CREATED") return;
      if (!msg.address) return;

      // Store address in session so NativeWalletContext picks it up
      sessionStorage.setItem(NATIVE_WALLET_KEY, msg.address);
      if (msg.publicKey) {
        sessionStorage.setItem(NATIVE_WALLET_KEY + "_publicKey", msg.publicKey);
      }
      setMobileConnected(true);

      // Reload so NativeWalletContext restores the session → dashboard
      setTimeout(() => window.location.reload(), 800);
    }

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [isMobile]);

  // ── Desktop: auto-trigger QR relay connect ───────────────────
  const [showQR, setShowQR] = useState(false);
  const hasAutoConnected = useRef(false);

  useEffect(() => {
    if (isMobile) return;
    if (hasAutoConnected.current) return;
    if (isConnected || isConnecting) return;
    hasAutoConnected.current = true;
    connect();
  }, [connect, isConnected, isConnecting, isMobile]);

  useEffect(() => {
    if (qrModalData?.visible && qrModalData?.qrData) {
      setShowQR(true);
    }
  }, [qrModalData]);

  const handleRetry = useCallback(() => {
    closeQrModal();
    hasAutoConnected.current = false;
    setTimeout(() => connect(), 300);
  }, [closeQrModal, connect]);

  const isSigned = qrModalData?.status === "signed";
  const isExpired =
    qrModalData?.status === "expired" || qrModalData?.status === "error";

  const qrValue =
    qrModalData?.qrData
      ? typeof qrModalData.qrData === "string"
        ? qrModalData.qrData
        : JSON.stringify(qrModalData.qrData)
      : null;

  // ── MOBILE: embedded onboarding ──────────────────────────────
  if (isMobile) {
    if (mobileConnected) {
      return (
        <main className="min-h-[100svh] flex flex-col items-center justify-center bg-xcannes-surface-demo text-white font-montserrat px-4">
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="w-16 h-16 rounded-full bg-[#c9a84c] flex items-center justify-center shadow-[0_0_24px_rgba(201,168,76,0.3)]">
              <span className="text-[#0a0a0a] text-2xl font-bold font-orbitron">X</span>
            </div>
            <svg className="w-12 h-12 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            <p className="text-sm text-green-400 font-medium">
              {t("wallet_mobile_connected", "Connecté !")}
            </p>
          </div>
        </main>
      );
    }

    return (
      <main className="h-[100svh] w-full bg-xcannes-surface-demo overflow-hidden relative">
        {/* Back to home */}
        <div className="absolute top-3 left-3 z-50">
          <Link
            href="/"
            className="text-white/60 hover:text-white transition-colors text-2xl leading-none"
            aria-label={t("nav_home", "Accueil")}
          >
            ‹
          </Link>
        </div>

        {/* Embedded wallet-app — full onboarding flow */}
        <iframe
          src="/wallet-app/"
          title="XCANNES Wallet"
          className="w-full h-full border-0"
          allow="camera; publickey-credentials-get; publickey-credentials-create"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"
        />
      </main>
    );
  }

  const features = [
    { Icon: LockClosedIcon, label: t("wallet_connect_keys_on_device", "Your keys stay on your device.") },
    { Icon: FingerPrintIcon, label: t("wallet_connect_biometrics", "Biometric authentication.") },
    { Icon: ShieldCheckIcon, label: t("wallet_connect_authorize", "Only you authorize your transactions.") },
  ];

  return (
    <main className={styles.page}>
      <Link href="/" className={styles.back}>
        <ArrowLeftIcon aria-hidden="true" strokeWidth={1.5} />
        {t("contact_back_home", "Back to home")}
      </Link>

      <div className={styles.layout}>
        <section className={styles.presentation} aria-labelledby="wallet-connect-intro">
          <h1 id="wallet-connect-intro" className={styles.title}>
            {t("wallet_connect_intro_title", "Your smartphone.")}
            <span>{t("wallet_connect_intro_accent", "Your key to access.")}</span>
          </h1>
          <p className={styles.intro}>
            {t("wallet_connect_intro_desc", "Sign in securely to your XCANNES account from your phone.")}
          </p>
          <div className={styles.visual}>
            <Image
              src="/assets/wallet-connect-devices.webp?v=connection-preview"
              className={styles.deviceArt}
              alt=""
              fill
              sizes="(min-width: 1200px) 510px, (min-width: 768px) 43vw, 100vw"
            />
            <div className={styles.devicePanel} aria-hidden="true">
              <Image src="/assets/assistant/xcannes-header-x.png" className={styles.deviceMark} width={28} height={21} alt="" />
              <p className={styles.deviceTitle}>{t("wallet_connect_account_title", "Sign in to your account")}</p>
              <QRCodeSVG className={styles.deviceCode} value="XCANNES — Aperçu visuel du QR code de connexion — Decorative sign-in preview" size={96} marginSize={2} />
              <p>{t("wallet_connect_scan_with_app", "Scan this QR code with the XCANNES app on your phone.")}</p>
            </div>
          </div>
          <ul className={styles.features}>
            {features.map(({ Icon, label }) => (
              <li key={label}>
                <Icon aria-hidden="true" />
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.panel} aria-labelledby="wallet-connect-title">
          <div className={styles.logo}>
            <Image src="/symbols/logoxcannestransaparent.png" width={2172} height={724} sizes="180px" alt="XCANNES" />
          </div>
          <h2 id="wallet-connect-title">{t("wallet_connect_account_title", "Sign in to your account")}</h2>
          <p className={styles.guide}>
            {t("wallet_connect_scan_with_app", "Scan this QR code with the XCANNES app on your phone.")}
          </p>

          {isExpired ? (
            <div className={styles.expired}>
              <p role="status">{t("wallet_connect_expired", "Le QR code a expiré. Veuillez réessayer.")}</p>
              <button type="button" onClick={handleRetry}>
                {t("wallet_connect_retry", "Réessayer")}
              </button>
            </div>
          ) : (
            <>
              <div className={styles.code}>
                {showQR && qrValue ? (
                  isSigned ? (
                    <svg className={styles.check} aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <QRCodeCanvas value={qrValue} size={220} level="M" includeMargin={false} />
                  )
                ) : <span className={styles.spinner} aria-hidden="true" />}
              </div>
              <p className={styles.status} role="status">
                {showQR && qrValue ? (
                  isSigned ? (
                    <>✓ {t("wallet_connect_success", "Connecté !")}</>
                  ) : (
                    <><span className={styles.dot} aria-hidden="true" />{t("wallet_connect_waiting_account", "Waiting for connection…")}</>
                  )
                ) : t("wallet_connect_loading", "Préparation de la connexion…")}
              </p>
            </>
          )}

          <div className={styles.app}>
            <h3>{t("wallet_connect_install_title", "Don’t have the app yet?")}</h3>
            <p>{t("wallet_connect_install_desc", "Use XCANNES on your phone to create an account and sign in securely.")}</p>
            <p className={styles.availability}>{t("home_hero_native_apps_coming_soon", "Coming soon")}</p>
            <AppStoreBadges />
            <a href="/wallet-app/" className={styles.webLink}>
              {t("wallet_connect_web_app", "Ou utilisez la version web")}
            </a>
          </div>
        </section>
      </div>
    </main>
  );
}
