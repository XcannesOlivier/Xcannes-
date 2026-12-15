import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";
import { useId, useState } from "react";
import { ChevronDownIcon, CubeIcon, ShieldCheckIcon } from "@heroicons/react/24/outline";
import { useWallet } from "@/context/WalletContext";
import { openInstallationOptions } from "./HomeConclusion";
import styles from "./HomeFooter.module.css";

function HeadsetIcon(props) {
  return (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 13v-2a9 9 0 0 1 18 0v2m0 4a4 4 0 0 1-4 4h-3" />
      <rect x="2.5" y="11" width="5" height="7" rx="2" />
      <rect x="16.5" y="11" width="5" height="7" rx="2" />
      <path d="M11 21h3" strokeWidth="2.6" />
    </svg>
  );
}

function FooterGroup({ title, Icon, children }) {
  const id = useId();
  const [expanded, setExpanded] = useState(false);

  return (
    <div className={styles.group}>
      <h3>
        <span className={styles.groupTitle}>{title}</span>
        <button
          type="button"
          className={styles.toggle}
          aria-controls={id}
          aria-expanded={expanded}
          onClick={() => setExpanded((open) => !open)}
        >
          <Icon className={styles.groupIcon} aria-hidden="true" />
          <span>{title}</span>
          <ChevronDownIcon className={styles.chevron} aria-hidden="true" />
        </button>
      </h3>
      <ul id={id} className={styles.links} data-expanded={expanded}>
        {children}
      </ul>
    </div>
  );
}

export default function HomeFooter({ copy, onOpenDemo, onOpenHelp, onOpenFees }) {
  const { isConnected, isConnecting, disconnect } = useWallet();
  const { locale, defaultLocale } = useRouter();
  const signInHref = locale && locale !== defaultLocale ? `/${locale}/wallet` : "/wallet";

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.main}>
          <div className={styles.brand}>
            <div className={styles.logo}>
              <Image src="/symbols/logoxcannestransaparent.png" alt="XCANNES" width={2172} height={724} sizes="(min-width: 768px) 155px, 118px" />
            </div>
            <p className={styles.intro}>
              <span>{copy.account}</span>
              <span>{copy.borderless}</span>
            </p>
            <p className={styles.powered}>
              <svg viewBox="0 0 26 26" fill="currentColor" aria-hidden="true">
                <path d="M7 13 19 6m-12 7 12 7" fill="none" stroke="currentColor" strokeWidth="2.5" />
                <circle cx="6" cy="13" r="4.5" />
                <circle cx="19" cy="6" r="4.5" />
                <circle cx="19" cy="20" r="4.5" />
              </svg>
              {copy.powered}
            </p>
          </div>

          <nav className={styles.navigation} aria-label={copy.navigation}>
            <FooterGroup title={copy.discover} Icon={CubeIcon}>
              <li><a href="#features">{copy.features}</a></li>
              <li><a href="#demo" onClick={onOpenDemo}>{copy.demo}</a></li>
              <li>
                <a href="/wallet-app/" className={styles.mobileSignup}>{copy.createAccount}</a>
                <a href="#home-install-title" onClick={openInstallationOptions} className={styles.desktopSignup}>{copy.createAccount}</a>
              </li>
              <li>
                {isConnected ? (
                  <button type="button" disabled={isConnecting} onClick={() => disconnect()}>
                    {copy.signOut}
                  </button>
                ) : (
                  <a href={signInHref}>{copy.signIn}</a>
                )}
              </li>
            </FooterGroup>

            <FooterGroup title={copy.support} Icon={HeadsetIcon}>
              <li><Link href="/contact">{copy.contact}</Link></li>
              <li><button type="button" onClick={onOpenHelp}>{copy.help}</button></li>
              <li>
                <a className={styles.social} href="https://twitter.com/xcannes" target="_blank" rel="noopener noreferrer">
                  <span>{copy.social.replace(/\s+X$/u, "")} <svg viewBox="0 0 24 24" fill="currentColor" role="img" aria-label="X">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg></span>
                </a>
              </li>
            </FooterGroup>

            <FooterGroup title={copy.legal} Icon={ShieldCheckIcon}>
              <li><Link href="/disclaimer#legal-notice">{copy.legalNotice}</Link></li>
              <li><Link href="/disclaimer#privacy">{copy.privacy}</Link></li>
              <li><Link href="/disclaimer#terms-of-use">{copy.terms}</Link></li>
              <li><button type="button" onClick={onOpenFees}>{copy.fees}</button></li>
            </FooterGroup>
          </nav>
        </div>

        <div className={styles.bottom}>
          <p className={styles.copyright}>
            <span>© {new Date().getUTCFullYear()} XCANNES LLC</span>
            <span>{copy.location}</span>
          </p>
          <span className={styles.network}>XRPL</span>
          <a
            className={styles.registration}
            href="https://icis.corp.delaware.gov/ecorp/entitysearch/namesearch.aspx"
            target="_blank"
            rel="noopener noreferrer"
          >
            {copy.registration}
          </a>
        </div>
      </div>
    </footer>
  );
}
