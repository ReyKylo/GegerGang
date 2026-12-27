// Pembuka: animasi 3D yang udah dirender jadi video. Satu video muter terus, tiga lagi diputar waktu tokohnya dipencet.
{
const ambil = (id) => document.getElementById(id);
const bidang = ambil('bidang'), ucapan = ambil('ucapan');
const titik = [...bidang.querySelectorAll('[data-aksi]')];
const HP = matchMedia('(max-aspect-ratio: 4/5)');
// Di layar tegak motornya ketutup Keti, jadi cuma Jalu dan Keti yang bisa dipencet.
const sasaran = () => titik.map((t) => t.dataset.aksi).filter((n) => n !== 'motor' || !HP.matches);
// Banyak laptop Windows efek animasinya dimatiin, padahal animasi ini isi webnya. Jadi tetap muter, tapi ada tombol jeda.
// Yang minta gerak dikurangi gak dikasih kejutan otomatis dan titiknya gak berdenyut.
const kurangi = matchMedia('(prefers-reduced-motion: reduce)').matches;
let jeda = !!navigator.connection?.saveData;
try { jeda = (localStorage.getItem('jeda') ?? String(jeda)) === 'true'; } catch {}
const LANGKAH = .4; // Jalu satu putaran lari tiap 0,4 detik. Ganti video di kelipatan ini biar kakinya nyambung.

// [detik, siapa, ucapan] dan [detik, bunyi]. Ucapan kosong berarti balonnya hilang.
const AKSI = {
  jalu: { ucap: [[.05, 'jalu', 'Eh, eh, EH!'], [.6, '', ''], [2.2, 'gantung', 'Lah. Kok gue yang kejemur?!'], [4.15, '', ''], [4.9, 'duduk', 'Sandal gue mana?'], [5.7, '', '']], bunyi: [[.05, 'tarik'], [.55, 'mental'], [1.85, 'sandal'], [4.1, 'kepeleset'], [4.66, 'jatuh'], [5.8, 'lari']] },
  keti: { ucap: [[.12, 'keti', '...'], [.8, '', ''], [1.85, 'loncat', 'WOI! Pantat gue!'], [2.6, '', ''], [2.8, 'keti', '...'], [3.7, '', '']], bunyi: [[.12, 'keti'], [1.72, 'matuk'], [1.82, 'mental'], [2.42, 'jatuh']] },
  motor: { ucap: [[.4, 'jalu', 'Motor siapa tuh?!'], [1.7, '', ''], [1.9, 'keti', '...'], [2.9, '', '']], bunyi: [[.05, 'klakson'], [.4, 'gas']] },
};
let jenis = '', diam = null, film = {}, main = null, udah = 0;

function pasang() {
  const baru = HP.matches ? 'hp' : 'lp';
  if (baru === jenis) return;
  jenis = baru;
  bidang.querySelectorAll('video').forEach((v) => { v.pause(); v.remove(); });
  film = {};
  main = null;
  delete bidang.dataset.main;
  bidang.dataset.giliran = 'jalu';
  omongan('', '');
  diam = bikin('diam');
  diam.loop = true;
  if (!jeda) diam.play().catch(() => {});
}
function bikin(nama) {
  const v = document.createElement('video');
  v.muted = v.playsInline = true;
  v.preload = 'auto';
  v.setAttribute('aria-hidden', 'true');
  const berkas = `adegan/${nama}-${jenis}.mp4`;
  // Kalau videonya ditolak dibuka langsung, ambil isinya dulu lalu coba sekali lagi.
  v.addEventListener('error', async () => {
    try { v.src = URL.createObjectURL(await (await fetch(berkas)).blob()); } catch { return; }
    if (v === diam && !jeda) v.play().catch(() => {});
  }, { once: true });
  v.src = berkas;
  titik[0].before(v);
  // Baru ditampilin kalau gambarnya udah beneran ada, jadi gak pernah kedip hitam.
  v.addEventListener('playing', () => v.classList.add('tampil'));
  return v;
}
const siapin = (nama) => film[nama] ??= bikin(nama);

function omongan(siapa, teks) {
  ucapan.hidden = !teks;
  if (!teks) return;
  ucapan.textContent = teks;
  ucapan.className = siapa;
}

function pencet(nama) {
  if (main) return;
  const v = siapin(nama), { ucap, bunyi } = AKSI[nama];
  main = nama;
  bidang.dataset.main = nama;
  const tunggu = diam.paused ? 0 : (LANGKAH - diam.currentTime % LANGKAH) * 1000;
  let u = 0, b = 0;
  const ikut = () => {
    if (main !== nama || v !== film[nama]) return;
    for (; u < ucap.length && v.currentTime >= ucap[u][0]; u++) omongan(ucap[u][1], ucap[u][2]);
    for (; b < bunyi.length && v.currentTime >= bunyi[b][0]; b++) window.suara.main(bunyi[b][1]);
    if (!v.ended) requestAnimationFrame(ikut);
  };
  const kelar = () => {
    if (main !== nama) return;
    main = null;
    omongan('', '');
    delete bidang.dataset.main;
    diam.currentTime = 0;
    if (!jeda) diam.play().catch(() => {});
    v.classList.remove('tampil');
    // Label tantangannya pindah ke sasaran berikutnya.
    const urutan = sasaran();
    bidang.dataset.giliran = urutan[(urutan.indexOf(nama) + 1) % urutan.length];
    udah++;
  };
  v.onended = kelar;
  setTimeout(() => {
    v.currentTime = 0;
    v.play().then(() => { diam.pause(); ikut(); }, kelar);
  }, tunggu);
}
for (const t of titik) t.addEventListener('click', () => pencet(t.dataset.aksi));
pasang();
HP.addEventListener('change', pasang);

addEventListener('load', () => {
  if (jeda) return;
  sasaran().forEach(siapin);
  // Yang belum mencet apa-apa dikasih lihat dulu sekali.
  setTimeout(() => { if (!kurangi && !jeda && !main && !udah && scrollY < innerHeight / 2 && !document.hidden) pencet('jalu'); }, 3200);
});
new IntersectionObserver(([e]) => {
  if (main || jeda) return;
  if (e.isIntersecting) diam.play().catch(() => {}); else diam.pause();
}).observe(bidang);

const tombolJeda = ambil('jeda');
function tulisJeda() { tombolJeda.textContent = jeda ? 'Jalanin animasi' : 'Jeda animasi'; }
tulisJeda();
tombolJeda.addEventListener('click', () => {
  jeda = !jeda;
  tulisJeda();
  try { localStorage.setItem('jeda', jeda); } catch {}
  if (jeda) diam.pause(); else if (!main) diam.play().catch(() => {});
});

const speaker = ambil('suara');
speaker.addEventListener('click', () => {
  const nyala = window.suara.ganti();
  speaker.textContent = nyala ? 'Suara nyala' : 'Suara mati';
  speaker.setAttribute('aria-pressed', String(nyala));
});

// Tokoh di bagian lain: lembar 48 gambar, 12 per detik. Setengah pertama napas santai, setengah kedua reaksinya.

for (const el of document.querySelectorAll('.tamu')) {
  const gambar = el.querySelector('i'), balon = el.querySelector('.balon'), kata = el.dataset.kata.split('|');
  let n = 0, ke = 0, jam = 0, padam = 0;
  const lukis = () => { gambar.style.backgroundPosition = `${(n % 8) / 7 * 100}% ${Math.floor(n / 8) / 5 * 100}%`; };
  const maju = () => { if (jeda && n < 24) return; n++; if (n === 24 || n === 48) n = 0; lukis(); };
  const reaksi = (teks) => {
    balon.textContent = teks;
    balon.hidden = false;
    clearTimeout(padam);
    padam = setTimeout(() => { balon.hidden = true; }, 2600);
    if (!jeda) { n = 24; lukis(); }
  };
  el.addEventListener('click', () => { window.suara.main(el.dataset.tokoh === 'keti' ? 'keti' : 'mental'); reaksi(kata[ke++ % kata.length]); });
  if (el.dataset.tokoh === 'keti') document.addEventListener('keti', (e) => reaksi(e.detail));
  let kenalan = false;
  new IntersectionObserver(([e]) => {
    clearInterval(jam);
    if (!e.isIntersecting) return;
    gambar.classList.add('siap');
    jam = setInterval(maju, 1000 / 12);
    if (!kenalan) { kenalan = true; setTimeout(() => reaksi(kata[ke++ % kata.length]), 500); }
  }, { threshold: .3 }).observe(el);
}

// Kata biru di prompt: tiap dipencet pindah ke pilihan berikutnya

const PROMPT = {
  tempat: ['depan warung', 'lapangan bulu tangkis', 'teras rumah', 'parkiran masjid', 'pos ronda'],
  waktu: ['siang terik', 'malam, lampu warung nyala', 'subuh, masih sepi', 'sore, lagi rame'],
  ulah: ['udah lari panik', 'udah kelempar ke udara', 'udah kepeleset, kakinya di atas', 'udah duduk manyun'],
};
for (const tombol of document.querySelectorAll('.ganti')) {
  const pilihan = PROMPT[tombol.dataset.prompt];
  tombol.addEventListener('click', () => {
    tombol.textContent = pilihan[(pilihan.indexOf(tombol.textContent) + 1) % pilihan.length];
    window.suara.main('ambil');
  });
}

// Cerita biasa lawan cerita pakai resep

const RESEP = {
  biasa: { alasan: 'Runtut, sopan, dan gak ada yang nungguin akhirnya.', panel: [['panel-halo', 'Halo, teman-teman!'], ['panel-jatuh', 'Yah, bajuku jatuh.'], ['panel-pesan', 'Hati-hati, ya!']] },
  geger: { alasan: 'Kena sial dulu, alasannya belakangan. Keti gak komentar.', panel: [['panel-yakin', 'Gue cuma angkat jemuran.'], ['panel-mental', 'Lah. Kok gue yang kejemur?!'], ['panel-lirik', '...']] },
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
document.querySelector('[data-salin]').addEventListener('click', () => ketiNgomong('Nah, gitu.'));
}
