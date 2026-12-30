import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Database, Target, ChartBar, Scales } from "@phosphor-icons/react";
import { api } from "@/lib/api";
import { ConfusionMatrixChart } from "@/components/charts/ConfusionMatrixChart";
import { FeatureImportanceChart } from "@/components/charts/FeatureImportanceChart";
import { CorrelationHeatmapChart } from "@/components/charts/CorrelationHeatmapChart";
import {
  Panel,
  PanelContent,
  PanelDescription,
  PanelHeader,
  PanelTitle,
} from "@/components/ui/Panel";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/DataState";
import { cn } from "@/lib/utils";
import type { ComponentCode } from "@/types/api";

export function ModelCardPage() {
  const { t } = useTranslation();
  const [selectedSplit, setSelectedSplit] = useState<"60:40" | "70:30" | "80:20">("70:30");
  const [selectedStage, setSelectedStage] = useState<"default" | "tuned">("tuned");

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["model-card"],
    queryFn: api.getModelCard,
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <ErrorState
          title="Could not load model card"
          description={error instanceof Error ? error.message : "Backend unavailable."}
          retryLabel={t("common.retry")}
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  const componentLabels: Record<ComponentCode, string> = {
    C1: t("components.C1.short"),
    C2: t("components.C2.short"),
    C3: t("components.C3.short"),
    C4: t("components.C4.short"),
    C5: t("components.C5.short"),
    C6: t("components.C6.short"),
    C7: t("components.C7.short"),
  };

  const activeScenario =
    data.scenarios.find(
      (s) => s.split === selectedSplit && s.stage === selectedStage
    ) ?? data.scenarios[0];

  const localizedCmLabels = activeScenario.confusion_matrix.labels.map((l) =>
    l === "Baik" ? t("common.good") : t("common.poor")
  );

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
      <div className="rounded-[8px] bg-twilight px-6 py-6 text-twilight-text space-y-1.5">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {t("model.pageTitle")}
        </h1>
        <p className="max-w-3xl text-sm text-twilight-muted leading-relaxed">
          {t("model.pageSubtitle")}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[8px] border border-hairline bg-hairline md:grid-cols-4">
        <div className="bg-surface p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-muted">{t("model.kpiSamples")}</p>
            <Database size={18} weight="duotone" className="text-accent" aria-hidden="true" />
          </div>
          <p className="font-data mt-1.5 text-2xl font-semibold text-ink">
            {data.dataset.total_samples}
          </p>
        </div>
        <div className="bg-surface p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-muted">{t("model.kpiBestAcc")}</p>
            <Target size={18} weight="duotone" className="text-teal" aria-hidden="true" />
          </div>
          <p className="font-data mt-1.5 text-2xl font-semibold text-teal">
            {(data.validation.test_accuracy * 100).toFixed(2)}%
          </p>
        </div>
        <div className="bg-surface p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-muted">{t("model.kpiTrainAcc")}</p>
            <ChartBar size={18} weight="duotone" className="text-accent" aria-hidden="true" />
          </div>
          <p className="font-data mt-1.5 text-2xl font-semibold text-ink">
            {(data.validation.train_accuracy * 100).toFixed(2)}%
          </p>
        </div>
        <div className="bg-surface p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-muted">{t("model.kpiGap")}</p>
            <Scales size={18} weight="duotone" className="text-warm-text" aria-hidden="true" />
          </div>
          <p className="font-data mt-1.5 text-2xl font-semibold text-warm-text">
            {(data.validation.train_test_gap * 100).toFixed(2)} pp
          </p>
        </div>
      </div>

      <Panel>
        <PanelHeader className="gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <PanelTitle>{t("model.selectorTitle")}</PanelTitle>
            <PanelDescription>
              {t("model.cmTitle", { test: activeScenario.test_samples })}
            </PanelDescription>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-[6px] border border-hairline bg-subtle p-0.5">
              {(["60:40", "70:30", "80:20"] as const).map((split) => (
                <button
                  key={split}
                  type="button"
                  onClick={() => setSelectedSplit(split)}
                  className={cn(
                    "font-data min-h-[32px] rounded-[4px] px-3 text-xs font-medium",
                    selectedSplit === split
                      ? "bg-surface text-ink border border-hairline"
                      : "text-muted hover:text-ink"
                  )}
                >
                  {split}
                </button>
              ))}
            </div>
            <div className="inline-flex rounded-[6px] border border-hairline bg-subtle p-0.5">
              {(["default", "tuned"] as const).map((stage) => (
                <button
                  key={stage}
                  type="button"
                  onClick={() => setSelectedStage(stage)}
                  className={cn(
                    "min-h-[32px] rounded-[4px] px-3 text-xs font-medium",
                    selectedStage === stage
                      ? "bg-surface text-ink border border-hairline"
                      : "text-muted hover:text-ink"
                  )}
                >
                  {stage === "default" ? t("model.stageDefault") : t("model.stageTuned")}
                </button>
              ))}
            </div>
          </div>
        </PanelHeader>
        <PanelContent className="grid grid-cols-1 gap-6 lg:grid-cols-[380px_1fr]">
          <ConfusionMatrixChart
            labels={localizedCmLabels}
            matrix={activeScenario.confusion_matrix.matrix}
            actualLabel={t("model.actualLabel")}
            predictedLabel={t("model.predictedLabel")}
            height={280}
          />
          <div className="space-y-5">
            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
                {t("model.perClassTitle")}
              </h3>
              <div className="overflow-x-auto rounded-[6px] border border-hairline">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-hairline bg-subtle text-muted">
                    <tr>
                      <th className="px-4 py-2 font-medium">{t("model.colClass")}</th>
                      <th className="px-4 py-2 font-medium text-right">{t("model.colPrecision")}</th>
                      <th className="px-4 py-2 font-medium text-right">{t("model.colRecall")}</th>
                      <th className="px-4 py-2 font-medium text-right">{t("model.colF1")}</th>
                      <th className="px-4 py-2 font-medium text-right">{t("model.colSupport")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-hairline">
                    {(["Baik", "Buruk"] as const).map((cls) => {
                      const m = activeScenario.per_class[cls];
                      return (
                        <tr key={cls}>
                          <td className="px-4 py-2.5 font-medium">
                            <Badge variant={cls === "Baik" ? "good" : "poor"}>
                              {cls === "Baik" ? t("common.good") : t("common.poor")}
                            </Badge>
                          </td>
                          <td className="font-data px-4 py-2.5 text-right">{m.precision.toFixed(4)}</td>
                          <td className="font-data px-4 py-2.5 text-right">{m.recall.toFixed(4)}</td>
                          <td className="font-data px-4 py-2.5 text-right">{m.f1_score.toFixed(4)}</td>
                          <td className="font-data px-4 py-2.5 text-right">{m.support}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-[6px] border border-hairline bg-canvas p-4 space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">
                {t("model.bestParamsTitle")}
              </h3>
              {activeScenario.best_params ? (
                <div className="flex flex-wrap gap-2">
                  {Object.entries(activeScenario.best_params).map(([k, v]) => (
                    <span
                      key={k}
                      className="font-data rounded-[4px] border border-hairline bg-surface px-2.5 py-1 text-xs text-ink"
                    >
                      {k}={v}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted">{t("model.defaultParamsNote")}</p>
              )}
            </div>
          </div>
        </PanelContent>
      </Panel>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Panel>
          <PanelHeader>
            <PanelTitle>{t("model.importanceTitle")}</PanelTitle>
          </PanelHeader>
          <PanelContent>
            <FeatureImportanceChart
              items={data.feature_importances}
              labels={componentLabels}
              height={320}
            />
          </PanelContent>
        </Panel>

        <Panel>
          <PanelHeader>
            <PanelTitle>{t("model.correlationTitle")}</PanelTitle>
          </PanelHeader>
          <PanelContent>
            <CorrelationHeatmapChart
              labels={data.correlation_matrix.labels}
              values={data.correlation_matrix.values}
              height={320}
            />
          </PanelContent>
        </Panel>
      </div>

      <Panel>
        <PanelHeader>
          <PanelTitle>{t("model.comparisonTitle")}</PanelTitle>
        </PanelHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-hairline bg-subtle text-muted">
              <tr>
                <th className="px-5 py-2.5 font-medium">{t("model.colSplit")}</th>
                <th className="px-5 py-2.5 font-medium">{t("model.colStage")}</th>
                <th className="px-5 py-2.5 font-medium text-right">{t("model.colSamples")}</th>
                <th className="px-5 py-2.5 font-medium text-right">{t("model.colAccuracy")}</th>
                <th className="px-5 py-2.5 font-medium text-right">{t("model.colPrecision")}</th>
                <th className="px-5 py-2.5 font-medium text-right">{t("model.colRecall")}</th>
                <th className="px-5 py-2.5 font-medium text-right">{t("model.colF1")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {data.scenarios.map((s) => {
                const isSelected =
                  s.split === data.validation.selected_split &&
                  s.stage === data.validation.selected_stage;
                return (
                  <tr
                    key={`${s.split}-${s.stage}`}
                    className={cn(isSelected && "bg-accent/6")}
                  >
                    <td className="font-data px-5 py-2.5 font-medium text-ink">
                      {s.split}
                    </td>
                    <td className="px-5 py-2.5">
                      <Badge variant={isSelected ? "accent" : "neutral"}>
                        {s.stage === "default"
                          ? t("model.stageDefault")
                          : t("model.stageTuned")}
                      </Badge>
                    </td>
                    <td className="font-data px-5 py-2.5 text-right text-muted">
                      {s.train_samples}/{s.test_samples}
                    </td>
                    <td className="font-data px-5 py-2.5 text-right font-semibold text-ink">
                      {s.accuracy.toFixed(4)}
                    </td>
                    <td className="font-data px-5 py-2.5 text-right">
                      {s.precision_weighted.toFixed(4)}
                    </td>
                    <td className="font-data px-5 py-2.5 text-right">
                      {s.recall_weighted.toFixed(4)}
                    </td>
                    <td className="font-data px-5 py-2.5 text-right">
                      {s.f1_weighted.toFixed(4)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Panel>
          <PanelHeader>
            <PanelTitle>{t("model.cohortTitle")}</PanelTitle>
          </PanelHeader>
          <PanelContent className="grid grid-cols-2 gap-6 text-xs">
            {[
              { title: t("model.cohortClass"), map: data.dataset.class_distribution },
              { title: t("model.cohortGender"), map: data.dataset.gender_distribution },
              { title: t("model.cohortProgram"), map: data.dataset.program_distribution },
              { title: t("model.cohortYear"), map: data.dataset.angkatan_distribution },
            ].map((group) => (
              <div key={group.title} className="space-y-1.5">
                <p className="font-semibold text-ink">{group.title}</p>
                <div className="divide-y divide-hairline">
                  {Object.entries(group.map).map(([k, v]) => {
                    const label =
                      k === "Baik"
                        ? t("common.good")
                        : k === "Buruk"
                        ? t("common.poor")
                        : k === "Laki-laki"
                        ? t("auth.male")
                        : k === "Perempuan"
                        ? t("auth.female")
                        : k;
                    return (
                      <div key={k} className="flex justify-between gap-2 py-1 text-muted">
                        <span className="truncate">{label}</span>
                        <span className="font-data font-medium text-ink">{v}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </PanelContent>
        </Panel>

        <Panel>
          <PanelHeader>
            <PanelTitle>{t("model.limitationsTitle")}</PanelTitle>
          </PanelHeader>
          <PanelContent>
            {(() => {
              const selectedScenario =
                data.scenarios.find(
                  (s) =>
                    s.split === data.validation.selected_split &&
                    s.stage === data.validation.selected_stage
                ) ?? activeScenario;
              const testN = selectedScenario.test_samples;
              const step = (100 / testN).toFixed(1);
              const poor = data.dataset.class_distribution.Buruk ?? 0;
              const good = data.dataset.class_distribution.Baik ?? 0;
              const items = [
                t("model.limitationsList.0", {
                  n: data.dataset.total_samples,
                  testN,
                  step,
                }),
                t("model.limitationsList.1"),
                t("model.limitationsList.2", { poor, good }),
                t("model.limitationsList.3", {
                  train: data.validation.train_accuracy.toFixed(4),
                  test: data.validation.test_accuracy.toFixed(4),
                  split: data.validation.selected_split,
                }),
              ];
              return (
                <ul className="space-y-3 text-xs text-muted leading-relaxed">
                  {items.map((item, idx) => (
                    <li key={idx} className="flex gap-2.5">
                      <span className="font-data mt-0.5 text-ink">{idx + 1}.</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              );
            })()}
          </PanelContent>
        </Panel>
      </div>
    </div>
  );
}
