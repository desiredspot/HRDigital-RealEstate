export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className={`text-[26px] font-semibold tracking-tight whitespace-nowrap ${light ? "text-white" : "text-ink"}`}>
      HRDigital<span className={light ? "text-white/60" : "text-muted"}>-Estates</span>
    </span>
  );
}
