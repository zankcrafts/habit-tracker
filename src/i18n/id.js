// Semua teks antarmuka Bahasa Indonesia dikumpulkan di satu tempat.
// Tanpa istilah teknis agar mudah dipahami siapa saja.

export const ID = {
  appName: 'Habit Tracker Produktif',
  appEdition: '1 Tahun',

  nav: {
    hariIni: 'Hari Ini',
    bulanan: 'Bulanan',
    dashboard: 'Dashboard',
    refleksi: 'Refleksi',
    pengaturan: 'Pengaturan',
    bantuan: 'Bantuan',
  },

  common: {
    batal: 'Batal',
    simpan: 'Simpan',
    hapus: 'Hapus',
    tutup: 'Tutup',
    kembali: 'Kembali',
    lanjut: 'Lanjut',
    selesai: 'Selesai',
    lewati: 'Lewati',
    urungkan: 'Urungkan',
    yaLanjutkan: 'Ya, Lanjutkan',
    lihatPanduan: 'Lihat Panduan Lengkap',
    hariIni: 'Hari Ini',
  },

  status: {
    sangatBaik: 'Sangat Baik',
    cukupBaik: 'Cukup Baik',
    perluDitingkatkan: 'Perlu Ditingkatkan',
    belumMulai: 'Belum Mulai',
    rataRataAktif: 'Rata-rata Aktif',
    totalBulanan: 'Total Bulanan',
    berjalan: 'Berjalan',
    tercapai: 'Tercapai',
  },

  offline: {
    badge: 'Mode Offline',
    updateReady: 'Versi baru tersedia',
    reload: 'Muat ulang',
  },

  install: {
    button: 'Pasang Aplikasi',
    bannerTitle: 'Pasang di layar utama',
    bannerDesc: 'Buka lebih cepat seperti aplikasi biasa, bisa dipakai tanpa internet.',
    iosTitle: 'Cara pasang di iPhone / iPad',
    iosStep: 'Tekan tombol Bagikan di bawah browser, lalu pilih Tambah ke Layar Utama.',
  },

  backupReminder: {
    title: 'Sudah backup minggu ini?',
    desc: 'Data hanya tersimpan di HP ini. Yuk simpan file cadangan agar tetap aman.',
    action: 'Simpan Cadangan',
    later: 'Nanti saja',
  },

  greetings: {
    pagi: 'Selamat pagi!',
    siang: 'Selamat siang!',
    sore: 'Selamat sore!',
    malam: 'Selamat malam!',
  },

  motivation: {
    zero: 'Yuk mulai satu kebiasaan kecil dulu',
    early: 'Langkah pertama sudah bagus! Teruskan ya.',
    half: 'Setengah jalan, lanjutkan!',
    almost: 'Tinggal sedikit lagi menuju 100%!',
    done: 'Luar biasa! Semua kebiasaan hari ini tuntas 🎉',
    empty: 'Belum ada kebiasaan aktif. Yuk tambah dulu di Pengaturan!',
  },

  hariIni: {
    subtitle: 'Ketuk kartu kebiasaan sekali untuk menandai selesai.',
    streakLabel: (n) => `🔥 ${n} hari beruntun`,
    emptyTitle: 'Belum ada kebiasaan yang dicatat',
    emptyDesc: 'Tambahkan kebiasaan baikmu di menu Pengaturan agar bisa dicentang setiap hari.',
    goSettings: 'Buka Pengaturan',
    legend: 'Ketuk 1x: Selesai • Ketuk 2x: Terlewat • Ketuk 3x: Kosong',
  },

  bulanan: {
    clearMonth: 'Hapus data bulan ini',
    emptyTitle: 'Belum ada kebiasaan aktif',
    emptyDesc: 'Tambahkan kebiasaan di menu Pengaturan untuk mulai mengisi grid bulanan.',
    customBadge: 'Kustom bulan ini',
    overrideTitle: (bulan, tahun) => `Ubah Khusus ${bulan} ${tahun}`,
    overrideDesc: 'Perubahan ini hanya berlaku di bulan ini. Bulan lain tetap mengikuti daftar utama.',
    useMaster: 'Ikut Daftar Utama',
    totalDaily: 'Total Selesai / Hari',
    activeHabits: 'Kebiasaan Aktif',
    dailyPct: '% Capaian Harian',
    scrollHint: 'Geser ke samping untuk melihat semua tanggal. Hari depan tetap boleh diisi.',
  },

  dashboard: {
    badge: 'Ringkasan Perkembangan',
    emptyBannerTitle: 'Belum ada data bulan ini',
    emptyBannerDesc: 'Mulai centang kebiasaan di halaman Hari Ini, atau coba lihat contoh simulasi dulu.',
    goToday: 'Mulai di Hari Ini',
    loadSample: 'Muat data contoh',
    shareBtn: 'Bagikan progres',
    kpi: {
      monthPct: 'Capaian Bulan Dipilih',
      monthSub: (done, target) => `Selesai ${done} dari ${target} target`,
      bestDay: 'Rekor Harian Bulan Ini',
      bestDaySub: (avg) => `Rata-rata ${avg} kebiasaan / hari`,
      yearTotal: 'Total Centang 1 Tahun',
      yearTotalSub: (target) => `Dari total target ${target}`,
      yearAvg: 'Rata-rata Capaian Tahunan',
      yearAvgSub: (n) => `Bulan aktif: ${n} dari 12 bulan`,
    },
    infoTips: {
      monthPct: 'Persentase selesai dibagi total target pada bulan yang dipilih.',
      bestDay: 'Persentase capaian harian tertinggi sepanjang bulan ini.',
      yearTotal: 'Jumlah seluruh tanda selesai dari Januari sampai Desember.',
      yearAvg: 'Total selesai dibagi total target, dihitung hanya dari bulan yang sudah ada centang.',
      pctTarget: '% Target = berapa kali kamu selesai dibanding target bulan ini.',
    },
    badgesTitle: 'Lencana Beruntun (Streak)',
    badgesEmpty: 'Capai 3 hari beruntun pada salah satu kebiasaan untuk membuka lencana pertama!',
  },

  settings: {
    title: 'Pengaturan',
    subtitle: 'Atur tampilan, tahun aktif, kategori, kebiasaan, dan file cadangan.',
    dataWarning: 'Data hanya tersimpan di HP ini. Simpan cadangan secara rutin agar aman saat ganti HP atau membersihkan browser.',
    saveBackup: 'Simpan Cadangan',
    restoreBackup: 'Pulihkan Cadangan',
    loadSample: 'Muat Data Contoh',
    deleteAll: 'Hapus Semua Data',
    repeatOnboarding: 'Ulangi Perkenalan',
    lastBackup: (date) => `Cadangan terakhir: ${date}`,
    neverBackup: 'Belum pernah menyimpan cadangan',
  },

  toasts: {
    saved: 'Tersimpan',
    backupSaved: 'File cadangan berhasil diunduh',
    backupRestored: 'Cadangan berhasil dipulihkan',
    backupInvalid: 'File cadangan tidak cocok. Pastikan memilih file cadangan dari aplikasi ini.',
    sampleLoaded: 'Data contoh berhasil dimuat',
    monthCleared: 'Data bulan ini dihapus',
    habitDeleted: 'Kebiasaan dihapus',
    allDeleted: 'Semua data dihapus',
    undone: 'Perubahan dibatalkan',
    shareDownloaded: 'Gambar progres berhasil diunduh',
    shareSuccess: 'Progres siap dibagikan!',
  },

  helpContext: {
    'hari-ini': {
      title: 'Bantuan: Hari Ini',
      text: 'Ketuk kartu kebiasaan satu kali untuk menandai selesai (hijau), ketuk lagi untuk terlewat (merah lembut), dan ketuk lagi untuk mengosongkan. Gunakan panah kiri/kanan atau tombol kalender untuk mengisi hari sebelumnya.',
    },
    bulanan: {
      title: 'Bantuan: Bulanan',
      text: 'Di halaman ini kamu bisa melihat seluruh hari dalam satu bulan sekaligus. Geser tabel ke samping pada layar HP. Ketuk ikon pensil di samping nama kebiasaan jika ingin mengubah nama atau target khusus bulan ini saja.',
    },
    dashboard: {
      title: 'Bantuan: Dashboard',
      text: 'Ganti bulan di bagian atas untuk melihat progres tiap bulan, mingguan, kategori, dan kebiasaan. Rekap 12 bulan selalu menampilkan satu tahun penuh. Ketuk ikon info kecil untuk arti tiap angka.',
    },
    refleksi: {
      title: 'Bantuan: Refleksi & Target',
      text: 'Isi 3 target besar tahunan supaya tetap fokus pada prioritas utama. Di akhir tiap bulan, tulis pencapaian terbaik, hambatan, rencana bulan depan, dan beri rating bintang 1–5. Skor bulanan terisi otomatis.',
    },
    pengaturan: {
      title: 'Bantuan: Pengaturan',
      text: 'Atur judul, tahun aktif, simbol centang, tema, kategori, dan daftar kebiasaan (bisa ditambah atau dihapus sesuka hati). Semua data hanya tersimpan di perangkat ini, jadi biasakan menekan Simpan Cadangan seminggu sekali.',
    },
    bantuan: {
      title: 'Panduan Lengkap',
      text: 'Berikut panduan ringkas agar kamu bisa menggunakan seluruh fitur dengan nyaman, termasuk saat tanpa internet.',
    },
  },

  onboarding: {
    steps: [
      {
        emoji: '🌱',
        title: 'Pilih kebiasaan baikmu',
        desc: 'Mulai dengan 12 kebiasaan siap pakai atau buat sendiri sesuai kebutuhanmu. Semua bisa diubah kapan saja.',
      },
      {
        emoji: '✅',
        title: 'Centang setiap hari, cukup 1 tap',
        desc: 'Buka halaman Hari Ini, ketuk kartu kebiasaan yang sudah selesai, dan rasakan progresmu bertumbuh.',
      },
      {
        emoji: '📊',
        title: 'Lihat perkembanganmu di Dashboard',
        desc: 'Pantau grafik bulanan, rekor harian, dan kumpulkan lencana beruntun. Bisa dipakai 100% tanpa internet!',
      },
    ],
    useTemplate: 'Pakai template Produktif (12 kebiasaan)',
    startEmpty: 'Mulai dari kosong',
  },
};
