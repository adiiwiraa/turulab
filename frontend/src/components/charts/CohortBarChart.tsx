import { useMemo } from "react";
import type { EChartsOption } from "echarts";
import { useTheme } from "@/context/themeContext";
import { EChart } from "./EChart";
import { getChartPalette } from "./chartPalette";

export function CohortBarChart({
  categories,
  good,
  poor,
  goodLabel,
  poorLabel,
  stacked = true,
  height = 280,
}: {
  categories: string[];
  good: number[];
  poor: number[];
  goodLabel: string;
  poorLabel: string;
  stacked?: boolean;
  height?: number;
}) {
  const { theme } = useTheme();

  const option = useMemo<EChartsOption>(() => {
    const p = getChartPalette(theme);

    return {
      tooltip: {
        trigger: "axis",
        axisPointer: { type: "shadow" },
        backgroundColor: p.surface,
        borderColor: p.border,
        textStyle: { color: p.text, fontSize: 12 },
      },
      legend: {
        bottom: 0,
        textStyle: { color: p.muted, fontSize: 11 },
        data: [goodLabel, poorLabel],
      },
      grid: { left: 12, right: 16, top: 16, bottom: 38, containLabel: true },
      xAxis: {
        type: "category",
        data: categories,
        axisLabel: {
          color: p.text,
          fontSize: 11,
          interval: 0,
          formatter: (val: string) =>
            val.length > 16 ? `${val.slice(0, 15)}..` : val,
        },
        axisLine: { lineStyle: { color: p.grid } },
      },
      yAxis: {
        type: "value",
        minInterval: 1,
        axisLabel: { color: p.muted, fontFamily: "IBM Plex Mono, monospace", fontSize: 11 },
        splitLine: { lineStyle: { color: p.grid, type: "dashed" } },
      },
      series: [
        {
          name: goodLabel,
          type: "bar",
          stack: stacked ? "total" : undefined,
          barMaxWidth: 34,
          itemStyle: { color: p.good, borderRadius: stacked ? [0, 0, 0, 0] : [4, 4, 0, 0] },
          data: good,
        },
        {
          name: poorLabel,
          type: "bar",
          stack: stacked ? "total" : undefined,
          barMaxWidth: 34,
          itemStyle: { color: p.poor, borderRadius: [4, 4, 0, 0] },
          data: poor,
        },
      ],
    };
  }, [categories, good, poor, goodLabel, poorLabel, stacked, theme]);

  return (
    <EChart
      option={option}
      height={height}
      ariaLabel="Bar chart comparing Good and Poor sleep counts across categories"
    />
  );
}
