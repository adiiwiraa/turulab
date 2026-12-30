import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api } from "@/lib/api";
import { AssessmentResultView } from "@/components/assessment/AssessmentResultView";
import { AdvancedToggle } from "@/components/shared/Controls";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/DataState";
import type { AssessmentRecord } from "@/types/api";

export function ResultsPage() {
  const { t } = useTranslation();
  const location = useLocation();
  const stateRecord = (location.state as { record?: AssessmentRecord } | null)?.record;
  const [advanced, setAdvanced] = useState(false);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["my-assessments"],
    queryFn: api.getMyAssessments,
    enabled: !stateRecord,
  });

  const record = stateRecord ?? data?.items[0] ?? null;

  if (!stateRecord && isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }

  if (!stateRecord && isError) {
    return (
      <ErrorState
        title="Could not load latest result"
        description={error instanceof Error ? error.message : "Backend unavailable."}
        retryLabel={t("common.retry")}
        onRetry={() => void refetch()}
      />
    );
  }

  if (!record) {
    return (
      <EmptyState
        title={t("results.emptyTitle")}
        description={t("results.emptyDesc")}
        action={
          <Link
            to="/assessment"
            className="inline-flex min-h-[44px] items-center rounded-[6px] bg-accent px-5 text-sm font-medium text-accent-foreground"
          >
            {t("results.startAssessment")}
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-hairline pb-5">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            {t("results.pageTitle")}
          </h1>
          <p className="text-sm text-muted">{t("results.pageSubtitle")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <AdvancedToggle
            id="results-advanced-toggle"
            checked={advanced}
            onCheckedChange={setAdvanced}
          />
          <Link
            to="/dashboard"
            className="inline-flex min-h-[40px] items-center rounded-[6px] border border-control bg-surface px-4 text-sm font-medium text-ink hover:bg-subtle"
          >
            {t("results.backToDashboard")}
          </Link>
          <Link
            to="/assessment"
            className="inline-flex min-h-[40px] items-center rounded-[6px] bg-accent px-4 text-sm font-medium text-accent-foreground hover:opacity-90"
          >
            {t("results.retake")}
          </Link>
        </div>
      </div>

      <AssessmentResultView result={record.result} advanced={advanced} />
    </div>
  );
}
