import { cn } from "@/lib/utils";

interface BrandLogoProps {
  variant?: "light" | "dark";
  layout?: "stacked" | "horizontal";
  className?: string;
}

/**
 * Emblema arquitetônico oficial da S.Paulo Construtora extraído da
 * identidade visual oficial (casa moderna assimétrica com cobertura inclinada,
 * escadaria escalonada frontal e garagem em balanço).
 */
export function BrandMark({
  variant = "light",
  className,
}: {
  variant?: "light" | "dark";
  className?: string;
}) {
  const src =
    variant === "light"
      ? "/images/logo-mark-light.png"
      : "/images/logo-mark-dark.png";

  return (
    <img
      src={src}
      alt=""
      width={899}
      height={498}
      aria-hidden="true"
      draggable={false}
      className={cn("block h-10 w-auto select-none object-contain", className)}
    />
  );
}

export function BrandLogo({
  variant = "light",
  layout = "horizontal",
  className,
}: BrandLogoProps) {
  if (layout === "stacked") {
    const src =
      variant === "light"
        ? "/images/logo-oficial-light.png"
        : "/images/logo-oficial-dark.png";

    return (
      <div className={cn("inline-flex items-center select-none", className)}>
        <img
          src={src}
          alt="S.Paulo Construtora"
          width={899}
          height={851}
          draggable={false}
          className="block h-28 w-auto object-contain"
        />
      </div>
    );
  }

  const colorClass = variant === "light" ? "text-white" : "text-[#012C50]";
  const subClass =
    variant === "light" ? "text-white/90" : "text-[#012C50]/90";

  return (
    <div
      className={cn(
        "inline-flex items-center gap-3 select-none",
        colorClass,
        className,
      )}
    >
      <BrandMark variant={variant} className="h-10 w-auto shrink-0 sm:h-11" />
      <div className="flex flex-col leading-none">
        <span className="font-display text-[1.6rem] font-extrabold leading-[0.86] tracking-[-0.01em] uppercase">
          S.PAULO
        </span>
        <span
          className={cn(
            "mt-1 font-sans text-[9.5px] font-extrabold tracking-[0.26em] uppercase",
            subClass,
          )}
        >
          CONSTRUTORA
        </span>
      </div>
    </div>
  );
}
