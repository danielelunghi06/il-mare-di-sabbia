'use strict';
// Gli alberi della natura evoluta. Regola: la corteccia e vera, la macchina e disegnata, e il punto in cui una diventa l'altra si deve vedere.
// Dracena (il sangue corre nei tubi), baobab cisterna (ci si beve), albero del viaggiatore (ventaglio di pannelli), cactus termosifone, acacia innestata, palma antenna.

const SANGUE = [1, 0.05, 0.02],
	SANGUE_S = [0.4, 0.012, 0.01],
	RAME = [0.62, 0.27, 0.09],
	OTTONE = [0.66, 0.46, 0.12],
	GRIGIA = [0.34, 0.29, 0.235], // cortecce
	BRUNA = [0.235, 0.155, 0.1],
	ROSA_B = [0.42, 0.31, 0.25],
	GRIGIA_C = [0.5, 0.465, 0.425], // la pelle del baobab e chiara, quasi lucida
	ROSA_C = [0.54, 0.455, 0.41];
const esotiche = { acqua: [] };
const giroV = (d, k) => {
	// due fianchi perpendicolari a d
	const s = nrm(crs(d, Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]));
	return [s, crs(s, d)];
};
// ciuffo di rami dipinti attorno a un punto: n carte incrociate che guardano d
function ciuffo(T, r, c, d, l, casella, n, col, sw = 0.02, apri = 0.5) {
	const [s, t] = giroV(d),
		g0 = r() * TAU;
	for (let i = 0; i < n; i++) {
		const g = g0 + (i / n) * TAU,
			f = add(mul(s, Math.cos(g)), mul(t, Math.sin(g))),
			y = nrm(add(d, mul(f, apri * (0.7 + 0.6 * r())))),
			k = l * (0.8 + 0.4 * r()),
			x = nrm(crs(y, f));
		T.ramo(mad(c, y, k * 0.46), mul(x, k * 0.5), mul(y, k * 0.5), casella, mul(col, 0.8 + 0.4 * r()), j => sw * (j > 0 ? 1 : 0.25), nrm(add(add(f, mul(d, 0.8)), [0, 0.5, 0])));
	}
}
// fascia di ferro stretta attorno a un tronco
function cerchio(t, c, d, R, h, col, bulloni = 0, m = 14) {
	t.corona(c, d, R - 0.02, R + 0.035, h, m, col);
	const [s, u] = giroV(d);
	for (let i = 0; i < bulloni; i++) {
		const g = (i / bulloni) * TAU + 0.2,
			f = add(mul(s, Math.cos(g)), mul(u, Math.sin(g))),
			p = mad(c, f, R + 0.03);
		t.tube(p, mad(p, f, 0.03), h * 0.26, h * 0.22, 6, FERRO);
	}
}
// spaccatura nella corteccia da cui esce la macchina: colonna di dischi, tubo pieno di luce, due pistoni
function ferita(t, P, f, R, luce, n = 6) {
	// P: due punti (basso, alto) sull'asse del tronco; f: da che parte guarda; R: raggio del tronco li
	const d = nrm(sub(P[1], P[0])),
		s = nrm(crs(d, f)),
		l = len(sub(P[1], P[0])),
		o = mad(P[0], f, R * 0.86);
	t.slab([[-R * 0.42, l * 0.12], [-R * 0.2, 0], [R * 0.24, l * 0.03], [R * 0.44, l * 0.2], [R * 0.36, l * 0.82], [R * 0.1, l], [-R * 0.26, l * 0.93], [-R * 0.46, l * 0.7]], mad(o, f, -R * 0.02), s, d, f, R * 0.12, NIX, NOEM, 0.06);
	t.tube(mad(o, d, l * 0.08), mad(o, d, l * 0.94), R * 0.075, R * 0.075, 8, NIX, luce);
	for (let i = 0; i < n; i++) {
		const y = l * lerp(0.13, 0.87, i / (n - 1));
		t.corona(mad(o, d, y), d, R * 0.08, R * 0.2, l * 0.035, 9, i % 2 ? FERRO : CROMO);
	}
	for (const e of [-1, 1]) {
		const a = mad(mad(o, s, e * R * 0.29), d, l * 0.16),
			b = mad(mad(o, s, e * R * 0.29), d, l * 0.8);
		t.tube(a, mix3(a, b, 0.55), R * 0.055, R * 0.055, 7, BUIO);
		t.tube(mix3(a, b, 0.5), b, R * 0.034, R * 0.034, 7, CROMO);
	}
	for (const k of [0.1, 0.9]) t.beam(mad(mad(o, s, -R * 0.42), d, l * k), mad(mad(o, s, R * 0.42), d, l * k), R * 0.09, R * 0.09, OSSO_C, NOEM, true);
}
const cavoG = (V, P, r, col, luce, n = 12) => V.stelo(catmull(P, n), r, 5, col, { k: 4, e: luce ? () => luce : null });

// ---------------------------------------------------------------- DRACENA: l'ombrello, le vene sotto, il sangue nei tubi
function dracenaA(sd, H) {
	const V = new Ibr(),
		C = new Ibr(),
		t = new Ferro(),
		r = rng(sd),
		cima = [],
		sale = (o, d, l, w, lv, l0) => {
			const m = add(mad(o, d, l * 0.5), [(r() - 0.5) * l * 0.12, (r() - 0.5) * l * 0.08, (r() - 0.5) * l * 0.12]),
				e = mad(o, d, l),
				Q = catmull([o, m, e], lv > 2 ? 4 : 6);
			V.stelo(Q, u => w * (1 - 0.3 * u) * (1 + 0.16 * Math.pow(Math.abs(u - 0.5) * 2, 6)), lv > 2 ? 6 : 11, u => mix3(GRIGIA, ROSA_B, 0.3 + 0.2 * Math.sin(lv * 3 + u * 5)), { sc: 1, da: l0, forma: (u, a) => 1 + 0.07 * Math.sin(a * 3 + lv + u * 4), inf: u => (lv < 2 ? 0.75 * Math.pow(u, 3) : 0), sng: true });
			// il sangue: un tubo di vetro lungo la pancia del ramo
			if (lv < 4) {
				const g = nrm(add([0, -1, 0], mul(d, 0.2)));
				V.stelo(Q.map((p, i) => mad(p, g, w * (1 - 0.3 * (i / (Q.length - 1))) * 1.02 + 0.012)), Math.max(0.012, w * 0.17), 4, SANGUE_S, { k: 4, e: () => em(SANGUE, 7) });
			}
			if (lv === 4) return cima.push([e, d]);
			const n = lv < 1 ? 5 : lv < 3 ? 3 : 2,
				g0 = r() * TAU,
				[s, u] = giroV(d);
			for (let i = 0; i < n; i++) {
				const g = g0 + (i / n) * TAU + (r() - 0.5) * 0.5,
					k = lv < 1 ? 1.15 : 0.66,
					q = nrm(add(add(mul(d, 0.8), add(mul(s, Math.cos(g) * k), mul(u, Math.sin(g) * k))), [0, lv > 2 ? 0.75 : lv > 1 ? 0.3 : 0.05, 0]));
				sale(e, q, l * (lv < 1 ? 1.25 : 0.8) * (0.88 + 0.24 * r()), w * (lv < 1 ? 0.46 : 0.66), lv + 1, l0 + l);
			}
			if (lv === 1) {
				// il nodo del ramo e un giunto
				t.corona(e, d, w * 0.7, w * 1.12, w * 0.5, 9, FERRO);
				t.corona(e, d, w * 1.1, w * 1.16, w * 0.14, 9, NIX, em(SANGUE, 5));
			}
		},
		h0 = H * 0.36,
		W = H * 0.064;
	// piede largo, con radici vere e cavi che entrano nella sabbia
	{
		const fd = Math.atan2(0.4, -0.92),
			lato = a => Math.abs(((a - fd + Math.PI * 3) % TAU) - Math.PI),
			fin = u => sst(0.3, 0.42, u) * sst(0.96, 0.84, u),
			fasce = u => Math.max(Math.exp(-Math.pow((u - 0.94) / 0.035, 2)), Math.exp(-Math.pow((u - 0.3) / 0.035, 2)));
		V.stelo(catmull([[0, -0.5, 0], [0.04, h0 * 0.35, 0.02], [-0.03, h0 * 0.7, 0.03], [0, h0, 0]], 18), u => W * (1.0 + 0.9 * Math.pow(1 - u, 3)), 26, u => mix3(GRIGIA, BRUNA, 0.35 * (1 - u)), {
			sc: 1,
			forma: (u, a) => lerp(1 + 0.12 * Math.sin(a * 5) * Math.pow(1 - u, 2) + 0.05 * Math.sin(a * 2 + u * 6) + 0.022 * Math.sin(a * 9 + u * 14), 1.02, fasce(u)) + fin(u) * (0.15 * Math.exp(-Math.pow((lato(a) - 0.72) / 0.2, 2)) - 0.17 * Math.exp(-Math.pow(lato(a) / 0.44, 4))),
			inf: (u, a) => Math.max(fin(u) * Math.exp(-Math.pow(Math.max(lato(a) - 0.35, 0) / 0.75, 2)), 0.7 * fasce(u)),
			sng: true
		});
	}
	sale([0, h0 - 0.05, 0], nrm([0.03, 1, 0.02]), H * 0.09, W * 0.98, 0, h0);
	ferita(t, [mad([0.03, h0 * 0.34, 0], nrm([0.4, 0, 0.92]), W * 0.2), mad([0, h0 * 0.86, 0], nrm([0.4, 0, 0.92]), W * 0.03)], nrm([0.4, 0, 0.92]), W * 1.12, em(SANGUE, 8), 7);
	cerchio(t, [0, h0 * 0.93, 0], [0, 1, 0], W * 1.0, H * 0.016, OSSO_C, 6);
	cerchio(t, [0.03, h0 * 0.22, 0], [0, 1, 0], W * 1.38, H * 0.014, FERRO, 7);
	for (let i = 0; i < 6; i++) {
		const g = i * 1.05 + r() * 0.5,
			d = [Math.cos(g), 0, Math.sin(g)],
			l = H * (0.14 + 0.1 * r());
		if (i % 2) V.stelo(catmull([mad([0, h0 * 0.16, 0], d, W * 0.9), add(mad([0, 0, 0], d, l * 0.55), [0, 0.09, 0]), add(mad([0, 0, 0], d, l), [0, -0.3, 0])], 7), u => W * 0.42 * (1 - 0.75 * u), 6, BRUNA, { sc: 1 });
		else cavoG(V, [mad([0, h0 * 0.24, 0], d, W * 1.3), add(mad([0, 0, 0], d, W * 2.2), [0, 0.3, 0]), add(mad([0, 0, 0], d, l), [0, 0.06, 0]), add(mad([0, 0, 0], d, l * 1.5), [0, -0.3, 0])], 0.035, i ? SANGUE_S : GOMMA, em(SANGUE, 6));
	}
	// una goccia di resina: il sangue di drago
	const g = [W * 0.5, h0 * 0.24, W * 1.25];
	V.stelo([g, add(g, [0.01, -0.07, 0.01]), add(g, [0.012, -0.16, 0.012]), add(g, [0.012, -0.22, 0.012])], [0.012, 0.035, 0.05, 0.006], 7, SANGUE_S, { k: 1, e: () => em(SANGUE, 9) });
	V.ferro(t);
	for (const [e, d] of cima) {
		ciuffo(C, r, e, nrm(add(d, [0, 0.8, 0])), H * 0.165, 7, 3, [0.9, 1, 0.85], 0.02, 0.75);
		if (r() < 0.16) C.pan(add(e, [0, H * 0.075, 0]), H * 0.034, H * 0.05, mul(CELLA, 0.9 + 0.5 * r()), 2, em(ACQ, 5), 0.02);
	}
	return [V, C];
}

// ---------------------------------------------------------------- BAOBAB: una cisterna. Tiene l'acqua per tutti
function baobabA(sd, H) {
	const V = new Ibr(),
		C = new Ibr(),
		t = new Ferro(),
		r = rng(sd),
		Rb = u => H * interp([0.235, 0.2, 0.205, 0.215, 0.2, 0.165, 0.13], u),
		h0 = H * 0.62;
	const f = nrm([0.25, 0, 1]),
		s = [f[2], 0, -f[0]],
		y = H * 0.27,
		R = Rb(0.44) * 1.01,
		o = mad([0, y, 0], f, R * 0.97),
		q = H * 0.075,
		cerchi = [0.17, 0.7, 0.88],
		Yb = u => -0.6 + (h0 + 1.05) * u, // il tronco si chiude a cupola tra i rami
		ub = y => (y + 0.6) / (h0 + 1.05),
		stretto = u => cerchi.reduce((a, k) => Math.max(a, Math.exp(-Math.pow((u - ub(-0.6 + (h0 + 0.6) * k)) / 0.022, 2))), 0),
		gonfio = u => cerchi.reduce((a, k) => a + Math.exp(-Math.pow((Math.abs(u - ub(-0.6 + (h0 + 0.6) * k)) - 0.05) / 0.028, 2)), 0),
		oblo = (u, a) => {
			// distanza dal centro dell'oblo, in raggi della ghiera
			const c = Math.sin(a) * f[0] - Math.cos(a) * f[2];
			return c < 0.35 ? 9 : Math.hypot((Math.sin(a) * s[0] - Math.cos(a) * s[2]) * R, Yb(u) - y) / (q * 1.32);
		},
		cupola = u => (Yb(u) > h0 - 0.35 ? Math.sqrt(Math.max(1 - Math.pow((Yb(u) - h0 + 0.35) / 0.82, 2), 0.0004)) : 1);
	V.stelo([...Array(38)].map((_, i) => [0.03 * Math.sin(i * 0.34), Yb(i / 37), 0.03 * Math.cos(i * 0.26)]), u => Rb(Math.min(((h0 + 1.05) * u) / (h0 + 0.6), 1)) * cupola(u), 56, u => mix3(ROSA_C, GRIGIA_C, 0.5 + 0.4 * Math.sin(u * 5)), {
		sc: 3,
		forma: (u, a) => {
			let k = 1 + 0.05 * Math.sin(a * 4 + 1.5 * Math.sin(u * 3)) + 0.035 * Math.sin(a * 7 + u * 5) + 0.022 * Math.sin(a * 11 + 0.8 * Math.sin(u * 6)) + 0.012 * Math.sin(a * 17 + u * 21) + 0.24 * Math.pow(1 - u, 8) * (0.5 + 0.5 * Math.sin(a * 6 + 0.6));
			k = lerp(k, 1.035, stretto(u)) + 0.045 * gonfio(u); // il ferro stringe, il legno cresce attorno
			const d = oblo(u, a),
				c = Math.sin(a) * f[0] - Math.cos(a) * f[2],
				rb = Rb(Math.min(((h0 + 1.05) * u) / (h0 + 0.6), 1));
			if (d < 2.4) {
				k += 0.075 * Math.exp(-Math.pow((d - 1.24) / 0.24, 2)); // il labbro di corteccia che si sta mangiando la ghiera
				if (d < 1.04) k = lerp((R * 0.97 - 0.26) / c / rb, k, sst(0.92, 1.04, d));
			}
			return k;
		},
		inf: (u, a) => 0.95 * Math.exp(-Math.pow(Math.max(oblo(u, a) - 0.9, 0) / 0.62, 2)) + 0.62 * cerchi.reduce((z, k) => Math.max(z, Math.exp(-Math.pow((u - ub(-0.6 + (h0 + 0.6) * k)) / 0.05, 2))), 0)
	});
	// oblo: dentro c'e l'acqua
	t.corona(o, f, q, q * 1.32, 0.2, 28, OTTONE);
	t.corona(mad(o, f, 0.06), f, q * 0.96, q * 1.06, 0.16, 28, FERRO);
	for (let i = 0; i < 10; i++) {
		const g = (i / 10) * TAU,
			p = mad(mad(mad(o, f, 0.07), s, Math.cos(g) * q * 1.18), [0, 1, 0], Math.sin(g) * q * 1.18);
		t.tube(p, mad(p, f, 0.04), 0.035, 0.028, 6, CROMO);
	}
	const arco = (a, b, n) => [...Array(n)].map((_, i) => lerp(a, b, i / (n - 1))),
		pt = (g, k) => mad(mad(mad(o, f, 0.045), s, Math.cos(g) * q * k), [0, 1, 0], Math.sin(g) * q * k);
	t.fan(arco(Math.PI * 0.92, Math.PI * 2.08, 14).map(g => pt(g, 0.95)), [0.01, 0.1, 0.13], em([0.05, 0.75, 0.95], 7), o); // acqua
	t.fan(arco(Math.PI * 0.08, Math.PI * 0.92, 10).map(g => pt(g, 0.95)), [0.03, 0.05, 0.07], NOEM, o); // aria
	for (let i = 0; i < 5; i++) {
		const p = mad(mad(pt(0, 0), s, (r() - 0.5) * q * 0.9), [0, 1, 0], -q * (0.1 + 0.6 * r()));
		t.corona(mad(p, f, 0.01), f, 0.012, 0.03 + 0.02 * r(), 0.008, 8, [0.6, 0.85, 0.9], em([0.6, 0.95, 1], 4));
	}
	// il rubinetto: tubo, volantino, bocca
	const b = mad(mad([0, H * 0.115, 0], f, Rb(0.24) * 1.1), s, 0.05);
	t.canna([mad(o, [0, 1, 0], -q * 1.25), mad(mad(o, [0, 1, 0], -q * 1.7), f, 0.12), mad(b, f, 0.12), mad(b, f, 0.34)], [0.055, 0.055], OTTONE, NOEM, 9, 8);
	t.canna([mad(b, f, 0.3), mad(b, f, 0.46), add(mad(b, f, 0.5), [0, -0.12, 0]), add(mad(b, f, 0.5), [0, -0.2, 0])], [0.05, 0.05, 0.04], OTTONE, NOEM, 8, 8);
	const v = add(mad(b, f, 0.34), [0, 0.15, 0]);
	t.tube(add(v, [0, -0.13, 0]), v, 0.02, 0.02, 6, CROMO);
	t.corona(v, [0, 1, 0], 0.085, 0.11, 0.025, 12, RED);
	for (let i = 0; i < 3; i++) t.beam(v, add(v, [Math.cos(i * 2.09) * 0.09, 0, Math.sin(i * 2.09) * 0.09]), 0.016, 0.016, RED);
	// cerchi da botte
	for (const [i, h, c] of [[0, 0.13, FERRO], [1, 0.11, OSSO_C], [2, 0.1, FERRO]]) cerchio(t, [0, -0.6 + (h0 + 0.6) * cerchi[i], 0], [0, 1, 0], Rb(cerchi[i]) * 1.065, h, c, i ? 13 : 0, 40);
	// indicatore di livello, sull'altro fianco
	const g0 = mad([0, H * 0.18, 0], nrm(add(f, mul(s, 1.3))), Rb(0.35) * 1.14),
		g1 = add(g0, [0, H * 0.2, 0]);
	t.tube(g0, g1, 0.045, 0.045, 8, [0.1, 0.14, 0.16]);
	t.tube(g0, mix3(g0, g1, 0.62), 0.05, 0.05, 8, NIX, em([0.05, 0.75, 0.95], 6));
	for (const k of [0, 1]) t.corona(mix3(g0, g1, k), [0, 1, 0], 0.03, 0.08, 0.06, 8, OTTONE);
	// rami corti, come radici in aria
	const n = 9;
	for (let i = 0; i < n; i++) {
		const g = i * 2.399 + r() * 0.4,
			d = nrm([Math.cos(g), 0.5 + 0.7 * r(), Math.sin(g)]),
			l = H * (0.2 + 0.13 * r()),
			a = mad([0, h0 - H * 0.03, 0], [d[0], 0, d[2]], H * 0.06),
			m = add(mad(a, d, l * 0.55), [0, l * 0.1, 0]),
			e = add(mad(a, d, l), [(r() - 0.5) * 0.5, l * 0.26, (r() - 0.5) * 0.5]);
		V.stelo(catmull([a, m, e], 9), u => H * 0.05 * (1 - 0.76 * Math.pow(u, 0.8)) * (1 + 0.55 * Math.exp(-u * 7)), 14, u => mix3(GRIGIA_C, ROSA_C, u), { sc: 3, da: i * 0.37, forma: (u, w) => 1 + 0.07 * Math.sin(w * 3 + u * 6 + i) + 0.04 * Math.sin(u * 17 + i) });
		for (let k = 0; k < 4; k++) {
			const w = k * 1.57 + r(),
				q2 = nrm([d[0] * 0.5 + Math.cos(w) * 0.8, 0.45 + 0.5 * r(), d[2] * 0.5 + Math.sin(w) * 0.8]),
				o2 = k < 2 ? mix3(m, e, 0.6) : e,
				z = add(mad(o2, q2, l * 0.34), [0, 0.1, 0]);
			V.stelo(catmull([o2, mad(o2, q2, l * 0.18), z], 4), u => H * 0.015 * (1 - 0.6 * u) * (1 + 0.4 * Math.exp(-u * 8)), 6, GRIGIA_C, { sc: 3, da: k * 0.21 });
			ciuffo(C, r, z, nrm(add(q2, [0, 0.5, 0])), H * 0.15, 6, 3, [1, 1, 0.9], 0.03, 0.95);
			if (r() < 0.55) {
				// frutto: una lampada appesa a un cavo
				const l2 = H * (0.05 + 0.07 * r()),
					u = add(z, [0, -l2, 0]);
				C.stelo([z, u], 0.012, 3, GOMMA, { k: 4, sw: k => k * 0.05 });
C.stelo([0, 0.05, 0.14, 0.26, 0.36, 0.42].map(h => add(u, [0, -h, 0])), [0.02, 0.07, 0.125, 0.13, 0.08, 0.01], 9, k => mix3([0.26, 0.27, 0.13], [0.36, 0.33, 0.17], k), { sw: () => 0.05 });
				C.stelo([add(u, [0, 0.02, 0]), add(u, [0, -0.06, 0])], [0.05, 0.082], 9, OTTONE, { k: 1, sw: () => 0.05 });
				C.stelo([add(u, [0, -0.185, 0]), add(u, [0, -0.215, 0])], [0.137, 0.138], 9, [0.72, 0.5, 0.2], { k: 1, e: () => em(LUCE, 7), sw: () => 0.05 });
			}
		}
	}
	V.ferro(t);
	return [V, C, o];
}

// ---------------------------------------------------------------- ALBERO DEL VIAGGIATORE: un ventaglio solo, su un cuscinetto
function viaggiatoreA(sd, H) {
	const V = new Ibr(),
		C = new Ibr(),
		t = new Ferro(),
		r = rng(sd),
		h0 = H * 0.36,
		c = [0, h0 + H * 0.07, 0],
		Z = [0, 0, 1];
	V.stelo([...Array(22)].map((_, i) => [0.05 * Math.sin(i * 0.43), -0.5 + ((h0 + 0.62) * i) / 21, 0.04 * Math.cos(i * 0.43)]), u => H * 0.043 * (1.35 - 0.35 * u) * (1 + 0.5 * Math.pow(1 - u, 7)), 20, u => mix3(BRUNA, GRIGIA, 0.3 + 0.5 * u), { sc: 5, forma: (u, a) => 1 + 0.03 * Math.sin(u * 40) + 0.03 * Math.sin(a * 3 + u * 5) + 0.02 * Math.sin(a * 7 - u * 9), inf: u => sst(0.58, 1, u) });
	// il mozzo: cuscinetto con le tacche e un anello che si accende
	const R = H * 0.092;
	t.tube(mad(c, Z, -0.13), mad(c, Z, 0.13), R, R, 20, FERRO);
	for (const e of [-1, 1]) {
		t.corona(mad(c, Z, e * 0.14), Z, R * 0.72, R * 1.06, 0.05, 20, OSSO_C);
		t.corona(mad(c, Z, e * 0.165), Z, R * 0.6, R * 0.68, 0.02, 20, NIX, em(LUCE, 6));
		t.tube(mad(c, Z, e * 0.13), mad(c, Z, e * 0.2), R * 0.34, R * 0.28, 8, RED);
		for (let i = 0; i < 12; i++) {
			const g = (i / 12) * TAU,
				p = add(mad(c, Z, e * 0.165), [Math.cos(g) * R * 0.88, Math.sin(g) * R * 0.88, 0]);
			t.tube(p, mad(p, Z, e * 0.025), R * 0.075, R * 0.075, 6, CROMO);
		}
	}
	for (const e of [-1, 1]) t.beam([e * R * 0.95, h0 - H * 0.03, 0], add(c, [e * R * 0.95, 0, 0]), 0.1, 0.2, FERRO, NOEM, true);
	const n = 21;
	for (let i = 0; i < n; i++) {
		const k = i / (n - 1) - 0.5,
			g = Math.PI / 2 - k * 3.35,
			d = [Math.cos(g), Math.sin(g), 0],
			z = (i % 2 ? 0.06 : -0.06) + (r() - 0.5) * 0.05,
			l = H * (0.27 + 0.03 * Math.cos(k * 3)),
			a = add(mad(c, d, R * 0.9), [0, 0, z]),
			e = add(mad(c, d, R + l), [0, 0, z * 2.2]),
			L = H * (0.34 + 0.03 * r()),
			cad = 0.10 + 0.55 * Math.abs(k) + 0.1 * r();
		// picciolo: verde, con una guaina di ferro dove entra nel mozzo e un cavo sul dorso
		V.stelo(catmull([a, mix3(a, e, 0.5), e], 5), [H * 0.0135, H * 0.0095, H * 0.006], 6, u => mix3([0.2, 0.17, 0.07], [0.13, 0.21, 0.045], u), { sc: 4 });
		t.tube(a, mad(a, d, H * 0.05), H * 0.018, H * 0.016, 8, i % 3 ? BUIO : OTTONE);
		if (i % 2) V.stelo([mad(a, Z, 0.05), mad(mix3(a, e, 0.5), Z, 0.06), mad(e, Z, 0.03)], 0.016, 4, GOMMA, { k: 4, e: () => em(LUCE, 5) });
		const P = [0, 0.33, 0.68, 1].map(u => add(mad(e, d, L * u), [0, -cad * L * u * u * 0.8, (z > 0 ? 1 : -1) * 0.12 * L * u * u]));
		C.lunga(P, [-d[1], d[0], 0], H * 0.052, 10, mul([1, 1, 0.92], 0.85 + 0.3 * r()), u => 0.05 * u * u, { cavo: 0.3 });
	}
	V.ferro(t);
	return [V, C];
}

// ---------------------------------------------------------------- CACTUS TERMOSIFONE
function cactusA(sd, H) {
	const V = new Ibr(),
		C = new Ibr(),
		t = new Ferro(),
		r = rng(sd),
		PELLE = [0.085, 0.165, 0.095],
		canna = (P, R, n, ferro) => {
			const Q = catmull(P, n),
				N = 11;
			if (!ferro) {
				V.stelo(Q, u => R * (0.92 + 0.1 * Math.sin(u * 3)) * (u > 0.93 ? Math.sqrt(Math.max(1 - Math.pow((u - 0.93) / 0.07, 2), 0.02)) : 1), N * 4, u => mix3(PELLE, [0.17, 0.25, 0.13], u), { sc: 4, tinta: (u, g) => mix3(mul(PELLE, 0.55), [0.2, 0.29, 0.15], Math.pow(0.5 + 0.5 * Math.cos(g * N), 0.8)), forma: (u, g) => 0.98 + 0.17 * Math.sqrt(0.5 + 0.5 * Math.cos(g * N)) });
				for (let i = 0; i < n * 7; i++) {
					// spine: metallo sottile
					const u = 0.06 + 0.9 * r(),
						p = interp3(Q, u),
						d = nrm(sub(interp3(Q, Math.min(u + 0.03, 1)), interp3(Q, Math.max(u - 0.03, 0)))),
						[s, w] = giroV(d),
						g = (Math.floor(r() * N) / N) * TAU,
						f = add(mul(s, Math.cos(g)), mul(w, Math.sin(g))),
						o = mad(p, f, R * 1.1);
					for (let k = 0; k < 2; k++) {
						const e = mad(o, nrm(add(f, [(r() - 0.5) * 1.4, (r() - 0.2) * 1.2, (r() - 0.5) * 1.4])), R * (0.35 + 0.4 * r()));
						C.stelo([o, e], [0.007, 0.0015], 3, [0.62, 0.55, 0.4]);
					}
				}
			} else {
				// il pezzo che e diventato radiatore: lamelle una sull'altra
				const m = Math.round(len(sub(P[P.length - 1], P[0])) / (R * 0.36));
				t.canna(P, [R * 0.42, R * 0.42], NIX, em([1, 0.32, 0.04], 5), 10, 8);
				for (let i = 0; i <= m; i++) {
					const u = i / m,
						p = interp3(Q, u),
						d = nrm(sub(interp3(Q, Math.min(u + 0.04, 1)), interp3(Q, Math.max(u - 0.04, 0))));
					t.corona(p, d, R * 0.36, R * (1.08 + 0.05 * Math.sin(i)), R * 0.1, N, i % 5 === 2 ? RED : [0.56, 0.55, 0.5]);
				}
			}
			const e = Q[Q.length - 1];
			return e;
		},
		giunto = (p, d, R) => {
			t.corona(p, d, R * 0.7, R * 1.24, R * 0.42, 12, FERRO);
			t.corona(p, d, R * 1.2, R * 1.28, R * 0.1, 12, NIX, em(ACQ, 6));
			for (const k of [-1, 1]) t.corona(mad(p, d, k * R * 0.3), d, R * 0.7, R * 1.16, R * 0.12, 12, OSSO_C);
		},
		fiore = (p, d, R) => {
			// fiore che e una lente
			const [s, w] = giroV(d);
			for (let k = 0; k < 3; k++) {
				const g = k * 2.1 + r(),
					f = add(mul(s, Math.cos(g)), mul(w, Math.sin(g)));
				C.ramo(mad(mad(p, d, R * 0.5), f, R * 0.3), mul(crs(d, f), R * 0.9), mul(nrm(add(d, f)), R * 0.9), 15, [1.1, 0.95, 0.95], 0.01, nrm(add(f, d)));
			}
			t.tube(mad(p, d, R * 0.1), mad(p, d, R * 0.7), R * 0.34, R * 0.42, 10, OTTONE);
			t.tube(mad(p, d, R * 0.7), mad(p, d, R * 0.78), R * 0.36, R * 0.2, 10, [0.05, 0.12, 0.16], em([1, 0.35, 0.6], 6));
		},
		R = H * 0.062;
	const a = [0, H * 0.4, 0];
	canna([[0, -0.4, 0], [0.02, H * 0.2, 0], a], R, 8);
	giunto(a, [0, 1, 0], R);
	const top = canna([add(a, [0, 0.05, 0]), [0.03, H * 0.72, 0.02], [0, H, 0]], R * 0.94, 10);
	fiore(top, [0, 1, 0], R * 0.9);
	const B = 3 + (r() < 0.5 ? 1 : 0);
	for (let i = 0; i < B; i++) {
		const g = i * 2.2 + r(),
			d = [Math.cos(g), 0, Math.sin(g)],
			y = H * (0.3 + 0.13 * i + 0.05 * r()),
			o = add(mul(d, R * 0.7), [0, y, 0]),
			l = H * (0.15 + 0.04 * r()),
			h = H * (0.2 + 0.2 * r()),
			k = i % 2,
			P = [o, add(mad(o, d, l * 0.62), [0, -R * 0.2, 0]), add(mad(o, d, l), [0, l * 0.42, 0]), add(mad(o, d, l * 1.02), [0, h * 0.7, 0]), add(mad(o, d, l), [0, h, 0])];
		giunto(mad(o, d, R * 0.35), d, R * 0.72);
		const e = canna(P, R * 0.66, 12, !!k);
		if (!k) fiore(e, [0, 1, 0], R * 0.6);
		else {
			t.tube(e, add(e, [0, R * 0.3, 0]), R * 0.72, R * 0.4, 11, FERRO);
			t.tube(add(e, [0, R * 0.3, 0]), add(e, [0, R * 2.6, 0]), 0.012, 0.006, 5, CROMO);
			t.tube(add(e, [0, R * 2.5, 0]), add(e, [0, R * 2.9, 0]), 0.022, 0.022, 6, NIX, em([1, 0.1, 0.05], 10));
		}
	}
	V.ferro(t);
	return [V, C];
}

// ---------------------------------------------------------------- ACACIA INNESTATA: meta albero, meta braccio
function acaciaA(sd, H, casella = 4) {
	const V = new Ibr(),
		C = new Ibr(),
		t = new Ferro(),
		r = rng(sd),
		piatto = H * 0.92,
		tronco = [],
		sc = casella === 5 ? 6 : 1,
		ramo = (o, d, l, w, lv, da) => {
			const P = [o];
			let q = d;
			for (let i = 1; i < 5; i++) {
				q = nrm(add(q, [(r() - 0.5) * 0.45, lv ? 0.02 : 0.12, (r() - 0.5) * 0.45]));
				P.push(mad(P[i - 1], q, l / 4));
			}
			const Q = catmull(P, lv > 1 ? 5 : lv ? 9 : 20);
			if (!lv) {
				// il punto del tronco dove sara innestato il braccio
				const k = Q.reduce((a, p, i) => (Math.abs(p[1] - H * 0.27) < Math.abs(Q[a][1] - H * 0.27) ? i : a), 0);
				tronco.push(Q[k], w * (1 - (0.4 * k) / 19));
			}
			V.stelo(Q, u => w * (1 - 0.4 * u), lv > 1 ? 6 : lv ? 11 : 24, u => mix3(BRUNA, GRIGIA, clamp(u * 0.4 + lv * 0.2, 0, 1)), {
				sc,
				da,
				forma: (u, a) => 1 + (lv ? 0.08 : 0.13) * Math.sin(a * 3 + u * 6) + (lv ? 0 : 0.03 * Math.sin(a * 8 + u * 11) + 0.42 * Math.pow(1 - u, 5) * (0.6 + 0.4 * Math.sin(a * 5))),
				inf: lv ? null : (u, a, p, n) => 0.95 * Math.exp(-Math.pow(len(sub(mad(p, n, w * 0.8), mad(tronco[0], dg, tronco[1]))) / (H * 0.085), 2))
			});
			const e = P[4];
			if (lv < 3 && e[1] < piatto) {
				const k = lv === 1 ? 3 : 3,
					g0 = r() * TAU;
				for (let i = 0; i < k; i++) {
					const g = g0 + (i / k) * TAU + (r() - 0.5) * 0.6,
						v = clamp((piatto - e[1]) / H, 0.02, 0.5);
					ramo(e, nrm([q[0] * 0.45 + Math.cos(g), 0.25 + 1.6 * v, q[2] * 0.45 + Math.sin(g)]), l * 0.62 * (0.8 + 0.4 * r()), w * 0.56, lv + 1, da + l);
				}
			}
			if (lv > 1) {
				// chioma piatta, a strati: rametti piccoli e fitti, piu densi al centro
				const fitta = casella === 5 ? 8 : 13;
				for (let i = 0; i < fitta; i++) {
					const g = i * 2.4 + r(),
						q2 = Math.sqrt((i + 0.4) / fitta) * H * (casella === 5 ? 0.075 : 0.105),
						c = add(e, [Math.cos(g) * q2, H * (0.012 + 0.022 * r()) - q2 * 0.16, Math.sin(g) * q2]),
						k = H * (casella === 5 ? 0.058 + 0.026 * r() : 0.052 + 0.024 * r()),
						d2 = nrm([Math.cos(g), 0.16 + 0.42 * r(), Math.sin(g)]),
						x = nrm(crs(d2, [0, 1, 0]));
					C.ramo(mad(c, d2, k * 0.5), mul(x, k), mul(d2, k), casella, mul([1, 1, 0.9], 0.74 + 0.46 * r()), 0.03, nrm([Math.cos(g) * 0.5, 1, Math.sin(g) * 0.5]));
				}
				if (r() < 0.45) {
					const c = add(e, [0, H * 0.04, 0]),
						s = H * (0.045 + 0.02 * r());
					C.stelo([e, c], 0.018, 3, GOMMA, { k: 4, e: () => em(ACQ, 3) });
					C.pan(c, s * 0.7, s, mul(CELLA, 0.8 + 0.7 * r()), 2, em(ACQ, 5), 0.02);
				}
			}
		};
	const g = 2.2 + r(),
		dg = [Math.cos(g), 0, Math.sin(g)];
	ramo([0, -0.4, 0], nrm([0.12, 1, 0.05]), H * 0.48, H * 0.05, 0, 0);
	// l'innesto: un ramo tagliato e al suo posto un braccio di gru con un pannello grande
	const d = dg,
		[to, tw] = tronco,
		o = add(mad(to, d, tw * 0.55), [0, H * 0.012, 0]),
		a = add(mad(o, d, H * 0.1), [0, H * 0.05, 0]),
		b = add(mad(a, d, H * 0.13), [0, H * 0.2, 0]),
		e = add(mad(b, d, H * 0.17), [0, -H * 0.02, 0]),
		s = [d[2], 0, -d[0]];
	V.stelo(catmull([mad(to, d, tw * 0.45), o, mix3(o, a, 0.6), a], 10), u => Math.min(H * 0.032 * (1 + 0.55 * Math.exp(-u * 5)), tw * lerp(0.62, 1, sst(0, 0.3, u))), 16, BRUNA, { sc, da: 0.4, forma: (u, w) => 1 + 0.05 * Math.sin(w * 3 + u * 7), inf: u => sst(0.1, 0.8, u) });
	cerchio(t, mix3(o, a, 0.8), nrm(sub(a, o)), H * 0.031, H * 0.022, OSSO_C, 6, 10);
	for (const [p, q, w] of [[a, b, 0.036], [b, e, 0.028]]) {
		const k = nrm(sub(q, p));
		for (const z of [-1, 1]) t.beam(mad(p, s, z * H * w * 0.42), mad(q, s, z * H * w * 0.42), H * w * 0.26, H * w * 0.62, GIALLA_, NOEM, true);
		t.tube(mad(mix3(p, q, 0.16), crs(s, k), H * 0.018), mad(mix3(p, q, 0.72), crs(s, k), H * 0.018), H * 0.009, H * 0.009, 7, BUIO);
		t.tube(mad(mix3(p, q, 0.6), crs(s, k), H * 0.018), mad(mix3(p, q, 0.96), crs(s, k), H * 0.018), H * 0.005, H * 0.005, 7, CROMO);
	}
	for (const [p, w] of [[a, 0.03], [b, 0.026], [e, 0.02]]) {
		t.tube(mad(p, s, -H * w), mad(p, s, H * w), H * w * 0.72, H * w * 0.72, 12, FERRO);
		for (const z of [-1, 1]) t.corona(mad(p, s, z * H * w * 1.02), s, H * w * 0.3, H * w * 0.5, 0.012, 12, NIX, em(ACQ, 6));
	}
	cavoG(V, [mad(o, [0, 1, 0], -0.1), add(mix3(o, a, 0.5), [0, -0.22, 0]), add(mix3(a, b, 0.4), mul(s, 0.16)), mad(b, s, 0.12), add(mix3(b, e, 0.5), [0, -0.2, 0]), e], 0.022, GOMMA, em(ACQ, 5), 16);
	V.ferro(t);
	C.pan(add(e, [0, H * 0.035, 0]), H * 0.1, H * 0.135, mul(CELLA, 1.1), 2, em(ACQ, 5), 0.004);
	return [V, C];
}
const GIALLA_ = [0.86, 0.56, 0.03];

// ---------------------------------------------------------------- PALMA ANTENNA
function palmaA(sd, H) {
	const V = new Ibr(),
		C = new Ibr(),
		t = new Ferro(),
		r = rng(sd),
		P = [[0, -0.5, 0], [H * 0.03, H * 0.25, 0], [H * 0.09, H * 0.55, H * 0.02], [H * 0.12, H * 0.86, H * 0.03]],
		Q = catmull(P, 14),
		c = P[3],
		k = 0.58; // da qui in su il tronco e un traliccio
	const giu = Q.filter((_, i) => i / 13 <= k + 0.04),
		su = Q.filter((_, i) => i / 13 >= k);
	V.stelo(catmull(giu, 20), u => H * 0.03 * (1.4 - 0.45 * u) * (1 + 0.7 * Math.pow(1 - u, 9)), 20, u => mix3(BRUNA, GRIGIA, 0.35 + 0.5 * u), { sc: 2, forma: (u, a) => 1 + 0.03 * Math.sin(a * 5 + u * 33) + 0.02 * Math.sin(a * 3 - u * 11), inf: u => 0.95 * sst(0.55, 0.98, u) });
	const a = su[0],
		d = nrm(sub(c, a)),
		[s, w] = giroV(d),
		R = H * 0.024;
	cerchio(t, a, d, R * 1.25, H * 0.022, OSSO_C, 6, 10);
	const L = 7;
	for (let i = 0; i < 3; i++) {
		const f = j => add(mul(s, Math.cos(j * 2.094) * R), mul(w, Math.sin(j * 2.094) * R));
		t.tube(add(a, f(i)), add(c, f(i)), H * 0.0045, H * 0.0045, 5, FERRO);
		for (let j = 0; j < L; j++) t.beam(add(mix3(a, c, j / L), f(i)), add(mix3(a, c, (j + 1) / L), f(i + 1)), H * 0.0045, H * 0.0045, j % 2 ? RUG_ : FERRO);
	}
	t.tube(a, c, H * 0.006, H * 0.006, 6, NIX, em(LUCE, 5));
	// testa: un mozzo, le fronde, e in mezzo l'antenna
	t.tube(mad(c, d, -H * 0.02), mad(c, d, H * 0.03), H * 0.03, H * 0.024, 12, FERRO);
	t.corona(mad(c, d, H * 0.01), d, H * 0.028, H * 0.034, H * 0.012, 12, OSSO_C);
	t.tube(mad(c, d, H * 0.03), mad(c, d, H * 0.2), H * 0.005, H * 0.002, 6, CROMO);
	for (let i = 0; i < 4; i++) t.corona(mad(c, d, H * (0.07 + i * 0.03)), d, H * 0.004, H * (0.026 - i * 0.005), H * 0.003, 12, i % 2 ? CROMO : OTTONE);
	t.tube(mad(c, d, H * 0.195), mad(c, d, H * 0.205), H * 0.006, H * 0.006, 6, NIX, em([1, 0.1, 0.05], 10));
	const n = 17;
	for (let i = 0; i < n; i++) {
		const g = i * 2.399,
			v = i / n,
			f = [Math.cos(g), 0, Math.sin(g)],
			l = H * (0.33 + 0.05 * r()),
			e0 = lerp(1.05, -0.2, v),
			o = mad(c, f, H * 0.024),
			Pn = [];
		let p = o,
			e = e0;
		for (let j = 0; j < 6; j++) {
			Pn.push(p);
			p = add(p, [f[0] * Math.cos(e) * (l / 5), Math.sin(e) * (l / 5), f[2] * Math.cos(e) * (l / 5)]);
			e -= 0.34 + 0.05 * r();
		}
		C.lunga(Pn, [-f[2], 0, f[0]], H * 0.066, 8, mul([1, 1, 0.9], 0.8 + 0.4 * r()), u => 0.09 * u * u, { cavo: 0.35 });
	}
	for (let i = 0; i < 6; i++) {
		// datteri: lampadine a grappolo
		const g = i * 1.05,
			o = add(c, [Math.cos(g) * H * 0.03, -H * 0.02, Math.sin(g) * H * 0.03]);
		for (let k2 = 0; k2 < 5; k2++) {
			const e = add(o, [Math.cos(g) * H * 0.012 * k2, -H * (0.012 + 0.014 * k2), Math.sin(g) * H * 0.012 * k2]);
			C.stelo([e, add(e, [0, -0.05, 0]), add(e, [0, -0.13, 0])], [0.012, 0.045, 0.012], 6, k2 % 2 ? [0.62, 0.24, 0.05] : [0.7, 0.42, 0.08], { k: 1, e: () => em(LUCE, k2 % 2 ? 7 : 4), sw: () => 0.03 });
		}
	}
	V.ferro(t);
	return [V, C];
}
const RUG_ = [0.36, 0.13, 0.05];

// ---------------------------------------------------------------- dove crescono
const FORME_E = {
	dracena: [dracenaA, 41, 7.6, 0.62],
	dracena2: [dracenaA, 7, 6.2, 0.5],
	baobab: [baobabA, 13, 10.5, 2.5],
	viaggiatore: [viaggiatoreA, 5, 9, 0.6],
	cactus: [cactusA, 9, 5.4, 0.5],
	cactus2: [cactusA, 28, 4.4, 0.42],
	acacia: [acaciaA, 3, 8.5, 0.5],
	olivo: [(s, h) => acaciaA(s, h, 5), 19, 7, 0.55],
	palma: [palmaA, 6, 11, 0.45]
};
const BOSCO = [
	// attorno alla via dal campo alla porta, dove le vene si incrociano
	['acacia', -24, 470, 1], ['cactus', 20, 458, 1.1], ['dracena2', 30, 536, 0.95], ['dracena', 12, 380, 1.2], ['palma', -42, 352, 1.05], ['viaggiatore', -14, 254, 1.05],
	['baobab', 70, 262, 1], ['acacia', 118, 412, 1.05], ['cactus2', 128, 300, 1.2], ['palma', 172, 176, 1.1], ['dracena', -120, 150, 1.15], ['olivo', -118, 66, 1.1],
	['viaggiatore', -152, -12, 1.15], ['baobab', -232, -120, 1.05], ['cactus', -284, -196, 1.15], ['acacia', 40, 96, 1.15], ['dracena', 92, -14, 1.2], ['cactus2', 136, -96, 1.2],
	['viaggiatore', 250, -146, 1.15], ['olivo', 330, -160, 1.2], ['baobab', 58, -170, 1], ['palma', 14, -262, 1.2], ['dracena2', -12, -346, 1.25], ['olivo', -146, 372, 1.05],
	['baobab', -60, 548, 0.92], ['cactus2', 44, 566, 0.95], ['palma', 36, 486, 0.9], ['cactus', -70, 398, 1], ['dracena2', -196, 262, 1.1], ['viaggiatore', 214, 250, 1.1],
	['cactus', 236, 300, 1.05], ['dracena', -250, 70, 1.1], ['cactus2', -210, 10, 1.1], ['acacia', -300, 120, 1.2], ['palma', 100, -300, 1.1], ['cactus', 40, -390, 1.2]
];
function buildBosco() {
	const F = {};
	crescita.dep ??= depthViva({});
	for (const [k, x, z, s] of BOSCO) {
		const [f, sd, H, rag] = FORME_E[k];
		let q = null;
		for (let i = 0; i < 18 && !q; i++) {
			const a = x + Math.sin(i * 2.4) * i * 1.5,
				c = z + Math.cos(i * 2.4) * i * 1.5;
			if (propFree(a, groundAt(a, c), c) && groundN(a, c, rag + 0.6)[1] > 0.86) q = [a, Math.min(groundAt(a, c), groundAt(a + rag, c), groundAt(a - rag, c), groundAt(a, c + rag), groundAt(a, c - rag)) + 0.06, c];
		}
		if (!q) continue;
		((esotiche.posti ??= {})[k] ??= []).push([...q, s, H]);
		if (!F[k]) {
			const [V, C, o] = f(sd, H),
				g = [V.geo(), C.geo()];
			F[k] = { g, o, l: [[lite(g[0], 0.1), lite(g[0], 0.3)], [sfoltisci(g[1], 4, 1.75)]] };
			g.forEach(a => a.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, H * 0.5, 0), H * 0.75));
			// le foglie lunghe non sono riquadri: da lontano si tengono cosi come sono, piu leggere
			if (!F[k].l[1][0].index.count) F[k].l[1] = [lite(g[1], 0.35)];
		}
		const e = F[k],
			giro = x * 0.7 + z;
		e.g.forEach((g, i) => {
			const m = new THREE.Mesh(g, (crescita.matB ??= vivaMat({ sw: 1, ink: 0.013, trama: 0.35 })));
			m.position.set(...q);
			m.rotation.y = giro;
			m.scale.setScalar(s);
			m.updateMatrixWorld();
			m.matrixAutoUpdate = false;
			if (!i) ombraLieve(m, [0.12, 0.35]);
			else {
				const d = new THREE.Mesh(g, crescita.dep);
				d.matrix.copy(m.matrix);
				d.matrixAutoUpdate = false;
				d.matrixWorldNeedsUpdate = true;
				d.userData.di = m;
				storia.ombre.add(d);
				crescita.alberi.push(d);
			}
			m.userData.lod = 0;
			world.scene.add(m);
			crescita.M.push(m);
			daLontano(m, e.l[i], i ? [90] : [45, 130]);
		});
		storia.cil.push([q[0], q[2], rag * s, q[1] - 1, q[1] + H * 0.4 * s]);
		if (k === 'baobab') esotiche.acqua.push([q[0], q[1], q[2], rag * s]);
	}
}
// chi si ferma sotto un baobab beve
function stepAcqua(dt) {
	const h = hero;
	if (!game.on || game.cine || h.dead || h.hp >= h.max) return (esotiche.t = 0);
	const b = esotiche.acqua.find(([x, , z, r]) => Math.hypot(h.pos.x - x, h.pos.z - z) < r + 2.6);
	if (!b || h.board || game.foe) return (esotiche.t = 0);
	esotiche.t = (esotiche.t || 0) + dt;
	if (esotiche.t > 0.6) {
		h.hp = Math.min(h.max, h.hp + 38 * dt);
		if (Math.random() < dt * 9) puff(h.pos.x + (Math.random() - 0.5) * 0.7, h.pos.y + 1 + Math.random(), h.pos.z + (Math.random() - 0.5) * 0.7, 0, 0.7, 0, 0.06, 0.6, 2);
		if (!esotiche.detto) {
			esotiche.detto = true;
			say('Il baobab tiene l’acqua per chi passa. Bevi.', 4);
			voce.goccia?.();
		}
	}
}
storia.passo.push(stepAcqua);
