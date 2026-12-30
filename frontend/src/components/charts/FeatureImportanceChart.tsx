import { useMemo } from "react";
import type { EChartsOption } from "echarts";
import { useTheme } from "@/context/themeContext";
import type { ComponentCode } from "@/types/api";
import { EChart } from "./EChart";
import { getChartPalette } from "./chartPalette";

export function FeatureImportanceChart({
  items,
  labels,
  height = 280,
}: {
  items: { component: ComponentCode; importance: number }[];
  labels: Record<ComponentCode, string>;
  height?: number;
}) {
  const { theme } = useTheme();

  const option = useMemo<EChartsOption>(() => {
    const p = getChartPalette(theme);
    const ordered = [...items].reverse();

    return {
      tooltip: {
        trigger: "axis",
        axisPointer: { type: "shadow" },
        backgroundColor: p.surface,
        borderColor: p.border,
        textStyle: { color: p.text, fontSize: 12 },
        valueFormatter: (v) => `${(Number(v) * 100).toFixed(2)}%`,
      },
      grid: { left: 12, right: 48, top: 12, bottom: 20, containLabel: true },
      xAxis: {
        type: "value",
        min: 0,
        max: Math.max(0.35, ...items.map((i) => i.importance)) * 1.15,
        axisLabel: {
          color: p.muted,
          fontFamily: "IBM Plex Mono, monospace",
          fontSize: 11,
          formatter: (v: number) => `${Math.round(v * 100)}%`,
        },
        splitLine: { lineStyle: { color: p.grid, type: "dashed" } },
      },
      yAxis: {
        type: "category",
        data: ordered.map((i) => labels[i.component]),
        axisLabel: { color: p.text, fontSize: 12 },
        axisLine: { lineStyle: { color: p.grid } },
        axisTick: { show: false },
      },
      series: [
        {
          type: "bar",
          barMaxWidth: 18,
          data: ordered.map((i, idx) => {
            const rankFromTop = ordered.length - 1 - idx;
            const color =
              rankFromTop < 2
                ? p.accent
                : rankFromTop < 4
                ? p.warn
                : p.muted;
            return {
              value: Number(i.importance.toFixed(4)),
              itemStyle: { color, borderRadius: [0, 4, 4, 0] },
            };
          }),
          label: {
            show: true,
            position: "right",
            fontFamily: "IBM Plex Mono, monospace",
            fontSize: 11,
            color: p.text,
            formatter: ({ value }) => `${(Number(value) * 100).toFixed(1)}%`,
          },
        },
      ],
    };
  }, [items, labels, theme]);

  return (
    <EChart
      option={option}
      height={height}
      ariaLabel="Random Forest feature importance bar chart"
    />
  );
}
