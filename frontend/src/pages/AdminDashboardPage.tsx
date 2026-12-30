import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { UsersThree, ClipboardText, Warning, Gauge } from "@phosphor-icons/react";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/Badge";
import { AdvancedToggle } from "@/components/shared/Controls";
import { CohortBarChart } from "@/components/charts/CohortBarChart";
import { CorrelationHeatmapChart } from "@/components/charts/CorrelationHeatmapChart";
import { DurationEfficiencyScatterChart } from "@/components/charts/DurationEfficiencyScatterChart";
import { ComponentProfileChart } from "@/components/charts/ComponentProfileChart";
import { Panel, PanelContent, PanelHeader, PanelTitle } from "@/components/ui/Panel";
import { Select } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/DataState";
import { Button } from "@/components/ui/Button";
import { getAcademicYearOptions, getCohortYearOptions, cn } from "@/lib/utils";
import type { AnalyticsFilterParams, ComponentCode } from "@/types/api";

const ACADEMIC_YEARS = getAcademicYearOptions();
const CALENDAR_YEARS = getCohortYearOptions();

export function AdminDashboardPage() {
  const { t } = useTranslation();
  const [advanced, setAdvanced] = useState(false);
  const [filterMode, setFilterMode] = useState<"all" | "academic" | "calendar">("all");
  const [academicYear, setAcademicYear] = useState("");
  const [semester, setSemester] = useState<"" | "Ganjil" | "Genap">("");
  const [calendarYear, setCalendarYear] = useState("");
  const [calendarMonth, setCalendarMonth] = useState("");

  const params: AnalyticsFilterParams = {
    filter_mode: filterMode,
    academic_year: filterMode === "academic" && academicYear ? academicYear : undefined,
    semester: filterMode === "academic" && semester ? semester : undefined,
    years: filterMode === "calendar" && calendarYear ? calendarYear : undefined,
    months: filterMode === "calendar" && calendarMonth ? calendarMonth : undefined,
  };

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["admin-analytics", params],
    queryFn: () => api.getAdminAnalytics(params),
  });

  const resetFilters = () => {
    setFilterMode("all");
    setAcademicYear("");
    setSemester("");
    setCalendarYear("");
    setCalendarMonth("");
  };

  const componentLabels: Record<ComponentCode, string> = {
    C1: t("components.C1.short"),
    C2: t("components.C2.short"),
    C3: t("components.C3.short"),
    C4: t("components.C4.short"),
    C5: t("components.C5.short"),
    C6: t("components.C6.short"),
    C7: t("components.C7.short"),
  };

  const avgScoreMap = data
    ? data.component_averages.reduce<Record<ComponentCode, number>>(
        (acc, item) => {
          acc[item.component] = item.mean;
          return acc;
        },
        { C1: 0, C2: 0, C3: 0, C4: 0, C5: 0, C6: 0, C7: 0 }
      )
    : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-hairline pb-5">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            {t("admin.title")}
          </h1>
          <p className="text-sm text-muted">{t("admin.subtitle")}</p>
        </div>
        <AdvancedToggle
          id="admin-advanced-toggle"
          checked={advanced}
          onCheckedChange={setAdvanced}
        />
      </div>

      <Panel>
        <PanelContent className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-[6px] border border-hairline bg-subtle p-0.5">
            {(["all", "academic", "calendar"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setFilterMode(mode)}
                className={cn(
                  "min-h-[34px] rounded-[4px] px-3 text-xs font-medium",
                  filterMode === mode
                    ? "bg-surface text-ink border border-hairline"
                    : "text-muted hover:text-ink"
                )}
              >
                {mode === "all"
                  ? t("admin.modeAll")
                  : mode === "academic"
                  ? t("admin.modeAcademic")
                  : t("admin.modeCalendar")}
              </button>
            ))}
          </div>

          {filterMode === "academic" ? (
            <>
              <Select
                aria-label={t("admin.academicYear")}
                value={academicYear}
                onChange={(e) => {
                  setAcademicYear(e.target.value);
                  if (!e.target.value) setSemester("");
                }}
                className="w-40"
              >
                <option value="">{t("admin.academicYear")}</option>
                {ACADEMIC_YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </Select>
              <Select
                aria-label={t("admin.semester")}
                value={semester}
                onChange={(e) => setSemester(e.target.value as "" | "Ganjil" | "Genap")}
                disabled={!academicYear}
                className="w-44"
              >
                <option value="">{t("common.all")}</option>
                <option value="Ganjil">{t("admin.semesterOdd")}</option>
                <option value="Genap">{t("admin.semesterEven")}</option>
              </Select>
            </>
          ) : null}

          {filterMode === "calendar" ? (
            <>
              <Select
                aria-label={t("admin.calendarYear")}
                value={calendarYear}
                onChange={(e) => setCalendarYear(e.target.value)}
                className="w-36"
              >
                <option value="">{t("admin.allYears")}</option>
                {CALENDAR_YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </Select>
              <Select
                aria-label={t("admin.calendarMonth")}
                value={calendarMonth}
                onChange={(e) => setCalendarMonth(e.target.value)}
                className="w-36"
              >
                <option value="">{t("admin.allMonths")}</option>
                {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                  <option key={m} value={m}>
                    {String(m).padStart(2, "0")}
                  </option>
                ))}
              </Select>
            </>
          ) : null}

          {filterMode !== "all" ? (
            <Button variant="ghost" size="sm" onClick={resetFilters}>
              {t("admin.resetFilters")}
            </Button>
          ) : null}

          {data ? (
            <span className="ml-auto text-xs text-muted">
              {data.kpis.period_label}
            </span>
          ) : null}
        </PanelContent>
      </Panel>

      {isLoading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
          <Skeleton className="h-80 w-full" />
        </div>
      ) : isError || !data ? (
        <ErrorState
          title="Could not load cohort analytics"
          description={error instanceof Error ? error.message : "Backend unavailable."}
          retryLabel={t("common.retry")}
          onRetry={() => void refetch()}
        />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[8px] border border-hairline bg-hairline md:grid-cols-4">
            <div className="bg-surface p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-muted">{t("admin.kpiStudents")}</p>
                <UsersThree size={18} weight="duotone" className="text-accent" aria-hidden="true" />
              </div>
              <p className="font-data mt-1.5 text-2xl font-semibold text-ink">
                {data.kpis.total_students}
              </p>
            </div>
            <div className="bg-surface p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-muted">{t("admin.kpiAssessments")}</p>
                <ClipboardText size={18} weight="duotone" className="text-teal" aria-hidden="true" />
              </div>
              <p className="font-data mt-1.5 text-2xl font-semibold text-ink">
                {data.kpis.total_assessments}
              </p>
            </div>
            <div className="bg-surface p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-muted">{t("admin.kpiPoorRate")}</p>
                <Warning size={18} weight="duotone" className="text-poor-text" aria-hidden="true" />
              </div>
              <p className="font-data mt-1.5 text-2xl font-semibold text-poor-text">
                {data.kpis.poor_sleep_rate_pct.toFixed(1)}%
              </p>
            </div>
            <div className="bg-surface p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-muted">{t("admin.kpiMeanPsqi")}</p>
                <Gauge size={18} weight="duotone" className="text-warm-text" aria-hidden="true" />
              </div>
              <p className="font-data mt-1.5 text-2xl font-semibold text-ink">
                {data.kpis.mean_global_psqi.toFixed(2)}
              </p>
            </div>
          </div>

          {data.kpis.total_assessments === 0 ? (
            <EmptyState
              title={t("admin.emptyAnalyticsTitle")}
              description={t("admin.emptyAnalyticsDesc")}
              action={
                filterMode !== "all" ? (
                  <Button variant="outline" size="sm" onClick={resetFilters}>
                    {t("admin.resetFilters")}
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <Panel>
                  <PanelHeader>
                    <PanelTitle>{t("admin.chartProgramTitle")}</PanelTitle>
                  </PanelHeader>
                  <PanelContent>
                    <CohortBarChart
                      categories={data.by_program.map((g) => g.group)}
                      good={data.by_program.map((g) => g.good)}
                      poor={data.by_program.map((g) => g.poor)}
                      goodLabel={t("common.good")}
                      poorLabel={t("common.poor")}
                    />
                  </PanelContent>
                </Panel>

                <Panel>
                  <PanelHeader>
                    <PanelTitle>{t("admin.chartCohortTitle")}</PanelTitle>
                  </PanelHeader>
                  <PanelContent>
                    <CohortBarChart
                      categories={data.by_angkatan.map((g) => g.group)}
                      good={data.by_angkatan.map((g) => g.good)}
                      poor={data.by_angkatan.map((g) => g.poor)}
                      goodLabel={t("common.good")}
                      poorLabel={t("common.poor")}
                    />
                  </PanelContent>
                </Panel>

                <Panel>
                  <PanelHeader>
                    <PanelTitle>{t("admin.chartGenderTitle")}</PanelTitle>
                  </PanelHeader>
                  <PanelContent>
                    <CohortBarChart
                      categories={data.by_gender.map((g) => g.group)}
                      good={data.by_gender.map((g) => g.good)}
                      poor={data.by_gender.map((g) => g.poor)}
                      goodLabel={t("common.good")}
                      poorLabel={t("common.poor")}
                      stacked={false}
                    />
                  </PanelContent>
                </Panel>

                <Panel>
                  <PanelHeader>
                    <PanelTitle>{t("admin.chartTrendTitle")}</PanelTitle>
                  </PanelHeader>
                  <PanelContent>
                    <CohortBarChart
                      categories={data.monthly_trend.map((m) => m.period)}
                      good={data.monthly_trend.map((m) => m.good)}
                      poor={data.monthly_trend.map((m) => m.poor)}
                      goodLabel={t("common.good")}
                      poorLabel={t("common.poor")}
                    />
                  </PanelContent>
                </Panel>
              </div>

              {advanced ? (
                <section className="overflow-hidden rounded-[8px] border border-accent/35 bg-surface">
                  <div className="flex items-center gap-2.5 border-b border-accent/20 bg-accent/10 px-5 py-3.5">
                    <Badge variant="warm">{t("common.advanced")}</Badge>
                    <h2 className="text-sm font-semibold text-ink">
                      {t("admin.advancedTitle")}
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 gap-6 bg-canvas/55 p-5 lg:grid-cols-2">
                    <Panel>
                      <PanelHeader>
                        <PanelTitle>{t("admin.chartCorrTitle")}</PanelTitle>
                      </PanelHeader>
                      <PanelContent>
                        <CorrelationHeatmapChart
                          labels={data.correlation_matrix.labels}
                          values={data.correlation_matrix.values}
                          height={340}
                        />
                      </PanelContent>
                    </Panel>

                    <Panel>
                      <PanelHeader>
                        <PanelTitle>{t("admin.chartScatterTitle")}</PanelTitle>
                      </PanelHeader>
                      <PanelContent>
                        <DurationEfficiencyScatterChart
                          points={data.duration_efficiency_scatter}
                          goodLabel={t("common.good")}
                          poorLabel={t("common.poor")}
                          xLabel={t("admin.colDuration")}
                          yLabel={t("admin.colEfficiency")}
                          height={340}
                        />
                      </PanelContent>
                    </Panel>

                    <Panel>
                      <PanelHeader>
                        <PanelTitle>{t("admin.chartCompAvgTitle")}</PanelTitle>
                      </PanelHeader>
                      <PanelContent>
                        {avgScoreMap ? (
                          <ComponentProfileChart
                            scores={avgScoreMap}
                            labels={componentLabels}
                            yourLabel={t("admin.kpiMeanPsqi")}
                            height={280}
                          />
                        ) : null}
                      </PanelContent>
                    </Panel>

                    <Panel>
                      <PanelHeader>
                        <PanelTitle>{t("admin.percentilesTitle")}</PanelTitle>
                      </PanelHeader>
                      <PanelContent className="grid grid-cols-3 gap-3 sm:grid-cols-6">
                        {[
                          { label: "Min", val: data.psqi_percentiles.min },
                          { label: "P25", val: data.psqi_percentiles.p25 },
                          { label: "P50", val: data.psqi_percentiles.p50 },
                          { label: "P75", val: data.psqi_percentiles.p75 },
                          { label: "Max", val: data.psqi_percentiles.max },
                          { label: "Mean", val: data.psqi_percentiles.mean },
                        ].map((p) => (
                          <div
                            key={p.label}
                            className="rounded-[6px] border border-hairline bg-canvas p-3 text-center"
                          >
                            <p className="text-[11px] font-medium text-muted">
                              {p.label}
                            </p>
                            <p className="font-data mt-1 text-lg font-semibold text-ink">
                              {p.val.toFixed(1)}
                            </p>
                          </div>
                        ))}
                      </PanelContent>
                    </Panel>
                  </div>
                </section>
              ) : null}
            </>
          )}
        </>
      )}
    </div>
  );
}
