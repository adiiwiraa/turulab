import { useMemo } from "react";
import type { EChartsOption } from "echarts";
import { useTheme } from "@/context/themeContext";
import type { ComponentCode, FeatureContributionItem } from "@/types/api";
import { EChart } from "./EChart";
import { getChartPalette } from "./chartPalette";

export function FeatureContributionChart({
  contributions,
  labels,
  height = 280,
}: {
  contributions: FeatureContributionItem[];
  labels: Record<ComponentCode, string>;
  height?: number;
}) {
  const { theme } = useTheme();

  const option = useMemo<EChartsOption>(() => {
    const p = getChartPalette(theme);
    const ordered = [...contributions].reverse();
    const yLabels = ordered.map((item) => `${labels[item.component]} (${item.score})`);
    const values = ordered.map((item) => Number((item.contribution * 100).toFixed(2)));
    const maxAbs = Math.max(5, ...values.map((v) => Math.abs(v))) * 1.25;

    return {
      tooltip: {
        trigger: "axis",
        axisPointer: { type: "shadow" },
        backgroundColor: p.surface,
        borderColor: p.border,
        textStyle: { color: p.text, fontSize: 12 },
        valueFormatter: (val) => `${Number(val) >= 0 ? "+" : ""}${Number(val).toFixed(2)} pp`,
      },
      grid: { left: 12, right: 24, top: 12, bottom: 28, containLabel: true },
      xAxis: {
        type: "value",
        min: -Math.ceil(maxAbs),
        max: Math.ceil(maxAbs),
        axisLabel: {
          color: p.muted,
          fontFamily: "IBM Plex Mono, monospace",
          fontSize: 11,
          formatter: (v: number) => `${v > 0 ? "+" : ""}${v}`,
        },
        splitLine: { lineStyle: { color: p.grid, type: "dashed" } },
      },
      yAxis: {
        type: "category",
        data: yLabels,
        axisLabel: { color: p.text, fontSize: 12 },
        axisLine: { lineStyle: { color: p.grid } },
        axisTick: { show: false },
      },
      series: [
        {
          type: "bar",
          barMaxWidth: 18,
          data: values.map((v) => ({
            value: v,
            itemStyle: {
              color: v > 0 ? p.poor : v < 0 ? p.good : p.muted,
              borderRadius: v >= 0 ? [0, 4, 4, 0] : [4, 0, 0, 4],
            },
          })),
          label: {
            show: true,
            position: "outside",
            fontFamily: "IBM Plex Mono, monospace",
            fontSize: 11,
            color: p.text,
            formatter: ({ value }) => {
              const n = Number(value);
              return `${n > 0 ? "+" : ""}${n.toFixed(1)}`;
            },
          },
        },
      ],
    };
  }, [contributions, labels, theme]);

  return (
    <EChart
      option={option}
      height={height}
      ariaLabel="Feature contribution chart showing component impacts on Poor sleep probability"
    />
  );
}
