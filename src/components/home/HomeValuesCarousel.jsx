import { useEffect, useState } from "react";
import {
  CurrencyDollarIcon,
  ComputerDesktopIcon,
  DevicePhoneMobileIcon,
  GlobeAltIcon,
  ShieldCheckIcon,
  UserCircleIcon,
} from "@heroicons/react/24/outline";
import styles from "./HomeValuesCarousel.module.css";

function MultipleDevicesIcon({ className, strokeWidth }) {
  return (
    <span aria-hidden="true" className={`relative ${className}`}>
      <ComputerDesktopIcon className="absolute end-0 top-0 h-4/5 w-4/5" strokeWidth={strokeWidth} />
      <DevicePhoneMobileIcon className="absolute bottom-0 start-0 h-3/5 w-3/5 bg-[#051414]" strokeWidth={strokeWidth} />
    </span>
  );
}

const valueVisuals = [
  { Icon: UserCircleIcon, artwork: "accessibility" },
  { Icon: CurrencyDollarIcon, artwork: "stability" },
  { Icon: GlobeAltIcon, artwork: "freedom" },
  { Icon: ShieldCheckIcon, artwork: "control" },
  { Icon: MultipleDevicesIcon, artwork: "multiplatform" },
];

export default function HomeValuesCarousel({ values }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [lastInteraction, setLastInteraction] = useState(0);

  useEffect(() => {
    if (hovered || focused || values.length < 2) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer;
    const schedule = () => {
      window.clearInterval(timer);
      if (!reducedMotion.matches) {
        timer = window.setInterval(() => {
          setActiveIndex((index) => (index + 1) % values.length);
        }, 6000);
      }
    };
    schedule();
    reducedMotion.addEventListener("change", schedule);
    return () => {
      window.clearInterval(timer);
      reducedMotion.removeEventListener("change", schedule);
    };
  }, [hovered, focused, lastInteraction, values.length]);

  return (
    <div
      onPointerEnter={(event) => {
        if (event.pointerType !== "touch") setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      onPointerDown={() => setLastInteraction((count) => count + 1)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
      data-artwork={valueVisuals[activeIndex]?.artwork}
      className={`${styles.carousel} flex flex-col gap-1 rounded-md px-3 py-2 ring-1 ring-inset ring-white/[0.08] md:px-4 lg:flex-row lg:items-center lg:gap-4 lg:px-6 lg:rtl:flex-row-reverse`}
    >
      <span className={styles.artwork} aria-hidden="true" />
      <div className="grid min-w-0 flex-1">
        {values.map(({ title, description }, index) => {
          const { Icon, artwork } = valueVisuals[index];
          const active = index === activeIndex;

          return (
            <div
              key={title}
              aria-hidden={!active}
              className={`${artwork ? styles.illustratedSlide : ""} col-start-1 row-start-1 flex min-w-0 items-center gap-3 transition-opacity duration-[400ms] ease-in-out motion-reduce:transition-none md:gap-4 ${
                active ? "opacity-100" : "pointer-events-none select-none opacity-0"
              }`}
            >
              <span className={`${styles.valueIcon} relative grid shrink-0 place-items-center text-[#00D084] before:pointer-events-none before:absolute before:inset-0 before:rounded-full before:bg-[#00D084]/10 before:blur-md`}>
                <Icon aria-hidden="true" strokeWidth={1.5} className="relative h-[26px] w-[26px] md:h-[30px] md:w-[30px]" />
              </span>
              <div className={`${styles.copy} min-w-0 break-words text-start`}>
                <h3 className="text-base font-semibold leading-tight text-white md:text-[22px]">{title}</h3>
                <p className="mt-1 text-sm leading-tight text-[#d1d5db] md:text-base">{description}</p>
              </div>
            </div>
          );
        })}
      </div>
      <div className={`${styles.pagination} flex shrink-0 justify-center`}>
        {values.map(({ title }, index) => (
          <button
            key={title}
            type="button"
            aria-label={title}
            aria-pressed={index === activeIndex}
            onClick={() => {
              setActiveIndex(index);
              setLastInteraction((count) => count + 1);
            }}
            className="grid h-6 w-6 place-items-center rounded-full focus-visible:outline focus-visible:outline-1 focus-visible:outline-white"
          >
            <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full transition-colors duration-[400ms] motion-reduce:transition-none ${
              index === activeIndex ? "bg-[#00D084]" : "bg-white/30"
            }`} />
          </button>
        ))}
      </div>
    </div>
  );
}
