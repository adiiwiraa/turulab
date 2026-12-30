import type { PSQIInput } from "@/types/api";

export interface DemoPreset {
  id: string;
  label: { id: string; en: string };
  summary: { id: string; en: string };
  inputs: PSQIInput;
}

export const DEMO_PRESETS: DemoPreset[] = [
  {
    id: "good",
    label: {
      id: "Tidur Baik & Konsisten",
      en: "Consistent Good Sleeper",
    },
    summary: {
      id: "23:00-06:30, tidur 7 jam, latensi 10 menit, gangguan minimal.",
      en: "23:00-06:30, 7h actual sleep, 10m latency, minimal disturbances.",
    },
    inputs: {
      p1: "23:00",
      p2: 10,
      p3: "06:30",
      p4: 7.0,
      p5_1: 0,
      p5_2: 1,
      p5_3: 0,
      p5_4: 0,
      p5_5: 0,
      p5_6: 0,
      p5_7: 0,
      p5_8: 0,
      p5_9: 0,
      p5_10: 0,
      answer_p5_10: null,
      p6: 1,
      p7: 0,
      p8: 0,
      p9: 1,
    },
  },
  {
    id: "latency",
    label: {
      id: "Latensi Tidur Tinggi",
      en: "High Sleep Latency",
    },
    summary: {
      id: "00:30-07:30, tidur 6 jam, butuh 55 menit untuk tertidur.",
      en: "00:30-07:30, 6h actual sleep, 55m latency before falling asleep.",
    },
    inputs: {
      p1: "00:30",
      p2: 55,
      p3: "07:30",
      p4: 6.0,
      p5_1: 3,
      p5_2: 1,
      p5_3: 0,
      p5_4: 0,
      p5_5: 0,
      p5_6: 0,
      p5_7: 1,
      p5_8: 0,
      p5_9: 0,
      p5_10: 0,
      answer_p5_10: null,
      p6: 2,
      p7: 0,
      p8: 1,
      p9: 2,
    },
  },
  {
    id: "short",
    label: {
      id: "Kurang Tidur Kronis",
      en: "Chronic Short Duration",
    },
    summary: {
      id: "02:00-06:30, tidur 4 jam, efisiensi rendah, kantuk siang hari.",
      en: "02:00-06:30, 4h actual sleep, disrupted nights, daytime fatigue.",
    },
    inputs: {
      p1: "02:00",
      p2: 45,
      p3: "06:30",
      p4: 4.0,
      p5_1: 2,
      p5_2: 3,
      p5_3: 1,
      p5_4: 0,
      p5_5: 0,
      p5_6: 1,
      p5_7: 2,
      p5_8: 2,
      p5_9: 0,
      p5_10: 0,
      answer_p5_10: null,
      p6: 3,
      p7: 1,
      p8: 3,
      p9: 3,
    },
  },
];
