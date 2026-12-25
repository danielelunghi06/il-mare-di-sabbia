'use strict';
// Le rovine piu grandi, tutte senza nome. La nave rimasta dove il mare se n'e andato, la biblioteca, l'altalena, il telefono che suona ancora.

const rovine = { scaffali: [], sabbia: [] };
const FERRO_P = [0.47, 0.36, 0.27], // ferro diventato pietra
	FERRO_S = [0.36, 0.235, 0.165],
	DORSI = [[0.68, 0.59, 0.47], [0.6, 0.44, 0.32], [0.54, 0.34, 0.26], [0.5, 0.5, 0.44], [0.66, 0.55, 0.36], [0.44, 0.44, 0.47], [0.74, 0.67, 0.56]];

// ---------------------------------------------------------------- la nave: da lontano e una balena
const NAVE = { x: 20, z: -20, yaw: 0.38, L: 64, rollio: 0.13, becco: 0.05, giu: 2.6 };
// un punto dello scafo. t da -1 (poppa) a 1 (prua), h da 0 (chiglia) a 1 (ponte), v lato
function scafo(t, h, v) {
	h = Math.max(h, 0);
	const L = NAVE.L,
		pr = clamp((t - 0.3) / 0.7, 0, 1),
		po = clamp((-t - 0.62) / 0.38, 0, 1),
		largo = 9.4 * (1 - Math.pow(pr, 2.1) * 0.985) * (1 - 0.3 * po * po),
		fondo = lerp(lerp(0.84, 0.03, Math.pow(pr, 0.8)), 0.12, Math.pow(po, 0.9)),
		// in mezzo le costole si richiudono in alto, come quelle di una balena
		gabbia = sst(0.62, 0.3, Math.abs(t + 0.02)),
		curva = 1 - 0.5 * gabbia * Math.pow(clamp((h - 0.5) / 0.5, 0, 1), 1.9),
		z = largo * lerp(fondo, 1, Math.pow(h, lerp(0.42, 0.95, Math.max(pr, po)))) * curva,
		ponte = 16.5 + 5.6 * pr * pr + 1.6 * po + 1.6 * gabbia,
		y0 = 5.2 * Math.pow(po, 2.2) + 1.1 * Math.pow(pr, 6);
	return [t * L + 8.5 * pr * pr * h * h, lerp(y0, ponte, h), v * z];
}
function buildNave() {
	const b = new Fos(),
		r = rng(1912),
		N = 27,
		T = i => lerp(-0.95, 0.945, i / (N - 1)),
		alto = [];
	// le costole
	for (let i = 0; i < N; i++) {
		const t = T(i),
			intero = t > 0.5 || t < -0.5;
		alto[i] = [0, 0];
		for (const v of [-1, 1]) {
			const m = intero ? 1 : clamp(0.84 + 0.2 * Math.sin(i * 0.9 + v) + 0.22 * (r() - 0.4) + (v < 0 ? 0.08 : 0), 0.5, 1),
				P = [];
			alto[i][v > 0 ? 1 : 0] = m;
			for (let k = 0; k <= 8; k++) P.push(scafo(t, (m * k) / 8, v));
			b.palo(P, [0.66, 0.6, 0.56, 0.5, 0.42, intero ? 0.3 : 0.16], mix3(FERRO_P, OSSO_, 0.35 + 0.4 * r()), { n: 19, m: 8, ru: 0.8, up: [1, 0, 0] });
		}
		if (i % 2 === 0 && t < 0.93) b.palo([scafo(t, 0.02, -1), scafo(t, 0, 0.01), scafo(t, 0.02, 1)], 0.3, FERRO_S, { n: 5, m: 6, ru: 0.9 });
	}
	// chiglia e dritto di prua
	b.palo([...Array(14)].map((_, i) => scafo(lerp(-0.97, 0.97, i / 13), 0, 0)), 0.55, FERRO_S, { n: 30, m: 7, ru: 0.9 });
	b.palo([0, 0.2, 0.45, 0.7, 0.9, 1.03].map(h => scafo(0.99, h, 0)), [0.5, 0.48, 0.46, 0.42, 0.36, 0.3], FERRO_P, { n: 16, m: 8, ru: 0.8, up: [0, 0, 1] });
	b.palo([0, 0.3, 0.7, 1].map(h => scafo(-0.985, h, 0)), 0.42, FERRO_P, { n: 10, m: 7, ru: 0.8, up: [0, 0, 1] });
	// correnti: le linee lunghe che ricuciono le costole, spezzate
	for (const h of [0.2, 0.42, 0.64, 0.83, 0.985])
		for (const v of [-1, 1]) {
			let P = [];
			const chiudi = () => {
				if (P.length > 1) b.palo(P, 0.2, mix3(FERRO_P, FERRO_S, r()), { n: P.length * 2, m: 5, ru: 0.9 });
				P = [];
			};
			for (let i = 0; i < N; i++) {
				if (alto[i][v > 0 ? 1 : 0] < h - 0.02 || (r() < 0.13 && T(i) < 0.45)) chiudi();
				else P.push(scafo(T(i), h, v * 1.004));
			}
			chiudi();
		}
	// lamiere: intere a prua e a poppa, brandelli in mezzo
	const lamiera = (t0, t1, h0, h1, v, col) => {
		const nx = 4,
			ny = 3,
			o = b.ora,
			sd = r() * 90,
			st = 0.985 + 0.012 * r();
		for (let j = 0; j <= ny; j++)
			for (let i = 0; i <= nx; i++) {
				const orlo = i === 0 || j === 0 || i === nx || j === ny ? 0.16 : 0,
					u = i / nx + (r() - 0.5) * orlo,
					w = j / ny + (r() - 0.5) * orlo,
					p = scafo(lerp(t0, t1, u), lerp(h0, h1, w), v * st);
				p[2] += 0.12 * pn(p[0] * 0.8 + sd, p[1] * 0.8) - (v * 0.35 * orlo > 0 ? 0.1 : -0.1) * r();
				b.p.push(...p);
				b.att({ col: mul(col, 0.85 + 0.3 * r()), gl: 0.95 }, u, w * TAU);
			}
		for (let j = 0; j < ny; j++)
			for (let i = 0; i < nx; i++) {
				const a = o + j * (nx + 1) + i;
				if (v > 0) b.i.push(a, a + 1, a + nx + 2, a, a + nx + 2, a + nx + 1);
				else b.i.push(a, a + nx + 2, a + 1, a, a + nx + 1, a + nx + 2);
			}
	};
	for (let i = 0; i < N - 1; i++)
		for (let j = 0; j < 7; j++)
			for (const v of [-1, 1]) {
				const t = (T(i) + T(i + 1)) / 2,
					k = t > 0.6 ? 0.94 : t > 0.42 ? 0.62 : t < -0.74 ? 0.86 : t < -0.52 ? 0.45 : j < 2 ? 0.42 : 0.1;
				if (r() > k - (j > 5 ? 0.12 : 0)) continue;
				if (Math.min(alto[i][v > 0 ? 1 : 0], alto[i + 1][v > 0 ? 1 : 0]) < (j + 1) / 7 - 0.03) continue;
				lamiera(T(i), T(i + 1), j / 7, (j + 1) / 7, v, mix3(FERRO_P, j < 3 ? FERRO_S : OSSO_, 0.3 + 0.5 * r()));
			}
	// ponte di prua e impavesata
	for (let i = 0; i < 6; i++) {
		const t = 0.62 + i * 0.062;
		b.palo([scafo(t, 1, -1), scafo(t, 1, 1)], 0.16, FERRO_P, { n: 4, m: 5 });
	}
	for (const v of [-1, 1]) {
		const P = [...Array(9)].map((_, i) => scafo(lerp(0.55, 0.985, i / 8), 1, v));
		b.palo(P.map(p => add(p, [0, 1.15, 0])), 0.07, OSSO_, { n: 20, m: 5 });
		P.forEach((p, i) => i % 1 === 0 && b.palo([p, add(p, [0, 1.15, 0])], 0.055, OSSO_, { n: 3, m: 5 }));
	}
	b.palo([scafo(0.86, 1, 0), add(scafo(0.86, 1, 0), [0.3, 7.5, 0]), add(scafo(0.86, 1, 0), [0.6, 12.5, 0.4])], [0.26, 0.17, 0.07], OSSO2, { n: 14, m: 7 });
	b.palo([add(scafo(0.86, 1, 0), [0.3, 8, -1.7]), add(scafo(0.86, 1, 0), [0.3, 8, 1.7])], 0.07, OSSO2, { n: 5, m: 5 });
	// l'ancora che pende, con la catena
	{
		const o = add(scafo(0.86, 0.8, 1), [0, 0, 0.4]);
		for (let i = 0; i < 9; i++) {
			const c = add(o, [0, -0.42 * i, 0.05 * i]),
				a = i % 2;
			b.loft([...Array(9)].map((_, k) => add(c, [a ? 0 : Math.cos((k / 8) * TAU) * 0.15, Math.sin((k / 8) * TAU) * 0.27, a ? Math.cos((k / 8) * TAU) * 0.15 : 0])), 0.05, undefined, { m: 5, col: FERRO_S, gl: 0.8, up: a ? [1, 0, 0] : [0, 0, 1], cap: false });
		}
		const c = add(o, [0, -3.9, 0.45]);
		b.palo([c, add(c, [0, -2.6, 0])], [0.13, 0.19], FERRO_P, { n: 6, m: 7 });
		b.palo([add(c, [-1.25, -1.5, 0]), add(c, [-0.95, -2.45, 0]), add(c, [0, -2.8, 0]), add(c, [0.95, -2.45, 0]), add(c, [1.25, -1.5, 0])], [0.05, 0.17, 0.24, 0.17, 0.05], FERRO_P, { n: 13, m: 7 });
		b.palo([add(c, [-0.7, -0.2, 0]), add(c, [0.7, -0.2, 0])], 0.09, FERRO_P, { n: 4, m: 6 });
	}
	// il castello di poppa: quattro piani di finestre vuote, mezzo crollato
	{
		const q = b.ora,
			W = 7.2,
			X = 5.2;
		for (let f = 0; f < 5; f++) {
			const y = f * 2.9,
				w = W - f * 0.55,
				x = X - f * 0.5,
				rotto = f === 4 ? 0.45 : 1;
			b.blocco([-(1 - rotto) * x, y, 0], [x * rotto, 0.16, w], mix3(OSSO_, FERRO_P, 0.3), { r: 0.1, d: 1.6, amp: 0.05, ru: 0.8 });
			if (f === 4) continue;
			for (const [n, g] of [[8, 0], [8, 1], [6, 2], [6, 3]])
				for (let i = 0; i <= n; i++) {
					const s = (i / n) * 2 - 1,
						[px, pz] = g < 2 ? [g ? x : -x, s * w] : [s * x, g === 2 ? -w : w];
					if (r() < 0.07 * (f + 0.5)) continue;
					b.blocco([px, y + 1.45, pz], [0.13, 1.4, 0.13], OSSO_, { r: 0.06, d: 1.5, amp: 0.03 });
					if (i < n && r() < 0.86 - f * 0.1) {
						const l = (g < 2 ? w : x) / n;
						b.blocco(g < 2 ? [px, y + 0.62, pz + l] : [px + l, y + 0.62, pz], g < 2 ? [0.07, 0.48, l * 0.96] : [l * 0.96, 0.48, 0.07], mix3(OSSO_, OSSO2, r()), { r: 0.05, d: 1.2, amp: 0.03, ru: 0.9 });
					}
				}
		}
		// fumaiolo e albero radar
		b.loft([[-1.8, 11.4, 0], [-1.9, 14.4, 0], [-2.3, 17.4, 0.1]], [1.7, 1.55, 1.4], [1.05, 1.0, 0.95], { n: 9, m: 14, up: [0, 0, 1], col: FERRO_P, gl: 0.9, cap: false, shape: (u, a) => 1 + 0.05 * pn(u * 5, a * 2) - (u > 0.86 ? 0.1 * (0.5 + 0.5 * Math.sin(a * 5)) : 0) });
		b.palo([[2.4, 11.6, 0], [2.4, 15.5, 0], [2.7, 19, 0.3]], [0.16, 0.12, 0.05], OSSO2, { n: 12, m: 6 });
		for (const [y, l] of [[14.2, 1.7], [16, 1.1]]) b.palo([[2.45, y, -l], [2.45, y + 0.05, l]], 0.06, OSSO2, { n: 4, m: 5 });
		b.metti(q, add(scafo(-0.67, 1, 0), [0, 0.2, 0]), 0, [0.02, 0.03]);
	}
	// dal progetto al deserto
	const y0 = groundAt(NAVE.x, NAVE.z),
		m = b.metti(0, [NAVE.x, y0 - NAVE.giu, NAVE.z], NAVE.yaw, [NAVE.rollio, NAVE.becco]),
		W = p => {
			const v = new THREE.Vector3(...p).applyMatrix4(m);
			return [v.x, v.y, v.z];
		};
	rovine.W = W;
	rovine.costole = alto.map((a, i) => [T(i), ...a]);
	posaFossile(b, { mat: (rovine.ferro ??= fossMat()), cella: [0.34, 0.9], lod: [0.3, 0.7, 1.5], dist: [70, 170, 400] });
	rovine.nave = [NAVE.x, y0, NAVE.z];
	// contro che cosa si sbatte: il piede di ogni costola, e i fianchi chiusi di prua e poppa
	for (let i = 0; i < N; i++)
		for (const v of [-1, 1])
			for (let k = 0; k <= 10; k++) {
				const p = W(scafo(T(i), k / 10, v)),
					g = groundAt(p[0], p[2]);
				if (p[1] < g + 0.7) continue;
				if (k / 10 <= alto[i][v > 0 ? 1 : 0] + 0.05) storia.cil.push([p[0], p[2], 0.5, g - 2, g + 6]);
				break;
			}
	const fianco = (t0, t1, v) => {
		const f = t => {
				let q = null;
				for (let k = 0; k <= 10 && !q; k++) {
					const p = W(scafo(t, k / 10, v));
					if (p[1] > groundAt(p[0], p[2]) + 0.6) q = p;
				}
				return q || W(scafo(t, 1, v));
			},
			a = f(t0),
			e = f(t1);
		storia.seg.push([a[0], a[2], e[0], e[2], Math.min(a[1], e[1]) - 5, Math.max(a[1], e[1]) + 8, 0.45]);
	};
	for (const v of [-1, 1]) {
		for (const [a, e] of [[0.6, 0.7], [0.7, 0.8], [0.8, 0.9], [0.9, 0.985]]) fianco(a, e, v);
		for (const [a, e] of [[-0.985, -0.88], [-0.88, -0.76]]) fianco(a, e, v);
	}
	for (const t of [-0.8, -0.5, -0.2, 0.1, 0.4, 0.7]) {
		const p = W([t * NAVE.L, 0, 0]);
		storia.vuoti.push([p[0], p[2], 9]);
	}
	const g = W([-4, 0, 16]);
	fossili.punti.nave = [g[0], groundAt(g[0], g[2]) + 1.4, g[2]];
}
// quello che ci e cresciuto sopra: rampicanti tra le costole
function vesteNave() {
	const T = new Ibr(),
		r = rng(77);
	for (let i = 0; i < 34; i++) {
		const v = r() < 0.5 ? -1 : 1,
			[t, sin, des] = rovine.costole[(r() * rovine.costole.length) | 0],
			h = (v > 0 ? des : sin) * lerp(0.62, 0.97, r()),
			p = rovine.W(scafo(t, h, v)),
			l = Math.min(3 + 6 * r(), p[1] - groundAt(p[0], p[2]) - 1.6);
		if (l > 1.5) tralcio(r, T, null, p, l, [0, 0, 0], 0.5);
		cespuglio(r, T, p, 0.7 + 0.5 * r());
	}
	const m = pianta3(T, { lod: 0 });
	if (m) daLontano(m, sfoltisci(m.geometry, 3, 1.6), 150);
}

// ---------------------------------------------------------------- la biblioteca: la memoria che la tribu ha lasciato sulla porta
const BIBLIO = { x: -172, z: 300, R: 13.5 };
function libro(b, c, h, R, col) {
	// un parallelepipedo svelto, cinque facce: ce ne sono millecinquecento
	const o = b.ora,
		S = [[0, 1, 2, 1], [0, 1, 2, -1], [2, 0, 1, 1], [1, 2, 0, 1], [1, 2, 0, -1]];
	S.forEach(([ax, u, v, s], k) => {
		for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
			const p = [0, 0, 0];
			p[ax] = s * h[ax];
			p[u] = i * h[u];
			p[v] = j * h[v];
			b.p.push(...add(c, add(add(mul(R[0], p[0]), mul(R[1], p[1])), mul(R[2], p[2]))));
			b.att({ col: k === 3 ? mul(col, 1.15) : col, gl: 0.25 }, 0, 0);
		}
		const a = o + k * 4;
		s > 0 ? b.i.push(a, a + 1, a + 2, a, a + 2, a + 3) : b.i.push(a, a + 2, a + 1, a, a + 3, a + 2);
	});
}
function buildBiblioteca() {
	const b = new Fos(),
		L = new Fos(),
		r = rng(451),
		{ x, z, R } = BIBLIO,
		y = groundAt(x, z) - 0.5,
		n = 13,
		cadute = [],
		giro = 2.6; // il lato aperto guarda verso l'accampamento
	for (let i = 0; i < n; i++) {
		const a = giro + ((i + 0.5) / n) * TAU * 0.84 + TAU * 0.08,
			f = [Math.sin(a), 0, Math.cos(a)], // verso fuori
			s = [f[2], 0, -f[0]],
			su = nrm([(r() - 0.5) * 0.07 + f[0] * 0.03, 1, (r() - 0.5) * 0.07 + f[2] * 0.03]),
			o = [x + f[0] * R, y - r() * 0.7, z + f[2] * R],
			Rr = [s, su, nrm(crs(s, su))],
			w = 2.62,
			H = 6.4,
			pt = (u, v, d) => add(o, add(add(mul(Rr[0], u), mul(Rr[1], v)), mul(Rr[2], d))),
			crollo = [0, 0, 0.35, 0, 0, 0.6, 0, 0.15, 0, 0, 0.45, 0, 0][i];
		for (const e of [-1, 1]) b.blocco(pt(e * w, (H * (1 - crollo * (e > 0 ? 1 : 0.3))) / 2, 0), [0.19, (H * (1 - crollo * (e > 0 ? 1 : 0.3))) / 2, 0.46], OSSO2, { R: Rr, r: 0.07, d: 0.9, amp: 0.05, ru: 0.7 });
		b.blocco(pt(0, (H * (1 - crollo)) / 2, 0.4 * Math.sign(dot(Rr[2], f))), [w, (H * (1 - crollo)) / 2, 0.06], mul(OSSO_, 0.8), { R: Rr, r: 0.05, d: 1.4, amp: 0.04, ru: 0.9 });
		const righe = 9;
		for (let k = 0; k < righe; k++) {
			const v = 0.35 + (k * (H - 0.5)) / righe;
			if (v > H * (1 - crollo) - 0.3) break;
			b.blocco(pt(0, v, 0), [w * 0.97, 0.05, 0.42], OSSO2, { R: Rr, r: 0.04, d: 1.7, amp: 0.02, ru: 0.6 });
			let u = -w * 0.92;
			while (u < w * 0.9) {
				const sp = 0.045 + 0.075 * r(),
					h = 0.2 + 0.075 * r(),
					q = r();
				if (q < 0.1) u += 0.12 + 0.35 * r(); // vuoti
				const pende = q > 0.93 ? 0.3 : (r() - 0.5) * 0.03,
					c = Math.cos(pende),
					g = Math.sin(pende),
					R2 = [add(mul(Rr[0], c), mul(Rr[1], g)), add(mul(Rr[1], c), mul(Rr[0], -g)), Rr[2]];
				libro(L, pt(u + sp, v + 0.05 + h, -0.05 * Math.sign(dot(Rr[2], f)) + (r() - 0.5) * 0.08), [sp * 0.94, h, 0.24], R2, mul(DORSI[(r() * DORSI.length) | 0], 0.8 + 0.4 * r()));
				u += sp * 2;
			}
		}
		// costola della cupola
		cadute.push([crollo, pt(-w * 0.97, H + 0.12, 0), pt(0, H + 0.16, 0), pt(w * 0.97, H + 0.12, 0)]);
		if (i % 5 !== 2 && crollo < 0.2) {
			const rotta = [1, 0.55, 1, 0.8, 1][i % 5],
				P = [];
			for (let k = 0; k <= 8; k++) {
				const q = (k / 8) * rotta * 1.32;
				// parte dalla cima del suo scaffale, che si e abbassato per conto suo
				P.push(add(pt(0, H - 0.12, 0), [f[0] * (R + 0.2) * (Math.cos(q) - 1), 5.4 * Math.sin(q), f[2] * (R + 0.2) * (Math.cos(q) - 1)]));
			}
			b.palo(P, [0.3, 0.24, 0.2, 0.16], OSSO2, { n: 16, m: 7, ru: 0.7 });
		}
		storia.cil.push(...[-1.7, 0, 1.7].map(u => {
			const p = pt(u, 0, 0);
			return [p[0], p[2], 1.0, y - 2, y + H];
		}));
		const p = mad([x, 0, z], f, R - 1.55);
		rovine.scaffali.push([p[0], p[2], a]);
		rovine.sabbia.push(pt((r() - 0.5) * 3, 1.5 + 3 * r(), -0.5 * Math.sign(dot(Rr[2], f))));
	}
	// architrave spezzata
	for (let i = 0; i < n; i++) {
		if (i % 4 === 2 || cadute[i][0] > 0.1) continue;
		b.palo(cadute[i].slice(1), 0.33, OSSO2, { n: 7, m: 8, ru: 0.7 });
	}
	// tavoli di lettura, lampade, sedie affondate
	for (let i = 0; i < 3; i++) {
		const a = 0.5 + i * 2.1,
			c = [x + Math.sin(a) * 4.6, 0, z + Math.cos(a) * 4.6];
		c[1] = groundAt(c[0], c[2]) + 0.42 - 0.3 * r();
		const o = b.ora;
		b.blocco([0, 0.32, 0], [1.9, 0.07, 0.62], OSSO2, { r: 0.05, d: 0.9, amp: 0.02, ru: 0.6 });
		for (const e of [-1, 1]) for (const g of [-1, 1]) b.palo([[e * 1.7, 0.3, g * 0.46], [e * 1.72, -0.7, g * 0.46]], [0.07, 0.05], OSSO_, { n: 4, m: 6 });
		b.palo([[0.5, 0.38, 0], [0.5, 0.8, 0]], 0.035, OSSO_, { n: 3, m: 6 });
		b.loft([[0.2, 0.86, 0], [0.8, 0.86, 0]], 0.13, 0.1, { n: 5, m: 8, col: [0.34, 0.42, 0.33], gl: 0.4 });
		for (let k = 0; k < 5; k++) {
			const g = r() * 3,
				R2 = [[Math.cos(g), 0, Math.sin(g)], [0, 1, 0], [-Math.sin(g), 0, Math.cos(g)]];
			libro(b, [-1.5 + 0.5 * k, 0.44, (r() - 0.5) * 0.7], [0.17, 0.05, 0.12], R2, DORSI[(r() * 7) | 0]);
		}
		b.metti(o, c, a + 0.4, [(r() - 0.5) * 0.16, (r() - 0.5) * 0.2]);
		storia.cil.push([c[0], c[2], 1.1, c[1] - 1, c[1] + 0.9]);
	}
	// il mappamondo, caduto dal suo perno
	{
		const c = [x - 1.2, 0, z + 0.6];
		c[1] = groundAt(c[0], c[2]) + 0.72;
		const o = b.ora;
		b.ball([0, 0, 0], [1.25, 1.25, 1.25], { m: 26, n: 18, col: OSSO2, gl: 0.5 });
		for (let i = o; i < b.ora; i++) {
			// i continenti in rilievo
			const p = [b.p[i * 3], b.p[i * 3 + 1], b.p[i * 3 + 2]],
				k = sst(0.02, 0.16, pn(p[0] * 1.5 + 4, p[1] * 1.5) + 0.7 * pn(p[2] * 1.6 + 9, p[0] * 1.3 - p[1]));
			for (let q = 0; q < 3; q++) b.p[i * 3 + q] *= 1 + 0.045 * k;
			b.c[i * 4] = lerp(OSSO2[0] * 0.72, 0.5, k);
			b.c[i * 4 + 1] = lerp(OSSO2[1] * 0.72, 0.36, k);
			b.c[i * 4 + 2] = lerp(OSSO2[2] * 0.76, 0.23, k);
		}
		const A = [];
		for (let i = 0; i <= 14; i++) A.push([Math.cos((i / 14) * Math.PI * 1.15 - 1.8) * 1.52, Math.sin((i / 14) * Math.PI * 1.15 - 1.8) * 1.52, 0]);
		b.palo(A, 0.075, FERRO_P, { n: 24, m: 6 });
		b.metti(o, c, 0.7, [0.5, 0.35]);
		storia.cil.push([c[0], c[2], 1.35, c[1] - 2, c[1] + 1.6]);
	}
	// libri per terra: chiusi, aperti, mezzi sabbia
	for (let i = 0; i < 90; i++) {
		const a = giro + (0.1 + 0.8 * r()) * TAU,
			d = R - 1.2 - 5.5 * r() * r(),
			c = [x + Math.sin(a) * d, 0, z + Math.cos(a) * d],
			g = r() * TAU,
			t = (r() - 0.5) * 0.7,
			e = (r() - 0.5) * 0.6,
			R0 = [[Math.cos(g) * Math.cos(t), Math.sin(t), Math.sin(g) * Math.cos(t)]],
			col = mul(DORSI[(r() * 7) | 0], 0.8 + 0.4 * r());
		c[1] = groundAt(c[0], c[2]) + 0.02 + 0.06 * r();
		R0[1] = nrm(crs(R0[0], [-Math.sin(g) * Math.cos(e), Math.sin(e), Math.cos(g) * Math.cos(e)]));
		if (R0[1][1] < 0) R0[1] = mul(R0[1], -1);
		R0[2] = crs(R0[0], R0[1]);
		if (r() < 0.3)
			// aperto: due ali
			for (const v of [-1, 1]) {
				const k = 0.32 * v,
					A = add(mul(R0[0], Math.cos(k)), mul(R0[1], Math.abs(Math.sin(k)) * 1)),
					N = nrm(crs(R0[2], A));
				libro(L, add(c, add(mul(A, 0.13 * v), [0, 0.06, 0])), [0.13, 0.026, 0.18], [A, N[1] < 0 ? mul(N, -1) : N, R0[2]], mix3(col, OSSO2, 0.6));
			}
		else libro(L, c, [0.12 + 0.05 * r(), 0.035 + 0.04 * r(), 0.17 + 0.05 * r()], R0, col);
	}
	posaFossile(b, { cella: [0.2, 0.6], lod: [0.24, 0.6, 1.4], dist: [55, 130, 320] });
	const m = posaFossile(L, { cella: [0.4, 0.9], lod: [0.3, 0.55, 1.2], dist: [34, 80, 200] });
	m.material = rovine.carta ??= fossMat({ sabbia: 0.25 });
	storia.vuoti.push([x, z, R + 3]);
	const q = [x + Math.sin(giro) * 5, z + Math.cos(giro) * 5];
	fossili.punti.libri = [q[0], groundAt(...q) + 1.4, q[1]];
}

// ---------------------------------------------------------------- l'altalena e il telefono
function buildCose() {
	const b = new Fos(),
		r = rng(8),
		libero = (x, z) => {
			for (let i = 0; i < 30; i++) {
				const a = x + Math.sin(i * 2.4) * i,
					c = z + Math.cos(i * 2.4) * i;
				if (groundN(a, c, 2)[1] > 0.93 && !storia.vuoti.some(f => Math.hypot(f[0] - a, f[1] - c) < f[2] + 2)) return [a, c];
			}
			return [x, z];
		};
	{
		const [x, z] = libero(-64, 512),
			y = groundAt(x, z) - 0.35,
			yaw = 0.9,
			o = b.ora;
		for (const e of [-1, 1]) for (const g of [-1, 1]) b.palo([[e * 2.35, 2.75, 0], [e * 2.6, -0.4, g * 1.15]], [0.075, 0.085], OSSO2, { n: 8, m: 7, ru: 0.8 });
		b.palo([[-2.5, 2.75, 0], [0, 2.72, 0], [2.5, 2.75, 0]], 0.085, OSSO2, { n: 9, m: 7, ru: 0.7 });
		// quella rotta: una catena sola, il sedile per terra
		b.palo([[1.45, 2.7, 0], [1.42, 1.6, 0.05], [1.5, 0.45, 0.02]], 0.02, FERRO_S, { n: 9, m: 5 });
		b.blocco([1.2, 0.36, 0.1], [0.27, 0.035, 0.13], OSSO_, { r: 0.03, d: 0.4, R: [[0.8, 0.6, 0], [-0.6, 0.8, 0], [0, 0, 1]] });
		b.metti(o, [x, y, z], yaw, [0.03, 0.05]);
		const s = new Fos();
		for (const e of [-1, 1]) s.palo([[e * 0.24, 0, 0], [e * 0.24, -1.1, 0], [e * 0.24, -2.05, 0]], 0.018, FERRO_S, { n: 8, m: 5 });
		s.blocco([0, -2.08, 0], [0.3, 0.035, 0.14], OSSO2, { r: 0.03, d: 0.4 });
		const m = new THREE.Mesh(s.geo(), (rovine.carta ??= fossMat({ sabbia: 0.25 })));
		m.position.set(x + Math.cos(yaw) * -1.05, y + 2.7, z - Math.sin(yaw) * -1.05);
		m.rotation.order = 'YXZ';
		m.rotation.y = yaw;
		m.userData.cast = true;
		world.scene.add(m);
		rovine.altalena = m;
		for (const e of [-1, 1]) storia.cil.push([x + Math.cos(yaw) * 2.45 * e, z - Math.sin(yaw) * 2.45 * e, 0.3, y - 1, y + 3]);
		storia.vuoti.push([x, z, 4]);
		fossili.punti.altalena = [x + Math.sin(yaw) * 2.1, groundAt(x + Math.sin(yaw) * 2.1, z + Math.cos(yaw) * 2.1) + 1.4, z + Math.cos(yaw) * 2.1];
	}
	{
		const [x, z] = libero(27, 512),
			y = groundAt(x, z) - 0.3,
			yaw = -1.2,
			o = b.ora;
		for (const e of [-1, 1]) for (const g of [-1, 1]) b.blocco([e * 0.46, 1.2, g * 0.46], [0.045, 1.25, 0.045], OSSO2, { r: 0.03, d: 0.8, ru: 0.8 });
		b.blocco([0, 2.5, 0], [0.56, 0.13, 0.56], OSSO_, { r: 0.05, d: 0.5, ru: 0.8 });
		b.blocco([0, 0.02, 0], [0.54, 0.06, 0.54], OSSO_, { r: 0.04, d: 0.5 });
		for (const e of [-1, 1]) {
			for (const h of [0.75, 1.6]) b.blocco([e * 0.46, h, 0], [0.025, 0.025, 0.44], OSSO2, { r: 0.02, d: 0.5 });
			b.blocco([e * 0.46, 0.36, 0], [0.02, 0.34, 0.43], mul(OSSO_, 0.9), { r: 0.02, d: 0.5, ru: 1 });
		}
		b.blocco([0, 1.25, -0.46], [0.42, 1.1, 0.025], mul(OSSO_, 0.85), { r: 0.02, d: 0.6, ru: 0.9 });
		b.blocco([0, 1.42, -0.36], [0.19, 0.27, 0.09], FERRO_P, { r: 0.03, d: 0.3 });
		for (let i = 0; i < 12; i++) b.ball([-0.03 + (i % 3) * 0.055, 1.36 - Math.floor(i / 3) * 0.05, -0.265], [0.019, 0.017, 0.012], { m: 6, col: OSSO2 });
		b.blocco([0, 0.92, -0.32], [0.33, 0.025, 0.12], OSSO2, { r: 0.02, d: 0.4 });
		libro(b, [0.12, 0.985, -0.32], [0.13, 0.04, 0.1], ASSI, DORSI[4]);
		// la cornetta: penzola dal filo
		b.palo([[-0.1, 1.42, -0.26], [-0.2, 1.1, -0.12], [-0.14, 0.75, -0.02], [-0.13, 0.62, 0]], 0.012, FERRO_S, { n: 12, m: 5, shape: (u, a) => 1 + 0.5 * Math.sin(u * 160) });
		b.palo([[-0.13, 0.62, -0.02], [-0.12, 0.5, 0.03], [-0.13, 0.38, -0.02]], 0.026, FERRO_P, { n: 6, m: 6 });
		for (const h of [0.62, 0.38]) b.ball([-0.13, h, -0.03], [0.045, 0.035, 0.045], { m: 8, col: FERRO_P });
		b.metti(o, [x, y, z], yaw, [-0.07, 0.1]);
		storia.cil.push([x, z, 0.62, y - 1, y + 2.6]);
		storia.vuoti.push([x, z, 3]);
		rovine.cabina = [x, y + 1.4, z];
		fossili.punti.cabina = [x + Math.sin(yaw) * 1.25, groundAt(x + Math.sin(yaw) * 1.25, z + Math.cos(yaw) * 1.25) + 1.4, z + Math.cos(yaw) * 1.25];
	}
	posaFossile(b, { cella: [0.08, 0.3], lod: [0.1, 0.35], dist: [30, 90] });
}
// in cima alla foresta di pietra: un nido fatto con quello che c'era
function nido(p) {
	const b = new Fos(),
		r = rng(33);
	for (let i = 0; i < 170; i++) {
		const a = r() * TAU,
			R = 0.9 + 1.1 * Math.pow(r(), 0.6),
			y = (R - 0.9) * 1.25 - 0.35 + 0.35 * (r() - 0.5),
			g = a + 1.57 + (r() - 0.5) * 0.9,
			l = 0.7 + 0.9 * r(),
			c = [Math.cos(a) * R, y, Math.sin(a) * R],
			d = [Math.cos(g) * l, 0.35 * (r() - 0.3), Math.sin(g) * l],
			k = r();
		b.palo([sub(c, d), add(c, [Math.cos(a) * 0.1, 0.05, Math.sin(a) * 0.1]), add(c, d)], [0.032, 0.036, 0.012], k < 0.6 ? [0.2 + 0.08 * r(), 0.15, 0.1] : k < 0.86 ? [0.07, 0.065, 0.07] : [0.36, 0.1, 0.05], { n: 5, m: 5, ru: 0.3 });
	}
	// tre cartelli stradali infilati tra i rami
	for (const [a, t, col, m] of [[0.6, 0.5, [0.5, 0.1, 0.06], 8], [2.7, -0.3, [0.62, 0.58, 0.5], 4], [4.6, 0.2, [0.55, 0.38, 0.08], 3]]) {
		const c = [Math.cos(a) * 2.0, 0.85, Math.sin(a) * 2.0],
			n = nrm([Math.cos(a), t, Math.sin(a)]);
		b.loft([mad(c, n, -0.03), mad(c, n, 0.03)], 0.62, undefined, { n: 2, m, up: [0, 1, 0], col, gl: 0.6 });
	}
	b.metti(0, p, 0, [0.05, 0.04]);
	posaFossile(b, { mat: (rovine.nudo ??= fossMat({ sabbia: 0 })), cella: 0.3, lod: [0.3, 0.7], dist: [90, 260] });
}
function stepRovine(dt, t) {
	const p = cam.position,
		a = rovine.altalena;
	if (a) {
		const d = Math.hypot(a.position.x - p.x, a.position.z - p.z);
		a.visible = d < 260;
		a.userData.cast = d < 40;
		if (d < 120) {
			// il vento la spinge a folate
			const k = 0.5 + 0.5 * Math.sin(t * 0.21) * Math.sin(t * 0.083 + 1);
			a.rotation.x = (0.1 + 0.34 * k) * Math.sin(t * 1.95);
			const v = Math.cos(t * 1.95) > 0;
			if (v !== rovine.verso) {
				rovine.verso = v;
				if (d < 22) voce.cigolio?.(clamp(1 - d / 22, 0, 1) * (0.3 + k), v);
			}
		}
	}
	if (rovine.cabina) {
		const d = Math.hypot(rovine.cabina[0] - p.x, rovine.cabina[2] - p.z);
		rovine.tel = (rovine.tel ?? 4) - dt;
		if (rovine.tel < 0 && d < 46 && game.on && !items.find(q => q.id === 'cabina')?.got) {
			rovine.tel = 6 + 5 * Math.random();
			voce.telefono?.(Math.pow(clamp(1 - d / 46, 0, 1), 1.5));
		}
	}
	// dagli scaffali cade sabbia: le pagine
	if (Math.hypot(BIBLIO.x - p.x, BIBLIO.z - p.z) < 45 && Math.random() < dt * 14) {
		const q = rovine.sabbia[(Math.random() * rovine.sabbia.length) | 0];
		puff(q[0] + (Math.random() - 0.5) * 0.5, q[1], q[2] + (Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.3, -0.2, (Math.random() - 0.5) * 0.3, 0.16, 1.2, 0, 1.6);
	}
}
storia.prima.push(buildNave, buildBiblioteca, buildCose);
storia.dopo.push(vesteNave);
storia.passo.push(stepRovine);
