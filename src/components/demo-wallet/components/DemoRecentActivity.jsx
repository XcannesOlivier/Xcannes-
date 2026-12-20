import { useEffect, useState } from "react";
import { useTranslation } from "next-i18next";
import { formatDemoActivityDateTime } from "../utils/demoLocaleFormatting";
import styles from "./DemoRecentActivity.module.css";

const labels = {
  PAYMENT_OUT: ["ui_activity_send_short", "Envoi"],
  PAYMENT_IN: ["ui_activity_receive_short", "Réception"],
  CONVERSION: ["ui_activity_convert_short", "Conversion"],
};
const iconPaths = {
  PAYMENT_OUT: "M7 17L17 7M7 7h10v10",
  PAYMENT_IN: "M7 7l10 10M17 7v10H7",
};
const surfaceClass = `${styles.surface} relative mx-0 mb-0 overflow-hidden px-4 py-[9px]`;

function ActivityIcon({ kind }) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center opacity-70 ${kind === "PAYMENT_OUT" ? "text-red-400" : "text-xcannes-green"}`}
    >
      <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {iconPaths[kind] ? (
          <path d={iconPaths[kind]} />
        ) : (
          <>
            <polyline points="17 1 21 5 17 9" />
            <path d="M3 11V9a4 4 0 0 1 4-4h14" />
            <polyline points="7 23 3 19 7 15" />
            <path d="M21 13v2a4 4 0 0 1-4 4H3" />
          </>
        )}
      </svg>
    </span>
  );
}

function ActivityPlaceholder({ expired, t }) {
  return expired ? (
    <div className={`${surfaceClass} animate-fade-in`}>
      <div className="flex min-h-[52px] items-center gap-2">
        <svg className="size-4 shrink-0 text-white/20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <polyline points="12 7 12 12 15.5 14.5" />
        </svg>
        <span className="text-[13px] text-white/30">
          {t("ui_no_recent_activity", "Aucune transaction détectée pour le moment")}
        </span>
      </div>
    </div>
  ) : (
    <div className={surfaceClass} aria-hidden="true">
      <div className="flex min-h-[52px] flex-col justify-center gap-[5px]">
        <div className="flex items-center justify-between gap-2">
          <div className="h-2 w-28 animate-pulse rounded bg-white/[0.07]" />
          <div className="h-2.5 w-12 animate-pulse rounded bg-white/[0.07]" />
        </div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <div className="size-4 shrink-0 animate-pulse rounded-full bg-white/[0.07]" />
            <div className="h-2.5 w-16 animate-pulse rounded bg-white/[0.07]" />
          </div>
          <div className="flex items-center gap-1">
            <div className="h-2.5 w-14 animate-pulse rounded bg-white/[0.07]" />
            <div className="h-2.5 w-10 animate-pulse rounded bg-white/[0.07]" />
          </div>
        </div>
      </div>
    </div>
  );
}

function activityText(movement, locale, t, useLocalTime) {
  const when = new Date(movement.createdAt);
  const { date, time } = formatDemoActivityDateTime(locale, when, useLocalTime);
  const units = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
  const amount = (value, code) => {
    const number = Number(value);
    return `${units.format(Number.isFinite(number) ? number : 0)} ${code || "—"}`;
  };
  const { kind, counterparty, counterpartyLabel } = movement;

  if (kind === "CONVERSION") {
    const prefix = t("demo_recent_converted", "Vous avez converti");
    const source = `${amount(movement.fromAmount, movement.fromCurrencyCode)} →`;
    const destination = amount(movement.toAmount, movement.toCurrencyCode);
    return {
      date,
      time,
      message: `${prefix} ${source} ${destination}`,
      conversion: { prefix, amounts: `${source} ${destination}` },
      tooltipPrefix: `${prefix} ${source}`,
      tooltipAmount: destination,
    };
  }

  if (kind === "PAYMENT_OUT" || kind === "PAYMENT_IN") {
    const incoming = kind === "PAYMENT_IN";
    const prefix = incoming
      ? t("demo_recent_received", "Vous avez reçu")
      : t("demo_recent_sent", "Vous avez envoyé");
    const address = String(counterparty || "").trim();
    const party = counterpartyLabel || (address ? `${address.slice(0, 6)}…${address.slice(-4)}` : "");
    const suffix = party
      ? ` ${incoming ? t("demo_recent_from", "de {{party}}", { party }) : t("demo_recent_to", "à {{party}}", { party })}`
      : "";
    const value = amount(movement.displayAmount, movement.displayCurrencyCode);
    return {
      date,
      time,
      message: `${prefix} ${value}${suffix}`,
      signedAmount: `${incoming ? "+" : "−"}${value}`,
      tooltipPrefix: prefix,
      tooltipAmount: `${incoming ? "+" : "-"} ${value}`,
      tooltipSuffix: suffix,
    };
  }

  return { date, time, message: t("demo_recent_new_transaction", "Nouvelle transaction") };
}

export default function DemoRecentActivity({ movement, locale, onOpen }) {
  const { t } = useTranslation("common");
  const [expired, setExpired] = useState(false);
  const [tooltipOpen, setTooltipOpen] = useState(false);
  const [useLocalTime, setUseLocalTime] = useState(false);
  useEffect(() => setUseLocalTime(true), []);
  const hasMovement = Boolean(movement);
  useEffect(() => {
    setExpired(false);
    if (hasMovement) return;
    const timer = setTimeout(() => setExpired(true), 5000);
    return () => clearTimeout(timer);
  }, [hasMovement]);

  const activity = movement && activityText(movement, locale, t, useLocalTime);
  const kind = movement?.kind;
  const label = t(...(labels[kind] || ["ui_activity_short", "Activité"]));
  const stamp = activity && `${activity.date} • ${activity.time}`;
  const amountColor = kind === "PAYMENT_IN" ? "text-xcannes-green" : kind === "PAYMENT_OUT" ? "text-red-400" : "text-white/65";
  const tooltipColor = kind === "PAYMENT_IN" ? "text-xcannes-green" : kind === "PAYMENT_OUT" ? "text-red-300" : "text-white/90";

  return (
    <div className="w-full flex flex-col gap-y-0 overflow-x-clip animate-slide-from-left" style={{ animationDelay: "1000ms" }}>
      <div className="relative w-full min-w-0 overflow-visible" aria-live="polite">
        {activity ? (
          <button
            type="button"
            title={`${stamp} — ${activity.message}`}
            onClick={() => {
              setTooltipOpen(false);
              onOpen(movement);
            }}
            onMouseEnter={() => setTooltipOpen(true)}
            onMouseLeave={() => setTooltipOpen(false)}
            onBlur={() => setTooltipOpen(false)}
            className="w-full text-left focus:outline-none animate-fade-in"
          >
            <div className={`${surfaceClass} transition-colors`}>
              <div className="relative z-10">
                <div className="flex min-h-[52px] flex-col justify-center gap-[4px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-light tracking-wider text-white/30">
                      {t("ui_last_transaction_title", "Activités récentes")}
                    </span>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <span className="text-[12px] text-white/35 whitespace-nowrap">{activity.date}</span>
                      <span className="text-[12px] text-white/35 whitespace-nowrap">{activity.time}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <ActivityIcon kind={kind} />
                      <span className="truncate text-[14px] font-light text-white/70">{label}</span>
                    </div>
                    <div className={`flex items-center gap-1.5 ${activity.conversion ? "min-w-0" : "shrink-0"}`}>
                      <span className="min-w-0 text-[14px] font-light whitespace-nowrap">
                        {activity.conversion ? (
                          <span dir="ltr" className="flex h-[21px] min-w-0 flex-row-reverse flex-wrap content-start overflow-hidden text-white/65">
                            <span className="order-2 shrink-0">{activity.conversion.prefix}&nbsp;</span>
                            <span className="order-1 max-w-full shrink-0 truncate">{activity.conversion.amounts}</span>
                          </span>
                        ) : activity.signedAmount ? (
                          <span className={amountColor}>{activity.signedAmount}</span>
                        ) : null}
                      </span>
                      <svg className="size-[13px] shrink-0 text-white/30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </button>
        ) : (
          <ActivityPlaceholder expired={expired} t={t} />
        )}
        {tooltipOpen && activity && (
          <div className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 w-max max-w-[260px] -translate-x-1/2 rounded-lg bg-[#1e2628] px-3 py-2 text-[11px] leading-snug text-white/85 shadow-xl ring-1 ring-white/10">
            <div className="mb-1 text-[11px] text-white/60">{stamp}</div>
            <span className="text-[13px] font-light text-white/65">
              {activity.tooltipAmount ? (
                <>
                  {activity.tooltipPrefix} <span className={`text-[14px] font-light ${tooltipColor}`}>{activity.tooltipAmount}</span>
                  {activity.tooltipSuffix}
                </>
              ) : activity.message}
            </span>
            <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-[#1e2628]" />
          </div>
        )}
      </div>
    </div>
  );
}
