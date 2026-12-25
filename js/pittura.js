'use strict';
// La mano dell'uomo: ocra, carbone, gesso. Pennellate vere, tremate, date con le dita su una parete.
// La stessa mano dipinge la roccia dell'accampamento, i teli, il racconto dell'inizio e le schede.
// Ogni colore va in un canale: rosso = ocra, verde = carbone, blu = gesso.

const pitt = {
	OCRA: '#f00',
	CARB: '#0f0',
	GESSO: '#00f'
};
class Pittura {
	constructor(w, h, sd = 1) {
		const c = (this.c = document.createElement('canvas'));
		c.width = w;
		c.height = h;
		this.g = c.getContext('2d');
		this.g.globalCompositeOperation = 'lighter';
		this.r = rng(sd);
		this.k = w / 2048; // tutte le misure sono pensate per una parete larga 2048
	}
	// una ditata: macchia irregolare e porosa
	tocco(x, y, s, col, a = 0.5) {
		const g = this.g,
			r = this.r;
		g.fillStyle = col;
		g.globalAlpha = a * (0.65 + 0.5 * r());
		g.beginPath();
		const n = 7,
			o = r() * 6;
		for (let i = 0; i <= n; i++) {
			const t = o + (i / n) * TAU,
				q = s * (0.72 + 0.45 * r());
			g[i ? 'lineTo' : 'moveTo'](x + Math.cos(t) * q, y + Math.sin(t) * q);
		}
		g.fill();
	}
	// pennellata lungo un percorso: spessore che cresce e si consuma
	segno(P, w, col, o = {}) {
		const Q = P.length > 2 && !o.dritto ? this.curva(P, o.chiuso) : this.spezza(P),
			k = this.k;
		let l = 0;
		const L = Q.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - Q[i - 1][0], p[1] - Q[i - 1][1]) : 0), 0) || 1;
		for (let i = 1; i < Q.length; i++) {
			const a = Q[i - 1],
				b = Q[i],
				d = Math.hypot(b[0] - a[0], b[1] - a[1]),
				n = Math.max(1, Math.ceil(d / (w * 0.32)));
			for (let j = 0; j < n; j++) {
				const u = (l + (d * j) / n) / L,
					t = (o.punta ?? 0.5) > 0 ? lerp(1, Math.min(1, 0.25 + 3.2 * Math.min(u, 1 - u) * 2), o.punta ?? 0.5) : 1,
					e = w * k * 0.5 * t * (0.82 + 0.35 * pn(u * 9 + w, a[0] * 0.01));
				if (this.r() < (o.secco ?? 0.06) * (0.4 + u)) continue;
				this.tocco((lerp(a[0], b[0], j / n) + (this.r() - 0.5) * w * 0.12) * k, (lerp(a[1], b[1], j / n) + (this.r() - 0.5) * w * 0.12) * k, e, col, o.a ?? 0.55);
			}
			l += d;
		}
	}
	curva(P, chiuso) {
		const n = P.length,
			o = [],
			at = i => (chiuso ? P[(i + n * 4) % n] : P[clamp(i, 0, n - 1)]);
		for (let i = 0; i < (chiuso ? n : n - 1); i++) {
			const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
			for (let j = 0; j < 10; j++) {
				const t = j / 10,
					f = (p, q, r, s) => 0.5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - s) * t * t + (3 * q - p - 3 * r + s) * t * t * t);
				o.push([f(a[0], b[0], c[0], d[0]), f(a[1], b[1], c[1], d[1])]);
			}
		}
		o.push(chiuso ? o[0] : P[n - 1]);
		return o;
	}
	spezza(P) {
		return P;
	}
	// campitura: contorno pieno ma poroso
	macchia(P, col, a = 0.5, o = {}) {
		const Q = o.dritto ? P : this.curva(P, true),
			g = this.g,
			k = this.k;
		g.save();
		g.beginPath();
		Q.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0] * k, p[1] * k));
		g.closePath();
		g.clip();
		const X = Q.map(p => p[0]),
			Y = Q.map(p => p[1]),
			x0 = Math.min(...X),
			x1 = Math.max(...X),
			y0 = Math.min(...Y),
			y1 = Math.max(...Y),
			s = o.s || 13,
			n = Math.min(5200, ((x1 - x0) * (y1 - y0)) / (s * s * 0.42));
		for (let i = 0; i < n; i++) this.tocco(lerp(x0, x1, this.r()) * k, lerp(y0, y1, this.r()) * k, s * k * (0.6 + 0.9 * this.r()), col, a * 0.42);
		g.restore();
		if (o.orlo !== false) this.segno([...Q.filter((_, i) => i % 5 === 0), Q[0]], o.orlo || 7, col, { a: 0.6, punta: 0 });
	}
	// impronta di mano. dita: lunghezza di ogni dito da 0 (manca) a 1. negativo: soffiata attorno
	mano(x, y, s, giro, col, o = {}) {
		const g = this.g,
			k = this.k,
			dita = o.dita || [1, 1, 1, 1, 1],
			F = [
				[-0.44, 0.12, -0.95, 0.42, 0.115],
				[-0.27, -0.42, -0.24, 0.62, 0.1],
				[-0.03, -0.5, -0.03, 0.72, 0.105],
				[0.2, -0.45, 0.17, 0.64, 0.1],
				[0.4, -0.28, 0.4, 0.47, 0.088]
			];
		const forma = (dl, pieno) => {
			g.save();
			g.translate(x * k, y * k);
			g.rotate(giro);
			g.scale(s * k * (o.sinistra ? -1 : 1), s * k);
			const seme = () => {
				g.beginPath();
				g.ellipse(0, 0.12, 0.43 + dl, 0.47 + dl, 0, 0, 7);
				F.forEach(([bx, by, a, l, w], i) => {
					if (dita[i] < 0.05) {
						g.moveTo(bx, by);
						g.ellipse(bx * 0.92, by * 0.8, w + dl, w * 0.9 + dl, 0, 0, 7);
						return;
					}
					const L = l * dita[i],
						cx = bx + Math.sin(a) * L * 0.5,
						cy = by - Math.cos(a) * L * 0.5;
					g.moveTo(cx, cy);
					g.ellipse(cx, cy, w + dl, L * 0.62 + dl, a, 0, 7);
				});
			};
			seme();
			pieno();
			g.restore();
		};
		if (o.negativo) {
			// il colore soffiato con la bocca attorno alla mano appoggiata
			const t = document.createElement('canvas'),
				S = Math.ceil(s * k * 3.4);
			t.width = t.height = S;
			const h = t.getContext('2d');
			for (let i = 0; i < 2100; i++) {
				// gocce finissime, fitte vicino alla mano e rade lontano
				const a = this.r() * TAU,
					q = s * k * (0.35 + 1.25 * Math.pow(this.r(), 0.85) + 0.16 * Math.sin(a * 3 + x)),
					e = clamp(1.25 - q / (s * k * 1.42), 0, 1);
				if (this.r() > e * 1.25) continue;
				h.globalAlpha = 0.16 + 0.42 * e;
				h.fillStyle = col;
				h.beginPath();
				h.arc(S / 2 + Math.cos(a) * q, S / 2 + Math.sin(a) * q, s * k * (0.018 + 0.05 * this.r() * this.r()), 0, 7);
				h.fill();
			}
			h.globalAlpha = 1;
			h.globalCompositeOperation = 'destination-out';
			h.translate(S / 2, S / 2);
			h.rotate(giro);
			h.scale(s * k * (o.sinistra ? -1 : 1), s * k);
			h.beginPath();
			h.ellipse(0, 0.12, 0.43, 0.47, 0, 0, 7);
			h.fill();
			F.forEach(([bx, by, a, l, w], i) => {
				const L = l * Math.max(0.12, dita[i]);
				h.beginPath();
				h.ellipse(bx + Math.sin(a) * L * 0.5, by - Math.cos(a) * L * 0.5, w, L * 0.62, a, 0, 7);
				h.fill();
			});
			g.globalAlpha = 0.95;
			g.drawImage(t, x * k - S / 2, y * k - S / 2);
			return;
		}
		forma(0, () => {
			g.clip();
			g.setTransform(1, 0, 0, 1, 0, 0);
			for (let i = 0; i < 520; i++) {
				const a = this.r() * TAU,
					q = Math.sqrt(this.r()) * s * 1.35 * k;
				this.tocco(x * k + Math.cos(a) * q, y * k + Math.sin(a) * q, s * k * (0.05 + 0.1 * this.r()), col, 0.5);
			}
		});
	}
	// omino: corpo come un fuso, arti di un tratto solo
	omino(x, y, h, col, o = {}) {
		const p = o.posa || 'cammina',
			v = o.verso || 1,
			q = (a, b) => [x + a * h * v, y - b * h];
		const w = h * 0.075;
		if (p === 'carponi') {
			this.segno([q(-0.34, 0.36), q(-0.05, 0.42), q(0.26, 0.38)], w * 2.1, col, { punta: 0.3 });
			this.tocco(...q(0.44, 0.44).map(t => t * this.k), h * 0.095 * this.k, col, 0.95);
			this.tocco(...q(0.44, 0.44).map(t => t * this.k), h * 0.085 * this.k, col, 0.95);
			for (const [a, b, c] of [
				[-0.33, -0.44, -0.4],
				[-0.24, -0.2, -0.3],
				[0.22, 0.3, 0.26],
				[0.28, 0.44, 0.42]
			])
				this.segno([q(a, 0.36), q(b, 0.18), q(c, 0)], w, col, { punta: 0.4 });
			return;
		}
		const c = p === 'corre' ? 0.1 : 0.02;
		this.segno([q(0, 0.42), q(c * 0.5, 0.6), q(c, 0.8)], w * 2, col, { punta: 0.5 });
		for (let i = 0; i < 3; i++) this.tocco((x + (c * 1.2 + 0.01) * h * v) * this.k, (y - 0.91 * h) * this.k, h * 0.075 * this.k, col, 0.95);
		const G = {
			cammina: [
				[0.1, 0.22, 0.17, 0],
				[-0.08, 0.2, -0.17, 0]
			],
			corre: [
				[0.18, 0.28, 0.1, 0.05],
				[-0.12, 0.2, -0.32, 0.08]
			],
			fermo: [
				[0.05, 0.2, 0.06, 0],
				[-0.05, 0.2, -0.06, 0]
			],
			tavola: [
				[0.12, 0.24, 0.2, 0.06],
				[-0.1, 0.22, -0.2, 0.06]
			]
		}[p];
		for (const [a, b, d, e] of G) this.segno([q(0, 0.42), q(a, b), q(d, e)], w * 1.15, col, { punta: 0.4 });
		const B = {
			cammina: [
				[0.12, 0.6, 0.2, 0.5],
				[-0.1, 0.6, -0.16, 0.46]
			],
			corre: [
				[0.24, 0.72, 0.32, 0.86],
				[-0.12, 0.66, -0.24, 0.56]
			],
			fermo: [
				[0.14, 0.86, 0.17, 1.04],
				[-0.14, 0.86, -0.17, 1.04]
			],
			tavola: [
				[0.18, 0.72, 0.32, 0.7],
				[-0.14, 0.7, -0.3, 0.74]
			]
		}[p];
		for (const [a, b, d, e] of B) this.segno([q(c, 0.77), q(a, b), q(d, e)], w * 0.95, col, { punta: 0.5 });
		if (o.lancia) this.segno([q(0.2, 0.1), q(0.3, 1.25)], w * 0.6, col, { punta: 0.2 });
	}
	// il labirinto: linee spezzate a 45 gradi che partono da un punto
	labirinto(x, y, R, col, n = 26, w = 6) {
		const G = Math.max(6, Math.round(R / (w * 2.6))),
			S = R / G,
			U = new Set([`0,0`]),
			D = [
				[1, 0],
				[1, 1],
				[0, 1],
				[-1, 1],
				[-1, 0],
				[-1, -1],
				[0, -1],
				[1, -1]
			];
		let T = [[0, 0]];
		for (let i = 0; i < n; i++) {
			let [a, b] = T[(this.r() * T.length) | 0],
				d = (this.r() * 8) | 0;
			const P = [[a, b]];
			for (let j = 0; j < 12; j++) {
				if (this.r() < 0.32) d = (d + (this.r() < 0.5 ? 1 : 7)) % 8;
				const c = a + D[d][0],
					e = b + D[d][1];
				if (U.has(`${c},${e}`) || Math.hypot(c, e) > G) break;
				U.add(`${c},${e}`);
				a = c;
				b = e;
				P.push([a, b]);
				T.push([a, b]);
			}
			if (P.length < 3) continue;
			this.segno(
				P.map(p => [x + p[0] * S, y + p[1] * S]),
				w,
				col,
				{ dritto: true, punta: 0, secco: 0.03 }
			);
			this.tocco((x + a * S) * this.k, (y + b * S) * this.k, w * 1.1 * this.k, col, 0.9);
		}
	}
}

// ---------------------------------------------------------------- le bestie: il corpo e un gesto solo, l'innesto e fatto di righe dritte
const BESTIE_P = {
	morsa(p, x, y, s, v = 1) {
		// scorpione che ha dato una chela
		const q = (a, b) => [x + a * s * v, y - b * s];
		p.macchia([q(-0.5, 0.12), q(-0.2, 0.26), q(0.2, 0.28), q(0.48, 0.16), q(0.44, 0), q(0.1, -0.08), q(-0.3, -0.06)], pitt.OCRA, 0.62);
		p.segno([q(-0.46, 0.12), q(-0.82, 0.26), q(-0.95, 0.62), q(-0.72, 0.92), q(-0.42, 0.9)], s * 0.12, pitt.OCRA, { punta: 0.2 });
		p.segno([q(-0.42, 0.9), q(-0.26, 0.78)], s * 0.06, pitt.CARB, { punta: 0.8 });
		for (let i = 0; i < 4; i++) p.segno([q(-0.26 + i * 0.18, 0), q(-0.34 + i * 0.2, 0.16 - 0.05 * i), q(-0.5 + i * 0.28, -0.34)], s * 0.045, pitt.OCRA);
		p.segno([q(0.42, 0.16), q(0.66, 0.34), q(0.86, 0.3)], s * 0.075, pitt.OCRA);
		p.segno([q(0.86, 0.3), q(1.06, 0.42)], s * 0.06, pitt.OCRA);
		p.segno([q(0.86, 0.28), q(1.08, 0.22)], s * 0.05, pitt.OCRA);
		// la pressa: carbone, righe dritte
		const R = [
			[0.42, 0.06, 0.74, -0.08],
			[0.74, -0.08, 0.74, 0.1],
			[0.74, 0.1, 1.12, 0.1],
			[0.74, -0.08, 1.12, -0.22],
			[1.12, 0.1, 1.12, 0.02],
			[1.12, -0.22, 1.12, -0.1],
			[0.84, 0.1, 0.84, -0.12],
			[0.96, 0.1, 0.96, -0.16]
		];
		for (const [a, b, c, d] of R) p.segno([q(a, b), q(c, d)], s * 0.045, pitt.CARB, { punta: 0, dritto: true });
	},
	dardo(p, x, y, s, v = 1) {
		BESTIE_P.morsa(p, x, y, s * 0.92, v);
		const q = (a, b) => [x + a * s * v, y - b * s];
		for (const [a, b, c, d] of [
			[-0.4, 0.86, 0.3, 0.98],
			[-0.4, 0.76, 0.3, 0.88],
			[0.3, 0.98, 0.3, 0.88],
			[-0.1, 0.92, -0.1, 0.8]
		])
			p.segno([q(a, b), q(c, d)], s * 0.04, pitt.CARB, { punta: 0, dritto: true });
		for (let i = 0; i < 3; i++) p.segno([q(0.38 + i * 0.16, 0.94 + i * 0.02), q(0.46 + i * 0.16, 0.95 + i * 0.02)], s * 0.05, pitt.GESSO, { punta: 0 });
	},
	onda(p, x, y, s, v = 1) {
		// serpente: il corpo e un'onda, il sonaglio e di anelli
		const q = (a, b) => [x + a * s * v, y - b * s];
		p.segno([q(0.95, 0.42), q(0.72, 0.5), q(0.5, 0.24), q(0.2, 0.0), q(-0.08, 0.2), q(-0.34, 0.32), q(-0.6, 0.06)], s * 0.17, pitt.OCRA, { punta: 0.35, secco: 0.03 });
		for (let i = 0; i < 9; i++) p.tocco(...q(0.62 - i * 0.135, 0.3 + 0.17 * Math.sin(i * 1.25 + 1.2)).map(t => t * p.k), s * 0.035 * p.k, pitt.CARB, 0.8);
		p.segno([q(0.95, 0.42), q(1.12, 0.36)], s * 0.03, pitt.OCRA);
		for (let i = 0; i < 5; i++) p.segno([q(-0.62 - i * 0.1, 0.18 - 0.02 * i), q(-0.62 - i * 0.1, -0.08 + 0.02 * i)], s * 0.05, pitt.CARB, { punta: 0, dritto: true });
		for (let i = 0; i < 3; i++) p.segno([q(-1.2 - i * 0.1, 0.16 + i * 0.08), q(-1.26 - i * 0.12, 0.04), q(-1.2 - i * 0.1, -0.08 - i * 0.08)], s * 0.025, pitt.GESSO);
	},
	molla(p, x, y, s, v = 1) {
		const q = (a, b) => [x + a * s * v, y - b * s];
		p.segno([q(0.85, 0.7), q(0.62, 0.74), q(0.5, 0.5), q(0.42, 0.2)], s * 0.16, pitt.OCRA, { punta: 0.3 });
		p.segno([q(0.85, 0.7), q(1.04, 0.62)], s * 0.03, pitt.OCRA);
		const Z = [];
		for (let i = 0; i < 9; i++) Z.push(q(0.42 - i * 0.12, i % 2 ? 0.02 : 0.3));
		p.segno(Z, s * 0.05, pitt.CARB, { dritto: true, punta: 0 });
		p.segno([q(-0.54, 0.24), q(-0.76, 0.02), q(-1.06, 0.14), q(-1.24, 0.02)], s * 0.12, pitt.OCRA, { punta: 0.7 });
	},
	ali(p, x, y, s, v = 1) {
		// aquila: corpo d'ocra, ali di lamiera
		const q = (a, b) => [x + a * s * v, y - b * s];
		p.macchia([q(0.34, 0.12), q(0.12, 0.2), q(-0.24, 0.08), q(-0.46, -0.1), q(-0.2, -0.12), q(0.14, -0.06)], pitt.OCRA, 0.7);
		p.segno([q(0.32, 0.12), q(0.48, 0.12), q(0.54, 0.02)], s * 0.05, pitt.CARB);
		for (const m of [1, -0.75]) {
			p.segno([q(0.1, 0.12), q(0.02, 0.1 + 0.45 * m), q(-0.3, 0.1 + 0.8 * m)], s * 0.05, pitt.CARB, { dritto: true, punta: 0 });
			for (let i = 0; i < 6; i++) {
				const u = i / 5;
				p.segno([q(0.06 - 0.36 * u, 0.1 + (0.3 + 0.5 * u) * m), q(-0.34 - 0.42 * u, 0.1 + (0.1 + 0.42 * u) * m)], s * 0.04, pitt.CARB, { dritto: true, punta: 0.2 });
			}
		}
		for (let i = 0; i < 3; i++) p.segno([q(-0.44, -0.08), q(-0.72, -0.02 - i * 0.1)], s * 0.05, pitt.OCRA);
	},
	occhio(p, x, y, s, v = 1) {
		BESTIE_P.ali(p, x, y, s * 0.8, v);
		const q = (a, b) => [x + a * s * v, y - b * s],
			R = [0.2, 0.11];
		for (const t of R) {
			const C = [];
			for (let i = 0; i < 9; i++) C.push(q(0.62 + Math.cos((i / 8) * TAU) * t, 0.34 + Math.sin((i / 8) * TAU) * t));
			p.segno(C, s * 0.035, pitt.GESSO, { dritto: true, punta: 0 });
		}
		p.segno([q(0.84, 0.34), q(1.3, 0.4)], s * 0.025, pitt.GESSO, { punta: 0.6 });
	},
	mantide(p, x, y, s, v = 1) {
		// la prima: un braccio di carne, un braccio di ferro
		const q = (a, b) => [x + a * s * v, y - b * s];
		p.segno([q(-0.9, 0.5), q(-0.5, 0.72), q(-0.05, 0.9)], s * 0.17, pitt.OCRA, { punta: 0.6 });
		p.segno([q(-0.05, 0.9), q(0.18, 1.2), q(0.24, 1.5)], s * 0.09, pitt.OCRA, { punta: 0.1 });
		p.macchia([q(0.14, 1.56), q(0.42, 1.66), q(0.36, 1.44), q(0.24, 1.38)], pitt.OCRA, 0.75);
		for (const [a, b, c, d] of [
			[-0.4, 0.74, -0.62, 0],
			[-0.3, 0.76, -0.2, 0],
			[-0.1, 0.86, -0.02, 0],
			[-0.55, 0.7, -0.95, 0]
		])
			p.segno([q(a, b), q((a + c) / 2 - 0.12, (b + d) / 2 + 0.32), q(c, d)], s * 0.035, pitt.OCRA);
		p.segno([q(0.2, 1.28), q(0.55, 1.02), q(0.62, 1.42), q(0.78, 1.12)], s * 0.06, pitt.OCRA, { punta: 0.7 });
		for (const [a, b, c, d] of [
			[0.16, 1.2, 0.66, 0.78],
			[0.22, 1.1, 0.6, 0.7],
			[0.66, 0.78, 1.12, 1.24],
			[0.6, 0.7, 1.2, 1.18],
			[1.12, 1.24, 1.46, 0.72],
			[1.2, 1.18, 1.46, 0.72],
			[0.8, 0.92, 0.74, 0.84],
			[0.94, 1.06, 0.9, 0.96]
		])
			p.segno([q(a, b), q(c, d)], s * 0.045, pitt.CARB, { dritto: true, punta: 0 });
	},
	manta(p, x, y, s, v = 1) {
		const q = (a, b) => [x + a * s * v, y - b * s];
		p.macchia([q(0.6, 0), q(0.3, 0.2), q(-0.1, 0.72), q(-0.42, 0.98), q(-0.3, 0.4), q(-0.42, 0), q(-0.3, -0.4), q(-0.42, -0.98), q(-0.1, -0.72), q(0.3, -0.2)], pitt.CARB, 0.4);
		p.segno([q(-0.4, 0), q(-0.9, 0.06), q(-1.4, -0.06)], s * 0.05, pitt.CARB);
		for (let i = 0; i < 5; i++) for (const m of [-1, 1]) p.tocco(...q(0.28 - i * 0.13, m * (0.08 + i * 0.13)).map(t => t * p.k), s * 0.035 * p.k, pitt.GESSO, 0.95);
	}
};

// ---------------------------------------------------------------- la parete: tutta la storia, da sinistra a destra, come la racconta chi non l'ha capita
const SCENE_P = [
	// centro di ogni scena sulla parete, in frazioni (x, y) e quanto ci si avvicina: le usa il racconto dell'inizio
	{ x: 0.12, y: 0.36, d: 1 },
	{ x: 0.305, y: 0.42, d: 0.9 },
	{ x: 0.5, y: 0.4, d: 1 },
	{ x: 0.7, y: 0.38, d: 1 },
	{ x: 0.845, y: 0.46, d: 0.8 },
	{ x: 0.945, y: 0.42, d: 0.85 }
];
const POSTI_P = {
	// dove compaiono le bestie che il ragazzo ha capito
	morsa: [262, 842, 104],
	dardo: [580, 846, 104],
	onda: [900, 842, 104],
	molla: [1206, 842, 102],
	ali: [1500, 838, 108],
	occhio: [1812, 838, 108]
};
function dipingiParete(p, capiti = []) {
	const { OCRA, CARB, GESSO } = pitt;
	// 1. una luna rotta, un sole, il mare di sabbia
	{
		const C = [];
		for (let i = 0; i < 19; i++) {
			const a = 0.62 + (i / 18) * 4.86;
			C.push([246 + Math.cos(a) * 122, 250 + Math.sin(a) * 122]);
		}
		p.macchia([...C, [318, 196], [296, 214], [322, 236], [288, 252], [306, 280], [292, 300]], GESSO, 0.42, { orlo: 6, dritto: true });
		p.segno([[296, 214], [236, 236], [212, 290], [168, 300]], 5, CARB, { dritto: true, punta: 0.6 });
		p.segno([[236, 236], [206, 190]], 4, CARB, { dritto: true, punta: 0.6 });
		for (const [x, y, s] of [
			[392, 226, 20],
			[420, 268, 13],
			[404, 316, 24],
			[436, 330, 10],
			[372, 372, 14],
			[440, 214, 8]
		])
			p.macchia([[x - s, y - s * 0.5], [x + s * 0.4, y - s], [x + s, y + s * 0.3], [x - s * 0.2, y + s]], GESSO, 0.6, { orlo: 4, dritto: true });
		for (let i = 0; i < 9; i++) p.segno([[92 + Math.cos(i * 0.7) * 38, 130 + Math.sin(i * 0.7) * 38], [92 + Math.cos(i * 0.7) * (62 + 14 * (i % 2)), 130 + Math.sin(i * 0.7) * (62 + 14 * (i % 2))]], 9, OCRA);
		p.macchia([[64, 130], [92, 100], [122, 130], [92, 160]], OCRA, 0.75, { orlo: 6 });
		for (let j = 0; j < 4; j++) {
			const P = [];
			for (let i = 0; i < 9; i++) P.push([50 + i * 50, 500 + j * 30 - 22 * Math.abs(Math.sin(i * 0.78 + j * 0.9))]);
			p.segno(P, 11 - j, OCRA, { punta: 0.6, secco: 0.12 });
		}
	}
	// 2. il labirinto esce dalla terra e tocca le bestie
	p.labirinto(616, 452, 150, CARB, 120, 7);
	p.labirinto(716, 326, 74, CARB, 46, 5.5);
	p.labirinto(516, 326, 58, CARB, 34, 5);
	for (const [x, y, v] of [
		[505, 215, 1],
		[628, 178, 1],
		[742, 210, 1]
	]) {
		// piccole bestie ancora intere
		p.segno([[x - 34 * v, y], [x, y - 8], [x + 32 * v, y - 4]], 24, OCRA, { punta: 0.4 });
		p.segno([[x + 32 * v, y - 6], [x + 50 * v, y - 30], [x + 62 * v, y - 26]], 11, OCRA);
		p.segno([[x + 50 * v, y - 32], [x + 40 * v, y - 62]], 5, OCRA);
		p.segno([[x + 54 * v, y - 34], [x + 62 * v, y - 64]], 5, OCRA);
		for (const a of [-28, -16, 18, 28]) p.segno([[x + a * v, y + 6], [x + a * v * 1.15, y + 44]], 6, OCRA);
	}
	// 3. la prima ha dato un braccio; gli altri hanno imparato da lei
	BESTIE_P.mantide(p, 1000, 560, 190, 1);
	BESTIE_P.ali(p, 850, 170, 84, 1);
	p.segno([[1230, 600], [1262, 578], [1300, 596], [1322, 580]], 15, OCRA, { punta: 0.7 }); // il braccio lasciato a terra
	for (let i = 0; i < 7; i++) p.tocco((1236 + i * 17) * p.k, (622 + 6 * Math.sin(i * 2)) * p.k, 4 * p.k, OCRA, 0.8);
	// 4. le piante prendono le torri, gli uomini scappano
	for (const [x, w, h] of [
		[1350, 46, 330],
		[1436, 58, 440],
		[1530, 40, 280]
	]) {
		for (const s of [0, w]) p.segno([[x + s, 640], [x + s, 640 - h]], 8, CARB, { dritto: true, punta: 0 });
		p.segno([[x, 640 - h], [x + w, 640 - h]], 8, CARB, { dritto: true, punta: 0 });
		for (let y = 640 - h + 42; y < 632; y += 44) p.segno([[x + 5, y], [x + w - 5, y]], 4, CARB, { dritto: true, punta: 0 });
		const P = [];
		for (let i = 0; i < 16; i++) P.push([x + w * (0.5 + 0.86 * Math.sin(i * 1.05)), 650 - (h * 1.04 * i) / 15]);
		p.segno(P, 12, OCRA, { punta: 0.5 });
		P.forEach((q, i) => {
			if (i % 2 === 0) p.segno([q, [q[0] + 26 * Math.cos(i * 2.2), q[1] - 20]], 11, OCRA, { punta: 1 });
		});
		p.tocco((x + w * 0.5) * p.k, (640 - h - 26) * p.k, 15 * p.k, GESSO, 0.9);
		for (let i = 0; i < 6; i++) p.segno([[x + w * 0.5 + Math.cos(i * 1.05) * 18, 640 - h - 26 + Math.sin(i * 1.05) * 18], [x + w * 0.5 + Math.cos(i * 1.05) * 36, 640 - h - 26 + Math.sin(i * 1.05) * 36]], 8, GESSO);
	}
	for (const [x, y, h] of [
		[1626, 640, 84],
		[1690, 652, 74],
		[1602, 706, 66]
	])
		p.omino(x, y, h, OCRA, { posa: 'corre' });
	// 5. l'uomo torna sulle quattro zampe
	for (const [x, y, h] of [
		[1668, 440, 92],
		[1756, 520, 78],
		[1780, 408, 70]
	])
		p.omino(x, y, h, OCRA, { posa: 'carponi' });
	p.segno([[1640, 330], [1720, 300], [1800, 322]], 7, CARB, { punta: 0.8 });
	// 6. uno si rialza, con una tavola sotto il braccio, e va verso l'anello
	p.omino(1890, 640, 150, OCRA, { posa: 'cammina' });
	p.segno([[1862, 596], [1926, 560], [1950, 556]], 12, CARB, { punta: 0.6 });
	{
		const C = [];
		for (let i = 0; i < 19; i++) C.push([1950 + Math.cos((i / 18) * TAU) * 58, 330 + Math.sin((i / 18) * TAU) * 58]);
		p.segno(C, 13, GESSO, { dritto: true, punta: 0 });
		p.segno(
			C.map(([x, y]) => [1950 + (x - 1950) * 0.76, 330 + (y - 330) * 0.76]),
			5,
			CARB,
			{ dritto: true, punta: 0 }
		);
		for (let i = 0; i < 8; i++) p.tocco((1905 + i * 5) * p.k, (470 - i * 9) * p.k, 5 * p.k, GESSO, 0.9);
	}
	// le mani di tutti quelli che sono passati. A qualcuna mancano le dita: chi ha provato a diventare come le bestie
	const M = [
		[74, 660, 46, -0.2, OCRA, {}],
		[176, 700, 40, 0.15, OCRA, { sinistra: true }],
		[300, 680, 50, -0.05, CARB, { negativo: true }],
		[412, 716, 38, 0.3, OCRA, {}],
		[496, 650, 30, -0.3, OCRA, { sinistra: true }],
		[590, 724, 48, 0.1, OCRA, { negativo: true, dita: [1, 0.45, 0, 1, 1] }],
		[716, 690, 42, -0.15, OCRA, {}],
		[820, 728, 36, 0.2, CARB, { sinistra: true }],
		[936, 706, 46, 0.05, OCRA, { dita: [1, 1, 0.4, 0, 0] }],
		[1064, 724, 50, -0.2, OCRA, { negativo: true, sinistra: true }],
		[1184, 700, 34, 0.25, OCRA, {}],
		[1292, 728, 44, -0.1, CARB, { negativo: true, dita: [1, 0, 0, 0.5, 1], sinistra: true }],
		[1420, 716, 40, 0.1, OCRA, { sinistra: true }],
		[1520, 734, 30, -0.35, OCRA, {}],
		[1760, 716, 38, 0.2, OCRA, {}],
		[1980, 716, 42, -0.12, OCRA, { sinistra: true }],
		[470, 80, 34, 0.1, OCRA, {}],
		[1130, 90, 40, -0.2, OCRA, { negativo: true, sinistra: true }],
		[1270, 130, 30, 0.2, OCRA, { dita: [1, 1, 1, 0.35, 0] }],
		[1620, 110, 36, 0, OCRA, {}],
		[1760, 160, 28, 0.25, CARB, { sinistra: true }]
	];
	for (const m of M) p.mano(...m);
	for (const k of capiti) if (POSTI_P[k]) dipingiBestia(p, k);
	return p;
}
function dipingiBestia(p, k) {
	const [x, y, s] = POSTI_P[k];
	BESTIE_P[k](p, x, y, s, x > 1000 ? -1 : 1);
	p.mano(x + (x > 1000 ? -1 : 1) * -s * 1.75, y - s * 0.2, 27, 0.1, pitt.OCRA, {});
}
