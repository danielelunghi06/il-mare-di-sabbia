'use strict';
// I Ceduti: uomini che per vivere hanno dato il corpo, un pezzo alla volta. La tribu ha dato la memoria e ha tenuto le mani, loro il contrario.
// Il corpo viene dal disegno di Daniele: volto vuoto, vita di niente, una lama al posto di un braccio, una tromba al posto dell'altro.
// Qui dentro: la forma (carne vera, macchina disegnata). Il comportamento sta in branco.js.

const ROSSO_C = [1, 0.085, 0.03],
	VERM = [0.78, 0.045, 0.018],
	OSSO_C = [0.6, 0.54, 0.43], // osso sporco
	ACCIAIO_C = [0.3, 0.345, 0.43], // acciaio
	GHISA_C = [0.055, 0.058, 0.075];
const OSSI = ['bacino', 'spina', 'torace', 'collo', 'testa', 'braccioD', 'lama', 'braccioS', 'corno', 'molla', 'cosciaD', 'gambaD', 'piedeD', 'ditaD', 'cosciaS', 'gambaS', 'piedeS', 'ditaS', 'cresta0', 'cresta1', 'cresta2', 'cresta3', 'cresta4'];
// dove sta ogni osso quando il corpo e dritto, e a chi e attaccato
const PERNI = {
	bacino: [0, 0.985, -0.01],
	spina: [0, 1.1, -0.056],
	torace: [0, 1.262, -0.086],
	collo: [0, 1.685, -0.035],
	testa: [0, 1.885, 0.02],
	braccioD: [-0.222, 1.625, -0.016],
	lama: [-0.32, 1.318, -0.03],
	braccioS: [0.222, 1.625, -0.016],
	corno: [0.272, 1.478, -0.022],
	molla: [0.322, 1.6, -0.034],
	cosciaD: [-0.092, 0.945, -0.004],
	gambaD: [-0.123, 0.56, 0.014],
	piedeD: [-0.137, 0.125, 0],
	ditaD: [-0.142, 0.05, 0.085],
	cosciaS: [0.092, 0.945, -0.004],
	gambaS: [0.123, 0.56, 0.014],
	piedeS: [0.137, 0.125, 0],
	ditaS: [0.142, 0.05, 0.085]
};
const ARTIGLI = 9;
const MOLLA_B = [0.378, 1.37, -0.014], // dove la molla tocca la tromba
	BOCCA = [0.462, 0.9, 0.052], // centro della bocca della tromba
	PUNTA_L = [-0.135, 0.455, -0.05]; // punta della lama
// la cresta: cavi spezzati lungo la schiena, dalla nuca in giu
const SCHIENA = [
	[1.86, -0.052],
	[1.76, -0.09],
	[1.655, -0.142],
	[1.55, -0.158],
	[1.44, -0.158]
];
SCHIENA.forEach(([y, z], i) => (PERNI['cresta' + i] = [0, y, z]));

const ceduti = { carne: null, ferro: null, mat: null, l: [] };

function carneCeduti() {
	return CEDUTO_CORPO.map(([nv, nf, b], liv) => {
		const s = atob(b),
			u = new Uint8Array(s.length);
		for (let i = 0; i < u.length; i++) u[i] = s.charCodeAt(i);
		const g = new THREE.BufferGeometry(),
			q = new Uint16Array(u.buffer, 0, nv * 3),
			P = new Float32Array(nv * 3);
		for (let i = 0; i < nv; i++) {
			P[i * 3] = -0.45 + (q[i * 3] / 65535) * 0.9;
			P[i * 3 + 1] = 0.2 + (q[i * 3 + 1] / 65535) * 2;
			P[i * 3 + 2] = -0.25 + (q[i * 3 + 2] / 65535) * 0.5;
		}
		let o = nv * 6 + ((4 - ((nv * 6) % 4)) % 4);
		const pr = (n, T, norm) => {
			g.setAttribute(n, new THREE.BufferAttribute(new T(u.buffer, o, nv * 4), 4, norm));
			o += nv * 4;
		};
		g.setAttribute('position', new THREE.BufferAttribute(P, 3));
		pr('normal', Int8Array, true);
		pr('aC', Uint8Array, true);
		pr('aK', Uint8Array, true);
		pr('skinIndex', Uint8Array, false);
		pr('skinWeight', Uint8Array, true);
		g.setIndex(new THREE.BufferAttribute(new Uint16Array(u.buffer.slice(o, o + nf * 6)), 1));
		const q2 = mergeCed([g, membrana(liv)]);
		q2.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 2.4);
		return q2;
	});
}

// ---------------------------------------------------------------- la macchina, pezzo per pezzo
function macchinaCeduti(liv) {
	const G = [],
		fine = liv === 0,
		medio = liv < 2,
		X = [1, 0, 0],
		Y = [0, 1, 0],
		Z = [0, 0, 1],
		neon = k => em(ROSSO_C, k);
	// osso: nome, oppure funzione y -> [osso, osso, quanto del secondo]
	const pezzo = (osso, f) => {
		const t = new Ferro();
		f(t);
		if (!t.p.length) return;
		const g = t.geometry(),
			n = g.attributes.position.count,
			I = new Uint8Array(n * 4),
			W = new Uint8Array(n * 4),
			P = g.attributes.position.array;
		for (let i = 0; i < n; i++) {
			const [a, b, k] = typeof osso === 'string' ? [osso, osso, 0] : osso(P[i * 3 + 1], P[i * 3], P[i * 3 + 2]);
			I[i * 4] = OSSI.indexOf(a);
			I[i * 4 + 1] = OSSI.indexOf(b);
			W[i * 4 + 1] = Math.round(k * 255);
			W[i * 4] = 255 - W[i * 4 + 1];
		}
		g.setAttribute('skinIndex', new THREE.BufferAttribute(I, 4));
		g.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4, true));
		G.push(g);
	};
	const colonna = y =>
		y < 1.12
			? ['bacino', 'spina', sst(1.055, 1.12, y)]
			: y < 1.45
				? ['spina', 'torace', sst(1.2, 1.28, y)]
				: y < 1.78
					? ['torace', 'collo', sst(1.63, 1.74, y)]
					: ['collo', 'testa', sst(1.82, 1.9, y)];
	// svasatura: anello di facce tra due raggi, guardata da fuori o da dentro
	const imbuto = (t, a, b, r0, r1, m, col, e, dentro) => {
		const d = nrm(sub(b, a)),
			S = nrm(crs(d, Math.abs(d[1]) > 0.9 ? X : Y)),
			T = crs(S, d),
			c = mix3(a, b, 0.5),
			at = (p, r, j) => mad(mad(p, S, Math.cos((j / m) * TAU) * r), T, Math.sin((j / m) * TAU) * r);
		const A = [],
			B = [];
		for (let j = 0; j <= m; j++) {
			A.push(at(a, r0, j));
			B.push(at(b, r1, j));
		}
		for (let j = 0; j < m; j++) t.striscia([A[j], B[j]], [A[j + 1], B[j + 1]], col, e, dentro ? mad(c, sub(mix3(A[j], B[j + 1], 0.5), c), 3) : c);
	};

	// ---- LAMA: una falce che finisce ad ago. Il moncone ci sta dentro come in un guanto
	const C = linea([[-0.322, 1.9], [-0.366, 1.74], [-0.398, 1.58], [-0.41, 1.41], [-0.402, 1.24], [-0.376, 1.07], [-0.334, 0.9], [-0.276, 0.735], [-0.206, 0.585], PUNTA_L], liv > 1 ? 10 : 21),
		n = C.length,
		Wl = i => interp([0.001, 0.026, 0.066, 0.094, 0.102, 0.096, 0.077, 0.05, 0.023, 0.0008], i / (n - 1)),
		Wi = C.map((_, i) => Wl(i)),
		spo = (k, w) =>
			C.map(([x, y], i) => {
				const a = C[Math.max(i - 1, 0)],
					b = C[Math.min(i + 1, n - 1)],
					l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
					h = Wi[i] * k;
				return [x - ((b[1] - a[1]) / l) * h, y + ((b[0] - a[0]) / l) * h];
			}),
		zl = [0, 0, -0.052],
		// dente triangolare sul bordo k, nel punto i: lungo l, alto h, che guarda verso la spalla (v = -1) o verso la punta (1)
		dente = (t, B, i, l, h, v, lato, col, th = 0.012) => {
			const p = B[i],
				a = B[Math.min(i + 1, n - 1)],
				q = Math.hypot(a[0] - p[0], a[1] - p[1]) || 1,
				e1 = [(a[0] - p[0]) / q, (a[1] - p[1]) / q, 0],
				e2 = [e1[1] * lato, -e1[0] * lato, 0];
			t.slab([[-l * 0.5, -h * 0.35], [l * 0.5, -h * 0.35], [v * l * 0.95, h]], [p[0], p[1], zl[2]], e1, e2, Z, th, col, NOEM, 0.05);
		};
	pezzo('lama', t => {
		t.lama(C, Wi, zl, X, Y, Z, 0.011, ACCIAIO_C); // l'acciaio, sottile
		const dor = spo(0.62).slice(2, -4),
			fil = spo(-1),
			w0 = Wi.slice(2, -4);
		t.lama(dor, w0.map(w => w * 0.36), zl, X, Y, Z, 0.034, GHISA_C, NOEM, medio ? 0.008 : 0);
		if (medio) {
			t.lama(spo(-0.86), Wi.map(w => w * 0.13), zl, X, Y, Z, 0.0125, CROMO); // il filo arrotato
			t.lama(spo(-0.18).slice(3, -5), Wi.slice(3, -5).map(w => w * 0.1), zl, X, Y, Z, 0.0135, NIX); // sguscio
			t.lama(spo(0.9).slice(2, -5), Wi.slice(2, -5).map(w => w * 0.12), zl, X, Y, Z, 0.046, OSSO_C, NOEM, 0.006);
			t.lama(spo(0.24).slice(4, -6), Wi.slice(4, -6).map(w => w * 0.055), zl, X, Y, Z, 0.039, VERM);
			t.lama(fil, Wi.map(w => Math.min(0.0032, w)), zl, X, Y, Z, 0.0145, NIX, neon(3));
			// arpioni sul filo, rivolti all'indietro: entrano e non escono
			for (const [u, l, h] of [[0.36, 0.05, 0.04], [0.45, 0.058, 0.048], [0.54, 0.064, 0.054], [0.63, 0.064, 0.052], [0.72, 0.056, 0.042]]) dente(t, spo(-0.96), Math.round(u * (n - 1)), l, h, -1, 1, ACCIAIO_C);
		}
		if (fine) {
			// sega sul bordo interno, dalla meta alla punta
			for (let i = Math.round(0.5 * n); i < n - 3; i++) dente(t, spo(0.94), i, 0.03, 0.02 * (1.25 - i / n), 1, -1, CROMO, 0.01);
			for (const s of [-1, 1]) {
				for (let i = 0; i < 4; i++) {
					const p = dor[4 + i];
					t.slab([[-0.026, -0.005], [0.01, -0.005], [0.026, 0.005], [-0.01, 0.005]], [p[0] + 0.004, p[1], zl[2] + s * 0.0178], X, Y, Z, 0.002, OSSO_C);
				}
				for (const i of [2, 11]) t.tube([dor[i][0], dor[i][1], zl[2] + s * 0.014], [dor[i][0], dor[i][1], zl[2] + s * 0.024], 0.012, 0.01, 7, FERRO);
			}
		}
		// il perno: un disco passante e la staffa che abbraccia il gomito
		const o = PERNI.lama;
		t.tube([o[0] - 0.004, o[1], -0.09], [o[0] - 0.004, o[1], 0.012], 0.052, 0.052, medio ? 12 : 8, FERRO);
		if (medio) {
			t.tube([o[0] - 0.004, o[1], 0.012], [o[0] - 0.004, o[1], 0.026], 0.04, 0.032, 10, VERM);
			t.corona([o[0] - 0.004, o[1], 0.02], Z, 0.041, 0.047, 0.01, 12, NIX, neon(3));
			t.tube([o[0] - 0.004, o[1], -0.09], [o[0] - 0.004, o[1], -0.102], 0.036, 0.028, 10, OSSO_C);
		}
	});
	pezzo('braccioD', t => {
		const a = PERNI.braccioD,
			b = PERNI.lama,
			d = nrm(sub(b, a)),
			p = k => mix3(a, b, k);
		t.corona(p(0.9), d, 0.026, 0.047, 0.05, 10, BUIO);
		t.corona(p(0.7), d, 0.034, 0.049, 0.02, 10, OSSO_C);
		if (!medio) return;
		// graffe che mordono la carne
		const S = nrm(crs(d, Z)),
			T = crs(S, d);
		for (let i = 0; i < (fine ? 7 : 4); i++) {
			const g = (i / (fine ? 7 : 4)) * TAU,
				u = add(mul(S, Math.cos(g)), mul(T, Math.sin(g))),
				q = mad(p(0.7), u, 0.049);
			t.tube(q, mad(mad(q, d, -0.062), u, -0.012), 0.0065, 0.002, 4, CROMO);
		}
		if (fine) {
			t.cable([mad(p(0.86), T, 0.05), mad(mad(p(0.5), T, 0.066), S, 0.02), mad(p(0.2), T, 0.06), [-0.12, 1.66, 0.052]], 0.006, INK, 12, 5);
			t.cable([mad(p(0.86), S, -0.05), mad(p(0.5), S, -0.07), mad(p(0.15), S, -0.072), [-0.14, 1.7, -0.075]], 0.007, VERM, 12, 5);
		}
	});

	// ---- GOLA: il cannone. E la sua voce, il suo orecchio, la sua arma.
	// Anelli come una trachea, poi artigli di ferro con la pelle tesa in mezzo e i denti dentro. Chiusa e una lancia, aperta e una bocca (uBocca)
	const A = PERNI.corno,
		D = nrm(sub(BOCCA, A)),
		lt = len(sub(BOCCA, A)),
		ax = k => mad(A, D, k * lt),
		m = medio ? 12 : 8,
		SG = nrm(crs(D, Y)),
		TG = crs(SG, D),
		fuori = nrm(mad(X, D, -dot(X, D))),
		raggio = g => add(mul(SG, Math.cos(g)), mul(TG, Math.sin(g)));
	pezzo('corno', t => {
		t.tube(ax(-0.05), ax(0.07), 0.04, 0.052, medio ? 10 : 7, GHISA_C);
		t.tube(ax(0.02), ax(0.66), 0.034, 0.05, medio ? 9 : 6, NIX, neon(3.2)); // la luce passa tra un anello e l'altro
		const N = medio ? 9 : 5;
		for (let i = 0; i < N; i++) {
			const u = i / (N - 1),
				k = lerp(0.1, 0.62, u),
				R = lerp(0.055, 0.07, u) + (i % 2 ? 0 : 0.004);
			t.corona(ax(k), D, 0.03, R, medio ? 0.024 : 0.05, m, i % 4 === 1 ? VERM : i % 2 ? OSSO_C : GHISA_C);
			if (medio) {
				// ogni anello ha la sua spina, come una vertebra
				const o = mad(ax(k), fuori, R * 0.86),
					h = lerp(0.045, 0.085, Math.sin(Math.PI * (0.25 + 0.6 * u)));
				t.slab([[-0.016, -0.012], [0.014, -0.012], [-0.03, h]], o, D, fuori, crs(D, fuori), 0.013, i % 2 ? OSSO_C : ACCIAIO_C, NOEM, 0.05);
				if (fine)
					for (const e of [-1, 1]) {
						const f = nrm(add(mul(fuori, 0.35), mul(crs(D, fuori), e)));
						t.slab([[-0.012, -0.01], [0.01, -0.01], [-0.02, h * 0.55]], mad(ax(k), f, R * 0.88), D, f, crs(D, f), 0.01, GHISA_C, NOEM, 0.05);
					}
			}
		}
		// gli artigli
		for (let i = 0; i < ARTIGLI; i++) {
			const g = (i / ARTIGLI) * TAU,
				u = raggio(g),
				l = i % 3 === 0 ? 1.3 : i % 3 === 1 ? 1.16 : 1.22,
				P = [[0.58, 0.056], [0.7, 0.08], [0.83, 0.118], [0.96, 0.158], [lerp(0.96, l, 0.6), 0.174], [l, 0.146]].map(([k, r]) => mad(ax(k), u, r));
			t.canna(P, [0.0145, 0.0135, 0.012, 0.0095, 0.0055, 0.0006], GHISA_C, NOEM, medio ? 11 : 6, medio ? 6 : 4, false);
			if (medio) {
				t.tube(mad(ax(0.6), u, 0.05), mad(ax(0.67), u, 0.075), 0.02, 0.017, 6, i % 3 ? OSSO_C : VERM);
				const e = P[4],
					q = nrm(sub(P[5], P[4]));
				t.tube(mad(e, q, 0.012), P[5], 0.0068, 0.0006, 6, CROMO);
			}
			if (fine) t.slab([[-0.02, -0.004], [0.016, -0.004], [-0.022, 0.03]], mad(ax(0.9), u, 0.146), D, u, crs(D, u), 0.008, ACCIAIO_C, NOEM, 0.05);
		}
		// in fondo alla gola, una brace; davanti, tre giri di denti
		t.fan([...Array(10)].map((_, j) => mad(ax(0.68), raggio((j / 10) * TAU), 0.056)), NIX, neon(6), ax(0.5));
		if (medio)
			for (const [k, r, l, q, c] of [[0.74, 0.082, 0.05, 9, CROMO], [0.84, 0.112, 0.056, 13, OSSO_C], [0.94, 0.142, 0.05, 18, CROMO]].slice(0, fine ? 3 : 2))
				for (let j = 0; j < q; j++) {
					const u = raggio(((j + 0.5) / q) * TAU + k * 9),
						z = 0.8 + 0.4 * Math.abs(Math.sin(j * 7.3 + k * 20)),
						a = mad(ax(k), u, r);
					t.tube(a, mad(mad(a, u, -l * z), D, l * 0.34), 0.0085, 0.0006, 4, c);
				}
		if (fine) for (const s of [-1, 1]) t.cable([mad(mad(ax(0.02), crs(D, fuori), s * 0.045), fuori, -0.02), mad(ax(0.25), crs(D, fuori), s * 0.088), mad(ax(0.5), crs(D, fuori), s * 0.094), mad(ax(0.66), crs(D, fuori), s * 0.074)], 0.0075, s > 0 ? INK : VERM, 14, 5);
	});
	pezzo('braccioS', t => {
		const a = PERNI.braccioS,
			d = nrm(sub(A, a)),
			p = mad(A, d, -0.004);
		t.corona(p, d, 0.03, 0.062, 0.045, medio ? 12 : 8, BUIO);
		t.corona(mad(p, d, -0.03), d, 0.044, 0.063, 0.016, medio ? 12 : 8, OSSO_C);
		if (!medio) return;
		const S = nrm(crs(d, Z)),
			T = crs(S, d);
		for (let i = 0; i < (fine ? 8 : 4); i++) {
			const g = (i / (fine ? 8 : 4)) * TAU,
				u = add(mul(S, Math.cos(g)), mul(T, Math.sin(g))),
				q = mad(mad(p, d, -0.034), u, 0.06);
			t.tube(q, mad(mad(q, d, -0.055), u, -0.006), 0.0065, 0.002, 4, CROMO);
		}
		// attacco alto della molla
		t.beam([0.262, 1.612, -0.03], PERNI.molla, 0.03, 0.026, FERRO, NOEM, true);
		t.tube([0.322, 1.6, -0.06], [0.322, 1.6, -0.008], 0.018, 0.018, 8, VERM);
	});
	// ---- MOLLA: trema quando sente camminare
	pezzo('molla', t => {
		const a = PERNI.molla,
			d = nrm(sub(MOLLA_B, a)),
			l = len(sub(MOLLA_B, a)),
			S = nrm(crs(d, Z)),
			T = crs(S, d),
			g = 6.5,
			N = medio ? (fine ? 72 : 44) : 26,
			P = [...Array(N)].map((_, i) => {
				const u = i / (N - 1),
					h = u * g * TAU;
				return mad(mad(mad(a, d, l * (0.08 + 0.84 * u)), S, Math.cos(h) * 0.041), T, Math.sin(h) * 0.041);
			});
		if (medio) {
			t.tube(mad(a, d, 0.01), mad(a, d, l * 0.62), 0.017, 0.017, 7, CROMO);
			t.tube(mad(a, d, l * 0.5), mad(a, d, l - 0.005), 0.011, 0.011, 7, BUIO);
		}
		let R0 = null;
		for (let i = 0; i < N - 1; i++) {
			// filo quadrato della spirale, un tratto alla volta
			const f = q => {
					const u = nrm(sub(P[q], mad(a, d, dot(sub(P[q], a), d))));
					return [mad(mad(P[q], u, 0.011), d, 0.0085), mad(mad(P[q], u, 0.011), d, -0.0085), mad(mad(P[q], u, -0.009), d, -0.0085), mad(mad(P[q], u, -0.009), d, 0.0085)];
				},
				x = R0 || f(i),
				y = f(i + 1);
			for (let k = 0; k < 4; k++) t.striscia([x[k], y[k]], [x[(k + 1) % 4], y[(k + 1) % 4]], k === 0 ? YEL : [0.8, 0.5, 0.02], NOEM, mix3(P[i], P[i + 1], 0.5));
			R0 = y;
		}
		t.corona(mad(a, d, l * 0.05), d, 0.014, 0.05, 0.016, 10, VERM);
		t.corona(mad(a, d, l * 0.95), d, 0.012, 0.05, 0.016, 10, VERM);
	});
	pezzo('corno', t => {
		t.tube(mad(MOLLA_B, Z, -0.026), mad(MOLLA_B, Z, 0.026), 0.016, 0.016, 8, FERRO);
		t.beam(MOLLA_B, ax(0.2), 0.024, 0.024, FERRO, NOEM, true);
	});

	// ---- VITA: dove c'erano gli organi restano una colonna, sei cavi e una cintura stretta all'ultimo buco
	const VE = [[1.052, -0.05], [1.094, -0.055], [1.137, -0.061], [1.18, -0.069], [1.224, -0.079], [1.268, -0.09]];
	pezzo(colonna, t => {
		t.canna(VE.map(([y, z]) => [0, y, z]).concat([[0, 1.33, -0.098]]), [0.012, 0.012], NIX, neon(2.5), medio ? 12 : 6, 6);
		VE.forEach(([y, z], i) => {
			t.tube([0, y - 0.012, z], [0, y + 0.012, z - 0.003], 0.027, 0.024, medio ? 8 : 6, i % 2 ? FERRO : BUIO);
			if (!medio) return;
			t.slab([[-0.052, -0.01], [0.052, -0.01], [0.034, 0.012], [-0.034, 0.012]], [0, y, z - 0.004], X, Y, Z, 0.018, OSSO_C, NOEM, 0.1);
			t.slab([[0, -0.012], [0.046, -0.022], [0.012, 0.012]], [0, y, z - 0.018], [0, 0, -1], Y, X, 0.012, OSSO_C, NOEM, 0.08);
		});
		const cavi = [
			[[0.094, 1.3, 0.024], [0.078, 1.215, 0.03], [0.052, 1.1, 0.026], [0.062, 1.056, 0.026], [0.09, 1.03, 0.014]],
			[[0.056, 1.345, 0.072], [0.046, 1.23, 0.06], [0.03, 1.105, 0.046], [0.034, 1.05, 0.046], [0.046, 1.02, 0.044]],
			[[0.075, 1.275, -0.062], [0.058, 1.18, -0.05], [0.05, 1.1, -0.036], [0.066, 1.05, -0.04], [0.08, 1.02, -0.038]]
		];
		cavi.forEach((P, i) => {
			for (const s of [-1, 1]) t.cable(P.map(([x, y, z]) => [x * s, y, z]), [0.0105, 0.008, 0.0085][i], [INK, s > 0 ? VERM : INK, FERRO][i], medio ? 14 : 6, medio ? 6 : 4);
		});
		if (fine) t.cable([[0.004, 1.39, 0.078], [-0.012, 1.26, 0.07], [0.014, 1.15, 0.052], [-0.004, 1.09, 0.05], [0.002, 1.03, 0.05]], 0.0065, VERM, 16, 5);
	});
	pezzo(() => ['bacino', 'spina', 0.55], t => {
		const c = [0, 1.09, -0.006];
		t.corona(c, Y, 0.056, 0.0745, 0.036, medio ? 14 : 8, VERM);
		if (!medio) return;
		t.corona(c, Y, 0.0735, 0.0765, 0.008, 14, OSSO_C);
		t.slab(rect(-0.024, -0.026, 0.024, 0.026), [0, 1.09, 0.071], X, Y, Z, 0.014, CROMO, NOEM, 0.14);
		t.slab(rect(-0.013, -0.015, 0.013, 0.015), [0, 1.09, 0.0785], X, Y, Z, 0.004, NIX, neon(3));
		if (fine) t.cable([[0.03, 1.082, 0.07], [0.052, 1.05, 0.068], [0.05, 0.99, 0.078], [0.058, 0.93, 0.082]], 0.0062, VERM, 9, 4); // l'avanzo della cinghia
	});

	// ---- GAMBE: schinieri, piedi da rapace
	for (const s of [-1, 1]) {
		const q = s < 0 ? 'D' : 'S',
			K = PERNI['gamba' + q],
			P = PERNI['piede' + q],
			d = nrm(sub(P, K)),
			at = y => mad(K, d, (K[1] - y) / -d[1]);
		pezzo('gamba' + q, t => {
			t.tube(at(0.372), at(0.335), 0.05, 0.057, medio ? 9 : 7, BUIO);
			t.tube(at(0.335), at(0.215), 0.06, 0.05, medio ? 9 : 7, GHISA_C);
			t.tube(at(0.215), at(0.15), 0.043, 0.036, medio ? 8 : 6, FERRO);
			if (medio) {
				// placca davanti, che sale a punta sullo stinco
				t.slab([[-0.036, -0.05], [0.036, -0.05], [0.046, 0.05], [0, 0.135], [-0.046, 0.05]], mad(at(0.275), Z, 0.056), X, mul(d, -1), Z, 0.02, OSSO_C, NOEM, 0.12);
				t.slab([[-0.006, -0.04], [0.006, -0.04], [0.006, 0.07], [0, 0.1], [-0.006, 0.07]], mad(at(0.275), Z, 0.067), X, mul(d, -1), Z, 0.006, NIX, neon(2.5));
				t.tube(mad(at(0.36), Z, -0.062), mad(at(0.16), Z, -0.05), 0.013, 0.013, 6, CROMO); // pistone al posto del tendine
				t.tube(mad(at(0.36), Z, -0.062), mad(at(0.27), Z, -0.057), 0.02, 0.02, 7, BUIO);
			}
			if (fine)
				for (let i = 0; i < 6; i++) {
					const g = (i / 6) * TAU + 0.5,
						u = [Math.cos(g), 0, Math.sin(g)];
					t.tube(mad(at(0.37), u, 0.05), mad(at(0.43), u, 0.036), 0.006, 0.002, 4, CROMO);
				}
			{
				// lame dove ci sono le ginocchia: dritte sono coricate sulla coscia, quando piega escono in avanti
				const x = K[0],
					N = medio ? 12 : 6,
					c = linea([[0.05, 0.505], [0.092, 0.585], [0.128, 0.7], [0.142, 0.83], [0.13, 0.965], [0.092, 1.09]], N),
					w = c.map((_, i) => interp([0.012, 0.034, 0.035, 0.026, 0.013, 0.0006], i / (N - 1)));
				t.lama(c, w, [x, 0, 0], Z, Y, X, 0.018, ACCIAIO_C, NOEM, medio ? 0.005 : 0);
				t.slab([[-0.034, -0.052], [0.034, -0.052], [0.043, 0.014], [0.02, 0.056], [-0.02, 0.056], [-0.043, 0.014]], [x, 0.565, 0.078], X, Y, Z, 0.022, GHISA_C, NOEM, 0.12);
				if (medio) {
					t.lama(c.map(([z, y], i) => [z + w[i] * 0.94, y]), w.map(q => Math.min(0.0034, q)), [x, 0, 0], Z, Y, X, 0.0205, NIX, neon(3));
					t.lama(c.slice(0, -4).map(([z, y], i) => [z - w[i] * 0.45, y]), w.slice(0, -4).map(q => q * 0.3), [x, 0, 0], Z, Y, X, 0.026, OSSO_C, NOEM, 0.004);
					// e una corta che guarda in basso, per piantarsi quando si inginocchia
					const g = linea([[0.074, 0.555], [0.118, 0.52], [0.146, 0.45], [0.15, 0.36]], 7);
					t.lama(g, g.map((_, i) => interp([0.018, 0.021, 0.013, 0.0006], i / 6)), [x, 0, 0], Z, Y, X, 0.016, ACCIAIO_C, NOEM, 0.004);
					t.tube([x - 0.05, 0.56, 0.05], [x + 0.05, 0.56, 0.05], 0.017, 0.017, 8, VERM);
				}
				if (fine) for (let i = 3; i < 8; i++) {
					// denti sul filo
					const [z, y] = c[i];
					t.slab([[-0.006, -0.02], [0.006, 0.014], [0.028, -0.03]], [x, y, z + w[i] * 0.9], Z, Y, X, 0.012, ACCIAIO_C, NOEM, 0.05);
				}
			}
			if (s > 0) {
				// lo sperone del disegno: solo su questa gamba
				const O = [0.152, 0, -0.052],
					ey = nrm([0.42, 0, -0.9]),
					n1 = crs(ey, Y),
					c = linea([[0.44, 0], [0.52, 0.046], [0.62, 0.078], [0.73, 0.078], [0.86, 0.04]].map(([y, o]) => [o, y]), medio ? 11 : 6),
					w = c.map((_, i) => interp([0.012, 0.034, 0.036, 0.024, 0.002], i / (c.length - 1)));
				t.lama(c, w, O, ey, Y, n1, 0.02, ACCIAIO_C, NOEM, medio ? 0.005 : 0);
				if (medio) t.lama(c.map(([x, y], i) => [x + w[i] * 0.95, y]), w.map(() => 0.0038), O, ey, Y, n1, 0.022, NIX, neon(3));
				t.beam(mad(at(0.45), Z, -0.03), mad([0.152, 0.45, -0.052], ey, 0.012), 0.032, 0.05, BUIO, NOEM, true);
			}
		});
		pezzo('piede' + q, t => {
			t.tube([P[0] - 0.034, P[1], P[2]], [P[0] + 0.034, P[1], P[2]], 0.036, 0.036, medio ? 9 : 6, BUIO);
			const b = PERNI['dita' + q];
			t.slab([[-0.06, -0.012], [0.02, -0.05], [0.1, -0.052], [0.118, -0.018], [0.05, 0.03], [-0.02, 0.036]], [P[0], 0.1, 0], Z, Y, X, 0.076, GHISA_C, NOEM, 0.08);
			if (medio) t.slab([[0.0, 0.03], [0.05, 0.026], [0.112, -0.016], [0.08, -0.02]], [P[0], 0.106, 0], Z, Y, X, 0.05, VERM, NOEM, 0.06);
			// sperone dietro
			t.lama(linea([[0.03, 0.1], [0.09, 0.085], [0.14, 0.03]], medio ? 7 : 4), interp ? [...Array(medio ? 7 : 4)].map((_, i, a) => interp([0.022, 0.02, 0.002], i / (a.length - 1))) : 0, [P[0], 0, 0], [0, 0, -1], Y, X, 0.03, FERRO, NOEM, medio ? 0.006 : 0);
		});
		pezzo('dita' + q, t => {
			const b = PERNI['dita' + q];
			// tre artigli davanti e uno, piu grande, che si apre in fuori come nel disegno
			for (const [g, l, w] of [[-0.42, 0.88, 1], [0, 1.08, 1.1], [0.42, 0.9, 1], [s * 1.42, 1.3, 1.25]]) {
				const v = [Math.sin(g), 0, Math.cos(g)],
					o = [b[0] + v[0] * 0.012, b[1], b[2] + v[2] * 0.004 - (Math.abs(g) > 1 ? 0.03 : 0)],
					N = medio ? 9 : 5,
					c = linea([[-0.01, 0], [0.05 * l, 0.038], [0.115 * l, 0.036], [0.17 * l, -0.002], [0.196 * l, -0.046]], N),
					W = c.map((_, i) => interp([0.021, 0.025, 0.021, 0.013, 0.0015], i / (N - 1)) * w),
					k = N > 6 ? 5 : 3,
					si = crs(v, Y);
				t.lama(c.slice(0, k), W.slice(0, k).map(x => x * 1.12), o, v, Y, si, 0.036 * w, Math.abs(g) > 1 ? VERM : GHISA_C, NOEM, medio ? 0.007 : 0);
				t.lama(c.slice(k - 1), W.slice(k - 1), o, v, Y, si, 0.024 * w, ACCIAIO_C, NOEM, medio ? 0.005 : 0);
				if (fine) t.tube(mad(mad(o, v, 0.05 * l), si, -0.022 * w), mad(mad(o, v, 0.05 * l), si, 0.022 * w), 0.011, 0.011, 7, FERRO);
			}
		});
	}

	// ---- CRESTA: cavi spezzati che si rizzano come il pelo
	const r = rng(88);
	SCHIENA.forEach(([y, z], i) =>
		pezzo('cresta' + i, t => {
			for (let k = 0; k < (fine ? 6 : medio ? 4 : 2); k++) {
				const u = (k % 3) - 1,
					l = (0.2 + r() * 0.13) * [0.8, 1.1, 1.25, 1.05, 0.8][i],
					o = [u * 0.017, y - 0.012 + (k > 2 ? 0.05 : 0) + r() * 0.012, z + Math.abs(u) * 0.01 + 0.006],
					v = nrm([u * 0.2 + (r() - 0.5) * 0.16, -0.86, -0.42 - r() * 0.2]),
					e = mad(o, v, l * 0.55),
					f = add(e, mul(nrm([v[0], -0.98, v[2] * 0.35]), l * 0.45)),
					c = r() < 0.3 ? VERM : INK;
				t.tube(o, e, 0.0085, 0.0065, 4, c);
				t.tube(e, f, 0.0065, 0.0025, 4, c);
				if (medio) t.tube(mad(f, nrm(sub(f, e)), -0.03), mad(f, nrm(sub(f, e)), 0.012), 0.0045, 0.001, 4, NIX, neon(3.5));
			}
			if (medio) t.slab([[-0.02, -0.02], [0.02, -0.02], [0.014, 0.026], [-0.014, 0.026]], [0, y, z + 0.004], X, Y, Z, 0.02, FERRO, NOEM, 0.14);
		})
	);
	const g = mergeCed(G);
	g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 2.6);
	return g;
}
// la pelle tesa tra un artiglio e l'altro: orecchio e gola. E carne, sta nella forma del corpo
function membrana(liv) {
	const A = PERNI.corno,
		D = nrm(sub(BOCCA, A)),
		lt = len(sub(BOCCA, A)),
		S = nrm(crs(D, [0, 1, 0])),
		T = crs(S, D),
		nu = [6, 4, 2][liv],
		nk = [8, 5, 3][liv],
		R = [0.056, 0.08, 0.118, 0.158, 0.174],
		K = [0.58, 0.7, 0.83, 0.96, 1.12],
		rag = k => {
			let i = 0;
			while (i < 3 && k > K[i + 1]) i++;
			return lerp(R[i], R[i + 1], clamp((k - K[i]) / (K[i + 1] - K[i]), 0, 1));
		},
		P = [],
		N = [],
		C = [],
		Q = [],
		I = [],
		W = [],
		F = [],
		r = rng(5);
	for (let i = 0; i < ARTIGLI; i++) {
		const b = P.length / 3,
			str = 0.1 + 0.13 * r(); // quanto e strappata
		for (let a = 0; a <= nk; a++)
			for (let j = 0; j <= nu; j++) {
				const s = j / nu,
					arco = Math.sin(Math.PI * s),
					fine = 1.08 - (0.1 + str) * Math.pow(arco, 0.7) + (liv < 2 ? 0.03 * Math.sin(j * 5.1 + i * 3) * arco : 0),
					k = lerp(0.585, fine, a / nk),
					g = ((i + s) / ARTIGLI) * TAU,
					q = rag(k) * (1 - 0.13 * arco * (a / nk)) * lerp(1, Math.cos(Math.PI / ARTIGLI) / Math.cos((s - 0.5) * (TAU / ARTIGLI)), 0.7),
					u = add(mul(S, Math.cos(g)), mul(T, Math.sin(g))),
					n = nrm(mad(u, D, -0.42));
				P.push(...mad(mad(A, D, k * lt), u, q));
				N.push(n[0] * 127, n[1] * 127, n[2] * 127, 0);
				const c = mix3([0.15, 0.035, 0.022], [0.34, 0.115, 0.07], clamp(a / nk + 0.2 * Math.sin(j * 2 + i), 0, 1));
				C.push(...c.map(v => Math.sqrt(v) * 255), 95);
				Q.push(lerp(130, 235, a / nk), 255, 255, 60);
				I.push(8, 8, 8, 8);
				W.push(255, 0, 0, 0);
			}
		for (let a = 0; a < nk; a++)
			for (let j = 0; j < nu; j++) {
				const o = b + a * (nu + 1) + j;
				F.push(o, o + 1, o + nu + 2, o, o + nu + 2, o + nu + 1);
			}
	}
	const g = new THREE.BufferGeometry(),
		at = (n, V, T2, z, norm) => g.setAttribute(n, new THREE.BufferAttribute(new T2(V), z, norm));
	at('position', P, Float32Array, 3);
	at('normal', N, Int8Array, 4, true);
	at('aC', C, Uint8Array, 4, true);
	at('aK', Q, Uint8Array, 4, true);
	at('skinIndex', I, Uint8Array, 4, false);
	at('skinWeight', W, Uint8Array, 4, true);
	g.setIndex(new THREE.BufferAttribute(new Uint16Array(F), 1));
	return g;
}
// apre e chiude la gola, uguale per la carne e per il ferro
const BOCCA_GL = (() => {
	const D = nrm(sub(BOCCA, PERNI.corno)),
		f = a => a.map(v => v.toFixed(5)).join(',');
	return `uniform float uBocca;vec3 gola(vec3 p,float osso){if(abs(osso-8.)>.5)return p;vec3 D=vec3(${f(D)}),q=p-vec3(${f(PERNI.corno)});float k=dot(q,D);vec3 r=q-D*k;k/=${len(sub(BOCCA, PERNI.corno)).toFixed(5)};float w=smoothstep(.60,1.02,k);return p+r*w*uBocca+D*w*(uBocca<0.?-uBocca*.05:-uBocca*.09);}`;
})();
function mergeCed(G) {
	// mette insieme i pezzi in una forma sola
	const o = new THREE.BufferGeometry();
	let nv = 0,
		ni = 0;
	for (const g of G) {
		nv += g.attributes.position.count;
		ni += g.index.count;
	}
	for (const k in G[0].attributes) {
		const a = G[0].attributes[k],
			A = new a.array.constructor(nv * a.itemSize);
		let i = 0;
		for (const g of G) {
			A.set(g.attributes[k].array, i);
			i += g.attributes[k].array.length;
		}
		o.setAttribute(k, new THREE.BufferAttribute(A, a.itemSize, a.normalized));
	}
	const I = new (nv > 65535 ? Uint32Array : Uint16Array)(ni);
	let i = 0,
		b = 0;
	for (const g of G) {
		for (let k = 0; k < g.index.count; k++) I[i++] = g.index.array[k] + b;
		b += g.attributes.position.count;
		g.dispose();
	}
	o.setIndex(new THREE.BufferAttribute(I, 1));
	return o;
}

// ---------------------------------------------------------------- pelle: la stessa luce degli animali, un'altra grana
const PELLE_VS = `attribute vec4 aC,aK;varying vec3 vW,vN,vP,vO;varying vec4 vC,vK;varying mat3 vM;
#include <common>
#include <skinning_pars_vertex>
${BOCCA_GL}
void main(){
 vec3 pos=gola(position,skinIndex.x);
 mat4 S=getBoneMatrix(skinIndex.x)*skinWeight.x+getBoneMatrix(skinIndex.y)*skinWeight.y+getBoneMatrix(skinIndex.z)*skinWeight.z+getBoneMatrix(skinIndex.w)*skinWeight.w;
 mat4 M=modelMatrix*bindMatrixInverse*S*bindMatrix;vec4 w=M*vec4(pos,1.);vW=w.xyz;vM=mat3(M);vN=vM*normal;vO=normal;vP=position;vC=aC;vK=aK;gl_Position=projectionMatrix*viewMatrix*w;}`;
function pelleCed(tinta, bocca) {
	const m = vivoMat();
	m.uniforms.uBocca = bocca;
	m.skinning = true;
	m.vertexShader = PELLE_VS;
	m.uniforms.uVI = U.uVI;
	m.uniforms.uTinta = { value: new THREE.Vector3(...tinta) };
	m.uniforms.uDono = { value: 0 }; // la mano dipinta sul petto, quando il ragazzo gliene lascia una
	m.uniforms.uMano = { value: null };
	sostituisci(m, [
		['uniform sampler2D uGA,uCN;uniform mat4 modelMatrix;', 'varying mat3 vM;uniform sampler2D uGA,uCN,uVI,uMano;uniform vec3 uTinta;uniform float uDono;'],
		['vec3 base=vC.rgb*vC.rgb;', 'vec3 base=vC.rgb*vC.rgb*uTinta;'],
		['const float K1=1.28,K2=.37;', 'const float K1=4.6,K2=1.7;'],
		['float forza=mix(1.15,.35,mem)', 'float forza=.62*(1.-.6*far)*mix(1.,.35,mem)'],
		['mat3 M=mat3(modelMatrix);', 'mat3 M=vM;'],
		[
			'c*=mix(1.,.34+1.15*cav,.85*(1.-pas*.5));',
			`c*=mix(1.,.46+.92*cav,.8);
 {vec3 gp=p*vec3(1.,.62,1.);float rz=nS(gp.xy*21.+gp.z*13.).r,vz=nS(gp.zy*7.+gp.x*9.).g;float gr=1.-smoothstep(.0,.055,abs(rz-.5));c*=1.-.34*gr*smoothstep(.35,.6,g1.r); // grinze della pelle secca
 float ve=(1.-smoothstep(.0,.03,abs(vz-.5)))*smoothstep(.50,.72,g1.g);c=mix(c,vec3(.060,.045,.075),ve*.42);
 float cr=smoothstep(.62,.80,nS(p.xy*3.1+p.z*2.7).b);c=mix(c,vec3(.33,.27,.215)*uTinta,cr*.34);} // chiazze di pelle bruciata dal sole
`
		],
		['du*=1.-pas*.45;du=clamp(du,0.,.72);', 'du*=.72;du=clamp(du,0.,.5);if(uDono>.001&&p.z>0.&&p.y>1.3&&no.z>.1){vec4 ma=texture2D(uMano,vec2((p.x-.01)/.25+.5,(p.y-1.505)/.25+.5));float q=ma.a*smoothstep(1.-uDono,1.25-uDono,1.-(p.y-1.36)*3.2+.2*g1.r);c=mix(c,ma.rgb*ma.rgb*vec3(1.1,.95,.8),clamp(q,0.,1.)*.92);du*=1.-q;}'],
		[' // ---- luce\n', CARNE_GL.replace('p.zy*.34', 'p.zy*.72').replace('p.xz*.34', 'p.xz*.72').replace('p.xy*.34', 'p.xy*.72').replace('nS(p.xz*.8+p.y*.6+3.)', 'nS(p.xz*2.1+p.y*1.5+3.)') + '\n // ---- luce\n'],
		[' float T=fogT(vW);vec3 o=lit*T', ' lit+=uAccC*uAcc*(lo*(.80+.45*sin(uT*5.+p.y*9.))+ls*.06);\n float T=fogT(vW);vec3 o=lit*T'],
		['clamp(uAcc*mem*.05,0.,1.)', 'clamp(uAcc*(mem*.05+lo*.16),0.,1.)']
	]);
	m.uniforms.uAccC.value.set(1, 0.07, 0.02);
	return m;
}
const FERRO_VS = TOON_VS.replace('vec4(position,1.)', 'vec4(gola(position,skinIndex.x),1.)').replace('void main(){mat4 M=modelMatrix;', '#include <common>\n#include <skinning_pars_vertex>\n' + BOCCA_GL + '\nvoid main(){mat4 M=modelMatrix*bindMatrixInverse*(getBoneMatrix(skinIndex.x)*skinWeight.x+getBoneMatrix(skinIndex.y)*skinWeight.y)*bindMatrix;');
function ferroMat(bocca) {
	const m = toonMat({ col: 0, line: 0.0052, glow: ROSSO_C });
	m.uniforms.uBocca = bocca;
	m.vertexShader = FERRO_VS;
	sostituisci(m, [['vec3(.2,.9,1.)*edge', 'vec3(1.,.20,.06)*edge']]);
	m.skinning = true;
	return m;
}
