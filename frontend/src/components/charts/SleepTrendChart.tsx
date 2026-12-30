import { useMemo } from "react";
import type { EChartsOption } from "echarts";
import { useTheme } from "@/context/themeContext";
import { EChart } from "./EChart";
import { getChartPalette } from "./chartPalette";

export function SleepTrendChart({
  points,
  cutoffLabel = "PSQI > 5",
  height = 250,
}: {
  points: { date: string; score: number }[];
  cutoffLabel?: string;
  height?: number;
}) {
  const { theme } = useTheme();

  const option = useMemo<EChartsOption>(() => {
    const p = getChartPalette(theme);

    return {
      tooltip: {
        trigger: "axis",
        backgroundColor: p.surface,
        borderColor: p.border,
        textStyle: { color: p.text, fontSize: 12 },
      },
      grid: { left: 16, right: 24, top: 20, bottom: 28, containLabel: true },
      xAxis: {
        type: "category",
        data: points.map((pt) => pt.date),
        axisLabel: { color: p.muted, fontSize: 11 },
        axisLine: { lineStyle: { color: p.grid } },
      },
      yAxis: {
        type: "value",
        min: 0,
        max: 21,
        interval: 5,
        axisLabel: { color: p.muted, fontFamily: "IBM Plex Mono, monospace", fontSize: 11 },
        splitLine: { lineStyle: { color: p.grid, type: "dashed" } },
      },
      series: [
        {
          type: "line",
          smooth: false,
          symbol: "circle",
          symbolSize: 8,
          lineStyle: { color: p.accent, width: 2 },
          itemStyle: { color: p.accent, borderColor: p.surface, borderWidth: 2 },
          data: points.map((pt) => pt.score),
          markLine: {
            silent: true,
            symbol: "none",
            lineStyle: { color: p.poor, type: "dashed", width: 1.5 },
            label: {
              formatter: cutoffLabel,
              color: p.poor,
              fontFamily: "IBM Plex Mono, monospace",
              fontSize: 11,
            },
            data: [{ yAxis: 5 }],
          },
        },
      ],
    };
  }, [points, cutoffLabel, theme]);

  return (
    <EChart
      option={option}
      height={height}
      ariaLabel="Line chart tracking Global PSQI scores across assessments"
    />
  );
}
