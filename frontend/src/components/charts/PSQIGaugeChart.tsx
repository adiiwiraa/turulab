import { useMemo } from "react";
import type { EChartsOption } from "echarts";
import { useTheme } from "@/context/themeContext";
import { EChart } from "./EChart";
import { getChartPalette } from "./chartPalette";

export function PSQIGaugeChart({
  score,
  label,
  height = 220,
}: {
  score: number;
  label: string;
  height?: number;
}) {
  const { theme } = useTheme();

  const option = useMemo<EChartsOption>(() => {
    const p = getChartPalette(theme);
    const scoreColor = score <= 5 ? p.teal : score <= 10 ? p.warn : p.poor;

    return {
      series: [
        {
          type: "gauge",
          startAngle: 200,
          endAngle: -20,
          min: 0,
          max: 21,
          splitNumber: 7,
          radius: "92%",
          center: ["50%", "64%"],
          axisLine: {
            lineStyle: {
              width: 14,
              color: [
                [5 / 21, p.teal],
                [10 / 21, p.warn],
                [1, p.poor],
              ],
            },
          },
          pointer: {
            length: "62%",
            width: 4,
            itemStyle: { color: p.text },
          },
          anchor: {
            show: true,
            size: 10,
            itemStyle: { color: p.surface, borderColor: p.text, borderWidth: 2 },
          },
          axisTick: { show: false },
          splitLine: { length: 10, lineStyle: { color: p.surface, width: 2 } },
          axisLabel: {
            distance: 20,
            color: p.muted,
            fontSize: 11,
            fontFamily: "IBM Plex Mono, monospace",
            formatter: (v: number) =>
              v === 0 || v === 5 || v === 10 || v === 15 || v === 21
                ? String(Math.round(v))
                : v === 6
                ? "5"
                : "",
          },
          detail: {
            valueAnimation: false,
            offsetCenter: [0, "34%"],
            formatter: `{val|${score}}{max| / 21}`,
            rich: {
              val: {
                fontSize: 32,
                fontWeight: 600,
                fontFamily: "IBM Plex Mono, monospace",
                color: scoreColor,
              },
              max: {
                fontSize: 13,
                fontFamily: "IBM Plex Mono, monospace",
                color: p.muted,
              },
            },
          },
          title: {
            show: true,
            offsetCenter: [0, "58%"],
            fontSize: 12,
            color: p.muted,
            fontFamily: "IBM Plex Sans, sans-serif",
          },
          data: [{ value: score, name: label }],
        },
      ],
    };
  }, [score, label, theme]);

  return (
    <EChart
      option={option}
      height={height}
      ariaLabel={`Global PSQI score gauge showing ${score} out of 21`}
    />
  );
}
