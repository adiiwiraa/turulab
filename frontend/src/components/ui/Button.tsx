import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[6px] text-sm font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-accent text-accent-foreground hover:opacity-90 active:opacity-85",
        secondary:
          "bg-subtle text-ink border border-hairline hover:bg-hairline/60",
        outline:
          "border border-control bg-surface text-ink hover:bg-subtle",
        ghost: "text-ink hover:bg-subtle",
        destructive:
          "bg-destructive text-destructive-foreground hover:opacity-90",
        link: "text-accent underline-offset-4 hover:underline p-0 h-auto min-h-0",
      },
      size: {
        default: "min-h-[44px] sm:min-h-[38px] px-4 py-2",
        sm: "min-h-[40px] sm:min-h-[32px] px-3 py-1.5 text-xs",
        lg: "min-h-[46px] px-5 py-2.5 text-sm font-semibold",
        icon: "min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] p-2",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = "button", ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
