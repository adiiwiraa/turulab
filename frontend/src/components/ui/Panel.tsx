import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const Panel = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "rounded-[8px] border border-hairline bg-surface text-ink",
        className
      )}
      {...props}
    />
  )
);
Panel.displayName = "Panel";

export const PanelHeader = forwardRef<
  HTMLDivElement,
  HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "flex flex-col gap-1 border-b border-hairline px-5 py-4",
      className
    )}
    {...props}
  />
));
PanelHeader.displayName = "PanelHeader";

export const PanelTitle = forwardRef<
  HTMLHeadingElement,
  HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn("text-sm font-semibold tracking-tight text-ink", className)}
    {...props}
  />
));
PanelTitle.displayName = "PanelTitle";

export const PanelDescription = forwardRef<
  HTMLParagraphElement,
  HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn("text-xs text-muted leading-relaxed", className)}
    {...props}
  />
));
PanelDescription.displayName = "PanelDescription";

export const PanelContent = forwardRef<
  HTMLDivElement,
  HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("p-5", className)} {...props} />
));
PanelContent.displayName = "PanelContent";
