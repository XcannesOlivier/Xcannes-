import { CurrencyDollarIcon, GlobeAltIcon, ShieldCheckIcon } from "@heroicons/react/24/outline";
import { useEffect, useRef } from "react";
import styles from "./HomeConclusion.module.css";

export function openInstallationOptions(event) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const heading = document.getElementById("home-install-title");
  if (!heading) return;
  event.preventDefault();

  heading.scrollIntoView({ block: "start", behavior: "instant" });
  if (!heading.hasAttribute("tabindex")) {
    heading.tabIndex = -1;
    heading.addEventListener("blur", () => heading.removeAttribute("tabindex"), { once: true });
  }
  heading.focus({ preventScroll: true });
}

export default function HomeConclusion({ firstLine, controlDescription, copy }) {
  const sectionRef = useRef(null);
  useEffect(() => {
    const section = sectionRef.current;
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    if (!section || !motion.matches) return;

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.setAttribute("data-conclusion-visible", "");
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.08 });
    section.setAttribute("data-conclusion-ready", "");
    section.querySelectorAll("[data-conclusion-step]").forEach((step) => observer.observe(step));
    return () => observer.disconnect();
  }, []);

  const commitments = [
    { title: copy.stability, description: copy.account, Icon: CurrencyDollarIcon },
    { title: copy.freedom, description: copy.borderless, Icon: GlobeAltIcon },
    { title: copy.control, description: controlDescription, Icon: ShieldCheckIcon },
  ];

  return (
    <section ref={sectionRef} aria-labelledby="home-conclusion-title" data-home-conclusion className={styles.section}>
      <div className={styles.headline}>
        <h2 id="home-conclusion-title" className={styles.title}>
          <span data-conclusion-step>{firstLine}</span>
          <span data-conclusion-step>{copy.freedomLine}</span>
          <span data-conclusion-step className={styles.emphasis}>{copy.closingLine}</span>
        </h2>
      </div>

      <div className={styles.body}>
        <p className={styles.subtitle} data-conclusion-step>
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
    </section>
  );
}
