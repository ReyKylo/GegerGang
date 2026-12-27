// Satu-satunya berkas yang diisi waktu webnya mau dibuka.
window.TOKO = {
  merek: 'komedi', // id merek di database bot

  // Kosong = mode contoh: gak ada data yang dikirim, dan tanda "contoh" muncul.
  // Kalau udah siap, isi: https://efxzyhktcxhkrksrqlkb.supabase.co/functions/v1/telegram-bot
  // Setelah diisi, paket, harga, QRIS, dan link bot semuanya diambil dari database.
  api: '',

  // Cuma dipakai di mode contoh. Harga masih usulan.
  contoh: {
    paket: [
      { id: 1, nama: 'Paket Mulai', harga: 50000, jenis: 'sekali', hari_grup: 7,
        isi: '1 skill gaya visual, 10 prompt siap pakai, panduan pasang, dan 7 hari di grup.' },
      { id: 2, nama: 'Paket Lengkap', harga: 100000, jenis: 'sekali', hari_grup: 30,
        isi: 'Semua gaya visual, prompt harian, tantangan mingguan, 1 video direview, dan 30 hari di grup.' },
    ],
    cara_bayar: 'Bank CONTOH\n000 000 0000\na.n. PT Pranata Computing',
  },
};
