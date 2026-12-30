import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { ComponentCode, Gender, StudyProgram } from "@/types/api";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export const COMPONENT_CODES: ComponentCode[] = [
  "C1",
  "C2",
  "C3",
  "C4",
  "C5",
  "C6",
  "C7",
];

export const FIK_PROGRAMS: StudyProgram[] = [
  "S1 Sistem Informasi",
  "S1 Informatika",
  "S1 Sains Data",
  "D3 Sistem Informasi",
];

export const GENDERS: Gender[] = ["Laki-laki", "Perempuan"];

export function getCohortYearOptions(): string[] {
  const current = new Date().getFullYear();
  return Array.from({ length: 6 }, (_, i) => String(current - i));
}

export function getAcademicYearOptions(): string[] {
  const current = new Date().getFullYear();
  return Array.from({ length: 5 }, (_, i) => `${current - i}/${current - i + 1}`);
}

export function formatDate(value: string, lang: string, withTime = false): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const locale = lang === "id" ? "id-ID" : "en-US";
  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  }).format(date);
}

export function formatPercent(value: number, digits = 1): string {
  return `${(value * 100).toFixed(digits)}%`;
}

export function computeClientTimeInBed(bedHHMM: string, wakeHHMM: string): number | null {
  if (!bedHHMM || !wakeHHMM) return null;
  const [bh, bm] = bedHHMM.split(":").map(Number);
  const [wh, wm] = wakeHHMM.split(":").map(Number);
  if (
    Number.isNaN(bh) ||
    Number.isNaN(bm) ||
    Number.isNaN(wh) ||
    Number.isNaN(wm)
  ) {
    return null;
  }
  const bedTotal = bh * 60 + bm;
  let wakeTotal = wh * 60 + wm;
  if (bedTotal === wakeTotal) return null;
  if (wakeTotal < bedTotal) wakeTotal += 24 * 60;
  return Number(((wakeTotal - bedTotal) / 60).toFixed(2));
}
