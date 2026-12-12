import { ChildPhase, ChildProfile } from '../types/dekap';

export function getChildAgeInfo(child: ChildProfile): {
  phase: ChildPhase;
  months: number;
  pregnancyWeek?: number;
  shortLabel: string;
  phaseLabel: string;
} {
  const now = new Date();
  const target = new Date(child.dateIso + 'T00:00:00');

  if (child.status === 'pregnant') {
    const msPerWeek = 7 * 24 * 60 * 60 * 1000;
    const weeksUntilDue = Math.round((target.getTime() - now.getTime()) / msPerWeek);
    const week = Math.max(4, Math.min(42, 40 - weeksUntilDue));
    return {
      phase: 'pregnancy',
      months: -1,
      pregnancyWeek: week,
      shortLabel: `${week}w`,
      phaseLabel: `Minggu ke-${week}`,
    };
  }

  let months = (now.getFullYear() - target.getFullYear()) * 12 + (now.getMonth() - target.getMonth());
  if (now.getDate() < target.getDate()) months -= 1;
  months = Math.max(0, months);

  let phase: ChildPhase = 'toddler';
  let phaseLabel = 'Eksplorasi';
  if (months < 6) {
    phase = 'baby';
    phaseLabel = 'Bayi Awal';
  } else if (months < 13) {
    phase = 'mpasi';
    phaseLabel = 'MPASI';
  }

  let shortLabel = `${months}b`;
  if (months >= 12) {
    const yrs = Math.floor(months / 12);
    const rem = months % 12;
    shortLabel = rem > 0 ? `${yrs}t ${rem}b` : `${yrs}t`;
  }

  return { phase, months, shortLabel, phaseLabel };
}
