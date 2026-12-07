import { ChevronDownIcon } from "@heroicons/react/24/outline";
import styles from "./HomeImmersive.module.css";

export default function HomeScrollSeparator({ className = "", atViewportTop = false }) {
  return (
    <div
      aria-hidden="true"
      data-home-scroll-separator={atViewportTop ? "viewport-top" : "header"}
      className={`${styles.scrollSeparator} ${className}`}
    >
      <span className={styles.scrollSeparatorMark}>
        <ChevronDownIcon className="h-1.5 w-3" viewBox="3.75 7.5 16.5 9" preserveAspectRatio="xMidYMax meet" />
      </span>
    </div>
  );
}
