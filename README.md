# Web Geger Gang

Web statis, tanpa proses build. Unggah semua isi folder ini ke hosting mana pun.

## Sebelum dibuka

1. Isi token bot, QRIS, cara bayar, dan harga di database bot, lalu aktifkan paketnya.
2. Isi `api` di `config.js` dengan alamat yang tertulis di situ. Tanda "contoh" hilang sendiri, dan harga, QRIS, serta link bot diambil dari database.
3. Coba satu pesanan dari awal sampai bot ngirim file.

Selama `api` kosong, web jalan dalam mode contoh dan gak ngirim data ke mana-mana.

## Berkas

- `config.js`: id merek dan alamat bot. Jangan taruh token atau kunci rahasia di sini, karena semua orang bisa baca.
- `toko.js`: alur beli. Sama buat semua merek B2C, jadi perbaikan di sini perlu disalin ke merek lain.
- `adegan.js`: pembuka yang bisa dipencet (ucapan dan bunyinya diatur di `AKSI`), tokoh di bagian lain (`.tamu`, ucapannya di `data-kata`), pembanding cerita, dan kejadian yang masuk ke prompt.
- `adegan/`: animasi pembuka yang udah dirender. `diam` muter terus, `jalu`, `keti`, dan `motor` diputar waktu dipencet. Akhiran `lp` buat layar lebar, `hp` buat layar tegak. Semua mulai dan selesai di pose yang sama, jadi sambungannya gak keliatan.
- `aset/tamu-*.webp`: lembar 48 gambar, 8 kolom x 6 baris, 12 gambar per detik. 24 pertama santai, 24 kedua reaksi.
- `suara.js`: efek suara, dibuat langsung di browser. Mati sampai orangnya nyalain.
- `index.html`, `style.css`, `aset/`: tampilan khusus Geger Gang.

## Ganti animasinya

Adegannya dibikin pakai mesin video (Remotion dan Three.js), kodenya disimpan terpisah di folder proyek `website/geger-gang-animasi`. Cara rendernya ada di README situ.

## Bikin merek berikutnya

Salin `toko.js` dan `config.js`, ganti `merek` jadi `faceless`, `cerita`, atau `umkm`, lalu bikin tampilan baru.
Di halaman barunya, pertahankan `id` dan atribut `data-` di bagian paket, `#lanjut`, dan `dialog#pesan`, karena `toko.js` nyarinya dari situ.
