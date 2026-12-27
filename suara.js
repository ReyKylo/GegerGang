// Efek suara dibuat langsung di browser, jadi gak ada berkas yang diunduh. Mati sampai orangnya nyalain.
{
let ctx = null;
const nada = (dari, ke, lama, keras = .2, jenis = 'sine', mulai = 0) => {
  const t = ctx.currentTime + mulai, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = jenis;
  o.frequency.setValueAtTime(dari, t);
  o.frequency.exponentialRampToValueAtTime(ke, t + lama);
  g.gain.setValueAtTime(keras, t);
  g.gain.exponentialRampToValueAtTime(.001, t + lama);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + lama);
};
const desis = (lama, keras, saring, mulai = 0) => {
  const t = ctx.currentTime + mulai, n = Math.ceil(ctx.sampleRate * lama), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = b;
  f.type = 'bandpass';
  f.frequency.value = saring;
  g.gain.value = keras;
  s.connect(f).connect(g).connect(ctx.destination);
  s.start(t);
};
const BUNYI = {
  mental: () => { nada(170, 720, .35, .25); nada(230, 940, .3, .1, 'triangle', .05); },
  jatuh: () => { nada(150, 45, .22, .5); desis(.18, .5, 380); },
  lari: () => { for (let i = 0; i < 12; i++) desis(.05, .5, i % 2 ? 1300 : 900, i * .15); },
  kepeleset: () => nada(1300, 260, .4, .13, 'triangle'),
  manyun: () => { nada(330, 290, .25, .16, 'triangle'); nada(270, 190, .5, .16, 'triangle', .28); },
  tarik: () => { nada(95, 260, .4, .2, 'sawtooth'); nada(260, 900, .2, .16, 'sine', .42); },
  keti: () => { nada(620, 420, .08, .16, 'square'); nada(560, 380, .08, .16, 'square', .14); nada(520, 980, .16, .16, 'square', .3); },
  matuk: () => { for (let i = 0; i < 3; i++) desis(.04, .9, 2200, .2 + i * .5); },
  sandal: () => { desis(.07, .6, 700); desis(.05, .4, 900, .16); },
  klakson: () => { nada(440, 435, .16, .12, 'square'); nada(554, 548, .16, .1, 'square'); nada(440, 435, .3, .12, 'square', .22); nada(554, 548, .3, .1, 'square', .22); },
  gas: () => { nada(55, 130, .7, .3, 'sawtooth'); nada(130, 60, 1.5, .25, 'sawtooth', .7); },
  ambil: () => nada(420, 880, .12, .2),
};
window.suara = {
  nyala: false,
  ganti() {
    ctx ??= new AudioContext();
    ctx.resume();
    this.nyala = !this.nyala;
    if (this.nyala) BUNYI.keti();
    return this.nyala;
  },
  main(nama) { if (this.nyala) BUNYI[nama]?.(); },
};
}
