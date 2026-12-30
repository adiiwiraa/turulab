import { Accordion as BaseAccordion } from "@base-ui/react/accordion";
import { CaretDown } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

export function AccordionRoot({
  className,
  ...props
}: BaseAccordion.Root.Props) {
  return (
    <BaseAccordion.Root
      className={cn(
        "divide-y divide-hairline overflow-hidden rounded-[8px] border border-hairline bg-surface",
        className
      )}
      {...props}
    />
  );
}

export const AccordionItem = BaseAccordion.Item;

export function AccordionTrigger({
  className,
  children,
  ...props
}: BaseAccordion.Trigger.Props) {
  return (
    <BaseAccordion.Header className="m-0">
      <BaseAccordion.Trigger
        className={cn(
          "flex w-full min-h-[48px] items-center justify-between gap-4 px-5 py-3 text-left text-sm font-medium text-ink transition-colors hover:bg-subtle/70 data-[panel-open]:bg-subtle/60 [&[data-panel-open]_svg.acc-caret]:rotate-180",
          className
        )}
        {...props}
      >
        <span className="flex min-w-0 flex-1 items-center gap-2">{children}</span>
        <CaretDown
          size={16}
          className="acc-caret shrink-0 text-muted transition-transform duration-150"
          aria-hidden="true"
        />
      </BaseAccordion.Trigger>
    </BaseAccordion.Header>
  );
}

export function AccordionPanel({
  className,
  children,
  ...props
}: BaseAccordion.Panel.Props) {
  return (
    <BaseAccordion.Panel
      className={cn("border-t border-hairline bg-canvas/40 px-5 py-4", className)}
      {...props}
    >
      {children}
    </BaseAccordion.Panel>
  );
}
