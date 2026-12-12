import { ChildProfile, FoodJournalEntry, GrowthEntry, JournalEntry, MilestoneItem } from '../types/dekap';
export { FIRST_FOODS } from './firstFoods';
export { ANIMAL_SOUNDS, BEDTIME_STORIES, CONTRAST_CARDS, PLAY_ACTIVITIES } from './playGuidance';

export const INITIAL_CHILDREN: ChildProfile[] = [
  {
    id: 'child-kala',
    name: 'Kala',
    status: 'born',
    gender: 'boy',
    dateIso: '2024-08-06', // ~2t 4b
    accentColor: '#4E7861',
  },
  {
    id: 'child-nara',
    name: 'Nara',
    status: 'born',
    gender: 'girl',
    dateIso: '2026-04-06', // ~8b (MPASI)
    accentColor: '#D97757',
  },
  {
    id: 'child-adik',
    name: 'Calon Adik',
    status: 'pregnant',
    dateIso: '2027-02-28', // ~28w
    accentColor: '#7A6694',
    kickCountToday: 6,
    hospitalBagChecked: ['baju-bayi', 'dokumen', 'selimut'],
  },
];

export const INITIAL_GROWTH: GrowthEntry[] = [
  { id: 'g-k5', childId: 'child-kala', dateIso: '2026-12-01', weightKg: 13.1, heightCm: 90.5, headCm: 48.8 },
  { id: 'g-k4', childId: 'child-kala', dateIso: '2026-08-06', weightKg: 12.2, heightCm: 87.2, headCm: 48.2 },
  { id: 'g-k3', childId: 'child-kala', dateIso: '2026-02-06', weightKg: 10.9, heightCm: 82.0, headCm: 47.1 },
  { id: 'g-k2', childId: 'child-kala', dateIso: '2025-08-06', weightKg: 9.6, heightCm: 75.8, headCm: 45.8 },
  { id: 'g-k1', childId: 'child-kala', dateIso: '2025-02-06', weightKg: 7.9, heightCm: 67.5, headCm: 43.3 },
  { id: 'g-n4', childId: 'child-nara', dateIso: '2026-12-01', weightKg: 8.1, heightCm: 69.5, headCm: 43.8 },
  { id: 'g-n3', childId: 'child-nara', dateIso: '2026-10-06', weightKg: 7.3, heightCm: 66.0, headCm: 42.4 },
  { id: 'g-n2', childId: 'child-nara', dateIso: '2026-08-06', weightKg: 6.3, heightCm: 62.2, headCm: 40.8 },
  { id: 'g-n1', childId: 'child-nara', dateIso: '2026-06-06', weightKg: 5.1, heightCm: 57.1, headCm: 38.6 },
];

export const INITIAL_FOOD_JOURNAL: FoodJournalEntry[] = [
  {
    id: 'fj-1',
    childId: 'child-nara',
    subject: 'child',
    dateIso: '2026-12-05',
    mealTime: 'Pagi',
    foods: ['Telur Ayam', 'Oat', 'Pisang'],
    symptoms: ['Ruam pipi / kulit'],
    severity: 'mild',
    onsetHint: '~2 jam setelah makan',
    note: 'Bintik merah halus di sekitar dagu setelah coba putih telur pertama kali. Coba pantau 3 hari.',
  },
  {
    id: 'fj-2',
    childId: 'child-nara',
    subject: 'mother',
    dateIso: '2026-12-04',
    mealTime: 'Siang',
    foods: ['Susu UHT/Sapi', 'Keju'],
    symptoms: ['Kembung / gas'],
    severity: 'mild',
    onsetHint: '~4 jam (via ASI)',
    note: 'Ibu minum es kopi susu siang hari; sorenya Nara agak rewel dan perut kembung.',
  },
  {
    id: 'fj-3',
    childId: 'child-nara',
    subject: 'child',
    dateIso: '2026-12-03',
    mealTime: 'Siang',
    foods: ['Avokad', 'Ikan Salmon', 'Nasi Putih'],
    symptoms: [],
    severity: 'none',
    note: 'Lahap banget, habis 3/4 mangkok tanpa reaksi alergi.',
  },
];

export const ALLERGY_SYMPTOMS = [
  'Ruam pipi / kulit',
  'Eksim kambuh',
  'Gatal / biduran',
  'Muntah / gumoh',
  'Diare / BAB lendir',
  'Kembung / gas',
  'Rewel tak biasa',
  'Bengkak bibir / mata',
] as const;

export const INITIAL_JOURNAL: JournalEntry[] = [
  {
    id: 'j-1',
    childId: 'child-kala',
    title: 'Pertama kali tuang air sendiri',
    note: 'Kala fokus banget 15 menit mindahin air pakai spons tanpa minta bantuan.',
    dateIso: '2026-12-06',
    tint: '#F6E6D4',
    tag: 'Montessori',
  },
  {
    id: 'j-2',
    childId: 'child-nara',
    title: 'Nara ketawa lihat kakak lompat',
    note: 'Baru pertama kali dengar ketawa lepas sekeras itu sambil tummy time!',
    dateIso: '2026-12-05',
    tint: '#E3EFE8',
    tag: 'Kakak-Adik',
  },
  {
    id: 'j-3',
    childId: 'child-nara',
    title: 'Makan avokad lahap banget!',
    note: 'Tekstur tumbuk kasar langsung habis setengah mangkok tanpa GTM.',
    dateIso: '2026-12-03',
    tint: '#FBF0D9',
    tag: 'MPASI',
  },
  {
    id: 'j-4',
    childId: 'child-adik',
    title: 'USG Minggu ke-28',
    note: 'Detak jantung kuat, aktif banget gerak tiap malam pas diajak ngobrol.',
    dateIso: '2026-12-01',
    tint: '#EFE6F5',
    tag: 'Kehamilan',
  },
];

export const INITIAL_FOOD_STATUS: Record<string, Record<string, 'liked' | 'neutral' | 'allergy'>> = {
  'child-nara': {
    'f-avocado': 'liked',
    'f-banana': 'liked',
    'f-salmon': 'liked',
    'f-broccoli': 'liked',
    'f-sweetpotato': 'liked',
    'f-apple': 'neutral',
    'f-carrot': 'liked',
  },
  'child-kala': {
    'f-avocado': 'liked',
    'f-banana': 'liked',
    'f-salmon': 'liked',
    'f-broccoli': 'liked',
    'f-sweetpotato': 'liked',
    'f-egg': 'liked',
    'f-tofu': 'liked',
    'f-apple': 'liked',
    'f-chicken': 'liked',
    'f-mango': 'liked',
  },
};

export const MILESTONES: MilestoneItem[] = [
  { id: 'm-p1', phase: 'pregnancy', title: 'Kontrol USG Trimester 3', ageHint: 'Minggu 28–32' },
  { id: 'm-p2', phase: 'pregnancy', title: 'Siapkan tas lahiran & baju bayi', ageHint: 'Minggu 32' },
  { id: 'm-p3', phase: 'pregnancy', title: 'Catat pola gerakan harian janin', ageHint: 'Minggu 28+' },
  { id: 'm-b1', phase: 'baby', title: 'Mengangkat kepala saat tummy time', ageHint: '2–4 bulan' },
  { id: 'm-b2', phase: 'baby', title: 'Tersenyum membalas tatapan ortu', ageHint: '2–3 bulan' },
  { id: 'm-b3', phase: 'baby', title: 'Berguling dari telentang ke tengkurap', ageHint: '4–6 bulan' },
  { id: 'm-m1', phase: 'mpasi', title: 'Duduk tegak tanpa sandaran', ageHint: '6–8 bulan' },
  { id: 'm-m2', phase: 'mpasi', title: 'Mengambil makanan dengan jari (pincer grasp)', ageHint: '8–10 bulan' },
  { id: 'm-m3', phase: 'mpasi', title: 'Merangkak maju mengeksplor ruangan', ageHint: '7–10 bulan' },
  { id: 'm-m4', phase: 'mpasi', title: 'Minum dari gelas terbuka dengan bantuan', ageHint: '9–12 bulan' },
  { id: 'm-t1', phase: 'toddler', title: 'Menyusun 4+ balok kayu sendiri', ageHint: '18–24 bulan' },
  { id: 'm-t2', phase: 'toddler', title: 'Menuang air/beras dengan dua tangan', ageHint: '20–30 bulan' },
  { id: 'm-t3', phase: 'toddler', title: 'Mengucapkan kalimat 2–3 kata', ageHint: '24–30 bulan' },
  { id: 'm-t4', phase: 'toddler', title: 'Membantu membereskan mainan sendiri', ageHint: '24–36 bulan' },
];

export const HOSPITAL_BAG_ITEMS = [
  { id: 'dokumen', label: 'Buku KIA, KTP & kartu asuransi' },
  { id: 'baju-bayi', label: 'Baju newborn, bedong & topi lembut' },
  { id: 'selimut', label: 'Selimut hangat & kain kasa' },
  { id: 'baju-ibu', label: 'Baju menyusui kancing depan' },
  { id: 'pompa', label: 'Bantal menyusui & perlengkapan mandi' },
];
