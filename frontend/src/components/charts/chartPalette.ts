export interface ChartPalette {
  text: string;
  muted: string;
  accent: string;
  surface: string;
  subtle: string;
  grid: string;
  good: string;
  teal: string;
  warn: string;
  poor: string;
  border: string;
}

export function getChartPalette(theme: "light" | "dark"): ChartPalette {
  if (theme === "dark") {
    return {
      text: "#ffffff",
      muted: "#a1a1aa",
      accent: "#5e94f5",
      surface: "#0a0a0d",
      subtle: "#141418",
      grid: "#1e1e24",
      good: "#34a89a",
      teal: "#34a89a",
      warn: "#d49b38",
      poor: "#d96b6b",
      border: "#1e1e24",
    };
  }
  return {
    text: "#151922",
    muted: "#525b6b",
    accent: "#1d4ed8",
    surface: "#ffffff",
    subtle: "#efede7",
    grid: "#e2dfd7",
    good: "#0f766e",
    teal: "#0f766e",
    warn: "#d97706",
    poor: "#b91c1c",
    border: "#e2dfd7",
  };
}
