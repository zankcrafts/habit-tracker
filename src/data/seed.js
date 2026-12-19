export const MAX_HABIT_NAME_LENGTH = 60;

export const MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export const MONTH_SHORT_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

export const DAY_SHORT_NAMES = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
export const DAY_LONG_NAMES = [
  'Minggu',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
];

export const GOAL_STATUSES = ['Belum Mulai', 'Berjalan', 'Tercapai'];

export const CATEGORY_COLOR_OPTIONS = [
  '#0d9488', // Teal
  '#7c3aed', // Violet
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#0ea5e9', // Sky
  '#f43f5e', // Rose
];

export const createDefaultSettings = () => ({
  judul: 'Habit Tracker Produktif',
  tahun: 2026,
  simbolSelesai: '✓',
  simbolTerlewat: '✕',
  batasSangatBaik: 80,
  batasCukupBaik: 50,
  tema: 'auto', // 'auto' | 'terang' | 'gelap'
  kategori: [
    {
      id: 'kat-1',
      nama: 'Fokus & Produktivitas',
      deskripsi: 'Membangun disiplin fokus dan menuntaskan prioritas utama harian.',
      emoji: '🎯',
      warna: '#0d9488',
    },
    {
      id: 'kat-2',
      nama: 'Pengembangan Diri',
      deskripsi: 'Belajar hal baru, membaca rutin, dan mencatat pelajaran penting.',
      emoji: '📚',
      warna: '#7c3aed',
    },
    {
      id: 'kat-3',
      nama: 'Kesehatan Fisik',
      deskripsi: 'Menjaga kebugaran tubuh, asupan air, dan tidur yang teratur.',
      emoji: '💪',
      warna: '#10b981',
    },
    {
      id: 'kat-4',
      nama: 'Manajemen Waktu & Mental',
      deskripsi: 'Mengatur prioritas esok hari, mengurangi distraksi, dan bersyukur.',
      emoji: '🧘',
      warna: '#f59e0b',
    },
    {
      id: 'kat-5',
      nama: 'Ibadah & Sosial',
      deskripsi: 'Kategori opsional untuk aktivitas ibadah atau kebersamaan.',
      emoji: '🤲',
      warna: '#0ea5e9',
    },
    {
      id: 'kat-6',
      nama: '',
      deskripsi: '',
      emoji: '✨',
      warna: '#f43f5e',
    },
  ],
});

export const createDefaultHabits = () => [
  {
    id: 'hab-1',
    kategoriId: 'kat-1',
    nama: 'Deep Work 90 Menit Tanpa Distraksi',
    targetPerBulan: 24,
    catatan: 'Pagi hari saat energi paling tinggi',
  },
  {
    id: 'hab-2',
    kategoriId: 'kat-1',
    nama: 'Selesaikan 1 Tugas Prioritas Utama',
    targetPerBulan: 26,
    catatan: 'Tentukan sejak malam sebelumnya',
  },
  {
    id: 'hab-3',
    kategoriId: 'kat-1',
    nama: 'Rapikan Meja & Ruang Kerja',
    targetPerBulan: 25,
    catatan: '5 menit sebelum selesai aktivitas',
  },
  {
    id: 'hab-4',
    kategoriId: 'kat-2',
    nama: 'Baca Buku/Artikel Bermanfaat 20 Mnt',
    targetPerBulan: 25,
    catatan: 'Siang atau sebelum tidur',
  },
  {
    id: 'hab-5',
    kategoriId: 'kat-2',
    nama: 'Belajar Skill Baru / Latihan Praktik',
    targetPerBulan: 22,
    catatan: 'Minimal 30 menit praktik langsung',
  },
  {
    id: 'hab-6',
    kategoriId: 'kat-2',
    nama: 'Catat 1 Pelajaran Penting Hari Ini',
    targetPerBulan: 24,
    catatan: 'Tulis singkat di catatan',
  },
  {
    id: 'hab-7',
    kategoriId: 'kat-3',
    nama: 'Olahraga/Stretching Min. 20 Menit',
    targetPerBulan: 20,
    catatan: 'Pagi atau sore hari',
  },
  {
    id: 'hab-8',
    kategoriId: 'kat-3',
    nama: 'Minum Air Putih Minimal 2 Liter',
    targetPerBulan: 28,
    catatan: 'Siapkan botol minum di dekat meja',
  },
  {
    id: 'hab-9',
    kategoriId: 'kat-3',
    nama: 'Tidur Cukup 7-8 Jam & Bangun Teratur',
    targetPerBulan: 26,
    catatan: 'Jauhkan HP 30 menit sebelum tidur',
  },
  {
    id: 'hab-10',
    kategoriId: 'kat-4',
    nama: 'Susun To-Do List untuk Hari Esok',
    targetPerBulan: 26,
    catatan: 'Setiap malam pukul 21.00',
  },
  {
    id: 'hab-11',
    kategoriId: 'kat-4',
    nama: 'Batasi Scroll Medsos <1 Jam/Hari',
    targetPerBulan: 24,
    catatan: 'Aktifkan batas waktu aplikasi di HP',
  },
  {
    id: 'hab-12',
    kategoriId: 'kat-4',
    nama: 'Refleksi & Jurnal Syukur 5 Menit',
    targetPerBulan: 26,
    catatan: 'Tulis 3 hal yang disyukuri hari ini',
  },
];

export const createDefaultGoals = () => [
  {
    id: 'goal-1',
    target: 'Membangun disiplin fokus harian tanpa mudah terdistraksi',
    alasan: 'Agar waktu dan energi terkonsentrasi pada pekerjaan yang paling berdampak.',
    indikator: 'Capaian Deep Work > 75% tiap bulan',
    targetWaktu: 'Sepanjang 2026',
    status: 'Belum Mulai',
  },
  {
    id: 'goal-2',
    target: 'Menguasai 1-2 skill baru yang berdampak besar',
    alasan: 'Terus berkembang agar siap menghadapi peluang baru di tahun ini.',
    indikator: 'Minimal 12 buku/kursus selesai',
    targetWaktu: 'Desember 2026',
    status: 'Belum Mulai',
  },
  {
    id: 'goal-3',
    target: 'Menjaga energi fisik & mental tetap prima',
    alasan: 'Tubuh dan pikiran yang sehat adalah fondasi semua target lainnya.',
    indikator: 'Olahraga min. 20x/bulan & tidur teratur',
    targetWaktu: 'Sepanjang 2026',
    status: 'Belum Mulai',
  },
];

export const createDefaultMeta = (onboardingSelesai = false) => ({
  onboardingSelesai,
  terakhirBackup: null,
  lencana: [],
});

export const createEmptyState = ({ includeDefaultHabits = true, onboardingSelesai = false } = {}) => ({
  settings: createDefaultSettings(),
  habits: includeDefaultHabits ? createDefaultHabits() : [],
  checks: {},
  monthOverrides: {},
  goals: createDefaultGoals(),
  reflections: {},
  meta: createDefaultMeta(onboardingSelesai),
});

/**
 * Menghasilkan data contoh acak yang realistis (rata-rata 75–95% untuk Jan & Feb,
 * dan separuh bulan untuk Mar tgl 1–14).
 */
export function generateSimulationData(year = 2026, habits = createDefaultHabits()) {
  const activeHabits = habits.filter((h) => (h.nama || '').trim().length > 0);
  const febDays = new Date(year, 2, 0).getDate();
  const checks = {};

  const fillMonth = (monthIndex, maxDay, minRate, maxRate) => {
    const mStr = String(monthIndex + 1).padStart(2, '0');
    activeHabits.forEach((h) => {
      const rate = minRate + Math.random() * (maxRate - minRate);
      for (let d = 1; d <= maxDay; d += 1) {
        const dStr = String(d).padStart(2, '0');
        const dateKey = `${year}-${mStr}-${dStr}`;
        if (!checks[dateKey]) checks[dateKey] = {};
        checks[dateKey][h.id] = Math.random() < rate ? 'done' : 'missed';
      }
    });
  };

  fillMonth(0, 31, 0.78, 0.94); // Jan penuh
  fillMonth(1, febDays, 0.82, 0.96); // Feb penuh
  fillMonth(2, 14, 0.75, 0.95); // Mar tgl 1–14

  const reflections = {
    [`${year}-01`]: {
      wins: 'Berhasil menjaga ritme Deep Work dan minum air putih hampir setiap hari.',
      hambatan: 'Akhir pekan masih sering melewati target olahraga.',
      rencana: 'Jadwalkan peregangan ringan setiap Sabtu pagi.',
      rating: 4,
    },
    [`${year}-02`]: {
      wins: 'Konsistensi meningkat pesat dibanding Januari! Energi harian terasa lebih stabil.',
      hambatan: 'Beberapa malam masih tidur agak larut saat banyak tugas.',
      rencana: 'Pasang pengingat jauhkan HP pukul 22.00.',
      rating: 5,
    },
    [`${year}-03`]: {
      wins: 'Separuh bulan pertama berjalan lancar dan sangat konsisten.',
      hambatan: 'Perlu menjaga konsistensi membatasi scroll medsos di akhir pekan.',
      rencana: 'Lanjutkan momentum positif sampai akhir Maret.',
      rating: 4,
    },
  };

  const goals = createDefaultGoals().map((g) => ({ ...g, status: 'Berjalan' }));

  return { checks, reflections, goals };
}

/**
 * Fixture tetap khusus unit test agar angka wajib di spesifikasi selalu presisi:
 * - Januari 2026: 273 / 296 (92,23%)
 * - Februari 2026: 282 / 296 (95,27%), rekor harian 100%, rata-rata 10,1 kebiasaan/hari
 * - Maret 2026 (tgl 1–14): 145 / 296 (48,99%)
 * - Total 1 tahun: 700 / 3.552; rata-rata aktif: 78,83% (3 bulan aktif)
 */
export function buildFixedTestFixture(year = 2026, habits = createDefaultHabits()) {
  const activeHabits = habits.filter((h) => (h.nama || '').trim().length > 0);
  const febDays = new Date(year, 2, 0).getDate();
  const checks = {};

  const assignExact = (monthIndex, maxDay, exactDone, forceFullDay = false) => {
    const mStr = String(monthIndex + 1).padStart(2, '0');
    const count = activeHabits.length;
    if (count === 0) return;

    // Inisialisasi semua sel sebagai 'missed'
    for (let d = 1; d <= maxDay; d += 1) {
      const key = `${year}-${mStr}-${String(d).padStart(2, '0')}`;
      checks[key] = {};
      activeHabits.forEach((h) => {
        checks[key][h.id] = 'missed';
      });
    }

    let remaining = Math.min(exactDone, maxDay * count);

    // Pastikan hari ke-1 terisi 100% jika diminta (untuk uji rekor harian 100%)
    if (forceFullDay && remaining >= count) {
      const key = `${year}-${mStr}-01`;
      activeHabits.forEach((h) => {
        checks[key][h.id] = 'done';
      });
      remaining -= count;
    }

    // Sebar sisa centang merata ke seluruh hari bulan itu (round-robin per hari)
    // sehingga semua hari aktif terisi (Feb: 282 / 28 = 10,1 kebiasaan/hari).
    const startDay = forceFullDay ? 2 : 1;
    let hIdx = 0;
    while (remaining > 0 && hIdx < count) {
      for (let d = startDay; d <= maxDay && remaining > 0; d += 1) {
        const key = `${year}-${mStr}-${String(d).padStart(2, '0')}`;
        checks[key][activeHabits[hIdx].id] = 'done';
        remaining -= 1;
      }
      hIdx += 1;
    }
  };

  assignExact(0, 31, 273, true);
  assignExact(1, febDays, 282, true);
  assignExact(2, 14, 145, true);

  return checks;
}
