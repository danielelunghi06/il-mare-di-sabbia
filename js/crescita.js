'use strict';
// Quello che cresce sulle rovine: rampicanti di cavo sui palazzi, alberi con le foglie a pannello, l'agave che ha spaccato la cupola.

const CORT = [0.16, 0.105, 0.065],
	CORT2 = [0.3, 0.22, 0.14],
	GOMMA = [0.035, 0.04, 0.055];
const crescita = { M: [], alberi: [] };
// una forma ferma nel mondo. lod: 0 sempre, 1 solo da vicino, 2 solo da lontano
function pianta3(b, o = {}) {
	if (!b.p.length) return null;
	const m = new THREE.Mesh(b.geo(), o.mat || (crescita.mat ??= vivaMat({ sw: 1, ink: 0.022, trama: 0.35 })));
	if (o.at) {
		m.position.set(...o.at);
		m.rotation.y = o.giro || 0;
		m.scale.setScalar(o.s || 1);
	}
	m.updateMatrixWorld();
	m.matrixAutoUpdate = false;
	m.geometry.computeBoundingSphere();
	m.geometry.boundingSphere.radius += o.gioco || 3;
	m.userData.lod = o.lod || 0;
	m.userData.lim = o.lim || 170;
	world.scene.add(m);
	crescita.M.push(m);
	if (o.st) ombraLieve(m, o.cella || 0.45, o.st === 1);
	if (o.ombra) {
		// chi ha foglie che girano fa ombra con un materiale suo, solo da vicino
		const s = new THREE.Mesh(m.geometry, (crescita.dep ??= depthViva({})));
		s.matrix.copy(m.matrix);
		s.matrixAutoUpdate = false;
		s.matrixWorldNeedsUpdate = true;
		s.userData.di = m;
		storia.ombre.add(s);
		crescita.alberi.push(s);
	}
	return m;
}
// dove sta la facciata guardando il palazzo da fuori, a una certa altezza
function facciata(b, x, z, y, tx, tz) {
	const a = b.W(x, y, z),
		e = b.W(tx, y, tz),
		f = bldRay(a, e);
	return f < 0.985 ? [lerp(x, tx, f), y, lerp(z, tz, f)] : null;
}
const FOGLIA = [0.11, 0.2, 0.05],
	FOGLIA2 = [0.27, 0.36, 0.1],
	verde = r => mix3(FOGLIA, FOGLIA2, r());
// riquadro di foglie, fermo: centro c, faccia n, mezzo lato h, girato di a
function fronda(T, c, n, h, a, col, sw = 0) {
	h = Math.max(1, Math.round(h * 64 * 1.12)) / 64; // misura tonda: lo shader la usa per scegliere il ramo
	a = (a - 3) * 0.2; // i rami pendono: la punta sta sempre in basso
	const s = nrm(crs([0.02, 1, 0.01], n)),
		t = crs(n, s),
		x = add(mul(s, Math.cos(a) * h), mul(t, Math.sin(a) * h)),
		y = add(mul(s, -Math.sin(a) * h), mul(t, Math.cos(a) * h)),
		o = T.m,
		N = nrm(add(n, [0, 0.55, 0]));
	[
		[-1, -1],
		[1, -1],
		[1, 1],
		[-1, 1]
	].forEach(([i, j]) => T.v(add(c, add(mul(x, i), mul(y, j))), N, col, 7, [(i + 1) * h, (j + 1) * h, 2 * h, 2 * h], null, null, sw));
	T.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
}
// cespuglio: riquadri incrociati
function cespuglio(r, T, p, s, sw = 0.02) {
	const g = r() * 3;
	for (let i = 0; i < 3; i++) {
		const a = g + i * 1.05;
		fronda(T, add(p, [0, s * (0.55 + 0.2 * r()), 0]), nrm([Math.cos(a), 0.25, Math.sin(a)]), s * (0.8 + 0.4 * r()), r() * 6, verde(r), sw);
	}
	fronda(T, add(p, [0, s * 0.95, 0]), nrm([r() - 0.5, 1.2, r() - 0.5]), s * 0.9, r() * 6, mix3(verde(r), FOGLIA2, 0.5), sw);
}
// edera: copre le facciate a chiazze, fitta in basso, e scola verso l'alto lungo i rampicanti
function edera(b, r, T, H, copre, s = 1.3) {
	const lung = b.d.long ? b.d.r : 0,
		R = b.d.r * (b.d.long ? 0.6 : 1.25) + 6,
		giro = lung ? 4 * lung : TAU * b.d.r,
		nx = Math.round(giro / (s * 1.25)),
		sd = b.i * 17.3;
	for (let y = 0.6; y < H; y += s * 0.95)
		for (let i = 0; i < nx; i++) {
			const u = (i + r() * 0.8) / nx,
				v = u * giro,
				k = pn(v / 11 + sd, y / 15) * 0.8 + pn(v / 3.6 + sd, y / 13 + 9) * 0.55 + 0.42 * copre - (y / H) * 0.62;
			if (k < 0.12) continue;
			const vs = u < 0.5 ? 1 : -1,
				X = lung ? ((u < 0.5 ? u : 1 - u) * 4 - 1) * lung : Math.cos(u * TAU) * R,
				Z = lung ? vs * R : Math.sin(u * TAU) * R,
				q = facciata(b, X, Z, y + r() * 0.6, lung ? X : 0, 0);
			if (!q) continue;
			const w = b.W(...q),
				a = lung ? [0, 0, vs] : nrm([X, 0, Z]),
				n = nrm(add(sub(b.W(...a), b.W(0, 0, 0)), [(r() - 0.5) * 0.8, 0.15 + 0.4 * r(), (r() - 0.5) * 0.8]));
			fronda(T, mad(w, n, 0.18 + 0.3 * r()), n, s * (0.62 + 0.5 * r()) * (0.75 + Math.min(0.5, k)), r() * 6, verde(r), 0.012);
		}
}
// bordo fiorito: cespugli che traboccano da un cornicione
function bordo(r, T, a, b, n, s, vuoto = 0.3) {
	const N = Math.round(len(sub(b, a)) / (s * 1.1));
	for (let i = 0; i < N; i++) {
		const p = mix3(a, b, (i + r()) / N),
			k = 0.5 + 0.7 * pn(p[0] / 7 + p[1] * 0.3, p[2] / 7 + 3);
		if (k < vuoto) continue;
		cespuglio(r, T, mad(p, n, 0.1), s * (0.6 + 0.6 * k));
		for (let j = 1; j < 1 + 4 * k * r(); j++) fronda(T, add(mad(p, n, 0.45 + 0.1 * j), [0, 0.2 - j * s * 0.85, 0]), nrm(add(n, [0, 0.3, 0])), s * (0.85 - 0.1 * j), r() * 6, verde(r), 0.02 + 0.015 * j);
	}
}
// un mazzo di foglie attorno a un punto: vere e pannelli insieme. T = forme da vicino, L = da lontano
function fogliame(r, T, L, p, R, n, s) {
	for (let i = 0; i < n; i++) {
		const a = r() * TAU,
			d = R * Math.sqrt(r()),
			c = add(p, [Math.cos(a) * d, (r() - 0.35) * R * 0.9, Math.sin(a) * d]),
			k = s * (0.6 + 0.8 * r());
		if (r() < 0.42) T.pan(c, k * 0.62, k * 0.86, CELLA, 2, em(ACQ, 4), 0.02);
		else T.pan(c, k * 0.5, k, verde(r), 6, null, 0.03);
	}
	const a = r() * TAU;
	fronda(T, p, nrm([Math.cos(a), 0.4, Math.sin(a)]), R * 0.9, r() * 6, verde(r), 0.02);
	fronda(T, p, nrm([Math.sin(a), 0.6, -Math.cos(a)]), R * 0.85, r() * 6, verde(r), 0.02);
	if (L) fronda(L, p, nrm([Math.cos(a), 0.3, Math.sin(a)]), R * 1.25, r() * 6, verde(r));
}
// tralcio: pende da p per l metri, con foglie, fiori e una luce in fondo
function tralcio(r, T, L, p, l, n = [0, 0, 0], s = 0.42) {
	const K = [],
		q = 5,
		f = r() * 6;
	for (let k = 0; k <= q; k++) {
		const u = k / q,
			o = Math.sin(Math.min(1, u * 2.4) * 1.5) * 0.55;
		K.push([p[0] + n[0] * o + 0.16 * Math.sin(f + k * 1.9), p[1] + (k ? 0 : 0.15) - l * u, p[2] + n[2] * o + 0.16 * Math.cos(f + k * 1.4)]);
	}
	const sw = v => v * v * 0.012 * l;
	T.stelo(K, [0.05, 0.035, 0.015], 3, r() < 0.5 ? GOMMA : [0.13, 0.17, 0.06], { k: 4, e: () => em(r() < 0.5 ? ACQ : LUCE, 2), sw });
	const m = Math.max(3, Math.round(l * 1.5));
	for (let i = 0; i < m; i++) {
		const u = (i + r()) / m,
			c = add(interp3(K, u), [(r() - 0.5) * 0.4, 0, (r() - 0.5) * 0.4]),
			k = s * (1.15 - 0.55 * u) * (0.7 + 0.6 * r());
		if (r() < 0.3) T.pan(c, k * 0.62, k * 0.86, CELLA, 2, em(ACQ, 4), sw(u));
		else T.pan(c, k * 0.52, k, verde(r), 6, null, sw(u));
	}
	const e = K[q];
	T.pan(e, 0.2, 0.2, mul(GIN, 0.95), 5, em(LUCE, 8), sw(1));
	if (l > 5) T.pan(interp3(K, 0.62), 0.16, 0.16, r() < 0.5 ? FUX : GIN, 5, em(r() < 0.5 ? LFUX : LUCE, 7), sw(0.6));
	if (L) {
		const w = 0.34 + 0.3 * r(),
			t = nrm([n[2] + 0.01, 0, -n[0] + 0.3 * (r() - 0.5)]);
		L.quad(mad(K[1], t, -w), mad(K[1], t, w), mad(e, t, w * 0.25), mad(e, t, -w * 0.25), verde(r), 0);
		L.pan(e, 0.42, 0.42, GIN, 1, em(LUCE, 8));
	}
}
// tenda di tralci lungo un bordo, da a a b (punti del mondo)
function tenda(r, T, L, a, b, passo, l0, l1, n, s) {
	const D = len(sub(b, a)),
		N = Math.max(1, Math.round(D / passo));
	for (let i = 0; i < N; i++) {
		const u = (i + r()) / N,
			p = mix3(a, b, u),
			k = 0.5 + 0.5 * pn(p[0] / 6 + p[1], p[2] / 6 + 5); // a ciocche, con dei vuoti
		if (k < 0.3) continue;
		tralcio(r, T, L && i % 2 ? L : null, p, lerp(l0, l1, Math.pow(r(), 1.5) * (0.4 + k)), n, s);
	}
}
// fusto che sale: vero alla base, stretto nei suoi cavi
function fusto(r, V, C, L, Q, gr, fo = 1) {
	const n = Q.length,
		h = u => gr * (1 - 0.78 * u) + 0.03;
	V.stelo(Q, h, gr > 0.6 ? 9 : 7, u => mix3(CORT, mix3(CORT2, VERDE, 0.5), u), { forma: (u, a) => 1 + 0.17 * Math.sin(a * 2 + u * n * 0.9) + 0.09 * Math.sin(a * 5 - u * n * 1.3) });
	L.stelo(
		Q.filter((_, i) => i % 3 === 0 || i === n - 1),
		u => h(u) * 1.35,
		4,
		u => mix3(CORT, VERDE, 0.4 + 0.4 * u)
	);
	for (let c = 0; c < 3; c++) {
		const f = c * 2.1 + r(),
			K = Q.map((p, i) => {
				const u = i / (n - 1),
					w = h(u) * 1.08 + 0.05,
					t = f + i * 0.5 * (c === 1 ? -0.8 : 1);
				return [p[0] + Math.cos(t) * w, p[1] + 0.25 * Math.sin(t * 1.3), p[2] + Math.sin(t) * w];
			});
		C.stelo(K, u => (0.045 + 0.09 * gr) * (1 - 0.6 * u), 4, [GOMMA, [0.05, 0.16, 0.15], [0.32, 0.2, 0.03]][c], { k: 4, e: () => em(c ? LUCE : ACQ, 5) });
	}
	for (let i = 2; i < n; i += 1) {
		const u = i / n,
			k = gr * (1 - 0.5 * u);
		if (r() < 0.82) fogliame(r, C, i % 3 === 0 ? L : null, add(Q[i], [(r() - 0.5) * k, 0.2, (r() - 0.5) * k]), (0.8 + 1.5 * k) * fo, 4 + ((3 * r()) | 0), (0.34 + 0.45 * k) * fo);
	}
}
function radici(r, V, b, o, n0, gr, quante) {
	for (let i = 0; i < quante; i++) {
		const a = ((i + r() * 0.6) / quante - 0.5) * 2.7,
			d = [n0[0] * Math.cos(a) - n0[2] * Math.sin(a), 0, n0[2] * Math.cos(a) + n0[0] * Math.sin(a)],
			l = (3 + 6 * r()) * (0.6 + gr * 1.6),
			K = [b.W(...add(o, [0, 0.9 + gr, 0]))];
		for (let k = 1; k < 7; k++) {
			const w = b.W(...mad(o, d, (l * k) / 6)),
				y = groundAt(w[0], w[2]);
			K.push([w[0] + Math.sin(k * 1.7 + a) * 0.4, y + gr * (0.75 - 0.2 * k), w[2] + Math.cos(k * 2.1 + a) * 0.4]);
		}
		V.stelo(catmull(K, 13), u => gr * (0.8 - 0.6 * u), 6, u => mix3(CORT, CORT2, u), { forma: (u, g) => 1 + 0.15 * Math.sin(g * 3 + u * 20) });
	}
}
function rampicante(b, r, g0, H, gr, V, C, L) {
	// sale a passi tenendosi alla facciata
	const lung = b.d.long ? b.d.r * 0.78 : 0,
		R = b.d.r * (b.d.long ? 0.6 : 1.25) + 6,
		P = [];
	let g = g0,
		last = null,
		giu = 0;
	const x0 = lung ? (r() * 2 - 1) * lung : 0,
		verso = g0 > Math.PI ? -1 : 1;
	for (let y = 0.4; y < H; y += 1.6 + r()) {
		g += (r() - 0.5) * (lung ? 0 : 0.2);
		const X = lung ? x0 + Math.sin(y * 0.21 + g0 * 9) * 3 : Math.cos(g) * R,
			Z = lung ? verso * R : Math.sin(g) * R,
			q = facciata(b, X, Z, y, lung ? X : 0, 0);
		if (!q) {
			if (!last || ++giu > 2) break;
			P.push([last[0] + (r() - 0.5) * 0.4, y, last[2] + (r() - 0.5) * 0.4]);
			continue;
		}
		giu = 0;
		const p = mad(q, nrm(lung ? [0, 0, verso] : [X, 0, Z]), gr * 0.7 + 0.1 * r());
		if (last && Math.hypot(p[0] - last[0], p[2] - last[2]) > 7) break;
		P.push(p);
		last = p;
	}
	if (P.length < 4) return;
	const n0 = nrm(lung ? [0, 0, verso] : [Math.cos(g0), 0, Math.sin(g0)]),
		Q = catmull(
			P.map(p => b.W(...p)),
			Math.min(80, Math.round(P.length * 1.5))
		);
	fusto(r, V, C, L, Q, gr);
	radici(r, V, b, P[0], n0, gr, 4);
	const w0 = b.W(0, 0, 0),
		w1 = b.W(...n0),
		n = sub(w1, w0);
	for (let i = 6; i < Q.length; i += 2)
		if (r() < 0.3) {
			const l = Math.min(3 + 9 * r(), Q[i][1] - groundAt(Q[i][0], Q[i][2]) - 1.8);
			if (l > 2) tralcio(r, C, L, mad(Q[i], n, gr), l, n, 0.4);
		}
}
// ogni palazzo ha il suo modo di essere preso
const PRESA = {
	gradoni(b, r, V, C, L, E) {
		// giardini pensili: tende da ogni terrazza, alberi in cima
		const Hf = [36, 28.5, 21, 14];
		Hf.forEach((f, k) => {
			const y = (k + 1) * 7.2 + 0.25,
				q = f + 0.35;
			[
				[-q, -q, q, -q, 0, -1],
				[q, -q, q, q, 1, 0],
				[q, q, -q, q, 0, 1],
				[-q, q, -q, -q, -1, 0]
			].forEach(([x0, z0, x1, z1, nx, nz]) => {
				const n = sub(b.W(nx, 0, nz), b.W(0, 0, 0));
				tenda(r, C, L, b.W(x0, y, z0), b.W(x1, y, z1), 2.6, 2, 9.5, n, 0.6);
				bordo(r, E, b.W(x0, y, z0), b.W(x1, y, z1), n, 1.25, 0.34);
			});
		});
	},
	disco(b, r, V, C, L, E) {
		// medusa: dal bordo del disco pendono tralci lunghi
		for (let i = 0; i < 66; i++) {
			const a = (i / 66) * TAU + 0.05 * r(),
				p = b.W(Math.cos(a) * 32.4, 57.6, Math.sin(a) * 32.4),
				n = sub(b.W(Math.cos(a), 0, Math.sin(a)), b.W(0, 0, 0));
			if (pn(i * 0.23, 4.4) > -0.3) {
				tralcio(r, C, i % 2 ? L : null, p, 7 + 27 * Math.pow(r(), 1.4), n, 0.85);
				for (let j = 0; j < 4; j++) fronda(E, add(mad(p, n, 0.3), [(r() - 0.5) * 2, 0.6 - j * 1.7 * r(), (r() - 0.5) * 2]), n, 1.5 + r(), r() * 6, verde(r), 0.03);
			}
		}
	},
	lama(b, r, V, C, L, E) {
		// il giardino vuoto nel mezzo non e piu vuoto
		tenda(r, C, L, b.W(5, 72.4, 7.4), b.W(20, 72.4, 7.4), 0.9, 8, 38, sub(b.W(0, 0, 1), b.W(0, 0, 0)), 1);
		tenda(r, C, L, b.W(20, 72.4, -7.4), b.W(5, 72.4, -7.4), 0.9, 8, 38, sub(b.W(0, 0, -1), b.W(0, 0, 0)), 1);
		tenda(r, C, L, b.W(5, 101.4, 6.9), b.W(20, 101.4, 6.9), 1.2, 3, 14, sub(b.W(0, 0, 1), b.W(0, 0, 0)), 0.9);
		tenda(r, C, L, b.W(-23, 156.4, 7.5), b.W(23, 156.4, 7.5), 1.7, 6, 30, sub(b.W(0, 0, 1), b.W(0, 0, 0)), 1.1);
		tenda(r, C, L, b.W(23, 156.4, -7.5), b.W(-23, 156.4, -7.5), 1.7, 6, 30, sub(b.W(0, 0, -1), b.W(0, 0, 0)), 1.1);
		for (const z of [-1, 1]) {
			const n = sub(b.W(0, 0, z), b.W(0, 0, 0));
			bordo(r, E, b.W(-23, 156.3, 7.3 * z), b.W(23, 156.3, 7.3 * z), n, 2.4, 0.2);
			bordo(r, E, b.W(5, 72.3, 7.2 * z), b.W(20, 72.3, 7.2 * z), n, 2.6, 0.05);
		}
		for (let i = 0; i < 16; i++) cespuglio(r, E, b.W(lerp(5.5, 19.5, r()), 72.4, lerp(-6, 6, r())), 2 + 2.4 * r());
	},
	elica(b, r, V, C, L, E) {
		// un tronco solo che segue la vite della torre
		const d = b.d,
			N = (d.h / 6) | 0,
			tap = d.tap || 0.22,
			P = [],
			giri = d.h > 200 ? 2.6 : 2.1,
			top = d.h > 200 ? 0.93 : 0.8;
		for (let i = 0; i <= 74; i++) {
			const u = (i / 74) * top,
				k = u * N,
				q = (1 - tap * Math.pow(u, 1.3)) * d.R,
				a = 0.6 + giri * TAU * u,
				s = ((((a - (d.tw * k) / N) / TAU) * d.m) % 1 + 1) % 1,
				w = (q * Math.cos(Math.PI / d.m)) / Math.cos((s - 0.5) * (TAU / d.m)) + 0.75; // resta appoggiato ai lati del poligono
			P.push(b.W(Math.cos(a) * w, u * d.h - 0.5, Math.sin(a) * w));
		}
		fusto(r, V, C, L, P, 1.15, 1.9);
		radici(r, V, b, [Math.cos(0.6) * d.R, 0, Math.sin(0.6) * d.R], [Math.cos(0.6), 0, Math.sin(0.6)], 1, 6);
		for (let i = 9; i < P.length; i++) {
			const p = P[i],
				q = nrm([p[0] - d.x, 0, p[2] - d.z]);
			if (r() < 0.62) tralcio(r, C, L, mad(p, q, 0.7), 4 + 15 * r(), q, 0.9);
		}
	},
	chiocciola(b, r, V, C, L, E) {
		for (let i = 0; i < 54; i++) {
			const a = (i / 54) * TAU,
				p = b.W(Math.cos(a) * 29.3, 44, Math.sin(a) * 29.3);
			const n = sub(b.W(Math.cos(a), 0, Math.sin(a)), b.W(0, 0, 0));
			if (pn(i * 0.27, 9.4) > -0.25) {
				tralcio(r, C, i % 2 ? L : null, p, 5 + 24 * r() * r(), n, 0.8);
				for (let j = 0; j < 4; j++) fronda(E, add(mad(p, n, 0.2), [(r() - 0.5) * 2, 1.4 - j * 1.8 * r(), (r() - 0.5) * 2]), n, 1.4 + r(), r() * 6, verde(r), 0.02);
			}
		}
	}
};
function buildRampicanti() {
	blds.forEach((b, i) => {
		const r = rng(i * 131 + 17),
			V = new Ibr(),
			C = new Ibr(),
			L = new Ibr(),
			E = new Ibr(),
			f = b.d.f,
			n = { capsule: 9, gradoni: 9, elica: 4, cupola: 9, caduto: 16, lama: 9, disco: 6, hangar: 14, chiocciola: 8 }[f] || 6,
			H = { capsule: 38, gradoni: 22, elica: 60, cupola: 26, caduto: 24, lama: 84, disco: 52, hangar: 24, chiocciola: 42 }[f] || 30;
		for (let k = 0; k < n; k++) rampicante(b, r, ((k + r() * 0.7) / n) * TAU, H * (0.45 + 0.65 * r()), 0.2 + 0.5 * r() * r(), V, C, L);
		PRESA[f]?.(b, r, V, C, L, E);
		const [he, ce, se] = { capsule: [30, 0.9, 1.3], gradoni: [28, 0.75, 1.35], elica: [46, 0.9, 1.7], cupola: [30, 0.55, 1.5], caduto: [22, 1, 1.5], lama: [78, 0.95, 1.8], disco: [50, 0.8, 1.4], hangar: [24, 0.9, 1.6], chiocciola: [44, 0.8, 1.6] }[f];
		edera(b, r, E, he, ce, se);
		const ed = pianta3(E, { mat: (crescita.matE ??= vivaMat({ sw: 1, ink: 0 })) });
		if (ed) daLontano(ed, sfoltisci(ed.geometry, 3, 1.6), 300);
		pianta3(V, { st: 1, lod: 1, lim: 210 });
		pianta3(C, { lod: 1, lim: 210 });
		pianta3(L, { lod: 2, lim: 210, mat: (crescita.matL ??= vivaMat({ ink: 0 })) });
	});
}

// ---------------------------------------------------------------- l'agave della cupola: fiorisce una volta sola
function buildAgave() {
	const b = blds[3],
		V = new Ibr(),
		C = new Ibr(),
		r = rng(77),
		top = 37,
		O = b.W(0, top, 0),
		foglia = (g, L, el, w) => {
			// foglia carnosa: canale di sette punti, spina in punta, denti sul margine
			const dr = [Math.cos(g), 0, Math.sin(g)],
				s = [-dr[2], 0, dr[0]],
				n = 15,
				B = V.m,
				S = [],
				q = [
					[-1, 0.16],
					[-0.62, -0.1],
					[0, -0.24],
					[0.62, -0.1],
					[1, 0.16],
					[0.5, 0.1],
					[-0.5, 0.1]
				];
			let p = mad(O, dr, 2.2),
				e = el;
			for (let i = 0; i < n; i++) {
				const u = i / (n - 1),
					T = add(mul(dr, Math.cos(e)), [0, Math.sin(e), 0]),
					N = add(mul(dr, -Math.sin(e)), [0, Math.cos(e), 0]),
					W = w * (u < 0.3 ? lerp(0.62, 1, u / 0.3) : Math.pow(1 - (u - 0.3) / 0.7, 0.8)) + 0.03;
				S.push([p, W, N]);
				q.forEach(([x, y], j) => {
					const c = mad(mad(p, s, x * W), N, y * W * 1.5),
						m = Math.abs(x) > 0.9;
					V.v(c, nrm(add(mul(s, x * 0.7), mul(N, j < 5 ? (m ? 0.2 : -1) : 1))), m ? [0.52, 0.5, 0.2] : mix3([0.13, 0.25, 0.23], [0.33, 0.45, 0.39], clamp(u * 0.7 + (j > 4 ? 0.25 : 0) + 0.12 * pn(u * 9, j + g * 5), 0, 1)), 0, [u, j / 7, 0, 0], null, null, 0);
				});
				p = mad(p, T, L / (n - 1));
				e -= (0.09 + 0.1 * u) * (el > 1 ? 0.55 : 1.05);
			}
			for (let i = 0; i < n - 1; i++)
				for (let j = 0; j < 7; j++) {
					const a = B + i * 7 + j,
						c = B + i * 7 + ((j + 1) % 7);
					V.i.push(a, c, c + 7, a, c + 7, a + 7);
				}
			for (let i = 1; i < n - 1; i++)
				for (const x of [-1, 1]) {
					const [c, W, N] = S[i],
						o = mad(mad(c, s, x * W), N, 0.24 * W),
						h = 0.5 + 0.35 * W;
					V.stelo([o, mad(mad(o, s, x * h * 0.7), dr, -h * 0.35)], [0.16, 0.01], 3, [0.22, 0.12, 0.06]);
				}
			// una nervatura di cavo che porta la luce fino in punta
			C.stelo(
				S.map(([c, W, N]) => mad(c, N, 0.2 * W + 0.06)),
				[0.16, 0.12, 0.04],
				4,
				[0.04, 0.15, 0.14],
				{ k: 4, e: () => em(ACQ, 5) }
			);
		};
	for (let i = 0; i < 30; i++) {
		const k = i / 30;
		foglia(i * 2.399, lerp(40, 20, k) * (0.85 + 0.3 * r()), lerp(0.42, 1.32, k), lerp(3.1, 2.0, k));
	}
	// lo stelo, alto due volte la cupola, e i rami a candelabro
	const H = 96,
		P = [];
	for (let i = 0; i < 12; i++) P.push([O[0] + 2.4 * Math.sin(i * 0.33), O[1] + (H * i) / 11, O[2] + 1.6 * Math.sin(i * 0.27 + 1)]);
	const Q = catmull(P, 40);
	V.stelo(Q, u => lerp(1.5, 0.35, Math.pow(u, 0.8)), 9, u => mix3([0.2, 0.3, 0.2], [0.42, 0.34, 0.16], u), { forma: (u, a) => 1 + 0.07 * Math.sin(a * 3 + u * 40) });
	for (let i = 2; i < 24; i++) {
		// brattee sul fusto
		const p = Q[i],
			g = i * 2.399,
			t = [Math.cos(g), 0, Math.sin(g)];
		V.lama([mad(p, t, 0.9), add(mad(p, t, 1.7), [0, 1.6, 0]), add(mad(p, t, 1.9), [0, 4, 0])], [0.8, 0.6, 0.02], (u, k) => mix3([0.2, 0.3, 0.2], [0.5, 0.42, 0.2], u));
	}
	crescita.fiori = [];
	for (let i = 0; i < 26; i++) {
		const u = lerp(0.46, 0.995, i / 25),
			p = interp3(Q, u),
			g = i * 2.399,
			l = lerp(17, 3.5, Math.pow(i / 25, 1.15)) * (0.85 + 0.3 * r()),
			t = [Math.cos(g), 0, Math.sin(g)],
			e = add(mad(p, t, l), [0, l * 0.36, 0]),
			m = add(mad(p, t, l * 0.55), [0, l * 0.06, 0]);
		V.stelo(catmull([p, m, e], 8), [0.42, 0.3, 0.2], 5, u => mix3([0.36, 0.34, 0.16], [0.4, 0.42, 0.14], u));
		for (let k = 0; k < 15; k++) {
			const a = k * 2.399,
				q = 0.55 * Math.sqrt(k) * (0.75 + 0.02 * l),
				c = add(e, [Math.cos(a) * q, 0.9 - q * 0.16 + 0.5 * r(), Math.sin(a) * q]);
			C.pan(c, 0.72 + 0.3 * r(), 0.72 + 0.3 * r(), mul(GIN, 0.85 + 0.25 * r()), 5, em(LUCE, 8));
			if (k % 5 === 1) V.stelo([e, mix3(e, c, 0.6), c], 0.06, 3, [0.36, 0.38, 0.14]);
		}
	}
	// radici che calano dentro la cupola, dal foro, senza toccare terra
	for (let i = 0; i < 16; i++) {
		const g = i * 2.399,
			q = 2 + 7 * r(),
			l = 9 + 17 * r(),
			K = [];
		for (let k = 0; k < 6; k++) K.push(b.W(Math.cos(g) * q * (0.5 + k * 0.12), top - 1 - (l * k) / 5, Math.sin(g) * q * (0.5 + k * 0.12)));
		(i % 3 ? V : C).stelo(catmull(K, 12), [0.3, 0.2, 0.05], 5, i % 3 ? u => mix3(CORT2, CORT, u) : GOMMA, i % 3 ? {} : { k: 4, e: () => em(LUCE, 5) });
	}
	const g = { mat: vivaMat({ ink: 0.05 }), gioco: 4 };
	daLontano(pianta3(V, { st: true, cella: 1.1, ...g }), [0.8, 1.7, 2.6], [130, 330, 620]);
	const fi = pianta3(C, g);
	daLontano(fi, sfoltisci(fi.geometry, 2, 1.4), 380);
}
function stepCrescita() {
	const p = cam.position;
	for (const m of crescita.M) {
		const s = m.geometry.boundingSphere,
			l = m.userData.lod;
		if (!l) continue;
		const d = Math.hypot(s.center.x - p.x, s.center.z - p.z) - s.radius * 0.6;
		m.visible = l === 1 ? d < m.userData.lim : d >= m.userData.lim;
	}
	for (const s of crescita.alberi) {
		const e = s.matrix.elements;
		s.visible = Math.hypot(e[12] - hero.pos.x, e[14] - hero.pos.z) < 40;
	}
}
storia.dopo.push(buildRampicanti, () => buildBosco(), buildAgave);
storia.passo.push(stepCrescita);
