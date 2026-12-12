export type KpspDomain = 'Motorik Kasar' | 'Motorik Halus' | 'Bahasa' | 'Sosial-Mandiri';

export interface KpspMilestone {
  id: string;
  domain: KpspDomain;
  title: string;
}

export interface KpspAgeBracket {
  id: string;
  label: string;
  minMonths: number;
  maxMonths: number;
  milestones: KpspMilestone[];
  redFlags: string[];
}

export interface IdaiMpasiGuide {
  id: string;
  ageLabel: string;
  minMonths: number;
  maxMonths: number;
  texture: string;
  frequency: string;
  portion: string;
  highlight: string;
  feedingRules: string[];
}

/**
 * Milestone perkembangan berbasis KPSP (Kuesioner Pra Skrining Perkembangan)
 * & Red Flags (Tanda Bahaya) rekomendasi IDAI / Kemenkes.
 */
export const IDAI_KPSP_BRACKETS: KpspAgeBracket[] = [
  {
    id: 'kpsp-0-3',
    label: '0–3 Bulan',
    minMonths: 0,
    maxMonths: 3,
    milestones: [
      { id: 'k-03-1', domain: 'Motorik Kasar', title: 'Mengangkat kepala 45° saat tengkurap (tummy time)' },
      { id: 'k-03-2', domain: 'Motorik Halus', title: 'Mengikuti gerak benda/wajah dengan mata dari kiri ke kanan' },
      { id: 'k-03-3', domain: 'Bahasa', title: 'Mengoceh lembut (cooing: “aaa”, “uuu”) saat diajak bicara' },
      { id: 'k-03-4', domain: 'Sosial-Mandiri', title: 'Membalas senyuman sosial saat ditatap orang tua' },
    ],
    redFlags: [
      'Tidak bereaksi atau tidak terkejut terhadap suara keras',
      'Belum membalas senyuman atau tidak menatap wajah di usia 3 bulan',
      'Tubuh terasa sangat lemas atau terlalu kaku saat digendong',
    ],
  },
  {
    id: 'kpsp-4-6',
    label: '4–6 Bulan',
    minMonths: 4,
    maxMonths: 6,
    milestones: [
      { id: 'k-46-1', domain: 'Motorik Kasar', title: 'Berguling dari telentang ke tengkurap dan sebaliknya' },
      { id: 'k-46-2', domain: 'Motorik Halus', title: 'Meraih dan menggenggam mainan yang diletakkan di depannya' },
      { id: 'k-46-3', domain: 'Bahasa', title: 'Menoleh ke arah sumber suara dan tertawa lepas' },
      { id: 'k-46-4', domain: 'Sosial-Mandiri', title: 'Mengenali wajah orang terdekat dan antusias saat diajak main' },
    ],
    redFlags: [
      'Belum bisa menegakkan kepala dengan stabil di usia 4–6 bulan',
      'Belum pernah berguling sama sekali di usia 6 bulan',
      'Tidak meraih benda atau hanya memakai satu sisi tangan saja',
    ],
  },
  {
    id: 'kpsp-7-9',
    label: '7–9 Bulan',
    minMonths: 7,
    maxMonths: 9,
    milestones: [
      { id: 'k-79-1', domain: 'Motorik Kasar', title: 'Duduk tegak sendiri tanpa sandaran & mulai merangkak' },
      { id: 'k-79-2', domain: 'Motorik Halus', title: 'Memindahkan benda dari satu tangan ke tangan lain' },
      { id: 'k-79-3', domain: 'Bahasa', title: 'Babbling suku kata berulang (“ba-ba”, “ma-ma”, “da-da”)' },
      { id: 'k-79-4', domain: 'Sosial-Mandiri', title: 'Menoleh saat dipanggil namanya & main cilukba' },
    ],
    redFlags: [
      'Belum bisa duduk tanpa bantuan di usia 9 bulan',
      'Tidak menoleh saat dipanggil nama atau tidak ada kontak mata',
      'Belum mengeluarkan suara babbling (“ba-ba”, “ma-ma”)',
    ],
  },
  {
    id: 'kpsp-10-12',
    label: '10–12 Bulan',
    minMonths: 10,
    maxMonths: 12,
    milestones: [
      { id: 'k-1012-1', domain: 'Motorik Kasar', title: 'Berdiri berpegangan dan mulai merambat di pinggir sofa' },
      { id: 'k-1012-2', domain: 'Motorik Halus', title: 'Mengambil makanan kecil dengan ibu jari & telunjuk (pincer grasp)' },
      { id: 'k-1012-3', domain: 'Bahasa', title: 'Menunjuk benda yang diinginkan & melambaikan tangan “dadah”' },
      { id: 'k-1012-4', domain: 'Sosial-Mandiri', title: 'Minum dari gelas terbuka dengan bantuan orang tua' },
    ],
    redFlags: [
      'Belum bisa menunjuk benda atau melambaikan tangan di usia 12 bulan',
      'Tidak mampu menopang berat badan di kaki saat diberdirikan',
      'Kehilangan kemampuan bicara atau sosial yang sebelumnya sudah bisa',
    ],
  },
  {
    id: 'kpsp-13-18',
    label: '13–18 Bulan',
    minMonths: 13,
    maxMonths: 18,
    milestones: [
      { id: 'k-1318-1', domain: 'Motorik Kasar', title: 'Berjalan mandiri tanpa berpegangan dengan langkah stabil' },
      { id: 'k-1318-2', domain: 'Motorik Halus', title: 'Menyusun 2–3 balok & mencoret-coret spontan dengan krayon' },
      { id: 'k-1318-3', domain: 'Bahasa', title: 'Mengucapkan minimal 3–6 kata bermakna & paham instruksi 1 langkah' },
      { id: 'k-1318-4', domain: 'Sosial-Mandiri', title: 'Makan sendiri dengan sendok (meski masih sedikit tumpah)' },
    ],
    redFlags: [
      'Belum bisa berjalan mandiri di usia 18 bulan',
      'Belum mengucapkan 1 pun kata bermakna di usia 16–18 bulan',
      'Tidak menunjuk untuk berbagi ketertarikan (joint attention)',
    ],
  },
  {
    id: 'kpsp-19-24',
    label: '19–24 Bulan',
    minMonths: 19,
    maxMonths: 24,
    milestones: [
      { id: 'k-1924-1', domain: 'Motorik Kasar', title: 'Berlari pelan, menendang bola, dan naik tangga berpegangan' },
      { id: 'k-1924-2', domain: 'Motorik Halus', title: 'Menyusun 4–6 balok & membalik halaman buku tebal' },
      { id: 'k-1924-3', domain: 'Bahasa', title: 'Merangkai 2 kata bermakna (“mau minum”, “mama bobo”)' },
      { id: 'k-1924-4', domain: 'Sosial-Mandiri', title: 'Meniru pekerjaan rumah sederhana & main pura-pura (pretend play)' },
    ],
    redFlags: [
      'Belum bisa merangkai 2 kata spontan di usia 24 bulan',
      'Tidak memahami instruksi sederhana 2 langkah tanpa gestur',
      'Tidak meniru kata atau tindakan orang sekitar',
    ],
  },
  {
    id: 'kpsp-25-36',
    label: '2–3 Tahun',
    minMonths: 25,
    maxMonths: 36,
    milestones: [
      { id: 'k-2536-1', domain: 'Motorik Kasar', title: 'Melompat dengan dua kaki & mengayuh sepeda roda tiga' },
      { id: 'k-2536-2', domain: 'Motorik Halus', title: 'Menuang air/beras dengan dua tangan & menggambar garis lurus' },
      { id: 'k-2536-3', domain: 'Bahasa', title: 'Bicara kalimat 3+ kata yang mulai dipahami orang di luar keluarga' },
      { id: 'k-2536-4', domain: 'Sosial-Mandiri', title: 'Membantu membereskan mainan & melepas baju/celana sederhana' },
    ],
    redFlags: [
      'Bicara belum jelas sehingga orang tua pun sulit memahami',
      'Belum bisa berbicara dalam kalimat pendek 2–3 kata di usia 3 tahun',
      'Tidak mau bermain bersama atau tidak ada minat pada anak sebaya',
    ],
  },
  {
    id: 'kpsp-37-60',
    label: '3–5 Tahun',
    minMonths: 37,
    maxMonths: 60,
    milestones: [
      { id: 'k-3760-1', domain: 'Motorik Kasar', title: 'Berdiri satu kaki 3–5 detik & menangkap bola besar' },
      { id: 'k-3760-2', domain: 'Motorik Halus', title: 'Menggambar lingkaran/orang sederhana & memakai gunting anak' },
      { id: 'k-3760-3', domain: 'Bahasa', title: 'Bercerita singkat pengalaman hari ini & bertanya “mengapa?”' },
      { id: 'k-3760-4', domain: 'Sosial-Mandiri', title: 'Toilet training mandiri siang hari & mau bergantian saat bermain' },
    ],
    redFlags: [
      'Kesulitan berinteraksi atau menghindari kontak mata dengan teman sebaya',
      'Tidak bisa mengikuti cerita sederhana atau menjawab pertanyaan dasar',
      'Sering jatuh atau kesulitan koordinasi tangan-mata yang mencolok',
    ],
  },
];

export function getKpspBracketForAge(ageMonths: number): KpspAgeBracket {
  const clamped = Math.max(0, ageMonths);
  return (
    IDAI_KPSP_BRACKETS.find((b) => clamped >= b.minMonths && clamped <= b.maxMonths) ??
    IDAI_KPSP_BRACKETS[IDAI_KPSP_BRACKETS.length - 1]
  );
}

/**
 * Panduan MPASI & Feeding Rules resmi IDAI berdasarkan usia anak.
 */
export const IDAI_MPASI_GUIDES: IdaiMpasiGuide[] = [
  {
    id: 'mpasi-pre',
    ageLabel: '0–5 Bulan (ASI Eksklusif)',
    minMonths: 0,
    maxMonths: 5,
    texture: 'ASI eksklusif (atau susu formula sesuai indikasi medis)',
    frequency: 'Sesuai kebutuhan bayi (on demand)',
    portion: 'Cukup ASI — belum perlu air putih atau makanan padat',
    highlight: 'Pantau tanda siap MPASI menjelang 6 bulan: kepala tegak, duduk dengan bantuan, tertarik pada makanan.',
    feedingRules: [
      'Susui bayi secara responsif setiap menunjukkan tanda lapar awal',
      'Siapkan jadwal makan teratur menjelang usia 6 bulan',
    ],
  },
  {
    id: 'mpasi-6-8',
    ageLabel: '6–8 Bulan (MPASI Awal)',
    minMonths: 6,
    maxMonths: 8,
    texture: 'Bubur kental (tidak encer/tumpah dari sendok) → bertahap lumat kasar',
    frequency: '2–3× makan utama + 1–2× selingan',
    portion: 'Mulai 2–3 sdm, naik bertahap hingga ½ mangkuk (125 ml)',
    highlight: 'Menu lengkap sejak hari pertama: Karbo + Protein Hewani (utamakan zat besi) + Lemak tambahan + sedikit sayur/buah.',
    feedingRules: [
      'Durasi makan maksimal 30 menit — akhiri dengan tenang meski belum habis',
      'Tanpa distraksi gadget, TV, atau mainan saat makan',
      'Kenalkan alergen umum (telur, ikan, kacang) sejak 6 bulan tanpa ditunda',
    ],
  },
  {
    id: 'mpasi-9-11',
    ageLabel: '9–11 Bulan (Naik Tekstur)',
    minMonths: 9,
    maxMonths: 11,
    texture: 'Cincang halus / cincang kasar + finger food yang mudah digenggam',
    frequency: '3–4× makan utama + 1–2× selingan',
    portion: '½ – ¾ mangkuk (125–200 ml) tiap makan',
    highlight: 'Wajib naik tekstur sebelum 10 bulan agar kemampuan mengunyah & bicara berkembang optimal.',
    feedingRules: [
      'Jadwal makan teratur (jeda 2–3 jam dari ASI/selingan agar anak lapar)',
      'Biarkan anak berlatih memegang finger food untuk melatih pincer grasp',
      'Tawarkan air putih dari gelas terbuka saat makan',
    ],
  },
  {
    id: 'mpasi-12-23',
    ageLabel: '12–23 Bulan (Makanan Keluarga)',
    minMonths: 12,
    maxMonths: 23,
    texture: 'Makanan keluarga (diiris/dicincang sesuai kemampuan mengunyah)',
    frequency: '3–4× makan utama + 1–2× selingan bergizi',
    portion: '¾ – 1 mangkuk (200–250 ml) tiap makan',
    highlight: 'Makanan padat kini menjadi sumber gizi utama; tetap sertakan protein hewani di setiap porsi.',
    feedingRules: [
      'Makan bersama di meja makan tanpa layar/gadget',
      'Jangan memaksa atau menjadikan makanan sebagai hadiah/hukuman',
      'Durasi makan tetap maksimal 30 menit',
    ],
  },
  {
    id: 'mpasi-24-plus',
    ageLabel: '2–5 Tahun (Gizi Seimbang)',
    minMonths: 24,
    maxMonths: 72,
    texture: 'Makanan keluarga penuh dengan variasi rasa & warna',
    frequency: '3× makan utama + 2× selingan sehat',
    portion: '1 piring kecil gizi seimbang (karbo, protein hewani/nabati, sayur, buah)',
    highlight: 'Libatkan anak memilih atau menyiapkan makanan sederhana untuk mengurangi picky eating.',
    feedingRules: [
      'Terapkan pembagian peran: ortu tentukan apa & kapan, anak tentukan seberapa banyak',
      'Batasi gula tambahan & camilan ultra-proses sebelum jam makan',
      'Jaga suasana makan hangat & bebas gadget',
    ],
  },
];

export function getIdaiMpasiGuideForAge(ageMonths: number): IdaiMpasiGuide {
  const clamped = Math.max(0, ageMonths);
  return (
    IDAI_MPASI_GUIDES.find((g) => clamped >= g.minMonths && clamped <= g.maxMonths) ??
    IDAI_MPASI_GUIDES[IDAI_MPASI_GUIDES.length - 1]
  );
}

export interface IdaiSleepGuide {
  ageLabel: string;
  totalHours: string;
  napHint: string;
  tip: string;
}

/**
 * Kebutuhan tidur harian anak menurut IDAI / AASM berdasarkan usia.
 */
export function getIdaiSleepGuideForAge(ageMonths: number): IdaiSleepGuide {
  if (ageMonths < 4) {
    return {
      ageLabel: '0–3 Bulan',
      totalHours: '14–17 jam / hari',
      napHint: 'Tidur singkat 3–5× sepanjang hari',
      tip: 'Pola tidur masih berkembang — kenalkan beda siang & malam dengan cahaya redup.',
    };
  }
  if (ageMonths < 12) {
    return {
      ageLabel: '4–12 Bulan',
      totalHours: '12–16 jam / hari',
      napHint: 'Termasuk 2–3× tidur siang',
      tip: 'Rutinitas tenang 20–30 menit sebelum tidur (mandi hangat, dongeng, suara lembut).',
    };
  }
  if (ageMonths < 36) {
    return {
      ageLabel: '1–2 Tahun',
      totalHours: '11–14 jam / hari',
      napHint: 'Termasuk 1–2× tidur siang',
      tip: 'Jaga jam tidur malam konsisten & hindari layar minimal 1 jam sebelum tidur.',
    };
  }
  return {
    ageLabel: '3–5 Tahun',
    totalHours: '10–13 jam / hari',
    napHint: 'Termasuk 1× tidur siang (atau waktu tenang)',
    tip: 'Cerita pendek sebelum tidur membantu anak merasa aman & lebih cepat terlelap.',
  };
}
