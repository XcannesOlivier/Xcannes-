export default function DemoHomeIndicator({
  className = "absolute bottom-[max(env(safe-area-inset-bottom),10px)] left-1/2 z-20 -translate-x-1/2",
  barClassName = "bg-white/20",
  hideOnMobile = false,
}) {
  return (
    <div
      data-demo-home-indicator
      className={`pointer-events-none ${className}${hideOnMobile ? " max-md:hidden" : ""}`}
      aria-hidden="true"
    >
      <span className={`block h-1.5 w-36 rounded-full ${barClassName}`} />
    </div>
  );
}
