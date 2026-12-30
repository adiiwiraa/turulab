import { cn } from "@/lib/utils";

export function BrandMark({
  className,
  showLabel = true,
}: {
  className?: string;
  showLabel?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg
        width="26"
        height="26"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="32" height="32" rx="6" className="fill-accent" />
        <path
          d="M19.8 8.4a7.6 7.6 0 1 0 3.8 13.9 6.4 6.4 0 0 1-3.8-13.9Z"
          className="fill-accent-foreground"
        />
        <path
          d="M7.5 18.5h4.2l1.6-3.2 2.2 5.4 1.8-2.2h7.2"
          stroke="currentColor"
          strokeOpacity="0.65"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-canvas"
        />
      </svg>
      {showLabel ? (
        <span className="text-base font-bold tracking-tight text-ink">
          TuruLab
        </span>
      ) : null}
    </span>
  );
}
