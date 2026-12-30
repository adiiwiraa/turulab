import { useMemo } from "react";
import type { EChartsOption } from "echarts";
import { useTheme } from "@/context/themeContext";
import { EChart } from "./EChart";
import { getChartPalette } from "./chartPalette";

export function ConfusionMatrixChart({
  labels,
  matrix,
  actualLabel,
  predictedLabel,
  height = 280,
}: {
  labels: string[];
  matrix: number[][];
  actualLabel: string;
  predictedLabel: string;
  height?: number;
}) {
  const { theme } = useTheme();

  const option = useMemo<EChartsOption>(() => {
    const p = getChartPalette(theme);
    let maxVal = 1;
    for (let r = 0; r < matrix.length; r++) {
      for (let c = 0; c < matrix[r].length; c++) {
        if (matrix[r][c] > maxVal) maxVal = matrix[r][c];
      }
    }
    const data = [];
    for (let r = 0; r < matrix.length; r++) {
      for (let c = 0; c < matrix[r].length; c++) {
        const val = matrix[r][c];
        const textColor =
          theme === "dark"
            ? val >= maxVal * 0.55
              ? "#0e1117"
              : "#eceff4"
            : val >= maxVal * 0.5
            ? "#ffffff"
            : "#151922";
        data.push({
          value: [c, matrix.length - 1 - r, val] as [number, number, number],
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
          const [colIdx, revRowIdx, count] = item.value;
          const actualIdx = matrix.length - 1 - revRowIdx;
          const rowSum = matrix[actualIdx].reduce((a, b) => a + b, 0);
          const pct = rowSum ? ((count / rowSum) * 100).toFixed(1) : "0.0";
          return `${actualLabel}: ${labels[actualIdx]}<br/>${predictedLabel}: ${labels[colIdx]}<br/>Count: <b>${count}</b> (${pct}%)`;
        },
      },
      grid: { left: 66, right: 24, top: 20, bottom: 50 },
      xAxis: {
        type: "category",
        name: predictedLabel,
        nameLocation: "middle",
        nameGap: 30,
        nameTextStyle: { color: p.muted, fontSize: 11 },
        data: labels,
        axisLabel: { color: p.text, fontSize: 12, fontWeight: 500 },
        axisLine: { lineStyle: { color: p.grid } },
      },
      yAxis: {
        type: "category",
        name: actualLabel,
        nameLocation: "middle",
        nameGap: 48,
        nameTextStyle: { color: p.muted, fontSize: 11 },
        data: yLabels,
        axisLabel: { color: p.text, fontSize: 12, fontWeight: 500 },
        axisLine: { lineStyle: { color: p.grid } },
      },
      visualMap: {
        show: false,
        min: 0,
        max: maxVal,
        inRange: {
          color:
            theme === "dark"
              ? ["#1c2330", "#1e3a5f", "#60a5fa"]
              : ["#efede7", "#93c5fd", "#1d4ed8"],
        },
      },
      series: [
        {
          type: "heatmap",
          data,
          itemStyle: { borderColor: p.surface, borderWidth: 3, borderRadius: 4 },
          label: {
            show: true,
            fontFamily: "IBM Plex Mono, monospace",
            fontSize: 18,
            fontWeight: 600,
          },
        },
      ],
    };
  }, [labels, matrix, actualLabel, predictedLabel, theme]);

  return (
    <EChart
      option={option}
      height={height}
      ariaLabel="Confusion matrix heatmap comparing actual and predicted classes"
    />
  );
}
