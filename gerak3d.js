// Panggung 3D: kamera, cahaya, gerak, dan reaksi waktu dipencet.
window.mulaiAdegan = (kanvas, { adegan, latar, bilang, menyerah }) => {
  const { sin, cos, PI, min, max, abs, floor } = Math;
  const T = window.bikinTokoh(THREE);
  const jepit = (v, a = 0, b = 1) => min(b, max(a, v));
  const halus = (t, a, b) => { const x = jepit((t - a) / (b - a)); return x * x * (3 - 2 * x); };
  const bukit = (t, a, b) => t < a || t > b ? 0 : sin(PI * (t - a) / (b - a));

  const gambar = new THREE.WebGLRenderer({ canvas: kanvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  gambar.shadowMap.enabled = true;
  gambar.shadowMap.type = THREE.PCFShadowMap;
  let rapat = min(devicePixelRatio, 2);

  const dunia = new THREE.Scene();
  const kamera = new THREE.PerspectiveCamera(30, 1, .1, 60);
  dunia.add(new THREE.HemisphereLight(0xdff3ff, 0xd9a07a, 2.1));
  const matahari = new THREE.DirectionalLight(0xfff1d6, 2.7);
  matahari.position.set(-5, 10, 7);
  matahari.castShadow = true;
  matahari.shadow.mapSize.set(1024, 1024);
  Object.assign(matahari.shadow.camera, { left: -7, right: 7, top: 8, bottom: -4, near: 1, far: 26 });
  matahari.shadow.radius = 3;
  matahari.shadow.normalBias = .04;
  dunia.add(matahari);
  const tanah = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.ShadowMaterial({ color: 0x101D39, opacity: .38 }));
  tanah.rotation.x = -PI / 2;
  tanah.receiveShadow = true;
  dunia.add(tanah);

  const J = T.jalu(), K = T.keti(), tali = T.jemuran();
  K.akar.scale.setScalar(.66);
  tali.akar.position.set(0, 6.05, -1.3);
  dunia.add(J.akar, K.akar, tali.akar);

  // Sandal lepas dan debu
  const lepas = T.bikinSandal(dunia);
  lepas.visible = false;
  const terbang = { ada: false, v: new THREE.Vector3(), t: 0 };
  function lemparSandal() {
    if (terbang.ada) return;
    J.kaki[1].sandal.getWorldPosition(lepas.position);
    J.kaki[1].sandal.visible = false;
    lepas.visible = terbang.ada = true;
    terbang.t = 0;
    terbang.v.set(1.1, 9.5, -.9);
  }
  const debu = Array.from({ length: 9 }, () => {
    const m = new THREE.Mesh(T.bolaKecil, T.bahan.ayam);
    m.visible = false;
    dunia.add(m);
    return { m, t: 9, arah: 0 };
  });
  function kepul(x, z) {
    debu.forEach((d, i) => { d.t = 0; d.arah = i / 9 * PI * 2; d.x = x; d.z = z; });
  }

  // Pose. Tiap bingkai mulai dari pose santai, aksi ngubah yang perlu, lalu sendinya nyusul dengan halus.
  const RUMAH = { jx: -1.35, kx: 2.05 };
  const santaiJ = (t) => ({
    x: RUMAH.jx, y: 0, z: 0, rx: 0, ry: .22, rz: 0, gepeng: 1 + .012 * sin(t * 2.4),
    kx: 0, ky: 0, kz: .03 * sin(t * 1.2), dalam: 0, tL: .32 + .03 * sin(t * 2.4), tR: .32 + .03 * sin(t * 2.4 + 1), aL: 0, aR: 0, sL: -.15, sR: -.15,
    pL: 0, pR: 0, buka: 0, mulut: .82 + .06 * sin(t * 2.4), melotot: 1, alis: 0, lihat: null,
  });
  const santaiK = (t) => ({
    x: RUMAH.kx, y: 0, z: .5, rx: 0, ry: -.3, rz: 0, gepeng: 1 + .015 * sin(t * 1.9), sayap: .08, kepak: 0, kelopak: 0, lirik: 0, mangap: 0, pL: 0, pR: 0,
  });

  // Aksi Jalu: [lama, ucapan, fungsi(detik, pose)]. kena = saat badannya nyentuh tanah.
  const AKSI = {
    mental: [2.3, 'Lah. Kok gue?!', (t, p) => {
      const u = jepit((t - .22) / 1.0);
      p.gepeng = 1 - .28 * bukit(t, 0, .24) - .3 * bukit(t, 1.2, 1.5);
      p.y = 3.1 * 4 * u * (1 - u);
      p.rx = -PI * 2 * halus(t, .25, 1.18);
      if (t > .2 && t < 1.2) { p.tL = p.tR = 2.3 + .3 * sin(t * 26); p.buka = .6; p.pL = .5; p.pR = -.5; }
      if (t > 1.2) { p.tL = p.tR = 1.1 - .8 * halus(t, 1.3, 2); p.kz = .22 * sin(t * 13) * (1 - halus(t, 1.3, 2.2)); }
      p.mulut = 1.15; p.melotot = 1.22; p.alis = .16;
    }, 1.2],
    panik: [2.9, 'Utang kemarin ditagih!', (t, p) => {
      const l = t * 21, putar = halus(t, .15, 2.6) * PI * 2, jalan = halus(t, 0, .2) * (1 - halus(t, 2.55, 2.85));
      p.x = RUMAH.jx + 1.7 - 1.7 * cos(putar);
      p.z = -.2 + 1.5 * sin(putar);
      p.ry = .22 * (1 - jalan) + putar - (putar > PI * 1.98 ? PI * 2 : 0);
      p.y = abs(sin(l)) * .22 * jalan;
      p.pL = sin(l) * 1.15 * jalan; p.pR = -p.pL;
      p.rx = .16 * jalan; p.tL = p.tR = .32 + jalan * (1.95 + .35 * sin(l * 1.3));
      p.mulut = .82 + .35 * jalan; p.melotot = 1 + .22 * jalan; p.alis = .16 * jalan;
    }],
    jatuh: [2.9, 'Lapangannya baru dipel?!', (t, p) => {
      const bangun = halus(t, 2.2, 2.75), jatuh = halus(t, .3, .72) * (1 - bangun);
      const goyang = bukit(t, 0, .45);
      p.x = RUMAH.jx + .35 * goyang; p.ry = .5;
      p.y = 1.3 * bukit(t, .25, .75) - .82 * jatuh + .12 * bukit(t, .74, .95);
      p.rx = -.5 * jatuh; p.gepeng = 1 - .16 * bukit(t, .7, .9);
      p.pL = -.6 * goyang - 1.35 * jatuh; p.pR = .6 * goyang - 1.2 * jatuh; p.buka = .4 * jatuh;
      p.tL = p.tR = .4 + 1.8 * bukit(t, 0, .9) + .5 * jatuh; p.aL = p.aR = .5 * jatuh;
      p.kz = .18 * sin(t * 15) * halus(t, .7, .8) * (1 - halus(t, 1, 1.8));
      p.mulut = 1.1 - .5 * halus(t, 1.5, 2.2); p.melotot = 1.2; p.alis = .15;
    }, .74],
    jemur: [3.6, 'Lah. Kok gue yang kejemur?!', (t, p) => {
      const naik = halus(t, .45, .8) * (1 - halus(t, 2.75, 2.95)), pegang = halus(t, .05, .3) * (1 - halus(t, 2.7, 2.8));
      p.ry = .1; p.z = -1.1 * halus(t, 0, .4) * (1 - halus(t, 2.95, 3.3));
      p.x = -.9 + (RUMAH.jx + .9) * (1 - halus(t, 0, .4) * (1 - halus(t, 3, 3.4)));
      p.gepeng = 1 - .2 * bukit(t, .28, .5) - .28 * bukit(t, 2.93, 3.2) + .07 * naik;
      p.y = 1.1 * naik + .25 * bukit(t, .7, 1.1);
      p.tL = p.tR = .32 + 2.45 * pegang;
      p.rz = .17 * sin((t - .8) * 5.2) * naik;
      p.pL = sin(t * 13) * .75 * naik; p.pR = -p.pL;
      p.mulut = .82 + .35 * naik; p.melotot = 1 + .2 * naik; p.alis = .16 * naik;
      p.tarik = .55 * bukit(t, .15, .5) + .3 * naik + .1 * sin(t * 10) * naik;
    }, 2.95],
    manyun: [4, 'Kekunci. Lagi.', (t, p) => {
      const duduk = halus(t, .1, .45) * (1 - halus(t, 3.5, 3.9));
      p.y = -.84 * duduk + .5 * bukit(t, 3.45, 3.95); p.ry = .3;
      p.pL = p.pR = -1.45 * duduk; p.buka = .32 * duduk;
      p.tL = p.tR = .32 - .5 * duduk; p.aL = p.aR = -.75 * duduk; p.sL = p.sR = -.15 - .75 * duduk; p.dalam = 1.05 * duduk;
      p.kx = .22 * duduk; p.kz = .05 * sin(t * 2);
      p.mulut = .82 - .66 * duduk; p.alis = -.1 * duduk; p.gepeng = 1 - .13 * bukit(t, .35, .6);
    }, .42],
  };
  const AKSIK = {
    lirik: [1.5, null, (t, p) => { const a = halus(t, .05, .15) * (1 - halus(t, 1.25, 1.4)); p.ry = -.3 - .55 * a; p.lirik = -a; }],
    kabur: [1.5, 'Keti: ...', (t, p) => {
      p.y = 1.7 * bukit(t, .12, 1.05); p.sayap = .3 + 1.1 * bukit(t, .05, 1.1); p.kepak = bukit(t, .05, 1.1);
      p.gepeng = 1 - .2 * bukit(t, 0, .16) - .22 * bukit(t, 1.04, 1.25); p.pL = .5 * bukit(t, .1, 1); p.pR = -p.pL; p.kelopak = -.5 * bukit(t, .05, 1);
    }, 1.05],
    matuk: [1.6, 'Tok. Tok. Tok.', (t, p) => { const a = abs(sin(t / 1.5 * PI * 3)); p.rx = t < 1.5 ? .95 * a : 0; p.y = .1 * a; p.mangap = a; p.ry = -.05; }],
    kedip: [1.2, 'Keti udah tau dari tadi.', (t, p) => { p.kelopak = bukit(t, .1, .75); p.rz = .12 * bukit(t, 0, 1.1); p.ry = 0; }],
  };

  const main = { jalu: null, keti: null };
  function lakukan(siapa, nama, tundaan = 0) {
    const [lama, kata, gerak, kena] = (siapa === 'jalu' ? AKSI : AKSIK)[nama];
    main[siapa] = { nama, lama, gerak, kena, t: -tundaan };
    if (kata) bilang(kata);
  }
  const giliran = { jalu: 0, keti: 0 };
  const URUTAN = { jalu: ['mental', 'panik', 'jatuh', 'manyun'], keti: ['kabur', 'matuk', 'kedip'] };
  function pencet(apa) {
    adegan.classList.add('udah-dipencet');
    if (apa === 'jemuran') return main.jalu?.nama === 'jemur' ? null : lakukan('jalu', 'jemur');
    // Aksi yang baru mulai diselesaikan dulu, supaya pencetan beruntun gak bikin patah-patah.
    if (main[apa] && main[apa].t < main[apa].lama * .55 && main[apa].nama !== 'lirik') return;
    lakukan(apa, URUTAN[apa][giliran[apa]++ % URUTAN[apa].length]);
  }

  // Pencet dan lirikan mata
  const sasaran = new THREE.Vector2(0, .1);
  const sinar = new THREE.Raycaster();
  let awal = null;
  function titik(e) {
    const k = kanvas.getBoundingClientRect();
    return new THREE.Vector2((e.clientX - k.left) / k.width * 2 - 1, 1 - (e.clientY - k.top) / k.height * 2);
  }
  kanvas.addEventListener('pointerdown', (e) => { awal = [e.clientX, e.clientY]; });
  kanvas.addEventListener('pointerup', (e) => {
    if (!awal || Math.hypot(e.clientX - awal[0], e.clientY - awal[1]) > 12) return;
    sinar.setFromCamera(titik(e), kamera);
    const [hit] = sinar.intersectObjects([J.akar, K.akar, tali.akar], true);
    if (!hit) return;
    let o = hit.object;
    while (o.parent !== dunia) o = o.parent;
    pencet(o === J.akar ? 'jalu' : o === K.akar ? 'keti' : 'jemuran');
  });
  addEventListener('pointermove', (e) => { const p = titik(e); sasaran.set(jepit(p.x, -1.6, 1.6), jepit(p.y, -1.2, 1.4)); }, { passive: true });

  function ukur() {
    const w = adegan.clientWidth, h = adegan.clientHeight;
    if (!w || !h) return;
    gambar.setPixelRatio(rapat);
    gambar.setSize(w, h, false);
    kamera.aspect = w / h;
    // Lebar yang harus selalu kelihatan: Jalu di kiri sampai Keti di kanan.
    const tegak = 2 * Math.atan(Math.tan(15 * PI / 180));
    kamera.userData.jauh = max(7.6 / (2 * Math.tan(tegak / 2) * kamera.aspect), 7.3 / (2 * Math.tan(tegak / 2)));
    kamera.updateProjectionMatrix();
  }
  new ResizeObserver(ukur).observe(adegan);

  const kini = { j: santaiJ(0), k: santaiK(0), tarik: 0, kamX: 0, matX: 0, matY: 0 };
  function susul(a, b, s) { for (const n in a) if (typeof a[n] === 'number' && typeof b[n] === 'number') a[n] += (b[n] - a[n]) * s; }

  let waktu = 0, kedipJ = 3, kedipK = 2, sepi = 0;
  function langkah(dt) {
    waktu += dt;
    const pj = santaiJ(waktu), pk = santaiK(waktu);
    for (const [siapa, p] of [['jalu', pj], ['keti', pk]]) {
      const m = main[siapa];
      if (!m) continue;
      const dulu = m.t;
      m.t += dt;
      if (m.t > 0) m.gerak(min(m.t, m.lama), p);
      const o = siapa === 'jalu' ? pj : pk;
      if (m.kena && dulu < m.kena && m.t >= m.kena) kepul(o.x, o.z);
      if (m.nama === 'mental' && dulu < .3 && m.t >= .3) lemparSandal();
      if (m.t >= m.lama) {
        main[siapa] = null;
        sepi = 0;
        // Sesudah Jalu heboh, Keti cuma ngelirik.
        if (siapa === 'jalu' && !main.keti) lakukan('keti', 'lirik');
      }
    }
    sepi += dt;
    if (sepi > 9 && !main.jalu && !main.keti) { sepi = 0; lakukan('keti', 'lirik'); }

    const j = kini.j, k = kini.k, cepat = 1 - Math.exp(-dt * 24);
    // Salto dan lari keliling diputar langsung, supaya gak ketarik balik waktu sudutnya penuh satu putaran.
    for (const n of ['rx', 'ry']) if (abs(pj[n] - j[n]) > 4) j[n] += Math.sign(pj[n] - j[n]) * PI * 2;
    susul(j, pj, cepat); susul(k, pk, cepat);
    kini.tarik += ((pj.tarik ?? 0) - kini.tarik) * cepat;
    kini.matX += (sasaran.x - kini.matX) * cepat * .35;
    kini.matY += (sasaran.y - kini.matY) * cepat * .35;

    J.akar.position.set(j.x, j.y, j.z);
    J.akar.rotation.y = j.ry;
    J.badan.rotation.set(j.rx, 0, j.rz);
    J.badan.scale.set(1 / Math.sqrt(j.gepeng), j.gepeng, 1 / Math.sqrt(j.gepeng));
    J.kepala.rotation.set(j.kx - kini.matY * .12, j.ky + kini.matX * .28, j.kz);
    J.jambul.rotation.z = .12 * sin(waktu * 3) - (j.y - (J.yLama ?? 0)) * 2.2;
    J.yLama = j.y;
    J.tangan[0].bahu.rotation.set(j.aL, 0, -j.tL);
    J.tangan[1].bahu.rotation.set(j.aR, 0, j.tR);
    J.tangan[0].siku.rotation.set(j.sL, 0, j.dalam);
    J.tangan[1].siku.rotation.set(j.sR, 0, -j.dalam);
    J.kaki[0].paha.rotation.set(j.pL, 0, -j.buka);
    J.kaki[1].paha.rotation.set(j.pR, 0, j.buka);
    // Mulut yang mingkem digeser maju sedikit, karena dagunya melengkung ke dalam.
    J.mulut.scale.y = jepit(j.mulut, .12, 1.08);
    J.mulut.position.z = jepit((1 - j.mulut) * .65, 0, .26);
    J.gigi.forEach((g) => { g.position.z = .89 + J.mulut.position.z; });
    kedipJ -= dt; if (kedipJ < -.12) kedipJ = 2 + Math.random() * 3;
    kedipK -= dt; if (kedipK < -.16) kedipK = 2.5 + Math.random() * 3;
    J.mata.forEach(({ m, pupil }) => {
      m.scale.set(j.melotot, j.melotot * (kedipJ < 0 ? .12 : 1), 1);
      pupil.position.set(kini.matX * .1, kini.matY * .1, -.012 * (kini.matX ** 2 + kini.matY ** 2));
    });
    J.alis.forEach((a) => { a.position.y = 4.36 + j.alis; });

    K.akar.position.set(k.x, k.y, k.z);
    K.akar.rotation.y = k.ry;
    K.badan.rotation.set(k.rx, 0, k.rz);
    K.badan.scale.set(1 / Math.sqrt(k.gepeng), k.gepeng, 1 / Math.sqrt(k.gepeng));
    K.sayap.forEach((s, i) => { s.rotation.z = (i ? 1 : -1) * (k.sayap + k.kepak * .8 * sin(waktu * 42)); });
    K.kaki.forEach((s, i) => { s.rotation.x = i ? k.pR : k.pL; });
    K.rahang.rotation.x = .1 + .4 * k.mangap;
    K.mata.forEach(({ pupil, kelopak }) => {
      pupil.position.x = k.lirik ? .13 * jepit(k.lirik * 1.4, -1, 1) : 0;
      if (abs(k.lirik) < .05) pupil.position.x = kini.matX * .08;
      kelopak.rotation.x = kedipK < 0 ? .95 : k.kelopak;
    });

    tali.atur(kini.tarik);
    tali.kain.forEach((g, i) => {
      g.rotation.x = .1 * sin(waktu * 1.7 + i * 1.3) + kini.tarik * .7 * sin(waktu * 11 + i);
      g.rotation.z = .035 * sin(waktu * 1.3 + i);
    });

    if (terbang.ada) {
      terbang.t += dt;
      terbang.v.y -= 19 * dt;
      lepas.position.addScaledVector(terbang.v, dt);
      if (lepas.position.y < 0 && terbang.v.y < 0) {
        lepas.position.y = 0;
        if (terbang.v.y < -2.5) { terbang.v.multiplyScalar(.4); terbang.v.y *= -1; } else { terbang.v.set(0, 0, 0); lepas.rotation.x = lepas.rotation.z = 0; }
      }
      if (terbang.v.y) { lepas.rotation.x += dt * 11; lepas.rotation.z += dt * 5; }
      if (terbang.t > 3.6 && !main.jalu) { terbang.ada = lepas.visible = false; J.kaki[1].sandal.visible = true; }
    }
    for (const d of debu) {
      d.t += dt;
      d.m.visible = d.t < .55;
      if (!d.m.visible) continue;
      const u = d.t / .55, jarak = .9 + 1.5 * Math.sqrt(u);
      d.m.position.set(d.x + cos(d.arah) * jarak, .15 + .4 * u, d.z + sin(d.arah) * jarak * .7);
      d.m.scale.setScalar(.24 * (1 - u) + .01);
    }

    const jauh = kamera.userData.jauh ?? 14;
    kini.kamX += (sasaran.x * .75 - kini.kamX) * cepat * .16;
    kamera.position.set(.25 + kini.kamX, 3.3, jauh);
    kamera.lookAt(.25 + kini.kamX * .25, 2.95, 0);
    latar.style.transform = `scale(1.07) translateX(${-kini.kamX * 1.6}%)`;
  }

  // Jalan cuma waktu kelihatan. Kalau berat, gambarnya dikecilin dulu. Masih berat juga, balik ke gambar diam.
  let dulu = 0, kelihatan = true, minta = 0, jumlah = 0, total = 0, mati = false;
  function putar(kini) {
    minta = 0;
    if (mati) return;
    const jeda = (kini - dulu) / 1000;
    dulu = kini;
    if (jeda < .25) {
      jumlah++; total += jeda;
      if (jumlah === 70) {
        const rata = total / jumlah;
        jumlah = total = 0;
        if (rata > 1 / 26) {
          if (rapat > 1) { rapat = max(1, rapat * .66); ukur(); }
          else if (gambar.shadowMap.enabled) { gambar.shadowMap.enabled = false; tanah.visible = false; }
          else if (rata > 1 / 16) return berhenti();
        }
      }
    }
    langkah(min(jeda, .05));
    gambar.render(dunia, kamera);
    jalan();
  }
  function jalan() { if (kelihatan && !document.hidden && !minta && !mati) minta = requestAnimationFrame(putar); }
  function berhenti() { mati = true; gambar.dispose(); menyerah(); }
  new IntersectionObserver(([e]) => { kelihatan = e.isIntersecting; jalan(); }).observe(adegan);
  document.addEventListener('visibilitychange', jalan);
  kanvas.addEventListener('webglcontextlost', berhenti);

  ukur();
  langkah(.016);
  gambar.render(dunia, kamera);
  jalan();

  const PEMBUKA = { warung: 'panik', lapangan: 'jatuh', teras: 'manyun' };
  return {
    pencet,
    tempat(nama, pertama) { if (!pertama) adegan.classList.add('udah-dipencet'); lakukan('jalu', PEMBUKA[nama], pertama ? .35 : 0); },
    // Buat tes: majuin waktu tanpa nunggu.
    maju(detik) { cancelAnimationFrame(minta); minta = -1; for (let i = 0; i < detik * 60; i++) langkah(1 / 60); gambar.render(dunia, kamera); },
  };
};
