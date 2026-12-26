import { cn } from "@/lib/utils";

export function SampleBadge({
  label = "Sample Portfolio",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-gold/50 bg-gold-soft px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-navy",
        className
      )}
    >
      {label}
    </span>
  );
}
