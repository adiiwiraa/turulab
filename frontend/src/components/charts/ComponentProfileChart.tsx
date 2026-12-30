import { useMemo } from "react";
import type { EChartsOption } from "echarts";
import { useTheme } from "@/context/themeContext";
import { COMPONENT_CODES } from "@/lib/utils";
import type { ComponentCode } from "@/types/api";
import { EChart } from "./EChart";
import { getChartPalette } from "./chartPalette";

export function ComponentProfileChart({
  scores,
  labels,
  yourLabel,
  cohortMeans,
  cohortLabel,
  showCohort = false,
  height = 290,
}: {
  scores: Record<ComponentCode, number>;
  labels: Record<ComponentCode, string>;
  yourLabel: string;
  cohortMeans?: Record<ComponentCode, number> | null;
  cohortLabel?: string;
  showCohort?: boolean;
  height?: number;
}) {
  const { theme } = useTheme();

  const option = useMemo<EChartsOption>(() => {
    const p = getChartPalette(theme);
    const reversed = [...COMPONENT_CODES].reverse();
    const yLabels = reversed.map((c) => labels[c]);
    const userValues = reversed.map((c) => scores[c]);
    const meanValues = cohortMeans
      ? reversed.map((c) => Number(cohortMeans[c].toFixed(2)))
      : [];

    const series: EChartsOption["series"] = [
      {
        name: yourLabel,
        type: "bar",
        barMaxWidth: 18,
        data: userValues.map((v) => ({
          value: v,
          itemStyle: {
            color:
              v >= 2.25
                ? p.poor
                : v >= 1.5
                ? p.warn
                : v >= 0.75
                ? p.accent
                : p.teal,
            borderRadius: [0, 4, 4, 0],
          },
        })),
        label: {
          show: true,
          position: "right",
          fontFamily: "IBM Plex Mono, monospace",
          fontSize: 11,
          color: p.text,
        },
      },
    ];

    if (showCohort && cohortMeans && cohortLabel) {
      series.push({
        name: cohortLabel,
        type: "scatter",
        symbol: "diamond",
        symbolSize: 11,
        data: meanValues,
        itemStyle: { color: p.text, borderColor: p.surface, borderWidth: 1.5 },
        z: 5,
      });
    }

    return {
      tooltip: {
        trigger: "axis",
        axisPointer: { type: "shadow" },
        backgroundColor: p.surface,
        borderColor: p.border,
        textStyle: { color: p.text, fontFamily: "IBM Plex Sans, sans-serif", fontSize: 12 },
      },
      legend:
        showCohort && cohortMeans && cohortLabel
          ? {
              bottom: 0,
              textStyle: { color: p.muted, fontSize: 11 },
              data: [yourLabel, cohortLabel],
            }
          : undefined,
      grid: {
        left: 12,
        right: 32,
        top: 12,
        bottom: showCohort && cohortMeans ? 38 : 20,
        containLabel: true,
      },
      xAxis: {
        type: "value",
        min: 0,
        max: 3,
        interval: 1,
        axisLabel: { color: p.muted, fontFamily: "IBM Plex Mono, monospace", fontSize: 11 },
        splitLine: { lineStyle: { color: p.grid, type: "dashed" } },
      },
      yAxis: {
        type: "category",
        data: yLabels,
        axisLabel: { color: p.text, fontSize: 12, fontFamily: "IBM Plex Sans, sans-serif" },
        axisLine: { lineStyle: { color: p.grid } },
        axisTick: { show: false },
      },
      series,
    };
  }, [scores, labels, yourLabel, cohortMeans, cohortLabel, showCohort, theme]);

  return (
    <EChart
      option={option}
      height={height}
      ariaLabel="Horizontal bar chart of the seven PSQI component scores"
    />
  );
}
