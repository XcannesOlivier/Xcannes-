import Image from "next/image";
import { ComputerDesktopIcon, DevicePhoneMobileIcon } from "@heroicons/react/24/outline";
import { QRCodeSVG } from "qrcode.react";
import HomeScrollSeparator from "./HomeScrollSeparator";
import immersiveStyles from "./HomeImmersive.module.css";
import styles from "./HomeInstallSection.module.css";

export default function HomeInstallSection({ copy, nativeAppsAvailability, walletAppUrl }) {
  const [, titleLead, titleAccent] = copy.title.match(/^(.+?[.。।۔])\s*(.+)$/u) ?? [];
  const devices = [
    { Icon: DevicePhoneMobileIcon, title: copy.mobileTitle, description: copy.mobileBody },
    { Icon: ComputerDesktopIcon, title: copy.desktopTitle, description: copy.desktopBody },
  ];

  return (
    <section aria-labelledby="home-install-title" className={styles.section}>
      <HomeScrollSeparator className={immersiveStyles.installSeparator} />
      <h2 id="home-install-title" className={styles.title}>
        {titleLead ?? copy.title}
        {titleAccent && <> <span>{titleAccent}</span></>}
      </h2>
      <p className={styles.tagline}>{copy.tagline ?? copy.download}</p>

      <div className={styles.layout}>
        <Image
          className={styles.visual}
          src="/assets/home/account-access-soft-light.webp"
          alt=""
          width={1280}
          height={848}
          unoptimized
        />

        <div className={styles.content}>
          <ul className={styles.devices}>
            {devices.map(({ Icon, title, description }) => (
              <li key={title}>
                <Icon className={styles.deviceIcon} aria-hidden="true" strokeWidth={1.5} />
                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              </li>
            ))}
          </ul>

          <a className={styles.installButton} href="/wallet-app/">
            {copy.installAction ?? "Install XCANNES"}
          </a>

          <div className={styles.webAccess}>
            <h3>{copy.available ?? copy.web}</h3>
            <div className={styles.qrRow}>
              <QRCodeSVG value={walletAppUrl} size={92} level="M" marginSize={4} aria-hidden="true" />
              <a href="/wallet-app/">{copy.scan}</a>
            </div>
          </div>

          <div className={styles.stores}>
            <p>{nativeAppsAvailability}</p>
            <ul>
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
          </div>

          <p className={styles.smartphoneOnly}>{copy.smartphoneOnly}</p>
          <p className={styles.notice}>{copy.identityNotice}</p>
        </div>
      </div>
    </section>
  );
}
