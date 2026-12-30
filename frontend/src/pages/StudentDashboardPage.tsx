import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import {
  PlusCircle,
  MoonStars,
  ChartLineUp,
  ClipboardText,
  TrendDown,
} from "@phosphor-icons/react";
import { api } from "@/lib/api";
import { AdvancedToggle } from "@/components/shared/Controls";
import { AssessmentResultView } from "@/components/assessment/AssessmentResultView";
import { SleepTrendChart } from "@/components/charts/SleepTrendChart";
import { Badge } from "@/components/ui/Badge";
import { Panel, PanelContent, PanelHeader, PanelTitle } from "@/components/ui/Panel";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/DataState";
import { formatDate, formatPercent } from "@/lib/utils";

export function StudentDashboardPage() {
  const { t, i18n } = useTranslation();
  const [advanced, setAdvanced] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["my-assessments"],
    queryFn: api.getMyAssessments,
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-64" />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <ErrorState
        title="Could not load assessment history"
        description={error instanceof Error ? error.message : "Backend unavailable."}
        retryLabel={t("common.retry")}
        onRetry={() => void refetch()}
      />
    );
  }

  const activeRecord =
    data.items.find((item) => item.id === selectedId) ?? data.items[0] ?? null;

  const trendPoints = [...data.items]
    .reverse()
    .map((item) => ({
      date: formatDate(item.created_at, i18n.language),
      score: item.result.global_psqi_score,
    }));

  const delta = data.summary.score_delta_vs_previous;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-hairline pb-5">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            {t("dashboard.title")}
          </h1>
          <p className="text-sm text-muted">{t("dashboard.subtitle")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {activeRecord ? (
            <AdvancedToggle
              id="dashboard-advanced-toggle"
              checked={advanced}
              onCheckedChange={setAdvanced}
            />
          ) : null}
          <Link
            to="/assessment"
            className="inline-flex min-h-[40px] items-center gap-2 rounded-[6px] bg-accent px-4 text-sm font-medium text-accent-foreground hover:opacity-90"
          >
            <PlusCircle size={16} aria-hidden="true" />
            {t("results.startAssessment")}
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[8px] border border-hairline bg-hairline md:grid-cols-4">
        <div className="bg-surface p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-muted">{t("dashboard.kpiLatest")}</p>
            <MoonStars size={18} weight="duotone" className="text-accent" aria-hidden="true" />
          </div>
          <p className="font-data mt-1.5 text-2xl font-semibold text-ink">
            {data.summary.latest_global_score ?? "-"}
          </p>
        </div>
        <div className="bg-surface p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-muted">{t("dashboard.kpiAverage")}</p>
            <ChartLineUp size={18} weight="duotone" className="text-teal" aria-hidden="true" />
          </div>
          <p className="font-data mt-1.5 text-2xl font-semibold text-ink">
            {data.summary.average_global_score ?? "-"}
          </p>
        </div>
        <div className="bg-surface p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-muted">{t("dashboard.kpiTotal")}</p>
            <ClipboardText size={18} weight="duotone" className="text-warm-text" aria-hidden="true" />
          </div>
          <p className="font-data mt-1.5 text-2xl font-semibold text-ink">
            {data.summary.total_assessments}
          </p>
        </div>
        <div className="bg-surface p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-muted">{t("dashboard.kpiDelta")}</p>
            <TrendDown size={18} weight="duotone" className="text-teal" aria-hidden="true" />
          </div>
          <p
            className={`font-data mt-1.5 text-2xl font-semibold ${
              delta === null
                ? "text-muted"
                : delta < 0
                ? "text-good-text"
                : delta > 0
                ? "text-poor-text"
                : "text-ink"
            }`}
          >
            {delta === null ? "-" : `${delta > 0 ? "+" : ""}${delta}`}
          </p>
        </div>
      </div>

      {!activeRecord ? (
        <EmptyState
          title={t("dashboard.emptyTitle")}
          description={t("dashboard.emptyDesc")}
          action={
            <Link
              to="/assessment"
              className="inline-flex min-h-[44px] items-center rounded-[6px] bg-accent px-5 text-sm font-medium text-accent-foreground"
            >
              {t("results.startAssessment")}
            </Link>
          }
        />
      ) : (
        <>
          <Panel>
            <PanelHeader>
              <PanelTitle>{t("dashboard.trendTitle")}</PanelTitle>
            </PanelHeader>
            <PanelContent>
              {trendPoints.length >= 2 ? (
                <SleepTrendChart points={trendPoints} height={240} />
              ) : (
                <p className="py-6 text-center text-xs text-muted">
                  {t("dashboard.trendNeedMore")}
                </p>
              )}
            </PanelContent>
          </Panel>

          <AssessmentResultView result={activeRecord.result} advanced={advanced} />

          <Panel>
            <PanelHeader>
              <PanelTitle>{t("dashboard.historyTitle")}</PanelTitle>
            </PanelHeader>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-hairline bg-subtle text-muted">
                  <tr>
                    <th className="px-5 py-2.5 font-medium">{t("dashboard.historyColDate")}</th>
                    <th className="px-5 py-2.5 font-medium text-right">{t("dashboard.historyColScore")}</th>
                    {advanced ? (
                      <>
                        <th className="px-5 py-2.5 font-medium">{t("dashboard.historyColClinical")}</th>
                        <th className="px-5 py-2.5 font-medium">{t("dashboard.historyColMl")}</th>
                        <th className="px-5 py-2.5 font-medium text-right">{t("dashboard.historyColProb")}</th>
                      </>
                    ) : (
                      <th className="px-5 py-2.5 font-medium">{t("dashboard.historyColStatus")}</th>
                    )}
                    <th className="px-5 py-2.5 font-medium">{t("dashboard.historyColTop")}</th>
                    <th className="px-5 py-2.5 font-medium text-right">{t("common.actions")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  {data.items.map((item) => {
                    const isSelected = item.id === activeRecord.id;
                    return (
                      <tr
                        key={item.id}
                        className={isSelected ? "bg-accent/6" : "hover:bg-subtle/40"}
                      >
                        <td className="px-5 py-2.5 text-ink whitespace-nowrap">
                          {formatDate(item.created_at, i18n.language, true)}
                        </td>
                        <td className="font-data px-5 py-2.5 text-right font-semibold text-ink">
                          {item.result.global_psqi_score} / 21
                        </td>
                        {advanced ? (
                          <>
                            <td className="px-5 py-2.5">
                              <Badge variant={item.result.clinical_result === "Baik" ? "good" : "poor"}>
                                {item.result.clinical_result === "Baik" ? t("common.good") : t("common.poor")}
                              </Badge>
                            </td>
                            <td className="px-5 py-2.5">
                              <Badge variant={item.result.predicted_result === "Baik" ? "good" : "poor"}>
                                {item.result.predicted_result === "Baik" ? t("common.good") : t("common.poor")}
                              </Badge>
                            </td>
                            <td className="font-data px-5 py-2.5 text-right text-muted">
                              {formatPercent(item.result.probabilities.poor, 1)}
                            </td>
                          </>
                        ) : (
                          <td className="px-5 py-2.5">
                            <Badge variant={item.result.clinical_result === "Baik" ? "good" : "poor"}>
                              {item.result.clinical_result === "Baik" ? t("common.good") : t("common.poor")}
                            </Badge>
                          </td>
                        )}
                        <td className="font-data px-5 py-2.5 text-muted">
                          {item.result.highest_score_components.join(", ") || "-"}
                        </td>
                        <td className="px-5 py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedId(item.id);
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                            className="text-xs font-semibold text-accent hover:underline"
                          >
                            {t("dashboard.inspect")}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Panel>
        </>
      )}
    </div>
  );
}
