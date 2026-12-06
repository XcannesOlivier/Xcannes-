import { useEffect, useState } from "react";
import styles from "./DemoSmartphoneFrame.module.css";

function SmartphoneStatusBar() {
  const [time, setTime] = useState("");

  useEffect(() => {
    const showStatus = window.matchMedia("(min-width: 768px)");
    const format = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    });
    let timer;

    function updateTime() {
      window.clearTimeout(timer);
      if (!showStatus.matches || document.hidden) return;
      const now = new Date();
      setTime(format.format(now));
      timer = window.setTimeout(updateTime, 60_000 - (now.getTime() % 60_000));
    }

    updateTime();
    showStatus.addEventListener("change", updateTime);
    document.addEventListener("visibilitychange", updateTime);
    return () => {
      window.clearTimeout(timer);
      showStatus.removeEventListener("change", updateTime);
      document.removeEventListener("visibilitychange", updateTime);
    };
  }, []);

  return (
    <div className={styles.statusBar} dir="ltr">
      <span className={styles.time}>{time}</span>
      <span className={styles.indicators}>
        <svg width="15" height="12" viewBox="0 0 15 12" fill="currentColor">
          <rect x="0.5" y="8" width="2.5" height="3" rx="0.65" />
          <rect x="4.3" y="6" width="2.5" height="5" rx="0.65" />
          <rect x="8.1" y="3.5" width="2.5" height="7.5" rx="0.65" />
          <rect x="11.9" y="1" width="2.5" height="10" rx="0.65" />
        </svg>
        <svg width="14" height="12" viewBox="0 0 14 12" fill="none">
          <path d="M1 3.5a9.25 9.25 0 0 1 12 0M3 5.9a6.1 6.1 0 0 1 8 0M5 8.2a3 3 0 0 1 4 0"
            stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
          <circle cx="7" cy="10.5" r="0.85" fill="currentColor" />
        </svg>
        <svg width="23" height="12" viewBox="0 0 23 12" fill="none">
          <rect x="0.5" y="1.75" width="20" height="8.5" rx="2" stroke="currentColor" strokeOpacity="0.55" />
          <rect x="2" y="3.25" width="14.45" height="5.5" rx="0.9" fill="currentColor" />
          <path d="M22 4.5v3" stroke="currentColor" strokeOpacity="0.6" strokeLinecap="round" />
        </svg>
      </span>
    </div>
  );
}

export default function DemoSmartphoneFrame({ children }) {
  return (
    <div className={styles.frame}>
      <div className={styles.hardware} aria-hidden="true">
        <span className={styles.actionButton} />
        <span className={styles.volumeButtons} />
        <span className={styles.powerButton} />
      </div>
      {children}
      <div className={styles.screenDetails} aria-hidden="true">
        <SmartphoneStatusBar />
        <span className={styles.island} />
      </div>
    </div>
  );
}
