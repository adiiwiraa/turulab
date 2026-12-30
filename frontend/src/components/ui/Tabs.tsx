import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { cn } from "@/lib/utils";

export const TabsRoot = BaseTabs.Root;

export function TabsList({
  className,
  ...props
}: BaseTabs.List.Props) {
  return (
    <BaseTabs.List
      className={cn(
        "inline-flex items-center gap-1 rounded-[6px] border border-hairline bg-subtle p-1",
        className
      )}
      {...props}
    />
  );
}

export function TabsTab({
  className,
  ...props
}: BaseTabs.Tab.Props) {
  return (
    <BaseTabs.Tab
      className={cn(
        "inline-flex min-h-[34px] items-center justify-center gap-1.5 rounded-[4px] px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:text-ink data-[selected]:bg-surface data-[selected]:text-ink data-[selected]:border data-[selected]:border-hairline",
        className
      )}
      {...props}
    />
  );
}

export const TabsPanel = BaseTabs.Panel;
