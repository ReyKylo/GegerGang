// Panggung 3D. Satu perender buat gang di pembuka dan "tamu", yaitu tokoh yang nongol di bagian lain halaman.
window.mulaiAdegan = ({ adegan, kanvas, latar, ajakan, bilang, menyerah }) => {
  const { sin, cos, PI, min, max, abs } = Math;
  const T = window.bikinTokoh(THREE);
  const jepit = (v, a = 0, b = 1) => min(b, max(a, v));
  const halus = (t, a, b) => { const x = jepit((t - a) / (b - a)); return x * x * (3 - 2 * x); };
  const bukit = (t, a, b) => t < a || t > b ? 0 : sin(PI * (t - a) / (b - a));
  const bunyi = (nama) => nama && window.suara?.main(nama);
  const GRAVITASI = 24;
  const tembok = [-3, 3.6]; // batas kiri dan kanan gang, disesuaikan sama lebar layar

  // ---- Gerakan. Tiap bingkai mulai dari pose santai, aksi ngubah yang perlu, lalu sendinya nyusul dengan halus.

  const SANTAI = {
    jalu: (t, r) => ({
      x: r.x, y: 0, z: r.z, rx: 0, ry: r.ry, rz: 0, gepeng: 1 + .012 * sin(t * 2.4),
      kx: 0, ky: 0, kz: .03 * sin(t * 1.2), dalam: 0, tL: .32 + .03 * sin(t * 2.4), tR: .32 + .03 * sin(t * 2.4 + 1), aL: 0, aR: 0, sL: -.15, sR: -.15,
      pL: 0, pR: 0, buka: 0, mulut: .82 + .06 * sin(t * 2.4), melotot: 1, alis: 0, tarik: 0,
    }),
    keti: (t, r) => ({
      x: r.x, y: 0, z: r.z, rx: 0, ry: r.ry, rz: 0, gepeng: 1 + .015 * sin(t * 1.9),
      sayap: .08, kepak: 0, kelopak: 0, lirik: 0, mangap: 0, pL: 0, pR: 0,
    }),
  };

  // lama (detik), gerak(detik, pose, rumah), kena = saat nyentuh tanah, bunyi = efek suara
  const AKSI = {
    jalu: {
      salto: { lama: 2.3, kena: 1.2, bunyi: 'mental', gerak(t, p) {
        const u = jepit((t - .22) / 1.0);
        p.gepeng = 1 - .28 * bukit(t, 0, .24) - .3 * bukit(t, 1.2, 1.5);
        p.y = 3.1 * 4 * u * (1 - u);
        p.rx = -PI * 2 * halus(t, .25, 1.18);
        if (t > .2 && t < 1.2) { p.tL = p.tR = 2.3 + .3 * sin(t * 26); p.buka = .6; p.pL = .5; p.pR = -.5; }
        if (t > 1.2) { p.tL = p.tR = 1.1 - .8 * halus(t, 1.3, 2); p.kz = .22 * sin(t * 13) * (1 - halus(t, 1.3, 2.2)); }
        p.mulut = 1.15; p.melotot = 1.22; p.alis = .16;
      } },
      lari: { lama: 2.9, bunyi: 'lari', gerak(t, p, r) {
        const l = t * 21, putar = halus(t, .15, 2.6) * PI * 2, jalan = halus(t, 0, .2) * (1 - halus(t, 2.55, 2.85));
        p.x += 1.7 - 1.7 * cos(putar);
        p.z += 1.5 * sin(putar) - .2 * jalan;
        p.ry = r.ry * (1 - jalan) + putar - (putar > PI * 1.98 ? PI * 2 : 0);
        p.y = abs(sin(l)) * .22 * jalan;
        p.pL = sin(l) * 1.15 * jalan; p.pR = -p.pL;
        p.rx = .16 * jalan; p.tL = p.tR = .32 + jalan * (1.95 + .35 * sin(l * 1.3));
        p.mulut = .82 + .35 * jalan; p.melotot = 1 + .22 * jalan; p.alis = .16 * jalan;
      } },
      kepeleset: { lama: 2.9, kena: .74, bunyi: 'kepeleset', gerak(t, p) {
        const jatuh = halus(t, .3, .72) * (1 - halus(t, 2.2, 2.75)), goyang = bukit(t, 0, .45);
        p.x += .35 * goyang; p.ry = .5;
        p.y = 1.3 * bukit(t, .25, .75) - .82 * jatuh + .12 * bukit(t, .74, .95);
        p.rx = -.5 * jatuh; p.gepeng = 1 - .16 * bukit(t, .7, .9);
        p.pL = -.6 * goyang - 1.35 * jatuh; p.pR = .6 * goyang - 1.2 * jatuh; p.buka = .4 * jatuh;
        p.tL = p.tR = .4 + 1.8 * bukit(t, 0, .9) + .5 * jatuh; p.aL = p.aR = .5 * jatuh;
        p.kz = .18 * sin(t * 15) * halus(t, .7, .8) * (1 - halus(t, 1, 1.8));
        p.mulut = 1.1 - .5 * halus(t, 1.5, 2.2); p.melotot = 1.2; p.alis = .15;
      } },
      kejemur: { lama: 3.6, kena: 2.95, bunyi: 'tarik', gerak(t, p, r) {
        const naik = halus(t, .45, .8) * (1 - halus(t, 2.75, 2.95)), pegang = halus(t, .05, .3) * (1 - halus(t, 2.7, 2.8));
        p.ry = .1; p.z -= 1.1 * halus(t, 0, .4) * (1 - halus(t, 2.95, 3.3));
        p.x += (-.9 - r.x) * halus(t, 0, .4) * (1 - halus(t, 3, 3.4));
        p.gepeng = 1 - .2 * bukit(t, .28, .5) - .28 * bukit(t, 2.93, 3.2) + .07 * naik;
        p.y = 1.1 * naik + .25 * bukit(t, .7, 1.1);
        p.tL = p.tR = .32 + 2.45 * pegang;
        p.rz = .17 * sin((t - .8) * 5.2) * naik;
        p.pL = sin(t * 13) * .75 * naik; p.pR = -p.pL;
        p.mulut = .82 + .35 * naik; p.melotot = 1 + .2 * naik; p.alis = .16 * naik;
        p.tarik = .55 * bukit(t, .15, .5) + .3 * naik + .1 * sin(t * 10) * naik;
      } },
      manyun: { lama: 4, kena: .42, bunyi: 'manyun', gerak(t, p) {
        const duduk = halus(t, .1, .45) * (1 - halus(t, 3.5, 3.9));
        p.y = -.84 * duduk + .5 * bukit(t, 3.45, 3.95); p.ry = .3;
        p.pL = p.pR = -1.45 * duduk; p.buka = .32 * duduk;
        p.tL = p.tR = .32 - .5 * duduk; p.aL = p.aR = -.75 * duduk; p.sL = p.sR = -.15 - .75 * duduk; p.dalam = 1.05 * duduk;
        p.kx = .22 * duduk; p.kz = .05 * sin(t * 2);
        p.mulut = .82 - .66 * duduk; p.alis = -.1 * duduk; p.gepeng = 1 - .13 * bukit(t, .35, .6);
      } },
      nunjuk: { lama: 2.2, bunyi: 'ambil', gerak(t, p, r) {
        const a = halus(t, 0, .2) * (1 - halus(t, 1.8, 2.15));
        p.tL = .32 + 1.1 * a + .12 * sin(t * 14) * a; p.aL = -.5 * a; p.y = .3 * abs(sin(t * 7)) * a;
        p.ry = r.ry - .25 * a; p.mulut = .82 + .3 * a; p.alis = .12 * a;
      } },
    },
    keti: {
      lirik: { lama: 1.5, gerak(t, p, r) { const a = halus(t, .05, .15) * (1 - halus(t, 1.25, 1.4)); p.ry = r.ry - .55 * a; p.lirik = -a; } },
      kabur: { lama: 1.5, kena: 1.05, bunyi: 'keti', gerak(t, p) {
        p.y = 1.7 * bukit(t, .12, 1.05); p.sayap = .3 + 1.1 * bukit(t, .05, 1.1); p.kepak = bukit(t, .05, 1.1);
        p.gepeng = 1 - .2 * bukit(t, 0, .16) - .22 * bukit(t, 1.04, 1.25); p.pL = .5 * bukit(t, .1, 1); p.pR = -p.pL; p.kelopak = -.5 * bukit(t, .05, 1);
      } },
      matuk: { lama: 1.6, bunyi: 'matuk', gerak(t, p) { const a = abs(sin(t / 1.5 * PI * 3)); p.rx = t < 1.5 ? .95 * a : 0; p.y = .1 * a; p.mangap = a; p.ry = -.05; } },
      kedip: { lama: 1.2, bunyi: 'keti', gerak(t, p) { p.kelopak = bukit(t, .1, .75); p.rz = .12 * bukit(t, 0, 1.1); p.ry = 0; } },
    },
  };
  const URUTAN = { jalu: ['salto', 'lari', 'kepeleset', 'manyun'], keti: ['kabur', 'matuk', 'kedip'] };

  // ---- Aktor: satu tokoh, posenya, dan apa yang lagi dia lakuin

  function aktor(jenis, rumah, { ucap = () => {}, selesai = () => {}, kepul = () => {}, skala = 1 } = {}) {
    const M = T[jenis]();
    M.akar.scale.setScalar(skala);
    const kini = SANTAI[jenis](0, rumah);
    const mata = { x: 0, y: 0 };
    let waktu = Math.random() * 9, kedip = 2, main = null, bebas = null, giliran = 0, yLama = 0;

    const A = {
      jenis, M, kini,
      get sibuk() { return !!main || !!bebas; },
      lakukan(nama, kata, tundaan = 0) {
        main = { ...AKSI[jenis][nama], nama, t: -tundaan };
        bebas = null;
        if (kata) ucap(kata);
        if (!tundaan) bunyi(main.bunyi);
      },
      berikut(kataUntuk) {
        // Aksi yang baru mulai diselesaikan dulu, supaya pencetan beruntun gak patah-patah.
        if (bebas || (main && main.nama !== 'lirik' && main.t < main.lama * .55)) return;
        const nama = URUTAN[jenis][giliran++ % URUTAN[jenis].length];
        A.lakukan(nama, kataUntuk(nama));
      },
      // Diseret lalu dilempar
      angkat(x, y) {
        if (!bebas?.diseret) { main = null; bebas = { diseret: true, vx: 0, vy: 0, x: kini.x, y: kini.y, tx: x, ty: y, rx: 0, mendarat: 0 }; bunyi('ambil'); }
        bebas.tx = x; bebas.ty = max(0, y);
      },
      lepas() {
        if (!bebas?.diseret) return;
        bebas.diseret = false;
        bebas.vx = jepit(bebas.vx, -13, 13);
        bebas.vy = jepit(bebas.vy, -8, 15);
        bebas.putar = jenis === 'jalu' ? -bebas.vx * .55 : 0;
        if (Math.hypot(bebas.vx, bebas.vy) > 5) bunyi('mental');
      },
      langkah(dt, sasaran) {
        waktu += dt;
        const p = SANTAI[jenis](waktu, rumah);
        if (main) {
          const dulu = main.t;
          main.t += dt;
          if (main.t > 0) main.gerak(min(main.t, main.lama), p, rumah);
          if (main.kena && dulu < main.kena && main.t >= main.kena) { kepul(p.x, p.z); bunyi('jatuh'); }
          if (main.nama === 'salto' && dulu < .3 && main.t >= .3) A.copotSandal?.();
          if (main.t >= main.lama) { const nama = main.nama; main = null; selesai(nama); }
        }
        if (bebas) gerakBebas(dt, p);

        const cepat = 1 - Math.exp(-dt * 24);
        // Sudut yang udah muter penuh digeser satu putaran, supaya gak ketarik balik.
        for (const n of ['rx', 'ry', 'rz']) while (abs(p[n] - kini[n]) > 4) kini[n] += Math.sign(p[n] - kini[n]) * PI * 2;
        for (const n in kini) kini[n] += (p[n] - kini[n]) * cepat;
        mata.x += (sasaran.x - mata.x) * cepat * .35;
        mata.y += (sasaran.y - mata.y) * cepat * .35;
        kedip -= dt;
        if (kedip < -.14) kedip = 2 + Math.random() * 3;
        terapkan();
      },
    };

    function gerakBebas(dt, p) {
      const b = bebas, dulu = { x: b.x, y: b.y };
      const heboh = jenis === 'jalu';
      if (b.diseret) {
        const s = 1 - Math.exp(-dt * 16);
        b.x += (b.tx - b.x) * s; b.y += (b.ty - b.y) * s;
        b.vx += ((b.x - dulu.x) / dt - b.vx) * .3; b.vy += ((b.y - dulu.y) / dt - b.vy) * .3;
        p.rz = jepit(-b.vx * .06, -.8, .8);
      } else if (!b.mendarat) {
        // Keti ngepak, jadi turunnya santai.
        b.vy = heboh ? b.vy - GRAVITASI * dt : max(-3.2, b.vy - GRAVITASI * dt);
        b.x += b.vx * dt; b.y += b.vy * dt; b.rx += b.putar * dt;
        if (b.x < tembok[0] || b.x > tembok[1]) { b.x = jepit(b.x, ...tembok); b.vx *= -.6; b.putar *= -1; bunyi('jatuh'); }
        if (b.y <= 0) {
          b.y = 0;
          bunyi(heboh ? 'jatuh' : 'keti'); kepul(b.x, rumah.z);
          if (heboh && b.vy < -9) { b.vy *= -.42; b.vx *= .6; b.putar *= .5; } else { b.mendarat = .001; b.vx = 0; }
        }
        p.rz = b.rx;
      } else {
        // Diam sebentar, lalu lari balik ke tempatnya.
        b.mendarat += dt;
        const arah = Math.sign(rumah.x - b.x), sisa = abs(rumah.x - b.x);
        p.gepeng = 1 - .3 * bukit(b.mendarat, 0, .3);
        if (b.mendarat > .7) {
          b.x += arah * min(sisa, dt * (heboh ? 5 : 2.4));
          p.ry = arah * 1.2 * jepit(sisa * 3); p.pL = sin(waktu * 20) * .9 * jepit(sisa * 3); p.pR = -p.pL; p.y = abs(sin(waktu * 20)) * .15 * jepit(sisa * 3);
        } else if (heboh) p.kz = .25 * sin(b.mendarat * 18);
        if (b.mendarat > .7 && sisa < .02) { bebas = null; selesai('lempar'); return; }
      }
      const diUdara = b.diseret || !b.mendarat;
      p.x = b.x; if (diUdara) p.y = b.y;
      if (heboh) {
        p.mulut = 1.15; p.melotot = 1.24; p.alis = .16;
        if (diUdara) { p.tL = p.tR = 2.2 + .35 * sin(waktu * 22); p.pL = .8 * sin(waktu * 17); p.pR = -p.pL; p.buka = .3; }
      } else if (diUdara) { p.sayap = 1.2; p.kepak = b.diseret ? .25 : 1; p.pL = p.pR = .3; }
    }

    function terapkan() {
      const k = kini, tipis = 1 / Math.sqrt(k.gepeng);
      M.akar.position.set(k.x, k.y, k.z);
      M.akar.rotation.y = k.ry;
      M.badan.rotation.set(k.rx, 0, k.rz);
      M.badan.scale.set(tipis, k.gepeng, tipis);
      if (jenis === 'jalu') {
        M.kepala.rotation.set(k.kx - mata.y * .12, k.ky + mata.x * .28, k.kz);
        M.jambul.rotation.z = .12 * sin(waktu * 3) - jepit((k.y - yLama) * 2.2, -.6, .6);
        yLama = k.y;
        M.tangan[0].bahu.rotation.set(k.aL, 0, -k.tL);
        M.tangan[1].bahu.rotation.set(k.aR, 0, k.tR);
        M.tangan[0].siku.rotation.set(k.sL, 0, k.dalam);
        M.tangan[1].siku.rotation.set(k.sR, 0, -k.dalam);
        M.kaki[0].paha.rotation.set(k.pL, 0, -k.buka);
        M.kaki[1].paha.rotation.set(k.pR, 0, k.buka);
        // Mulut yang mingkem digeser maju sedikit, karena dagunya melengkung ke dalam.
        M.mulut.scale.y = jepit(k.mulut, .12, 1.08);
        M.mulut.position.z = jepit((1 - k.mulut) * .65, 0, .26);
        M.gigi.forEach((g) => { g.position.z = .89 + M.mulut.position.z; });
        M.mata.forEach(({ m, pupil }) => {
          m.scale.set(k.melotot, k.melotot * (kedip < 0 ? .12 : 1), 1);
          pupil.position.set(mata.x * .1, mata.y * .1, -.012 * (mata.x ** 2 + mata.y ** 2));
        });
        M.alis.forEach((a) => { a.position.y = 4.36 + k.alis; });
      } else {
        M.sayap.forEach((s, i) => { s.rotation.z = (i ? 1 : -1) * (k.sayap + k.kepak * .8 * sin(waktu * 42)); });
        M.kaki.forEach((s, i) => { s.rotation.x = i ? k.pR : k.pL; });
        M.rahang.rotation.x = .1 + .4 * k.mangap;
        M.mata.forEach(({ pupil, kelopak }) => {
          pupil.position.x = abs(k.lirik) > .05 ? .13 * jepit(k.lirik * 1.4, -1, 1) : mata.x * .08;
          kelopak.rotation.x = kedip < 0 ? .95 : k.kelopak;
        });
      }
    }
    return A;
  }

  // ---- Panggung: dunia dengan cahaya dan tanah yang cuma nangkep bayangan

  function panggung(ukuranBayangan) {
    const dunia = new THREE.Scene();
    const langit = new THREE.HemisphereLight(0xdff3ff, 0xd9a07a, 2.1);
    const matahari = new THREE.DirectionalLight(0xfff1d6, 2.7);
    matahari.position.set(-5, 10, 7);
    matahari.castShadow = true;
    matahari.shadow.mapSize.set(ukuranBayangan, ukuranBayangan);
    Object.assign(matahari.shadow.camera, { left: -8, right: 8, top: 8, bottom: -4, near: 1, far: 26 });
    matahari.shadow.radius = 3;
    matahari.shadow.normalBias = .04;
    const tanah = new THREE.Mesh(new THREE.PlaneGeometry(50, 30), new THREE.ShadowMaterial({ color: 0x101D39, opacity: .38 }));
    tanah.rotation.x = -PI / 2;
    tanah.receiveShadow = true;
    dunia.add(langit, matahari, tanah);
    return { dunia, langit, matahari, tanah, kamera: new THREE.PerspectiveCamera(30, 1, .1, 80) };
  }

  const gambar = new THREE.WebGLRenderer({ canvas: kanvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  gambar.shadowMap.enabled = true;
  gambar.shadowMap.type = THREE.PCFShadowMap;
  gambar.setScissorTest(true);
  let rapat = min(devicePixelRatio, 2);

  // ---- Gang di pembuka

  const gang = panggung(1024);
  const debu = Array.from({ length: 9 }, () => {
    const m = new THREE.Mesh(T.bolaKecil, T.bahan.ayam);
    m.visible = false;
    gang.dunia.add(m);
    return { m, t: 9 };
  });
  const kepul = (x, z) => debu.forEach((d, i) => Object.assign(d, { t: 0, arah: i / 9 * PI * 2, x, z }));

  let sepi = 0;
  const jalu = aktor('jalu', { x: -1.35, z: 0, ry: .22 }, {
    ucap: bilang, kepul,
    // Sesudah Jalu heboh, Keti cuma ngelirik.
    selesai() { sepi = 0; if (!keti.sibuk) keti.lakukan('lirik'); },
  });
  const keti = aktor('keti', { x: 2.05, z: .5, ry: -.3 }, { ucap: bilang, kepul, skala: .66 });
  const tali = T.jemuran();
  tali.akar.position.set(0, 6.05, -1.3);
  gang.dunia.add(jalu.M.akar, keti.M.akar, tali.akar);
  const lampu = new THREE.PointLight(0xffb35c, 0, 22, 1.2);
  lampu.position.set(-5, 5, 4);
  gang.dunia.add(lampu);

  const sandal = T.bikinSandal(gang.dunia);
  sandal.visible = false;
  const lepas = { v: new THREE.Vector3(), t: 0 };
  jalu.copotSandal = () => {
    if (sandal.visible) return;
    jalu.M.kaki[1].sandal.getWorldPosition(sandal.position);
    jalu.M.kaki[1].sandal.visible = false;
    sandal.visible = true;
    lepas.t = 0;
    lepas.v.set(1.1, 9.5, -.9);
  };
  function gerakSandal(dt) {
    if (!sandal.visible) return;
    lepas.t += dt;
    lepas.v.y -= 19 * dt;
    sandal.position.addScaledVector(lepas.v, dt);
    if (sandal.position.y < 0 && lepas.v.y < 0) {
      sandal.position.y = 0;
      if (lepas.v.y < -2.5) { lepas.v.multiplyScalar(.4); lepas.v.y *= -1; } else { lepas.v.set(0, 0, 0); sandal.rotation.x = sandal.rotation.z = 0; }
    }
    if (lepas.v.y) { sandal.rotation.x += dt * 11; sandal.rotation.z += dt * 5; }
    if (lepas.t > 3.6 && !jalu.sibuk) { sandal.visible = false; jalu.M.kaki[1].sandal.visible = true; }
  }

  const UCAP = {
    jalu: { salto: 'Lah. Kok gue?!', lari: 'Ampun! Gue bayar besok!', kepeleset: 'Sandal gue mana?!', manyun: 'Ketawa aja terus.' },
    keti: { kabur: 'Keti: ...', matuk: 'Tok. Tok. Tok.', kedip: 'Keti udah tau dari tadi.' },
  };
  function pencet(apa) {
    adegan.classList.add('udah-dipencet');
    if (apa === 'jemuran') { if (!jalu.sibuk || jalu.kini.y < .05) jalu.lakukan('kejemur', 'Lah. Kok gue yang kejemur?!'); return; }
    (apa === 'jalu' ? jalu : keti).berikut((nama) => UCAP[apa][nama]);
  }

  const sasaran = new THREE.Vector2(0, .1);
  const sinar = new THREE.Raycaster();
  let pegang = null, kotak = null;
  function titik(e) {
    kotak = kanvas.getBoundingClientRect();
    return new THREE.Vector2((e.clientX - kotak.left) / kotak.width * 2 - 1, 1 - (e.clientY - kotak.top) / kotak.height * 2);
  }
  function kena(e) {
    sinar.setFromCamera(titik(e), gang.kamera);
    const [hit] = sinar.intersectObjects([jalu.M.akar, keti.M.akar, tali.akar], true);
    if (!hit) return null;
    let o = hit.object;
    while (o.parent !== gang.dunia) o = o.parent;
    return o === jalu.M.akar ? 'jalu' : o === keti.M.akar ? 'keti' : 'jemuran';
  }
  // Titik di bidang tempat tokohnya berdiri, buat nyeret.
  function diDunia(e, z) {
    sinar.setFromCamera(titik(e), gang.kamera);
    const { origin: o, direction: d } = sinar.ray, s = (z - o.z) / d.z;
    return { x: o.x + d.x * s, y: o.y + d.y * s };
  }
  // Geser ke atas atau bawah di HP tetap buat scroll. Nyeret tokoh dimulai dari geser ke samping.
  kanvas.addEventListener('pointerdown', (e) => {
    const apa = kena(e);
    pegang = apa && { apa, id: e.pointerId, x: e.clientX, y: e.clientY, seret: false };
  });
  addEventListener('pointermove', (e) => {
    const p = titik(e);
    sasaran.set(jepit(p.x, -1.6, 1.6), jepit(p.y, -1.2, 1.4));
    if (!pegang || pegang.id !== e.pointerId || pegang.apa === 'jemuran') return;
    if (!pegang.seret && Math.hypot(e.clientX - pegang.x, e.clientY - pegang.y) > 10) {
      pegang.seret = true;
      adegan.classList.add('udah-dipencet', 'nyeret');
      kanvas.setPointerCapture(e.pointerId);
      bilang(pegang.apa === 'jalu' ? 'Eh, eh! Turunin!' : 'Keti: ...');
    }
    if (!pegang.seret) return;
    const a = pegang.apa === 'jalu' ? jalu : keti, d = diDunia(e, a.kini.z);
    a.angkat(jepit(d.x, tembok[0] - 1, tembok[1] + .4), jepit(d.y - (pegang.apa === 'jalu' ? 2.6 : 1.1), 0, 6));
  }, { passive: true });
  function lepasTangan(e) {
    if (!pegang || pegang.id !== e.pointerId) return;
    const { apa, seret } = pegang;
    pegang = null;
    adegan.classList.remove('nyeret');
    if (seret) { (apa === 'jalu' ? jalu : keti).lepas(); if (apa === 'jalu') bilang('Lah. Kok gue?!'); }
    else if (e.type === 'pointerup') pencet(apa);
  }
  addEventListener('pointerup', lepasTangan);
  addEventListener('pointercancel', lepasTangan);
  kanvas.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && !pegang) kanvas.style.cursor = kena(e) ? 'grab' : ''; });

  const bingkai = { w: 0, h: 0, jauh: 14, tinggi: 3.3, lihat: 2.95 };
  function ukur() {
    const w = adegan.clientWidth, h = adegan.clientHeight;
    if (!w || !h) return;
    const lebar = w / h > 1.15, k = gang.kamera, t = 2 * Math.tan(15 * PI / 180);
    Object.assign(bingkai, { w, h, lebar });
    gambar.setPixelRatio(rapat);
    gambar.setSize(w, h, false);
    k.aspect = w / h;
    // Di HP tokohnya di bawah tulisan, di laptop di kanan tulisan.
    bingkai.jauh = lebar ? 7.9 / t : 7.4 / (t * k.aspect);
    bingkai.tinggi = lebar ? 3.4 : 4.6;
    tembok.splice(0, 2, ...(lebar ? [-3, 3.6] : [-1.9, 2.4]));
    k.setViewOffset(w, h, lebar ? -w * .215 : 0, lebar ? 0 : -h * .235, w, h);
    k.updateProjectionMatrix();
  }
  new ResizeObserver(ukur).observe(adegan);

  let waktu = 0, geser = 0, malam = 0, maluMalam = 0;
  const ujung = new THREE.Vector3();
  function langkahGang(dt) {
    waktu += dt;
    jalu.langkah(dt, sasaran);
    keti.langkah(dt, sasaran);
    sepi += dt;
    if (sepi > 9 && !jalu.sibuk && !keti.sibuk) { sepi = 0; keti.lakukan('lirik'); }

    const tarik = jalu.kini.tarik;
    tali.atur(tarik);
    tali.kain.forEach((g, i) => {
      g.rotation.x = .1 * sin(waktu * 1.7 + i * 1.3) + tarik * .7 * sin(waktu * 11 + i);
      g.rotation.z = .035 * sin(waktu * 1.3 + i);
    });
    gerakSandal(dt);
    for (const d of debu) {
      d.t += dt;
      d.m.visible = d.t < .55;
      if (!d.m.visible) continue;
      const u = d.t / .55, jarak = .9 + 1.5 * Math.sqrt(u);
      d.m.position.set(d.x + cos(d.arah) * jarak, .15 + .4 * u, d.z + sin(d.arah) * jarak * .7);
      d.m.scale.setScalar(.24 * (1 - u) + .01);
    }

    maluMalam += (malam - maluMalam) * min(1, dt * 5);
    gang.langit.intensity = 2.1 - 1.35 * maluMalam;
    gang.matahari.intensity = 2.7 - 2.0 * maluMalam;
    lampu.intensity = 42 * maluMalam;

    const k = gang.kamera;
    geser += (sasaran.x * .6 - geser) * min(1, dt * 4);
    k.position.set(.3 + geser, bingkai.tinggi, bingkai.jauh);
    k.lookAt(.3 + geser * .25, 2.95, 0);
    latar.style.transform = `scale(1.06) translateX(${-geser * 1.4}%)`;
    if (!adegan.classList.contains('udah-dipencet')) {
      ujung.set(jalu.kini.x + .3, jalu.kini.y + 5.5, jalu.kini.z).project(k);
      ajakan.style.transform = `translate(${(ujung.x + 1) / 2 * bingkai.w}px, ${(1 - ujung.y) / 2 * bingkai.h}px) translate(-50%, -100%)`;
    }
  }

  // ---- Tamu: tokoh di bagian lain. Digambar di kanvas pembuka, lalu disalin ke kanvas kecilnya.

  const tamu = [...document.querySelectorAll('.tamu')].map((el) => {
    const jenis = el.dataset.tokoh, P = panggung(512), kecil = el.querySelector('canvas'), balon = el.querySelector('.balon');
    const kata = el.dataset.kata.split('|');
    let ke = 0, padam = 0;
    const a = aktor(jenis, { x: 0, z: 0, ry: Number(el.dataset.arah ?? 0) }, { ucap(t) {
      balon.textContent = t;
      balon.hidden = false;
      clearTimeout(padam);
      padam = setTimeout(() => { balon.hidden = true; }, 2600);
    } });
    P.dunia.add(a.M.akar);
    const tinggi = jenis === 'jalu' ? 8.6 : 6.2, t = 2 * Math.tan(15 * PI / 180);
    P.kamera.position.set(0, tinggi * .42, tinggi / t);
    P.kamera.lookAt(0, tinggi * .42, 0);
    const v = { P, a, kecil, tinta: kecil.getContext('2d'), kelihatan: false };
    el.addEventListener('click', () => a.berikut(() => kata[ke++ % kata.length]));
    v.sapa = (nama, teks) => a.lakukan(nama, teks);
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !v.kelihatan && !a.sibuk) a.lakukan(jenis === 'jalu' ? 'nunjuk' : 'lirik', kata[ke++ % kata.length], .4);
      v.kelihatan = e.isIntersecting;
      jalan();
    }, { threshold: .1 }).observe(el);
    return v;
  });
  // Keti nanggepin kejadian yang dipilih, dan ngedip waktu promptnya disalin.
  document.addEventListener('keti', (e) => tamu.find((v) => v.a.jenis === 'keti')?.sapa('kedip', e.detail));
  document.querySelector('[data-salin]')?.addEventListener('click', () => tamu.find((v) => v.a.jenis === 'keti')?.sapa('kedip', 'Nah, gitu.'));

  function gambarTamu(v, dt) {
    const w = min(v.kecil.clientWidth, bingkai.w), h = min(v.kecil.clientHeight, bingkai.h);
    if (!w || !h) return;
    const k = v.kecil.getBoundingClientRect(), W = Math.round(w * rapat), H = Math.round(h * rapat);
    if (v.kecil.width !== W || v.kecil.height !== H) { v.kecil.width = W; v.kecil.height = H; v.P.kamera.aspect = w / h; v.P.kamera.updateProjectionMatrix(); }
    v.a.langkah(dt, { x: jepit((penunjuk.x - k.left - w / 2) / 260, -1.4, 1.4), y: jepit((k.top + h * .5 - penunjuk.y) / 260, -1.2, 1.2) });
    gambar.setViewport(0, 0, w, h);
    gambar.setScissor(0, 0, w, h);
    gambar.render(v.P.dunia, v.P.kamera);
    v.tinta.clearRect(0, 0, W, H);
    v.tinta.drawImage(kanvas, 0, kanvas.height - H, W, H, 0, 0, W, H);
  }
  const penunjuk = { x: innerWidth / 2, y: innerHeight / 2 };
  addEventListener('pointermove', (e) => { penunjuk.x = e.clientX; penunjuk.y = e.clientY; }, { passive: true });

  // ---- Putaran. Jalan cuma waktu kelihatan. Kalau berat, gambarnya dikecilin dulu. Masih berat juga, balik ke gambar diam.

  let dulu = 0, gangKelihatan = true, minta = 0, jumlah = 0, total = 0, mati = false;
  const layarPesan = document.querySelector('dialog');
  const perlu = () => !mati && !document.hidden && !layarPesan?.open && (gangKelihatan || tamu.some((v) => v.kelihatan));
  function lukis(dt) {
    for (const v of tamu) if (v.kelihatan) gambarTamu(v, dt);
    if (!gangKelihatan) return;
    langkahGang(dt);
    gambar.setViewport(0, 0, bingkai.w, bingkai.h);
    gambar.setScissor(0, 0, bingkai.w, bingkai.h);
    gambar.render(gang.dunia, gang.kamera);
  }
  function putar(kini) {
    minta = 0;
    if (!perlu()) return;
    const jeda = (kini - dulu) / 1000;
    dulu = kini;
    if (jeda < .25) {
      jumlah++; total += jeda;
      if (jumlah === 70) {
        const rata = total / jumlah;
        jumlah = total = 0;
        if (rata > 1 / 26) {
          if (rapat > 1) { rapat = max(1, rapat * .66); ukur(); }
          else if (gambar.shadowMap.enabled) { gambar.shadowMap.enabled = false; for (const p of [gang, ...tamu.map((v) => v.P)]) p.tanah.visible = false; }
          else if (rata > 1 / 16) return berhenti();
        }
      }
    }
    lukis(jepit(jeda, .001, .05));
    jalan();
  }
  function jalan() { if (perlu() && !minta) minta = requestAnimationFrame(putar); }
  function berhenti() { mati = true; gambar.dispose(); menyerah(); }
  new IntersectionObserver(([e]) => { gangKelihatan = e.isIntersecting; jalan(); }).observe(adegan);
  document.addEventListener('visibilitychange', jalan);
  layarPesan?.addEventListener('close', jalan);
  kanvas.addEventListener('webglcontextlost', berhenti);

  ukur();
  lukis(.016);
  jalan();

  return {
    pencet,
    ganti(ulah, kata, gelap, pertama) {
      malam = gelap ? 1 : 0;
      if (!pertama) adegan.classList.add('udah-dipencet');
      jalu.lakukan(ulah, kata, pertama ? .35 : 0);
    },
    // Buat tes: majuin waktu tanpa nunggu.
    maju(detik) { cancelAnimationFrame(minta); minta = -1; for (let i = 0; i < detik * 60; i++) langkahGang(1 / 60); lukis(1 / 60); },
  };
};
