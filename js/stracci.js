'use strict';
// Il ragazzo secondo la storia (proposta 11 A): parte come tutti gli altri della tribu, lino rattoppato e piedi fasciati,
// e si mette addosso un pezzo di macchina per ogni animale che capisce. Con tutti e sei torna quello di sempre.
// Dalla pausa si rimette il ragazzo di prima: e una scelta di Daniele, qui si provano tutti e due.

const stracci = { on: true, S: null };
try {
	if (localStorage.getItem('stracci') === '0') stracci.on = false;
} catch (e) {}
const LINO = [
	[0.4, 0.29, 0.17],
	[0.33, 0.235, 0.135],
	[0.45, 0.34, 0.215],
	[0.27, 0.095, 0.045],
	[0.37, 0.27, 0.16],
	[0.12, 0.105, 0.135]
];
function rattoppo(a, b, u) {
	// colore della pezza in quel punto: righe sfalsate di quadri grandi, ognuno con la sua tinta
	const j = Math.floor(b + 0.25 * Math.sin(a * 2.3)),
		i = Math.floor(a + (j % 2) * 0.5),
		h = Math.abs(Math.sin(i * 127.1 + j * 311.7) * 43758.5) % 1,
		c = LINO[(h * LINO.length) | 0],
		fa = Math.abs(((a + (j % 2) * 0.5) % 1) - 0.5),
		fb = Math.abs(((b + 0.25 * Math.sin(a * 2.3)) % 1) - 0.5);
	return mul(c, (0.86 + 0.28 * ((h * 7.3) % 1) + 0.12 * Math.sin(u * 23)) * (Math.max(fa, fb) > 0.44 ? 0.55 : 1));
}
function coloriLogori(g) {
	const P = g.attributes.position.array,
		C = new Uint8Array(g.attributes.aC.array),
		metti = (i, c) => {
			for (let k = 0; k < 3; k++) C[i * 4 + k] = clamp(Math.sqrt(c[k]) * 255, 0, 255);
		};
	for (let i = 0; i < C.length / 4; i++) {
		const [r, v, b] = [0, 1, 2].map(k => (C[i * 4 + k] / 255) ** 2),
			[x, y, z] = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]],
			an = Math.atan2(z, x),
			sc = 0.82 + 0.3 * Math.abs(Math.sin(y * 91 + an * 5));
		if (b > r * 1.7 && b < 0.13) metti(i, rattoppo((an + 3.2) * 1.5, y * 8.5, y * 9)); // cappotto
		else if (b > r * 1.18 && b < 0.07) metti(i, y < 1.03 && Math.abs(x) < 0.16 ? mul([0.115, 0.078, 0.046], sc) : mul(PELLE, Math.abs(x) > 0.15 ? sc * 0.95 : 0.9)); // tuta: braccia e petto nudi, sotto la vita calzoni
		else if (r < 0.075 && Math.abs(r - b) < 0.014 && y < 0.99) metti(i, y > 0.44 && y < 0.6 && z > 0.02 ? mul([0.25, 0.09, 0.045], sc) : mul([0.115, 0.078, 0.046], sc)); // calzoni, pezze alle ginocchia
		else if (r > 0.24 && b < 0.09 && v < r * 0.62 && y > 0.9 && y < 1.53) metti(i, [0.2, 0.06, 0.032]); // bordi
		else if (y > 1.55 && z > 0.055 && r > 0.2 && Math.abs(x) > 0.016 && (Math.abs(y - 1.602) < 0.0042 || Math.abs(y - 1.586) < 0.0042)) metti(i, [0.36, 0.06, 0.028]); // due segni d'ocra sulle guance
	}
	return new THREE.BufferAttribute(C, 4, true);
}
function toppaMano() {
	// lino grezzo cucito sulla schiena, con la mano della tribu: chi gioca la vede sempre
	const S = 512,
		c = document.createElement('canvas'),
		g = c.getContext('2d'),
		r = rng(77);
	c.width = c.height = S;
	g.fillStyle = '#c3ab84';
	g.fillRect(0, 0, S, S);
	for (let i = 0; i < 700; i++) {
		g.fillStyle = r() < 0.5 ? 'rgba(70,46,24,.07)' : 'rgba(255,240,210,.08)';
		r() < 0.5 ? g.fillRect(r() * S, r() * S, 20 + 90 * r(), 2) : g.fillRect(r() * S, r() * S, 2, 20 + 90 * r());
	}
	g.strokeStyle = 'rgba(52,30,16,.55)';
	g.lineWidth = 10;
	g.strokeRect(5, 5, S - 10, S - 10);
	g.strokeStyle = '#eadcb8';
	g.lineWidth = 6;
	for (let i = 24; i < S - 10; i += 38)
		for (const [a, b, d, e] of [[i, 4, i + 10, 30], [i, S - 30, i + 10, S - 4], [4, i, 30, i + 10], [S - 30, i, S - 4, i + 10]]) {
			g.beginPath();
			g.moveTo(a, b);
			g.lineTo(d, e);
			g.stroke();
		}
	const p = new Pittura(S, S, 5);
	p.k = 1;
	p.mano(256, 276, 158, 0.07, pitt.OCRA, {});
	p.segno([[60, 474], [170, 462], [300, 476], [452, 464]], 9, pitt.CARB, {});
	const A = g.getImageData(0, 0, S, S),
		B = p.g.getImageData(0, 0, S, S).data,
		D = A.data;
	for (let i = 0; i < D.length; i += 4)
		for (const [k, C] of [[0, [150, 30, 14]], [1, [34, 26, 22]]]) {
			const q = (B[i + k] / 255) * 0.94;
			for (let j = 0; j < 3; j++) D[i + j] += (C[j] - D[i + j]) * q;
		}
	g.putImageData(A, 0, 0);
	const t = new THREE.CanvasTexture(c);
	t.anisotropy = 8;
	return t;
}
function cuciStracci() {
	const S = (stracci.S = { via: {}, su: [] }),
		B = hero.bones,
		prima = (o, n = 1) => o.children.filter(c => c.isMesh).slice(0, n),
		pelle = natMat({ bump: 420, hero: true }),
		stoffa = t => new THREE.ShaderMaterial({ vertexShader: STOFFA_VS, fragmentShader: STOFFA_FS, side: THREE.DoubleSide, uniforms: { ...U, uTx: { value: t } } }),
		cuci = (b, g, m, quando) => {
			const o = new THREE.Mesh(g, m);
			o.frustumCulled = false;
			o.visible = false;
			b.add(o);
			S.su.push([o, quando]);
		};
	// quello che oggi porta gia addosso, diviso per innesto
	S.via = { occhio: prima(B.hea), morsa: [...prima(B.Ra), ...prima(B.Rf), ...prima(B.Rw)], ali: prima(B.che), onda: prima(B.pel), molla: ['Lo', 'Ro', 'Ls', 'Rs'].flatMap(k => prima(B[k])) };
	S.skin = [hero.skin.geometry.attributes.aC, coloriLogori(hero.skin.geometry)];
	{
		// le falde: stesse pezze, orlo sfrangiato di polvere
		const A = hero.coat.geo.attributes.aC,
			C = new Uint8Array(A.array),
			{ fc, fr } = hero.coat;
		for (let p = 0; p < 2; p++)
			for (let i = 0; i < fr; i++)
				for (let j = 0; j < fc; j++) {
					const u = i / (fr - 1),
						k = ((p * fr + i) * fc + j) * 4,
						c = mix3(rattoppo((j / fc) * 4.4 + p * 3.1, u * 3.6 + 0.2, j * 0.3), [0.3, 0.2, 0.115], 0.6 * sst(0.5, 1, u));
					for (let q = 0; q < 3; q++) C[k + q] = Math.sqrt(clamp(c[q] * (u > 0.96 ? 0.6 : 1), 0, 1)) * 255;
				}
		S.falde = [A, new THREE.BufferAttribute(C, 4, true)];
	}
	const PY = [0.955, 1.06, 1.21, 1.325, 1.395, 1.44, 1.465],
		CX = [0.158, 0.142, 0.163, 0.177, 0.156, 0.106, 0.078],
		CZ = [0.126, 0.11, 0.127, 0.116, 0.1, 0.084, 0.07],
		su = (T, y) => {
			let i = 0;
			while (i < 5 && y > PY[i + 1]) i++;
			return lerp(T[i], T[i + 1], clamp((y - PY[i]) / (PY[i + 1] - PY[i]), 0, 1));
		};
	{
		const T = new Telo();
		T.falda((s, t) => {
			const y = lerp(1.402, 1.115, t) + 0.006 * Math.sin(s * 9),
				a = -Math.PI / 2 + lerp(-0.86, 0.86, s) * lerp(0.94, 1.06, t),
				o = 0.007 + 0.006 * Math.pow(Math.abs(s * 2 - 1), 4) + 0.007 * Math.pow(Math.abs(t * 2 - 1), 5);
			return [Math.cos(a) * (su(CX, y) + o), y - 1.14, Math.sin(a) * (su(CZ, y) + o)];
		}, 18, 14, { uv: [1, 1, 0, 0], col: [1, 1, 1] });
		cuci(B.che, T.geo(), stoffa(toppaMano()), n => n < 6);
	}
	const giro = (b, c, rx, rz, q, col, o = {}) => {
		const P = [];
		for (let i = 0; i <= 26; i++) {
			const a = (i / 26) * TAU - Math.PI / 2;
			P.push([c[0] + Math.cos(a) * rx, c[1] + (o.y ? o.y(a) : 0), c[2] + Math.sin(a) * rz]);
		}
		b.loft(P, q, o.h || q, { up: [0, 1, 0], n: 60, m: 7, col: (u, a) => mul(col, 0.7 + 0.5 * Math.abs(Math.sin(u * 95 + a))), shape: (u, a) => 1 + 0.14 * Math.sin(u * 190 + a * 2), cap: false });
	};
	{
		// corda in vita con le strisce che pendono, e la collana di chiavi: nessuno sa che cosa aprivano
		const b = new Nat();
		giro(b, [0, 0.034, 0], 0.169, 0.138, 0.0085, [0.42, 0.31, 0.18]);
		giro(b, [0, 0.014, 0], 0.17, 0.139, 0.0075, [0.36, 0.26, 0.15], { y: a => 0.012 * Math.cos(a * 2) });
		b.loft([[0.06, 0.02, 0.135], [0.07, -0.05, 0.15], [0.066, -0.14, 0.152]], [0.008, 0.007, 0.004], undefined, { n: 12, m: 6, col: [0.42, 0.31, 0.18] });
		b.loft([[0.08, 0.02, 0.13], [0.096, -0.06, 0.146], [0.1, -0.11, 0.146]], [0.008, 0.006, 0.003], undefined, { n: 10, m: 6, col: [0.36, 0.26, 0.15] });
		cuci(B.pel, b.geometry(), pelle, n => n < 6);
		const k = new Nat(),
			P = [];
		for (let i = 0; i <= 16; i++) {
			const u = i / 16,
				a = Math.PI / 2 + lerp(-2.1, 2.1, u),
				y = 0.318 - 0.115 * Math.pow(Math.sin(u * Math.PI), 1.4);
			P.push([Math.cos(a) * lerp(0.07, 0.085, Math.sin(u * Math.PI)), y, Math.sin(a) * lerp(0.07, 0.128, Math.sin(u * Math.PI)) - 0.004]);
		}
		k.loft(P, 0.0028, undefined, { n: 34, m: 5, col: [0.16, 0.09, 0.05], cap: false });
		for (const [u, l] of [[0.4, 0.05], [0.5, 0.062], [0.6, 0.046]]) {
			const q = add(interp3(P, u), [0, -0.006, 0.004]);
			k.ball(q, [0.0095, 0.0095, 0.0028], { m: 9, col: [0.45, 0.35, 0.15], gl: 0.8 });
			k.loft([q, add(q, [0, -l, 0.004])], 0.0026, undefined, { n: 2, m: 5, up: [0, 0, 1], col: [0.45, 0.35, 0.15], gl: 0.8 });
			k.loft([add(q, [0, -l * 0.86, 0.004]), add(q, [0.009, -l * 0.86, 0.004])], 0.0024, undefined, { n: 2, m: 4, up: [0, 0, 1], col: [0.45, 0.35, 0.15], gl: 0.8 });
		}
		cuci(B.che, k.geometry(), pelle, n => n < 6);
	}
	const benda = (P, r, col, giri) => {
		const b = new Nat();
		b.loft(P, r, undefined, { up: [0, 0, 1], n: 34, m: 14, cap: false, shape: (u, a) => 1 + 0.045 * Math.sin(u * giri + a), col: (u, a) => mix3(mul(col, 0.42), col, sst(-0.9, 0.25, Math.sin(u * giri + a))), gl: 0.02 });
		return b;
	};
	cuci(B.Rf, benda([[0, -0.012, 0], [-0.006, -0.12, 0.012], [-0.0118, -0.236, 0.029]], [0.046, 0.045, 0.034], LIN, 64).geometry(), pelle, (n, h) => !h('morsa'));
	{
		// la spalla destra: una manica corta strappata
		const b = new Nat(),
			E = sub(BP('Rf'), BP('Ra'));
		b.loft([[0.03, 0.045, 0], [0.004, 0.03, 0], mul(E, 0.18), mul(E, 0.4)], [0.05, 0.069, 0.075, 0.069], [0.056, 0.071, 0.077, 0.073], { up: [0, 0, 1], n: 12, m: 22, cap: false, shape: (u, a) => 1 + 0.05 * u * Math.sin(a * 7) + (u > 0.95 ? 0.05 * Math.sin(a * 11) : 0), col: (u, a) => mul(u > 0.9 ? [0.2, 0.06, 0.032] : [0.4, 0.29, 0.17], 0.75 + 0.3 * Math.abs(Math.sin(u * 17 + a * 3))) });
		cuci(B.Ra, b.geometry(), pelle, (n, h) => !h('morsa'));
	}
	for (const s of [1, -1]) {
		const k = s > 0 ? 'L' : 'R';
		cuci(B[k + 's'], benda([[0, -0.13, 0.002], [s * 0.003, -0.27, -0.016], [s * 0.005, -0.405, -0.034]], [0.06, 0.058, 0.047], [0.42, 0.33, 0.215], 70).geometry(), pelle, (n, h) => !h('molla'));
		// il piede: fasce di cuoio, le dita fuori
		const b = benda([[0, 0.035, 0], [0, -0.012, -0.004], [0, -0.034, 0.012]], [0.046, 0.047, 0.044], [0.34, 0.24, 0.145], 40);
		b.loft([[0, -0.044, -0.05], [0, -0.042, -0.012], [0, -0.05, 0.05], [s * 0.003, -0.062, 0.102]], [0.026, 0.037, 0.04, 0.041], [0.03, 0.04, 0.032, 0.02], { up: [0, 1, 0], n: 24, m: 14, shape: (u, a) => 1 + 0.04 * Math.sin(u * 44 + a), col: (u, a) => mix3([0.06, 0.035, 0.02], [0.26, 0.155, 0.085], sst(-0.8, 0.3, Math.sin(u * 44 + a))), gl: 0.06 });
		for (let q = 0; q < 5; q++) b.ball([s * (-0.024 + q * 0.0125) * 1.05, -0.068 - 0.001 * q, 0.118 - 0.0052 * q - (q ? 0 : 0.002)], [q ? 0.0075 : 0.0105, q ? 0.0075 : 0.0095, 0.0165], { m: 8, col: PELLE, gl: 0.08 });
		cuci(B[k + 'o'], b.geometry(), pelle, (n, h) => !h('molla'));
	}
}
// L: innesti che ha addosso; s: vestito secondo la storia
function abito(L, s) {
	const S = stracci.S || (cuciStracci(), stracci.S),
		h = k => L.includes(k),
		n = SIX.filter(h).length,
		log = s && n < 6;
	for (const k in S.via) for (const m of S.via[k]) m.visible = !log || (k === 'ali' ? n > 0 : h(k));
	for (const a of hero.arcs) {
		a.on.visible = h(a.k) && (!log || n > 0);
		a.off.visible = !h(a.k) && (!log || n > 0);
	}
	for (const k in hero.mods) hero.mods[k].forEach(m => (m.visible = h(k)));
	for (const [o, f] of S.su) o.visible = log && f(n, h);
	const q = log ? 1 : 0;
	for (const g of [hero.skin.geometry, hero.skin.userData.lite]) g.setAttribute('aC', S.skin[q]);
	hero.coat.geo.setAttribute('aC', S.falde[q]);
}
const vesti = () => (stracci.on || stracci.S) && abito(game.done, stracci.on);

function cambiaRagazzo() {
	stracci.on = !stracci.on;
	try {
		localStorage.setItem('stracci', stracci.on ? '1' : '0');
	} catch (e) {}
	abito(game.done, stracci.on);
	scriviRagazzo();
	SFX.ui();
}
const scriviRagazzo = () => ($('veste').textContent = `Ragazzo: ${stracci.on ? 'secondo la storia' : 'di prima'}`);
