import { useTranslation } from "react-i18next";
import { CheckCircle, Warning, BookOpen } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/Badge";
import {
  Panel,
  PanelContent,
  PanelDescription,
  PanelHeader,
  PanelTitle,
} from "@/components/ui/Panel";
import {
  AccordionItem,
  AccordionPanel,
  AccordionRoot,
  AccordionTrigger,
} from "@/components/ui/Accordion";
import { PSQIGaugeChart } from "@/components/charts/PSQIGaugeChart";
import { ComponentProfileChart } from "@/components/charts/ComponentProfileChart";
import { FeatureContributionChart } from "@/components/charts/FeatureContributionChart";
import { RECOMMENDATIONS } from "@/data/recommendations";
import { COMPONENT_CODES, formatPercent } from "@/lib/utils";
import type { ComponentCode, PredictionResult } from "@/types/api";

export function AssessmentResultView({
  result,
  advanced,
}: {
  result: PredictionResult;
  advanced: boolean;
}) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === "en" ? "en" : "id";

  const labels: Record<ComponentCode, string> = {
    C1: t("components.C1.short"),
    C2: t("components.C2.short"),
    C3: t("components.C3.short"),
    C4: t("components.C4.short"),
    C5: t("components.C5.short"),
    C6: t("components.C6.short"),
    C7: t("components.C7.short"),
  };

  const fullNames: Record<ComponentCode, string> = {
    C1: t("components.C1.name"),
    C2: t("components.C2.name"),
    C3: t("components.C3.name"),
    C4: t("components.C4.name"),
    C5: t("components.C5.name"),
    C6: t("components.C6.name"),
    C7: t("components.C7.name"),
  };

  const isClinicalPoor = result.clinical_result === "Buruk";
  const isMlPoor = result.predicted_result === "Buruk";
  const priorityCodes = result.highest_score_components;

  const auditRows = [
    { code: "C1" as ComponentCode, rule: result.audit.c1_rule, score: result.scores.C1 },
    { code: "C2" as ComponentCode, rule: result.audit.c2_rule, score: result.scores.C2 },
    { code: "C3" as ComponentCode, rule: result.audit.c3_rule, score: result.scores.C3 },
    { code: "C4" as ComponentCode, rule: result.audit.c4_rule, score: result.scores.C4 },
    { code: "C5" as ComponentCode, rule: result.audit.c5_rule, score: result.scores.C5 },
    { code: "C6" as ComponentCode, rule: result.audit.c6_rule, score: result.scores.C6 },
    { code: "C7" as ComponentCode, rule: result.audit.c7_rule, score: result.scores.C7 },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[340px_1fr]">
        <Panel>
          <PanelHeader>
            <PanelTitle>{t("results.globalScore")}</PanelTitle>
            <PanelDescription>{t("results.clinicalCutoff")}</PanelDescription>
          </PanelHeader>
          <PanelContent className="pt-2 space-y-4">
            <PSQIGaugeChart
              score={result.global_psqi_score}
              label={
                isClinicalPoor ? t("common.poorQuality") : t("common.goodQuality")
              }
            />
            <div className="space-y-2.5 border-t border-hairline pt-4">
              {advanced ? (
                <>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted">{t("results.clinicalLabel")}</span>
                    <Badge variant={isClinicalPoor ? "poor" : "good"}>
                      {isClinicalPoor ? (
                        <Warning size={13} weight="fill" aria-hidden="true" />
                      ) : (
                        <CheckCircle size={13} weight="fill" aria-hidden="true" />
                      )}
                      {isClinicalPoor ? t("common.poor") : t("common.good")}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted">{t("results.mlLabel")}</span>
                    <Badge variant={isMlPoor ? "poor" : "good"}>
                      {isMlPoor ? (
                        <Warning size={13} weight="fill" aria-hidden="true" />
                      ) : (
                        <CheckCircle size={13} weight="fill" aria-hidden="true" />
                      )}
                      {isMlPoor ? t("common.poor") : t("common.good")}
                    </Badge>
                  </div>
                </>
              ) : (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted">{t("results.sleepStatusLabel")}</span>
                  <Badge variant={isClinicalPoor ? "poor" : "good"}>
                    {isClinicalPoor ? (
                      <Warning size={13} weight="fill" aria-hidden="true" />
                    ) : (
                      <CheckCircle size={13} weight="fill" aria-hidden="true" />
                    )}
                    {isClinicalPoor ? t("common.poor") : t("common.good")}
                  </Badge>
                </div>
              )}
              <div className="pt-1">
                <p className="text-xs text-muted leading-relaxed">
                  {t("results.highestComponentTitle")}:{" "}
                  {priorityCodes.length > 0 ? (
                    <span className="font-data font-semibold text-ink">
                      {priorityCodes.join(", ")} ({result.highest_score_value}/3)
                    </span>
                  ) : (
                    <span className="text-ink">
                      {t("results.noElevatedComponent")}
                    </span>
                  )}
                </p>
              </div>
            </div>
          </PanelContent>
        </Panel>

        <Panel>
          <PanelHeader>
            <PanelTitle>
              {advanced && result.cohort_component_means
                ? t("results.componentChartTitleCohort")
                : t("results.componentChartTitle")}
            </PanelTitle>
          </PanelHeader>
          <PanelContent>
            <ComponentProfileChart
              scores={result.scores}
              labels={labels}
              yourLabel={t("results.yourScore")}
              cohortMeans={result.cohort_component_means}
              cohortLabel={t("results.cohortMean")}
              showCohort={advanced}
              height={300}
            />
          </PanelContent>
        </Panel>
      </div>

      {advanced ? (
        <section className="overflow-hidden rounded-[8px] border border-accent/35 bg-surface">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-accent/20 bg-accent/10 px-5 py-3.5">
            <div className="flex items-center gap-2.5">
              <Badge variant="warm">{t("common.advanced")}</Badge>
              <h2 className="text-sm font-semibold text-ink">
                {t("results.advancedSectionTitle")}
              </h2>
            </div>
            <p className="text-xs text-ink/80">
              {result.clinical_ml_agreement
                ? t("results.agreementMatch")
                : t("results.agreementMismatch", {
                    clinical: isClinicalPoor ? t("common.poor") : t("common.good"),
                    ml: isMlPoor ? t("common.poor") : t("common.good"),
                  })}
            </p>
          </div>
          <div className="space-y-6 bg-canvas/55 p-5">

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Panel>
              <PanelHeader>
                <PanelTitle>{t("results.confidenceTitle")}</PanelTitle>
                <PanelDescription>
                  {t("results.baseValueLabel")}:{" "}
                  <span className="font-data font-semibold text-ink">
                    {formatPercent(result.base_value_poor, 1)}
                  </span>
                </PanelDescription>
              </PanelHeader>
              <PanelContent className="space-y-4">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-ink">{t("results.probGood")}</span>
                    <span className="font-data font-semibold text-good-text">
                      {formatPercent(result.probabilities.good, 1)}
                    </span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-[4px] bg-subtle">
                    <div
                      className="h-full bg-[var(--chart-good)]"
                      style={{ width: `${Math.round(result.probabilities.good * 100)}%` }}
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-ink">{t("results.probPoor")}</span>
                    <span className="font-data font-semibold text-poor-text">
                      {formatPercent(result.probabilities.poor, 1)}
                    </span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-[4px] bg-subtle">
                    <div
                      className="h-full bg-[var(--chart-poor)]"
                      style={{ width: `${Math.round(result.probabilities.poor * 100)}%` }}
                    />
                  </div>
                </div>
                <p className="rounded-[6px] border border-hairline bg-canvas px-3 py-2 text-xs text-muted leading-relaxed">
                  {t("results.auditDerivedSchedule", {
                    bed: result.audit.bed_time,
                    wake: result.audit.wake_time,
                    tib: result.audit.time_in_bed_hours,
                    sleep: result.audit.actual_sleep_hours,
                    eff: result.audit.sleep_efficiency_pct,
                  })}
                </p>
                {result.audit.efficiency_over_100_flag ? (
                  <p className="flex items-start gap-2 text-xs text-poor-text">
                    <Warning size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{t("results.efficiencyFlag")}</span>
                  </p>
                ) : null}
              </PanelContent>
            </Panel>

            <Panel>
              <PanelHeader>
                <PanelTitle>{t("results.contributionTitle")}</PanelTitle>
                <PanelDescription>
                  {t("results.contributionSubtitle", {
                    base: (result.base_value_poor * 100).toFixed(1),
                  })}
                </PanelDescription>
              </PanelHeader>
              <PanelContent>
                <FeatureContributionChart
                  contributions={result.feature_contributions}
                  labels={labels}
                  height={250}
                />
              </PanelContent>
            </Panel>
          </div>

          <Panel>
            <PanelHeader>
              <PanelTitle>{t("results.auditTitle")}</PanelTitle>
              <PanelDescription>{t("results.auditSubtitle")}</PanelDescription>
            </PanelHeader>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-hairline bg-subtle text-muted">
                  <tr>
                    <th className="px-5 py-2.5 font-medium">
                      {t("results.auditColComponent")}
                    </th>
                    <th className="px-5 py-2.5 font-medium">
                      {t("results.auditColDerivation")}
                    </th>
                    <th className="px-5 py-2.5 font-medium text-right">
                      {t("results.auditColScore")}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  {auditRows.map((row) => (
                    <tr key={row.code}>
                      <td className="px-5 py-2.5 font-medium text-ink">
                        <span className="font-data mr-2 text-muted">{row.code}</span>
                        {fullNames[row.code]}
                      </td>
                      <td className="font-data px-5 py-2.5 text-muted">
                        {row.rule}
                      </td>
                      <td className="font-data px-5 py-2.5 text-right font-semibold text-ink">
                        {row.score}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-subtle/60">
                    <td className="px-5 py-2.5 font-semibold text-ink" colSpan={2}>
                      {t("results.globalScore")} ({t("results.clinicalCutoff")})
                    </td>
                    <td className="font-data px-5 py-2.5 text-right font-bold text-ink">
                      {result.global_psqi_score} / 21
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Panel>
          </div>
        </section>
      ) : null}

      <section className="space-y-5">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-ink">
            {t("results.recommendationsTitle")}
          </h2>
          <p className="mt-0.5 text-sm text-muted">
            {t("results.recommendationsSubtitle")}
          </p>
        </div>

        {priorityCodes.length > 0 ? (
          <div className="space-y-4">
            {priorityCodes.map((code) => (
              <Panel key={code} className="overflow-hidden border-warm/35">
                <PanelHeader className="flex-row items-center justify-between gap-3 space-y-0 border-b border-warm/25 bg-warm-bg/65 py-3.5">
                  <div className="min-w-0">
                    <PanelTitle className="text-base">
                      <span className="font-data mr-2 text-warm-text">{code}</span>
                      {fullNames[code]}
                      <span className="font-data ml-2.5 text-xs font-medium text-muted">
                        ({result.scores[code]}/3)
                      </span>
                    </PanelTitle>
                  </div>
                  <Badge variant="warm">{t("results.priorityBadge")}</Badge>
                </PanelHeader>
                <div className="grid grid-cols-1 divide-y divide-hairline lg:grid-cols-3 lg:divide-x lg:divide-y-0">
                  {RECOMMENDATIONS[code].map((rec, idx) => (
                    <article
                      key={idx}
                      className="flex flex-col justify-between gap-4 p-5"
                    >
                      <div className="space-y-2">
                        <div className="flex items-start gap-2.5">
                          <span className="font-data inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] bg-accent/12 text-xs font-semibold text-accent">
                            {idx + 1}
                          </span>
                          <h4 className="text-sm font-semibold leading-snug text-ink">
                            {rec.title[lang]}
                          </h4>
                        </div>
                        <p className="text-sm leading-relaxed text-muted">
                          {rec.text[lang]}
                        </p>
                      </div>
                      <div className="rounded-[6px] border border-hairline bg-subtle/75 px-3 py-2.5 text-xs leading-relaxed text-ink/85">
                        <div className="mb-1 flex items-center gap-1.5 font-semibold text-ink">
                          <BookOpen
                            size={14}
                            weight="duotone"
                            className="shrink-0 text-accent"
                            aria-hidden="true"
                          />
                          <span>{t("results.sourceLabel")}</span>
                        </div>
                        <p>{rec.citation}</p>
                      </div>
                    </article>
                  ))}
                </div>
              </Panel>
            ))}
          </div>
        ) : null}

        <div className="space-y-2.5 pt-2">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">
            {t("results.allComponentsTitle")}
          </h3>
          <AccordionRoot>
            {COMPONENT_CODES.map((code) => (
              <AccordionItem key={code} value={code}>
                <AccordionTrigger>
                  <span className="font-data text-xs text-muted">{code}</span>
                  <span className="truncate">{fullNames[code]}</span>
                  <span className="font-data ml-auto mr-2 rounded-[4px] bg-subtle px-2 py-0.5 text-xs text-ink">
                    {result.scores[code]}/3
                  </span>
                </AccordionTrigger>
                <AccordionPanel className="p-4">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    {RECOMMENDATIONS[code].map((rec, idx) => (
                      <article
                        key={idx}
                        className="flex flex-col justify-between gap-4 rounded-[6px] border border-hairline bg-surface p-4"
                      >
                        <div className="space-y-1.5">
                          <h4 className="text-sm font-semibold leading-snug text-ink">
                            {rec.title[lang]}
                          </h4>
                          <p className="text-xs leading-relaxed text-muted">
                            {rec.text[lang]}
                          </p>
                        </div>
                        <div className="rounded-[6px] border border-hairline bg-subtle/75 px-3 py-2.5 text-xs leading-relaxed text-ink/85">
                          <div className="mb-1 flex items-center gap-1.5 font-semibold text-ink">
                            <BookOpen
                              size={14}
                              weight="duotone"
                              className="shrink-0 text-accent"
                              aria-hidden="true"
                            />
                            <span>{t("results.sourceLabel")}</span>
                          </div>
                          <p>{rec.citation}</p>
                        </div>
                      </article>
                    ))}
                  </div>
                </AccordionPanel>
              </AccordionItem>
            ))}
          </AccordionRoot>
        </div>
      </section>
    </div>
  );
}
