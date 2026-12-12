export interface IdaiVaccineItem {
  id: string;
  name: string;
  doseLabel: string;
  ageMonths: number;
  /** Optional day offset (e.g. BCG at 14 days) */
  dayOffset?: number;
  ageGroup: string;
  category: 'Wajib IDAI' | 'Anjuran IDAI';
  prevents: string;
  note?: string;
}

/**
 * Jadwal Imunisasi Anak 0–5 Tahun berdasarkan rekomendasi IDAI 2023/2024.
 * Untuk panduan orang tua — selalu konsultasikan jadwal & vaksin kejar dengan DSA.
 */
export const IDAI_VACCINES: IdaiVaccineItem[] = [
  // 0 Bulan (Saat Lahir)
  {
    id: 'v-hb0',
    name: 'Hepatitis B (HB-0)',
    doseLabel: 'Dosis 0',
    ageMonths: 0,
    ageGroup: 'Saat Lahir (0 bln)',
    category: 'Wajib IDAI',
    prevents: 'Infeksi virus Hepatitis B pada hati',
    note: 'Diberikan dalam 12–24 jam pertama setelah lahir.',
  },
  {
    id: 'v-polio0',
    name: 'Polio 0 (OPV)',
    doseLabel: 'Tetes 0',
    ageMonths: 0,
    ageGroup: 'Saat Lahir (0 bln)',
    category: 'Wajib IDAI',
    prevents: 'Poliomielitis (kelumpuhan)',
    note: 'Diberikan saat bayi baru lahir sebelum pulang dari RS.',
  },

  // < 1 Bulan
  {
    id: 'v-bcg',
    name: 'BCG',
    doseLabel: '1 Dosis',
    ageMonths: 0,
    dayOffset: 14,
    ageGroup: 'Usia < 1 Bulan',
    category: 'Wajib IDAI',
    prevents: 'Tuberkulosis (TBC) berat',
    note: 'Optimal diberikan sebelum usia 1 bulan.',
  },

  // 2 Bulan
  {
    id: 'v-dtp1',
    name: 'DTP · Polio · Hib · HepB 1',
    doseLabel: 'Combo 1',
    ageMonths: 2,
    ageGroup: 'Usia 2 Bulan',
    category: 'Wajib IDAI',
    prevents: 'Difteri, Tetanus, Pertusis, Polio, Hib & Hepatitis B',
    note: 'Tersedia dalam vaksin kombinasi (pentavalen / heksavalen).',
  },
  {
    id: 'v-pcv1',
    name: 'PCV 1 (Pneumokokus)',
    doseLabel: 'Dosis 1',
    ageMonths: 2,
    ageGroup: 'Usia 2 Bulan',
    category: 'Wajib IDAI',
    prevents: 'Pneumonia & meningitis akibat pneumokokus',
  },
  {
    id: 'v-rota1',
    name: 'Rotavirus 1',
    doseLabel: 'Dosis 1',
    ageMonths: 2,
    ageGroup: 'Usia 2 Bulan',
    category: 'Wajib IDAI',
    prevents: 'Diare berat & dehidrasi akibat rotavirus',
  },

  // 3 Bulan
  {
    id: 'v-dtp2',
    name: 'DTP · Polio · Hib · HepB 2',
    doseLabel: 'Combo 2',
    ageMonths: 3,
    ageGroup: 'Usia 3 Bulan',
    category: 'Wajib IDAI',
    prevents: 'Difteri, Tetanus, Pertusis, Polio, Hib & Hepatitis B',
  },

  // 4 Bulan
  {
    id: 'v-dtp3',
    name: 'DTP · Polio · Hib · HepB 3',
    doseLabel: 'Combo 3',
    ageMonths: 4,
    ageGroup: 'Usia 4 Bulan',
    category: 'Wajib IDAI',
    prevents: 'Difteri, Tetanus, Pertusis, Polio, Hib & Hepatitis B',
  },
  {
    id: 'v-pcv2',
    name: 'PCV 2 (Pneumokokus)',
    doseLabel: 'Dosis 2',
    ageMonths: 4,
    ageGroup: 'Usia 4 Bulan',
    category: 'Wajib IDAI',
    prevents: 'Pneumonia & meningitis akibat pneumokokus',
  },
  {
    id: 'v-rota2',
    name: 'Rotavirus 2',
    doseLabel: 'Dosis 2',
    ageMonths: 4,
    ageGroup: 'Usia 4 Bulan',
    category: 'Wajib IDAI',
    prevents: 'Diare berat akibat rotavirus',
  },

  // 6 Bulan
  {
    id: 'v-pcv3',
    name: 'PCV 3 (Pneumokokus)',
    doseLabel: 'Dosis 3',
    ageMonths: 6,
    ageGroup: 'Usia 6 Bulan',
    category: 'Wajib IDAI',
    prevents: 'Pneumonia & meningitis akibat pneumokokus',
  },
  {
    id: 'v-rota3',
    name: 'Rotavirus 3 (Pentavalen)',
    doseLabel: 'Dosis 3',
    ageMonths: 6,
    ageGroup: 'Usia 6 Bulan',
    category: 'Anjuran IDAI',
    prevents: 'Diare berat rotavirus (khusus jenis pentavalen 3 dosis)',
  },
  {
    id: 'v-flu1',
    name: 'Influenza 1 (Trivalen)',
    doseLabel: 'Dosis 1',
    ageMonths: 6,
    ageGroup: 'Usia 6 Bulan',
    category: 'Anjuran IDAI',
    prevents: 'Influenza berat & komplikasinya',
    note: 'Rekomendasi terbaru IDAI memakai vaksin influenza trivalen; diulang 1 bulan kemudian lalu 1× tiap tahun.',
  },

  // 7 Bulan
  {
    id: 'v-flu2',
    name: 'Influenza 2 (Trivalen)',
    doseLabel: 'Dosis 2',
    ageMonths: 7,
    ageGroup: 'Usia 7 Bulan',
    category: 'Anjuran IDAI',
    prevents: 'Melengkapi dosis primer influenza trivalen, lalu ulangan 1× setiap tahun',
  },

  // 9 Bulan
  {
    id: 'v-mr1',
    name: 'MR 1 (Campak & Rubella)',
    doseLabel: 'Dosis 1',
    ageMonths: 9,
    ageGroup: 'Usia 9 Bulan',
    category: 'Wajib IDAI',
    prevents: 'Campak (Measles) & Rubella',
  },
  {
    id: 'v-je1',
    name: 'Japanese Encephalitis (JE) 1',
    doseLabel: 'Dosis 1',
    ageMonths: 9,
    ageGroup: 'Usia 9 Bulan',
    category: 'Anjuran IDAI',
    prevents: 'Radang otak JE (terutama wilayah endemis)',
  },

  // 12 Bulan (1 Tahun)
  {
    id: 'v-pcv4',
    name: 'PCV 4 (Booster)',
    doseLabel: 'Booster',
    ageMonths: 12,
    ageGroup: 'Usia 12 Bulan (1 Thn)',
    category: 'Wajib IDAI',
    prevents: 'Penguat perlindungan pneumokokus',
  },
  {
    id: 'v-var1',
    name: 'Varicella 1 (Cacar Air)',
    doseLabel: 'Dosis 1',
    ageMonths: 12,
    ageGroup: 'Usia 12 Bulan (1 Thn)',
    category: 'Anjuran IDAI',
    prevents: 'Cacar air (Varicella)',
  },
  {
    id: 'v-hepa1',
    name: 'Hepatitis A 1',
    doseLabel: 'Dosis 1',
    ageMonths: 12,
    ageGroup: 'Usia 12 Bulan (1 Thn)',
    category: 'Anjuran IDAI',
    prevents: 'Infeksi hati Hepatitis A',
  },

  // 14 Bulan
  {
    id: 'v-var2',
    name: 'Varicella 2 (Cacar Air)',
    doseLabel: 'Dosis 2',
    ageMonths: 14,
    ageGroup: 'Usia 14 Bulan',
    category: 'Anjuran IDAI',
    prevents: 'Dosis kedua cacar air (jarak 6 mgg – 3 bln dari dosis 1)',
  },

  // 18 Bulan
  {
    id: 'v-dtp4',
    name: 'DTP · Polio · Hib · HepB 4',
    doseLabel: 'Booster 1',
    ageMonths: 18,
    ageGroup: 'Usia 18 Bulan',
    category: 'Wajib IDAI',
    prevents: 'Penguat Difteri, Tetanus, Pertusis, Polio, Hib & HepB',
  },
  {
    id: 'v-mmr1',
    name: 'MMR / MR 2',
    doseLabel: 'Booster',
    ageMonths: 18,
    ageGroup: 'Usia 18 Bulan',
    category: 'Wajib IDAI',
    prevents: 'Campak, Gondongan (Mumps) & Rubella',
  },
  {
    id: 'v-hepa2',
    name: 'Hepatitis A 2',
    doseLabel: 'Dosis 2',
    ageMonths: 18,
    ageGroup: 'Usia 18 Bulan',
    category: 'Anjuran IDAI',
    prevents: 'Melengkapi perlindungan Hepatitis A (6–12 bln setelah dosis 1)',
  },

  // 24 Bulan (2 Tahun)
  {
    id: 'v-tifoid1',
    name: 'Tifoid 1',
    doseLabel: 'Dosis 1',
    ageMonths: 24,
    ageGroup: 'Usia 24 Bulan (2 Thn)',
    category: 'Anjuran IDAI',
    prevents: 'Demam tifoid (tifus), diulang tiap 3 tahun',
  },
  {
    id: 'v-je2',
    name: 'Japanese Encephalitis (JE) 2',
    doseLabel: 'Booster',
    ageMonths: 24,
    ageGroup: 'Usia 24 Bulan (2 Thn)',
    category: 'Anjuran IDAI',
    prevents: 'Booster radang otak JE (1–2 tahun setelah dosis 1)',
  },

  // 48 Bulan (4 Tahun) — Pembaruan terbaru IDAI
  {
    id: 'v-dengue1',
    name: 'Dengue 1 (DBD / TAK-003)',
    doseLabel: 'Dosis 1',
    ageMonths: 48,
    ageGroup: 'Usia 4 Tahun',
    category: 'Anjuran IDAI',
    prevents: 'Demam Berdarah Dengue (DBD) berat',
    note: 'Diperluas mulai usia 4 tahun tanpa perlu tes serologi terlebih dahulu.',
  },
  {
    id: 'v-dengue2',
    name: 'Dengue 2 (DBD / TAK-003)',
    doseLabel: 'Dosis 2',
    ageMonths: 51,
    ageGroup: 'Usia 4 Tahun 3 Bulan',
    category: 'Anjuran IDAI',
    prevents: 'Melengkapi 2 dosis perlindungan DBD (jarak 3 bulan dari dosis 1)',
    note: 'Tidak memerlukan dosis booster tambahan.',
  },

  // 60 Bulan (5 Tahun)
  {
    id: 'v-dtp5',
    name: 'DTP · Polio 5',
    doseLabel: 'Booster 2',
    ageMonths: 60,
    ageGroup: 'Usia 5 Tahun',
    category: 'Wajib IDAI',
    prevents: 'Booster pra-sekolah Difteri, Tetanus, Pertusis & Polio',
  },
  {
    id: 'v-mmr2',
    name: 'MMR 2',
    doseLabel: 'Dosis 2',
    ageMonths: 60,
    ageGroup: 'Usia 5 Tahun',
    category: 'Wajib IDAI',
    prevents: 'Booster pra-sekolah Campak, Gondongan & Rubella',
  },
];

export function getVaccineDueDate(birthIso: string, vaccine: IdaiVaccineItem): Date {
  const base = new Date(`${birthIso}T08:00:00`);
  if (!Number.isFinite(base.getTime())) return new Date();
  const d = new Date(base.getTime());
  d.setMonth(d.getMonth() + vaccine.ageMonths);
  if (vaccine.dayOffset) {
    d.setDate(d.getDate() + vaccine.dayOffset);
  }
  return d;
}

export function formatShortIdDate(date: Date): string {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

export function getDaysFromToday(target: Date): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const t = new Date(target.getTime());
  t.setHours(0, 0, 0, 0);
  return Math.round((t.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}
