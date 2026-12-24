'use strict';
// Il ragazzo: corpo con ossa, poncho e sciarpa simulati, lama, tavola, innesti che si porta addosso.

const BONES = { // nome: [genitore, x, y, z] in riposo; guarda verso +z, la sua sinistra e +x
  pel: [null, 0, .95, 0], che: ['pel', 0, 1.14, 0], nec: ['che', 0, 1.44, -.01], hea: ['nec', 0, 1.53, 0],
  La: ['che', .175, 1.385, 0], Lf: ['La', .205, 1.125, -.01], Lw: ['Lf', .215, .885, .02], Ra: ['che', -.175, 1.385, 0], Rf: ['Ra', -.205, 1.125, -.01], Rw: ['Rf', -.215, .885, .02],
  Lt: ['pel', .09, .92, 0], Ls: ['Lt', .10, .50, .015], Lo: ['Ls', .105, .09, -.02], Rt: ['pel', -.09, .92, 0], Rs: ['Rt', -.10, .50, .015], Ro: ['Rs', -.105, .09, -.02],
};
const BN = Object.keys(BONES), BI = Object.fromEntries(BN.map((n, i) => [n, i])), BP = n => BONES[n].slice(1);

function heroGeo() {
  const b = new Nat(), r = rng(12), TR = [.125, .108, .100], TR2 = [.088, .076, .072], LE = [.10, .055, .030], SK = [.40, .215, .13], SL = [.36, .29, .20];
  const w2 = (a, c, lo = .42, hi = .58) => u => { const k = sst(lo, hi, u); return [BI[a], 1 - k, BI[c], k]; }, one = a => () => [BI[a], 1, 0, 0];
  const wr = (k, q) => (u, a) => 1 + k * Math.sin(a * 3 + u * q) * Math.sin(u * Math.PI) + k * .7 * Math.sin(u * q * 2.1 + a * 2 + 1) * Math.sin(u * Math.PI), cl = (A, B) => (u, a) => mix3(A, B, .5 + .5 * Math.sin(u * 31 + a * 4));
  for (const s of ['L', 'R']) {
    const x = s === 'L' ? 1 : -1, H = BP(s + 't'), K = BP(s + 's'), A = BP(s + 'o'), S = BP(s + 'a'), E = BP(s + 'f'), W = BP(s + 'w');
    b.loft([add(H, [0, .03, 0]), mix3(H, K, .5), K, mix3(K, A, .55), mix3(K, A, .93)], [.088, .098, .074, .082, .058], [.095, .10, .078, .085, .058], { up: [0, 0, 1], n: 18, m: 12, shape: wr(.05, 26), col: cl(TR, TR2), w: w2(s + 't', s + 's') });
    b.ball(add(H, [0, .02, 0]), [.092, .10, .10], { m: 10, col: TR2, w: one(s + 't') });
    b.loft([mix3(K, A, .60), mix3(K, A, .82), A], [.064, .060, .054], [.068, .062, .058], { up: [0, 0, 1], n: 7, m: 10, col: (u) => Math.sin(u * 34) > .3 ? mul(LE, .55) : LE, gl: .15, w: one(s + 's') });
    b.loft([add(A, [0, -.045, -.055]), add(A, [0, -.028, .02]), add(A, [0, -.045, .10]), add(A, [0, -.062, .19])], [.036, .046, .048, .030], [.042, .056, .040, .022], { n: 9, m: 10, col: LE, gl: .15, w: one(s + 'o') });
    b.ball(S, [.068, .066, .066], { m: 10, col: SL, w: one(s + 'a') });
    b.loft([S, mix3(S, E, .5), E, mix3(E, W, .5), W], [.062, .056, .048, .045, .034], undefined, { up: [0, 0, 1], n: 16, m: 10, shape: wr(.05, 22), col: cl(SL, mul(SL, .7)), w: w2(s + 'a', s + 'f') });
    b.loft([mix3(E, W, .5), W], [.050, .042], undefined, { up: [0, 0, 1], n: 6, m: 10, col: u => Math.sin(u * 28) > .2 ? mul(LE, .55) : LE, gl: .15, w: one(s + 'f') });
    b.loft([add(W, [0, .01, 0]), add(W, [0, -.05, .01]), add(W, [0, -.095, .02])], [.022, .024, .018], [.026, .042, .034], { up: [1, 0, 0], n: 6, m: 10, col: SK, w: one(s + 'w') });
    for (let q = 0; q < 4; q++) { const o = add(W, [0, -.088, .02 + (q - 1.5) * .017]); b.loft([o, add(o, [-x * .012, -.03, .008]), add(o, [-x * .034, -.046, .012])], [.0095, .009, .006], undefined, { up: [0, 0, 1], m: 6, col: SK, w: one(s + 'w') }); }
  }
  b.loft([[0, .87, 0], [0, .95, 0], [0, 1.10, 0], [0, 1.28, 0], [0, 1.40, 0], [0, 1.47, -.01]], [.13, .155, .145, .175, .15, .06], [.10, .115, .105, .12, .10, .06], { up: [0, 0, 1], n: 14, m: 16, col: u => u < .28 ? TR2 : mul(SL, .8), w: u => { const k = sst(.18, .42, u); return [BI.pel, 1 - k, BI.che, k]; } });
  const hz = BP('hea'), H = [0, 1.612, .018], h1 = one('hea');
  b.loft([[0, 1.43, -.01], [0, 1.56, .004]], [.056, .050], undefined, { up: [0, 0, 1], n: 4, m: 10, col: SK, w: u => [BI.nec, 1 - u, BI.hea, u] });
  b.ball(H, [.076, .112, .096], { m: 18, col: SK, w: h1 }); b.ball(add(H, [0, -.045, .052]), [.055, .062, .050], { m: 12, col: SK, w: h1 }); b.ball(add(H, [0, -.014, .104]), [.013, .026, .016], { m: 8, col: mul(SK, .95), w: h1 });
  for (const x of [-1, 1]) b.ball(add(H, [x * .077, -.008, -.005]), [.010, .032, .022], { m: 8, col: SK, w: h1 });
  b.loft([add(H, [-.022, -.060, .098]), add(H, [0, -.057, .103]), add(H, [.022, -.060, .098])], [.003, .005, .003], undefined, { m: 6, col: [.25, .10, .07], w: h1 });
  const HA = [.030, .018, .013], HB = [.10, .055, .033]; b.ball(add(H, [0, .014, -.012]), [.081, .108, .096], { m: 16, col: HA, w: h1, nc: H });
  for (let i = 0; i < 760; i++) {
    const d = nrm([r() - .5, r() - .5, r() - .5].map(v => v * 2)); if (d[1] < -.30 + .62 * Math.max(0, d[2] + .05) || (d[2] > .58 && d[1] < .55)) continue;
    const o = add(H, [d[0] * .074, d[1] * .106, d[2] * .092]), L = .055 + r() * .07, t = nrm(add(d, [(r() - .5) * .5, .25, -.35])), c = mix3(HA, HB, r() * r());
    b.loft([o, mad(o, t, L * .45), add(mad(o, t, L * .75), [0, -.012, -.018]), add(mad(o, t, L * .8), [(r() - .5) * .02, -.04, -.04])], [.0058, .0066, .0045, .0006], [.003, .0035, .0024, .0006], { m: 4, col: c, gl: .05, w: h1, cap: false, nc: H });
  }
  for (const [y, q, k] of [[1.462, .100, 0], [1.498, .088, 1.4], [1.428, .112, 2.8]]) { // sciarpa avvolta
    const P = []; for (let i = 0; i <= 20; i++) { const a = i / 20 * TAU; P.push([Math.cos(a) * q, y + .014 * Math.sin(a * 2 + k), Math.sin(a) * q - .006]); }
    b.loft(P, .027, .034, { up: [0, 1, 0], m: 8, shape: (u, a) => 1 + .10 * Math.sin(a * 5 + u * 40), col: (u, a) => mix3([.40, .035, .025], [.56, .065, .04], .5 + .5 * Math.sin(u * 60 + a * 3)), cap: false, w: one('nec') });
  }
  return b.geometry(true);
}

function goggles() { const b = new Tech(), H = [0, .082, .018], P = []; for (let i = 0; i <= 20; i++) { const a = i / 20 * TAU; P.push([Math.cos(a) * .089, H[1] + .024, H[2] + Math.sin(a) * .107]); } for (let i = 0; i < 20; i++) b.beam(P[i], P[i + 1], .008, .026, INK); for (const s of [-1, 1]) { const c = add(H, [s * .036, .020, .088]), d = nrm([s * .28, 0, 1]); b.tube(c, mad(c, d, .028), .031, .034, 8, YEL); b.tube(mad(c, d, .024), mad(c, d, .032), .026, .026, 8, [.02, .1, .12], em(CYA, 2.4)); } return b.geometry(); }
function eyepiece() { const b = new Tech(), c = [.036, .102, .135], d = nrm([.28, 0, 1]); b.tube(c, mad(c, d, .03), .040, .036, 6, RED); b.tube(mad(c, d, .026), mad(c, d, .036), .026, .026, 6, [.1, .02, .02], em([1, .25, .05], 5)); b.beam([.075, .115, .10], [.10, .17, .02], .012, .012, INK); return b.geometry(); }
function bladeGeo(lv) { // la lama cresce: rottame, poi dente, poi tenaglia
  const b = new Tech(), o = [0, -.05, .02], D = nrm([0, -.72, .69]), E = nrm([0, .69, .72]), X = [1, 0, 0]; b.tube(mad(o, D, -.10), mad(o, D, .10), .017, .017, 6, INK); for (let i = 0; i < 3; i++) b.tube(mad(o, D, -.07 + i * .055), mad(o, D, -.055 + i * .055), .021, .021, 6, RED); b.slab(rect(.10, -.06, .13, .06), o, D, E, X, .035, YEL, NOEM, .1);
  if (lv === 0) b.slab([[.13, -.032], [.55, -.040], [.68, -.070], [.80, -.030], [.70, .036], [.13, .026]], o, D, E, X, .013, WHI, NOEM, .25);
  if (lv === 1) { b.slab([[.13, -.034], [.60, -.044], [.74, -.09], [.90, -.040], [.78, .044], [.13, .030]], o, D, E, X, .016, WHI, NOEM, .25); b.slab([[.16, -.022], [.60, -.026], [.68, .02], [.16, .016]], o, D, E, X, .022, PET); for (let i = 0; i < 4; i++) b.slab([[.22 + i * .12, .028], [.31 + i * .12, .032], [.25 + i * .12, .066]], o, D, E, X, .016, INK); b.beam(mad(mad(o, D, .16), E, -.040), mad(mad(o, D, .62), E, -.050), .010, .008, [.02, .1, .12], em(CYA, 6)); }
  if (lv === 2) for (const s of [-1, 1]) { b.slab([[.13, s * .012], [.62, s * .055], [.84, s * .03], [1.02, s * -.012], [.86, s * .095], [.60, s * .115], [.13, s * .055]], o, D, E, X, .020, s > 0 ? YEL : WHI, NOEM, .2); b.beam(mad(mad(o, D, .18), E, s * .02), mad(mad(o, D, .80), E, s * .038), .010, .010, [.1, .02, .05], em(s > 0 ? MAG : CYA, 7)); for (let i = 0; i < 4; i++) b.slab([[.30 + i * .12, s * .03], [.38 + i * .12, s * .036], [.35 + i * .12, s * -.002]], o, D, E, X, .018, INK); }
  return b.geometry();
}
function launcherGeo() { const b = new Tech(), a = [.05, -.02, 0], d = [0, -1, 0]; b.slab(rect(-.10, -.045, .16, .045), a, d, [0, 0, 1], [1, 0, 0], .04, YEL, NOEM, .12); b.tube([.085, .02, 0], [.085, -.18, 0], .020, .020, 6, PET); b.tube([.085, -.17, 0], [.085, -.20, 0], .014, .010, 6, [.1, .02, .05], em(MAG, 6)); return b.geometry(); }
function rattleBelt() { const b = new Tech(); for (let i = 0; i < 5; i++) { const y = -.02 - i * .042, r = .042 - i * .005; b.tube([-.19, y, -.02], [-.19, y - .030, -.02], r, r * .86, 6, i % 2 ? WHI : YEL); b.tube([-.19, y - .029, -.02], [-.19, y - .042, -.02], r * .6, r * .6, 6, [.02, .1, .12], em(CYA, 4)); } return b.geometry(); }
function springGeo() { const b = new Tech(); for (let i = 0; i < 3; i++) b.tube([0, .10 - i * .045, 0], [0, .075 - i * .045, 0], .080, .080, 8, i === 1 ? YEL : PET); b.beam([0, .11, -.085], [0, -.04, -.085], .02, .02, [.02, .1, .12], em(CYA, 5)); return b.geometry(); }
function wingGeo(s) { const b = new Tech(); for (let i = 0; i < 6; i++) { const u = i / 5, a = lerp(.35, -1.05, u), L = lerp(1.25, .62, u), d = [s * Math.cos(a), Math.sin(a), -.10], q = nrm([s * -Math.sin(a), Math.cos(a), 0]), o = [s * (.03 + u * .02), -u * .16, 0]; b.slab([[.05, -.035], [L * .75, -.055], [L, .0], [L * .78, .052], [.05, .035]], o, nrm(d), q, nrm(crs(nrm(d), q)), .010, [YEL, WHI, PET][i % 3], NOEM, .1); } b.beam([0, .03, 0], [s * 1.05, .42, -.10], .035, .035, INK); b.beam([s * .1, .09, .0], [s * 1.0, .43, -.095], .012, .05, [.02, .1, .12], em(CYA, 5)); return b.geometry(); }
function packGeo() { const b = new Tech(); b.slab(rect(-.10, -.15, .10, .15), [0, .10, -.175], [1, 0, 0], [0, 1, 0], [0, 0, 1], .07, YEL, NOEM, .1); b.slab(rect(-.06, -.05, .06, .09), [0, .10, -.215], [1, 0, 0], [0, 1, 0], [0, 0, 1], .012, PET); return b.geometry(); }

function boardGeo() { // un po' skateboard, un po' sci: avanti e +z
  const b = new Tech(), o = (x, y, z) => [-y, z, -x], X = [0, 0, -1], Y = [-1, 0, 0], Z = [0, 1, 0], c = o(0, 0, .118), dk = [[-.80, -.06], [-.74, -.125], [-.55, -.165], [.50, -.175], [.66, -.15], [.78, -.10], [.78, .10], [.66, .15], [.50, .175], [-.55, .165], [-.74, .125], [-.80, .06]];
  b.slab(dk, c, X, Y, Z, .034, YEL, NOEM, .03); b.slab(dk.map(([x, y]) => [x * .93, y * .62]), mad(c, Z, .018), X, Y, Z, .008, PET); for (const [x, k] of [[-.12, RED], [-.02, WHI]]) b.slab([[x - .03, -.10], [x + .03, -.10], [x + .10, .10], [x + .04, .10]], mad(c, Z, .025), X, Y, Z, .006, k);
  for (const x of [-.60, .56]) b.slab(rect(x - .05, -.075, x + .05, .075), mad(c, Z, .026), X, Y, Z, .01, [.02, .1, .12], em(CYA, 3));
  for (const q of [-1, 1]) {
    const P = catmull([[-.99, q * .125, .20], [-.93, q * .125, .095], [-.82, q * .125, .030], [-.55, q * .125, .012], [.30, q * .125, .012], [.78, q * .125, .016], [.96, q * .125, .055]].map(p => o(...p)), 16);
    for (let i = 0; i < 15; i++) { const w = interp([.028, .055, .055, .055, .035], i / 14); b.beam(P[i], P[i + 1], w * 2, .020, i % 5 ? WHI : RED); b.beam(mad(P[i], Y, q * (w + .004)), mad(P[i + 1], Y, q * (w + .004)), .008, .022, [.1, .02, .05], em(MAG, 5)); }
    for (const x of [-.42, .42]) { b.tube(o(x - .05, q * .125, .025), o(x, q * .09, .10), .022, .026, 6, INK); b.tube(o(x + .05, q * .125, .025), o(x, q * .09, .10), .022, .026, 6, INK); }
    b.tube(o(.56, q * .085, .075), o(.80, q * .085, .075), .050, .058, 8, PET); b.tube(o(.785, q * .085, .075), o(.825, q * .085, .075), .062, .062, 8, YEL); b.tube(o(.81, q * .085, .075), o(.835, q * .085, .075), .046, .046, 8, [.02, .1, .12], em(CYA, 7)); b.tube(o(-.95, q * .125, .12), o(-.76, q * .07, .125), .020, .024, 6, INK);
  }
  b.tube(o(-.95, -.125, .12), o(-.95, .125, .12), .016, .016, 6, INK); return b.geometry();
}

// ---------------------------------------------------------------- stoffa: punti legati da fili
class Poncho {
  constructor() {
    this.na = 20; this.nr = 7; const n = this.na * this.nr; this.x = new Float32Array(n * 3); this.o = new Float32Array(n * 3); this.fresh = true; this.fa = 44; this.fr = 14; const m = this.fa * this.fr, g = this.geo = new THREE.BufferGeometry(), C = new Uint8Array(m * 4), ix = [];
    this.fp = new Float32Array(m * 3); const uv = new Float32Array(m * 2);
    for (let i = 0; i < this.fr; i++) for (let j = 0; j < this.fa; j++) { const k = i * this.fa + j, u = i / (this.fr - 1); let c = mix3([.44, .355, .25], [.60, .50, .37], .5 + .5 * Math.sin(j * 1.7 + i)); if (u > .74 && u < .84) c = [.40, .07, .04]; if (u > .88 && u < .93) c = [.10, .12, .16]; C.set([Math.sqrt(c[0]) * 255, Math.sqrt(c[1]) * 255, Math.sqrt(c[2]) * 255, 0], k * 4); uv.set([u, j / this.fa], k * 2); if (i < this.fr - 1) { const a = k, b = i * this.fa + (j + 1) % this.fa; ix.push(a, b, b + this.fa, a, b + this.fa, a + this.fa); } }
    g.setAttribute('position', new THREE.BufferAttribute(this.fp, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(m * 3), 3)); g.setAttribute('aC', new THREE.BufferAttribute(C, 4, true)); g.setAttribute('aU', new THREE.BufferAttribute(uv, 2)); g.setIndex(ix);
    this.L = .64; this.rad = i => .088 + this.L * i / (this.nr - 1);
  }
  step(dt, ring, caps, wind) { // ring(j) => punto fissato al collo
    const { na, nr, x, o } = this, id = (i, j) => (i * na + (j + na) % na) * 3; const R = []; for (let j = 0; j < na; j++) R.push(ring(j / na * TAU));
    if (this.fresh) { const c = mul(R.reduce(add, [0, 0, 0]), 1 / na); for (let i = 0; i < nr; i++) for (let j = 0; j < na; j++) { const d = sub(R[j], c), k = this.rad(i) / this.rad(0), q = add(c, [d[0] * k, d[1] * k - i * .02, d[2] * k]); for (let s = 0; s < 3; s++) x[id(i, j) + s] = o[id(i, j) + s] = q[s]; } this.fresh = false; }
    const sub_ = 2, h = dt / sub_, dr = this.L / (nr - 1);
    for (let q = 0; q < sub_; q++) {
      for (let i = 1; i < nr; i++) for (let j = 0; j < na; j++) { const k = id(i, j), kd = 1.7; for (let s = 0; s < 3; s++) { const v = clamp((x[k + s] - o[k + s]) / h, -26, 26), a = (s === 1 ? -9.8 : 0) + (wind[s] - v) * kd * (s === 1 ? .7 : 1); o[k + s] = x[k + s]; x[k + s] += (v * .996 + a * h) * h; } }
      for (let j = 0; j < na; j++) for (let s = 0; s < 3; s++) x[id(0, j) + s] = R[j][s];
      for (let it = 0; it < 4; it++) {
        for (let i = 0; i < nr; i++) for (let j = 0; j < na; j++) { const a = id(i, j); if (i < nr - 1) this.link(a, id(i + 1, j), dr, i === 0 ? 0 : .5); if (i > 0) this.link(a, id(i, j + 1), TAU * this.rad(i) / na, .5, true); if (i > 0 && i < nr - 1) this.link(a, id(i + 1, j + 1), Math.hypot(dr, TAU * this.rad(i + .5) / na), .5, true); }
        const top = R[0][1] + .035; for (let i = 1; i < nr; i++) for (let j = 0; j < na; j++) { const k = id(i, j) + 1, m = top - i * .022; if (x[k] > m) { x[k] = m; o[k] = m + .002; } }
        for (let k = na * 3; k < x.length; k += 3) for (const c of caps) { const ax = c[0][0], ay = c[0][1], az = c[0][2], bx = c[1][0] - ax, by = c[1][1] - ay, bz = c[1][2] - az, px = x[k] - ax, py = x[k + 1] - ay, pz = x[k + 2] - az, t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz), 0, 1), dx = px - bx * t, dy = py - by * t, dz = pz - bz * t, d = Math.hypot(dx, dy, dz) || 1e-6; if (d < c[2]) { const f = c[2] / d; x[k] = ax + bx * t + dx * f; x[k + 1] = ay + by * t + dy * f; x[k + 2] = az + bz * t + dz * f; } }
      }
    }
    // superficie liscia
    const { fa, fr, fp } = this, W = f => { const g = 1 - f; return [g * g * g / 6, (3 * f * f * f - 6 * f * f + 4) / 6, (-3 * f * f * f + 3 * f * f + 3 * f + 1) / 6, f * f * f / 6]; };
    for (let i = 0; i < fr; i++) { const u = i / (fr - 1) * (nr - 1), i0 = Math.min(u | 0, nr - 2), wu = W(u - i0); for (let j = 0; j < fa; j++) { const v = j / fa * na, j0 = v | 0, wv = W(v - j0); let a = 0, b = 0, c = 0; for (let p = 0; p < 4; p++) { let ii = i0 + p - 1, e = 0; const ci = clamp(ii, 0, nr - 1), oi = ii < 0 ? 1 : ii > nr - 1 ? nr - 2 : -1; for (let q = 0; q < 4; q++) { const w = wu[p] * wv[q], k = id(ci, j0 + q - 1); if (oi < 0) { a += w * x[k]; b += w * x[k + 1]; c += w * x[k + 2]; } else { const m = id(oi, j0 + q - 1); a += w * (2 * x[k] - x[m]); b += w * (2 * x[k + 1] - x[m + 1]); c += w * (2 * x[k + 2] - x[m + 2]); } } } const f = (i * fa + j) * 3; fp[f] = a; fp[f + 1] = b; fp[f + 2] = c; } }
    this.geo.attributes.position.needsUpdate = true; this.geo.computeVertexNormals();
  }
  link(a, b, L, w, soft) { const x = this.x, dx = x[b] - x[a], dy = x[b + 1] - x[a + 1], dz = x[b + 2] - x[a + 2], d = Math.hypot(dx, dy, dz) || 1e-6; if (soft && d < L) return; const f = (d - L) / d; x[a] += dx * f * w; x[a + 1] += dy * f * w; x[a + 2] += dz * f * w; x[b] -= dx * f * (1 - w); x[b + 1] -= dy * f * (1 - w); x[b + 2] -= dz * f * (1 - w); }
}
class Scarf {
  constructor() { const N = this.N = 16; this.L = 1.75; this.x = []; this.o = []; this.fresh = true; this.m = 31; const g = this.geo = new THREE.BufferGeometry(), n = this.m * 3, C = new Uint8Array(n * 4), ix = [], uv = new Float32Array(n * 2); this.fp = new Float32Array(n * 3); for (let i = 0; i < this.m; i++) for (let j = 0; j < 3; j++) { const u = i / (this.m - 1), c = u > .93 ? [.62, .50, .30] : u > .86 && u < .90 ? [.10, .12, .16] : mix3([.40, .032, .022], [.60, .070, .042], .5 + .5 * Math.sin(i * 1.3 + j)); C.set([...c.map(v => Math.sqrt(v) * 255), 0], (i * 3 + j) * 4); uv.set([u, j / 2], (i * 3 + j) * 2); if (i < this.m - 1 && j < 2) { const a = i * 3 + j; ix.push(a, a + 1, a + 4, a, a + 4, a + 3); } } g.setAttribute('position', new THREE.BufferAttribute(this.fp, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aC', new THREE.BufferAttribute(C, 4, true)); g.setAttribute('aU', new THREE.BufferAttribute(uv, 2)); g.setIndex(ix); }
  step(dt, p, back, caps, wind, t) {
    const { N, x, o } = this, s = this.L / (N - 1); if (this.fresh) { for (let i = 0; i < N; i++) { x[i] = mad(p, back, i * s); o[i] = x[i].slice(); } this.fresh = false; }
    for (let q = 0; q < 2; q++) { const h = dt / 2; for (let i = 1; i < N; i++) { const u = i / N, w = [wind[0] + Math.sin(t * 5.1 - i * .7) * .7, wind[1] + Math.sin(t * 6.3 - i * .85) * 1.3 * u, wind[2] + Math.cos(t * 4.7 - i * .6) * .7]; for (let k = 0; k < 3; k++) { const v = clamp((x[i][k] - o[i][k]) / h, -30, 30), a = (k === 1 ? -4.6 : 0) + (w[k] - v) * 3.4; o[i][k] = x[i][k]; x[i][k] += (v + a * h) * h; } } x[0] = p.slice(); x[1] = mad(p, back, s);
      for (let it = 0; it < 5; it++) { for (let i = 1; i < N - 1; i++) { const d = sub(x[i + 1], x[i]), l = len(d) || 1e-6, f = (l - s) / l; if (i > 1) { x[i] = mad(x[i], d, f * .5); x[i + 1] = mad(x[i + 1], d, -f * .5); } else x[i + 1] = mad(x[i + 1], d, -f); } for (let i = 2; i < N; i++) { for (const c of caps) { const ab = sub(c[1], c[0]), t_ = clamp(dot(sub(x[i], c[0]), ab) / dot(ab, ab), 0, 1), e = mad(c[0], ab, t_), d = sub(x[i], e), l = len(d) || 1e-6; if (l < c[2] + .02) x[i] = mad(e, d, (c[2] + .02) / l); } const g = groundAt(x[i][0], x[i][2]) + .03; if (x[i][1] < g) x[i][1] = g; } } }
    const Q = catmull(x, this.m), f = this.fp; let S = null; for (let i = 0; i < this.m; i++) { const T = nrm(sub(Q[Math.min(i + 1, this.m - 1)], Q[Math.max(i - 1, 0)])), tw = Math.sin(t * 2.2 - i * .16) * .75; let n = nrm(crs(T, [Math.sin(tw), .25, Math.cos(tw)])); n = nrm(add(mul(crs(T, n), .55), [0, 1, 0])); n = nrm(sub(n, mul(T, dot(n, T)))); if (S && dot(S, n) < 0) n = mul(n, -1); S = n; const w = .085 * sst(0, .12, i / this.m + .03), B = crs(T, n); for (let j = 0; j < 3; j++) { const v = mad(mad(Q[i], n, (j - 1) * w), B, j === 1 ? .012 : 0); f.set(v, (i * 3 + j) * 3); } } this.geo.attributes.position.needsUpdate = true; this.geo.computeVertexNormals();
  }
}

// ---------------------------------------------------------------- il personaggio
const hero = { pos: new THREE.Vector3(), vel: new THREE.Vector3(), yaw: Math.PI, bones: {}, ph: 0, hp: 100, max: 100, atk: null, dodge: 0, board: false, boardK: 0, air: 0, ground: true, glide: false, study: 0, hurt: 0, inv: 0, dead: 0, lean: 0, wingK: 0, T: {}, slope: new THREE.Quaternion() };
const _e = new THREE.Euler(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), DOWN = new THREE.Vector3(0, -1, 0), UP = new THREE.Vector3(0, 1, 0);
function buildHero() {
  const o = hero.obj = new THREE.Object3D(), t = hero.tilt = new THREE.Object3D(), r = hero.root = new THREE.Object3D(); o.add(t); t.add(r); world.scene.add(o);
  for (const n of BN) { const [p, ...q] = BONES[n], b = new THREE.Bone(); b.name = n; const pp = p ? BP(p) : [0, 0, 0]; b.position.set(q[0] - pp[0], q[1] - pp[1], q[2] - pp[2]); (p ? hero.bones[p] : r).add(b); hero.bones[n] = b; }
  o.updateMatrixWorld(true); const sk = new THREE.SkinnedMesh(heroGeo(), natMat({ skin: true, bump: 420 })); sk.bind(new THREE.Skeleton(BN.map(n => hero.bones[n])), new THREE.Matrix4()); sk.frustumCulled = false; sk.userData.cast = true; world.scene.add(sk); hero.skin = sk;
  const T = (g, p, vis = true) => { const m = new THREE.Mesh(g, toonMat({ line: .0045 })); m.visible = vis; m.frustumCulled = false; p.add(m); return m; }; o.userData.cast = true;
  T(goggles(), hero.bones.hea); hero.blades = [0, 1, 2].map(i => T(bladeGeo(i), hero.bones.Rw, i === 0)); hero.boardM = T(boardGeo(), t, false);
  hero.mods = { occhio: [T(eyepiece(), hero.bones.hea, false)], dardo: [T(launcherGeo(), hero.bones.Lf, false)], onda: [T(rattleBelt(), hero.bones.pel, false)], molla: [T(springGeo(), hero.bones.Ls, false), T(springGeo(), hero.bones.Rs, false)], ali: [T(packGeo(), hero.bones.che, false)] }; hero.mods.molla.forEach(m => m.position.set(0, -.27, -.01));
  hero.wings = [1, -1].map(s => { const w = T(wingGeo(s), hero.bones.che, false); w.position.set(s * .07, .16, -.20); return w; });
  hero.poncho = new Poncho(); hero.scarf = new Scarf(); const cm = natMat({ bump: 300 }); for (const c of [hero.poncho, hero.scarf]) { const m = new THREE.Mesh(c.geo, cm); m.frustumCulled = false; m.userData.cast = true; world.scene.add(m); c.mesh = m; }
  // scia della lama
  const n = 14, g = new THREE.BufferGeometry(), ix = []; hero.sw = { n, P: [], pos: new Float32Array(n * 6), a: new Float32Array(n * 4) }; for (let i = 0; i < n - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2); for (let i = 0; i < n; i++) { hero.sw.a[i * 4 + 1] = 0; hero.sw.a[i * 4 + 3] = 1; }
  g.setAttribute('position', new THREE.BufferAttribute(hero.sw.pos, 3)); g.setAttribute('aA', new THREE.BufferAttribute(hero.sw.a, 2)); g.setIndex(ix); hero.sw.g = g; hero.sw.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uK: { value: 0 } }, vertexShader: 'attribute vec2 aA;varying vec2 vA;void main(){vA=aA;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: 'precision highp float;varying vec2 vA;uniform float uK;void main(){float a=vA.x,y=vA.y;float k=step(1.-a*1.02,y+.0);vec3 c=y>.93?vec3(.03,.035,.05):y>.62?vec3(1.):mix(vec3(.10,.85,1.),vec3(1.,.15,.5),uK);gl_FragColor=vec4(c,k*smoothstep(0.,.25,a)*(y>.62?.95:.55));}' })); hero.sw.m.frustumCulled = false; hero.sw.m.renderOrder = 65; world.scene.add(hero.sw.m);
  for (const b of BN) hero.T[b] = new THREE.Quaternion();
}
const setE = (n, x = 0, y = 0, z = 0) => hero.T[n].setFromEuler(_e.set(x, y, z));
const setD = (n, d) => hero.T[n].setFromUnitVectors(DOWN, _v.set(...nrm(d)));
const aimAz = (az, el) => [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)];

function poseHero(dt, t) {
  const h = hero, sp = Math.hypot(h.vel.x, h.vel.z), run = sst(3.2, 6.2, sp), mv = sst(.15, 1.6, sp); let k = 15, drop = 0;
  h.boardK = damp(h.boardK, h.board && !(ride.wipe > .25) ? 1 : 0, 12, dt); const breath = Math.sin(t * 1.7) * .02;
  setE('nec'); setE('hea', clamp(h.look || 0, -.4, .4)); setE('Lw'); setE('Rw');
  if (h.dead) { setE('pel', -.2); setE('che', .3); for (const s of ['L', 'R']) { const x = s === 'L' ? 1 : -1; setE(s + 'a', -.4, 0, x * .9); setE(s + 'f', -.6); setE(s + 't', -.5, 0, x * .2); setE(s + 's', 1.0); setE(s + 'o', .4); } k = 5; }
  else if (h.board) {
    const r = ride, tk = !!r.tk, c = tk ? 1 : h.ground ? 0 : .35, l = clamp(h.lean, -1.7, 1.7), cr = clamp(sp / 34, 0, 1), jc = r.jc, dr = r.drift; drop = .20 + .09 * cr + c * .16 + h.land * .18 + jc * .20 + (dr ? .12 : 0);
    setE('pel', .18 + cr * .14 + c * .25 + jc * .22, 0, 0); setE('che', .30 + cr * .20 + c * .25 + jc * .18, .30, -.10); setE('nec', -.18, .45, 0); setE('hea', -.16 - jc * .15, .62, 0);
    const kn = .72 + cr * .25 + c * .55 + h.land * .5 + jc * .55 + (dr ? .3 : 0); for (const s of ['L', 'R']) { const x = s === 'L' ? 1 : -1; setE(s + 't', -kn - .18, 0, x * .40); setE(s + 's', kn * 1.75); setE(s + 'o', -kn * .75 + .02, 0, -x * .40); }
    setD('La', [.85, -.10 + l * .2 + c * .4 - jc * .5, .42]); setE('Lf', -.35); setD('Ra', [-.80, .10 + l * .2 + c * .4 + jc * .4, .05 - jc * .4]); setE('Rf', -.55);
    if (dr) { if (l > 0) { setD('La', [.45, -.80, .42]); setE('Lf', -.05); setD('Ra', [-.75, .55, -.25]); } else { setD('La', [.60, -.62, -.62]); setE('Lf', -.05); setD('Ra', [-.55, .40, .70]); } setE('Rf', -.3); k = 11; }
    if (tk) { setD('La', [.55, -.70, .35]); setE('Lf', -.4); setD('Ra', [-.70, .75, -.15]); setE('Rf', -.2); }
    if (r.wipe > 0) { drop = .30; for (const s of ['L', 'R']) { const x = s === 'L' ? 1 : -1; setE(s + 'a', -1.1, 0, x * .5); setE(s + 'f', -1.2); setE(s + 't', -1.4, 0, x * .2); setE(s + 's', 1.7); } setE('che', .6); setE('hea', .4); }
  } else if (!h.ground) {
    const up = clamp(h.vel.y / 6, -1, 1); setE('pel', h.glide ? .95 : .10); setE('che', h.glide ? .10 : .12); setE('hea', h.glide ? -.8 : -.1);
    if (h.glide) { setE('Lt', .05, 0, .06); setE('Ls', .25); setE('Lo', .7); setE('Rt', .16, 0, -.06); setE('Rs', .45); setE('Ro', .7); setD('La', [.95, .02, .10]); setD('Ra', [-.95, .02, .10]); setE('Lf', -.1); setE('Rf', -.1); }
    else { setE('Lt', -.75 - up * .2, 0, .05); setE('Ls', 1.15); setE('Lo', .35); setE('Rt', .10 + up * .2, 0, -.05); setE('Rs', .75); setE('Ro', .45); setD('La', [.8, -.35 - up * .5, .25]); setD('Ra', [-.8, -.35 - up * .5, .25]); setE('Lf', -.6); setE('Rf', -.6); }
  } else {
    const st = lerp(1.45, 2.75, run), o = h.ph; h.ph += TAU * sp / st * dt; const A = lerp(.42, .82, run) * mv, K = lerp(.85, 1.75, run) * mv, idle = 1 - mv;
    for (const [s, x, f] of [['L', 1, h.ph], ['R', -1, h.ph + Math.PI]]) {
      const hx = -A * Math.sin(f) - .10 * run - .05 * idle * (x > 0 ? 1 : -1), kx = .08 + .10 * run * mv + K * Math.pow(Math.max(0, Math.cos(f + .30)), 1.3) + .06 * idle; setE(s + 't', hx, idle * x * .1, x * (.03 + idle * .05)); setE(s + 's', kx); setE(s + 'o', -hx - kx + (Math.sin(f) > .3 ? -.15 : 0) * mv + .55 * mv * Math.max(0, -Math.sin(f)) * Math.max(0, .4 + Math.cos(f)));
      const y = .43 * Math.cos(hx) + .41 * Math.cos(hx + kx); h['y' + s] = y; const f0 = s === 'L' ? o : o + Math.PI; if (mv > .3 && Math.floor((f0 - 1.75) / TAU) !== Math.floor((f - 1.75) / TAU)) h.onStep && h.onStep(x, run);
    }
    drop = .84 - Math.max(h.yL, h.yR); const B = lerp(.38, .75, run) * mv; setE('La', B * Math.sin(h.ph) + .05, 0, .14 + .05 * run); setE('Lf', -.22 - .95 * run * mv); setE('Ra', -B * Math.sin(h.ph) + .05, 0, -.14 - .05 * run); setE('Rf', -.22 - .95 * run * mv);
    setE('pel', .06 * mv + .20 * run, -.12 * Math.sin(h.ph) * mv, 0); setE('che', .04 + .10 * run + breath, .20 * Math.sin(h.ph) * mv, 0); if (h.fight > 0 && mv < .5) { drop += .07; setE('Lt', -.42, .2, .10); setE('Ls', .50); setE('Lo', -.08); setE('Rt', .18, -.3, -.12); setE('Rs', .38); setE('Ro', -.5); setE('che', .16, -.25, 0); setD('Ra', [-.45, -.75, .30]); setE('Rf', -1.05); setD('La', [.35, -.85, .30]); setE('Lf', -.75); }
  }
  if (h.study > 0 && !h.dead) { drop = .36; setE('pel', .25); setE('che', .42); setE('hea', .15); setE('Lt', -1.55, 0, .12); setE('Ls', 1.75); setE('Lo', -.2); setE('Rt', -.05, 0, -.1); setE('Rs', 1.75); setE('Ro', .7); setD('La', [.12, -.45, .85]); setE('Lf', -.3); setD('Ra', [-.10, -.55 + Math.sin(t * 7) * .05, .80]); setE('Rf', -.35); k = 9; }
  if (h.dodge > 0) { const u = 1 - h.dodge / .38; setE('pel', .75 * Math.sin(u * Math.PI)); setE('che', .5); drop = .22 * Math.sin(u * Math.PI); setE('La', .9, 0, .5); setE('Ra', .9, 0, -.5); k = 28; }
  if (h.atk) {
    const a = h.atk, u = clamp(a.t / a.dur, 0, 1); let d, tw = 0;
    if (a.type === 0) { const s = sst(.22, .62, u); d = aimAz(lerp(-2.0, 1.15, s), lerp(.30, -.30, s)); tw = lerp(-.6, .55, s); }
    else if (a.type === 1) { const s = sst(.20, .60, u); d = aimAz(lerp(1.35, -1.95, s), lerp(-.35, .25, s)); tw = lerp(.6, -.55, s); }
    else if (a.type === 2) { const s = sst(.30, .62, u); d = aimAz(lerp(-.5, .1, s), lerp(1.75, -.75, s)); tw = lerp(-.3, .15, s); setE('pel', lerp(-.1, .45, s)); }
    else if (a.type === 3) { const s = sst(.46, .68, u); d = aimAz(lerp(-.4, .05, s), lerp(2.2, -.95, s)); setE('pel', lerp(-.25, .7, s)); drop += .25 * s; }
    else { setD('La', [.12, .05, 1]); setE('Lf', 0); tw = .5; d = null; }
    if (d) { setD('Ra', d); setE('Rf', -.12); setE('Rw', -.35 * (a.type > 1 ? 1 : .4)); if (a.type > 1) { setD('La', add(mul(d, .9), [.35, 0, .1])); setE('Lf', -.4); } } if (!h.board) setE('che', .15, tw, 0); k = 42;
  }
  if (h.hurt > 0) { setE('che', -.35, .3, 0); setE('hea', -.3); }
  const f = 1 - Math.exp(-k * dt); for (const n of BN) h.bones[n].quaternion.slerp(h.T[n], f); h.drop = damp(h.drop || 0, drop, 18, dt); h.land = damp(h.land || 0, 0, 7, dt);
  // corpo, tavola, inclinazione sul pendio
  const b = h.boardK; h.obj.position.copy(h.pos); h.obj.rotation.set(0, h.yaw, 0); h.root.rotation.set(h.dead ? -1.35 * sst(0, .7, h.dead) : 0, -Math.PI / 2 * b, 0); h.bones.pel.position.y = .95 - h.drop + .075 * b; if (h.dead) h.root.position.y = .1; else h.root.position.y = 0;
  const nl = _v.set(...(h.ground ? (h.surf ? h.surf.n : groundN(h.pos.x, h.pos.z, h.board ? .9 : .5)) : [0, 1, 0])); if (!h.board) nl.lerp(UP, .82).normalize(); nl.applyAxisAngle(UP, -h.yaw); _q.setFromUnitVectors(UP, nl); if (h.board) { if (ride.wall) { const n = ride.wall.n, l = Math.hypot(n[0], n[2]) || 1; _v.set(n[0] / l * .90, .44, n[2] / l * .90).normalize().applyAxisAngle(UP, -h.yaw); _q.setFromUnitVectors(UP, _v); } _q2.setFromAxisAngle(_v2.set(0, 0, 1), h.lean * .42); _q.multiply(_q2); if (!h.ground && !ride.wall) { _q2.setFromAxisAngle(_v2.set(1, 0, 0), clamp(-h.vel.y * .03, -.35, .3)); _q.multiply(_q2); } } h.slope.slerp(_q, 1 - Math.exp(-11 * dt)); h.tilt.quaternion.copy(h.slope); h.tilt.position.set(0, 0, 0); if (h.board) { rideRot(_q2); _v2.copy(RPIV).applyQuaternion(_q2); h.tilt.position.copy(RPIV).sub(_v2).applyQuaternion(h.slope); h.tilt.quaternion.multiply(_q2); } h.boardM.visible = b > .04; h.boardM.scale.setScalar(Math.max(b, .05));
  h.wingK = damp(h.wingK, h.glide ? 1 : 0, 12, dt); h.wings.forEach((w, i) => { w.visible = h.wingK > .03; w.scale.setScalar(Math.max(h.wingK, .02)); w.rotation.set(-1.2, 0, (i ? -1 : 1) * (.05 + .04 * Math.sin(t * 9))); });
}
const bw = (n, x = 0, y = 0, z = 0) => { _v.set(x, y, z).applyMatrix4(hero.bones[n].matrixWorld); return [_v.x, _v.y, _v.z]; };
function clothHero(dt, t) {
  const g = 1 + .5 * Math.sin(t * .7) + .3 * Math.sin(t * 1.9), w = [2.4 * g, .25 + .5 * Math.sin(t * 2.3), .7 * g], P = bw('pel', 0, -.05), N = bw('nec', 0, -.02), caps = [[P, N, .172], [bw('La'), bw('Lf'), .078], [bw('Lf'), bw('Lw'), .066], [bw('Ra'), bw('Rf'), .078], [bw('Rf'), bw('Rw'), .066], [bw('Lt'), bw('Ls'), .112], [bw('Rt'), bw('Rs'), .112]];
  hero.poncho.step(dt, a => bw('che', Math.cos(a) * .098, .322 + .012 * Math.sin(a), Math.sin(a) * .088 - .008), caps, w); const bk = bw('che', .12, .28, -1.2), q = bw('nec', .07, .02, -.085); hero.scarf.step(dt, q, nrm(sub(bk, q)), caps, [w[0] * 1.35, w[1] + .3, w[2] * 1.35], t);
  const s = hero.sw, on = hero.atk && hero.atk.type < 4 && hero.atk.t / hero.atk.dur > .16 && hero.atk.t / hero.atk.dur < .85, lv = hero.lv || 0, L = [.80, .92, 1.04][lv] + (hero.atk && hero.atk.type === 3 ? .35 : 0); if (on) { const D = [0, -.72, .69], a = bw('Rw', 0, -.05 + D[1] * .22, .02 + D[2] * .22), b = bw('Rw', 0, -.05 + D[1] * L, .02 + D[2] * L); s.P.push([a, b, .16]); } for (const p of s.P) p[2] -= dt; s.P = s.P.filter(p => p[2] > 0).slice(-s.n);
  s.m.visible = s.P.length > 1; if (s.m.visible) { for (let i = 0; i < s.n; i++) { const p = s.P[Math.max(0, s.P.length - s.n + i)] || s.P[0], q = Math.max(0, i - (s.n - s.P.length)) / (s.P.length - 1); s.pos.set(p[0], i * 6); s.pos.set(p[1], i * 6 + 3); s.a.set([q, 0, q, 1], i * 4); } s.g.attributes.position.needsUpdate = s.g.attributes.aA.needsUpdate = true; s.m.material.uniforms.uK.value = hero.atk && hero.atk.type === 3 ? 1 : 0; }
}
