export function OrbitMark({
  className = "h-8 w-8",
  bordered = false,
}: {
  className?: string;
  bordered?: boolean;
}) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-[10px] bg-[#202310] text-white ${
        bordered ? "ring-1 ring-white/15" : ""
      } ${className}`}
    >
      <svg
        viewBox="0 0 36 36"
        className="h-[68%] w-[68%]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Inner orbital sphere */}
        <circle cx="18" cy="18" r="10.2" stroke="currentColor" strokeWidth="2.3" />
        {/* Tilted orbital ellipse ring */}
        <ellipse
          cx="18"
          cy="18"
          rx="15.2"
          ry="5.8"
          transform="rotate(38 18 18)"
          stroke="currentColor"
          strokeWidth="2.3"
        />
      </svg>
    </span>
  );
}

export function OrbitLogo({
  surface = "light",
  size = "md",
}: {
  surface?: "light" | "dark";
  size?: "sm" | "md" | "lg";
}) {
  const iconClass =
    size === "sm"
      ? "h-7 w-7 rounded-[8px]"
      : size === "lg"
        ? "h-10 w-10 rounded-[12px]"
        : "h-8 w-8 rounded-[10px]";

  const textClass =
    size === "sm"
      ? "text-[15px]"
      : size === "lg"
        ? "text-[22px]"
        : "text-[17px]";

  const colorClass = surface === "dark" ? "text-white" : "text-[#202310]";

  return (
    <span className="inline-flex items-center gap-2.5">
      <OrbitMark className={iconClass} bordered={surface === "dark"} />
      <span
        className={`font-display font-bold tracking-[-0.03em] leading-none ${textClass} ${colorClass}`}
      >
        OrbitAI
      </span>
    </span>
  );
}
