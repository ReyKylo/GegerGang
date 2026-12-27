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
- `adegan.js`: kalimat yang bisa diganti di pembuka, pembanding cerita, kejadian yang masuk ke prompt, dan mutusin pakai gambar diam atau 3D.
- `tokoh3d.js`: bentuk Jalu, Keti, dan jemuran. `gerak3d.js`: gerak, ucapan, dan reaksi waktu dipencet, diseret, atau dilempar. Tokoh di bagian lain halaman pakai elemen `.tamu`, ucapannya di `data-kata`.
- `suara.js`: efek suara, dibuat langsung di browser. Mati sampai orangnya nyalain.
- `three-ringkas.js`: Three.js 0.186.1 yang isinya cuma bagian yang dipakai. Kalau butuh bagian lain, bikin ulang dengan esbuild: `--bundle --minify --format=iife --global-name=THREE`.
- `index.html`, `style.css`, `aset/`: tampilan khusus Geger Gang.

## Bikin merek berikutnya

Salin `toko.js` dan `config.js`, ganti `merek` jadi `faceless`, `cerita`, atau `umkm`, lalu bikin tampilan baru.
Di halaman barunya, pertahankan `id` dan atribut `data-` di bagian paket, `#lanjut`, dan `dialog#pesan`, karena `toko.js` nyarinya dari situ.
