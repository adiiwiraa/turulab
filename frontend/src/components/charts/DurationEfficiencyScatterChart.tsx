import { useMemo } from "react";
import type { EChartsOption } from "echarts";
import { useTheme } from "@/context/themeContext";
import type { SleepLabel } from "@/types/api";
import { EChart } from "./EChart";
import { getChartPalette } from "./chartPalette";

export function DurationEfficiencyScatterChart({
  points,
  goodLabel,
  poorLabel,
  xLabel,
  yLabel,
  height = 320,
}: {
  points: {
    duration_hours: number;
    efficiency_pct: number;
    global_psqi_score: number;
    predicted_result: SleepLabel;
  }[];
  goodLabel: string;
  poorLabel: string;
  xLabel: string;
  yLabel: string;
  height?: number;
}) {
  const { theme } = useTheme();

  const option = useMemo<EChartsOption>(() => {
    const p = getChartPalette(theme);
    const goodPts = points
      .filter((pt) => pt.predicted_result === "Baik")
      .map((pt) => [pt.duration_hours, pt.efficiency_pct, pt.global_psqi_score]);
    const poorPts = points
      .filter((pt) => pt.predicted_result === "Buruk")
      .map((pt) => [pt.duration_hours, pt.efficiency_pct, pt.global_psqi_score]);

    return {
      tooltip: {
        trigger: "item",
        backgroundColor: p.surface,
        borderColor: p.border,
        textStyle: { color: p.text, fontSize: 12 },
        formatter: (params: unknown) => {
          const item = params as { seriesName: string; value: [number, number, number] };
          const [dur, eff, psqi] = item.value;
          return `${item.seriesName}<br/>${xLabel}: <b>${dur} h</b><br/>${yLabel}: <b>${eff}%</b><br/>Global PSQI: <b>${psqi}</b>`;
        },
      },
      legend: {
        bottom: 0,
        textStyle: { color: p.muted, fontSize: 11 },
        data: [goodLabel, poorLabel],
      },
      grid: { left: 16, right: 24, top: 16, bottom: 52, containLabel: true },
      xAxis: {
        type: "value",
        name: xLabel,
        nameLocation: "middle",
        nameGap: 26,
        nameTextStyle: { color: p.muted, fontSize: 11 },
        axisLabel: { color: p.muted, fontFamily: "IBM Plex Mono, monospace", fontSize: 11 },
        splitLine: { lineStyle: { color: p.grid, type: "dashed" } },
      },
      yAxis: {
        type: "value",
        name: yLabel,
        nameTextStyle: { color: p.muted, fontSize: 11 },
        axisLabel: {
          color: p.muted,
          fontFamily: "IBM Plex Mono, monospace",
          fontSize: 11,
          formatter: (v: number) => `${v}%`,
        },
        splitLine: { lineStyle: { color: p.grid, type: "dashed" } },
      },
      series: [
        {
          name: goodLabel,
          type: "scatter",
          symbolSize: 10,
          itemStyle: { color: p.good },
          data: goodPts,
          markLine: {
            silent: true,
            symbol: "none",
            lineStyle: { color: p.muted, type: "dashed", width: 1 },
            label: { show: false },
            data: [{ xAxis: 7 }, { yAxis: 85 }],
          },
        },
        {
          name: poorLabel,
          type: "scatter",
          symbolSize: 10,
          itemStyle: { color: p.poor },
          data: poorPts,
        },
      ],
    };
  }, [points, goodLabel, poorLabel, xLabel, yLabel, theme]);

  return (
    <EChart
      option={option}
      height={height}
      ariaLabel="Scatter plot of sleep duration versus habitual sleep efficiency"
    />
  );
}
