// Alur beli yang dipakai semua merek B2C: paket, isi data, bayar, kirim bukti ke bot.
// Isi merek ada di config.js. Tampilan ada di index.html dan style.css masing-masing.
// Kontrak datanya milik bot: GET {api}/paket?merek=... dan POST {api}/pesan.
{
const T = window.TOKO;
const contoh = !T.api;
const $ = (id) => document.getElementById(id);
const rupiah = (n) => 'Rp' + Number(n).toLocaleString('id-ID');
const dialog = $('pesan');
const form = $('form-pesan');
const KUNCI = 'pesanan-' + T.merek;
const DRAF = 'draf-' + T.merek;
const SEMINGGU = 7 * 864e5; // Bot membatalkan pesanan tanpa bukti setelah 7 hari.
const ISIAN = ['nama', 'nomor', 'telegram', 'email'];

let daftar = [];
let dipilih = null;

// Penyimpanan browser bisa dimatikan, jadi halaman harus tetap jalan tanpanya.
function baca(gudang, kunci) {
  try { return JSON.parse(window[gudang].getItem(kunci)); } catch { return null; }
}
function simpan(gudang, kunci, isi) {
  try {
    if (isi === null) window[gudang].removeItem(kunci);
    else window[gudang].setItem(kunci, JSON.stringify(isi));
  } catch { /* tidak apa-apa */ }
}

function isi(akar, bagian, teks) {
  for (const el of akar.querySelectorAll(`[data-${bagian}]`)) el.textContent = teks;
}

async function panggil(alamat, pilihan) {
  let res, data;
  try {
    res = await fetch(T.api + alamat, pilihan);
    data = await res.json();
  } catch {
    throw new Error('Gak nyambung ke server. Cek internet lo, terus coba lagi.');
  }
  if (!res.ok) throw new Error(data.error || 'Lagi ada gangguan. Coba lagi sebentar.');
  return data;
}

// Paket

async function muatPaket() {
  const kabar = $('kabar-paket');
  kabar.hidden = false;
  kabar.textContent = 'Bentar, paketnya lagi diambil.';
  try {
    daftar = contoh ? T.contoh.paket : (await panggil('/paket?merek=' + encodeURIComponent(T.merek))).paket;
  } catch (e) {
    const ulang = document.createElement('button');
    ulang.type = 'button';
    ulang.textContent = 'Coba lagi';
    ulang.onclick = muatPaket;
    kabar.replaceChildren(e.message + ' ', ulang);
    return;
  }
  kabar.hidden = daftar.length > 0;
  kabar.textContent = 'Segera dibuka.';
  // Janji "bayar sekali" cuma muncul kalau memang gak ada paket langganan.
  $('sekali-bayar').hidden = !daftar.length || daftar.some((p) => p.jenis === 'langganan');
  isi(document, 'mulai', daftar.length ? `Mulai ${rupiah(Math.min(...daftar.map((p) => p.harga)))}.` : '');
  $('daftar-paket').replaceChildren(...daftar.map((p) => {
    const kartu = $('kartu-paket').content.cloneNode(true);
    isi(kartu, 'nama', p.nama);
    isi(kartu, 'harga', rupiah(p.harga));
    isi(kartu, 'jenis', p.jenis === 'langganan' ? 'Per bulan' : 'Sekali bayar');
    kartu.querySelector('[data-cap]').hidden = daftar.length < 2 || p.harga < Math.max(...daftar.map((d) => d.harga));
    kartu.querySelector('[data-isi]').replaceChildren(...p.isi.replace(/\.$/, '').split(/,\s*(?:dan\s+)?/).map((t) => {
      const li = document.createElement('li');
      li.textContent = t[0].toUpperCase() + t.slice(1);
      return li;
    }));
    const tombol = kartu.querySelector('[data-pilih]');
    tombol.append(' ' + p.nama);
    tombol.onclick = () => {
      dipilih = p;
      simpan('sessionStorage', DRAF, { ...baca('sessionStorage', DRAF), paket: p.id });
      tampil('data');
      location.hash = 'pesan';
    };
    return kartu;
  }));
}

// Isi data

const PERIKSA = {
  nama: (v) => v ? '' : 'Tulis nama lo dulu.',
  nomor: (v) => /^\d{9,15}$/.test(v.replace(/\D/g, '')) ? '' : 'Nomornya belum pas. Contoh: 0812 3456 7890.',
  telegram: (v) => !v || /^@?\w{4,32}$/.test(v) ? '' : 'Tulis username aja, contoh: @jalu_gang.',
  email: (v) => /^[^@\s]+@[^@\s]+\.[^@\s.]{2,}$/.test(v) ? '' : 'Emailnya belum pas. Contoh: nama@gmail.com.',
};

function periksa(nama) {
  const input = form.elements[nama];
  const salah = PERIKSA[nama](input.value.trim());
  $('salah-' + nama).textContent = salah;
  input.setAttribute('aria-invalid', String(!!salah));
  return !salah;
}

for (const nama of ISIAN) {
  form.elements[nama].addEventListener('change', () => periksa(nama));
}
form.addEventListener('input', () => {
  const draf = { paket: dipilih?.id, metode: form.elements.metode.value };
  for (const nama of ISIAN) draf[nama] = form.elements[nama].value;
  simpan('sessionStorage', DRAF, draf);
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const salah = ISIAN.filter((nama) => !periksa(nama));
  if (salah.length) return form.elements[salah[0]].focus();

  const tombol = form.querySelector('[type=submit]');
  const metode = form.elements.metode.value;
  const kirim = { merek: T.merek, paket: dipilih.id, metode };
  for (const nama of ISIAN) kirim[nama] = form.elements[nama].value.trim();

  tombol.disabled = true;
  $('salah-kirim').textContent = '';
  try {
    const hasil = contoh
      ? { pesanan: 0, nominal: dipilih.harga, qris: null, cara_bayar: T.contoh.cara_bayar, link_bot: null }
      : await panggil('/pesan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(kirim),
      });
    // Data pribadi tidak ikut disimpan. Ini cuma buat balik ke layar bayar habis buka aplikasi bank.
    const pesanan = { ...hasil, metode, paket: dipilih.nama, kapan: Date.now() };
    simpan('localStorage', KUNCI, pesanan);
    simpan('sessionStorage', DRAF, null);
    if (contoh) isi(dialog, 'nama-pembeli', kirim.nama);
    tampilBayar(pesanan);
  } catch (err) {
    $('salah-kirim').textContent = err.message;
  } finally {
    tombol.disabled = false;
  }
});

// Bayar dan kirim bukti

function tampilBayar(p) {
  const layar = $('layar-bayar');
  isi(layar, 'paket', p.paket);
  isi(layar, 'nominal', rupiah(p.nominal));
  $('nomor-pesanan').textContent = p.pesanan ? `Pesanan #${p.pesanan}` : 'Pesanan contoh';

  const lewatQris = p.metode === 'qris';
  $('bayar-qris').hidden = !lewatQris || !(p.qris || contoh);
  $('gambar-qris').hidden = $('simpan-qris').hidden = !p.qris;
  $('qris-contoh').hidden = !!p.qris;
  if (p.qris) $('gambar-qris').src = $('simpan-qris').href = p.qris;

  $('cara-bayar').hidden = lewatQris && !!(p.qris || contoh);
  $('cara-bayar').textContent = p.cara_bayar || 'Cara bayarnya dikasih tau di bot. Buka Telegram lewat tombol di bawah.';

  $('buka-bot').hidden = !p.link_bot;
  $('buka-bot-contoh').hidden = !!p.link_bot;
  if (p.link_bot) $('buka-bot').href = p.link_bot;
  $('isi-bot-contoh').hidden = true;
  $('salin-nominal').onclick = () => salin(String(p.nominal), $('salin-nominal'));
  tampil('bayar');
}

$('buka-bot-contoh').onclick = () => {
  $('isi-bot-contoh').hidden = false;
  $('isi-bot-contoh').scrollIntoView({ block: 'nearest' });
};

async function salin(teks, tombol) {
  const semula = tombol.dataset.semula ??= tombol.textContent;
  try {
    await navigator.clipboard.writeText(teks);
    tombol.textContent = 'Udah disalin';
  } catch {
    tombol.textContent = 'Gagal nyalin, tahan teksnya';
  }
  setTimeout(() => { tombol.textContent = semula; }, 1800);
}
for (const tombol of document.querySelectorAll('[data-salin]')) {
  tombol.onclick = () => salin($(tombol.dataset.salin).innerText, tombol);
}

// Buka dan tutup. Pakai #pesan supaya tombol kembali di HP nutup layar ini, bukan keluar dari web.

function tampil(layar) {
  $('layar-data').hidden = layar !== 'data';
  $('layar-bayar').hidden = layar !== 'bayar';
  if (layar === 'data') {
    isi($('layar-data'), 'paket', dipilih.nama);
    isi($('layar-data'), 'nominal', rupiah(dipilih.harga));
  }
  dialog.scrollTop = 0;
}

function pesananTersimpan() {
  const p = baca('localStorage', KUNCI);
  // Pesanan dari mode contoh tidak berlaku setelah web tersambung ke bot.
  return p && Date.now() - p.kapan < SEMINGGU && !!p.link_bot === !contoh ? p : null;
}

function ikutiAlamat() {
  const p = pesananTersimpan();
  if (location.hash === '#pesan') {
    if (!dipilih && p) tampilBayar(p);
    if (!dipilih && !p) { location.replace('#paket'); return; }
    if (!dialog.open) dialog.showModal();
  } else if (dialog.open) {
    dialog.close();
  }
  $('lanjut').hidden = !p;
  if (p) $('teks-lanjut').textContent = `${p.paket}, ${rupiah(p.nominal)}. Buktinya udah dikirim ke bot?`;
}

function tutup() {
  dipilih = null;
  location.hash = 'paket';
}
$('tutup').onclick = tutup;
$('ganti-paket').onclick = tutup;
dialog.addEventListener('cancel', (e) => { e.preventDefault(); tutup(); });
$('lanjut-bayar').onclick = () => { dipilih = null; location.hash = 'pesan'; };
$('lupakan').onclick = () => { simpan('localStorage', KUNCI, null); ikutiAlamat(); };
addEventListener('hashchange', ikutiAlamat);

for (const el of document.querySelectorAll('[data-hanya-contoh]')) el.hidden = !contoh;

muatPaket().then(() => {
  const draf = baca('sessionStorage', DRAF);
  if (draf) {
    for (const nama of ISIAN) form.elements[nama].value = draf[nama] ?? '';
    if (draf.metode) form.elements.metode.value = draf.metode;
    if (location.hash === '#pesan') {
      dipilih = daftar.find((p) => p.id === draf.paket) ?? null;
      if (dipilih) tampil('data');
    }
  }
  ikutiAlamat();
});
}
