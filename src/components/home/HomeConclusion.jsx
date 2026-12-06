import { CurrencyDollarIcon, GlobeAltIcon, ShieldCheckIcon } from "@heroicons/react/24/outline";
import styles from "./HomeConclusion.module.css";

function openInstallationOptions(event) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const heading = document.getElementById("home-install-title");
  if (!heading) return;
  event.preventDefault();

  // Reveal the options before the next sticky layer starts to cover the Hero.
  window.scrollTo(0, 0);
  const optionsBottom = heading.parentElement.getBoundingClientRect().bottom;
  window.scrollTo(0, Math.max(0, optionsBottom - document.documentElement.clientHeight + 16));
  if (!heading.hasAttribute("tabindex")) {
    heading.tabIndex = -1;
    heading.addEventListener("blur", () => heading.removeAttribute("tabindex"), { once: true });
  }
  heading.focus({ preventScroll: true });
}

export default function HomeConclusion({ firstLine, controlDescription, copy }) {
  const commitments = [
    { title: copy.stability, description: copy.account, Icon: CurrencyDollarIcon },
    { title: copy.freedom, description: copy.borderless, Icon: GlobeAltIcon },
    { title: copy.control, description: controlDescription, Icon: ShieldCheckIcon },
  ];

  return (
    <section aria-labelledby="home-conclusion-title" data-home-conclusion className={styles.section}>
      <div className={styles.headline}>
        <h2 id="home-conclusion-title" className={styles.title}>
          <span data-conclusion-step>{firstLine}</span>
          <span data-conclusion-step>{copy.freedomLine}</span>
          <span data-conclusion-step className={styles.emphasis}>{copy.closingLine}</span>
        </h2>
      </div>

      <div data-conclusion-viewport className={styles.bodyViewport}>
        <div data-conclusion-body className={styles.body}>
          <p className={styles.subtitle} data-conclusion-step>
            <span>{copy.account}</span>
            <span>{copy.currencies}</span>
            <span>{copy.manage}</span>
          </p>

          <ul className={styles.commitments}>
            {commitments.map(({ title, description, Icon }) => (
              <li key={title} data-conclusion-step>
                <Icon className={styles.icon} strokeWidth={1.45} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{description}</p>
              </li>
            ))}
          </ul>

          <p className={styles.invitation} data-conclusion-step>{copy.invitation}</p>
          <div className={styles.action} data-conclusion-step>
            <a href="/wallet-app/" className={`${styles.button} ${styles.mobileLink}`}>{copy.createAccount}</a>
            <a href="#home-install-title" onClick={openInstallationOptions} className={`${styles.button} ${styles.desktopLink}`}>
              {copy.createAccount}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
