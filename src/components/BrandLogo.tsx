import { cn } from "@/lib/utils";

interface BrandLogoProps {
  variant?: "light" | "dark";
  layout?: "stacked" | "horizontal";
  className?: string;
}

/**
 * Vector emblem modeled after S.Paulo Construtora's physical 3D acrylic office sign:
 * asymmetric modern slanted-roof house, double-height vertical glazing,
 * cantilevered right carport, and bold stepped architectural baseline.
 */
export function BrandMark({
  className,
  color = "currentColor",
}: {
  className?: string;
  color?: string;
}) {
  return (
    <svg
      viewBox="0 0 180 86"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Main slanted gable roof */}
      <path d="M18 39L103 6L150 31L146 39L102 18L22 47L18 39Z" fill={color} />
      {/* Roof ridge highlight bevel */}
      <path d="M22 47L102 18L102 23L27 50L22 47Z" fill={color} opacity="0.65" />

      {/* Right cantilevered porch / carport roof */}
      <path d="M119 42L166 42L163 48L119 48V42Z" fill={color} />
      <rect x="131" y="48" width="4.5" height="22" fill={color} />
      <rect x="150" y="48" width="4.5" height="22" fill={color} />

      {/* Left lower wing wall */}
      <path d="M26 48H68V70H26V48Z" stroke={color} strokeWidth="4" />
      {/* Left wing vertical windows */}
      <rect x="33" y="54" width="6" height="14" fill={color} />
      <rect x="43" y="54" width="6" height="14" fill={color} />
      <rect x="53" y="54" width="8" height="14" fill={color} />

      {/* Upper left clerestory block */}
      <path d="M40 40L92 22V44H40V40Z" stroke={color} strokeWidth="3.5" />
      <rect x="56" y="34" width="12" height="7" fill={color} />
      <rect x="73" y="29" width="12" height="12" fill={color} />

      {/* Central double-height core */}
      <rect x="68" y="44" width="54" height="26" stroke={color} strokeWidth="4" />
      <rect x="92" y="21" width="4.5" height="49" fill={color} />
      {/* Vertical mullions */}
      <rect x="76" y="49" width="3" height="19" fill={color} />
      <rect x="83" y="49" width="3" height="19" fill={color} />
      <rect x="103" y="27" width="4" height="41" fill={color} />
      <rect x="112" y="32" width="3.5" height="36" fill={color} />

      {/* Stepped architectural baseline */}
      <path d="M10 73C56 69 124 69 170 73V78H10V73Z" fill={color} />
      <rect x="24" y="80" width="132" height="2.5" fill={color} opacity="0.5" />
    </svg>
  );
}

export function BrandLogo({
  variant = "light",
  layout = "horizontal",
  className,
}: BrandLogoProps) {
  const colorClass = variant === "light" ? "text-white" : "text-[#0D2B5B]";
  const subClass =
    variant === "light" ? "text-[#93C5FD]" : "text-[#10438F]";

  if (layout === "stacked") {
    return (
      <div
        className={cn(
          "inline-flex flex-col items-center select-none",
          colorClass,
          className,
        )}
      >
        <span className="font-display text-3xl font-extrabold leading-[0.82] tracking-[-0.02em] uppercase">
          S.PAULO
        </span>
        <BrandMark className="my-1 h-12 w-auto" />
        <span className="font-sans text-[10px] font-extrabold tracking-[0.34em] uppercase">
          CONSTRUTORA
        </span>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "inline-flex items-center gap-3 select-none",
        colorClass,
        className,
      )}
    >
      <BrandMark className="h-9 w-auto shrink-0" />
      <div className="flex flex-col leading-none">
        <span className="font-display text-[1.45rem] font-extrabold tracking-[0.01em] uppercase leading-[0.9]">
          S.PAULO
        </span>
        <span
          className={cn(
            "mt-1 font-sans text-[9px] font-bold tracking-[0.29em] uppercase",
            subClass,
          )}
        >
          CONSTRUTORA
        </span>
      </div>
    </div>
  );
}
