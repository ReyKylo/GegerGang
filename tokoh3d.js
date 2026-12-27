// Jalu dan Keti dalam 3D. Semua bentuk dibuat dari kode, jadi gak ada berkas model yang diunduh.
// Ukuran ngikutin lembar tiga tampak: 1 satuan = 100 piksel di lembar itu.
window.bikinTokoh = (THREE) => {
  const WARNA = {
    merah: 0xD51C29, biru: 0x1747C4, kulit: 0xF0894A, hidung: 0xE9762F, rambut: 0x17171c, putih: 0xffffff,
    ayam: 0xF7F2EE, paruh: 0xFF9A12, mulut: 0x5A0D18, lidah: 0xEE6A7C, celana: 0x1C47C8, kuning: 0xFFC928, hijau: 0x20A565,
  };
  const bahan = {};
  for (const [nama, warna] of Object.entries(WARNA)) {
    bahan[nama] = new THREE.MeshStandardMaterial({ color: warna, roughness: ['putih', 'rambut'].includes(nama) ? .32 : .62 });
  }
  bahan.mulut.side = bahan.lidah.side = bahan.biru.side = THREE.DoubleSide;

  const bola = new THREE.SphereGeometry(1, 24, 16);
  const bolaKecil = new THREE.SphereGeometry(1, 14, 10);

  function pasang(induk, geo, warna, [x, y, z] = [0, 0, 0], [sx, sy, sz] = [1, 1, 1], [rx, ry, rz] = [0, 0, 0]) {
    const m = new THREE.Mesh(geo, bahan[warna]);
    m.position.set(x, y, z);
    m.scale.set(sx, sy, sz);
    m.rotation.set(rx, ry, rz);
    m.castShadow = geo !== bolaKecil; // yang kecil-kecil gak perlu bayangan
    induk.add(m);
    return m;
  }
  const bulat = (induk, warna, pos, skala, putar) => pasang(induk, Math.max(...skala) < .2 ? bolaKecil : bola, warna, pos, skala, putar);
  function sendi(induk, x = 0, y = 0, z = 0) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    induk.add(g);
    return g;
  }

  // Badan bubut. jari(y) dipakai lagi buat nempelin mulut dan syal pas di permukaannya.
  function bubut(titik) {
    const halus = new THREE.CatmullRomCurve3(titik.map(([r, y]) => new THREE.Vector3(r, y, 0)), false, 'centripetal')
      .getPoints(48).map((v) => new THREE.Vector2(Math.max(0, v.x), v.y));
    const jari = (y) => {
      for (let i = 1; i < halus.length; i++) {
        const a = halus[i - 1], b = halus[i];
        if (y <= b.y) return a.x + (b.x - a.x) * Math.max(0, (y - a.y) / (b.y - a.y || 1));
      }
      return 0;
    };
    return { geo: new THREE.LatheGeometry(halus, 40), jari };
  }

  // Tempelan melengkung: batas kiri dan kanan per ketinggian, z ikut permukaan badan.
  function tempel(jari, y0, y1, batas, tebal, baris = 14, kolom = 16) {
    const pos = [], idx = [];
    for (let i = 0; i <= baris; i++) {
      const t = i / baris, y = y0 + (y1 - y0) * t, [kiri, kanan] = batas(t);
      for (let j = 0; j <= kolom; j++) {
        const x = kiri + (kanan - kiri) * j / kolom, r = jari(y) + tebal;
        pos.push(x, y, Math.sqrt(Math.max(.0001, r * r - x * x)));
        if (i < baris && j < kolom) {
          const a = i * (kolom + 1) + j, b = a + kolom + 1;
          idx.push(a, a + 1, b, a + 1, b + 1, b);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }

  function pipaMeruncing(titik, tebal) {
    const kurva = new THREE.CatmullRomCurve3(titik.map((p) => new THREE.Vector3(...p)));
    const g = new THREE.TubeGeometry(kurva, 24, 1, 12);
    const p = g.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i <= 24; i++) {
      const pusat = kurva.getPointAt(i / 24), r = tebal(i / 24);
      for (let j = 0; j <= 12; j++) {
        const k = i * 13 + j;
        v.fromBufferAttribute(p, k).sub(pusat).multiplyScalar(r).add(pusat);
        p.setXYZ(k, v.x, v.y, v.z);
      }
    }
    g.computeVertexNormals();
    return g;
  }

  const kapsul = (r, p) => new THREE.CapsuleGeometry(r, p, 8, 18);

  function bikinSandal(induk) {
    const g = sendi(induk);
    const alas = new THREE.Shape();
    alas.absellipse(0, .33, .5, .5, 0, Math.PI);
    alas.absellipse(0, -.42, .41, .4, Math.PI, Math.PI * 2);
    const geo = new THREE.ExtrudeGeometry(alas, { depth: .1, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 3, curveSegments: 20 });
    pasang(g, geo, 'celana', [0, .15, .12], [1, 1, 1], [Math.PI / 2, 0, 0]);
    for (const s of [-1, 1]) {
      pasang(g, pipaMeruncing([[0, .2, .62], [s * .2, .42, .42], [s * .45, .2, -.12]], () => .055), 'celana');
    }
    return g;
  }

  function jalu() {
    const akar = new THREE.Group();
    const badan = sendi(akar, 0, 1.35);
    const s = { akar, badan };
    const isi = sendi(badan, 0, -1.35);

    const kaus = bubut([[.98, 1.5], [1.13, 1.62], [1.17, 1.95], [1.1, 2.35], [.93, 2.75], [.66, 3.04], [.3, 3.14], [0, 3.15]]);
    pasang(isi, kaus.geo, 'merah', [0, 0, 0], [1, 1, .93]);
    pasang(isi, new THREE.TorusGeometry(1.07, .075, 10, 40), 'merah', [0, 1.55, 0], [1, .93, 1], [Math.PI / 2, 0, 0]);
    bulat(isi, 'celana', [0, 1.5, 0], [1.08, .5, .98]);

    // Kaki
    s.kaki = [-1, 1].map((k) => {
      const paha = sendi(isi, k * .56, 1.42);
      pasang(paha, new THREE.CylinderGeometry(.56, .55, .62, 28), 'celana', [k * .05, -.2, 0]);
      pasang(paha, new THREE.TorusGeometry(.52, .085, 10, 32), 'celana', [k * .05, -.46, 0], [1, 1, 1.25], [Math.PI / 2, 0, 0]);
      pasang(paha, new THREE.CylinderGeometry(.42, .36, .8, 24), 'kulit', [k * .1, -.8, 0]);
      const telapak = sendi(paha, k * .14, -1.42);
      telapak.rotation.y = k * .18;
      bulat(telapak, 'kulit', [0, .3, .1], [.38, .2, .52]);
      [-.26, -.1, .06, .21].forEach((x, i) => bulat(telapak, 'kulit', [x * -k, .29, .6 - i * .035], [i ? .1 : .13, .1, .14]));
      return { paha, sandal: bikinSandal(telapak) };
    });

    // Tangan
    s.tangan = [-1, 1].map((k) => {
      const bahu = sendi(isi, k * .82, 2.78);
      pasang(bahu, kapsul(.36, .34), 'merah', [0, -.2, 0]);
      pasang(bahu, new THREE.TorusGeometry(.35, .07, 8, 28), 'merah', [0, -.52, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
      const siku = sendi(bahu, 0, -.62);
      pasang(siku, new THREE.CapsuleGeometry(.3, .5, 8, 18), 'kulit', [0, -.22, 0]);
      const telapak = sendi(siku, 0, -.75);
      bulat(telapak, 'kulit', [0, -.06, 0], [.3, .32, .2]);
      [-.2, 0, .2].forEach((z) => pasang(telapak, kapsul(.105, .2), 'kulit', [z * 1.05, -.38, 0], [1, 1, 1], [0, 0, z * 1.1]));
      pasang(telapak, kapsul(.1, .16), 'kulit', [-k * .3, -.14, .04], [1, 1, 1], [0, 0, -k * .95]);
      return { bahu, siku };
    });

    // Kepala, diputar dari leher
    s.kepala = sendi(isi, 0, 2.95);
    const k = sendi(s.kepala, 0, -2.95);
    const muka = bubut([[0, 2.68], [.45, 2.72], [.78, 2.95], [.9, 3.3], [.86, 3.65], [.79, 4], [.72, 4.35], [.45, 4.62], [0, 4.7]]);
    pasang(k, muka.geo, 'kulit');
    for (const sisi of [-1, 1]) {
      bulat(k, 'kulit', [sisi * .95, 3.55, -.05], [.2, .27, .17]);
      bulat(k, 'hidung', [sisi * 1.01, 3.54, .08], [.09, .14, .05]);
      bulat(k, 'rambut', [sisi * .77, 4.12, .16], [.16, .5, .32]);
    }
    bulat(k, 'rambut', [0, 3.95, -.24], [.92, .86, .84]);

    // Topi kebalik: lidahnya di belakang, bolongannya di dahi
    const topi = sendi(k, 0, 4.42, -.06);
    topi.rotation.set(-.2, 0, .04);
    pasang(topi, new THREE.SphereGeometry(.97, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2), 'merah', [0, 0, 0], [.96, .76, .98]);
    pasang(topi, new THREE.TorusGeometry(.91, .06, 10, 44), 'merah', [0, .02, 0], [1, 1, 1.2], [Math.PI / 2, 0, 0]);
    bulat(topi, 'merah', [0, .75, 0], [.13, .07, .13]);
    const lidah = sendi(topi);
    lidah.rotation.y = .6;
    bulat(lidah, 'merah', [0, -.2, -1.12], [.78, .08, .72], [-.42, 0, 0]);
    bulat(topi, 'rambut', [0, .2, .62], [.42, .34, .43]);
    s.jambul = sendi(topi, 0, .36, .92);
    pasang(s.jambul, pipaMeruncing([[-.12, -.12, 0], [.12, .18, .05], [.16, .5, 0], [-.05, .68, 0], [-.28, .58, 0]], (t) => .19 * (1 - t) ** .7 + .015), 'rambut');

    // Muka
    s.mata = [-1, 1].map((sisi) => {
      const m = sendi(k, sisi * .3, 3.95, .63);
      bulat(m, 'putih', [0, 0, 0], [.31, .36, .24]);
      const pupil = sendi(m);
      bulat(pupil, 'rambut', [0, 0, .235], [.085, .11, .035]);
      bulat(pupil, 'putih', [.025, .045, .265], [.026, .03, .014]);
      return { m, pupil };
    });
    s.alis = [-1, 1].map((sisi) => pasang(k, kapsul(.075, .3), 'rambut', [sisi * .34, 4.36, .82], [1, 1, .8], [.2, 0, Math.PI / 2 - sisi * .18]));
    s.hidung = bulat(k, 'hidung', [0, 3.62, .98], [.22, .18, .2]);
    s.mulut = sendi(k, 0, 3.47);
    const m = sendi(s.mulut, 0, -3.47);
    const lebar = (t) => .46 + .2 * Math.sin(Math.min(1, t * 1.15) * Math.PI / 2);
    const lengkung = (t) => { const w = t < .3 ? lebar(t) * Math.sqrt(1 - (1 - t / .3) ** 2) : lebar(t); return [-w, w]; };
    pasang(m, tempel(muka.jari, 2.84, 3.47, lengkung, .012), 'mulut').castShadow = false;
    pasang(m, tempel(muka.jari, 2.88, 3.13, (t) => { const w = .4 * Math.sqrt(Math.max(0, 1 - (t * 1.6 - .6) ** 2)); return [-w, w]; }, .03), 'lidah').castShadow = false;
    const gigi = new THREE.BoxGeometry(.24, .22, .1, 1, 1, 1);
    s.gigi = [-1, 1].map((sisi) => pasang(k, gigi, 'putih', [sisi * .185, 3.38, .87], [1, 1, 1], [0, sisi * .15, 0]));
    return s;
  }

  function keti() {
    const akar = new THREE.Group();
    const s = { akar };
    s.badan = sendi(akar, 0, .55);
    const isi = sendi(s.badan, 0, -.55);
    const telur = bubut([[0, .46], [.62, .52], [1.06, .82], [1.27, 1.3], [1.2, 1.78], [1.02, 2.2], [.95, 2.55], [.8, 2.92], [.48, 3.2], [0, 3.3]]);
    pasang(isi, telur.geo, 'ayam');

    [[0, 3.55, 0, .25, .38], [-.31, 3.42, -.02, .24, .27], [.31, 3.42, -.02, .24, .27]].forEach(([x, y, z, a, b]) => bulat(isi, 'merah', [x, y, z], [a, b, .2]));
    [[0, 1.55, -1.25, .3], [-.2, 1.85, -1.15, .28], [.2, 1.9, -1.12, .26]].forEach(([x, y, z, r]) => bulat(isi, 'ayam', [x, y, z], [r, r * 1.2, r]));

    s.mata = [-1, 1].map((sisi) => {
      const m = sendi(isi, sisi * .36, 2.7, .74);
      bulat(m, 'putih', [0, 0, 0], [.34, .31, .24]);
      const pupil = bulat(m, 'rambut', [0, -.05, .215], [.11, .13, .045]);
      const kelopak = sendi(m);
      pasang(kelopak, new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), 'ayam', [0, .05, 0], [.36, .32, .265]);
      pasang(kelopak, kapsul(.034, .68), 'rambut', [sisi * .03, .05, .26], [1, 1, 1], [0, 0, Math.PI / 2]);
      return { pupil, kelopak };
    });
    s.paruh = sendi(isi, 0, 2.44, .88);
    bulat(s.paruh, 'paruh', [0, .05, .12], [.27, .14, .34], [.25, 0, 0]);
    s.rahang = bulat(s.paruh, 'paruh', [0, -.06, .08], [.21, .1, .27], [.1, 0, 0]);

    pasang(isi, new THREE.TorusGeometry(1.03, .09, 10, 48), 'biru', [0, 2.2, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
    pasang(isi, tempel(telur.jari, 1.28, 2.24, (t) => [-.96 * t, .96 * t], .05), 'biru');
    pasang(isi, tempel((y) => telur.jari(y), 1.5, 2.24, (t) => [-.9 * t, .9 * t], .05), 'biru', [0, 0, 0], [1, 1, -1]);

    s.sayap = [-1, 1].map((k) => {
      const p = sendi(isi, k * 1.05, 2.05);
      bulat(p, 'ayam', [k * .16, -.5, 0], [.3, .68, .55]);
      [[-.95, -.22], [-1.05, .02], [-.92, .25]].forEach(([y, z]) => bulat(p, 'ayam', [k * .2, y, z], [.2, .26, .2]));
      return p;
    });
    s.kaki = [-1, 1].map((k) => {
      const p = sendi(akar, k * .55, .65);
      pasang(p, new THREE.CylinderGeometry(.17, .15, .55, 16), 'paruh', [0, -.3, 0]);
      [-.24, 0, .24].forEach((x) => bulat(p, 'paruh', [x, -.53, .2 - Math.abs(x) * .4], [.15, .12, .28], [0, x * 1.6, 0]));
      return p;
    });
    return s;
  }

  // Tali jemuran di depan gang. Tiap kain digantung sendiri supaya bisa diayun.
  function jemuran() {
    const akar = new THREE.Group();
    const tali = pasang(akar, new THREE.BufferGeometry(), 'merah');
    const baju = new THREE.Shape();
    [[-.3, 0], [-.75, -.2], [-.62, -.58], [-.42, -.48], [-.42, -1.2], [.42, -1.2], [.42, -.48], [.62, -.58], [.75, -.2], [.3, 0], [0, -.14]].forEach(([x, y], i) => baju[i ? 'lineTo' : 'moveTo'](x, y));
    const handuk = new THREE.Shape();
    [[-.45, 0], [-.42, -1.25], [.42, -1.25], [.45, 0]].forEach(([x, y], i) => handuk[i ? 'lineTo' : 'moveTo'](x, y));
    const kain = [[-9.2, baju, 'hijau'], [-7.6, handuk, 'merah'], [-6.2, baju, 'putih'], [-4.6, baju, 'biru'], [-3, handuk, 'kuning'], [-1.9, baju, 'putih'], [1.55, baju, 'biru'], [2.65, handuk, 'hijau'], [3.7, baju, 'merah'], [5, handuk, 'putih']].map(([x, bentuk, warna]) => {
      const g = sendi(akar, x);
      pasang(g, new THREE.ExtrudeGeometry(bentuk, { depth: .05, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 2 }), warna, [0, .02, -.02]);
      for (const k of [-.27, .27]) pasang(g, new THREE.BoxGeometry(.09, .3, .14), 'kuning', [k, .06, 0]);
      return g;
    });
    // tarik: seberapa jauh tengah talinya turun
    function atur(tarik) {
      const y = (x) => -.32 * Math.cos(Math.min(1, Math.abs(x) / 6) * Math.PI / 2) - tarik * Math.max(0, 1 - Math.abs(x + .9) / 3.2) ** 1.6;
      const titik = [];
      for (let x = -14; x <= 14.01; x += .5) titik.push(new THREE.Vector3(x, y(x), 0));
      tali.geometry.dispose();
      tali.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(titik), 90, .045, 8);
      for (const g of kain) g.position.y = y(g.position.x);
      return y;
    }
    atur(0);
    return { akar, kain, atur };
  }

  return { jalu, keti, jemuran, bikinSandal, bahan, bolaKecil };
};
