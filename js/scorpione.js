'use strict';
// Lo scorpione nuovo. Il corpo e vero: piastre lucide, membrane che lasciano passare il sole, setole, polvere.
// Le armi sono disegnate ed esagerate, grandi quanto lui: sega a catena, cannone in cima alla coda, motore sul dorso.

let CORAZZA;
const NERO = [0.036, 0.025, 0.018],
	BRUNO = [0.11, 0.054, 0.024],
	MIELE = [0.33, 0.185, 0.066],
	CHIARO = [0.45, 0.295, 0.14],
	MEMB = [0.3, 0.18, 0.095],
	PUNTA = [0.012, 0.008, 0.007];
const velo = (a, b, k) => mix3(a, b, clamp(k, 0, 1)),
	cam_ = (x, c, w) => Math.exp(-(((x - c) / w) ** 2)), // campana
	SU = Math.PI / 2,
	sez = (a, p, giu = 0) => {
		// sezione: piu p e grande, piu e squadrata; giu schiaccia il ventre
		const s = Math.sin(a),
			c = Math.cos(a);
		return Math.pow(Math.pow(Math.abs(c), p) + Math.pow(Math.abs(s), p), -1 / p) * (s < 0 ? 1 - giu * Math.pow(-s, 1.1) : 1);
	},
	giro = (a, b) => Math.abs(angDiff(a, b));

// le parti vere sono uguali per tutti: si costruiscono una volta sola
const FORME = {},
	forma = (k, f) => (FORME[k] ??= f());
class Scorpione extends Scorpion {
	constructor(d, i) {
		super(d, i);
		this.montaArmi();
	}
	nat(g, p) {
		const m = super.nat(g, p, CORAZZA);
		m.onBeforeRender = (r, sc, c, g, mat) => {
			const n = g.userData.tutto,
				piena = mat === m.material && this.pos.distanceToSquared(c.position) < 1100 * this.s;
			g.setDrawRange(piena ? 0 : n, piena ? n : g.index.count - n);
			const u = CORAZZA.uniforms;
			u.uHit.value = this.hit;
			u.uFade.value = this.fade ?? 1;
			u.uAcc.value = this.furia || 0;
			m.material.uniformsNeedUpdate = true;
		};
		return m;
	}
	corredo(d) {
		const D = DOTE[d.imp];
		return { claw: !!D.sega, tail: !!D.cannone, legs: [], back: false };
	}
	dorso() {}
	// ---------------------------------------------------------------- corpo
	trunk() {
		return forma(`tronco`, () => this.trunk_());
	}
	trunk_() {
		const b = new Vivo(),
			zc = 0.62;
		// scudo della testa
		const X = [0.88, 0.83, 0.71, 0.53, 0.33, 0.13, -0.04, -0.09],
			Z = [-0.045, -0.02, 0, 0.015, 0.02, 0.02, 0.012, 0];
		b.loft(
			X.map((x, i) => o3(x, 0, zc + Z[i])),
			[0.15, 0.25, 0.315, 0.365, 0.41, 0.445, 0.462, 0.43],
			[0.03, 0.095, 0.15, 0.187, 0.207, 0.217, 0.212, 0.17],
			{
				n: 26,
				m: 48,
				gl: 0.86,
				shape: (u, a) => {
					const s = Math.sin(a),
						t = a - SU;
					let r = sez(a, 2.5, 0.42);
					if (s > 0)
						r +=
							-0.075 * cam_(t, 0, 0.055) * sst(0.1, 0.28, u) * (1 - cam_(u, 0.42, 0.1)) +
							0.14 * cam_(t, 0, 0.12) * cam_(u, 0.42, 0.085) -
							0.045 * cam_(u, 0.74, 0.024) -
							0.032 * (cam_(t, 0.5, 0.07) + cam_(t, -0.5, 0.07)) * sst(0.32, 0.55, u);
					return r + 0.045 * cam_(s, 0.02, 0.1);
				},
				col: (u, a) => {
					const s = Math.sin(a);
					return s < -0.12
						? mul(CHIARO, 0.62)
						: velo(velo(NERO, BRUNO, 0.55 * (1 - sst(0, 0.3, u))), MIELE, 0.5 * cam_(s, -0.02, 0.09) + 0.35 * cam_(u, 0, 0.06));
				},
				k: (u, a) => {
					const s = Math.sin(a);
					return [s < -0.05 ? 0.45 : 1 - 0.4 * cam_(u, 0.74, 0.03), 0.07 + 0.35 * cam_(s, 0, 0.1), 0, 0.8];
				}
			}
		);
		// occhi: due al centro, tre piccoli per lato
		for (const q of [-1, 1]) {
			const [p, d] = b.at(0.43, SU + q * 0.17);
			b.ball(mad(p, d, 0.006), 0.034, { m: 14, col: [0.004, 0.004, 0.005], gl: 1, k: [1, 0, 0, 0] });
			b.L = { base: 0, n: 26, m: 48 };
			for (let i = 0; i < 3; i++) {
				const [e, f] = b.at(0.085 + 0.035 * i, SU + q * (0.98 + 0.05 * i));
				b.ball(mad(e, f, 0.003), 0.013, { m: 8, col: [0.005, 0.005, 0.006], gl: 1, k: [1, 0, 0, 0] });
				b.L = { base: 0, n: 26, m: 48 };
			}
		}
		for (let i = 0; i < 60; i++) {
			const a = SU + (((i * 0.618) % 1) - 0.5) * 2.4,
				u = 0.12 + 0.82 * ((i * 0.377) % 1);
			if (Math.abs(a - SU) < 0.16) continue;
			const [p, d] = b.at(u, a);
			b.dente(p, d, 0.0085, 0.009, NERO);
		}
		// piastre del dorso: ognuna sormonta la successiva
		let x = 0.0;
		const W = [0.455, 0.5, 0.528, 0.535, 0.52, 0.478, 0.4];
		for (let i = 0; i < 7; i++) {
			const l = i < 6 ? 0.218 : 0.26,
				w0 = W[i],
				w1 = i < 6 ? W[i + 1] : 0.275,
				wm = (w0 + w1) / 2;
			b.loft(
				[0.055, 0, -l * 0.33, -l * 0.66, -l * 0.94, -l - 0.055].map(d => o3(x + d, 0, zc + 0.012)),
				[w0 * 0.93, w0 * 0.97, wm * 1.01, wm * 1.02, w1 * 1.02, i < 6 ? w1 * 1.01 : 0.215],
				[0.2, 0.215, 0.232, 0.238, 0.236, i < 6 ? 0.232 : 0.165],
				{
					n: 13,
					m: 48,
					gl: 0.88,
					shape: (u, a) => {
						const s = Math.sin(a),
							t = a - SU,
							v = sst(-0.22, 0.02, s);
						let r = sez(a, 2.3, 0.44);
						r += v * (0.062 * sst(0.55, 0.84, u) - 0.15 * sst(0.89, 1, u) + 0.018 * cam_(u, 0.36, 0.05));
						r += 0.045 * cam_(t, 0, 0.05) * sst(0.25, 0.8, u) * v;
						if (i > 4) r += 0.04 * (cam_(t, 0.42, 0.05) + cam_(t, -0.42, 0.05) + cam_(t, 0.78, 0.05) + cam_(t, -0.78, 0.05)) * sst(0.2, 0.6, u);
						return r - 0.05 * cam_(s, -0.16, 0.09);
					},
					col: (u, a) => {
						const s = Math.sin(a);
						if (s < -0.06) return velo(MEMB, mul(CHIARO, 0.8), sst(-0.25, -0.5, s));
						return velo(velo(NERO, BRUNO, 0.35 * sst(0.4, 0.8, u)), MIELE, 0.85 * sst(0.82, 0.93, u) + 0.4 * cam_(s, 0, 0.08));
					},
					k: (u, a) => {
						const s = Math.sin(a),
							f = cam_(s, -0.17, 0.1);
						return [lerp(0.22, 1, sst(0.12, 0.44, u)) * (s < -0.05 ? 0.5 : 1), 0.06 + 0.5 * sst(0.84, 0.95, u) * (s > 0 ? 1 : 0) + 0.45 * f, 0.9 * f, 0.75];
					}
				}
			);
			for (let j = 0; j < 19; j++) {
				const a = SU + (j / 18 - 0.5) * 2.5,
					[p, d] = b.at(0.845, a);
				b.dente(p, nrm(add(d, [0, 0, -0.9])), 0.0095, 0.02, velo(BRUNO, MIELE, 0.35));
			}
			for (let j = 0; j < 26; j++) {
				const [p, d] = b.at(0.42 + 0.38 * ((j * 0.618) % 1), SU + (((j * 0.387 + i * 0.21) % 1) - 0.5) * 2.5);
				b.dente(p, d, 0.0075, 0.008, NERO);
			}
			b.peli(9, 40 + i, 0.05, 0.12, { dir: [0, 0, -1], a0: 0.05, a1: 0.5, u0: 0.5 });
			b.peli(9, 60 + i, 0.05, 0.12, { dir: [0, 0, -1], a0: Math.PI - 0.5, a1: Math.PI - 0.05, u0: 0.5 });
			x -= l;
		}
		// ventre, anche delle zampe, cheliceri
		b.loft(
			[
				[0.55, 0, zc - 0.13],
				[0, 0, zc - 0.155],
				[-0.9, 0, zc - 0.15],
				[-1.45, 0, zc - 0.08]
			].map(p => o3(...p)),
			[0.2, 0.34, 0.38, 0.17],
			[0.08, 0.09, 0.09, 0.07],
			{ n: 14, m: 20, gl: 0.5, col: mul(CHIARO, 0.8), k: [0.35, 0.3, 0, 0.3] }
		);
		for (const q of [-1, 1]) {
			for (const [hx] of LEGS)
				b.loft([o3(hx - 0.02, q * 0.1, 0.46), o3(hx, q * 0.27, 0.475), o3(hx, q * 0.385, 0.52)], [0.075, 0.088, 0.062], undefined, {
					n: 9,
					m: 16,
					gl: 0.6,
					col: (u, a) => velo(MIELE, BRUNO, 0.5 + 0.5 * Math.sin(a)),
					k: [0.55, 0.3, 0, 0.5]
				});
			b.loft(
				[
					[0.72, q * 0.085, zc - 0.03],
					[0.85, q * 0.095, zc - 0.015],
					[0.96, q * 0.088, zc - 0.03],
					[1.05, q * 0.06, zc - 0.055]
				].map(p => o3(...p)),
				[0.075, 0.092, 0.07, 0.03],
				[0.07, 0.085, 0.066, 0.03],
				{ n: 14, m: 20, gl: 0.75, col: u => velo(CHIARO, BRUNO, 0.25 + 0.6 * sst(0.4, 1, u)), k: [0.85, 0.5, 0, 0.4] }
			);
			b.peli(26, 90 + q, 0.03, 0.08, { dir: [0, -0.2, 1], u0: 0.5 });
			for (const [dx, dy] of [
				[0.055, 0.02],
				[0.02, -0.03]
			])
				b.loft(
					[o3(1.02, q * (0.03 + dx), zc - 0.05 + dy), o3(1.11, q * (0.028 + dx * 0.8), zc - 0.07 + dy), o3(1.16, q * 0.02, zc - 0.115 + dy * 0.5)],
					[0.024, 0.017, 0.002],
					undefined,
					{ n: 8, m: 9, col: PUNTA, gl: 1, k: [0.9, 0.2, 0, 0.4] }
				);
		}
		return b.geometry();
	}
	// un pezzo d'arto con le creste e le file di granelli
	arto(b, P, r, o = {}) {
		const n = o.creste || 5,
			f = o.fase || 0.4;
		b.loft(P, r, o.ry, {
			n: o.n || 15,
			m: 34,
			up: o.up,
			gl: 0.8,
			shape: (u, a) =>
				1 +
				0.085 * Math.pow(Math.max(0, Math.cos((n * (a - f)) / 1)), 9) * sst(0, 0.1, u) * sst(1, 0.92, u) +
				0.06 * cam_(u, 0.93, 0.04) -
				0.2 * cam_(u, 1, 0.03) -
				0.2 * cam_(u, 0, 0.04),
			col: (u, a) =>
				velo(velo(NERO, BRUNO, 0.4 + 0.5 * (o.chiaro || 0)), MIELE, 0.8 * cam_(u, 1, 0.07) + 0.6 * cam_(u, 0, 0.06) + (o.chiaro || 0) * 0.6 * (0.5 - 0.5 * Math.sin(a))),
			k: (u, a) => [(Math.sin(a) < -0.3 ? 0.7 : 1) * (1 - 0.5 * cam_(u, 0, 0.07) - 0.45 * cam_(u, 1, 0.05)), 0.1 + 0.3 * cam_(u, 1, 0.08) + (o.chiaro || 0) * 0.3, 0, 0.85]
		});
		for (let k = 0; k < n; k++) b.fila(0.12, 0.88, f + (k * TAU) / n, o.den || 11, 0.0125, 0.021, velo(NERO, BRUNO, 0.7));
	}
	giunto(b, p, r) {
		b.ball(p, r, { m: 18, col: MEMB, gl: 0.4, k: [0.5, 0.5, 1, 0] });
		b.L = null;
	}
	arm(q, mech) {
		return mech ? this.arm_(q, mech) : forma(`braccio${q}`, () => this.arm_(q, mech));
	}
	arm_(q, mech) {
		const b = new Vivo(),
			O = o3(0.62, 0.24, 0.55),
			J = (
				mech
					? [
							[0.62, 0.24, 0.55],
							[0.84, 0.52, 0.62],
							[0.86, 1.08, 1.0],
							[1.26, 1.4, 1.28]
						]
					: [
							[0.62, 0.24, 0.55],
							[0.86, 0.47, 0.57],
							[1.02, 0.99, 0.76],
							[1.62, 1.22, 0.8]
						]
			).map(p => {
				const v = sub(o3(...p), O);
				return [v[0] * q, v[1], v[2]];
			});
		this.giunto(b, J[0], 0.118);
		this.arto(b, [J[0], mix3(J[0], J[1], 0.5), J[1]], [0.095, 0.115, 0.108], { n: 12, den: 5 });
		b.peli(14, 5 + q, 0.05, 0.13);
		this.giunto(b, J[1], 0.112);
		this.arto(b, [J[1], add(mix3(J[1], J[2], 0.33), [0, 0.03, 0]), add(mix3(J[1], J[2], 0.7), [0, 0.035, 0]), J[2]], [0.092, 0.132, 0.138, 0.112]);
		b.peli(46, 15 + q, 0.05, 0.16);
		this.giunto(b, J[2], 0.118);
		const c = J[2],
			d = J[3];
		if (mech) return this.sega(b, c, d);
		this.arto(b, [c, add(mix3(c, d, 0.3), [0, 0.035, 0]), add(mix3(c, d, 0.68), [0, 0.045, 0]), d], [0.105, 0.166, 0.172, 0.125], { chiaro: 0.25 });
		b.peli(56, 25 + q, 0.05, 0.17);
		this.giunto(b, d, 0.12);
		// la chela
		const ax = nrm([-0.32 * q, -0.08, 0.52]),
			sd = nrm(add(crs(ax, [0, 1, 0]), [0, 0.35, 0])),
			m0 = mad(d, ax, 0.03),
			nn = crs(ax, sd),
			P = [0, 0.1, 0.27, 0.46, 0.62, 0.72].map(k => mad(m0, ax, k));
		b.loft(P, [0.1, 0.185, 0.268, 0.262, 0.2, 0.13], [0.088, 0.15, 0.206, 0.205, 0.165, 0.1], {
			up: nn,
			n: 22,
			m: 40,
			gl: 0.86,
			shape: (u, a) => 1 + 0.055 * Math.pow(Math.max(0, Math.cos(6 * (a - 0.3))), 9) * sst(0.05, 0.3, u) - 0.12 * cam_(u, 0, 0.05),
			col: (u, a) => velo(velo(NERO, BRUNO, 0.9), MIELE, 0.55 * sst(0.35, 0.95, u) + 0.25 * (0.5 - 0.5 * Math.sin(a * 2)) + 0.4 * cam_(u, 0, 0.08)),
			k: (u, a) => [(Math.sin(a) < -0.4 ? 0.75 : 1) * (1 - 0.5 * cam_(u, 0, 0.06)), 0.16 + 0.3 * sst(0.55, 1, u), 0, 0.85]
		});
		for (let k = 0; k < 6; k++) b.fila(0.16, 0.86, 0.3 + (k * TAU) / 6, 12, 0.0125, 0.017, velo(NERO, BRUNO, 0.9));
		b.peli(130, 3 + q, 0.05, 0.2, { dir: ax });
		this.dito(b, mad(mad(m0, ax, 0.6), sd, -0.118), ax, sd, nn, -1);
		return [b.geometry(), null, { p: mad(mad(m0, ax, 0.6), sd, 0.118), ax, ey: sd, ez: nn, n: nn }];
	}
	dito(b, o, ax, sd, nn, sg) {
		const L = sg > 0 ? 0.88 : 0.82,
			P = [
				[0, 0],
				[0.2, 0.075],
				[0.46, 0.105],
				[0.74, 0.062],
				[0.92, -0.012],
				[1, -0.085]
			].map(([x, y]) => mad(mad(o, ax, x * L), sd, y * sg));
		b.loft(P, [0.112, 0.094, 0.074, 0.054, 0.032, 0.004], undefined, {
			up: nn,
			n: 18,
			m: 16,
			gl: 0.95,
			shape: (u, a) => 1 + 0.07 * Math.pow(Math.max(0, Math.cos(4 * a)), 8) * (1 - u),
			col: u => velo(velo(MIELE, BRUNO, 0.35 + 0.4 * sst(0.1, 0.5, u)), PUNTA, sst(0.55, 0.9, u)),
			k: u => [1 - 0.35 * cam_(u, 0, 0.08), 0.42 * (1 - sst(0.55, 0.9, u)) + 0.06, 0, 0.6]
		});
		const L0 = b.L,
			Q = catmull(P, 34),
			R = i => interp([0.112, 0.094, 0.074, 0.054, 0.032, 0.004], i / 33);
		for (let i = 4; i < 31; i++) {
			const g = i % 5 === 0 ? 1.7 : 1;
			b.dente(mad(Q[i], sd, -sg * R(i) * 0.86), mul(sd, -sg), 0.0115 * g, 0.018 * g, PUNTA, [0.9, 0.1, 0, 0.2]);
		}
		b.L = L0;
		b.peli(34, 7 + sg, 0.04, 0.13, { dir: ax, u1: 0.7 });
	}
	finger(v, q) {
		return forma(`dito${q}`, () => this.finger_(v, q));
	}
	finger_(v) {
		const b = new Vivo();
		this.giunto(b, [0, 0, 0], 0.095);
		this.dito(b, [0, 0, 0], v.ax, v.ey, v.ez, 1);
		return b.geometry();
	}
	tailN(L, r, k) {
		return forma(`coda${k}`, () => this.tailN_(L, r, k));
	}
	tailN_(L, r, k) {
		const b = new Vivo(),
			C = [SU - 0.52, SU + 0.52, SU - 1.22, SU + 1.22, -SU - 0.95, -SU + 0.95, -SU - 0.32, -SU + 0.32];
		r *= [1.02, 1.1, 1.17, 1.2, 1.12][k];
		b.loft(
			[0, 0.12, 0.3, 0.55, 0.8, 0.94, 1.02].map(z => [0, 0, L * z]),
			[r * 0.7, r * 0.93, r, r * 1.03, r * 1.05, r * 1.06, r * 0.86],
			undefined,
			{
				n: 20,
				m: 44,
				gl: 0.86,
				shape: (u, a) => {
					let v = sez(a, 2.7) * (1 - 0.105 * cam_(giro(a, SU), 0, 0.3) * sst(0.05, 0.25, u) * sst(1, 0.85, u));
					for (const c of C) v += 0.062 * cam_(giro(a, c), 0, 0.075) * sst(0.04, 0.16, u) * sst(1, 0.93, u);
					return v;
				},
				col: (u, a) => velo(velo(NERO, BRUNO, 0.12 + 0.13 * k), MIELE, 0.75 * cam_(u, 1, 0.05) + 0.6 * cam_(u, 0, 0.05) + 0.16 * C.reduce((s, c) => s + cam_(giro(a, c), 0, 0.09), 0)),
				k: (u, a) => [(1 - 0.35 * cam_(giro(a, SU), 0, 0.3)) * (1 - 0.65 * cam_(u, 0, 0.08) - 0.3 * cam_(u, 1, 0.04)), 0.07 + 0.35 * cam_(u, 1, 0.05), 0, 0.9]
			}
		);
		for (const [i, c] of C.entries()) b.fila(0.1, 0.92, c, i < 4 ? 11 : 9, i < 2 ? 0.0165 : 0.012, i < 2 ? 0.034 : 0.021, velo(NERO, BRUNO, 0.6));
		b.peli(44, 9 + k, 0.05, 0.17);
		this.giunto(b, [0, 0, L], r * 0.78);
		return b.geometry();
	}
	sting() {
		return forma(`aculeo`, () => this.sting_());
	}
	sting_() {
		const b = new Vivo();
		b.loft(
			[
				[0, 0, 0],
				[0, 0, 0.1],
				[0, -0.01, 0.24],
				[0, -0.02, 0.36],
				[0, -0.045, 0.47]
			],
			[0.08, 0.175, 0.205, 0.17, 0.085],
			undefined,
			{
				n: 20,
				m: 28,
				gl: 0.9,
				shape: (u, a) => 1 + 0.03 * Math.cos(6 * a) * sst(0.1, 0.4, u),
				col: u => velo(velo(MIELE, BRUNO, 0.45), BRUNO, sst(0.7, 1, u)),
				k: u => [1 - 0.5 * cam_(u, 0, 0.08), 0.55, 0, 0.6]
			}
		);
		for (let i = 0; i < 8; i++) b.fila(0.2, 0.8, (i * TAU) / 8, 7, 0.011, 0.014, BRUNO);
		b.peli(60, 77, 0.04, 0.16);
		b.loft(
			[
				[0, -0.04, 0.45],
				[0, -0.09, 0.62],
				[0, -0.22, 0.75],
				[0, -0.42, 0.81],
				[0, -0.6, 0.77]
			],
			[0.086, 0.06, 0.042, 0.024, 0.002],
			undefined,
			{ up: [1, 0, 0], n: 18, m: 14, gl: 1, col: u => velo(BRUNO, PUNTA, sst(0.05, 0.45, u)), k: u => [1, 0.3 * (1 - u), 0, 0.2] }
		);
		return b.geometry();
	}
	legN(L, a, b_, low) {
		return forma(`zampa${low}${L.toFixed(3)}`, () => this.legN_(L, a, b_, low));
	}
	legN_(L, a, b_, low) {
		const b = new Vivo(),
			G = low ? [0.44, 0.76] : [0.57],
			T = low ? 1 - 0.55 * 0.5 : 1;
		b.loft(
			low
				? [
						[0, 0, 0],
						[0, 0.012, L * 0.22],
						[0, 0.012, L * 0.44],
						[0, 0, L * 0.74],
						[0, 0, L * 0.99]
					]
				: [
						[0, 0, 0],
						[0, 0.016, L * 0.25],
						[0, 0.022, L * 0.55],
						[0, 0.014, L * 0.8],
						[0, 0, L]
					],
			low ? [0.046, 0.05, 0.036, 0.026, 0.012] : [a[0] * 0.8, a[0] * 1.06, a[0] * 0.98, b_[0] * 1.18, b_[0] * 0.98],
			low ? [0.056, 0.064, 0.044, 0.03, 0.012] : [a[1] * 0.78, a[1] * 1.12, a[1] * 1.0, b_[1] * 1.2, b_[1] * 0.98],
			{
				up: [0, 1, 0],
				n: 24,
				m: 16,
				gl: 0.72,
				shape: (u, g) => {
					let r = 1 + 0.13 * T * (cam_(giro(g, SU), 0, 0.17) + cam_(giro(g, -SU), 0, 0.17)) + 0.05 * T * (cam_(giro(g, 0.35), 0, 0.12) + cam_(giro(g, Math.PI - 0.35), 0, 0.12));
					for (const j of G) r += -0.3 * cam_(u, j, 0.016) + 0.13 * cam_(u, j - 0.045, 0.03) + 0.1 * cam_(u, j + 0.045, 0.03);
					return r;
				},
				col: (u, g) => {
					let k = 0.42 * Math.max(0, Math.sin(g)) + 0.3 * Math.max(0, Math.sin(u * 23 + g * 2) * Math.sin(u * 9 + 1.3));
					for (const j of G) k += 0.6 * cam_(u, j, 0.045);
					return velo(velo(CHIARO, MIELE, low ? 0.55 : 0.8), BRUNO, k + (low ? 0.75 * sst(0.8, 1, u) : 0.45 * cam_(u, 1, 0.05)));
				},
				k: (u, g) => {
					let m = 0;
					for (const j of G) m += cam_(u, j, 0.013);
					return [1 - 0.45 * m - (low ? 0 : 0.4 * cam_(u, 0, 0.06)), 0.4 + 0.15 * low, clamp(m, 0, 1), 0.6];
				}
			}
		);
		const L0 = b.L;
		if (low) {
			for (const q of [-1, 1]) {
				b.loft(
					[
						[q * 0.004, 0, L * 0.97],
						[q * 0.022, 0.012, L + 0.012],
						[q * 0.034, -0.004, L + 0.036]
					],
					[0.009, 0.0065, 0.001],
					undefined,
					{ n: 6, m: 6, col: PUNTA, gl: 1, k: [1, 0.1, 0, 0] }
				);
				b.L = L0;
				for (const u of [0.45, 0.77]) {
					const [p, d] = b.at(u, -SU + q * 0.7);
					b.dente(p, nrm(add(d, [0, 0, 1.1])), 0.008, 0.05, BRUNO, [1, 0.4, 0, 0]);
				}
			}
			b.fila(0.05, 0.42, -SU, 8, 0.006, 0.016, BRUNO);
		} else for (const g of [SU, -SU]) b.fila(0.08, 0.95, g, 15, 0.0075, 0.012, BRUNO);
		b.peli(low ? 58 : 36, (L * 100) | 0, 0.04, low ? 0.12 : 0.15, { w: 0.0019 });
		if (low) b.ball([0, 0, 0], [0.05, 0.058, 0.05], { m: 16, col: velo(MIELE, BRUNO, 0.55), gl: 0.72, k: [0.85, 0.35, 0, 0.6] });
		else this.giunto(b, [0, 0, 0], a[0] * 1.1);
		return b.geometry();
	}
}
Scorpione.prototype.codaVera = 3; // solo l'ultimo pezzo di coda e macchina
