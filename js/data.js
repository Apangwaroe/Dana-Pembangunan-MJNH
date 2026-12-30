/**
 * Data Asli Buku Besar Dana Pembangunan Masjid Jami' Nurul Huda
 * Sumber: Sheet "PP-MJNH"
 * Alamat: Kp. Waru 1 Desa Sukaharja Kec. Sindang Jaya Kab. Tangerang - Banten 15560
 * Total Baris Asli: 136 transaksi (No. 1 s/d 136)
 * Total Pemasukan: Rp 289.705.000 | Total Pengeluaran: Rp 228.100.000 | Saldo Akhir: Rp 61.605.000
 */

const DEFAULT_META = {
  masjidName: "Masjid Jami' Nurul Huda",
  subtitle: "Buku Besar Laporan Keuangan Dana Pembangunan",
  address: "Kp. Waru 1 Desa Sukaharja Kec. Sindang Jaya Kab. Tangerang - Banten 15560",
  sheetRef: "PP-MJNH",
  ketua: "Ketua Panitia Pembangunan",
  sekretaris: "Sekretaris",
  bendahara: "Bendahara",
  customLogo: null
};

const INITIAL_TRANSACTIONS = [
  // Row 7 - 20
  { id: 1, date: "2025-02-22", desc: "Bpk. Harto", income: 5000000, expense: 0, category: "Donasi Awal", week: null, donorGroup: "Bpk. Harto" },
  { id: 2, date: "2025-02-22", desc: "Bpk. Wahyu Hidayat (ketua LPM)", income: 2000000, expense: 0, category: "Donasi Awal", week: null, donorGroup: "Bpk. Wahyu Hidayat" },
  { id: 3, date: "2025-02-22", desc: "Bpk. Rumaedi", income: 1700000, expense: 0, category: "Donasi Awal", week: null, donorGroup: "Bpk. Rumaedi" },
  { id: 4, date: "2025-02-22", desc: "Bpk. Sobirin", income: 500000, expense: 0, category: "Donasi Awal", week: null, donorGroup: "Bpk. Sobirin" },
  { id: 5, date: "2025-04-05", desc: "H. Jamhari", income: 2500000, expense: 0, category: "Donasi Awal", week: null, donorGroup: "H. Jamhari" },
  { id: 6, date: "2025-03-09", desc: "Hj. Eneng", income: 1000000, expense: 0, category: "Donasi Awal", week: null, donorGroup: "Hj. Eneng" },
  { id: 7, date: "2025-03-21", desc: "Bpk. Ara", income: 700000, expense: 0, category: "Donasi Awal", week: null, donorGroup: "Bpk. Ara" },
  { id: 8, date: "2025-03-21", desc: "Bpk. Madsoleh", income: 300000, expense: 0, category: "Donasi Awal", week: null, donorGroup: "Bpk. Madsoleh" },
  { id: 9, date: "2025-04-05", desc: "Pa'de Nur", income: 1000000, expense: 0, category: "Donasi Awal", week: null, donorGroup: "Pa'de Nur" },
  { id: 10, date: "2025-04-09", desc: "M. Basri", income: 500000, expense: 0, category: "Donasi Awal", week: null, donorGroup: "M. Basri" },
  { id: 11, date: "2025-04-10", desc: "Ust. Aliyudin", income: 1000000, expense: 0, category: "Donasi Awal", week: null, donorGroup: "Ust. Aliyudin" },
  { id: 12, date: "2025-03-09", desc: "Bpk. Undan (Dp.Tanah)", income: 0, expense: 8000000, category: "Pembelian Tanah & Bangunan", week: null, expenseGroup: "Pembayaran Tanah (Bpk. Undan)" },
  { id: 13, date: "2025-02-12", desc: "Ibu Nomih", income: 0, expense: 2000000, category: "Pengeluaran Lainnya", week: null, expenseGroup: "Ibu Nomih" },
  { id: 14, date: "2025-02-10", desc: "Beli Alat Tulis Kertas (ATK)", income: 0, expense: 50000, category: "Operasional & ATK", week: null, expenseGroup: "ATK, Print & Fotocopy" },

  // Row 21 - 40
  { id: 15, date: "2025-04-11", desc: "Frint & Foto Copy Undangan 140 Lembar", income: 0, expense: 100000, category: "Operasional & ATK", week: null, expenseGroup: "ATK, Print & Fotocopy" },
  { id: 16, date: "2025-04-12", desc: "Bpk. Madsari", income: 3000000, expense: 0, category: "Donasi Awal", week: null, donorGroup: "Bpk. Madsari" },
  { id: 17, date: "2025-04-12", desc: "Boning - Saung Sultan", income: 2000000, expense: 0, category: "Donasi Awal", week: null, donorGroup: "Boning - Saung Sultan" },
  { id: 18, date: "2025-04-12", desc: "Bpk. Royani (Bpk.Boby)", income: 2000000, expense: 0, category: "Donasi Awal", week: null, donorGroup: "Bpk. Royani (Bpk. Boby)" },
  { id: 19, date: "2025-04-18", desc: "Frint & Foto Copy Data Penarikan Dana 690 Lembar", income: 0, expense: 200000, category: "Operasional & ATK", week: null, expenseGroup: "ATK, Print & Fotocopy" },
  { id: 20, date: "2025-04-20", desc: "Pendapatan Minggu Pertama (1)", income: 6171000, expense: 0, category: "Kolektif Mingguan", week: 1 },
  { id: 21, date: "2025-04-20", desc: "Shodaqoh Keluarga Alm.Bpk.Rali & Ibu Sani", income: 450000, expense: 0, category: "Shodaqoh & Infaq", week: null, donorGroup: "Keluarga Alm. Bpk. Rali & Ibu Sani" },
  { id: 22, date: "2025-04-25", desc: "Shodaqoh Abah H.Halimi", income: 1000000, expense: 0, category: "Shodaqoh & Infaq", week: null, donorGroup: "Abah H. Halimi" },
  { id: 23, date: "2025-04-27", desc: "Pendapatan Minggu Ke Dua (2)", income: 8955000, expense: 0, category: "Kolektif Mingguan", week: 2 },
  { id: 24, date: "2025-05-01", desc: "Shodaqoh Bapak Edih Polisi", income: 4000000, expense: 0, category: "Shodaqoh & Infaq", week: null, donorGroup: "Bapak Edih Polisi" },
  { id: 25, date: "2025-05-02", desc: "Shodaqoh Abah H.Halimi", income: 1000000, expense: 0, category: "Shodaqoh & Infaq", week: null, donorGroup: "Abah H. Halimi" },
  { id: 26, date: "2025-05-04", desc: "Pendapatan Minggu ke Tiga (3)", income: 10505000, expense: 0, category: "Kolektif Mingguan", week: 3 },
  { id: 27, date: "2025-05-11", desc: "Pendapatan Minggu Ke Empat (4)", income: 6860000, expense: 0, category: "Kolektif Mingguan", week: 4 },
  { id: 28, date: "2025-05-18", desc: "Pendapatan Minggu Ke Lima (5)", income: 5385000, expense: 0, category: "Kolektif Mingguan", week: 5 },
  { id: 29, date: "2025-05-25", desc: "Bpk.Undan Penambahan (Dp.Tanah)", income: 0, expense: 2000000, category: "Pembelian Tanah & Bangunan", week: null, expenseGroup: "Pembayaran Tanah (Bpk. Undan)" },
  { id: 30, date: "2025-05-25", desc: "Pendapatan Minggu Ke Enam (6)", income: 4420000, expense: 0, category: "Kolektif Mingguan", week: 6 },
  { id: 31, date: "2025-06-01", desc: "Pendapatan Minggu Ke Tujuh (7)", income: 8500000, expense: 0, category: "Kolektif Mingguan", week: 7 },
  { id: 32, date: "2025-06-03", desc: "Sodaqoh Bapak Edih Polisi", income: 2000000, expense: 0, category: "Shodaqoh & Infaq", week: null, donorGroup: "Bapak Edih Polisi" },
  { id: 33, date: "2025-06-08", desc: "Pendapatan Minggu Ke Delapan (8)", income: 7880000, expense: 0, category: "Kolektif Mingguan", week: 8 },
  { id: 34, date: "2025-06-15", desc: "Pendapatan Minggu Ke Sembilan (9)", income: 5350000, expense: 0, category: "Kolektif Mingguan", week: 9 },

  // Row 41 - 60
  { id: 35, date: "2025-06-20", desc: "Bpk.Undan Penambahan (Dp.Tanah)", income: 0, expense: 3000000, category: "Pembelian Tanah & Bangunan", week: null, expenseGroup: "Pembayaran Tanah (Bpk. Undan)" },
  { id: 36, date: "2025-06-22", desc: "Pendapatan Minggu Ke Sepuluh (10)", income: 1850000, expense: 0, category: "Kolektif Mingguan", week: 10 },
  { id: 37, date: "2025-06-29", desc: "Pendapatan Minggu Ke Sebelas (11)", income: 10490000, expense: 0, category: "Kolektif Mingguan", week: 11 },
  { id: 38, date: "2025-07-06", desc: "Pendapatan Minggu Ke Duabelas (12)", income: 5610000, expense: 0, category: "Kolektif Mingguan", week: 12 },
  { id: 39, date: "2025-07-08", desc: "Shodsqoh Abah H.Halimi", income: 2000000, expense: 0, category: "Shodaqoh & Infaq", week: null, donorGroup: "Abah H. Halimi" },
  { id: 40, date: "2025-07-11", desc: "Shodaqoh Dari Hamba Alloh", income: 2000000, expense: 0, category: "Shodaqoh & Infaq", week: null, donorGroup: "Hamba Allah" },
  { id: 41, date: "2025-07-11", desc: "Pembayaran Tanah Bapak Undan", income: 0, expense: 101000000, category: "Pembelian Tanah & Bangunan", week: null, expenseGroup: "Pembayaran Tanah (Bpk. Undan)" },
  { id: 42, date: "2025-07-13", desc: "Pendapatan Minggu Ke Tigabelas (13)", income: 8500000, expense: 0, category: "Kolektif Mingguan", week: 13 },
  { id: 43, date: "2025-07-18", desc: "Shodaqoh Keluarga Alm.Bpk.Basri", income: 1000000, expense: 0, category: "Shodaqoh & Infaq", week: null, donorGroup: "Keluarga Alm. Bpk. Basri" },
  { id: 44, date: "2025-07-20", desc: "Pendapatan Minggu Ke Empatbelas (14)", income: 3650000, expense: 0, category: "Kolektif Mingguan", week: 14 },
  { id: 45, date: "2025-07-22", desc: "Shodaqoh Bos Jaenal", income: 500000, expense: 0, category: "Shodaqoh & Infaq", week: null, donorGroup: "Bos Jaenal" },
  { id: 46, date: "2025-07-27", desc: "Pendapatan Minggu Ke Limabelas (15)", income: 2915000, expense: 0, category: "Kolektif Mingguan", week: 15 },
  { id: 47, date: "2025-07-27", desc: "Penambahan Pembayaran Tanah Bpk.Undan", income: 0, expense: 2000000, category: "Pembelian Tanah & Bangunan", week: null, expenseGroup: "Pembayaran Tanah (Bpk. Undan)" },
  { id: 48, date: "2025-08-03", rawDate: "03/082025", desc: "Pendapatan Minggu Ke Enambelas (16)", income: 7610000, expense: 0, category: "Kolektif Mingguan", week: 16 },
  { id: 49, date: "2025-08-09", desc: "Penambahan Pembayaran Tanah Bpk.Undan", income: 0, expense: 3000000, category: "Pembelian Tanah & Bangunan", week: null, expenseGroup: "Pembayaran Tanah (Bpk. Undan)" },
  { id: 50, date: "2025-08-10", desc: "Pendapatan Minggu Ke Tujuhbelas (17)", income: 4410000, expense: 0, category: "Kolektif Mingguan", week: 17 },
  { id: 51, date: "2025-08-17", desc: "Pendapatan Minggu Ke Delapanbelas (18)", income: 2740000, expense: 0, category: "Kolektif Mingguan", week: 18 },
  { id: 52, date: "2025-08-24", desc: "Pendapatan Minggu Ke Sembilanbelas (19)", income: 2380000, expense: 0, category: "Kolektif Mingguan", week: 19 },
  { id: 53, date: "2025-08-31", desc: "Pendapatan Minggu Ke Dua Puluh (20)", income: 2955000, expense: 0, category: "Kolektif Mingguan", week: 20 },
  { id: 54, date: "2025-09-02", desc: "Penambahan Pembayaran Tanah Bpk.Undan", income: 0, expense: 30000000, category: "Pembelian Tanah & Bangunan", week: null, expenseGroup: "Pembayaran Tanah (Bpk. Undan)" },

  // Row 61 - 80
  { id: 55, date: "2025-09-07", desc: "Pendapatan Minggu Ke Dua Puluh Satu (21)", income: 4934000, expense: 0, category: "Kolektif Mingguan", week: 21 },
  { id: 56, date: "2025-09-13", desc: "Penambahan Pembayaran Tanah Bpk.Undan", income: 0, expense: 1000000, category: "Pembelian Tanah & Bangunan", week: null, expenseGroup: "Pembayaran Tanah (Bpk. Undan)" },
  { id: 57, date: "2025-09-14", desc: "Pendapatan Minggu Ke Dua Puluh Dua (22)", income: 2860000, expense: 0, category: "Kolektif Mingguan", week: 22 },
  { id: 58, date: "2025-09-17", desc: "Shodaqoh Bpk,H.Amin", income: 1000000, expense: 0, category: "Shodaqoh & Infaq", week: null, donorGroup: "Bpk. H. Amin" },
  { id: 59, date: "2025-09-21", desc: "Pendapatan Minggu Ke Dua Puluh Tiga (23)", income: 4100000, expense: 0, category: "Kolektif Mingguan", week: 23 },
  { id: 60, date: "2025-09-28", desc: "Pendapatan Minggu Ke Dua Puluh Empat (24)", income: 3290000, expense: 0, category: "Kolektif Mingguan", week: 24 },
  { id: 61, date: "2025-09-28", desc: "Penambahan Pembayaran Tanah Bpk.Undan", income: 0, expense: 500000, category: "Pembelian Tanah & Bangunan", week: null, expenseGroup: "Pembayaran Tanah (Bpk. Undan)" },
  { id: 62, date: "2025-10-03", desc: "Photo Copy Data Penarikan Dana per 1 rumah 200 Lbr", income: 0, expense: 50000, category: "Operasional & ATK", week: null, expenseGroup: "ATK, Print & Fotocopy" },
  { id: 63, date: "2025-10-04", desc: "Pendapatan Minggu Ke Dua Puluh Lima (25)", income: 2510000, expense: 0, category: "Kolektif Mingguan", week: 25 },
  { id: 64, date: "2025-10-12", desc: "Pendapatan Minggu Ke Dua Puluh Enam (26)", income: 3728000, expense: 0, category: "Kolektif Mingguan", week: 26 },
  { id: 65, date: "2025-10-19", desc: "Pendapatan Minggu Ke Dua Puluh Tujuh (27)", income: 1552000, expense: 0, category: "Kolektif Mingguan", week: 27 },
  { id: 66, date: "2025-10-26", desc: "Pendapatan Minggu Ke Dua Puluh Delapan (28)", income: 2670000, expense: 0, category: "Kolektif Mingguan", week: 28 },
  { id: 67, date: "2025-11-02", desc: "Pendapatan Minggu Ke Dua Puluh Sembilan (29)", income: 3370000, expense: 0, category: "Kolektif Mingguan", week: 29 },
  { id: 68, date: "2025-11-09", desc: "Pendapatan Minggu Ke Tiga Puluh (30)", income: 4400000, expense: 0, category: "Kolektif Mingguan", week: 30 },
  { id: 69, date: "2025-11-16", desc: "Pendapatan Minggu Ke Tiga Puluh Satu (31)", income: 1800000, expense: 0, category: "Kolektif Mingguan", week: 31 },
  { id: 70, date: "2025-11-23", desc: "Pendapatan Minggu Ke Tiga Puluh Dua (32)", income: 1310000, expense: 0, category: "Kolektif Mingguan", week: 32 },
  { id: 71, date: "2025-11-30", desc: "Pendapatan Minggu Ke Tga Puluh Tiga (33)", income: 3405000, expense: 0, category: "Kolektif Mingguan", week: 33 },
  { id: 72, date: "2025-11-30", desc: "Shodaqoh H.Said Gembor", income: 2000000, expense: 0, category: "Shodaqoh & Infaq", week: null, donorGroup: "H. Said Gembor" },
  { id: 73, date: "2025-12-07", desc: "Pendapatan Minggu Ke Tiga Pulun Empat (34)", income: 2400000, expense: 0, category: "Kolektif Mingguan", week: 34 },
  { id: 74, date: "2025-12-14", desc: "Pendapatan Minggu Ke Tiga Puluh Lima (35)", income: 2200000, expense: 0, category: "Kolektif Mingguan", week: 35 },

  // Row 81 - 100
  { id: 75, date: "2025-12-14", desc: "Shodaqoh Nuryati Binti H.Icang Kp.Gelam", income: 2000000, expense: 0, category: "Shodaqoh & Infaq", week: null, donorGroup: "Nuryati Binti H. Icang (Kp. Gelam)" },
  { id: 76, date: "2025-12-21", desc: "Pendapatan Minggu Ke Tiga Puluh Enam (36)", income: 2550000, expense: 0, category: "Kolektif Mingguan", week: 36 },
  { id: 77, date: "2025-12-28", desc: "Pendapatan Minggu Ke Tiga Puluh Tujuh (37)", income: 1755000, expense: 0, category: "Kolektif Mingguan", week: 37 },
  { id: 78, date: "2026-01-04", desc: "Pedapatan Minggu ke Tiga Puluh Delapan (38)", income: 3700000, expense: 0, category: "Kolektif Mingguan", week: 38 },
  { id: 79, date: "2026-01-11", desc: "Pendapatan Minggu Ke Tiga Puluh Sembilan (39)", income: 730000, expense: 0, category: "Kolektif Mingguan", week: 39 },
  { id: 80, date: "2026-01-18", desc: "Pendapatan Minggu Ke Empat Puluh (40)", income: 1900000, expense: 0, category: "Kolektif Mingguan", week: 40 },
  { id: 81, date: "2026-01-25", rawDate: "1/25/2025", desc: "Pendapatan Minggu Ke Empat Puluh Satu (41)", income: 660000, expense: 0, category: "Kolektif Mingguan", week: 41 },
  { id: 82, date: "2026-02-08", desc: "Pendapatan Minggu Ke Empat Puluh Dua (42)", income: 5870000, expense: 0, category: "Kolektif Mingguan", week: 42 },
  { id: 83, date: "2026-02-15", desc: "Pendapatan Minggu Ke Empat Puluh Tiga (43)", income: 1470000, expense: 0, category: "Kolektif Mingguan", week: 43 },
  { id: 84, date: "2026-03-22", desc: "Shodaqoh Bapak Bunyani/Embun Polisi", income: 1000000, expense: 0, category: "Shodaqoh & Infaq", week: null, donorGroup: "Bapak Bunyani / Embun Polisi" },
  { id: 85, date: "2026-04-05", desc: "Pendapatan Minggu Ke Empat Puluh Empat (44)", income: 2710000, expense: 0, category: "Kolektif Mingguan", week: 44 },
  { id: 86, date: "2026-04-06", desc: "Shodaqoh Mang Boning Saung Sultan", income: 2000000, expense: 0, category: "Shodaqoh & Infaq", week: null, donorGroup: "Boning - Saung Sultan" },
  { id: 87, date: "2026-04-07", desc: "Pembelian Tanah + Bagunan Ibu Tuti - Rohman", income: 0, expense: 75000000, category: "Pembelian Tanah & Bangunan", week: null, expenseGroup: "Tanah + Bangunan (Ibu Tuti - Rohman)" },
  { id: 88, date: "2026-04-07", desc: "Shodaqoh Ibu Tuti - Rohman", income: 300000, expense: 0, category: "Shodaqoh & Infaq", week: null, donorGroup: "Ibu Tuti - Rohman" },
  { id: 89, date: "2026-04-10", desc: "Shodaqoh Ibu Novi (Hj.Entim)", income: 2000000, expense: 0, category: "Shodaqoh & Infaq", week: null, donorGroup: "Ibu Novi (Hj. Entim)" },
  { id: 90, date: "2026-04-12", desc: "Pendapatan Minggu Ke Empat Puluh Lima (45)", income: 1820000, expense: 0, category: "Kolektif Mingguan", week: 45 },
  { id: 91, date: "2026-04-19", desc: "Pendapatan Minggu Ke Empat Puluh Enam (46)", income: 840000, expense: 0, category: "Kolektif Mingguan", week: 46 },
  { id: 92, date: "2026-04-26", desc: "Pendapatan Minggu Ke Emapat Puluh Tujuh (47)", income: 1240000, expense: 0, category: "Kolektif Mingguan", week: 47 },
  { id: 93, date: "2026-05-02", desc: "Shodaqoh Bpk.Lurah H.Mus Mulyadi", income: 1000000, expense: 0, category: "Shodaqoh & Infaq", week: null, donorGroup: "Bpk. Lurah H. Mus Mulyadi" },
  { id: 94, date: "2026-05-02", desc: "Shodaqoh Ust.H.Asep Waru Jeret", income: 500000, expense: 0, category: "Shodaqoh & Infaq", week: null, donorGroup: "Ust. H. Asep Waru Jeret" },

  // Row 101 - 120
  { id: 95, date: "2026-05-03", desc: "Pendapatan Minggu Ke Empat Puluh Delapan (48)", income: 2875000, expense: 0, category: "Kolektif Mingguan", week: 48 },
  { id: 96, date: "2026-05-10", desc: "Pendapatan Minggu Ke Empat Puluh Sembilan (49)", income: 1220000, expense: 0, category: "Kolektif Mingguan", week: 49 },
  { id: 97, date: "2026-05-12", desc: "Shodaqoh Bpk.Lurah H.Mus Mulyadi", income: 1000000, expense: 0, category: "Shodaqoh & Infaq", week: null, donorGroup: "Bpk. Lurah H. Mus Mulyadi" },
  { id: 98, date: "2026-05-17", desc: "Pendapatan Minggu ke Lima Puluh (50)", income: 835000, expense: 0, category: "Kolektif Mingguan", week: 50 },
  { id: 99, date: "2026-05-22", desc: "Shodaqoh Bapak Sobar", income: 1000000, expense: 0, category: "Shodaqoh & Infaq", week: null, donorGroup: "Bapak Sobar" },
  { id: 100, date: "2026-05-24", rawDate: "5/24/2025", desc: "Pendapatan Minggu ke Lima Puluh Satu (51)", income: 1030000, expense: 0, category: "Kolektif Mingguan", week: 51 },
  { id: 101, date: "2026-05-31", desc: "Pendapatan Minggu Ke Lima Puluh Dua (52)", income: 1975000, expense: 0, category: "Kolektif Mingguan", week: 52 },
  { id: 102, date: "2026-06-05", desc: "Shodaqoh Ibu Hj.Acih/Kel.Alm.H.Encep", income: 2000000, expense: 0, category: "Shodaqoh & Infaq", week: null, donorGroup: "Ibu Hj. Acih / Kel. Alm. H. Encep" },
  { id: 103, date: "2026-06-06", desc: "Shodaqoh Ibu Ipung / H.Entus", income: 115000, expense: 0, category: "Shodaqoh & Infaq", week: null, donorGroup: "Ibu Ipung / H. Entus" },
  { id: 104, date: "2026-06-07", desc: "Pendapatan Minggu Ke Lima Puluh Tiga (53)", income: 615000, expense: 0, category: "Kolektif Mingguan", week: 53 },
  { id: 105, date: "2026-06-12", desc: "Shodaqoh Kel.Alm Ibu Saroni Binti H.Sujama", income: 200000, expense: 0, category: "Shodaqoh & Infaq", week: null, donorGroup: "Kel. Alm. Ibu Saroni Binti H. Sujama" },
  { id: 106, date: "2026-06-14", rawDate: "6/14/2025", desc: "Sodaqoh Kel.Alm H.Barhum", income: 2500000, expense: 0, category: "Shodaqoh & Infaq", week: null, donorGroup: "Kel. Alm. H. Barhum" },
  { id: 107, date: "2026-06-14", desc: "Pendapatan Minggu Ke Lima Puluh Empat (54)", income: 770000, expense: 0, category: "Kolektif Mingguan", week: 54 },
  { id: 108, date: "2026-06-21", desc: "Pendapatan Minggu Ke Lima Puluh Lima (55)", income: 1890000, expense: 0, category: "Kolektif Mingguan", week: 55 },
  { id: 109, date: "2026-06-28", desc: "Pendapatan Minggu Ke Lima Puluh Enam (56)", income: 1085000, expense: 0, category: "Kolektif Mingguan", week: 56 },
  { id: 110, date: "2026-07-05", desc: "Pendapatan Minggu Ke Lima Puluh Tujuh (57)", income: 1190000, expense: 0, category: "Kolektif Mingguan", week: 57 },
  { id: 111, date: "2026-07-12", desc: "Pendapatan Minggu Ke Lima Puluh Delapan (58)", income: 1090000, expense: 0, category: "Kolektif Mingguan", week: 58 },
  { id: 112, date: "2026-07-17", desc: "Shodaqoh Bapak Behri", income: 2000000, expense: 0, category: "Shodaqoh & Infaq", week: null, donorGroup: "Bapak Behri" },
  { id: 113, date: "2026-07-19", desc: "Pendapatan Minggu Ke Lima Puluh Sembilan (59)", income: 1180000, expense: 0, category: "Kolektif Mingguan", week: 59 },
  { id: 114, date: "2026-07-19", desc: "Shodaqoh H.Ajo Pasar Kemis", income: 1000000, expense: 0, category: "Shodaqoh & Infaq", week: null, donorGroup: "H. Ajo Pasar Kemis" },

  // Row 121 - 142
  { id: 115, date: "2026-07-19", desc: "Shodaqoh Bapak Subur Pasar Kemis", income: 1000000, expense: 0, category: "Shodaqoh & Infaq", week: null, donorGroup: "Bapak Subur Pasar Kemis" },
  { id: 116, date: "2026-07-26", desc: "Pendapatan Minggu Ke Enam Puluh (60)", income: 1900000, expense: 0, category: "Kolektif Mingguan", week: 60 },
  { id: 117, date: "2026-07-27", desc: "Shodaqoh Bapak Harto (Danton)", income: 2500000, expense: 0, category: "Shodaqoh & Infaq", week: null, donorGroup: "Bpk. Harto (Danton)" },
  { id: 118, date: "2026-09-13", desc: "Pendapatan Minggu Ke Enam Puluh Satu (61)", income: 1400000, expense: 0, category: "Kolektif Mingguan", week: 61 },
  { id: 119, date: "2026-09-24", desc: "Shodaqoh Ibu Nina - Asep", income: 500000, expense: 0, category: "Shodaqoh & Infaq", week: null, donorGroup: "Ibu Nina - Asep" },
  { id: 120, date: "2026-09-25", desc: "Pembayaran Pajak Bumi & Bangunan", income: 0, expense: 200000, category: "Pajak (PBB)", week: null, expenseGroup: "Pajak Bumi & Bangunan (PBB)" },
  { id: 121, date: "2026-09-27", desc: "Pendapatan Minggu Ke Enam Puluh Dua (62)", income: 1250000, expense: 0, category: "Kolektif Mingguan", week: 62 },
  { id: 122, date: "2026-09-27", desc: "Shodaqoh Ibu Hj.Marsunah", income: 5000000, expense: 0, category: "Shodaqoh & Infaq", week: null, donorGroup: "Ibu Hj. Marsunah" },
  { id: 123, date: "2026-10-02", desc: "Shodaqoh M.Ervan - Mayang", income: 800000, expense: 0, category: "Shodaqoh & Infaq", week: null, donorGroup: "M. Ervan - Mayang" },
  { id: 124, date: "2026-10-04", desc: "Pendapatan Minggu Ke Enam Puluh Tiga (63)", income: 2250000, expense: 0, category: "Kolektif Mingguan", week: 63 },
  { id: 125, date: "2026-10-11", desc: "Pendapatan Minggu Ke Enam Puluh Empat (64)", income: 2090000, expense: 0, category: "Kolektif Mingguan", week: 64 },
  { id: 126, date: "2026-10-18", desc: "Pendapatan Minggu Ke Enam Puluh Lima (65)", income: 510000, expense: 0, category: "Kolektif Mingguan", week: 65 },
  { id: 127, date: "2026-10-25", desc: "Pendapatan Minggu Ke Enam Puluh Enam (66)", income: 890000, expense: 0, category: "Kolektif Mingguan", week: 66 },
  { id: 128, date: "2026-11-01", desc: "Pendapatan Minggu Ke Enam Puluh Tujuh (67)", income: 1275000, expense: 0, category: "Kolektif Mingguan", week: 67 },
  { id: 129, date: "2026-11-08", desc: "Pendapatan Minggu Ke Enam Puluh Delapan (68)", income: 760000, expense: 0, category: "Kolektif Mingguan", week: 68 },
  { id: 130, date: "2026-11-15", desc: "Pendapatan Minggu Ke Enam Puluh Sembilan (69)", income: 600000, expense: 0, category: "Kolektif Mingguan", week: 69 },
  { id: 131, date: "2026-11-22", desc: "Pendapatan Minggu ke Tujuh Puluh (70)", income: 900000, expense: 0, category: "Kolektif Mingguan", week: 70 },
  { id: 132, date: "2026-11-29", rawDate: "29/112026", desc: "Pendapatan Minggu Ke Tujuh Puluh Satu (71)", income: 650000, expense: 0, category: "Kolektif Mingguan", week: 71 },
  { id: 133, date: "2026-12-06", desc: "Pendapatan Minggu Ke Tujuh Puluh Dua (72)", income: 900000, expense: 0, category: "Kolektif Mingguan", week: 72 },
  { id: 134, date: "2026-12-09", desc: "Shodaqoh Bapak Galih", income: 1000000, expense: 0, category: "Shodaqoh & Infaq", week: null, donorGroup: "Bapak Galih" },
  { id: 135, date: "2026-12-13", desc: "Pendapatan Minggu Ke Tujuh Puluh Tiga (73)", income: 1530000, expense: 0, category: "Kolektif Mingguan", week: 73 },
  { id: 136, date: "2026-12-20", desc: "Pendapatan Minggu Ke Tujuh Puluh Empat (74)", income: 570000, expense: 0, category: "Kolektif Mingguan", week: 74 }
];

const INCOME_CATEGORIES = [
  "Kolektif Mingguan",
  "Shodaqoh & Infaq",
  "Donasi Awal",
  "Pemasukan Lainnya"
];

const EXPENSE_CATEGORIES = [
  "Pembelian Tanah & Bangunan",
  "Material & Pembangunan",
  "Operasional & ATK",
  "Pajak (PBB)",
  "Pengeluaran Lainnya"
];

const ISLAMIC_QUOTES = [
  {
    arabic: "مَثَلُ الَّذِينَ يُنْفِقُونَ أَمْوَالَهُمْ فِي سَبِيلِ اللَّهِ كَمَثَلِ حَبَّةٍ أَنْبَتَتْ سَبْعَ سَنَابِلَ",
    text: "Perumpamaan orang-orang yang menginfakkan hartanya di jalan Allah seperti sebutir biji yang menumbuhkan tujuh tangkai, pada setiap tangkai ada seratus biji.",
    source: "QS. Al-Baqarah: 261"
  },
  {
    arabic: "مَنْ بَنَى مَسْجِدًا لِلَّهِ بَنَى اللَّهُ لَهُ مِثْلَهُ فِي الْجَنَّةِ",
    text: "Barangsiapa membangun masjid karena Allah, niscaya Allah akan membangunkan baginya yang serupa dengannya di surga.",
    source: "HR. Bukhari & Muslim"
  },
  {
    arabic: "مَا نَقَصَتْ صَدَقَةٌ مِنْ مَالٍ",
    text: "Sedekah tidaklah mengurangi harta, melainkan menambah keberkahan dan kemuliaan.",
    source: "HR. Muslim"
  }
];
