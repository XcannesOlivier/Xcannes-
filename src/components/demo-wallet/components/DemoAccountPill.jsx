import { useTranslation } from "next-i18next";

const layouts = {
  send: {
    surface: "flex-col gap-1 rounded-[20px] bg-elevated-40 px-6 py-2 xcannes-fade-border-y",
    prefix: "text-[11px] font-medium tracking-wide text-white/70",
    name: "text-[14px] font-semibold text-white",
  },
  convert: {
    surface: "rounded-[20px] bg-transparent px-5 py-1 xcannes-fade-border-y",
    prefix: "me-4 shrink-0 text-[12px] font-light tracking-wide text-white/45",
    name: "text-[14px] font-light text-white",
  },
  receive: {
    surface: "flex-col gap-1 rounded-[28px] bg-[#232829] px-6 py-2 ring-1 ring-inset ring-white/[0.08] shimmer-seq shimmer-seq-3",
    prefix: "text-[14px] font-light tracking-wide text-white/70",
    name: "text-[14px] font-semibold text-white",
  },
  request: {
    surface: "flex-col gap-1 rounded-[28px] bg-[#0f1314] px-6 py-2 ring-1 ring-inset ring-white/[0.08]",
    prefix: "text-[14px] font-light tracking-wide text-white/70",
    name: "text-[14px] font-medium text-white",
  },
  requestQr: {
    surface: "flex-col gap-1 rounded-[28px] bg-[#232829] px-6 py-2 ring-1 ring-inset ring-white/[0.08] shimmer-seq shimmer-seq-4",
    prefix: "text-[14px] font-light tracking-wide text-white/70",
    name: "text-[14px] font-medium text-white",
  },
  bank: {
    surface: "flex-col gap-1 rounded-[20px] bg-transparent px-4 py-2 xcannes-fade-border-y",
    prefix: "text-[11px] font-medium tracking-wide text-white/50",
    name: "text-[17px] font-semibold text-white/95",
  },
};

const accentStyles = {
  green: "bg-xcannes-green ring-xcannes-green/20",
  amber: "bg-[#f5a623] ring-[#f5a623]/20",
  bankGreen: "bg-xcannes-green ring-xcannes-green/25",
  bankViolet: "bg-xcannes-violet ring-xcannes-violet/25",
};

export default function DemoAccountPill({
  accountLabel,
  prefix,
  variant = "send",
  accent = "green",
  raised = false,
  mobilePulse = false,
}) {
  const { t } = useTranslation("common");
  const layout = layouts[variant];
  const isInline = variant === "convert";
  const name = String(accountLabel || "").trim() || t("nav_wallet", "Wallet");
  const label = prefix ?? t("moonpay_from_account", "Compte source");
  const caption = <span className={layout.prefix}>{label}</span>;
  const identity = (
    <>
      <span className={`${mobilePulse ? "animate-[wallet-dot-pulse_3.5s_ease-in-out_infinite] will-change-[transform,opacity]" : "wallet-dot-active"} h-2.5 w-2.5 shrink-0 rounded-full ring-4 ${accentStyles[accent]}`} aria-hidden="true" />
      <span className={`min-w-0 truncate ${layout.name}`} title={name}>{name}</span>
    </>
  );

  return (
    <div
      data-demo-account-pill={variant}
      className={`inline-flex max-w-full items-center ${layout.surface} ${raised ? "shadow-[0_4px_12px_rgba(0,0,0,0.4),0_0_8px_rgba(255,255,255,0.12)]" : ""}`}
    >
      {isInline ? (
        <div className="flex min-w-0 items-center gap-2">
          {caption}
          {identity}
        </div>
      ) : (
        <>
          {caption}
          <div className="flex min-w-0 max-w-full items-center gap-2">{identity}</div>
        </>
      )}
    </div>
  );
}
