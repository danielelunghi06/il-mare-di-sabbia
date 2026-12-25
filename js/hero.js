'use strict';
// Il ragazzo: corpo con ossa, cappotto con le falde simulate, manica meccanica, lama, tavola, innesti che si porta addosso.

const BONES = {
	// nome: [genitore, x, y, z] in riposo; guarda verso +z, la sua sinistra e +x
	pel: [null, 0, 0.95, 0],
	che: ['pel', 0, 1.14, 0],
	nec: ['che', 0, 1.44, -0.01],
	hea: ['nec', 0, 1.53, 0],
	La: ['che', 0.182, 1.385, 0],
	Lf: ['La', 0.214, 1.125, -0.01],
	Lw: ['Lf', 0.226, 0.885, 0.02],
	Ra: ['che', -0.182, 1.385, 0],
	Rf: ['Ra', -0.214, 1.125, -0.01],
	Rw: ['Rf', -0.226, 0.885, 0.02],
	Lt: ['pel', 0.09, 0.92, 0],
	Ls: ['Lt', 0.1, 0.5, 0.015],
	Lo: ['Ls', 0.105, 0.09, -0.02],
	Rt: ['pel', -0.09, 0.92, 0],
	Rs: ['Rt', -0.1, 0.5, 0.015],
	Ro: ['Rs', -0.105, 0.09, -0.02]
};
const BN = Object.keys(BONES),
	BI = Object.fromEntries(BN.map((n, i) => [n, i])),
	BP = n => BONES[n].slice(1);
// tinte del ragazzo: cappotto indaco contro l'arancio della sabbia, bordi ocra, lino grezzo
const IND = [0.044, 0.055, 0.097],
	IND2 = [0.018, 0.025, 0.048],
	OCH = [0.36, 0.175, 0.06],
	SUI = [0.038, 0.041, 0.052],
	SUI2 = [0.022, 0.024, 0.031],
	CUO = [0.105, 0.05, 0.026],
	LIN = [0.5, 0.43, 0.33],
	PELLE = [0.4, 0.215, 0.13];

// ---------------------------------------------------------------- la testa: forme fuse in una superficie sola, poi una maglia che ci si posa sopra
function skull(p) {
	const X = Math.abs(p[0]),
		y = p[1],
		z = p[2];
	const ell = (cx, cy, cz, a, b, c) => {
			const u = (X - cx) / a,
				v = (y - cy) / b,
				w = (z - cz) / c,
				k = Math.hypot(u, v, w),
				q = Math.hypot(u / a, v / b, w / c) || 1e-6;
			return (k * (k - 1)) / q;
		},
		cap = (ax, ay, az, bx, by, bz, r, r2 = r) => {
			const ex = bx - ax,
				ey = by - ay,
				ez = bz - az,
				t = clamp(((X - ax) * ex + (y - ay) * ey + (z - az) * ez) / (ex * ex + ey * ey + ez * ez), 0, 1);
			return Math.hypot(X - ax - ex * t, y - ay - ey * t, z - az - ez * t) - lerp(r, r2, t);
		},
		sm = (a, b, k) => {
			const h = Math.max(k - Math.abs(a - b), 0) / k;
			return Math.min(a, b) - (h * h * k) / 4;
		},
		cut = (a, b, k) => -sm(-a, b, k); // toglie b da a
	let d = ell(0, 0.02, -0.014, 0.0735, 0.0925, 0.0925); // cranio
	d = sm(d, ell(0, -0.024, 0.026, 0.0565, 0.072, 0.066), 0.03); // faccia
	d = sm(d, cap(0.0545, -0.036, -0.004, 0.047, -0.07, 0.014, 0.0125), 0.026); // angolo della mandibola
	d = sm(d, cap(0.047, -0.07, 0.014, 0.012, -0.0985, 0.066, 0.0115, 0.0125), 0.026);
	d = sm(d, ell(0, -0.0965, 0.0735, 0.0205, 0.0145, 0.0145), 0.018); // mento
	d = sm(d, ell(0, -0.062, 0.0705, 0.0285, 0.0235, 0.0225), 0.022); // bocca
	d = sm(d, cap(0.034, -0.012, 0.0735, 0.0585, -0.007, 0.0345, 0.0095), 0.03); // zigomo
	d = sm(d, cap(0.006, 0.031, 0.0935, 0.044, 0.028, 0.0725, 0.0075), 0.022); // arcata
	d = cut(d, ell(0.0315, 0.0105, 0.1015, 0.0175, 0.0115, 0.0125), 0.016); // orbita
	d = cut(d, ell(0.0435, -0.045, 0.0845, 0.014, 0.022, 0.0115), 0.03); // guancia scavata
	d = sm(d, cap(0, 0.02, 0.0925, 0, -0.0235, 0.1085, 0.0068, 0.0082), 0.013); // naso
	d = sm(d, ell(0, -0.0285, 0.1115, 0.0092, 0.0084, 0.0088), 0.008);
	d = sm(d, ell(0.0098, -0.0325, 0.1005, 0.0062, 0.0058, 0.0078), 0.007);
	d = sm(d, cap(0, -0.0582, 0.0945, 0.0195, -0.0622, 0.0835, 0.0042, 0.0014), 0.006); // labbra
	d = sm(d, cap(0, -0.0708, 0.0935, 0.0165, -0.0672, 0.0845, 0.0054, 0.0014), 0.007);
	d = cut(d, cap(0, -0.0642, 0.1005, 0.0215, -0.0642, 0.0855, 0.0016, 0.0012), 0.004);
	d = cut(d, ell(0, -0.0815, 0.0965, 0.0155, 0.0042, 0.0062), 0.009); // solco sotto il labbro
	return d;
}
function head(b, H, w) {
	const n = 74,
		m = 72,
		C = [0, -0.022, 0.022],
		o = b.p.length / 3,
		f0 = b.i.length;
	for (let i = 0; i < n; i++)
		for (let j = 0; j < m; j++) {
			const t = Math.PI * Math.pow(i / (n - 1), 1.32),
				g = (j / m) * TAU,
				d = [Math.sin(t) * Math.cos(g), Math.sin(t) * Math.sin(g), Math.cos(t)];
			let r = 0.16;
			for (let k = 0; k < 26; k++) {
				const e = skull(mad(C, d, r));
				r -= e * 0.85;
				if (Math.abs(e) < 2e-5) break;
			}
			const p = mad(C, d, r),
				x = Math.abs(p[0]),
				y = p[1],
				z = p[2];
			// pelle: labbra, naso e zigomi piu rossi, barba rasata sulla mandibola, orbite scure
			let c = mul(PELLE, 1 + 0.1 * pn(p[0] * 60, y * 60 + z * 40));
			const lip =
				sst(0.0068, 0.0035, Math.abs(y + 0.0645 + 0.006 * sst(0.012, 0.022, x) * 0)) *
				sst(0.0225, 0.017, x) *
				sst(0.078, 0.084, z);
			c = mix3(c, [0.36, 0.135, 0.095], lip * 0.85);
			c = mix3(c, [0.09, 0.035, 0.028], sst(0.0016, 0.0006, Math.abs(y + 0.0642)) * sst(0.022, 0.018, x) * sst(0.08, 0.086, z));
			const red = Math.max(
				sst(0.016, 0.004, Math.hypot(x, y + 0.028, z - 0.112)),
				0.6 * sst(0.03, 0.01, Math.hypot(x - 0.045, y + 0.016, z - 0.064))
			);
			c = mix3(c, [0.45, 0.19, 0.12], red * 0.45);
			const barba = sst(-0.045, -0.072, y) * sst(0.004, 0.03, z) * (1 - lip) * (0.75 + 0.25 * pn(p[0] * 400, y * 400 + z * 300));
			c = mix3(c, [0.2, 0.125, 0.09], barba * 0.42);
			c = mul(c, 1 - 0.38 * sst(0.022, 0.008, Math.hypot(x - 0.031, (y - 0.011) * 1.3, z - 0.088)));
			// sotto i capelli la cute e scura: niente pelle tra le ciocche
			const hl = y - (z > -0.02 ? 0.047 + 0.36 * (z - 0.03) : lerp(0.029, -0.07, sst(-0.02, -0.05, z))),
				hair = sst(-0.004, 0.006, hl);
			c = mix3(c, [0.014, 0.01, 0.0095], hair);
			b.p.push(H[0] + p[0], H[1] + y, H[2] + z);
			b.att({ sm: hair > 0.5 ? 2 : 1, w, gl: (0.16 + 0.35 * lip) * (1 - hair), col: c }, 0, 0);
		}
	for (let i = 0; i < n - 1; i++)
		for (let j = 0; j < m; j++) {
			const a = o + i * m + j,
				q = o + i * m + ((j + 1) % m);
			b.i.push(a, a + m, q + m, a, q + m, q);
		}
	b.fix(f0, o, m, add(H, C), n >> 1);
}

function heroGeo() {
	const b = new Nat(),
		r = rng(12),
		PA = [0.066, 0.06, 0.064],
		PA2 = [0.036, 0.034, 0.04];
	const w2 =
			(a, c, lo = 0.42, hi = 0.58) =>
			u => {
				const k = sst(lo, hi, u);
				return [BI[a], 1 - k, BI[c], k];
			},
		one = a => () => [BI[a], 1, 0, 0];
	const wr = (k, q) => (u, a) =>
			1 +
			k * Math.sin(a * 3 + u * q) * Math.sin(u * Math.PI) +
			k * 0.7 * Math.sin(u * q * 2.1 + a * 2 + 1) * Math.sin(u * Math.PI),
		cl = (A, B) => (u, a) => mix3(A, B, 0.5 + 0.5 * Math.sin(u * 31 + a * 4));
	const ring = (c, rx, rz, t, h, col, w, o = {}) => {
		const P = [],
			n = o.n || 26,
			a0 = o.a0 ?? -Math.PI / 2,
			a1 = o.a1 ?? a0 + TAU;
		for (let i = 0; i <= n; i++) {
			const a = lerp(a0, a1, i / n);
			P.push([c[0] + Math.cos(a) * rx, c[1] + (o.y ? o.y(a) : 0), c[2] + Math.sin(a) * rz]);
		}
		b.loft(P, t, h, { up: [0, 1, 0], m: o.m || 8, col, w, gl: o.gl ?? 0.15, cap: !!o.cap, shape: o.shape });
	};
	const box = (c, q, col, w, gl = 0.12) =>
		b.ball(c, q, { m: 14, col, w, gl, R: v => v.map((x, i) => Math.sign(x) * Math.pow(Math.abs(x) / q[i], 0.5) * q[i]) });
	for (const s of ['L', 'R']) {
		const x = s === 'L' ? 1 : -1,
			H = BP(s + 't'),
			K = BP(s + 's'),
			A = BP(s + 'o'),
			S = BP(s + 'a'),
			E = BP(s + 'f'),
			W = BP(s + 'w'),
			L = s === 'L';
		b.loft(
			[add(H, [0, 0.03, 0]), mix3(H, K, 0.5), K, mix3(K, A, 0.45), mix3(K, A, 0.93)],
			[0.09, 0.088, 0.062, 0.054, 0.04],
			[0.098, 0.094, 0.067, 0.058, 0.044],
			{ up: [0, 0, 1], n: 22, m: 14, shape: wr(0.055, 30), col: cl(PA, PA2), w: w2(s + 't', s + 's') }
		);
		b.ball(add(H, [0, 0.02, 0]), [0.092, 0.1, 0.1], { m: 10, col: PA2, w: one(s + 't') });
		ring(mix3(H, K, L ? 0.4 : 0.52), 0.092, 0.098, 0.006, 0.013, CUO, one(s + 't'));
		if (L) {
			ring(mix3(H, K, 0.53), 0.089, 0.094, 0.006, 0.011, CUO, one('Lt'));
		}
		// spalla e braccio: a sinistra manica corta e lino, a destra la tuta che sta sotto la manica meccanica
		b.ball(S, [0.064, 0.064, 0.064], { m: 12, col: L ? IND2 : SUI, w: () => [BI[s + 'a'], 0.6, BI.che, 0.4] });
		b.loft([S, mix3(S, E, 0.5), E, mix3(E, W, 0.5), W], [0.055, 0.049, 0.042, 0.041, 0.03], undefined, {
			up: [0, 0, 1],
			n: 18,
			m: 12,
			shape: wr(0.04, 22),
			col: cl(SUI, SUI2),
			w: w2(s + 'a', s + 'f')
		});
		if (L) {
			b.loft([add(S, [-0.012, 0.028, 0]), mix3(S, E, 0.2), mix3(S, E, 0.4)], [0.06, 0.071, 0.066], [0.062, 0.074, 0.07], {
				up: [0, 0, 1],
				n: 9,
				m: 16,
				shape: wr(0.03, 12),
				col: (u, a) => (u > 0.9 ? OCH : mix3(IND, IND2, 0.5 + 0.5 * Math.sin(u * 19 + a * 3))),
				w: one('La')
			});
			b.loft([mix3(E, W, 0.06), mix3(E, W, 0.5), mix3(E, W, 0.98)], [0.047, 0.046, 0.034], undefined, {
				up: [0, 0, 1],
				n: 30,
				m: 12,
				shape: (u, a) => 1 + 0.05 * Math.sin(u * 60 + a),
				col: (u, a) => {
					const q = Math.sin(u * 60 + a);
					return mix3(mul(LIN, 0.52), LIN, sst(-0.9, 0.2, q));
				},
				gl: 0.02,
				w: one('Lf')
			});
		}
		const G = L ? CUO : SUI2,
			GF = L ? PELLE : SUI2;
		b.loft(
			[add(W, [0, 0.012, 0]), add(W, [0, -0.045, 0.008]), add(W, [0, -0.092, 0.018])],
			[0.023, 0.025, 0.019],
			[0.027, 0.043, 0.037],
			{ up: [1, 0, 0], n: 7, m: 12, col: G, gl: 0.12, w: one(s + 'w') }
		);
		for (let q = 0; q < 4; q++) {
			const o = add(W, [0, -0.086, 0.018 + (q - 1.5) * 0.0185]),
				k = L ? 0.75 : 1;
			b.loft(
				[
					o,
					add(o, [-x * 0.01 * k, -0.03, 0.003]),
					add(o, [-x * 0.034 * k, -0.038, 0.004]),
					add(o, [-x * 0.05 * k, -0.02 - 0.02 * (1 - k), 0.003])
				],
				[0.0105, 0.01, 0.0092, 0.007],
				undefined,
				{ up: [0, 0, 1], n: 7, m: 7, col: GF, sm: L, w: one(s + 'w') }
			);
		}
		b.loft(
			[add(W, [-x * 0.004, -0.028, 0.036]), add(W, [-x * 0.018, -0.06, 0.054]), add(W, [-x * 0.036, -0.088, 0.046])],
			[0.012, 0.011, 0.008],
			undefined,
			{ up: [1, 0, 0], n: 6, m: 7, col: GF, sm: L, w: one(s + 'w') }
		);
	}
	const tw = u => {
		const k = sst(0.18, 0.42, u);
		return [BI.pel, 1 - k, BI.che, k];
	};
	b.loft(
		[
			[0, 0.87, 0],
			[0, 0.95, 0],
			[0, 1.08, 0],
			[0, 1.24, 0],
			[0, 1.36, 0],
			[0, 1.43, -0.004],
			[0, 1.48, -0.01]
		],
		[0.125, 0.142, 0.12, 0.146, 0.15, 0.09, 0.056],
		[0.098, 0.108, 0.092, 0.112, 0.1, 0.074, 0.056],
		{ up: [0, 0, 1], n: 20, m: 20, col: u => (Math.abs(Math.sin(u * 46)) > 0.86 ? SUI2 : SUI), w: tw }
	);
	// cappotto senza maniche: aperto davanti, bordo ocra, bavero alto
	const CP = [
			[0, 0.955, 0],
			[0, 1.06, 0],
			[0, 1.21, 0],
			[0, 1.325, 0],
			[0, 1.395, -0.004],
			[0, 1.44, -0.012],
			[0, 1.465, -0.014]
		],
		CX = [0.158, 0.142, 0.163, 0.177, 0.156, 0.106, 0.078],
		CZ = [0.126, 0.11, 0.127, 0.116, 0.1, 0.084, 0.07];
	const open = (u, a) => {
		const d = Math.abs(angDiff(Math.PI / 2, a)),
			w = lerp(0.15, 0.5, u * u);
		return d < w ? 0 : 2;
	};
	b.loft(CP, CX, CZ, {
		up: [0, 0, 1],
		n: 28,
		m: 60,
		cap: false,
		shape: (u, a) => (open(u, a) ? 1 : 0.905) * (1 + 0.012 * Math.sin(u * 24 + a * 5) + 0.01 * Math.sin(a * 9 - u * 13)),
		col: (u, a) => {
			const o = open(u, a);
			if (!o) return SUI;
			const s = Math.abs(Math.abs(angDiff(-Math.PI / 2, a)) - 0.62 - 0.25 * u);
			return s < 0.05
				? mul(IND2, 0.8)
				: mix3(IND, IND2, clamp(0.35 + 0.5 * Math.sin(u * 17 + a * 4) * Math.sin(a * 7 + 2), 0, 1));
		},
		gl: 0.03,
		w: tw
	});
	for (const x of [-1, 1]) {
		const P = [],
			Y = catmull(CP, 23);
		for (let i = 0; i <= 21; i++) {
			const u = i / 22,
				a = Math.PI / 2 + x * lerp(0.17, 0.54, u * u);
			P.push([Math.cos(a) * (interp(CX, u) + 0.002), Y[i][1], Y[i][2] + Math.sin(a) * (interp(CZ, u) + 0.002)]);
		}
		b.loft(P, 0.0085, 0.0085, { up: [0, 0, 1], n: 30, m: 7, col: OCH, gl: 0.1, w: u => tw(u) });
	}
	for (const [y, q, h, c] of [
		[1.462, 0.079, 0.034, 0],
		[1.505, 0.088, 0.036, 1]
	])
		ring(
			[0, y, -0.012],
			q,
			q * 0.95,
			0.0075,
			h,
			(u, a) => (u < 0.02 || u > 0.98 || (c && Math.sin(a) > 0.9) ? OCH : mix3(IND, IND2, 0.5 + 0.5 * Math.sin(u * 23))),
			one('nec'),
			{ a0: Math.PI / 2 + 0.62, a1: Math.PI / 2 + TAU - 0.62, n: 30, m: 12, cap: true, gl: 0.03 }
		);
	ring([0, 0.985, 0], 0.163, 0.132, 0.009, 0.025, CUO, one('pel'));
	ring([0, 0.955, 0], 0.176, 0.146, 0.007, 0.015, mul(CUO, 1.4), one('pel'), { y: a => -0.04 * Math.cos(a) });
	ring([0, 1.2, 0], 0.18, 0.138, 0.007, 0.02, mul(CUO, 1.25), one('che'), { y: a => 0.175 * Math.cos(a), n: 36 });
	box([0.15, 0.945, -0.075], [0.04, 0.046, 0.03], CUO, one('pel'));
	box([0.085, 0.95, -0.125], [0.036, 0.04, 0.026], mul(CUO, 1.3), one('pel'));
	box([-0.118, 0.95, -0.108], [0.044, 0.036, 0.028], CUO, one('pel'));
	// testa
	const H = [0, 1.612, 0.018],
		h1 = one('hea'),
		SK = PELLE;
	b.loft(
		[
			[0, 1.43, -0.012],
			[0, 1.5, -0.002],
			[0, 1.57, 0.004]
		],
		[0.054, 0.047, 0.05],
		undefined,
		{ up: [0, 0, 1], n: 6, m: 12, col: SK, sm: 1, w: u => [BI.nec, 1 - u, BI.hea, u] }
	);
	head(b, H, h1);
	for (const x of [-1, 1]) {
		// orecchio: conca scura, bordo, lobo
		const e = q => add(H, [x * q[0], q[1], q[2]]);
		b.ball(e([0.0735, -0.004, -0.004]), [0.007, 0.024, 0.016], { m: 10, col: mul(SK, 0.72), sm: 1, w: h1 });
		b.loft(
			[
				[0.073, -0.016, 0.012],
				[0.079, 0.012, 0.014],
				[0.0835, 0.03, -0.002],
				[0.085, 0.022, -0.02],
				[0.082, -0.004, -0.021],
				[0.076, -0.026, -0.008],
				[0.073, -0.034, 0.004]
			].map(e),
			[0.003, 0.0046, 0.0052, 0.0054, 0.005, 0.0058, 0.004],
			undefined,
			{ up: [1, 0, 0], n: 20, m: 7, col: mul(SK, 0.96), sm: 1, w: h1 }
		);
	}
	// capelli: corti ai lati, sopra ciocche lunghe buttate indietro dal vento
	const HA = [0.016, 0.012, 0.011],
		HB = [0.15, 0.08, 0.042],
		C0 = add(H, [0, 0.01, -0.012]),
		RX = [0.077, 0.102, 0.094],
		out = p => {
			const d = sub(p, C0),
				l = Math.hypot(d[0] / RX[0], d[1] / RX[1], d[2] / RX[2]);
			return l < 1.02 ? mad(C0, d, 1.02 / l) : p;
		};
	const lock = (P, r0, k) =>
		b.loft(P, [r0 * 0.8, r0, r0 * 0.9, r0 * 0.55, 0.0006], [r0 * 0.45, r0 * 0.55, r0 * 0.5, r0 * 0.3, 0.0006], {
			n: 8,
			m: 5,
			col: u => mix3(HA, HB, k * u * u),
			gl: 0.08,
			w: h1,
			cap: false,
			sm: 2,
			nc: add(H, [0, -0.05, 0.01])
		});
	b.ball(C0, [0.0765, 0.1015, 0.0935], { m: 20, col: mul(HA, 0.8), w: h1, sm: 2, nc: H });
	for (let i = 0; i < 900; i++) {
		const d = nrm([r() - 0.5, r() - 0.5, r() - 0.5].map(v => v * 2));
		if (d[2] > 0.55 || d[1] < -0.48 + 0.85 * Math.max(0, d[2] + 0.15) || d[1] > 0.62) continue;
		const o = add(C0, [d[0] * 0.076, d[1] * 0.101, d[2] * 0.093]),
			t = nrm(add(mul(d, 0.55), [(r() - 0.5) * 0.3, -0.75, -0.55])),
			l = 0.016 + 0.016 * r() * sst(0.5, -0.6, d[2]);
		b.loft([o, mad(o, t, l * 0.5), out(mad(o, t, l))], [0.0046, 0.004, 0.0006], undefined, {
			m: 4,
			col: u => mix3(mul(HA, 0.8), HB, 0.25 * u),
			w: h1,
			sm: 2,
			cap: false,
			nc: H
		});
	}
	for (let i = 0; i < 520; i++) {
		const d = nrm([(r() - 0.5) * 1.7, 0.25 + r(), (r() - 0.5) * 2.1]);
		if (d[1] < 0.3 + 0.3 * Math.abs(d[0]) || d[2] > 0.72) continue;
		const fr = sst(-0.6, 0.7, d[2]),
			L = lerp(0.07, 0.135, fr) * (0.7 + 0.6 * r()),
			side = d[0] * 0.55 + (r() - 0.5) * 0.45,
			P = [add(C0, [d[0] * 0.075, d[1] * 0.1, d[2] * 0.092])];
		let g = nrm(add(mul(d, 0.7), [side * 0.45, 0.2, -0.12 - 0.45 * (1 - fr)]));
		for (let k = 1; k < 5; k++) {
			P.push(out(mad(P[k - 1], g, L / 4)));
			g = nrm(add(g, [side * 0.16, -0.2 - 0.16 * k * (1 - fr * 0.4), -0.62]));
		}
		lock(P, 0.0088 + 0.0055 * r(), 0.35 + 0.65 * r());
	}
	for (const [x, dx, l] of [
		[0.03, 0.03, 0.062],
		[0.046, 0.022, 0.08],
		[0.012, 0.022, 0.048],
		[-0.02, -0.018, 0.04],
		[-0.04, -0.026, 0.058],
		[0.056, 0.012, 0.066]
	]) {
		const o = add(H, [x, 0.092, 0.06]);
		lock(
			[
				o,
				add(o, [dx * 0.3, 0.022, 0.022]),
				add(o, [dx * 0.8, 0.008, 0.044]),
				add(o, [dx * 1.15, -l * 0.5, 0.048]),
				add(o, [dx * 1.35, -l, 0.036])
			],
			0.0085,
			0.9
		);
	}
	return b.geometry(true);
}

// ---- quello che di meccanico porta addosso: visore, manica, spina con l'anello, stivali
const ACC = { morsa: ARA, dardo: MAG, onda: CYA, molla: GIA, ali: [0.25, 1, 0.62], occhio: [1, 0.12, 0.08] };
function visor() {
	const b = new Tech(),
		H = [0, 0.082, 0.018],
		N = 12,
		at = (a, k, y) => [Math.sin(a) * 0.088 * k, H[1] + y, H[2] + Math.cos(a) * 0.11 * k];
	for (let i = 0; i < N; i++) {
		const a = lerp(-1.42, 1.42, i / N),
			c = lerp(-1.42, 1.42, (i + 1) / N),
			hh = q => 0.024 - 0.011 * Math.pow(Math.abs(q) / 1.42, 2),
			dn = q => -0.016 + 0.012 * Math.pow(Math.abs(q) / 1.42, 1.5),
			ctr = [0, H[1], H[2]];
		b.quad(
			at(a, 1.03, dn(a) + 0.01),
			at(c, 1.03, dn(c) + 0.01),
			at(c, 1.05, hh(c) + 0.01),
			at(a, 1.05, hh(a) + 0.01),
			[0.03, 0.1, 0.14],
			NOEM,
			ctr
		);
		b.beam(at(a, 1.05, hh(a) + 0.012), at(c, 1.05, hh(c) + 0.012), 0.01, 0.009, WHI);
		b.beam(at(a, 1.03, dn(a) + 0.008), at(c, 1.03, dn(c) + 0.008), 0.008, 0.006, PET);
		if (Math.abs(a + c) < 2.1)
			b.beam(
				at(a, 1.075, lerp(dn(a), hh(a), 0.46) + 0.01),
				at(c, 1.075, lerp(dn(c), hh(c), 0.46) + 0.01),
				0.004,
				0.0065,
				[0.02, 0.1, 0.12],
				em(CYA, 7)
			);
	}
	for (const s of [-1, 1]) {
		b.tube([s * 0.078, H[1] + 0.012, H[2] + 0.008], [s * 0.096, H[1] + 0.012, H[2] + 0.004], 0.024, 0.02, 8, s < 0 ? YEL : WHI);
		b.tube([s * 0.094, H[1] + 0.012, H[2] + 0.004], [s * 0.099, H[1] + 0.012, H[2] + 0.004], 0.01, 0.01, 6, INK, em(CYA, 5));
		b.beam([s * 0.088, H[1] + 0.014, H[2] - 0.012], [s * 0.06, H[1] + 0.02, H[2] - 0.092], 0.006, 0.016, INK);
	}
	b.slab(
		[
			[0, 0],
			[0.05, 0.062],
			[0.034, 0.066],
			[-0.018, 0.012]
		],
		[-0.1, H[1] + 0.02, H[2] - 0.012],
		[0, 0, -1],
		[0, 1, 0],
		[1, 0, 0],
		0.006,
		YEL,
		NOEM,
		0.1
	);
	return b.geometry();
}
function eyepiece() {
	const b = new Tech(),
		c = [0.04, 0.106, 0.118],
		d = nrm([0.3, 0, 1]);
	b.tube(c, mad(c, d, 0.034), 0.031, 0.027, 8, RED);
	b.tube(mad(c, d, 0.03), mad(c, d, 0.04), 0.02, 0.02, 8, [0.1, 0.02, 0.02], em([1, 0.25, 0.05], 6));
	b.beam([0.07, 0.118, 0.092], [0.092, 0.15, 0.01], 0.01, 0.01, INK);
	return b.geometry();
}
function sleeveA() {
	// spalla e braccio destro, spazio dell'osso Ra
	const b = new Tech(),
		E = [-0.032, -0.26, -0.01],
		at = u => mul(E, u);
	b.tube(at(0.2), at(0.86), 0.061, 0.053, 8, PET, NOEM, 0.39);
	for (const u of [0.3, 0.56, 0.8])
		b.tube(at(u), at(u + 0.055), 0.065 - u * 0.008, 0.064 - u * 0.008, 8, u === 0.56 ? YEL : INK, NOEM, 0.39);
	for (let i = 0; i < 3; i++) {
		const g = 0.95 - i * 0.62,
			n = [-Math.cos(g), Math.sin(g), 0],
			y = [-Math.sin(g), -Math.cos(g), 0],
			c = mad([-0.004, -0.004, 0], n, 0.07 + i * 0.01);
		b.slab(
			[
				[-0.078 + i * 0.006, -0.04],
				[0.078 - i * 0.006, -0.04],
				[0.086 - i * 0.008, 0.012],
				[0.052, 0.05],
				[-0.052, 0.05],
				[-0.086 + i * 0.008, 0.012]
			],
			c,
			[0, 0, 1],
			y,
			n,
			0.014,
			i === 1 ? PET : WHI,
			NOEM,
			0.1
		);
		if (i === 0) b.slab(rect(-0.04, -0.01, 0.04, 0.01), mad(c, n, 0.009), [0, 0, 1], y, n, 0.004, INK, em(CYA, 5));
	}
	b.beam([-0.072, -0.075, 0.03], add(at(0.8), [-0.05, 0, 0.026]), 0.01, 0.012, WHI);
	b.beam([-0.076, -0.08, 0], add(at(0.84), [-0.056, 0, 0]), 0.007, 0.012, [0.02, 0.1, 0.12], em(CYA, 6));
	b.beam([-0.072, -0.075, -0.03], add(at(0.8), [-0.05, 0, -0.026]), 0.01, 0.012, WHI);
	b.tube(add(E, [-0.062, 0, 0]), add(E, [0.05, 0, 0]), 0.04, 0.04, 8, INK);
	b.tube(add(E, [-0.074, 0, 0]), add(E, [-0.058, 0, 0]), 0.03, 0.036, 8, YEL);
	return b.geometry();
}
function sleeveF() {
	// avambraccio con la ghiera a cui si agganciano le armi, spazio dell'osso Rf
	const b = new Tech(),
		W = [-0.012, -0.24, 0.03],
		at = u => mul(W, u),
		T = nrm(W),
		X = nrm(crs([0, 0, 1], T));
	b.tube(at(0.14), at(0.82), 0.06, 0.046, 6, WHI, NOEM, 0.52);
	b.tube(at(0.2), at(0.3), 0.064, 0.062, 6, INK, NOEM, 0.52);
	const o = mad(at(0.48), [-1, 0, 0], 0.056);
	b.slab(
		[
			[-0.08, -0.026],
			[0.062, -0.022],
			[0.086, 0],
			[0.062, 0.022],
			[-0.08, 0.026]
		],
		o,
		T,
		[0, 0, 1],
		[-1, 0, 0],
		0.016,
		PET,
		NOEM,
		0.12
	);
	for (const z of [-0.011, 0.011])
		b.beam(
			add(mad(o, T, -0.062), [-0.01, 0, z]),
			add(mad(o, T, 0.05), [-0.01, 0, z]),
			0.005,
			0.006,
			[0.02, 0.1, 0.12],
			em(CYA, 6)
		);
	b.slab(
		[
			[-0.02, 0],
			[0.05, 0],
			[0.02, 0.052],
			[-0.035, 0.06]
		],
		add(at(0.12), [-0.04, 0, -0.036]),
		T,
		[-0.35, 0, -0.94],
		nrm(crs(T, [-0.35, 0, -0.94])),
		0.008,
		RED,
		NOEM,
		0.1
	);
	b.tube(at(0.84), at(0.93), 0.05, 0.05, 8, YEL, NOEM, 0.39);
	b.tube(at(0.93), at(0.97), 0.042, 0.04, 8, INK, em(CYA, 4), 0.39);
	return b.geometry();
}
function sleeveH() {
	const b = new Tech();
	b.slab(
		[
			[-0.034, 0.004],
			[0.034, 0.004],
			[0.042, -0.05],
			[0.03, -0.084],
			[-0.03, -0.084],
			[-0.042, -0.05]
		],
		[-0.029, 0, 0.01],
		[0, 0, 1],
		[0, 1, 0],
		[-1, 0, 0],
		0.01,
		WHI,
		NOEM,
		0.14
	);
	b.slab(
		[
			[-0.014, -0.018],
			[0.014, -0.018],
			[0.01, -0.056],
			[-0.01, -0.056]
		],
		[-0.036, 0, 0.01],
		[0, 0, 1],
		[0, 1, 0],
		[-1, 0, 0],
		0.005,
		INK,
		em(CYA, 5)
	);
	for (let q = 0; q < 4; q++)
		b.beam([-0.018, -0.088, 0.018 + (q - 1.5) * 0.0185], [-0.01, -0.116, 0.021 + (q - 1.5) * 0.0185], 0.012, 0.01, PET);
	return b.geometry();
}
function bootGeo() {
	// stivale magnetico, spazio dell'osso del piede
	const b = new Tech(),
		X = [1, 0, 0],
		Y = [0, 1, 0],
		Z = [0, 0, 1],
		P = (p, th, c, e, bv = 0.1, x = 0) => b.slab(p, [x, 0, 0], Z, Y, X, th, c, e, bv);
	P(
		[
			[-0.082, -0.088],
			[0.165, -0.088],
			[0.206, -0.072],
			[0.196, -0.06],
			[-0.084, -0.06]
		],
		0.098,
		INK
	);
	P(
		[
			[-0.078, -0.062],
			[0.186, -0.062],
			[0.186, -0.04],
			[0.128, -0.006],
			[0.066, 0.022],
			[0.05, 0.082],
			[-0.056, 0.086],
			[-0.074, 0.01]
		],
		0.088,
		PET,
		NOEM,
		0.12
	);
	P(
		[
			[0.09, -0.06],
			[0.198, -0.06],
			[0.19, -0.036],
			[0.134, -0.004],
			[0.092, 0.012]
		],
		0.096,
		WHI,
		NOEM,
		0.1
	);
	P(
		[
			[-0.086, -0.06],
			[-0.03, -0.06],
			[-0.04, 0.02],
			[-0.08, 0.03]
		],
		0.096,
		WHI,
		NOEM,
		0.1
	);
	for (const s of [-1, 1]) {
		b.beam([s * 0.051, -0.074, -0.07], [s * 0.051, -0.074, 0.15], 0.006, 0.01, [0.02, 0.1, 0.12], em(CYA, 6));
		b.slab(
			[
				[-0.02, -0.02],
				[0.022, -0.02],
				[0.012, 0.022],
				[-0.012, 0.022]
			],
			[s * 0.046, 0.034, 0],
			Z,
			Y,
			X,
			0.01,
			YEL,
			NOEM,
			0.1
		);
	}
	b.slab(rect(-0.05, -0.016, 0.05, 0.016), [0, 0.01, 0.08], X, nrm([0, 0.8, -0.6]), nrm([0, 0.6, 0.8]), 0.01, INK);
	return b.geometry();
}
function shin(s) {
	const b = new Tech(),
		A = [0.005 * s, -0.41, -0.035],
		at = u => mul(A, u),
		X = [1, 0, 0];
	b.tube(at(0.52), at(0.96), 0.068, 0.058, 6, PET, NOEM, 0.52);
	b.tube(at(0.5), at(0.56), 0.073, 0.072, 6, INK, NOEM, 0.52);
	const n = nrm([0, 0.08, 1]),
		y = nrm(crs(n, X));
	b.slab(
		[
			[-0.044, 0.15],
			[0.044, 0.15],
			[0.054, 0.07],
			[0.036, -0.105],
			[-0.036, -0.105],
			[-0.054, 0.07]
		],
		add(at(0.6), [0, 0, 0.068]),
		X,
		mul(y, 1),
		n,
		0.014,
		WHI,
		NOEM,
		0.12
	);
	b.slab(
		[
			[-0.01, 0.09],
			[0.01, 0.09],
			[0.006, -0.06],
			[-0.006, -0.06]
		],
		add(at(0.6), [0, 0, 0.078]),
		X,
		y,
		n,
		0.006,
		INK,
		em(CYA, 5)
	);
	b.slab(
		[
			[-0.034, -0.03],
			[0.034, -0.03],
			[0.042, 0.016],
			[0, 0.048],
			[-0.042, 0.016]
		],
		[0, 0.004, 0.074],
		X,
		[0, 1, 0],
		[0, 0, 1],
		0.018,
		s > 0 ? WHI : YEL,
		NOEM,
		0.14
	);
	return b.geometry();
}
function buckle() {
	const b = new Tech();
	b.slab(
		[
			[-0.034, -0.024],
			[0.034, -0.024],
			[0.044, 0],
			[0.034, 0.024],
			[-0.034, 0.024],
			[-0.044, 0]
		],
		[0, 0.035, 0.142],
		[1, 0, 0],
		[0, 1, 0],
		[0, 0, 1],
		0.014,
		WHI,
		NOEM,
		0.12
	);
	b.slab(rect(-0.016, -0.007, 0.016, 0.007), [0, 0.035, 0.151], [1, 0, 0], [0, 1, 0], [0, 0, 1], 0.005, INK, em(CYA, 5));
	return b.geometry();
}
const RC = [0, 0.185, -0.15]; // centro dell'anello sulla schiena, spazio del petto
function spine() {
	const b = new Tech(),
		n = [0, 0, -1];
	b.tube(add(RC, [0, 0, 0.03]), add(RC, [0, 0, -0.018]), 0.058, 0.05, 8, PET, NOEM, 0.39);
	b.tube(add(RC, [0, 0, -0.016]), add(RC, [0, 0, -0.028]), 0.034, 0.03, 6, YEL);
	b.tube(add(RC, [0, 0, -0.026]), add(RC, [0, 0, -0.032]), 0.016, 0.016, 6, INK, em(CYA, 7));
	for (let i = 0; i < 3; i++) {
		const a = Math.PI / 2 + (i * TAU) / 3,
			d = [Math.cos(a), Math.sin(a), 0];
		b.beam(mad(RC, d, 0.04), mad(RC, d, 0.118), 0.014, 0.012, INK);
	}
	for (const [y, z, w] of [
		[0.02, -0.14, 1],
		[-0.045, -0.128, 0.92],
		[-0.108, -0.122, 0.84],
		[-0.166, -0.126, 0.76]
	]) {
		b.slab(
			[
				[-0.034 * w, -0.026],
				[0.034 * w, -0.026],
				[0.046 * w, 0.008],
				[0.02 * w, 0.028],
				[-0.02 * w, 0.028],
				[-0.046 * w, 0.008]
			],
			[0, y, z],
			[1, 0, 0],
			[0, 1, 0],
			n,
			0.024,
			WHI,
			NOEM,
			0.14
		);
		b.slab(rect(-0.007, -0.016, 0.007, 0.014), [0, y, z - 0.013], [1, 0, 0], [0, 1, 0], n, 0.004, INK, em(CYA, 5));
	}
	b.cable([add(RC, [-0.04, 0.02, -0.004]), add(RC, [-0.11, 0.062, 0.012]), [-0.152, 0.268, -0.06]], 0.009, INK, 9, 5);
	b.cable([add(RC, [-0.044, -0.006, -0.004]), add(RC, [-0.118, 0.03, 0.01]), [-0.166, 0.24, -0.056]], 0.007, RED, 9, 5);
	return b.geometry();
}
function arcGeo(i, c) {
	const b = new Tech(),
		a0 = Math.PI / 2 - ((i + 0.5) * TAU) / 6 + 0.07,
		a1 = a0 + TAU / 6 - 0.14,
		n = 4,
		p = (u, q) => {
			const a = lerp(a0, a1, u);
			return add(RC, [Math.cos(a) * q, Math.sin(a) * q, -0.012]);
		};
	for (let k = 0; k < n; k++) {
		b.beam(p(k / n, 0.124), p((k + 1) / n, 0.124), 0.022, 0.022, c ? PET : MET, NOEM, k === 0 || k === n - 1);
		b.beam(
			add(p(k / n, 0.124), [0, 0, -0.013]),
			add(p((k + 1) / n, 0.124), [0, 0, -0.013]),
			0.008,
			0.012,
			INK,
			c ? em(c, 7) : NOEM
		);
	}
	return b.geometry();
}
function bladeGeo(lv) {
	// la lama cresce: rottame, poi dente, poi tenaglia
	const b = new Tech(),
		o = [0, -0.05, 0.02],
		D = nrm([0, -0.72, 0.69]),
		E = nrm([0, 0.69, 0.72]),
		X = [1, 0, 0];
	b.tube(mad(o, D, -0.1), mad(o, D, 0.1), 0.017, 0.017, 6, INK);
	for (let i = 0; i < 3; i++) b.tube(mad(o, D, -0.07 + i * 0.055), mad(o, D, -0.055 + i * 0.055), 0.021, 0.021, 6, RED);
	b.slab(rect(0.1, -0.06, 0.13, 0.06), o, D, E, X, 0.035, YEL, NOEM, 0.1);
	if (lv === 0)
		b.slab(
			[
				[0.13, -0.032],
				[0.55, -0.04],
				[0.68, -0.07],
				[0.8, -0.03],
				[0.7, 0.036],
				[0.13, 0.026]
			],
			o,
			D,
			E,
			X,
			0.013,
			WHI,
			NOEM,
			0.25
		);
	if (lv === 1) {
		b.slab(
			[
				[0.13, -0.034],
				[0.6, -0.044],
				[0.74, -0.09],
				[0.9, -0.04],
				[0.78, 0.044],
				[0.13, 0.03]
			],
			o,
			D,
			E,
			X,
			0.016,
			WHI,
			NOEM,
			0.25
		);
		b.slab(
			[
				[0.16, -0.022],
				[0.6, -0.026],
				[0.68, 0.02],
				[0.16, 0.016]
			],
			o,
			D,
			E,
			X,
			0.022,
			PET
		);
		for (let i = 0; i < 4; i++)
			b.slab(
				[
					[0.22 + i * 0.12, 0.028],
					[0.31 + i * 0.12, 0.032],
					[0.25 + i * 0.12, 0.066]
				],
				o,
				D,
				E,
				X,
				0.016,
				INK
			);
		b.beam(mad(mad(o, D, 0.16), E, -0.04), mad(mad(o, D, 0.62), E, -0.05), 0.01, 0.008, [0.02, 0.1, 0.12], em(CYA, 6));
	}
	if (lv === 2)
		for (const s of [-1, 1]) {
			b.slab(
				[
					[0.13, s * 0.012],
					[0.62, s * 0.055],
					[0.84, s * 0.03],
					[1.02, s * -0.012],
					[0.86, s * 0.095],
					[0.6, s * 0.115],
					[0.13, s * 0.055]
				],
				o,
				D,
				E,
				X,
				0.02,
				s > 0 ? YEL : WHI,
				NOEM,
				0.2
			);
			b.beam(
				mad(mad(o, D, 0.18), E, s * 0.02),
				mad(mad(o, D, 0.8), E, s * 0.038),
				0.01,
				0.01,
				[0.1, 0.02, 0.05],
				em(s > 0 ? MAG : CYA, 7)
			);
			for (let i = 0; i < 4; i++)
				b.slab(
					[
						[0.3 + i * 0.12, s * 0.03],
						[0.38 + i * 0.12, s * 0.036],
						[0.35 + i * 0.12, s * -0.002]
					],
					o,
					D,
					E,
					X,
					0.018,
					INK
				);
		}
	return b.geometry();
}
function launcherGeo() {
	const b = new Tech(),
		a = [0.05, -0.02, 0],
		d = [0, -1, 0];
	b.slab(rect(-0.1, -0.045, 0.16, 0.045), a, d, [0, 0, 1], [1, 0, 0], 0.04, YEL, NOEM, 0.12);
	b.tube([0.085, 0.02, 0], [0.085, -0.18, 0], 0.02, 0.02, 6, PET);
	b.tube([0.085, -0.17, 0], [0.085, -0.2, 0], 0.014, 0.01, 6, [0.1, 0.02, 0.05], em(MAG, 6));
	return b.geometry();
}
function rattleBelt() {
	const b = new Tech();
	for (let i = 0; i < 5; i++) {
		const y = -0.02 - i * 0.042,
			r = 0.042 - i * 0.005;
		b.tube([-0.212, y, -0.02], [-0.212, y - 0.03, -0.02], r, r * 0.86, 6, i % 2 ? WHI : YEL);
		b.tube([-0.212, y - 0.029, -0.02], [-0.212, y - 0.042, -0.02], r * 0.6, r * 0.6, 6, [0.02, 0.1, 0.12], em(CYA, 4));
	}
	return b.geometry();
}
function springGeo() {
	const b = new Tech();
	for (let i = 0; i < 3; i++) b.tube([0, 0.1 - i * 0.045, 0], [0, 0.075 - i * 0.045, 0], 0.08, 0.08, 8, i === 1 ? YEL : PET);
	b.beam([0, 0.11, -0.085], [0, -0.04, -0.085], 0.02, 0.02, [0.02, 0.1, 0.12], em(CYA, 5));
	return b.geometry();
}
function wingGeo(s) {
	const b = new Tech();
	for (let i = 0; i < 6; i++) {
		const u = i / 5,
			a = lerp(0.35, -1.05, u),
			L = lerp(1.25, 0.62, u),
			d = [s * Math.cos(a), Math.sin(a), -0.1],
			q = nrm([s * -Math.sin(a), Math.cos(a), 0]),
			o = [s * (0.03 + u * 0.02), -u * 0.16, 0];
		b.slab(
			[
				[0.05, -0.035],
				[L * 0.75, -0.055],
				[L, 0.0],
				[L * 0.78, 0.052],
				[0.05, 0.035]
			],
			o,
			nrm(d),
			q,
			nrm(crs(nrm(d), q)),
			0.01,
			[YEL, WHI, PET][i % 3],
			NOEM,
			0.1
		);
	}
	b.beam([0, 0.03, 0], [s * 1.05, 0.42, -0.1], 0.035, 0.035, INK);
	b.beam([s * 0.1, 0.09, 0.0], [s * 1.0, 0.43, -0.095], 0.012, 0.05, [0.02, 0.1, 0.12], em(CYA, 5));
	return b.geometry();
}
function packGeo() {
	const b = new Tech();
	for (const q of [-1, 1]) {
		b.slab(
			[
				[-0.03, -0.04],
				[0.03, -0.04],
				[0.04, 0.02],
				[0, 0.05],
				[-0.04, 0.02]
			],
			add(RC, [q * 0.066, 0, -0.036]),
			[1, 0, 0],
			[0, 1, 0],
			[0, 0, 1],
			0.03,
			YEL,
			NOEM,
			0.12
		);
		b.slab(
			rect(-0.008, -0.026, 0.008, 0.026),
			add(RC, [q * 0.066, 0, -0.054]),
			[1, 0, 0],
			[0, 1, 0],
			[0, 0, 1],
			0.006,
			INK,
			em(ACC.ali, 5)
		);
	}
	return b.geometry();
}

function boardGeo() {
	// un po' skateboard, un po' sci: avanti e +z
	const b = new Tech(),
		o = (x, y, z) => [-y, z, -x],
		X = [0, 0, -1],
		Y = [-1, 0, 0],
		Z = [0, 1, 0],
		c = o(0, 0, 0.118),
		dk = [
			[-0.8, -0.06],
			[-0.74, -0.125],
			[-0.55, -0.165],
			[0.5, -0.175],
			[0.66, -0.15],
			[0.78, -0.1],
			[0.78, 0.1],
			[0.66, 0.15],
			[0.5, 0.175],
			[-0.55, 0.165],
			[-0.74, 0.125],
			[-0.8, 0.06]
		];
	b.slab(dk, c, X, Y, Z, 0.034, YEL, NOEM, 0.03);
	b.slab(
		dk.map(([x, y]) => [x * 0.93, y * 0.62]),
		mad(c, Z, 0.018),
		X,
		Y,
		Z,
		0.008,
		PET
	);
	for (const [x, k] of [
		[-0.12, RED],
		[-0.02, WHI]
	])
		b.slab(
			[
				[x - 0.03, -0.1],
				[x + 0.03, -0.1],
				[x + 0.1, 0.1],
				[x + 0.04, 0.1]
			],
			mad(c, Z, 0.025),
			X,
			Y,
			Z,
			0.006,
			k
		);
	for (const x of [-0.6, 0.56])
		b.slab(rect(x - 0.05, -0.075, x + 0.05, 0.075), mad(c, Z, 0.026), X, Y, Z, 0.01, [0.02, 0.1, 0.12], em(CYA, 3));
	for (const q of [-1, 1]) {
		const P = catmull(
			[
				[-0.99, q * 0.125, 0.2],
				[-0.93, q * 0.125, 0.095],
				[-0.82, q * 0.125, 0.03],
				[-0.55, q * 0.125, 0.012],
				[0.3, q * 0.125, 0.012],
				[0.78, q * 0.125, 0.016],
				[0.96, q * 0.125, 0.055]
			].map(p => o(...p)),
			16
		);
		for (let i = 0; i < 15; i++) {
			const w = interp([0.028, 0.055, 0.055, 0.055, 0.035], i / 14);
			b.beam(P[i], P[i + 1], w * 2, 0.02, i % 5 ? WHI : RED);
			b.beam(mad(P[i], Y, q * (w + 0.004)), mad(P[i + 1], Y, q * (w + 0.004)), 0.008, 0.022, [0.1, 0.02, 0.05], em(MAG, 5));
		}
		for (const x of [-0.42, 0.42]) {
			b.tube(o(x - 0.05, q * 0.125, 0.025), o(x, q * 0.09, 0.1), 0.022, 0.026, 6, INK);
			b.tube(o(x + 0.05, q * 0.125, 0.025), o(x, q * 0.09, 0.1), 0.022, 0.026, 6, INK);
		}
		b.tube(o(0.56, q * 0.085, 0.075), o(0.8, q * 0.085, 0.075), 0.05, 0.058, 8, PET);
		b.tube(o(0.785, q * 0.085, 0.075), o(0.825, q * 0.085, 0.075), 0.062, 0.062, 8, YEL);
		b.tube(o(0.81, q * 0.085, 0.075), o(0.835, q * 0.085, 0.075), 0.046, 0.046, 8, [0.02, 0.1, 0.12], em(CYA, 7));
		b.tube(o(-0.95, q * 0.125, 0.12), o(-0.76, q * 0.07, 0.125), 0.02, 0.024, 6, INK);
	}
	b.tube(o(-0.95, -0.125, 0.12), o(-0.95, 0.125, 0.12), 0.016, 0.016, 6, INK);
	return b.geometry();
}

// ---------------------------------------------------------------- stoffa: le due falde del cappotto
// Si calcolano attorno al ragazzo, non nel mondo: cosi la velocita della tavola non le puo stirare.
// Ogni punto ha una posizione di riposo e un limite oltre il quale non puo andare.
class Falde {
	constructor() {
		const nc = (this.nc = 9),
			nr = (this.nr = 7),
			n = 2 * nc * nr,
			fc = (this.fc = 34),
			fr = (this.fr = 17),
			m = 2 * fc * fr,
			C = new Uint8Array(m * 4),
			ix = [],
			uv = new Float32Array(m * 2);
		this.x = new Float32Array(n * 3);
		this.o = new Float32Array(n * 3);
		this.r = new Float32Array(n * 3);
		this.loc = [];
		this.dn = [];
		this.fresh = true;
		this.fp = new Float32Array(m * 3);
		for (let p = 0; p < 2; p++)
			for (let i = 0; i < nr; i++)
				for (let j = 0; j < nc; j++) {
					const s = p ? -1 : 1,
						a = lerp(Math.PI / 2 - 0.46, -Math.PI / 2 + 0.1, j / (nc - 1)),
						L = (lerp(0.4, 0.7, sst(0, 0.85, j / (nc - 1))) * i) / (nr - 1),
						d = [Math.cos(a) * s, 0, Math.sin(a)],
						k = 0.15 + 0.13 * Math.max(0, -Math.sin(a));
					this.loc.push([d[0] * 0.163 + d[0] * L * k, 0.028 - L * Math.sqrt(1 - k * k), d[2] * 0.133 + d[2] * L * k]);
					this.dn.push([L / (i || 1), d]);
				}
		for (let p = 0; p < 2; p++)
			for (let i = 0; i < fr; i++)
				for (let j = 0; j < fc; j++) {
					const k = (p * fr + i) * fc + j,
						u = i / (fr - 1),
						v = j / (fc - 1);
					let c = mix3(IND, IND2, clamp(0.4 + 0.5 * Math.sin(j * 1.9 + i * 0.7) * Math.sin(j * 0.6 + p), 0, 1));
					c = mix3(c, [0.22, 0.14, 0.085], 0.55 * sst(0.45, 1, u) * (0.6 + 0.4 * Math.sin(j * 2.3 + p) * Math.sin(j * 0.9 + 1)));
					if (u > 0.96 || v < 0.02 || v > 0.98) c = OCH;
					C.set([...c.map(q => Math.sqrt(q) * 255), 0], k * 4);
					uv.set([u, v], k * 2);
					if (i < fr - 1 && j < fc - 1) ix.push(k, k + 1, k + fc + 1, k, k + fc + 1, k + fc);
				}
		const g = (this.geo = new THREE.BufferGeometry());
		g.setAttribute('position', new THREE.BufferAttribute(this.fp, 3));
		g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(m * 3), 3));
		g.setAttribute('aC', new THREE.BufferAttribute(C, 4, true));
		g.setAttribute('aU', new THREE.BufferAttribute(uv, 2));
		g.setIndex(ix);
	}
	step(dt, t, M, org, caps, wind) {
		// M: matrice del bacino, org: centro (il ragazzo), wind: aria che lo investe
		const { nc, nr, x, o, r, loc, dn } = this,
			N = loc.length,
			e = M.elements,
			wl = Math.hypot(...wind),
			wk = wl > 18 ? 18 / wl : 1,
			w = mul(wind, wk),
			ws = Math.min(wl, 24);
		for (let k = 0; k < N; k++) {
			const l = loc[k],
				q = k * 3;
			r[q] = e[0] * l[0] + e[4] * l[1] + e[8] * l[2] + e[12] - org[0];
			r[q + 1] = e[1] * l[0] + e[5] * l[1] + e[9] * l[2] + e[13] - org[1];
			r[q + 2] = e[2] * l[0] + e[6] * l[1] + e[10] * l[2] + e[14] - org[2];
		}
		if (this.fresh) {
			x.set(r);
			o.set(r);
			this.fresh = false;
		}
		const h = Math.min(dt, 0.04) / 2,
			fl = 0.25 + 0.34 * ws,
			fq = 7 + 0.5 * ws;
		for (let q = 0; q < 2; q++) {
			for (let p = 0; p < 2; p++)
				for (let i = 0; i < nr; i++)
					for (let j = 0; j < nc; j++) {
						const c = (p * nr + i) * nc + j,
							k = c * 3;
						if (!i) {
							for (let s = 0; s < 3; s++) x[k + s] = o[k + s] = r[k + s];
							continue;
						}
						const u = i / (nr - 1),
							st = 1 - Math.exp(-lerp(22, 2.4, Math.pow(u, 0.5)) * h),
							nz = Math.sin(t * fq - i * 1.05 + j * 0.55 + p * 2.1) * fl * u,
							d = dn[c][1];
						for (let s = 0; s < 3; s++) {
							const v = clamp((x[k + s] - o[k + s]) / h, -9, 9),
								a = (s === 1 ? -9.8 : 0) + (w[s] - v) * 1.45 + (s === 0 ? d[0] : s === 2 ? d[2] : 0.3) * nz;
							o[k + s] = x[k + s];
							x[k + s] += (v * 0.995 + a * h) * h;
							x[k + s] += (r[k + s] - x[k + s]) * st;
						}
					}
			for (let it = 0; it < 4; it++) {
				for (let p = 0; p < 2; p++)
					for (let i = 1; i < nr; i++)
						for (let j = 0; j < nc; j++) {
							const c = (p * nr + i) * nc + j;
							this.link(c - nc, c, dn[c][0], dn[c][0], i === 1 ? 0 : 0.5);
							if (j) {
								const a = loc[c],
									b = loc[c - 1],
									L = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
								this.link(c - 1, c, L * 0.72, L * 1.1, 0.5);
							}
						}
				for (let c = 0; c < N; c++) {
					const i = ((c / nc) | 0) % nr,
						k = c * 3;
					if (!i) continue;
					for (const q of caps) {
						const a = q[0],
							b = q[1],
							bx = b[0] - a[0],
							by = b[1] - a[1],
							bz = b[2] - a[2],
							px = x[k] + org[0] - a[0],
							py = x[k + 1] + org[1] - a[1],
							pz = x[k + 2] + org[2] - a[2],
							f = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz), 0, 1),
							dx = px - bx * f,
							dy = py - by * f,
							dz = pz - bz * f,
							l = Math.hypot(dx, dy, dz) || 1e-6;
						if (l < q[2]) {
							const m = q[2] / l - 1;
							x[k] += dx * m;
							x[k + 1] += dy * m;
							x[k + 2] += dz * m;
						}
					}
					const dx = x[k] - r[k],
						dy = x[k + 1] - r[k + 1],
						dz = x[k + 2] - r[k + 2],
						l = Math.hypot(dx, dy, dz),
						m = 0.04 + lerp(0.26, 0.58, sst(3, 11, wl)) * Math.pow(i / (nr - 1), 1.15); // da fermo si gonfia poco
					if (l > m) {
						const f = m / l;
						x[k] = r[k] + dx * f;
						x[k + 1] = r[k + 1] + dy * f;
						x[k + 2] = r[k + 2] + dz * f;
					}
				}
			}
		}
		if (!isFinite(x[N * 3 - 1] + x[nc * 3])) {
			x.set(r);
			o.set(r);
		}
		for (let k = 0; k < N; k++) {
			const g = groundAt(x[k * 3] + org[0], x[k * 3 + 2] + org[2]) + 0.03 - org[1];
			if (x[k * 3 + 1] < g) x[k * 3 + 1] = g;
		}
		// superficie liscia
		const { fc, fr, fp } = this,
			W = f => {
				const g = 1 - f;
				return [
					(g * g * g) / 6,
					(3 * f * f * f - 6 * f * f + 4) / 6,
					(-3 * f * f * f + 3 * f * f + 3 * f + 1) / 6,
					(f * f * f) / 6
				];
			},
			mc = nc + 2,
			B = this.B || (this.B = new Float32Array((nr + 2) * mc * 3));
		for (let p = 0; p < 2; p++) {
			for (let i = 0; i < nr; i++) {
				const q = (i + 1) * mc * 3;
				for (let j = 0; j < nc * 3; j++) B[q + 3 + j] = x[(p * nr + i) * nc * 3 + j];
				for (let s = 0; s < 3; s++) {
					B[q + s] = 2 * B[q + 3 + s] - B[q + 6 + s];
					B[q + (mc - 1) * 3 + s] = 2 * B[q + (mc - 2) * 3 + s] - B[q + (mc - 3) * 3 + s];
				}
			}
			for (let j = 0; j < mc * 3; j++) {
				const l = mc * 3;
				B[j] = 2 * B[l + j] - B[2 * l + j];
				B[(nr + 1) * l + j] = 2 * B[nr * l + j] - B[(nr - 1) * l + j];
			}
			for (let i = 0; i < fr; i++) {
				const u = (i / (fr - 1)) * (nr - 1),
					i0 = Math.min(u | 0, nr - 2),
					wu = W(u - i0);
				for (let j = 0; j < fc; j++) {
					const v = (j / (fc - 1)) * (nc - 1),
						j0 = Math.min(v | 0, nc - 2),
						wv = W(v - j0),
						f = ((p * fr + i) * fc + j) * 3;
					let a = 0,
						b = 0,
						c = 0;
					for (let y = 0; y < 4; y++)
						for (let z = 0; z < 4; z++) {
							const w = wu[y] * wv[z],
								k = ((i0 + y) * mc + j0 + z) * 3;
							a += w * B[k];
							b += w * B[k + 1];
							c += w * B[k + 2];
						}
					fp[f] = a + org[0];
					fp[f + 1] = b + org[1];
					fp[f + 2] = c + org[2];
				}
			}
		}
		this.geo.attributes.position.needsUpdate = true;
		this.geo.computeVertexNormals();
	}
	link(a, b, lo, hi, w) {
		const x = this.x;
		a *= 3;
		b *= 3;
		const dx = x[b] - x[a],
			dy = x[b + 1] - x[a + 1],
			dz = x[b + 2] - x[a + 2],
			d = Math.hypot(dx, dy, dz) || 1e-6,
			L = d < lo ? lo : d > hi ? hi : d;
		if (L === d) return;
		const f = (d - L) / d;
		x[a] += dx * f * w;
		x[a + 1] += dy * f * w;
		x[a + 2] += dz * f * w;
		x[b] -= dx * f * (1 - w);
		x[b + 1] -= dy * f * (1 - w);
		x[b + 2] -= dz * f * (1 - w);
	}
}

// ---------------------------------------------------------------- il personaggio
const hero = {
	pos: new THREE.Vector3(),
	vel: new THREE.Vector3(),
	yaw: Math.PI,
	bones: {},
	ph: 0,
	hp: 100,
	max: 100,
	atk: null,
	dodge: 0,
	board: false,
	boardK: 0,
	air: 0,
	ground: true,
	glide: false,
	study: 0,
	hurt: 0,
	inv: 0,
	dead: 0,
	lean: 0,
	wingK: 0,
	T: {},
	slope: new THREE.Quaternion()
};
const _e = new THREE.Euler(),
	_q = new THREE.Quaternion(),
	_q2 = new THREE.Quaternion(),
	_v = new THREE.Vector3(),
	_v2 = new THREE.Vector3(),
	DOWN = new THREE.Vector3(0, -1, 0),
	UP = new THREE.Vector3(0, 1, 0);
function buildHero() {
	const o = (hero.obj = new THREE.Object3D()),
		t = (hero.tilt = new THREE.Object3D()),
		r = (hero.root = new THREE.Object3D());
	o.add(t);
	t.add(r);
	world.scene.add(o);
	for (const n of BN) {
		const [p, ...q] = BONES[n],
			b = new THREE.Bone();
		b.name = n;
		const pp = p ? BP(p) : [0, 0, 0];
		b.position.set(q[0] - pp[0], q[1] - pp[1], q[2] - pp[2]);
		(p ? hero.bones[p] : r).add(b);
		hero.bones[n] = b;
	}
	o.updateMatrixWorld(true);
	const sk = new THREE.SkinnedMesh(heroGeo(), natMat({ skin: true, bump: 420, hero: true }));
	sk.bind(new THREE.Skeleton(BN.map(n => hero.bones[n])), new THREE.Matrix4());
	sk.frustumCulled = false;
	sk.userData.cast = true;
	world.scene.add(sk);
	hero.skin = sk;
	ossa.chi.push(() => [sk.skeleton]);
	sk.userData.lite = lite(sk.geometry, 0.018); // per ombre e riflesso bastano meno triangoli
	const T = (g, p, vis = true) => {
		const m = new THREE.Mesh(g, toonMat({ line: 0.0045 }));
		m.visible = vis;
		m.frustumCulled = false;
		p.add(m);
		return m;
	};
	o.userData.cast = true;
	T(visor(), hero.bones.hea);
	T(sleeveA(), hero.bones.Ra);
	T(sleeveF(), hero.bones.Rf);
	T(sleeveH(), hero.bones.Rw);
	T(spine(), hero.bones.che);
	T(buckle(), hero.bones.pel);
	for (const q of ['L', 'R']) {
		T(bootGeo(), hero.bones[q + 'o']);
		T(shin(q === 'L' ? 1 : -1), hero.bones[q + 's']);
	}
	hero.arcs = Object.entries(ACC).map(([k, c], i) => ({
		k,
		off: T(arcGeo(i), hero.bones.che),
		on: T(arcGeo(i, c), hero.bones.che, false)
	}));
	hero.blades = [0, 1, 2].map(i => T(bladeGeo(i), hero.bones.Rw, i === 0));
	hero.boardM = T(boardGeo(), t, false);
	hero.mods = {
		occhio: [T(eyepiece(), hero.bones.hea, false)],
		dardo: [T(launcherGeo(), hero.bones.Lf, false)],
		onda: [T(rattleBelt(), hero.bones.pel, false)],
		molla: [T(springGeo(), hero.bones.Ls, false), T(springGeo(), hero.bones.Rs, false)],
		ali: [T(packGeo(), hero.bones.che, false)]
	};
	hero.mods.molla.forEach(m => m.position.set(0, -0.27, -0.01));
	hero.wings = [1, -1].map(s => {
		const w = T(wingGeo(s), hero.bones.che, false);
		w.position.set(s * 0.07, 0.16, -0.2);
		return w;
	});
	hero.coat = new Falde();
	{
		const m = (hero.coat.mesh = new THREE.Mesh(hero.coat.geo, natMat({ bump: 300, hero: true })));
		m.frustumCulled = false;
		m.userData.cast = true;
		world.scene.add(m);
	}
	// scia della lama
	const n = 14,
		g = new THREE.BufferGeometry(),
		ix = [];
	hero.sw = { n, P: [], pos: new Float32Array(n * 6), a: new Float32Array(n * 4) };
	for (let i = 0; i < n - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2);
	for (let i = 0; i < n; i++) {
		hero.sw.a[i * 4 + 1] = 0;
		hero.sw.a[i * 4 + 3] = 1;
	}
	g.setAttribute('position', new THREE.BufferAttribute(hero.sw.pos, 3));
	g.setAttribute('aA', new THREE.BufferAttribute(hero.sw.a, 2));
	g.setIndex(ix);
	hero.sw.g = g;
	hero.sw.m = new THREE.Mesh(
		g,
		new THREE.ShaderMaterial({
			transparent: true,
			depthWrite: false,
			side: THREE.DoubleSide,
			uniforms: { uK: { value: 0 } },
			vertexShader:
				'attribute vec2 aA;varying vec2 vA;void main(){vA=aA;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
			fragmentShader:
				'precision highp float;varying vec2 vA;uniform float uK;void main(){float a=vA.x,y=vA.y;float k=step(1.-a*1.02,y+.0);vec3 c=y>.93?vec3(.03,.035,.05):y>.62?vec3(1.):mix(vec3(.10,.85,1.),vec3(1.,.15,.5),uK);gl_FragColor=vec4(c,k*smoothstep(0.,.25,a)*(y>.62?.95:.55));}'
		})
	);
	hero.sw.m.frustumCulled = false;
	hero.sw.m.renderOrder = 65;
	world.scene.add(hero.sw.m);
	for (const b of BN) hero.T[b] = new THREE.Quaternion();
}
const setE = (n, x = 0, y = 0, z = 0) => hero.T[n].setFromEuler(_e.set(x, y, z));
const setD = (n, d) => hero.T[n].setFromUnitVectors(DOWN, _v.set(...nrm(d)));
const aimAz = (az, el) => [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)];

function poseHero(dt, t) {
	const h = hero,
		sp = Math.hypot(h.vel.x, h.vel.z),
		run = sst(3.2, 6.2, sp),
		mv = sst(0.15, 1.6, sp);
	let k = 15,
		drop = 0;
	h.boardK = damp(h.boardK, h.board && !(ride.wipe > 0.25) ? 1 : 0, 12, dt);
	const breath = Math.sin(t * 1.7) * 0.02;
	setE('nec');
	setE('hea', clamp(h.look || 0, -0.4, 0.4));
	setE('Lw');
	setE('Rw');
	if (h.dead) {
		setE('pel', -0.2);
		setE('che', 0.3);
		for (const s of ['L', 'R']) {
			const x = s === 'L' ? 1 : -1;
			setE(s + 'a', -0.4, 0, x * 0.9);
			setE(s + 'f', -0.6);
			setE(s + 't', -0.5, 0, x * 0.2);
			setE(s + 's', 1.0);
			setE(s + 'o', 0.4);
		}
		k = 5;
	} else if (h.board) {
		const r = ride,
			tk = !!r.tk,
			c = tk ? 1 : h.ground ? 0 : 0.35,
			l = clamp(h.lean, -1.7, 1.7),
			cr = clamp(sp / 34, 0, 1),
			jc = r.jc,
			dr = r.drift;
		drop = 0.2 + 0.09 * cr + c * 0.16 + h.land * 0.18 + jc * 0.2 + (dr ? 0.12 : 0);
		setE('pel', 0.18 + cr * 0.14 + c * 0.25 + jc * 0.22, 0, 0);
		setE('che', 0.3 + cr * 0.2 + c * 0.25 + jc * 0.18, 0.3, -0.1);
		setE('nec', -0.18, 0.45, 0);
		setE('hea', -0.16 - jc * 0.15, 0.62, 0);
		const kn = 0.72 + cr * 0.25 + c * 0.55 + h.land * 0.5 + jc * 0.55 + (dr ? 0.3 : 0);
		for (const s of ['L', 'R']) {
			const x = s === 'L' ? 1 : -1;
			setE(s + 't', -kn - 0.18, 0, x * 0.4);
			setE(s + 's', kn * 1.75);
			setE(s + 'o', -kn * 0.75 + 0.02, 0, -x * 0.4);
		}
		setD('La', [0.85, -0.1 + l * 0.2 + c * 0.4 - jc * 0.5, 0.42]);
		setE('Lf', -0.35);
		setD('Ra', [-0.8, 0.1 + l * 0.2 + c * 0.4 + jc * 0.4, 0.05 - jc * 0.4]);
		setE('Rf', -0.55);
		if (dr) {
			if (l > 0) {
				setD('La', [0.45, -0.8, 0.42]);
				setE('Lf', -0.05);
				setD('Ra', [-0.75, 0.55, -0.25]);
			} else {
				setD('La', [0.6, -0.62, -0.62]);
				setE('Lf', -0.05);
				setD('Ra', [-0.55, 0.4, 0.7]);
			}
			setE('Rf', -0.3);
			k = 11;
		}
		if (tk) {
			setD('La', [0.55, -0.7, 0.35]);
			setE('Lf', -0.4);
			setD('Ra', [-0.7, 0.75, -0.15]);
			setE('Rf', -0.2);
		}
		if (r.wipe > 0) {
			drop = 0.3;
			for (const s of ['L', 'R']) {
				const x = s === 'L' ? 1 : -1;
				setE(s + 'a', -1.1, 0, x * 0.5);
				setE(s + 'f', -1.2);
				setE(s + 't', -1.4, 0, x * 0.2);
				setE(s + 's', 1.7);
			}
			setE('che', 0.6);
			setE('hea', 0.4);
		}
	} else if (!h.ground) {
		const up = clamp(h.vel.y / 6, -1, 1);
		setE('pel', h.glide ? 0.95 : 0.1);
		setE('che', h.glide ? 0.1 : 0.12);
		setE('hea', h.glide ? -0.8 : -0.1);
		if (h.glide) {
			setE('Lt', 0.05, 0, 0.06);
			setE('Ls', 0.25);
			setE('Lo', 0.7);
			setE('Rt', 0.16, 0, -0.06);
			setE('Rs', 0.45);
			setE('Ro', 0.7);
			setD('La', [0.95, 0.02, 0.1]);
			setD('Ra', [-0.95, 0.02, 0.1]);
			setE('Lf', -0.1);
			setE('Rf', -0.1);
		} else {
			setE('Lt', -0.75 - up * 0.2, 0, 0.05);
			setE('Ls', 1.15);
			setE('Lo', 0.35);
			setE('Rt', 0.1 + up * 0.2, 0, -0.05);
			setE('Rs', 0.75);
			setE('Ro', 0.45);
			setD('La', [0.8, -0.35 - up * 0.5, 0.25]);
			setD('Ra', [-0.8, -0.35 - up * 0.5, 0.25]);
			setE('Lf', -0.6);
			setE('Rf', -0.6);
		}
	} else {
		const st = lerp(1.45, 2.75, run),
			o = h.ph;
		h.ph += ((TAU * sp) / st) * dt;
		const A = lerp(0.42, 0.82, run) * mv,
			K = lerp(0.85, 1.75, run) * mv,
			idle = 1 - mv;
		for (const [s, x, f] of [
			['L', 1, h.ph],
			['R', -1, h.ph + Math.PI]
		]) {
			const hx = -A * Math.sin(f) - 0.1 * run - 0.05 * idle * (x > 0 ? 1 : -1),
				kx = 0.08 + 0.1 * run * mv + K * Math.pow(Math.max(0, Math.cos(f + 0.3)), 1.3) + 0.06 * idle;
			setE(s + 't', hx, idle * x * 0.1, x * (0.03 + idle * 0.05));
			setE(s + 's', kx);
			setE(
				s + 'o',
				-hx - kx + (Math.sin(f) > 0.3 ? -0.15 : 0) * mv + 0.55 * mv * Math.max(0, -Math.sin(f)) * Math.max(0, 0.4 + Math.cos(f))
			);
			const y = 0.43 * Math.cos(hx) + 0.41 * Math.cos(hx + kx);
			h['y' + s] = y;
			const f0 = s === 'L' ? o : o + Math.PI;
			if (mv > 0.3 && Math.floor((f0 - 1.75) / TAU) !== Math.floor((f - 1.75) / TAU)) h.onStep && h.onStep(x, run);
		}
		drop = 0.84 - Math.max(h.yL, h.yR);
		const B = lerp(0.38, 0.75, run) * mv;
		setE('La', B * Math.sin(h.ph) + 0.05, 0, 0.14 + 0.05 * run);
		setE('Lf', -0.22 - 0.95 * run * mv);
		setE('Ra', -B * Math.sin(h.ph) + 0.05, 0, -0.14 - 0.05 * run);
		setE('Rf', -0.22 - 0.95 * run * mv);
		setE('pel', 0.06 * mv + 0.2 * run, -0.12 * Math.sin(h.ph) * mv, 0);
		setE('che', 0.04 + 0.1 * run + breath, 0.2 * Math.sin(h.ph) * mv, 0);
		if (h.fight > 0 && mv < 0.5) {
			drop += 0.07;
			setE('Lt', -0.42, 0.2, 0.1);
			setE('Ls', 0.5);
			setE('Lo', -0.08);
			setE('Rt', 0.18, -0.3, -0.12);
			setE('Rs', 0.38);
			setE('Ro', -0.5);
			setE('che', 0.16, -0.25, 0);
			setD('Ra', [-0.45, -0.75, 0.3]);
			setE('Rf', -1.05);
			setD('La', [0.35, -0.85, 0.3]);
			setE('Lf', -0.75);
		}
	}
	if (h.study > 0 && !h.dead) {
		drop = 0.36;
		setE('pel', 0.25);
		setE('che', 0.42);
		setE('hea', 0.15);
		setE('Lt', -1.55, 0, 0.12);
		setE('Ls', 1.75);
		setE('Lo', -0.2);
		setE('Rt', -0.05, 0, -0.1);
		setE('Rs', 1.75);
		setE('Ro', 0.7);
		setD('La', [0.12, -0.45, 0.85]);
		setE('Lf', -0.3);
		setD('Ra', [-0.1, -0.55 + Math.sin(t * 7) * 0.05, 0.8]);
		setE('Rf', -0.35);
		k = 9;
	}
	if (h.dodge > 0) {
		const u = 1 - h.dodge / 0.38;
		setE('pel', 0.75 * Math.sin(u * Math.PI));
		setE('che', 0.5);
		drop = 0.22 * Math.sin(u * Math.PI);
		setE('La', 0.9, 0, 0.5);
		setE('Ra', 0.9, 0, -0.5);
		k = 28;
	}
	if (h.atk) {
		const a = h.atk,
			u = clamp(a.t / a.dur, 0, 1);
		let d,
			tw = 0;
		if (a.type === 0) {
			const s = sst(0.22, 0.62, u);
			d = aimAz(lerp(-2.0, 1.15, s), lerp(0.3, -0.3, s));
			tw = lerp(-0.6, 0.55, s);
		} else if (a.type === 1) {
			const s = sst(0.2, 0.6, u);
			d = aimAz(lerp(1.35, -1.95, s), lerp(-0.35, 0.25, s));
			tw = lerp(0.6, -0.55, s);
		} else if (a.type === 2) {
			const s = sst(0.3, 0.62, u);
			d = aimAz(lerp(-0.5, 0.1, s), lerp(1.75, -0.75, s));
			tw = lerp(-0.3, 0.15, s);
			setE('pel', lerp(-0.1, 0.45, s));
		} else if (a.type === 3) {
			const s = sst(0.46, 0.68, u);
			d = aimAz(lerp(-0.4, 0.05, s), lerp(2.2, -0.95, s));
			setE('pel', lerp(-0.25, 0.7, s));
			drop += 0.25 * s;
		} else {
			setD('La', [0.12, 0.05, 1]);
			setE('Lf', 0);
			tw = 0.5;
			d = null;
		}
		if (d) {
			setD('Ra', d);
			setE('Rf', -0.12);
			setE('Rw', -0.35 * (a.type > 1 ? 1 : 0.4));
			if (a.type > 1) {
				setD('La', add(mul(d, 0.9), [0.35, 0, 0.1]));
				setE('Lf', -0.4);
			}
		}
		if (!h.board) setE('che', 0.15, tw, 0);
		k = 42;
	}
	if (h.hurt > 0) {
		setE('che', -0.35, 0.3, 0);
		setE('hea', -0.3);
	}
	if (armPose(t)) {
		k = 7;
		drop = 0.012;
	}
	const f = 1 - Math.exp(-k * dt);
	for (const n of BN) h.bones[n].quaternion.slerp(h.T[n], f);
	h.drop = damp(h.drop || 0, drop, 18, dt);
	h.land = damp(h.land || 0, 0, 7, dt);
	// corpo, tavola, inclinazione sul pendio
	const b = h.boardK;
	h.obj.position.copy(h.pos);
	h.obj.rotation.set(0, h.yaw, 0);
	h.root.rotation.set(h.dead ? -1.35 * sst(0, 0.7, h.dead) : 0, (-Math.PI / 2) * b, 0);
	h.bones.pel.position.y = 0.95 - h.drop + 0.075 * b;
	if (h.dead) h.root.position.y = 0.1;
	else h.root.position.y = 0;
	const nl = _v.set(...(h.ground ? (h.surf ? h.surf.n : groundN(h.pos.x, h.pos.z, h.board ? 0.9 : 0.5)) : [0, 1, 0]));
	if (!h.board) nl.lerp(UP, 0.82).normalize();
	nl.applyAxisAngle(UP, -h.yaw);
	_q.setFromUnitVectors(UP, nl);
	if (h.board) {
		if (ride.wall) {
			const n = ride.wall.n,
				l = Math.hypot(n[0], n[2]) || 1;
			_v.set((n[0] / l) * 0.9, 0.44, (n[2] / l) * 0.9)
				.normalize()
				.applyAxisAngle(UP, -h.yaw);
			_q.setFromUnitVectors(UP, _v);
		}
		_q2.setFromAxisAngle(_v2.set(0, 0, 1), h.lean * 0.42);
		_q.multiply(_q2);
		if (!h.ground && !ride.wall) {
			_q2.setFromAxisAngle(_v2.set(1, 0, 0), clamp(-h.vel.y * 0.03, -0.35, 0.3));
			_q.multiply(_q2);
		}
	}
	h.slope.slerp(_q, 1 - Math.exp(-11 * dt));
	h.tilt.quaternion.copy(h.slope);
	h.tilt.position.set(0, 0, 0);
	if (h.board) {
		rideRot(_q2);
		_v2.copy(RPIV).applyQuaternion(_q2);
		h.tilt.position.copy(RPIV).sub(_v2).applyQuaternion(h.slope);
		h.tilt.quaternion.multiply(_q2);
	}
	h.boardM.visible = b > 0.04;
	h.boardM.scale.setScalar(Math.max(b, 0.05));
	h.wingK = damp(h.wingK, h.glide ? 1 : 0, 12, dt);
	h.wings.forEach((w, i) => {
		w.visible = h.wingK > 0.03;
		w.scale.setScalar(Math.max(h.wingK, 0.02));
		w.rotation.set(-1.2, 0, (i ? -1 : 1) * (0.05 + 0.04 * Math.sin(t * 9)));
	});
}
const bw = (n, x = 0, y = 0, z = 0) => {
	_v.set(x, y, z).applyMatrix4(hero.bones[n].matrixWorld);
	return [_v.x, _v.y, _v.z];
};
function clothHero(dt, t) {
	const h = hero,
		g = 1 + 0.5 * Math.sin(t * 0.7) + 0.3 * Math.sin(t * 1.9),
		k = h.indoor ? 0.15 : 1,
		v = [h.vel.x, h.vel.y, h.vel.z],
		P = bw('pel', 0, -0.1),
		Q = bw('pel', 0, 0.12),
		caps = [
			[P, Q, 0.128],
			[bw('Lt'), bw('Ls'), 0.112],
			[bw('Rt'), bw('Rs'), 0.112],
			[bw('Ls'), bw('Lo', 0, 0.05), 0.08],
			[bw('Rs'), bw('Ro', 0, 0.05), 0.08]
		];
	h.coat.step(dt, t, h.bones.pel.matrixWorld, [h.pos.x, h.pos.y, h.pos.z], caps, [
		WIND[0] * 0.55 * g * k - v[0] * 0.75,
		0.2 * Math.sin(t * 2.3) - clamp(v[1], -9, 9) * 0.6,
		WIND[2] * 0.55 * g * k - v[2] * 0.75
	]);
	const s = hero.sw,
		on = hero.atk && hero.atk.type < 4 && hero.atk.t / hero.atk.dur > 0.16 && hero.atk.t / hero.atk.dur < 0.85,
		lv = hero.lv || 0,
		L = [0.8, 0.92, 1.04][lv] + (hero.atk && hero.atk.type === 3 ? 0.35 : 0);
	if (on) {
		const D = [0, -0.72, 0.69],
			a = bw('Rw', 0, -0.05 + D[1] * 0.22, 0.02 + D[2] * 0.22),
			b = bw('Rw', 0, -0.05 + D[1] * L, 0.02 + D[2] * L);
		s.P.push([a, b, 0.16]);
	}
	for (const p of s.P) p[2] -= dt;
	s.P = s.P.filter(p => p[2] > 0).slice(-s.n);
	s.m.visible = s.P.length > 1;
	if (s.m.visible) {
		for (let i = 0; i < s.n; i++) {
			const p = s.P[Math.max(0, s.P.length - s.n + i)] || s.P[0],
				q = Math.max(0, i - (s.n - s.P.length)) / (s.P.length - 1);
			s.pos.set(p[0], i * 6);
			s.pos.set(p[1], i * 6 + 3);
			s.a.set([q, 0, q, 1], i * 4);
		}
		s.g.attributes.position.needsUpdate = s.g.attributes.aA.needsUpdate = true;
		s.m.material.uniforms.uK.value = hero.atk && hero.atk.type === 3 ? 1 : 0;
	}
}
