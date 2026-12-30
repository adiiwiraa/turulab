import { useMemo } from "react";
import type { EChartsOption } from "echarts";
import { useTheme } from "@/context/themeContext";
import { EChart } from "./EChart";
import { getChartPalette } from "./chartPalette";

export function CorrelationHeatmapChart({
  labels,
  values,
  height = 360,
}: {
  labels: string[];
  values: number[][];
  height?: number;
}) {
  const { theme } = useTheme();

  const option = useMemo<EChartsOption>(() => {
    const p = getChartPalette(theme);
    const data = [];
    const n = labels.length;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const val = values[r]?.[c] ?? 0;
        const absV = Math.abs(val);
        const textColor =
          theme === "dark"
            ? absV >= 0.55
              ? "#0e1117"
              : "#eceff4"
            : absV >= 0.55
            ? "#ffffff"
            : "#151922";
        data.push({
          value: [c, n - 1 - r, val] as [number, number, number],
          label: { color: textColor },
        });
      }
    }
    const yLabels = [...labels].reverse();

    return {
      tooltip: {
        position: "top",
        backgroundColor: p.surface,
        borderColor: p.border,
        textStyle: { color: p.text, fontSize: 12 },
        formatter: (params: unknown) => {
          const item = params as { value: [number, number, number] };
          const [cIdx, revRIdx, val] = item.value;
          const rIdx = n - 1 - revRIdx;
          return `${labels[rIdx]} vs ${labels[cIdx]}: <b>${val.toFixed(2)}</b>`;
        },
      },
      grid: { left: 52, right: 16, top: 12, bottom: 52 },
      xAxis: {
        type: "category",
        data: labels,
        axisLabel: { color: p.text, fontFamily: "IBM Plex Mono, monospace", fontSize: 11 },
        axisLine: { lineStyle: { color: p.grid } },
      },
      yAxis: {
        type: "category",
        data: yLabels,
        axisLabel: { color: p.text, fontFamily: "IBM Plex Mono, monospace", fontSize: 11 },
        axisLine: { lineStyle: { color: p.grid } },
      },
      visualMap: {
        min: -1,
        max: 1,
        orient: "horizontal",
        left: "center",
        bottom: 0,
        itemWidth: 12,
        itemHeight: 160,
        textStyle: { color: p.muted, fontSize: 10 },
        inRange: {
          color:
            theme === "dark"
              ? ["#b91c1c", "#1c2330", "#60a5fa"]
              : ["#b91c1c", "#f7f6f2", "#1d4ed8"],
        },
      },
      series: [
        {
          type: "heatmap",
          data,
          itemStyle: { borderColor: p.surface, borderWidth: 1.5 },
          label: {
            show: true,
            fontFamily: "IBM Plex Mono, monospace",
            fontSize: 10,
            formatter: (params: unknown) => {
              const item = params as { value: [number, number, number] };
              return item.value[2].toFixed(2);
            },
          },
        },
      ],
    };
  }, [labels, values, theme]);

  return (
    <EChart
      option={option}
      height={height}
      ariaLabel="Pearson correlation matrix heatmap for C1 through C7 and Global PSQI"
    />
  );
}
