'use strict';
// Le armi dello scorpione. Regola: tutto quello che e macchina e troppo grande, troppo colorato e fa rumore.
// Spente sono grigie. Quando l'animale ti vede il colore gli sale addosso, quando muore si spegne.

const CROMO = [0.62, 0.66, 0.74],
	FERRO = [0.13, 0.14, 0.2],
	NIX = [0.03, 0.02, 0.03],
	BUIO = [0.05, 0.043, 0.085],
	AVORIO = [0.86, 0.84, 0.76];
// livrea di ogni individuo: tinta, seconda tinta, neon, secondo neon
const LIVREA = {
	morsa: [[0.9, 0.2, 0.015], YEL, CYA, MAG],
	dardo: [[0.32, 0.72, 0.03], WHI, MAG, CYA],
	x1: [YEL, [0.72, 0.02, 0.26], CYA, MAG],
	x3: [[0.8, 0.012, 0.22], YEL, CYA, MAG]
};
const DOTE = {
	morsa: { sega: 1, cannone: 0, motore: 1, ala: 0 },
	dardo: { sega: 0, cannone: 1, motore: 1, ala: 0 },
	x1: { sega: 0, cannone: 0, motore: 1, ala: 1 },
	x3: { sega: 1, cannone: 1, motore: 1, ala: 1 }
};
// profili delle due ganasce, nel piano della sega
const GAN = {
	giu: [
		[0.74, -0.16],
		[0.98, -0.42],
		[1.3, -0.6],
		[1.66, -0.68],
		[2.02, -0.64],
		[2.34, -0.47],
		[2.58, -0.2],
		[2.7, 0.14]
	],
	su: [
		[-0.08, -0.02],
		[0.16, 0.24],
		[0.46, 0.42],
		[0.82, 0.5],
		[1.18, 0.44],
		[1.5, 0.24],
		[1.74, -0.06],
		[1.86, -0.42]
	],
	W: [0.19, 0.235, 0.245, 0.235, 0.21, 0.165, 0.1, 0.008]
};
const PERNO = [0.86, 0.26];

const arma = {
	// denti della catena: quattro disegni che si alternano, come un cartone animato
	catena(C, lato, o, ax, ey, ez, fase, col, e, caldo) {
		const t = new Ferro(),
			n = C.length,
			P = [],
			nor = i => {
				const a = C[Math.max(i - 1, 0)],
					b = C[Math.min(i + 1, n - 1)],
					l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
				return [(-(b[1] - a[1]) / l) * lato, ((b[0] - a[0]) / l) * lato];
			};
		for (let i = 0; i < n; i++) {
			const v = nor(i);
			P.push([C[i][0] + v[0] * GAN.W[i], C[i][1] + v[1] * GAN.W[i]]);
		}
		const S = [0];
		for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
		const passo = 0.165,
			tot = S[S.length - 1];
		for (let k = 0; (k + fase) * passo < tot - 0.1; k++) {
			const s = (k + fase) * passo;
			let i = 1;
			while (S[i] < s) i++;
			const f = (s - S[i - 1]) / (S[i] - S[i - 1] || 1),
				p = [lerp(P[i - 1][0], P[i][0], f), lerp(P[i - 1][1], P[i][1], f)],
				l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) || 1,
				tx = (P[i][0] - P[i - 1][0]) / l,
				ty = (P[i][1] - P[i - 1][1]) / l,
				X = add(mul(ax, tx), mul(ey, ty)),
				Y = add(mul(ax, -ty * lato), mul(ey, tx * lato)),
				O = mad(mad(o, ax, p[0]), ey, p[1]),
				q = clamp(s / tot, 0, 1),
				g = (k % 2 ? 0.8 : 1.25) * (0.75 + 0.5 * Math.sin(q * 2.6));
			t.slab(
				[
					[-0.075, -0.04],
					[0.06, -0.04],
					[0.075, 0.06 * g],
					[0.105, 0.215 * g],
					[-0.02, 0.1 * g]
				],
				O,
				X,
				Y,
				ez,
				k % 2 ? 0.05 : 0.075,
				col,
				e,
				0.12
			);
			// filo rovente
			t.slab(
				[
					[0.055, 0.02],
					[0.09, 0.07 * g],
					[0.118, 0.235 * g],
					[0.075, 0.09 * g]
				],
				O,
				X,
				Y,
				ez,
				0.02,
				NIX,
				em(caldo, 4)
			);
		}
		return t.geometry();
	},
	ganascia(t, C, lato, o, ax, ey, ez, L) {
		// anima d'acciaio, corazza sul dorso, guida al neon sul filo
		const sp = (k, w) => C.map(([x, y], i) => {
				const a = C[Math.max(i - 1, 0)],
					b = C[Math.min(i + 1, C.length - 1)],
					l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
					h = GAN.W[i] * k * lato;
				return [x - ((b[1] - a[1]) / l) * h, y + ((b[0] - a[0]) / l) * h];
			}),
			n = C.length;
		t.lama(C, GAN.W, o, ax, ey, ez, 0.12, FERRO);
		t.lama(sp(-0.36), GAN.W.map(w => w * 0.66), o, ax, ey, ez, 0.3, BUIO, NOEM, 0.035);
		t.lama(sp(-0.72), GAN.W.map(w => w * 0.2), o, ax, ey, ez, 0.33, L[0], NOEM, 0.02);
		t.lama(sp(0.62), GAN.W.map(w => w * 0.26), o, ax, ey, ez, 0.19, [0.5, 0.012, 0.03]);
		t.lama(sp(0.36), GAN.W.map((w, i) => (i < n - 1 ? 0.016 : 0.005)), o, ax, ey, ez, 0.315, NIX, em(L[2], 2.5));
		// rostri sul dorso
		const D = sp(-0.98);
		for (let i = 1; i < n - 2; i++) {
			const a = D[i],
				b = D[i + 1],
				l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
				X = add(mul(ax, (b[0] - a[0]) / l), mul(ey, (b[1] - a[1]) / l)),
				Y = add(mul(ax, ((b[1] - a[1]) / l) * lato), mul(ey, (-(b[0] - a[0]) / l) * lato)),
				h = [0, 0.3, 0.26, 0.21, 0.16, 0.1][i];
			t.slab(
				[
					[0.02, -0.06],
					[l * 0.8, -0.06],
					[l * 0.42, h * 0.45],
					[l * 0.05 - 0.05, h],
					[0.0, h * 0.4]
				],
				mad(mad(o, ax, a[0]), ey, a[1]),
				X,
				Y,
				ez,
				0.13,
				i % 2 ? L[1] : BUIO,
				NOEM,
				0.08
			);
		}
	},
	motore(L) {
		const t = new Ferro(),
			X = [1, 0, 0],
			Y = [0, 1, 0],
			Z = [0, 0, 1];
		t.slab(rect(-0.31, -0.5, 0.31, 0.48), [0, 0.0, 0], X, Z, Y, 0.075, INK, NOEM, 0.08);
		// sei artigli tengono il motore alle piastre
		for (const s of [-1, 1])
			for (const z of [-0.36, 0.02, 0.38]) {
				t.canna([[s * 0.27, 0.02, z], [s * 0.42, 0.0, z], [s * 0.53, -0.14, z], [s * 0.5, -0.3, z + 0.02]], [0.042, 0.04, 0.036, 0.012], FERRO, NOEM, 9, 6);
				t.tube([s * 0.4, 0.045, z], [s * 0.41, -0.01, z], 0.045, 0.045, 6, L[1]);
			}
		t.slab([[-0.17, 0.03], [0.17, 0.03], [0.27, 0.2], [0.11, 0.33], [-0.11, 0.33], [-0.27, 0.2]], [0, 0, 0], X, Y, Z, 0.8, FERRO, NOEM, 0.05);
		for (const s of [-1, 1]) {
			const u = nrm([s * 0.75, 0.66, 0]),
				v = crs(Z, u),
				c = [s * 0.27, 0.29, 0];
			t.slab(rect(-0.37, -0.1, 0.37, 0.1), c, Z, v, u, 0.13, FERRO, NOEM, 0.08);
			t.slab(rect(-0.35, -0.085, 0.35, 0.085), mad(c, u, 0.1), Z, v, u, 0.1, L[0], NOEM, 0.16);
			for (let i = 0; i < 6; i++) t.slab(rect(-0.022, -0.07, 0.022, 0.07), mad(mad(c, u, 0.155), Z, -0.27 + 0.108 * i), Z, v, u, 0.035, i % 2 ? CROMO : L[1]);
			t.beam(mad(mad(c, u, 0.05), v, -0.112), add(mad(mad(c, u, 0.05), v, -0.112), [0, 0, 0.36]), 0.02, 0.02, NIX, em(L[2], 3));
			t.beam(mad(mad(c, u, 0.05), v, -0.112), add(mad(mad(c, u, 0.05), v, -0.112), [0, 0, -0.36]), 0.02, 0.02, NIX, em(L[2], 3));
			for (let i = 0; i < 4; i++) {
				// collettori: escono, scendono, risalgono dietro
				const z = 0.27 - 0.18 * i,
					Q = arma.scarico(s, i);
				t.canna(Q, [0.05, 0.05, 0.053, 0.056, 0.066], CROMO, NOEM, 15, 8, false);
				const a = Q[Q.length - 2],
					b = Q[Q.length - 1],
					d = nrm(sub(b, a));
				t.corona(b, d, 0.052, 0.085, 0.07, 8, L[1]);
				t.corona(mad(b, d, -0.09), d, 0.05, 0.076, 0.028, 8, NIX, em(ARA, 3));
				t.tube(mad(b, d, -0.03), mad(b, d, -0.028), 0.054, 0.054, 8, NIX, em(ARA, 2));
				t.cable([mad([s * 0.2, 0.42, z], u, 0.05), [s * 0.34, 0.6, z], [s * 0.12, 0.6, z - 0.02], [s * 0.1, 0.47, z]], 0.014, s > 0 ? RED : INK, 10, 4);
			}
		}
		// compressore, puleggia, presa d'aria
		t.slab(rect(-0.15, -0.27, 0.15, 0.27), [0, 0.42, 0], X, Z, Y, 0.17, CROMO, NOEM, 0.1);
		for (let i = 0; i < 7; i++) t.slab(rect(-0.165, -0.014, 0.165, 0.014), [0, 0.42, -0.22 + 0.073 * i], X, Z, Y, 0.19, FERRO);
		t.slab(rect(-0.05, 0.02, 0.05, 0.47), [0, 0, 0.445], X, Y, Z, 0.03, INK);
		t.slab([[-0.26, 0.5], [0.24, 0.5], [0.36, 0.6], [0.34, 0.86], [0.2, 0.94], [-0.12, 0.86], [-0.28, 0.66]], [0, 0, 0], Z, Y, X, 0.42, L[1], NOEM, 0.08);
		t.slab([[-0.2, 0.7], [0.3, 0.86], [0.28, 0.9], [-0.18, 0.76]], [0, 0, 0], Z, Y, X, 0.435, INK);
		for (const x of [-0.125, 0, 0.125]) {
			t.tube([x, 0.73, 0.345], [x, 0.73, 0.37], 0.052, 0.052, 10, NIX);
			t.corona([x, 0.73, 0.365], Z, 0.044, 0.058, 0.035, 10, NIX, em(L[2], 3));
		}
		return t.geometry();
	},
	scarico: (s, i) => {
		const z = 0.27 - 0.18 * i;
		return [
			[s * 0.33, 0.22, z],
			[s * 0.5, 0.17, z - 0.02],
			[s * 0.62, 0.24, z - 0.14],
			[s * (0.67 + 0.03 * i), 0.44, z - 0.27],
			[s * (0.75 + 0.05 * i), 0.7 + 0.03 * i, z - 0.42]
		];
	},
	puleggia(L) {
		const t = new Ferro();
		t.tube([0, 0, -0.03], [0, 0, 0.03], 0.13, 0.13, 10, L[1]);
		t.corona([0, 0, 0.03], [0, 0, 1], 0.085, 0.11, 0.02, 10, NIX, em(L[3], 3));
		for (let i = 0; i < 5; i++) t.slab(rect(0.03, -0.012, 0.1, 0.012), [0, 0, 0.035], [Math.cos(i * 1.257), Math.sin(i * 1.257), 0], [-Math.sin(i * 1.257), Math.cos(i * 1.257), 0], [0, 0, 1], 0.02, INK);
		return t.geometry();
	},
	ventola(R, L) {
		const t = new Ferro();
		for (let i = 0; i < 9; i++) {
			const a = (i * TAU) / 9,
				c = Math.cos(a),
				s = Math.sin(a);
			t.slab([[0.05, -0.02], [R * 0.95, -0.075], [R * 0.95, 0.045], [0.05, 0.03]], [0, 0, 0], [c, s, 0], nrm([-s, c, 0.55]), nrm([s * 0.55, -c * 0.55, 1]), 0.012, i % 3 ? CROMO : L[1]);
		}
		t.tube([0, 0, -0.03], [0, 0, 0.045], 0.07, 0.03, 8, L[0]);
		return t.geometry();
	},
	ala(L) {
		// alettone
		const t = new Ferro(),
			X = [1, 0, 0],
			Y = [0, 1, 0],
			Z = [0, 0, 1];
		for (const s of [-1, 1]) {
			t.slab([[0.1, -0.1], [0.22, -0.1], [0.04, 0.46], [-0.12, 0.46]], [s * 0.3, 0, 0], Z, Y, X, 0.05, FERRO);
			t.slab([[-0.3, 0.3], [0.2, 0.34], [0.3, 0.5], [0.12, 0.72], [-0.34, 0.66]], [s * 0.98, 0, 0], Z, Y, X, 0.045, L[0], NOEM, 0.08);
			t.slab([[-0.24, 0.44], [0.16, 0.46], [0.13, 0.52], [-0.24, 0.51]], [s * 1.006, 0, 0], Z, Y, X, 0.006, L[1]);
			t.beam([s * 0.985, 0.68, -0.32], [s * 0.985, 0.735, 0.12], 0.022, 0.022, NIX, em(L[3], 3));
		}
		t.slab([[-0.28, 0.5], [0.12, 0.44], [0.2, 0.475], [0.08, 0.53], [-0.26, 0.575]], [0, 0, 0], Z, Y, X, 1.94, BUIO, NOEM, 0.03);
		t.slab([[-0.12, 0.555], [-0.02, 0.542], [-0.02, 0.548], [-0.12, 0.561]], [0, 0, 0], Z, Y, X, 1.9, L[1]);
		t.beam([-0.96, 0.54, -0.285], [0.96, 0.54, -0.285], 0.03, 0.045, NIX, em(L[3], 3.5));
		return t.geometry();
	},
	cannone(L) {
		const t = new Ferro(),
			X = [1, 0, 0],
			Y = [0, 1, 0],
			Z = [0, 0, 1],
			pr = (P, x, w, c, b = 0.06, e = NOEM) => t.slab(P, [x, 0, 0], Z, Y, X, w, c, e, b);
		// giogo che lo regge in punta alla coda
		t.corona([0, 0, -0.02], Z, 0.06, 0.2, 0.12, 10, FERRO);
		for (const s of [-1, 1]) pr([[-0.16, -0.16], [0.24, -0.16], [0.34, 0.1], [0.1, 0.24], [-0.16, 0.1]], s * 0.235, 0.06, FERRO);
		// corpo
		pr([[-0.86, -0.1], [-0.74, 0.32], [-0.14, 0.44], [0.66, 0.44], [0.9, 0.28], [0.9, -0.2], [0.42, -0.3], [-0.34, -0.3]], 0, 0.3, INK);
		for (const s of [-1, 1]) {
			pr([[-0.8, 0.02], [-0.7, 0.29], [-0.14, 0.4], [0.3, 0.4], [0.1, 0.06], [-0.3, 0.0]], s * 0.175, 0.1, L[0], 0.07);
			pr([[0.36, 0.4], [0.64, 0.4], [0.86, 0.25], [0.86, -0.02], [0.18, 0.06]], s * 0.175, 0.1, BUIO, 0.07);
			pr([[-0.3, -0.06], [0.1, 0.0], [0.86, -0.08], [0.84, -0.18], [0.4, -0.26], [-0.32, -0.26]], s * 0.17, 0.07, L[1], 0.07);
			for (let i = 0; i < 4; i++) pr([[-0.62 + i * 0.1, 0.1], [-0.57 + i * 0.1, 0.1], [-0.5 + i * 0.1, 0.27], [-0.55 + i * 0.1, 0.27]], s * 0.228, 0.01, INK, 0);
			t.beam([s * 0.232, 0.03, -0.28], [s * 0.232, 0.085, 0.14], 0.012, 0.03, NIX, em(L[2], 3));
			t.beam([s * 0.232, 0.085, 0.14], [s * 0.232, 0.0, 0.84], 0.012, 0.03, NIX, em(L[2], 3));
			// ugelli di rinculo
			t.canna([[s * 0.12, 0.06, -0.78], [s * 0.16, 0.08, -0.95], [s * 0.2, 0.12, -1.1]], [0.06, 0.075, 0.095], CROMO, NOEM, 6, 8, false);
			t.corona([s * 0.205, 0.123, -1.115], nrm([s * 0.25, 0.25, -1]), 0.07, 0.11, 0.05, 8, L[1]);
		}
		// due rotaie e la luce che ci corre in mezzo
		pr([[0.84, 0.1], [3.0, 0.085], [3.26, 0.2], [3.06, 0.31], [0.84, 0.36]], 0, 0.2, BUIO, 0.05);
		pr([[0.84, -0.06], [2.9, -0.045], [3.12, -0.14], [2.88, -0.24], [0.84, -0.3]], 0, 0.2, BUIO, 0.05);
		pr([[1.0, 0.24], [2.95, 0.2], [2.95, 0.235], [1.0, 0.285]], 0, 0.21, L[0], 0);
		pr([[0.86, -0.035], [2.94, -0.02], [2.94, 0.06], [0.86, 0.075]], 0, 0.07, NIX, 0, em(L[3], 4));
		for (const z of [1.08, 1.5, 1.92, 2.34]) {
			t.corona([0, 0.025, z], Z, 0.3, 0.42, 0.11, 8, FERRO, NOEM, Math.PI / 8);
			for (const a of [0.25, 0.75, 1.25, 1.75]) {
				const c = Math.cos(a * Math.PI),
					s = Math.sin(a * Math.PI);
				t.slab(rect(-0.07, -0.085, 0.07, 0.085), [c * 0.42, 0.025 + s * 0.42, z], [-s, c, 0], Z, [c, s, 0], 0.075, L[1], NOEM, 0.12);
			}
		}
		// bocca: tre artigli
		for (let i = 0; i < 3; i++) {
			const a = SU + (i * TAU) / 3,
				u = [Math.cos(a), Math.sin(a), 0];
			t.lama(linea([[2.6, 0.26], [2.95, 0.46], [3.3, 0.42], [3.62, 0.2]], 9), [0.05, 0.075, 0.09, 0.09, 0.085, 0.07, 0.05, 0.03, 0.008], [0, 0.025, 0], Z, u, crs(Z, u), 0.08, i ? FERRO : L[0], NOEM, 0.02);
			t.lama(linea([[2.72, 0.24], [3.0, 0.35], [3.3, 0.33], [3.56, 0.18]], 9), Array(9).fill(0.013), [0, 0.025, 0], Z, u, crs(Z, u), 0.09, NIX, em(L[3], 3));
		}
		// baionetta: il pungiglione di una volta
		t.lama(linea([[1.5, -0.36], [2.3, -0.44], [3.2, -0.5], [4.05, -0.72]], 14), [0.09, 0.12, 0.135, 0.14, 0.138, 0.132, 0.126, 0.118, 0.108, 0.095, 0.078, 0.056, 0.032, 0.004], [0, 0, 0], Z, Y, X, 0.07, CROMO, NOEM, 0.03);
		t.lama(linea([[1.62, -0.49], [2.3, -0.572], [3.15, -0.61], [4.0, -0.735]], 14), Array(14).fill(0.014), [0, 0, 0], Z, Y, X, 0.05, NIX, em(L[3], 2.5));
		// mirino
		t.slab(rect(-0.05, 0.42, 0.05, 0.56), [0, 0, 0.12], X, Y, Z, 0.12, FERRO);
		t.corona([0, 0.7, 0.12], Z, 0.135, 0.16, 0.05, 12, INK);
		t.corona([0, 0.7, 0.15], Z, 0.118, 0.13, 0.012, 12, NIX, em(L[2], 3));
		t.cable([[0.1, -0.24, -0.4], [0.2, -0.5, -0.5], [0.12, -0.44, -0.2], [0.1, -0.12, -0.05]], 0.03, INK, 12, 6);
		t.cable([[-0.1, -0.24, -0.3], [-0.24, -0.52, -0.42], [-0.16, -0.42, -0.12], [-0.1, -0.1, -0.05]], 0.026, RED, 12, 6);
		return t.geometry();
	},
	anello(L, k) {
		// una bobina accesa
		const t = new Ferro();
		t.corona([0, 0.025, 1.08 + 0.42 * k], [0, 0, 1], 0.262, 0.31, 0.07, 8, NIX, em(L[2], 9), Math.PI / 8);
		t.corona([0, 0.025, 1.08 + 0.42 * k], [0, 0, 1], 0.4, 0.432, 0.035, 8, NIX, em(L[2], 9), Math.PI / 8);
		return t.geometry();
	},
	tamburo(L) {
		// caricatore a tamburo, asse x
		const t = new Ferro(),
			X = [1, 0, 0];
		t.tube([-0.12, 0, 0], [0.12, 0, 0], 0.27, 0.27, 12, INK);
		t.tube([0.12, 0, 0], [0.15, 0, 0], 0.2, 0.17, 12, L[0]);
		t.corona([0.14, 0, 0], X, 0.085, 0.11, 0.04, 12, NIX, em(L[2], 3));
		for (let i = 0; i < 10; i++) {
			const a = (i * TAU) / 10,
				y = Math.cos(a) * 0.29,
				z = Math.sin(a) * 0.29;
			t.tube([-0.15, y, z], [0.1, y, z], 0.052, 0.052, 7, YEL);
			t.tube([0.1, y, z], [0.19, y, z], 0.05, 0.008, 7, NIX, em(i % 2 ? L[3] : ARA, 5));
		}
		return t.geometry();
	},
	nastro(L, r, n) {
		// colpi lungo la coda
		const t = new Ferro();
		for (let i = 0; i < n; i++) {
			const z = ((i + 0.5) / n) * L;
			t.slab(rect(-0.05, -0.05, 0.05, 0.05), [r + 0.03, -0.02, z], [0, 1, 0], [0, 0, 1], [1, 0, 0], 0.03, INK);
			t.tube([r + 0.075, -0.13, z], [r + 0.075, 0.07, z], 0.037, 0.037, 6, YEL);
			t.tube([r + 0.075, 0.07, z], [r + 0.075, 0.15, z], 0.036, 0.006, 6, NIX, em(ARA, 2.5));
		}
		return t.geometry();
	},
	tubi(L) {
		// neon sotto la pancia, fari sulla fronte
		const t = new Ferro();
		for (const s of [-1, 1]) {
			t.beam([s * 0.36, 0.415, 0.6], [s * 0.45, 0.41, 0.1], 0.03, 0.03, NIX, em(L[3], 4));
			t.beam([s * 0.45, 0.41, 0.1], [s * 0.43, 0.41, -0.85], 0.03, 0.03, NIX, em(L[3], 4));
			t.beam([s * 0.43, 0.41, -0.85], [s * 0.22, 0.45, -1.42], 0.03, 0.03, NIX, em(L[3], 4));
		}
		t.canna([o3(0.12, 0.45, 0.66), o3(0.16, 0.36, 0.93), o3(0.16, -0.36, 0.93), o3(0.12, -0.45, 0.66)], 0.028, FERRO, NOEM, 16, 6);
		for (const y of [-0.3, -0.1, 0.1, 0.3]) {
			t.tube(o3(0.13, y, 0.985), o3(0.21, y, 0.985), 0.06, 0.085, 10, y * y > 0.04 ? L[0] : L[1]);
			t.tube(o3(0.21, y, 0.985), o3(0.222, y, 0.985), 0.07, 0.07, 10, NIX, em([0.75, 0.95, 1], 3.5));
		}
		return t.geometry();
	}
};

Object.assign(Scorpione.prototype, {
	sega(b, c, d) {
		const t = new Ferro(),
			L = LIVREA[this.d.imp],
			dd = nrm(sub(d, c)),
			l = len(sub(d, c)),
			ax = nrm([0.5, -0.06, 1]),
			n0 = nrm([-0.86, 0.26, 0.45]),
			ez = nrm(mad(n0, ax, -dot(n0, ax))),
			ey = crs(ez, ax),
			oo = mad(d, ax, 0.16),
			at = (x, y, z) => mad(mad(mad(oo, ax, x), ey, y), ez, z),
			g = k => mad(c, dd, l * k);
		// il moncone vero, poi il collare imbullonato
		b.loft([c, g(0.2), g(0.42)], [0.11, 0.158, 0.135], undefined, { n: 10, m: 28, gl: 0.85, col: velo(NERO, BRUNO, 0.7), k: [0.85, 0.12, 0, 0.8] });
		b.peli(30, 51, 0.05, 0.14);
		t.corona(g(0.42), dd, 0.1, 0.2, 0.09, 10, L[0]);
		t.corona(g(0.58), dd, 0.1, 0.17, 0.07, 10, FERRO);
		t.corona(g(0.68), dd, 0.1, 0.175, 0.03, 10, NIX, em(L[2], 3));
		for (let i = 0; i < 8; i++) {
			const a = (i * TAU) / 8,
				S = nrm(crs(dd, [0, 1, 0])),
				T = crs(S, dd),
				p = mad(mad(g(0.42), S, Math.cos(a) * 0.2), T, Math.sin(a) * 0.2);
			t.tube(mad(p, dd, -0.02), mad(p, dd, 0.06), 0.022, 0.022, 6, CROMO);
		}
		t.canna([g(0.4), g(0.75), d, mad(d, ax, 0.12)], [0.1, 0.11, 0.12, 0.13], FERRO, NOEM, 9, 8);
		t.tube(mad(d, ez, -0.24), mad(d, ez, 0.24), 0.18, 0.18, 12, L[1]);
		t.tube(mad(d, ez, -0.27), mad(d, ez, 0.27), 0.09, 0.09, 8, CROMO);
		for (const s of [-1, 1]) {
			t.tube(mad(mad(g(0.35), ey, s * 0.16), ez, 0.08), at(0.1, s * 0.3, 0.1), 0.05, 0.05, 8, FERRO);
			t.tube(mad(mad(g(0.75), ey, s * 0.2), ez, 0.08), at(0.14, s * 0.33, 0.1), 0.03, 0.03, 6, CROMO);
		}
		// carter
		const P = [[-0.12, -0.18], [0.05, -0.42], [0.42, -0.54], [0.86, -0.52], [1.08, -0.3], [1.04, 0], [1.06, 0.28], [0.86, 0.5], [0.44, 0.55], [0.05, 0.43], [-0.12, 0.2]];
		t.slab(P, oo, ax, ey, ez, 0.3, FERRO, NOEM, 0.04);
		for (const s of [-1, 1]) {
			const z = 0.19 * s,
				Z = 0.2415 * s,
				dec = (Q, col, k = 0, e) => t.fan(Q.map(([x, y]) => at(x, y, Z + k * 0.0025 * s)), col, e, at(0.45, 0, 0));
			t.slab([[0.0, -0.3], [0.12, -0.42], [0.44, -0.5], [0.84, -0.47], [1.0, -0.27], [0.98, 0], [1.0, 0.24], [0.82, 0.45], [0.46, 0.5], [0.12, 0.42], [0.0, 0.3]], mad(oo, ez, z), ax, ey, ez, 0.1, L[0], NOEM, 0.05);
			// turbina
			t.corona(at(0.32, 0.06, 0.25 * s), ez, 0.215, 0.3, 0.09, 16, CROMO);
			t.tube(at(0.32, 0.06, 0.2 * s), at(0.32, 0.06, 0.245 * s), 0.215, 0.215, 16, NIX);
			t.corona(at(0.32, 0.06, 0.298 * s), ez, 0.262, 0.286, 0.014, 16, NIX, em(L[2], 3.5));
			// muso di squalo: branchie e striscia. L'occhio sta sul perno, i denti sono quelli veri della sega
			for (let i = 0; i < 3; i++) dec([[0.5 + i * 0.115, -0.44], [0.55 + i * 0.115, -0.45], [0.62 + i * 0.1, -0.16], [0.57 + i * 0.1, -0.15]], INK);
			dec([[0.02, -0.3], [0.98, -0.16], [0.98, -0.11], [0.02, -0.24]], AVORIO);
			for (let i = 0; i < 5; i++) dec([[0.12 + i * 0.12, 0.405], [0.18 + i * 0.12, 0.415], [0.24 + i * 0.12, 0.485], [0.18 + i * 0.12, 0.475]], i % 2 ? INK : L[1]);
		}
		arma.ganascia(t, GAN.giu, 1, oo, ax, ey, ez, L);
		// scarichi
		for (let i = 0; i < 3; i++) t.canna(this.scarichiSega(i).map(p => at(...p)), [0.055, 0.058, 0.062, 0.078], CROMO, NOEM, 11, 8, false);
		for (let i = 0; i < 3; i++) {
			const Q = this.scarichiSega(i).map(p => at(...p)),
				D = nrm(sub(Q[3], Q[2]));
			t.corona(Q[3], D, 0.06, 0.1, 0.06, 8, L[1]);
		}
		t.cable([add(c, [0, 0.13, 0]), add(c, [-0.1, 0.42, 0.1]), add(d, [-0.05, 0.44, -0.05]), at(0.02, 0.2, 0.12)], 0.03, INK, 16, 6);
		t.cable([add(c, [0.04, 0.12, -0.04]), add(c, [0, 0.5, 0.1]), add(d, [0.05, 0.4, -0.02]), at(0.05, 0.3, 0.1)], 0.024, RED, 16, 6);
		this.F = { oo, ax, ey, ez, at, L };
		return [b.geometry(), t.geometry(), { p: at(PERNO[0], PERNO[1], 0), ax, ey, ez, n: ez }];
	},
	scarichiSega: i => [
		[0.1 + 0.17 * i, 0.46, 0],
		[0.06 + 0.15 * i, 0.68, 0.03],
		[-0.08 + 0.14 * i, 0.86, 0.05],
		[-0.34 + 0.13 * i, 1.02 + 0.03 * i, 0.06]
	],
	fingerT(v) {
		const t = new Ferro(),
			L = LIVREA[this.d.imp];
		arma.ganascia(t, GAN.su, -1, [0, 0, 0], v.ax, v.ey, v.ez, L);
		t.tube(mul(v.ez, -0.25), mul(v.ez, 0.25), 0.2, 0.2, 14, INK);
		return t.geometry();
	},
	occhio() {
		// sta fermo sul carter mentre la ganascia si apre
		const t = new Ferro(),
			{ at, ez, ax, ey, L } = this.F;
		for (const s of [-1, 1]) {
			const f = (Q, z, col, e) => t.fan(Q.map(([x, y]) => at(PERNO[0] + x, PERNO[1] + y, (0.252 + z) * s)), col, e, at(PERNO[0], PERNO[1], 0)),
				tondo = (r, x = 0, y = 0, n = 14) => [...Array(n)].map((_, i) => [x + Math.cos((i / n) * TAU) * r, y + Math.sin((i / n) * TAU) * r]);
			f(tondo(0.17), 0.002, L[1]);
			f(tondo(0.085, 0.035, -0.02), 0.006, [0.55, 0.01, 0.01], em([1, 0.06, 0.02], 4));
			f([[0.02, -0.095], [0.05, -0.095], [0.058, 0.0], [0.05, 0.06], [0.02, 0.06], [0.012, 0.0]], 0.01, INK);
			// palpebra: una piastra inclinata che lo fa cattivo
			t.slab([[-0.24, 0.12], [-0.2, 0.25], [0.1, 0.27], [0.27, 0.06], [0.25, -0.03], [0.06, 0.055], [-0.1, 0.1]], mad(at(PERNO[0], PERNO[1], 0), ez, 0.29 * s), ax, ey, ez, 0.07, L[0], NOEM, 0.05);
			t.slab([[-0.2, 0.2], [0.1, 0.225], [0.22, 0.085], [0.24, 0.05], [0.08, 0.17], [-0.19, 0.16]], mad(at(PERNO[0], PERNO[1], 0), ez, 0.329 * s), ax, ey, ez, 0.01, INK);
		}
		return t.geometry();
	},
	stingT() {
		return arma.cannone(LIVREA[this.d.imp]);
	},
	tailT(l) {
		const t = new Ferro(),
			L = LIVREA[this.d.imp];
		t.tube([0, 0, -0.05], [0, 0, l], 0.11, 0.11, 8, FERRO);
		for (const [f, R, c] of [
			[0.1, 0.24, L[0]],
			[0.45, 0.225, L[1]],
			[0.78, 0.21, L[0]]
		]) {
			t.corona([0, 0, l * f], [0, 0, 1], 0.12, R, 0.13, 10, c);
			t.corona([0, 0, l * (f + 0.17)], [0, 0, 1], 0.11, R * 0.82, 0.026, 10, NIX, em(L[2], 3));
		}
		return t.geometry();
	},
	montaArmi() {
		// i pezzi che si muovono: si montano quando il corpo e finito
		const D = DOTE[this.d.imp],
			L = LIVREA[this.d.imp],
			B = this.body;
		this.furia = 0;
		this.giri = 0;
		this.L = L;
		this.bocche = []; // [nodo, spinta]: da dove escono le fiamme
		this.fx = new THREE.Object3D();
		world.scene.add(this.fx);
		const bocca = (nodo, p, d, r, l, sd, k) => {
			const n = this.node(nodo, ...p);
			n.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...nrm(d)));
			const m = new THREE.Mesh(fiamma(sd, r, l), k ? this.fuoco2 : this.fuoco);
			m.matrixAutoUpdate = false;
			m.frustumCulled = false;
			this.fx.add(m);
			this.bocche.push({ n, m });
		};
		this.fuoco = fuocoMat(L[2], L[3]);
		this.fuoco2 = fuocoMat([1, 0.75, 0.08], [1, 0.08, 0.12]);
		if (D.motore) {
			this.mot = this.node(B, 0, 0.865, -0.56);
			this.tec(arma.motore(L), this.mot);
			this.pul = this.node(this.mot, 0, 0.44, 0.475);
			this.tec(arma.puleggia(L), this.pul);
			for (const s of [-1, 1])
				for (let i = 0; i < 4; i++) {
					const Q = arma.scarico(s, i),
						a = Q[3],
						b = Q[4];
					bocca(this.mot, mad(b, nrm(sub(b, a)), 0.03), add(sub(b, a), [0, 0.02, -0.12]), 0.11, 0.62 - 0.05 * i, i * 1.7 + s, 0);
				}
		}
		if (D.ala) this.tec(arma.ala(L), this.node(B, 0, 0.76, -1.22));
		this.tec(arma.tubi(L), B);
		if (D.sega) {
			this.allungo = 3.5; // la sega arriva piu lontano di una chela
			const { oo, ax, ey, ez, at } = this.F,
				A = this.arms[1];
			this.tec(this.occhio(), A.n);
			this.cat = [0, 1, 2, 3].map(f => [
				this.tec(arma.catena(GAN.giu, 1, oo, ax, ey, ez, f / 4, AVORIO, NOEM, L[3]), A.n),
				this.tec(arma.catena(GAN.su, -1, [0, 0, 0], ax, ey, ez, f / 4, AVORIO, NOEM, L[3]), A.f)
			]);
			this.ven = [-1, 1].map(s => {
				const n = this.node(A.n, ...at(0.32, 0.06, 0.262 * s));
				n.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...mul(ez, s)));
				const g = this.node(n);
				this.tec(arma.ventola(0.21, L), g);
				return g;
			});
			for (let i = 0; i < 3; i++) {
				const Q = this.scarichiSega(i).map(p => at(...p));
				bocca(A.n, mad(Q[3], nrm(sub(Q[3], Q[2])), 0.03), sub(Q[3], Q[2]), 0.12, 0.7, 5 + i * 2.3, 1);
			}
		}
		if (D.cannone) {
			const T = this.tail[5];
			this.can = T.children.find(m => m.isMesh);
			this.bob = [0, 1, 2, 3].map(k => this.tec(arma.anello(L, k), T));
			this.tam = this.node(T, 0.36, 0.02, 0.3);
			this.tec(arma.tamburo(L), this.tam);
			for (let k = 0; k < 5; k++) this.tec(arma.nastro(TL[k], [0.21, 0.215, 0.22, 0.215, 0.24][k], 4), this.tail[k]);
			this.tip.position.set(0, 0.025, 3.5);
			for (const s of [-1, 1]) bocca(T, [s * 0.21, 0.13, -1.13], [s * 0.25, 0.25, -1], 0.14, 0.8, 11 + s, 1);
			this.sfera = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 3), plasmaMat(L[3], L[2]));
			this.sfera.matrixAutoUpdate = false;
			this.sfera.frustumCulled = false;
			this.fx.add(this.sfera);
		}
		this.alo = new THREE.Mesh(new THREE.PlaneGeometry(7, 8.5, 22, 26).rotateX(-Math.PI / 2), aloneMat(L[3]));
		this.alo.matrixAutoUpdate = false;
		this.alo.frustumCulled = false;
		this.alo.renderOrder = 3;
		this.fx.add(this.alo);
		this.luce = { p: [0, -99, 0], r: 9, c: mul(L[3], 0.62), on: 0 };
		world.lights.push(this.luce);
	},
	smonta() {
		// quando si ricomincia da capo
		world.scene.remove(this.fx);
		this.fx.traverse(o => {
			if (o.geometry) {
				o.geometry.dispose();
				o.material.dispose();
			}
		});
		const i = world.lights.indexOf(this.luce);
		if (i >= 0) world.lights.splice(i, 1);
	},
	armi(dt, t) {
		const viva = !this.dead && this.st !== 'idle' && this.st !== 'home',
			w = this.st === 'wind' ? clamp(this.t / this.windT, 0, 1) : 0,
			k = this.st === 'strike' ? 1 : 0,
			F = (this.furia = clamp(this.furia + ((viva ? 1 : -1) * dt) / (viva ? 0.7 : 1.1), 0, 1)),
			u = this.tech.uniforms,
			sforzo = this.stun > 0 ? 0.1 : Math.max(w, k, this.moving > 2 ? 0.45 : 0.22);
		u.uPow.value = F;
		// l'avviso del colpo: fiamme, bocca aperta, bobine, e negli ultimi istanti un lampeggio
		u.uGlow.value = w > 0.5 ? 0.3 * (0.5 + 0.5 * Math.sin(this.t * 44)) : 0;
		if (!this.bloom) {
			u.uBase.value = this.pos.y - 0.3;
			u.uTop.value = this.pos.y + 3.4 * this.s;
		}
		this.spinta = damp(this.spinta || 0, F * sforzo, 9, dt);
		this.giri += dt * (F * 7 + this.spinta * 26);
		if (this.cat) {
			const f = ((this.giri * 1.7) | 0) % 4;
			this.cat.forEach((c, i) => c.forEach(m => (m.visible = i === f)));
			for (const v of this.ven) v.rotation.z = this.giri * 0.9;
		}
		if (this.pul) {
			this.pul.rotation.z = this.giri * 1.3;
			const q = F * (0.004 + 0.009 * this.spinta);
			this.mot.position.set(Math.sin(t * 83) * q, 0.865 + Math.sin(t * 97 + 1) * q, -0.56);
		}
		if (this.F) {
			// la bocca: socchiusa quando ti punta, spalancata quando carica, si chiude di scatto
			const m = this.mode === 'claw',
				a = 0.03 + F * (0.26 + 0.07 * Math.sin(t * 2.3)) + (m ? w * 0.42 : 0),
				q = m && k ? a * (1 - sst(0.05, 0.14, this.t)) + sst(0.3, 0.45, this.t) * 0.26 : a;
			this.morso = damp(this.morso ?? q, q, m && k ? 40 : 9, dt);
			const A = this.arms[1];
			A.f.quaternion.setFromAxisAngle(_v.set(...this.F.ez), this.morso);
			if (m && !this.dead) {
				// si impenna restando di profilo, cosi chi sta davanti le vede sempre la faccia
				const su = sst(0, 0.6, w),
					giu = k ? (this.t < 0.13 ? sst(0, 0.13, this.t) : 1 - sst(0.18, 0.45, this.t)) : 0;
				this.alza = damp(this.alza || 0, su, 14, dt);
				_q.setFromAxisAngle(_v.set(...this.F.ez), 0.5 * (k ? this.alza * 0.3 : su) - 0.4 * giu + 0.02 * Math.sin(t * 31) * w);
				A.n.quaternion.copy(_q);
			}
		}
		const mira = this.mode === 'dart' ? w : 0;
		if (this.bob) {
			this.bob.forEach((m, i) => (m.visible = F > 0.9 && (mira > (i + 0.5) / 4.4 || (!mira && ((t * 3) | 0) % 9 === i))));
			this.tam.rotation.x = this.mode === 'dart' && k ? this.t * 9 : this.giri * 0.05;
		}
		this.obj.updateMatrixWorld(true);
		this.fx.visible = this.obj.visible && F > 0.01;
		this.fuoco.uniforms.uK.value = this.fuoco2.uniforms.uK.value = F * clamp(this.spinta * 1.25, 0, 1);
		for (const { n, m } of this.bocche) m.matrix.copy(n.matrixWorld);
		if (this.sfera) {
			this.tip.getWorldPosition(_v);
			const r = this.s * (mira > 0.05 ? 0.05 + 0.17 * mira * mira : k && this.mode === 'dart' ? 0.42 * Math.max(0, 1 - this.t * 7) : 0);
			this.sfera.visible = r > 0.01;
			this.sfera.matrix.makeScale(r, r, r).setPosition(_v);
		}
		this.alo.matrix.copy(this.obj.matrixWorld);
		this.alo.material.uniforms.uK.value = F * (0.85 + 0.15 * Math.sin(t * 9)) * (0.5 + 0.5 * this.spinta);
		const vic = clamp(1 - Math.hypot(cam.position.x - this.pos.x, cam.position.z - this.pos.z) / 48, 0, 1);
		if (F > 0.01 && vic > 0) SFX.rombo(F * vic * vic, clamp(this.spinta, 0, 1), this.cat ? 1 : 0);
		this.luce.p = [this.pos.x, this.pos.y + 0.55 * this.s, this.pos.z];
		this.luce.r = 9 * this.s;
		this.luce.on = F * (0.7 + 0.5 * this.spinta);
	},
	update(dt, t) {
		Scorpion.prototype.update.call(this, dt, t);
		this.armi(dt, t);
		if (this.st !== 'strike') this.visto = false;
		else if (this.did && !this.visto) {
			this.visto = true;
			this.lampeggia();
		}
	},
	lampeggia() {
		// la firma del colpo, disegnata: stella e anelli dove la sega si chiude o il cannone spara
		const L = this.L,
			s = this.s;
		if (this.mode === 'dart' && this.sfera) {
			const d = game.darts[game.darts.length - 1];
			if (!d || d.own !== this) return;
			this.tip.getWorldPosition(_v);
			const p = [_v.x, _v.y, _v.z];
			lampo('stella', p, null, 1.7 * s, 0.2, L[2], L[3]);
			lampo('giro', p, d.d, 1.25 * s, 0.34, L[2], L[3]);
			lampo('giro', mad(p, d.d, 0.7 * s), d.d, 0.85 * s, 0.34, L[2], L[3], 0.05);
			lampo('giro', mad(p, d.d, -0.8 * s), d.d, 0.9 * s, 0.3, L[2], L[3], 0.02);
			burst(...p, 10, 5, 0.05, 0.5, 1, 6);
			game.shake(0.22);
		} else if (this.mode === 'claw' && this.cat) {
			const x = this.pos.x + Math.sin(this.yaw) * 3.1 * s,
				z = this.pos.z + Math.cos(this.yaw) * 3.1 * s,
				g = groundAt(x, z);
			lampo('stella', [x, g + 0.7 * s, z], null, 1.9 * s, 0.22, L[2], L[1]);
			lampo('giro', [x, g + 0.14, z], groundN(x, z, 0.7), 3 * s, 0.5, L[2], L[1], 0.03);
			schizzo(x, z, 26);
			burst(x, g + 0.4, z, 14, 7, 0.08, 0.5, 2, 9);
		}
	},
	implantPos() {
		const n = this.d.imp === 'dardo' ? this.tail[5] : this.F ? this.arms[1].f : this.mot || this.body;
		n.getWorldPosition(_v);
		return [_v.x, _v.y, _v.z];
	}
});
const plasmaMat = (a, b) =>
	new THREE.ShaderMaterial({
		uniforms: { ...U, uA: { value: new THREE.Vector3(...a) }, uB: { value: new THREE.Vector3(...b) } },
		vertexShader: `varying vec3 n,w;uniform float uT;void main(){float t=floor(uT*14.);vec3 p=position*(1.+.10*sin(position.x*9.+t*2.1)*sin(position.y*7.-t*1.7)*sin(position.z*8.+t));vec4 q=modelMatrix*vec4(p,1.);w=q.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*q;}`,
		fragmentShader: `precision highp float;varying vec3 n,w;uniform vec3 uCam,uA,uB;void main(){float f=abs(dot(normalize(n),normalize(uCam-w)));vec3 c=f>.62?vec3(1.):f>.40?mix(uA,vec3(1.),.45):f>.2?uA:uB;gl_FragColor=vec4(c,1.);}`
	});

// ---------------------------------------------------------------- il colpo del cannone
// Lampi disegnati: la stella alla bocca e gli anelli d'urto. Pochi pezzi riusati, spenti quando finiscono.
const lampi = { l: [], geo: null };
const LAMPO = {
	stella: () =>
		new THREE.ShaderMaterial({
			side: THREE.DoubleSide,
			uniforms: { ...U, uK: { value: 0 }, uS: { value: 0 }, uA: { value: new THREE.Vector3() }, uB: { value: new THREE.Vector3() } },
			vertexShader: `varying vec2 v;void main(){v=position.xy;float s=length(modelMatrix[0].xyz);vec4 q=viewMatrix*vec4(modelMatrix[3].xyz,1.);q.xy+=position.xy*s;q.z+=s*.3;gl_Position=projectionMatrix*q;}`,
			fragmentShader: `precision highp float;varying vec2 v;uniform float uK,uS;uniform vec3 uA,uB;
void main(){float n=(atan(v.y,v.x)+3.14159265)*1.59154943+uS*7.,i=mod(floor(n),10.),f=1.-abs(fract(n)-.5)*2.;
 float L=.42+.58*fract(sin((i+1.)*(12.9898+uS))*43758.5453),s=mix(.15,L,pow(f,2.6))*(uK<.22?.35+uK*2.95:1.-.45*(uK-.22)),d=length(v)/max(s,.001),h=smoothstep(.3,1.,uK);
 if(d>1.||d<h)discard;d=(d-h)/max(1.-h,.001);vec3 c=d<.5?vec3(1.):d<.72?mix(uA,vec3(1.),.45):d<.88?uA:uB;gl_FragColor=vec4(c,.9);}`
		}),
	giro: () =>
		new THREE.ShaderMaterial({
			side: THREE.DoubleSide,
			uniforms: { ...U, uK: { value: 0 }, uS: { value: 0 }, uA: { value: new THREE.Vector3() }, uB: { value: new THREE.Vector3() } },
			vertexShader: `varying vec2 v;uniform float uK;void main(){v=uv;float R=mix(.22,1.,1.-pow(1.-uK,2.8)),w=.36*(1.-uK)+.02;vec3 p=vec3(position.xy*(R-w*(1.-uv.y)),-w*.35*(1.-uv.y));gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.);}`,
			fragmentShader: `precision highp float;precision highp sampler2D;varying vec2 v;uniform sampler2D uNoise;uniform float uK,uS,uT;uniform vec3 uA,uB;
void main(){float t=floor(uT*14.),x=v.x*26.,i=floor(x),f=x-i;f=f*f*(3.-2.*f);float n=mix(texture2D(uNoise,vec2(mod(i,26.)+uS*97.+.5,t*3.+.5)/256.).r,texture2D(uNoise,vec2(mod(i+1.,26.)+uS*97.+.5,t*3.+.5)/256.).r,f);
 if(v.y<uK*(.15+1.25*n))discard;vec3 c=v.y>.86?uB:v.y>.52?uA:vec3(1.);gl_FragColor=vec4(c,.85);}`
		})
};
function lampo(tipo, p, dir, r, vita, a, b, at = 0) {
	if (!lampi.geo) {
		const g = new THREE.BufferGeometry(),
			P = [],
			V = [],
			I = [],
			n = 52;
		for (let i = 0; i <= n; i++) {
			const w = (i / n) * TAU;
			for (const k of [0, 1]) {
				P.push(Math.cos(w), Math.sin(w), 0);
				V.push(i / n, k);
			}
			if (i < n) I.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2);
		}
		g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3));
		g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(V), 2));
		g.setIndex(I);
		lampi.geo = { giro: g, stella: new THREE.PlaneGeometry(2, 2) };
	}
	let o = lampi.l.find(o => !o.on && o.tipo === tipo);
	if (!o) {
		if (lampi.l.length > 20) return;
		o = { tipo, m: new THREE.Mesh(lampi.geo[tipo], LAMPO[tipo]()) };
		o.m.frustumCulled = false;
		world.scene.add(o.m);
		lampi.l.push(o);
	}
	const u = o.m.material.uniforms;
	u.uA.value.set(...a);
	u.uB.value.set(...b);
	u.uS.value = Math.random();
	o.m.position.set(...p);
	o.m.scale.setScalar(r);
	if (dir) o.m.quaternion.setFromUnitVectors(_v.set(0, 0, 1), new THREE.Vector3(...nrm(dir)));
	Object.assign(o, { on: true, t: -at, vita });
	o.m.visible = false;
}
function stepLampi(dt) {
	for (const o of lampi.l) {
		if (!o.on) continue;
		o.t += dt;
		const k = o.t / o.vita;
		o.m.visible = k >= 0 && k < 1;
		o.m.material.uniforms.uK.value = clamp(k, 0, 1);
		if (k >= 1) o.on = false;
	}
}
// la sabbia che salta: una colonna in mezzo e un'onda bassa attorno
function schizzo(x, z, n) {
	const g = groundAt(x, z);
	for (let i = 0; i < n; i++) {
		const a = Math.random() * TAU,
			su = i < n * 0.45,
			c = Math.cos(a),
			k = Math.sin(a),
			v = su ? Math.random() * 1.7 : 4.5 + 4 * Math.random();
		puff(
			x + c * 0.35,
			g + 0.1,
			z + k * 0.35,
			c * v,
			su ? 3.5 + 6 * Math.random() : 0.7 + 1.5 * Math.random(),
			k * v,
			(su ? 1.5 : 1.15) * (0.7 + 0.7 * Math.random()),
			(su ? 1.2 : 0.8) * (0.75 + 0.5 * Math.random()),
			3,
			su ? 9.5 : 3
		);
	}
}
// la palla di plasma con la coda di fuoco: la stessa che si vede crescere nella bocca del cannone
function saetta(own) {
	const s = own.s;
	if (!saetta.testa) {
		saetta.testa = new THREE.IcosahedronGeometry(1, 3);
		saetta.coda = fiamma(4.7, 1, 1).rotateY(Math.PI);
	}
	const M = (own.saettaM ??= [plasmaMat(own.L[3], own.L[2]), fuocoMat(own.L[2], own.L[3])]),
		g = new THREE.Object3D(),
		a = new THREE.Mesh(saetta.testa, M[0]),
		b = new THREE.Mesh(saetta.coda, M[1]);
	M[1].uniforms.uK.value = 1;
	a.scale.set(0.2 * s, 0.2 * s, 0.46 * s);
	b.scale.set(0.42 * s, 0.42 * s, 3.4 * s);
	b.position.z = 0.34 * s;
	a.frustumCulled = b.frustumCulled = false;
	g.add(a, b);
	g.luce = { p: [0, -99, 0], r: 7.5 * s, c: mul(own.L[3], 1.5), on: 1 };
	world.lights.push(g.luce);
	return g;
}
function saettaVola(d, dt) {
	const p = d.m.position,
		s = d.own.s;
	d.m.luce.p = [p.x, p.y, p.z];
	d.giro = (d.giro ?? 0.05) - dt;
	if (d.giro < 0) {
		d.giro = 0.075;
		lampo('giro', [p.x, p.y, p.z], d.d, 0.62 * s, 0.34, d.own.L[2], d.own.L[3]);
	}
	// vola basso: alza la sabbia
	const g = groundAt(p.x, p.z);
	if (p.y - g < 1.6) puff(p.x, g + 0.05, p.z, (Math.random() - 0.5) * 2, 1.4, (Math.random() - 0.5) * 2, 0.6, 0.7, 0);
}
function saettaFine(d) {
	const p = d.m.position,
		L = d.own.L,
		s = d.own.s,
		g = groundAt(p.x, p.z),
		q = [p.x, Math.max(p.y, g + 0.25), p.z];
	const i = world.lights.indexOf(d.m.luce);
	if (i >= 0) world.lights.splice(i, 1);
	lampo('stella', q, null, 2.1 * s, 0.26, L[2], L[3]);
	lampo('giro', q, d.d, 1.7 * s, 0.4, L[2], L[3]);
	burst(q[0], q[1], q[2], 14, 7, 0.09, 0.5, 2, 9);
	if (q[1] - g > 1.8) return;
	lampo('giro', [q[0], g + 0.12, q[2]], groundN(q[0], q[2], 0.7), 2.6 * s, 0.5, L[2], L[3], 0.04);
	schizzo(q[0], q[2], 40);
	burst(q[0], g + 0.15, q[2], 26, 8, 0.055, 1, 1, 9);
	stamp(q[0], q[2], 1.1 * s, 1.1 * s, 0, 0.85, 0.75);
	const v = Math.hypot(cam.position.x - q[0], cam.position.z - q[2]);
	game.shake(0.42 * clamp(1.3 - v / 30, 0, 1));
	SFX.slam();
}
