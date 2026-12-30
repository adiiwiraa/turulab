import type { ReactNode } from "react";
import { WarningCircle, Tray } from "@phosphor-icons/react";
import { Button } from "./Button";

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[8px] border border-dashed border-hairline bg-surface px-6 py-12 text-center">
      <Tray size={28} className="mb-3 text-muted" aria-hidden="true" />
      <h3 className="text-sm font-semibold text-ink">{title}</h3>
      <p className="mt-1.5 max-w-md text-xs text-muted leading-relaxed">
        {description}
      </p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function ErrorState({
  title,
  description,
  retryLabel,
  onRetry,
}: {
  title: string;
  description: string;
  retryLabel?: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-[8px] border border-poor-text/30 bg-poor-bg/60 px-6 py-10 text-center"
    >
      <WarningCircle
        size={28}
        className="mb-3 text-poor-text"
        aria-hidden="true"
      />
      <h3 className="text-sm font-semibold text-poor-text">{title}</h3>
      <p className="mt-1.5 max-w-md text-xs text-ink/85 leading-relaxed">
        {description}
      </p>
      {onRetry && retryLabel ? (
        <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>
          {retryLabel}
        </Button>
      ) : null}
    </div>
  );
}
