import { forwardRef, type SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const Select = forwardRef<
  HTMLSelectElement,
  SelectHTMLAttributes<HTMLSelectElement>
>(({ className, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      "flex min-h-[44px] sm:min-h-[38px] w-full rounded-[6px] border border-control bg-surface px-3 py-2 text-ink transition-colors disabled:opacity-50",
      className
    )}
    {...props}
  />
));
Select.displayName = "Select";
