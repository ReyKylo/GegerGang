// Gang di pembuka: tiga kata yang bisa diganti, dan mutusin pakai gambar diam atau 3D.
{
const ambil = (id) => document.getElementById(id);
const adegan = ambil('adegan');
const subtitle = ambil('subtitle');
const kata = { ulah: ambil('ulah'), tempat: ambil('tempat'), waktu: ambil('waktu') };

const UCAPAN = {
  lari: { warung: 'Utang kemarin ditagih!', lapangan: 'Bolanya kena kaca Pak RT!', teras: 'Mak! Ada ayam galak!' },
  salto: { warung: 'Lah. Kok gue?!', lapangan: 'Gue cuma mau smash!', teras: 'Kesetnya siapa ini?!' },
  kepeleset: { warung: 'Siapa naro kulit pisang?!', lapangan: 'Lapangannya baru dipel?!', teras: 'Licin bener, Mak!' },
  manyun: { warung: 'Warungnya tutup.', lapangan: 'Gak diajak main.', teras: 'Kekunci. Lagi.' },
};
// Potongan prompt yang ikut ganti di bagian "Mulai dari satu kalimat".
const PROMPT = {
  ulah: { lari: 'udah lari panik', salto: 'udah kelempar ke udara', kepeleset: 'udah kepeleset, kakinya di atas', manyun: 'udah duduk manyun' },
  tempat: { warung: 'depan warung', lapangan: 'lapangan bulu tangkis', teras: 'teras rumah' },
  waktu: { siang: 'siang terik', malam: 'malam, lampu warung nyala' },
};
const DIAM = { lari: ['jalu-lari', 'keti-melangkah'], salto: ['jalu-terpeleset', 'keti-terbang'], kepeleset: ['jalu-terpeleset', 'keti-terbang'], manyun: ['jalu-duduk', 'keti-duduk'] };
let hidup = null; // diisi setelah 3D siap

function bilang(teks) {
  subtitle.textContent = teks;
  subtitle.classList.remove('loncat');
  void subtitle.offsetWidth; // mulai ulang animasinya
  subtitle.classList.add('loncat');
}

function pasangLatar() {
  const lebar = kata.tempat.value === 'warung' && adegan.clientWidth > adegan.clientHeight;
  const src = `aset/latar-${lebar ? 'lebar' : kata.tempat.value}.webp`;
  if (ambil('gbr-latar').getAttribute('src') !== src) ambil('gbr-latar').src = src;
}

function gantiKata(pertama) {
  const ulah = kata.ulah.value, tempat = kata.tempat.value;
  pasangLatar();
  adegan.dataset.ulah = ulah;
  adegan.classList.toggle('malam', kata.waktu.value === 'malam');
  for (const el of document.querySelectorAll('[data-prompt]')) el.textContent = PROMPT[el.dataset.prompt][kata[el.dataset.prompt].value];
  if (hidup) return hidup.ganti(ulah, UCAPAN[ulah][tempat], kata.waktu.value === 'malam', pertama === true);
  const [jalu, keti] = DIAM[ulah];
  ambil('gbr-jalu').src = `aset/${jalu}.webp`;
  ambil('gbr-keti').src = `aset/${keti}.webp`;
  bilang(UCAPAN[ulah][tempat]);
  if (pertama === true) return;
  adegan.classList.remove('main');
  void adegan.offsetWidth;
  adegan.classList.add('main');
}
for (const pilih of Object.values(kata)) pilih.addEventListener('change', gantiKata);
addEventListener('resize', pasangLatar);
gantiKata(true); // browser kadang mengingat pilihan lama

// Versi diam juga bisa dipencet: pindah ke ulah berikutnya.
adegan.addEventListener('click', (e) => {
  if (hidup || e.target.closest('.kata')) return;
  kata.ulah.selectedIndex = (kata.ulah.selectedIndex + 1) % kata.ulah.length;
  gantiKata();
});
for (const tombol of document.querySelectorAll('[data-aksi]')) {
  tombol.addEventListener('click', () => hidup?.pencet(tombol.dataset.aksi));
}
const speaker = ambil('suara');
speaker.addEventListener('click', () => {
  const nyala = window.suara.ganti();
  speaker.textContent = nyala ? 'Suara nyala' : 'Suara mati';
  speaker.setAttribute('aria-pressed', String(nyala));
});

// Cerita biasa lawan cerita pakai resep

const RESEP = {
  biasa: { alasan: 'Runtut, sopan, dan gak ada yang nungguin akhirnya.', panel: [['jalu-yakin', 'Halo, teman-teman!'], ['jalu-duduk', 'Yah, bajuku jatuh.'], ['keti-duduk', 'Hati-hati, ya!']] },
  geger: { alasan: 'Kena sial dulu, alasannya belakangan. Keti gak komentar.', panel: [['jalu-yakin', 'Gue cuma angkat jemuran.'], ['jalu-terpeleset', 'Lah. Kok gue yang kejemur?!'], ['keti-melirik', '...']] },
};
const komik = ambil('komik'), tombolResep = komik.querySelectorAll('[data-resep]');
for (const tombol of tombolResep) {
  tombol.addEventListener('click', () => {
    const { alasan, panel } = RESEP[tombol.dataset.resep];
    for (const t of tombolResep) t.setAttribute('aria-pressed', String(t === tombol));
    komik.classList.toggle('biasa', tombol.dataset.resep === 'biasa');
    ambil('alasan').textContent = alasan;
    komik.querySelectorAll('li').forEach((li, i) => {
      li.querySelector('img').src = `aset/${panel[i][0]}.webp`;
      li.querySelector('p').textContent = panel[i][1];
    });
    window.suara.main(tombol.dataset.resep === 'biasa' ? 'manyun' : 'mental');
  });
}

// Kejadian yang dipilih atau ditulis langsung masuk ke prompt

const isian = ambil('kejadian'), chip = document.querySelectorAll('.kejadian button');
function pakaiKejadian(teks, dari) {
  ambil('isi-kejadian').textContent = teks;
  for (const c of chip) c.setAttribute('aria-pressed', String(c === dari));
}
const ketiNgomong = (kata) => document.dispatchEvent(new CustomEvent('keti', { detail: kata }));
for (const c of chip) {
  c.addEventListener('click', () => { isian.value = ''; pakaiKejadian(c.textContent, c); ketiNgomong(c.dataset.keti); });
}
isian.addEventListener('input', () => {
  const teks = isian.value.trim();
  pakaiKejadian(teks || chip[0].textContent, teks ? null : chip[0]);
});
isian.addEventListener('change', () => { if (isian.value.trim()) ketiNgomong('Oh, itu lo?'); });

// Kapan 3D dipasang

function kuat() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (navigator.connection?.saveData || navigator.deviceMemory < 3) return false;
  return !!document.createElement('canvas').getContext('webgl2');
}
const muat = (src) => new Promise((beres, gagal) => {
  const s = document.createElement('script');
  s.src = src;
  s.onload = beres;
  s.onerror = gagal;
  document.head.append(s);
});
async function pasang3D() {
  try {
    await muat('three-ringkas.js');
    await Promise.all([muat('tokoh3d.js'), muat('gerak3d.js')]);
    hidup = window.mulaiAdegan({ adegan, kanvas: ambil('kanvas'), latar: ambil('gbr-latar'), ajakan: ambil('ajakan'), bilang, menyerah });
    document.documentElement.classList.add('tiga-d');
    gantiKata(true);
  } catch (e) {
    console.warn('Adegan 3D gak jalan, tetap pakai gambar.', e);
    menyerah();
  }
}
// Dipanggil kalau HP-nya ngos-ngosan: balik ke gambar diam.
function menyerah() {
  hidup = null;
  document.documentElement.classList.remove('tiga-d');
  ambil('gbr-latar').style.transform = '';
}
addEventListener('load', () => { if (kuat()) (window.requestIdleCallback ?? setTimeout)(pasang3D); });
}
