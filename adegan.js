// Ganti satu kata, ganti nasib Jalu.
{
const ADEGAN = {
  warung: ['jalu-lari', 'keti-melangkah', 'Utang kemarin ditagih!', 'Jalu lari panik di depan warung, Keti si ayam jalan santai di sebelahnya'],
  lapangan: ['jalu-terpeleset', 'keti-terbang', 'Lapangannya baru dipel?!', 'Jalu terpeleset di lapangan, Keti terbang menghindar'],
  teras: ['jalu-duduk', 'keti-duduk', 'Kekunci. Lagi.', 'Jalu duduk kesal di depan teras, Keti ikut duduk'],
};
const ambil = (id) => document.getElementById(id);
const tempat = ambil('tempat');

function ganti() {
  const [jalu, keti, kata, alt] = ADEGAN[tempat.value];
  ambil('gbr-latar').src = `aset/latar-${tempat.value}.webp`;
  ambil('gbr-jalu').src = `aset/${jalu}.webp`;
  ambil('gbr-jalu').alt = alt;
  ambil('gbr-keti').src = `aset/${keti}.webp`;
  ambil('subtitle').textContent = kata;
  const adegan = ambil('adegan');
  adegan.dataset.tempat = tempat.value;
  adegan.classList.remove('main');
  void adegan.offsetWidth; // mulai ulang animasinya
  adegan.classList.add('main');
}
tempat.addEventListener('change', ganti);
if (tempat.value !== 'warung') ganti(); // browser kadang mengingat pilihan lama
}
