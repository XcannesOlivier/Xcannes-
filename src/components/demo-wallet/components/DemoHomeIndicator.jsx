export default function DemoHomeIndicator({ subdued = false }) {
  return (
    <div
      data-demo-home-indicator
      className="pointer-events-none absolute bottom-[max(env(safe-area-inset-bottom),10px)] left-1/2 z-20 -translate-x-1/2"
      aria-hidden="true"
    >
      <span className={`block h-1.5 w-36 rounded-full ${subdued ? "bg-white/50" : "bg-white/80"}`} />
    </div>
  );
}
