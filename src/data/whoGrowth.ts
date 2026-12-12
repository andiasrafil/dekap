import { ChildGender } from '../types/dekap';

export type GrowthMetric = 'weight' | 'height' | 'head';

export interface WhoPoint {
  month: number;
  low: number; // -2 SD
  median: number; // 0 SD
  high: number; // +2 SD
}

/**
 * Referensi WHO Child Growth Standards (0–36 bulan)
 * Nilai: low (-2 SD), median (0 SD), high (+2 SD)
 */
export const WHO_REFERENCE: Record<GrowthMetric, Record<ChildGender, WhoPoint[]>> = {
  weight: {
    boy: [
      { month: 0, low: 2.5, median: 3.3, high: 4.4 },
      { month: 3, low: 5.0, median: 6.4, high: 8.0 },
      { month: 6, low: 6.4, median: 7.9, high: 9.8 },
      { month: 9, low: 7.1, median: 8.9, high: 11.0 },
      { month: 12, low: 7.7, median: 9.6, high: 12.0 },
      { month: 18, low: 8.8, median: 10.9, high: 13.7 },
      { month: 24, low: 9.7, median: 12.2, high: 15.3 },
      { month: 30, low: 10.5, median: 13.3, high: 16.9 },
      { month: 36, low: 11.3, median: 14.3, high: 18.3 },
    ],
    girl: [
      { month: 0, low: 2.4, median: 3.2, high: 4.2 },
      { month: 3, low: 4.5, median: 5.8, high: 7.5 },
      { month: 6, low: 5.7, median: 7.3, high: 9.3 },
      { month: 9, low: 6.5, median: 8.2, high: 10.5 },
      { month: 12, low: 7.0, median: 8.9, high: 11.5 },
      { month: 18, low: 8.1, median: 10.2, high: 13.2 },
      { month: 24, low: 9.0, median: 11.5, high: 14.8 },
      { month: 30, low: 10.0, median: 12.7, high: 16.5 },
      { month: 36, low: 10.8, median: 13.9, high: 18.1 },
    ],
  },
  height: {
    boy: [
      { month: 0, low: 46.1, median: 49.9, high: 53.7 },
      { month: 3, low: 57.3, median: 61.4, high: 65.5 },
      { month: 6, low: 63.3, median: 67.6, high: 71.9 },
      { month: 9, low: 67.5, median: 72.0, high: 76.5 },
      { month: 12, low: 71.0, median: 75.7, high: 80.5 },
      { month: 18, low: 76.9, median: 82.3, high: 87.7 },
      { month: 24, low: 81.7, median: 87.8, high: 93.9 },
      { month: 30, low: 85.1, median: 91.9, high: 98.7 },
      { month: 36, low: 88.7, median: 96.1, high: 103.5 },
    ],
    girl: [
      { month: 0, low: 45.4, median: 49.1, high: 52.9 },
      { month: 3, low: 55.6, median: 59.8, high: 64.0 },
      { month: 6, low: 61.2, median: 65.7, high: 70.3 },
      { month: 9, low: 65.3, median: 70.1, high: 75.0 },
      { month: 12, low: 68.9, median: 74.0, high: 79.2 },
      { month: 18, low: 74.9, median: 80.7, high: 86.5 },
      { month: 24, low: 80.0, median: 86.4, high: 92.9 },
      { month: 30, low: 83.6, median: 90.7, high: 97.7 },
      { month: 36, low: 87.4, median: 95.1, high: 102.7 },
    ],
  },
  head: {
    boy: [
      { month: 0, low: 31.9, median: 34.5, high: 37.0 },
      { month: 3, low: 38.1, median: 40.5, high: 42.9 },
      { month: 6, low: 40.9, median: 43.3, high: 45.8 },
      { month: 9, low: 42.6, median: 45.0, high: 47.5 },
      { month: 12, low: 43.6, median: 46.1, high: 48.6 },
      { month: 18, low: 44.9, median: 47.4, high: 49.9 },
      { month: 24, low: 45.7, median: 48.3, high: 50.8 },
      { month: 30, low: 46.3, median: 48.9, high: 51.5 },
      { month: 36, low: 46.8, median: 49.5, high: 52.1 },
    ],
    girl: [
      { month: 0, low: 31.5, median: 33.9, high: 36.2 },
      { month: 3, low: 37.1, median: 39.5, high: 42.0 },
      { month: 6, low: 39.6, median: 42.2, high: 44.8 },
      { month: 9, low: 41.2, median: 43.8, high: 46.4 },
      { month: 12, low: 42.2, median: 44.9, high: 47.6 },
      { month: 18, low: 43.5, median: 46.2, high: 49.0 },
      { month: 24, low: 44.4, median: 47.2, high: 49.9 },
      { month: 30, low: 45.1, median: 47.9, high: 50.7 },
      { month: 36, low: 45.7, median: 48.5, high: 51.3 },
    ],
  },
};

export function getAgeInMonths(birthIso: string, measureIso: string): number {
  const birth = new Date(`${birthIso}T00:00:00`).getTime();
  const measure = new Date(`${measureIso}T00:00:00`).getTime();
  if (!Number.isFinite(birth) || !Number.isFinite(measure)) return 0;
  const days = (measure - birth) / (1000 * 60 * 60 * 24);
  return Math.max(0, Math.round((days / 30.4375) * 10) / 10);
}

export function interpolateWhoBand(
  metric: GrowthMetric,
  gender: ChildGender,
  ageMonths: number
): { low: number; median: number; high: number } {
  const table = WHO_REFERENCE[metric][gender];
  const clamped = Math.max(0, Math.min(36, ageMonths));

  for (let i = 0; i < table.length - 1; i++) {
    const a = table[i];
    const b = table[i + 1];
    if (clamped >= a.month && clamped <= b.month) {
      const t = (clamped - a.month) / (b.month - a.month);
      return {
        low: a.low + (b.low - a.low) * t,
        median: a.median + (b.median - a.median) * t,
        high: a.high + (b.high - a.high) * t,
      };
    }
  }
  const last = table[table.length - 1];
  return { low: last.low, median: last.median, high: last.high };
}

export function evaluateWhoStatus(
  metric: GrowthMetric,
  gender: ChildGender,
  ageMonths: number,
  value: number
): { label: string; tone: 'normal' | 'warn' } {
  const band = interpolateWhoBand(metric, gender, ageMonths);
  if (value < band.low) {
    return { label: 'Di bawah -2 SD', tone: 'warn' };
  }
  if (value > band.high) {
    return { label: 'Di atas +2 SD', tone: 'warn' };
  }
  return { label: 'Normal WHO', tone: 'normal' };
}

/**
 * Kenaikan Berat Badan Minimal (KBM) bulanan menurut IDAI / Kemenkes (gram/bulan)
 * berdasarkan usia anak dalam bulan.
 */
export function getIdaiKbmTargetGrams(ageMonths: number): number {
  if (ageMonths < 1) return 800;
  if (ageMonths < 2) return 900;
  if (ageMonths < 3) return 800;
  if (ageMonths < 4) return 600;
  if (ageMonths < 5) return 500;
  if (ageMonths < 6) return 400;
  if (ageMonths < 9) return 300;
  if (ageMonths < 12) return 200;
  if (ageMonths < 24) return 200;
  return 150;
}

export interface KbmInsight {
  deltaGrams: number;
  gramsPerMonth: number;
  monthsSpan: number;
  targetGramsPerMonth: number;
  meetsTarget: boolean;
  summary: string;
}

export function evaluateIdaiKbm(
  sortedDescEntries: { dateIso: string; weightKg: number }[],
  birthIso: string
): KbmInsight | null {
  if (sortedDescEntries.length < 2) return null;
  const latest = sortedDescEntries[0];
  const prev = sortedDescEntries[1];
  const latestMonths = getAgeInMonths(birthIso, latest.dateIso);
  const prevMonths = getAgeInMonths(birthIso, prev.dateIso);
  const monthsSpan = Math.max(0.25, Math.round((latestMonths - prevMonths) * 10) / 10);
  const deltaGrams = Math.round((latest.weightKg - prev.weightKg) * 1000);
  const gramsPerMonth = Math.round(deltaGrams / monthsSpan);
  const targetGramsPerMonth = getIdaiKbmTargetGrams(latestMonths);
  const meetsTarget = gramsPerMonth >= targetGramsPerMonth;

  const sign = deltaGrams >= 0 ? '+' : '';
  const summary = meetsTarget
    ? `Naik ${sign}${deltaGrams} gr (±${gramsPerMonth} gr/bln) · Sesuai target KBM IDAI (≥ ${targetGramsPerMonth} gr/bln).`
    : `Perubahan ${sign}${deltaGrams} gr (±${gramsPerMonth} gr/bln) di bawah target KBM IDAI (≥ ${targetGramsPerMonth} gr/bln). Pantau asupan & konsultasi DSA bila menetap.`;

  return {
    deltaGrams,
    gramsPerMonth,
    monthsSpan,
    targetGramsPerMonth,
    meetsTarget,
    summary,
  };
}

export interface AdultPrediction {
  tpgMidCm: number;
  tpgMinCm: number;
  tpgMaxCm: number;
  projectedCm?: number;
  trajectoryStatus?: 'on_track' | 'above' | 'below';
  trajectoryNote?: string;
  healthyWeightMinKg: number;
  healthyWeightMaxKg: number;
}

/**
 * Prediksi Tinggi Potensi Genetik (TPG) resmi IDAI:
 * - Laki-laki: ((Tinggi Ibu + 13) + Tinggi Ayah) / 2 ± 8.5 cm
 * - Perempuan: ((Tinggi Ayah - 13) + Tinggi Ibu) / 2 ± 8.5 cm
 *
 * Rentang berat badan sehat dewasa dihitung dari TPG tengah memakai
 * batas IMT sehat Asia/Kemenkes (18.5 – 22.9 kg/m²).
 */
export function calculateAdultPrediction(params: {
  gender: ChildGender;
  fatherCm: number;
  motherCm: number;
  latestHeightCm?: number;
  latestAgeMonths?: number;
}): AdultPrediction {
  const { gender, fatherCm, motherCm, latestHeightCm, latestAgeMonths } = params;

  const rawMid =
    gender === 'boy'
      ? (motherCm + 13 + fatherCm) / 2
      : (fatherCm - 13 + motherCm) / 2;

  const tpgMidCm = Math.round(rawMid * 10) / 10;
  const tpgMinCm = Math.round((rawMid - 8.5) * 10) / 10;
  const tpgMaxCm = Math.round((rawMid + 8.5) * 10) / 10;

  let projectedCm: number | undefined;
  let trajectoryStatus: 'on_track' | 'above' | 'below' | undefined;
  let trajectoryNote: string | undefined;

  if (
    latestHeightCm !== undefined &&
    latestAgeMonths !== undefined &&
    Number.isFinite(latestHeightCm) &&
    latestAgeMonths >= 0
  ) {
    const band = interpolateWhoBand('height', gender, latestAgeMonths);
    const sd = Math.max(0.5, (band.high - band.median) / 2);
    const z = Math.max(-3.5, Math.min(3.5, (latestHeightCm - band.median) / sd));

    // WHO/CDC 19-year adult height reference
    const adultMedian = gender === 'boy' ? 176.5 : 163.2;
    const adultSd = gender === 'boy' ? 7.2 : 6.5;
    projectedCm = Math.round((adultMedian + z * adultSd) * 10) / 10;

    if (projectedCm < tpgMinCm) {
      trajectoryStatus = 'below';
      trajectoryNote = `Proyeksi jalur tinggi saat ini (~${projectedCm} cm) masih di bawah rentang TPG. Optimalkan protein hewani, tidur cukup, & pantau rutin bersama DSA.`;
    } else if (projectedCm > tpgMaxCm) {
      trajectoryStatus = 'above';
      trajectoryNote = `Proyeksi jalur tinggi saat ini (~${projectedCm} cm) melampaui batas atas TPG — pertahankan pola gizi & tidur sehatnya!`;
    } else {
      trajectoryStatus = 'on_track';
      trajectoryNote = `Proyeksi jalur tinggi saat ini (~${projectedCm} cm) berjalan selaras di dalam rentang potensi genetik (TPG).`;
    }
  }

  const refHeightM = (projectedCm ?? tpgMidCm) / 100;
  const healthyWeightMinKg = Math.round(18.5 * refHeightM * refHeightM);
  const healthyWeightMaxKg = Math.round(22.9 * refHeightM * refHeightM);

  return {
    tpgMidCm,
    tpgMinCm,
    tpgMaxCm,
    projectedCm,
    trajectoryStatus,
    trajectoryNote,
    healthyWeightMinKg,
    healthyWeightMaxKg,
  };
}
