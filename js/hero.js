'use strict';
// Il ragazzo: corpo con ossa, cappotto con le falde simulate, manica meccanica, lama, tavola, innesti che si porta addosso.

const BONES = { // nome: [genitore, x, y, z] in riposo; guarda verso +z, la sua sinistra e +x
  pel: [null, 0, .95, 0], che: ['pel', 0, 1.14, 0], nec: ['che', 0, 1.44, -.01], hea: ['nec', 0, 1.53, 0],
  La: ['che', .182, 1.385, 0], Lf: ['La', .214, 1.125, -.01], Lw: ['Lf', .226, .885, .02], Ra: ['che', -.182, 1.385, 0], Rf: ['Ra', -.214, 1.125, -.01], Rw: ['Rf', -.226, .885, .02],
  Lt: ['pel', .09, .92, 0], Ls: ['Lt', .10, .50, .015], Lo: ['Ls', .105, .09, -.02], Rt: ['pel', -.09, .92, 0], Rs: ['Rt', -.10, .50, .015], Ro: ['Rs', -.105, .09, -.02],
};
const BN = Object.keys(BONES), BI = Object.fromEntries(BN.map((n, i) => [n, i])), BP = n => BONES[n].slice(1);
// tinte del ragazzo: cappotto indaco contro l'arancio della sabbia, bordi ocra, lino grezzo
const IND = [.034, .046, .092], IND2 = [.013, .019, .044], OCH = [.36, .175, .060], SUI = [.038, .041, .052], SUI2 = [.022, .024, .031], CUO = [.105, .050, .026], LIN = [.50, .43, .33], PELLE = [.40, .215, .13];

function heroGeo() {
  const b = new Nat(), r = rng(12), PA = [.066, .060, .064], PA2 = [.036, .034, .040];
  const w2 = (a, c, lo = .42, hi = .58) => u => { const k = sst(lo, hi, u); return [BI[a], 1 - k, BI[c], k]; }, one = a => () => [BI[a], 1, 0, 0];
  const wr = (k, q) => (u, a) => 1 + k * Math.sin(a * 3 + u * q) * Math.sin(u * Math.PI) + k * .7 * Math.sin(u * q * 2.1 + a * 2 + 1) * Math.sin(u * Math.PI), cl = (A, B) => (u, a) => mix3(A, B, .5 + .5 * Math.sin(u * 31 + a * 4));
  const ring = (c, rx, rz, t, h, col, w, o = {}) => { const P = [], n = o.n || 26, a0 = o.a0 ?? -Math.PI / 2, a1 = o.a1 ?? a0 + TAU; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); P.push([c[0] + Math.cos(a) * rx, c[1] + (o.y ? o.y(a) : 0), c[2] + Math.sin(a) * rz]); } b.loft(P, t, h, { up: [0, 1, 0], m: o.m || 8, col, w, gl: o.gl ?? .15, cap: !!o.cap, shape: o.shape }); };
  const box = (c, q, col, w, gl = .12) => b.ball(c, q, { m: 14, col, w, gl, R: v => v.map((x, i) => Math.sign(x) * Math.pow(Math.abs(x) / q[i], .5) * q[i]) });
  for (const s of ['L', 'R']) {
    const x = s === 'L' ? 1 : -1, H = BP(s + 't'), K = BP(s + 's'), A = BP(s + 'o'), S = BP(s + 'a'), E = BP(s + 'f'), W = BP(s + 'w'), L = s === 'L';
    b.loft([add(H, [0, .03, 0]), mix3(H, K, .5), K, mix3(K, A, .45), mix3(K, A, .93)], [.090, .088, .062, .054, .040], [.098, .094, .067, .058, .044], { up: [0, 0, 1], n: 22, m: 14, shape: wr(.055, 30), col: cl(PA, PA2), w: w2(s + 't', s + 's') });
    b.ball(add(H, [0, .02, 0]), [.092, .10, .10], { m: 10, col: PA2, w: one(s + 't') });
    ring(mix3(H, K, L ? .40 : .52), .092, .098, .006, .013, CUO, one(s + 't')); if (L) { ring(mix3(H, K, .53), .089, .094, .006, .011, CUO, one('Lt')); }
    // spalla e braccio: a sinistra manica corta e lino, a destra la tuta che sta sotto la manica meccanica
    b.ball(S, [.064, .064, .064], { m: 12, col: L ? IND2 : SUI, w: () => [BI[s + 'a'], .6, BI.che, .4] });
    b.loft([S, mix3(S, E, .5), E, mix3(E, W, .5), W], [.055, .049, .042, .041, .030], undefined, { up: [0, 0, 1], n: 18, m: 12, shape: wr(.04, 22), col: cl(SUI, SUI2), w: w2(s + 'a', s + 'f') });
    if (L) {
      b.loft([add(S, [-.012, .028, 0]), mix3(S, E, .20), mix3(S, E, .40)], [.060, .071, .066], [.062, .074, .070], { up: [0, 0, 1], n: 9, m: 16, shape: wr(.03, 12), col: (u, a) => u > .9 ? OCH : mix3(IND, IND2, .5 + .5 * Math.sin(u * 19 + a * 3)), w: one('La') });
      b.loft([mix3(E, W, .06), mix3(E, W, .5), mix3(E, W, .98)], [.047, .046, .034], undefined, { up: [0, 0, 1], n: 30, m: 12, shape: (u, a) => 1 + .05 * Math.sin(u * 60 + a), col: (u, a) => { const q = Math.sin(u * 60 + a); return mix3(mul(LIN, .52), LIN, sst(-.9, .2, q)); }, gl: .02, w: one('Lf') });
    }
    const G = L ? CUO : SUI2, GF = L ? PELLE : SUI2;
    b.loft([add(W, [0, .012, 0]), add(W, [0, -.045, .008]), add(W, [0, -.092, .018])], [.023, .025, .019], [.027, .043, .037], { up: [1, 0, 0], n: 7, m: 12, col: G, gl: .12, w: one(s + 'w') });
    for (let q = 0; q < 4; q++) { const o = add(W, [0, -.086, .018 + (q - 1.5) * .0185]), k = L ? .75 : 1; b.loft([o, add(o, [-x * .010 * k, -.030, .003]), add(o, [-x * .034 * k, -.038, .004]), add(o, [-x * .050 * k, -.020 - .02 * (1 - k), .003])], [.0105, .0100, .0092, .0070], undefined, { up: [0, 0, 1], n: 7, m: 7, col: GF, sm: L, w: one(s + 'w') }); }
    b.loft([add(W, [-x * .004, -.028, .036]), add(W, [-x * .018, -.060, .054]), add(W, [-x * .036, -.088, .046])], [.012, .011, .008], undefined, { up: [1, 0, 0], n: 6, m: 7, col: GF, sm: L, w: one(s + 'w') });
  }
  const tw = u => { const k = sst(.18, .42, u); return [BI.pel, 1 - k, BI.che, k]; };
  b.loft([[0, .87, 0], [0, .95, 0], [0, 1.08, 0], [0, 1.24, 0], [0, 1.36, 0], [0, 1.43, -.004], [0, 1.48, -.01]], [.125, .142, .120, .146, .150, .090, .056], [.098, .108, .092, .112, .100, .074, .056], { up: [0, 0, 1], n: 20, m: 20, col: (u, a) => Math.abs(Math.sin(u * 46)) > .86 ? SUI2 : SUI, w: tw });
  // cappotto senza maniche: aperto davanti, bordo ocra, bavero alto
  const CP = [[0, .955, 0], [0, 1.06, 0], [0, 1.21, 0], [0, 1.325, 0], [0, 1.395, -.004], [0, 1.44, -.012], [0, 1.465, -.014]], CX = [.158, .142, .163, .177, .156, .106, .078], CZ = [.126, .110, .127, .116, .100, .084, .070];
  const open = (u, a) => { const d = Math.abs(angDiff(Math.PI / 2, a)), w = lerp(.15, .50, u * u); return d < w ? 0 : 2; };
  b.loft(CP, CX, CZ, { up: [0, 0, 1], n: 28, m: 60, cap: false, shape: (u, a) => (open(u, a) ? 1 : .905) * (1 + .012 * Math.sin(u * 24 + a * 5) + .010 * Math.sin(a * 9 - u * 13)), col: (u, a) => { const o = open(u, a); if (!o) return SUI; const s = Math.abs(Math.abs(angDiff(-Math.PI / 2, a)) - .62 - .25 * u); return s < .05 ? mul(IND2, .8) : mix3(IND, IND2, clamp(.35 + .5 * Math.sin(u * 17 + a * 4) * Math.sin(a * 7 + 2), 0, 1)); }, gl: .03, w: tw });
  for (const x of [-1, 1]) { const P = [], Y = catmull(CP, 23); for (let i = 0; i <= 21; i++) { const u = i / 22, a = Math.PI / 2 + x * lerp(.17, .54, u * u); P.push([Math.cos(a) * (interp(CX, u) + .002), Y[i][1], Y[i][2] + Math.sin(a) * (interp(CZ, u) + .002)]); } b.loft(P, .0085, .0085, { up: [0, 0, 1], n: 30, m: 7, col: OCH, gl: .10, w: u => tw(u) }); }
  for (const [y, q, h, c] of [[1.462, .079, .034, 0], [1.505, .088, .036, 1]]) ring([0, y, -.012], q, q * .95, .0075, h, (u, a) => (u < .02 || u > .98 || (c && Math.sin(a) > .9)) ? OCH : mix3(IND, IND2, .5 + .5 * Math.sin(u * 23)), one('nec'), { a0: Math.PI / 2 + .62, a1: Math.PI / 2 + TAU - .62, n: 30, m: 12, cap: true, gl: .03 });
  ring([0, .985, 0], .163, .132, .009, .025, CUO, one('pel')); ring([0, .955, 0], .176, .146, .007, .015, mul(CUO, 1.4), one('pel'), { y: a => -.040 * Math.cos(a) });
  ring([0, 1.20, 0], .180, .138, .007, .020, mul(CUO, 1.25), one('che'), { y: a => .175 * Math.cos(a), n: 36 });
  box([.150, .945, -.075], [.040, .046, .030], CUO, one('pel')); box([.085, .950, -.125], [.036, .040, .026], mul(CUO, 1.3), one('pel')); box([-.118, .950, -.108], [.044, .036, .028], CUO, one('pel'));
  // testa
  const H = [0, 1.612, .018], h1 = one('hea'), SK = PELLE, face = (c, q, m = 12, col = SK) => b.ball(add(H, c), q, { m, col, w: h1, sm: 1, nc: add(H, [0, -.02, -.01]) });
  b.loft([[0, 1.43, -.012], [0, 1.50, -.002], [0, 1.57, .004]], [.054, .047, .050], undefined, { up: [0, 0, 1], n: 6, m: 12, col: SK, sm: 1, w: u => [BI.nec, 1 - u, BI.hea, u] });
  face([0, 0, 0], [.074, .106, .094], 22); face([0, -.056, .036], [.057, .054, .054], 16); face([0, -.094, .068], [.027, .021, .022]); for (const x of [-1, 1]) { face([x * .040, -.024, .060], [.028, .020, .030]); b.ball(add(H, [x * .076, -.006, -.004]), [.010, .030, .021], { m: 8, col: SK, sm: 1, w: h1 }); }
  b.loft([[0, .016, .090], [0, -.014, .103], [0, -.036, .112], [0, -.046, .098]].map(p => add(H, p)), [.007, .008, .0118, .007], [.005, .007, .009, .005], { up: [0, 0, 1], n: 8, m: 8, col: SK, sm: 1, w: h1 });
  for (const [y, z, q] of [[-.063, .0995, .0042], [-.072, .0975, .0050]]) b.loft([[-.021, y - .001, z - .010], [0, y, z], [.021, y - .001, z - .010]].map(p => add(H, p)), [.0015, q, .0015], undefined, { n: 7, m: 6, col: [.30, .125, .085], sm: 1, w: h1 });
  // capelli: corti ai lati, sopra ciocche lunghe buttate indietro dal vento
  const HA = [.016, .012, .011], HB = [.150, .080, .042], C0 = add(H, [0, .010, -.012]), RX = [.077, .102, .094], out = p => { const d = sub(p, C0), l = Math.hypot(d[0] / RX[0], d[1] / RX[1], d[2] / RX[2]); return l < 1.02 ? mad(C0, d, 1.02 / l) : p; };
  const lock = (P, r0, k) => b.loft(P, [r0 * .8, r0, r0 * .9, r0 * .55, .0006], [r0 * .45, r0 * .55, r0 * .5, r0 * .3, .0006], { n: 8, m: 5, col: u => mix3(HA, HB, k * u * u), gl: .08, w: h1, cap: false, sm: 2, nc: add(H, [0, -.05, .01]) });
  b.ball(C0, [.0765, .1015, .0935], { m: 20, col: mul(HA, .8), w: h1, sm: 2, nc: H });
  for (let i = 0; i < 900; i++) { const d = nrm([r() - .5, r() - .5, r() - .5].map(v => v * 2)); if (d[2] > .55 || d[1] < -.48 + .85 * Math.max(0, d[2] + .15) || d[1] > .62) continue; const o = add(C0, [d[0] * .076, d[1] * .101, d[2] * .093]), t = nrm(add(mul(d, .55), [(r() - .5) * .3, -.75, -.55])), l = .016 + .016 * r() * sst(.5, -.6, d[2]); b.loft([o, mad(o, t, l * .5), out(mad(o, t, l))], [.0046, .0040, .0006], undefined, { m: 4, col: u => mix3(mul(HA, .8), HB, .25 * u), w: h1, sm: 2, cap: false, nc: H }); }
  for (let i = 0; i < 520; i++) { const d = nrm([(r() - .5) * 1.7, .25 + r(), (r() - .5) * 2.1]); if (d[1] < .30 + .30 * Math.abs(d[0]) || d[2] > .72) continue; const fr = sst(-.6, .7, d[2]), L = lerp(.070, .135, fr) * (.7 + .6 * r()), side = d[0] * .55 + (r() - .5) * .45, P = [add(C0, [d[0] * .075, d[1] * .100, d[2] * .092])]; let g = nrm(add(mul(d, .70), [side * .45, .20, -.12 - .45 * (1 - fr)])); for (let k = 1; k < 5; k++) { P.push(out(mad(P[k - 1], g, L / 4))); g = nrm(add(g, [side * .16, -.20 - .16 * k * (1 - fr * .4), -.62])); } lock(P, .0088 + .0055 * r(), .35 + .65 * r()); }
  for (const [x, dx, l] of [[.030, .030, .062], [.046, .022, .080], [.012, .022, .048], [-.020, -.018, .040], [-.040, -.026, .058], [.056, .012, .066]]) { const o = add(H, [x, .092, .060]); lock([o, add(o, [dx * .3, .022, .022]), add(o, [dx * .8, .008, .044]), add(o, [dx * 1.15, -l * .5, .048]), add(o, [dx * 1.35, -l, .036])], .0085, .9); }
  return b.geometry(true);
}

// ---- quello che di meccanico porta addosso: visore, manica, spina con l'anello, stivali
const ACC = { morsa: ARA, dardo: MAG, onda: CYA, molla: GIA, ali: [.25, 1, .62], occhio: [1, .12, .08] };
function visor() {
  const b = new Tech(), H = [0, .082, .018], N = 12, at = (a, k, y) => [Math.sin(a) * .088 * k, H[1] + y, H[2] + Math.cos(a) * .110 * k]; for (let i = 0; i < N; i++) { const a = lerp(-1.42, 1.42, i / N), c = lerp(-1.42, 1.42, (i + 1) / N), hh = q => .024 - .011 * Math.pow(Math.abs(q) / 1.42, 2), dn = q => -.016 + .012 * Math.pow(Math.abs(q) / 1.42, 1.5), ctr = [0, H[1], H[2]]; b.quad(at(a, 1.03, dn(a) + .010), at(c, 1.03, dn(c) + .010), at(c, 1.05, hh(c) + .010), at(a, 1.05, hh(a) + .010), [.03, .10, .14], NOEM, ctr); b.beam(at(a, 1.05, hh(a) + .012), at(c, 1.05, hh(c) + .012), .010, .009, WHI); b.beam(at(a, 1.03, dn(a) + .008), at(c, 1.03, dn(c) + .008), .008, .006, PET); if (Math.abs(a + c) < 2.1) b.beam(at(a, 1.075, lerp(dn(a), hh(a), .46) + .010), at(c, 1.075, lerp(dn(c), hh(c), .46) + .010), .004, .0065, [.02, .1, .12], em(CYA, 7)); }
  for (const s of [-1, 1]) { b.tube([s * .078, H[1] + .012, H[2] + .008], [s * .096, H[1] + .012, H[2] + .004], .024, .020, 8, s < 0 ? YEL : WHI); b.tube([s * .094, H[1] + .012, H[2] + .004], [s * .099, H[1] + .012, H[2] + .004], .010, .010, 6, INK, em(CYA, 5)); b.beam([s * .088, H[1] + .014, H[2] - .012], [s * .060, H[1] + .020, H[2] - .092], .006, .016, INK); } b.slab([[0, 0], [.050, .062], [.034, .066], [-.018, .012]], [-.100, H[1] + .020, H[2] - .012], [0, 0, -1], [0, 1, 0], [1, 0, 0], .006, YEL, NOEM, .1); return b.geometry();
}
function eyepiece() { const b = new Tech(), c = [.040, .106, .118], d = nrm([.30, 0, 1]); b.tube(c, mad(c, d, .034), .031, .027, 8, RED); b.tube(mad(c, d, .030), mad(c, d, .040), .020, .020, 8, [.1, .02, .02], em([1, .25, .05], 6)); b.beam([.070, .118, .092], [.092, .150, .010], .010, .010, INK); return b.geometry(); }
function sleeveA() { // spalla e braccio destro, spazio dell'osso Ra
  const b = new Tech(), E = [-.032, -.26, -.01], at = u => mul(E, u); b.tube(at(.20), at(.86), .061, .053, 8, PET, NOEM, .39); for (const u of [.30, .56, .80]) b.tube(at(u), at(u + .055), .065 - u * .008, .064 - u * .008, 8, u === .56 ? YEL : INK, NOEM, .39);
  for (let i = 0; i < 3; i++) { const g = .95 - i * .62, n = [-Math.cos(g), Math.sin(g), 0], y = [-Math.sin(g), -Math.cos(g), 0], c = mad([-.004, -.004, 0], n, .070 + i * .010); b.slab([[-.078 + i * .006, -.040], [.078 - i * .006, -.040], [.086 - i * .008, .012], [.052, .050], [-.052, .050], [-.086 + i * .008, .012]], c, [0, 0, 1], y, n, .014, i === 1 ? PET : WHI, NOEM, .10); if (i === 0) b.slab(rect(-.040, -.010, .040, .010), mad(c, n, .009), [0, 0, 1], y, n, .004, INK, em(CYA, 5)); }
  b.beam([-.072, -.075, .030], add(at(.80), [-.050, 0, .026]), .010, .012, WHI); b.beam([-.076, -.080, 0], add(at(.84), [-.056, 0, 0]), .007, .012, [.02, .1, .12], em(CYA, 6)); b.beam([-.072, -.075, -.030], add(at(.80), [-.050, 0, -.026]), .010, .012, WHI);
  b.tube(add(E, [-.062, 0, 0]), add(E, [.050, 0, 0]), .040, .040, 8, INK); b.tube(add(E, [-.074, 0, 0]), add(E, [-.058, 0, 0]), .030, .036, 8, YEL); return b.geometry();
}
function sleeveF() { // avambraccio con la ghiera a cui si agganciano le armi, spazio dell'osso Rf
  const b = new Tech(), W = [-.012, -.24, .03], at = u => mul(W, u), T = nrm(W), X = nrm(crs([0, 0, 1], T)), Z = nrm(crs(T, X)); b.tube(at(.14), at(.82), .060, .046, 6, WHI, NOEM, .52); b.tube(at(.20), at(.30), .064, .062, 6, INK, NOEM, .52);
  const o = mad(at(.48), [-1, 0, 0], .056); b.slab([[-.080, -.026], [.062, -.022], [.086, 0], [.062, .022], [-.080, .026]], o, T, [0, 0, 1], [-1, 0, 0], .016, PET, NOEM, .12); for (const z of [-.011, .011]) b.beam(add(mad(o, T, -.062), [-.010, 0, z]), add(mad(o, T, .050), [-.010, 0, z]), .005, .006, [.02, .1, .12], em(CYA, 6));
  b.slab([[-.02, 0], [.05, 0], [.02, .052], [-.035, .060]], add(at(.12), [-.040, 0, -.036]), T, [-.35, 0, -.94], nrm(crs(T, [-.35, 0, -.94])), .008, RED, NOEM, .1); b.tube(at(.84), at(.93), .050, .050, 8, YEL, NOEM, .39); b.tube(at(.93), at(.97), .042, .040, 8, INK, em(CYA, 4), .39); return b.geometry();
}
function sleeveH() { const b = new Tech(); b.slab([[-.034, .004], [.034, .004], [.042, -.050], [.030, -.084], [-.030, -.084], [-.042, -.050]], [-.029, 0, .010], [0, 0, 1], [0, 1, 0], [-1, 0, 0], .010, WHI, NOEM, .14); b.slab([[-.014, -.018], [.014, -.018], [.010, -.056], [-.010, -.056]], [-.036, 0, .010], [0, 0, 1], [0, 1, 0], [-1, 0, 0], .005, INK, em(CYA, 5)); for (let q = 0; q < 4; q++) b.beam([-.018, -.088, .018 + (q - 1.5) * .0185], [-.010, -.116, .021 + (q - 1.5) * .0185], .012, .010, PET); return b.geometry(); }
function bootGeo() { // stivale magnetico, spazio dell'osso del piede
  const b = new Tech(), X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], P = (p, th, c, e, bv = .1, x = 0) => b.slab(p, [x, 0, 0], Z, Y, X, th, c, e, bv); P([[-.082, -.088], [.165, -.088], [.206, -.072], [.196, -.060], [-.084, -.060]], .098, INK); P([[-.078, -.062], [.186, -.062], [.186, -.040], [.128, -.006], [.066, .022], [.050, .082], [-.056, .086], [-.074, .010]], .088, PET, NOEM, .12); P([[.090, -.060], [.198, -.060], [.190, -.036], [.134, -.004], [.092, .012]], .096, WHI, NOEM, .1); P([[-.086, -.060], [-.030, -.060], [-.040, .020], [-.080, .030]], .096, WHI, NOEM, .1);
  for (const s of [-1, 1]) { b.beam([s * .051, -.074, -.070], [s * .051, -.074, .150], .006, .010, [.02, .1, .12], em(CYA, 6)); b.slab([[-.020, -.020], [.022, -.020], [.012, .022], [-.012, .022]], [s * .046, .034, 0], Z, Y, X, .010, YEL, NOEM, .1); } b.slab(rect(-.050, -.016, .050, .016), [0, .010, .080], X, nrm([0, .8, -.6]), nrm([0, .6, .8]), .010, INK); return b.geometry();
}
function shin(s) { const b = new Tech(), A = [.005 * s, -.41, -.035], at = u => mul(A, u), X = [1, 0, 0]; b.tube(at(.52), at(.96), .068, .058, 6, PET, NOEM, .52); b.tube(at(.50), at(.56), .073, .072, 6, INK, NOEM, .52); const n = nrm([0, .08, 1]), y = nrm(crs(n, X)); b.slab([[-.044, .150], [.044, .150], [.054, .070], [.036, -.105], [-.036, -.105], [-.054, .070]], add(at(.60), [0, 0, .068]), X, mul(y, 1), n, .014, WHI, NOEM, .12); b.slab([[-.010, .090], [.010, .090], [.006, -.060], [-.006, -.060]], add(at(.60), [0, 0, .078]), X, y, n, .006, INK, em(CYA, 5)); b.slab([[-.034, -.030], [.034, -.030], [.042, .016], [0, .048], [-.042, .016]], [0, .004, .074], X, [0, 1, 0], [0, 0, 1], .018, s > 0 ? WHI : YEL, NOEM, .14); return b.geometry(); }
function buckle() { const b = new Tech(); b.slab([[-.034, -.024], [.034, -.024], [.044, 0], [.034, .024], [-.034, .024], [-.044, 0]], [0, .035, .142], [1, 0, 0], [0, 1, 0], [0, 0, 1], .014, WHI, NOEM, .12); b.slab(rect(-.016, -.007, .016, .007), [0, .035, .151], [1, 0, 0], [0, 1, 0], [0, 0, 1], .005, INK, em(CYA, 5)); return b.geometry(); }
const RC = [0, .185, -.150]; // centro dell'anello sulla schiena, spazio del petto
function spine() { const b = new Tech(), n = [0, 0, -1]; b.tube(add(RC, [0, 0, .030]), add(RC, [0, 0, -.018]), .058, .050, 8, PET, NOEM, .39); b.tube(add(RC, [0, 0, -.016]), add(RC, [0, 0, -.028]), .034, .030, 6, YEL); b.tube(add(RC, [0, 0, -.026]), add(RC, [0, 0, -.032]), .016, .016, 6, INK, em(CYA, 7)); for (let i = 0; i < 3; i++) { const a = Math.PI / 2 + i * TAU / 3, d = [Math.cos(a), Math.sin(a), 0]; b.beam(mad(RC, d, .040), mad(RC, d, .118), .014, .012, INK); } for (const [y, z, w] of [[.020, -.140, 1], [-.045, -.128, .92], [-.108, -.122, .84], [-.166, -.126, .76]]) { b.slab([[-.034 * w, -.026], [.034 * w, -.026], [.046 * w, .008], [.020 * w, .028], [-.020 * w, .028], [-.046 * w, .008]], [0, y, z], [1, 0, 0], [0, 1, 0], n, .024, WHI, NOEM, .14); b.slab(rect(-.007, -.016, .007, .014), [0, y, z - .013], [1, 0, 0], [0, 1, 0], n, .004, INK, em(CYA, 5)); } b.cable([add(RC, [-.040, .020, -.004]), add(RC, [-.110, .062, .012]), [-.152, .268, -.060]], .009, INK, 9, 5); b.cable([add(RC, [-.044, -.006, -.004]), add(RC, [-.118, .030, .010]), [-.166, .240, -.056]], .007, RED, 9, 5); return b.geometry(); }
function arcGeo(i, c) { const b = new Tech(), a0 = Math.PI / 2 - (i + .5) * TAU / 6 + .07, a1 = a0 + TAU / 6 - .14, n = 4, p = (u, q) => { const a = lerp(a0, a1, u); return add(RC, [Math.cos(a) * q, Math.sin(a) * q, -.012]); }; for (let k = 0; k < n; k++) { b.beam(p(k / n, .124), p((k + 1) / n, .124), .022, .022, c ? PET : MET, NOEM, k === 0 || k === n - 1); b.beam(add(p(k / n, .124), [0, 0, -.013]), add(p((k + 1) / n, .124), [0, 0, -.013]), .008, .012, INK, c ? em(c, 7) : NOEM); } return b.geometry(); }
function bladeGeo(lv) { // la lama cresce: rottame, poi dente, poi tenaglia
  const b = new Tech(), o = [0, -.05, .02], D = nrm([0, -.72, .69]), E = nrm([0, .69, .72]), X = [1, 0, 0]; b.tube(mad(o, D, -.10), mad(o, D, .10), .017, .017, 6, INK); for (let i = 0; i < 3; i++) b.tube(mad(o, D, -.07 + i * .055), mad(o, D, -.055 + i * .055), .021, .021, 6, RED); b.slab(rect(.10, -.06, .13, .06), o, D, E, X, .035, YEL, NOEM, .1);
  if (lv === 0) b.slab([[.13, -.032], [.55, -.040], [.68, -.070], [.80, -.030], [.70, .036], [.13, .026]], o, D, E, X, .013, WHI, NOEM, .25);
  if (lv === 1) { b.slab([[.13, -.034], [.60, -.044], [.74, -.09], [.90, -.040], [.78, .044], [.13, .030]], o, D, E, X, .016, WHI, NOEM, .25); b.slab([[.16, -.022], [.60, -.026], [.68, .02], [.16, .016]], o, D, E, X, .022, PET); for (let i = 0; i < 4; i++) b.slab([[.22 + i * .12, .028], [.31 + i * .12, .032], [.25 + i * .12, .066]], o, D, E, X, .016, INK); b.beam(mad(mad(o, D, .16), E, -.040), mad(mad(o, D, .62), E, -.050), .010, .008, [.02, .1, .12], em(CYA, 6)); }
  if (lv === 2) for (const s of [-1, 1]) { b.slab([[.13, s * .012], [.62, s * .055], [.84, s * .03], [1.02, s * -.012], [.86, s * .095], [.60, s * .115], [.13, s * .055]], o, D, E, X, .020, s > 0 ? YEL : WHI, NOEM, .2); b.beam(mad(mad(o, D, .18), E, s * .02), mad(mad(o, D, .80), E, s * .038), .010, .010, [.1, .02, .05], em(s > 0 ? MAG : CYA, 7)); for (let i = 0; i < 4; i++) b.slab([[.30 + i * .12, s * .03], [.38 + i * .12, s * .036], [.35 + i * .12, s * -.002]], o, D, E, X, .018, INK); }
  return b.geometry();
}
function launcherGeo() { const b = new Tech(), a = [.05, -.02, 0], d = [0, -1, 0]; b.slab(rect(-.10, -.045, .16, .045), a, d, [0, 0, 1], [1, 0, 0], .04, YEL, NOEM, .12); b.tube([.085, .02, 0], [.085, -.18, 0], .020, .020, 6, PET); b.tube([.085, -.17, 0], [.085, -.20, 0], .014, .010, 6, [.1, .02, .05], em(MAG, 6)); return b.geometry(); }
function rattleBelt() { const b = new Tech(); for (let i = 0; i < 5; i++) { const y = -.02 - i * .042, r = .042 - i * .005; b.tube([-.212, y, -.02], [-.212, y - .030, -.02], r, r * .86, 6, i % 2 ? WHI : YEL); b.tube([-.212, y - .029, -.02], [-.212, y - .042, -.02], r * .6, r * .6, 6, [.02, .1, .12], em(CYA, 4)); } return b.geometry(); }
function springGeo() { const b = new Tech(); for (let i = 0; i < 3; i++) b.tube([0, .10 - i * .045, 0], [0, .075 - i * .045, 0], .080, .080, 8, i === 1 ? YEL : PET); b.beam([0, .11, -.085], [0, -.04, -.085], .02, .02, [.02, .1, .12], em(CYA, 5)); return b.geometry(); }
function wingGeo(s) { const b = new Tech(); for (let i = 0; i < 6; i++) { const u = i / 5, a = lerp(.35, -1.05, u), L = lerp(1.25, .62, u), d = [s * Math.cos(a), Math.sin(a), -.10], q = nrm([s * -Math.sin(a), Math.cos(a), 0]), o = [s * (.03 + u * .02), -u * .16, 0]; b.slab([[.05, -.035], [L * .75, -.055], [L, .0], [L * .78, .052], [.05, .035]], o, nrm(d), q, nrm(crs(nrm(d), q)), .010, [YEL, WHI, PET][i % 3], NOEM, .1); } b.beam([0, .03, 0], [s * 1.05, .42, -.10], .035, .035, INK); b.beam([s * .1, .09, .0], [s * 1.0, .43, -.095], .012, .05, [.02, .1, .12], em(CYA, 5)); return b.geometry(); }
function packGeo() { const b = new Tech(); for (const q of [-1, 1]) { b.slab([[-.030, -.040], [.030, -.040], [.040, .020], [0, .050], [-.040, .020]], add(RC, [q * .066, 0, -.036]), [1, 0, 0], [0, 1, 0], [0, 0, 1], .030, YEL, NOEM, .12); b.slab(rect(-.008, -.026, .008, .026), add(RC, [q * .066, 0, -.054]), [1, 0, 0], [0, 1, 0], [0, 0, 1], .006, INK, em(ACC.ali, 5)); } return b.geometry(); }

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

// ---------------------------------------------------------------- stoffa: le due falde del cappotto
// Si calcolano attorno al ragazzo, non nel mondo: cosi la velocita della tavola non le puo stirare.
// Ogni punto ha una posizione di riposo e un limite oltre il quale non puo andare.
class Falde {
  constructor() {
    const nc = this.nc = 9, nr = this.nr = 7, n = 2 * nc * nr, fc = this.fc = 34, fr = this.fr = 17, m = 2 * fc * fr, C = new Uint8Array(m * 4), ix = [], uv = new Float32Array(m * 2); this.x = new Float32Array(n * 3); this.o = new Float32Array(n * 3); this.r = new Float32Array(n * 3); this.loc = []; this.dn = []; this.fresh = true; this.fp = new Float32Array(m * 3);
    for (let p = 0; p < 2; p++) for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) { const s = p ? -1 : 1, a = lerp(Math.PI / 2 - .46, -Math.PI / 2 + .10, j / (nc - 1)), L = lerp(.40, .70, sst(0, .85, j / (nc - 1))) * i / (nr - 1), d = [Math.cos(a) * s, 0, Math.sin(a)], k = .15 + .13 * Math.max(0, -Math.sin(a)); this.loc.push([d[0] * .163 + d[0] * L * k, .028 - L * Math.sqrt(1 - k * k), d[2] * .133 + d[2] * L * k]); this.dn.push([L / (i || 1), d]); }
    for (let p = 0; p < 2; p++) for (let i = 0; i < fr; i++) for (let j = 0; j < fc; j++) { const k = (p * fr + i) * fc + j, u = i / (fr - 1), v = j / (fc - 1); let c = mix3(IND, IND2, clamp(.4 + .5 * Math.sin(j * 1.9 + i * .7) * Math.sin(j * .6 + p), 0, 1)); c = mix3(c, [.22, .140, .085], .55 * sst(.45, 1, u) * (.6 + .4 * Math.sin(j * 2.3 + p) * Math.sin(j * .9 + 1))); if (u > .96 || v < .02 || v > .98) c = OCH; C.set([...c.map(q => Math.sqrt(q) * 255), 0], k * 4); uv.set([u, v], k * 2); if (i < fr - 1 && j < fc - 1) ix.push(k, k + 1, k + fc + 1, k, k + fc + 1, k + fc); }
    const g = this.geo = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.fp, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(m * 3), 3)); g.setAttribute('aC', new THREE.BufferAttribute(C, 4, true)); g.setAttribute('aU', new THREE.BufferAttribute(uv, 2)); g.setIndex(ix);
  }
  step(dt, t, M, org, caps, wind) { // M: matrice del bacino, org: centro (il ragazzo), wind: aria che lo investe
    const { nc, nr, x, o, r, loc, dn } = this, N = loc.length, e = M.elements, wl = Math.hypot(...wind), wk = wl > 18 ? 18 / wl : 1, w = mul(wind, wk), ws = Math.min(wl, 24);
    for (let k = 0; k < N; k++) { const l = loc[k], q = k * 3; r[q] = e[0] * l[0] + e[4] * l[1] + e[8] * l[2] + e[12] - org[0]; r[q + 1] = e[1] * l[0] + e[5] * l[1] + e[9] * l[2] + e[13] - org[1]; r[q + 2] = e[2] * l[0] + e[6] * l[1] + e[10] * l[2] + e[14] - org[2]; }
    if (this.fresh) { x.set(r); o.set(r); this.fresh = false; }
    const h = Math.min(dt, .04) / 2, fl = .8 + .32 * ws, fq = 7 + .5 * ws;
    for (let q = 0; q < 2; q++) {
      for (let p = 0; p < 2; p++) for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) { const c = (p * nr + i) * nc + j, k = c * 3; if (!i) { for (let s = 0; s < 3; s++) x[k + s] = o[k + s] = r[k + s]; continue; } const u = i / (nr - 1), st = 1 - Math.exp(-lerp(20, 1.6, Math.pow(u, .5)) * h), nz = Math.sin(t * fq - i * 1.05 + j * .55 + p * 2.1) * fl * u, d = dn[c][1]; for (let s = 0; s < 3; s++) { const v = clamp((x[k + s] - o[k + s]) / h, -9, 9), a = (s === 1 ? -7.6 : 0) + (w[s] - v) * 1.75 + (s === 0 ? d[0] : s === 2 ? d[2] : .3) * nz; o[k + s] = x[k + s]; x[k + s] += (v * .995 + a * h) * h; x[k + s] += (r[k + s] - x[k + s]) * st; } }
      for (let it = 0; it < 4; it++) {
        for (let p = 0; p < 2; p++) for (let i = 1; i < nr; i++) for (let j = 0; j < nc; j++) { const c = (p * nr + i) * nc + j; this.link(c - nc, c, dn[c][0], dn[c][0], i === 1 ? 0 : .5); if (j) { const a = loc[c], b = loc[c - 1], L = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); this.link(c - 1, c, L * .72, L * 1.10, .5); } }
        for (let c = 0; c < N; c++) { const i = (c / nc | 0) % nr, k = c * 3; if (!i) continue; for (const q of caps) { const a = q[0], b = q[1], bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x[k] + org[0] - a[0], py = x[k + 1] + org[1] - a[1], pz = x[k + 2] + org[2] - a[2], f = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz), 0, 1), dx = px - bx * f, dy = py - by * f, dz = pz - bz * f, l = Math.hypot(dx, dy, dz) || 1e-6; if (l < q[2]) { const m = q[2] / l - 1; x[k] += dx * m; x[k + 1] += dy * m; x[k + 2] += dz * m; } }
          const dx = x[k] - r[k], dy = x[k + 1] - r[k + 1], dz = x[k + 2] - r[k + 2], l = Math.hypot(dx, dy, dz), m = .05 + .56 * Math.pow(i / (nr - 1), 1.15); if (l > m) { const f = m / l; x[k] = r[k] + dx * f; x[k + 1] = r[k + 1] + dy * f; x[k + 2] = r[k + 2] + dz * f; } }
      }
    }
    if (!isFinite(x[N * 3 - 1] + x[nc * 3])) { x.set(r); o.set(r); } for (let k = 0; k < N; k++) { const g = groundAt(x[k * 3] + org[0], x[k * 3 + 2] + org[2]) + .03 - org[1]; if (x[k * 3 + 1] < g) x[k * 3 + 1] = g; }
    // superficie liscia
    const { fc, fr, fp } = this, W = f => { const g = 1 - f; return [g * g * g / 6, (3 * f * f * f - 6 * f * f + 4) / 6, (-3 * f * f * f + 3 * f * f + 3 * f + 1) / 6, f * f * f / 6]; }, mc = nc + 2, B = this.B || (this.B = new Float32Array((nr + 2) * mc * 3));
    for (let p = 0; p < 2; p++) {
      for (let i = 0; i < nr; i++) { const q = (i + 1) * mc * 3; for (let j = 0; j < nc * 3; j++) B[q + 3 + j] = x[(p * nr + i) * nc * 3 + j]; for (let s = 0; s < 3; s++) { B[q + s] = 2 * B[q + 3 + s] - B[q + 6 + s]; B[q + (mc - 1) * 3 + s] = 2 * B[q + (mc - 2) * 3 + s] - B[q + (mc - 3) * 3 + s]; } } for (let j = 0; j < mc * 3; j++) { const l = mc * 3; B[j] = 2 * B[l + j] - B[2 * l + j]; B[(nr + 1) * l + j] = 2 * B[nr * l + j] - B[(nr - 1) * l + j]; }
      for (let i = 0; i < fr; i++) { const u = i / (fr - 1) * (nr - 1), i0 = Math.min(u | 0, nr - 2), wu = W(u - i0); for (let j = 0; j < fc; j++) { const v = j / (fc - 1) * (nc - 1), j0 = Math.min(v | 0, nc - 2), wv = W(v - j0), f = ((p * fr + i) * fc + j) * 3; let a = 0, b = 0, c = 0; for (let y = 0; y < 4; y++) for (let z = 0; z < 4; z++) { const w = wu[y] * wv[z], k = ((i0 + y) * mc + j0 + z) * 3; a += w * B[k]; b += w * B[k + 1]; c += w * B[k + 2]; } fp[f] = a + org[0]; fp[f + 1] = b + org[1]; fp[f + 2] = c + org[2]; } }
    }
    this.geo.attributes.position.needsUpdate = true; this.geo.computeVertexNormals();
  }
  link(a, b, lo, hi, w) { const x = this.x; a *= 3; b *= 3; const dx = x[b] - x[a], dy = x[b + 1] - x[a + 1], dz = x[b + 2] - x[a + 2], d = Math.hypot(dx, dy, dz) || 1e-6, L = d < lo ? lo : d > hi ? hi : d; if (L === d) return; const f = (d - L) / d; x[a] += dx * f * w; x[a + 1] += dy * f * w; x[a + 2] += dz * f * w; x[b] -= dx * f * (1 - w); x[b + 1] -= dy * f * (1 - w); x[b + 2] -= dz * f * (1 - w); }
}

// ---------------------------------------------------------------- il personaggio
const hero = { pos: new THREE.Vector3(), vel: new THREE.Vector3(), yaw: Math.PI, bones: {}, ph: 0, hp: 100, max: 100, atk: null, dodge: 0, board: false, boardK: 0, air: 0, ground: true, glide: false, study: 0, hurt: 0, inv: 0, dead: 0, lean: 0, wingK: 0, T: {}, slope: new THREE.Quaternion() };
const _e = new THREE.Euler(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), DOWN = new THREE.Vector3(0, -1, 0), UP = new THREE.Vector3(0, 1, 0);
function buildHero() {
  const o = hero.obj = new THREE.Object3D(), t = hero.tilt = new THREE.Object3D(), r = hero.root = new THREE.Object3D(); o.add(t); t.add(r); world.scene.add(o);
  for (const n of BN) { const [p, ...q] = BONES[n], b = new THREE.Bone(); b.name = n; const pp = p ? BP(p) : [0, 0, 0]; b.position.set(q[0] - pp[0], q[1] - pp[1], q[2] - pp[2]); (p ? hero.bones[p] : r).add(b); hero.bones[n] = b; }
  o.updateMatrixWorld(true); const sk = new THREE.SkinnedMesh(heroGeo(), natMat({ skin: true, bump: 420 })); sk.bind(new THREE.Skeleton(BN.map(n => hero.bones[n])), new THREE.Matrix4()); sk.frustumCulled = false; sk.userData.cast = true; world.scene.add(sk); hero.skin = sk;
  const T = (g, p, vis = true) => { const m = new THREE.Mesh(g, toonMat({ line: .0045 })); m.visible = vis; m.frustumCulled = false; p.add(m); return m; }; o.userData.cast = true;
  T(visor(), hero.bones.hea); T(sleeveA(), hero.bones.Ra); T(sleeveF(), hero.bones.Rf); T(sleeveH(), hero.bones.Rw); T(spine(), hero.bones.che); T(buckle(), hero.bones.pel); for (const q of ['L', 'R']) { T(bootGeo(), hero.bones[q + 'o']); T(shin(q === 'L' ? 1 : -1), hero.bones[q + 's']); } hero.arcs = Object.entries(ACC).map(([k, c], i) => ({ k, off: T(arcGeo(i), hero.bones.che), on: T(arcGeo(i, c), hero.bones.che, false) })); hero.blades = [0, 1, 2].map(i => T(bladeGeo(i), hero.bones.Rw, i === 0)); hero.boardM = T(boardGeo(), t, false);
  hero.mods = { occhio: [T(eyepiece(), hero.bones.hea, false)], dardo: [T(launcherGeo(), hero.bones.Lf, false)], onda: [T(rattleBelt(), hero.bones.pel, false)], molla: [T(springGeo(), hero.bones.Ls, false), T(springGeo(), hero.bones.Rs, false)], ali: [T(packGeo(), hero.bones.che, false)] }; hero.mods.molla.forEach(m => m.position.set(0, -.27, -.01));
  hero.wings = [1, -1].map(s => { const w = T(wingGeo(s), hero.bones.che, false); w.position.set(s * .07, .16, -.20); return w; });
  hero.coat = new Falde(); { const m = hero.coat.mesh = new THREE.Mesh(hero.coat.geo, natMat({ bump: 300 })); m.frustumCulled = false; m.userData.cast = true; world.scene.add(m); }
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
  if (armPose(t)) { k = 7; drop = .012; } const f = 1 - Math.exp(-k * dt); for (const n of BN) h.bones[n].quaternion.slerp(h.T[n], f); h.drop = damp(h.drop || 0, drop, 18, dt); h.land = damp(h.land || 0, 0, 7, dt);
  // corpo, tavola, inclinazione sul pendio
  const b = h.boardK; h.obj.position.copy(h.pos); h.obj.rotation.set(0, h.yaw, 0); h.root.rotation.set(h.dead ? -1.35 * sst(0, .7, h.dead) : 0, -Math.PI / 2 * b, 0); h.bones.pel.position.y = .95 - h.drop + .075 * b; if (h.dead) h.root.position.y = .1; else h.root.position.y = 0;
  const nl = _v.set(...(h.ground ? (h.surf ? h.surf.n : groundN(h.pos.x, h.pos.z, h.board ? .9 : .5)) : [0, 1, 0])); if (!h.board) nl.lerp(UP, .82).normalize(); nl.applyAxisAngle(UP, -h.yaw); _q.setFromUnitVectors(UP, nl); if (h.board) { if (ride.wall) { const n = ride.wall.n, l = Math.hypot(n[0], n[2]) || 1; _v.set(n[0] / l * .90, .44, n[2] / l * .90).normalize().applyAxisAngle(UP, -h.yaw); _q.setFromUnitVectors(UP, _v); } _q2.setFromAxisAngle(_v2.set(0, 0, 1), h.lean * .42); _q.multiply(_q2); if (!h.ground && !ride.wall) { _q2.setFromAxisAngle(_v2.set(1, 0, 0), clamp(-h.vel.y * .03, -.35, .3)); _q.multiply(_q2); } } h.slope.slerp(_q, 1 - Math.exp(-11 * dt)); h.tilt.quaternion.copy(h.slope); h.tilt.position.set(0, 0, 0); if (h.board) { rideRot(_q2); _v2.copy(RPIV).applyQuaternion(_q2); h.tilt.position.copy(RPIV).sub(_v2).applyQuaternion(h.slope); h.tilt.quaternion.multiply(_q2); } h.boardM.visible = b > .04; h.boardM.scale.setScalar(Math.max(b, .05));
  h.wingK = damp(h.wingK, h.glide ? 1 : 0, 12, dt); h.wings.forEach((w, i) => { w.visible = h.wingK > .03; w.scale.setScalar(Math.max(h.wingK, .02)); w.rotation.set(-1.2, 0, (i ? -1 : 1) * (.05 + .04 * Math.sin(t * 9))); });
}
const bw = (n, x = 0, y = 0, z = 0) => { _v.set(x, y, z).applyMatrix4(hero.bones[n].matrixWorld); return [_v.x, _v.y, _v.z]; };
function clothHero(dt, t) {
  const h = hero, g = 1 + .5 * Math.sin(t * .7) + .3 * Math.sin(t * 1.9), k = h.indoor ? .15 : 1, v = [h.vel.x, h.vel.y, h.vel.z], P = bw('pel', 0, -.10), Q = bw('pel', 0, .12), caps = [[P, Q, .128], [bw('Lt'), bw('Ls'), .112], [bw('Rt'), bw('Rs'), .112], [bw('Ls'), bw('Lo', 0, .05), .080], [bw('Rs'), bw('Ro', 0, .05), .080]];
  h.coat.step(dt, t, h.bones.pel.matrixWorld, [h.pos.x, h.pos.y, h.pos.z], caps, [2.0 * g * k - v[0] * .75, .2 * Math.sin(t * 2.3) - clamp(v[1], -9, 9) * .6, .6 * g * k - v[2] * .75]);
  const s = hero.sw, on = hero.atk && hero.atk.type < 4 && hero.atk.t / hero.atk.dur > .16 && hero.atk.t / hero.atk.dur < .85, lv = hero.lv || 0, L = [.80, .92, 1.04][lv] + (hero.atk && hero.atk.type === 3 ? .35 : 0); if (on) { const D = [0, -.72, .69], a = bw('Rw', 0, -.05 + D[1] * .22, .02 + D[2] * .22), b = bw('Rw', 0, -.05 + D[1] * L, .02 + D[2] * L); s.P.push([a, b, .16]); } for (const p of s.P) p[2] -= dt; s.P = s.P.filter(p => p[2] > 0).slice(-s.n);
  s.m.visible = s.P.length > 1; if (s.m.visible) { for (let i = 0; i < s.n; i++) { const p = s.P[Math.max(0, s.P.length - s.n + i)] || s.P[0], q = Math.max(0, i - (s.n - s.P.length)) / (s.P.length - 1); s.pos.set(p[0], i * 6); s.pos.set(p[1], i * 6 + 3); s.a.set([q, 0, q, 1], i * 4); } s.g.attributes.position.needsUpdate = s.g.attributes.aA.needsUpdate = true; s.m.material.uniforms.uK.value = hero.atk && hero.atk.type === 3 ? 1 : 0; }
}
