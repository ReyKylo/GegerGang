// Adegan pembuka. Gambar diam tampil duluan. Kalau HP-nya kuat, gambarnya diganti Jalu dan Keti 3D yang bisa dipencet.
{
const ambil = (id) => document.getElementById(id);
const adegan = ambil('adegan');
const tempat = ambil('tempat');
const subtitle = ambil('subtitle');

// Versi diam
const DIAM = {
  warung: ['jalu-lari', 'keti-melangkah', 'Utang kemarin ditagih!', 'Jalu lari panik di depan warung, Keti si ayam jalan santai di sebelahnya'],
  lapangan: ['jalu-terpeleset', 'keti-terbang', 'Lapangannya baru dipel?!', 'Jalu terpeleset di lapangan, Keti terbang menghindar'],
  teras: ['jalu-duduk', 'keti-duduk', 'Kekunci. Lagi.', 'Jalu duduk kesal di depan teras, Keti ikut duduk'],
};
let hidup = null; // diisi setelah 3D siap

function bilang(kata) {
  subtitle.textContent = kata;
  subtitle.classList.remove('loncat');
  void subtitle.offsetWidth; // mulai ulang animasinya
  subtitle.classList.add('loncat');
}
function gantiTempat() {
  const [jalu, keti, kata, alt] = DIAM[tempat.value];
  ambil('gbr-latar').src = `aset/latar-${tempat.value}.webp`;
  adegan.dataset.tempat = tempat.value;
  if (hidup) return hidup.tempat(tempat.value);
  ambil('gbr-jalu').src = `aset/${jalu}.webp`;
  ambil('gbr-jalu').alt = alt;
  ambil('gbr-keti').src = `aset/${keti}.webp`;
  bilang(kata);
  adegan.classList.remove('main');
  void adegan.offsetWidth;
  adegan.classList.add('main');
}
tempat.addEventListener('change', gantiTempat);
if (tempat.value !== 'warung') gantiTempat(); // browser kadang mengingat pilihan lama

// Versi diam juga bisa dipencet: pindah ke kejadian berikutnya.
adegan.addEventListener('click', () => {
  if (hidup) return;
  tempat.selectedIndex = (tempat.selectedIndex + 1) % tempat.length;
  gantiTempat();
});
for (const tombol of document.querySelectorAll('[data-aksi]')) {
  tombol.addEventListener('click', (e) => { e.stopPropagation(); hidup?.pencet(tombol.dataset.aksi); });
}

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
    const siap = window.mulaiAdegan(ambil('kanvas'), { adegan, latar: ambil('gbr-latar'), bilang, menyerah });
    hidup = siap;
    adegan.classList.add('tiga-d');
    hidup.tempat(tempat.value, true);
  } catch (e) {
    console.warn('Adegan 3D gak jalan, tetap pakai gambar.', e);
    menyerah();
  }
}
// Dipanggil kalau HP-nya ngos-ngosan: balik ke gambar diam.
function menyerah() {
  hidup = null;
  adegan.classList.remove('tiga-d');
  ambil('gbr-latar').style.transform = '';
}
addEventListener('load', () => { if (kuat()) (window.requestIdleCallback ?? setTimeout)(pasang3D); });
}
