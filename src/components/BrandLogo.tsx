import { cn } from "@/lib/utils";

interface BrandLogoProps {
  variant?: "light" | "dark";
  showTagline?: boolean;
  className?: string;
}

export function BrandLogo({
  variant = "dark",
  showTagline = false,
  className,
}: BrandLogoProps) {
  const primaryText = variant === "light" ? "text-white" : "text-navy";
  const secondaryText = variant === "light" ? "text-gold-light" : "text-gold-dark";
  const arcColor = variant === "light" ? "#DAC08E" : "#C7A66A";
  const frameBg = variant === "light" ? "rgba(199,166,106,0.12)" : "#101C35";

  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <svg
        width="40"
        height="40"
        viewBox="0 0 44 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect x="2" y="2" width="40" height="40" rx="12" fill={frameBg} stroke={arcColor} strokeWidth="1.2" />
        {/* Meridian compass arc */}
        <circle cx="22" cy="22" r="13.5" stroke={arcColor} strokeOpacity="0.45" strokeWidth="1" strokeDasharray="2.5 2.5" />
        {/* Stylized architectural A */}
        <path
          d="M15.5 31L22 12.5L28.5 31"
          stroke={arcColor}
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Sweeping flight path arc */}
        <path
          d="M12.5 25.5C17.5 21.8 25.2 20.6 31.8 21.6"
          stroke="#4BB8B5"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <circle cx="32.2" cy="21.6" r="1.6" fill="#4BB8B5" />
        {/* North compass point */}
        <circle cx="22" cy="9.2" r="1.2" fill={arcColor} />
      </svg>
      <span className="flex flex-col leading-none">
        <span className={cn("font-serif text-[17px] font-semibold tracking-wide sm:text-lg", primaryText)}>
          Ali Travels &amp; Tours
        </span>
        {showTagline ? (
          <span className={cn("mt-1 text-[10px] font-medium uppercase tracking-[0.2em]", secondaryText)}>
            Your Journey, Our Passion
          </span>
        ) : null}
      </span>
    </span>
  );
}
