import { Switch as BaseSwitch } from "@base-ui/react/switch";
import { cn } from "@/lib/utils";

export function Switch({
  checked,
  onCheckedChange,
  id,
  "aria-label": ariaLabel,
  className,
}: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  id?: string;
  "aria-label"?: string;
  className?: string;
}) {
  return (
    <BaseSwitch.Root
      id={id}
      checked={checked}
      onCheckedChange={onCheckedChange}
      aria-label={ariaLabel}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-[6px] border border-control bg-subtle p-0.5 transition-colors data-[checked]:border-accent data-[checked]:bg-accent",
        className
      )}
    >
      <BaseSwitch.Thumb className="block h-4 w-4 rounded-[4px] bg-surface shadow-sm transition-transform data-[checked]:translate-x-5" />
    </BaseSwitch.Root>
  );
}
