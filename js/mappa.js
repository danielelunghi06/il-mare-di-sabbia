'use strict';
// La mappa. Il fondo si disegna una volta sola, dal terreno e dalle rocce veri; poi ci si appoggiano sopra palazzi, animali e il ragazzo.
// Finche e chiusa non costa niente. Gli animali leggendari non andranno qui: si trovano in un altro modo.

const MM = 832, // dal centro al bordo, in metri
	MN = 900; // lato del fondo, in punti
const mappa = { on: false, fondo: null, scelta: null, meta: null, lato: 0 };
const SAGOMA = {
	scorpione: ['M9.6 8.6 6.4 7.2M14.4 8.600l3.200-1.400M9.200 10.800 5 11.400l-1.800 2M14.800 10.800l4.200.6 1.800 2M9.600 13.200l-3.400 2-.8 2.600M14.400 13.200l2 .8M12 15.400c.2 3 1.200 5.800 4 5.800 2.600 0 4-2.200 3.400-4.600-.4-1.400-1.600-2-2.800-1.600', 'M12 6.600c1.900 0 3 1.700 3 4.200s-1.100 5-3 5-3-2.500-3-5 1.100-4.200 3-4.200zM6.800 7.800C3.600 7.600 2 5.200 3 1.800l2 2.800L7.400 2c1 2.200.9 4.200-.6 5.800zM17.200 7.800c3.200-.2 4.800-2.600 3.800-6l-2 2.800L16.600 2c-1 2.200-.9 4.200.6 5.800zM15 15.600l2.600-1.600.2 2.600z'],
	serpente: ['M4 19.4c4.600 1.8 7.200.4 6.200-2.400S6.600 13 8.600 10.600s7 .4 7.400-2.600c.2-1.600-.8-2.800-2.400-3', 'M9.400 5.200c.6-1.700 2.300-2.500 4.200-2 1.300.4 1.300 2.600.1 3.200-1.900.8-4.700.3-4.300-1.200z'],
	aquila: ['', 'M12 7.200c.9-1 2.300-.9 2.600.2l-1 .9c3.300-.6 6-2.300 8.200-5-.2 6.400-3.200 10.200-7.600 11.200l1 4.700-3.200-2.200-3.200 2.200 1-4.700C5.400 13.500 2.400 9.700 2.200 3.300c2.200 2.700 4.900 4.400 8.200 5l1.600-1.100z']
};
const TINTA = { morsa: '#ff8a2b', dardo: '#ff2a7a', onda: '#19c8ff', molla: '#f2c91b', ali: '#19c8ff', occhio: '#ff4a3a' };
const pathOf = {};
for (const k in SAGOMA) pathOf[k] = SAGOMA[k].map(d => new Path2D(d));

function fondoMappa() {
	const N = MN,
		s = (2 * MM) / N,
		H = new Float32Array(N * N),
		K = new Uint8Array(N * N), // 1 dove c'e roccia
		P = (v, o) => (v - o + MM) / s;
	for (let j = 0; j < N; j++)
		for (let i = 0; i < N; i++) {
			const x = -MM + (i + 0.5) * s,
				z = -MM + (j + 0.5) * s;
			H[j * N + i] = groundAt(x, z);
			if (GA[gaAt(x, z) + 1] > 120) K[j * N + i] = 1;
		}
	// le rocce, viste dall'alto
	for (const r of rockI) {
		const T = r.t.T;
		for (let o = 0; o < T.length; o += 9) {
			const V = [0, 3, 6].map(q => {
				const w = toWd(r, [T[o + q], T[o + q + 1], T[o + q + 2]]);
				return [P(w[0] * r.s + r.x, 0), w[1] * r.s + r.y, P(w[2] * r.s + r.z, 0)];
			});
			const [a, b, c] = V,
				d = (b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2]);
			if (Math.abs(d) < 1e-6) continue;
			const i0 = Math.max(0, Math.ceil(Math.min(a[0], b[0], c[0]) - 0.5)),
				i1 = Math.min(N - 1, Math.floor(Math.max(a[0], b[0], c[0]) + 0.5)),
				j0 = Math.max(0, Math.ceil(Math.min(a[2], b[2], c[2]) - 0.5)),
				j1 = Math.min(N - 1, Math.floor(Math.max(a[2], b[2], c[2]) + 0.5));
			for (let j = j0; j <= j1; j++)
				for (let i = i0; i <= i1; i++) {
					const u = ((i - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (j - a[2])) / d,
						v = ((b[0] - a[0]) * (j - a[2]) - (i - a[0]) * (b[2] - a[2])) / d;
					if (u < -0.02 || v < -0.02 || u + v > 1.02) continue;
					const y = a[1] + (b[1] - a[1]) * u + (c[1] - a[1]) * v,
						k = j * N + i;
					if (y > H[k]) {
						H[k] = y;
						K[k] = 2;
					}
				}
		}
	}
	const cv = document.createElement('canvas');
	cv.width = cv.height = N;
	const g = cv.getContext('2d'),
		I = g.createImageData(N, N),
		D = I.data,
		r = rng(41);
	for (let j = 0; j < N; j++)
		for (let i = 0; i < N; i++) {
			const k = j * N + i,
				a = i ? k - 1 : k,
				b = i < N - 1 ? k + 1 : k,
				c = j ? k - N : k,
				d = j < N - 1 ? k + N : k,
				h = H[k],
				gx = (H[b] - H[a]) / (2 * s),
				gz = (H[d] - H[c]) / (2 * s),
				rk = K[k],
				m = rk ? 0.55 : 1.5,
				l = clamp((0.62 + (gx * 0.62 + gz * 0.74) * m) / Math.sqrt(1 + (gx * gx + gz * gz) * m * m), 0, 1.25); // luce da nord ovest
			let R, G, B;
			if (rk) {
				const q = 0.5 + 0.5 * Math.sin(h * 0.55 + pn(i / 40, j / 40) * 3),
					t = 0.42 + 0.72 * l;
				R = lerp(158, 190, q) * t;
				G = lerp(92, 122, q) * t;
				B = lerp(62, 84, q) * t;
			} else {
				const t = 0.66 + 0.46 * l,
					q = clamp(0.5 + h * 0.022, 0, 1);
				R = lerp(222, 240, q) * t;
				G = lerp(186, 214, q) * t;
				B = lerp(128, 164, q) * t;
			}
			// inchiostro: creste delle dune, curve di livello, contorno delle rocce
			let ink = 0;
			if (!rk) {
				const cu = H[a] + H[b] + H[c] + H[d] - 4 * h;
				ink = clamp((-cu - 0.34) * 1.1, 0, 0.5);
				if (Math.floor(h / 6) !== Math.floor(H[b] / 6) || Math.floor(h / 6) !== Math.floor(H[d] / 6)) ink = Math.max(ink, 0.13);
			}
			if ((rk === 2) !== (K[b] === 2) || (rk === 2) !== (K[d] === 2)) ink = 0.92;
			const w = 1 - ink,
				e = (r() - 0.5) * 9;
			D[k * 4] = R * w + 11 * ink + e;
			D[k * 4 + 1] = G * w + 13 * ink + e;
			D[k * 4 + 2] = B * w + 20 * ink + e;
			D[k * 4 + 3] = 255;
		}
	g.putImageData(I, 0, 0);
	// l'acqua della grotta sta sotto la roccia: si segna solo l'ingresso della gola con un tratto
	return cv;
}
const animaliMappa = () =>
	DENS.map(d => {
		const b = beasts.find(q => q.imp === d.imp),
			fatto = has(d.imp);
		return { d, b, fatto, x: b && !fatto ? b.pos.x : d.x, z: b && !fatto ? b.pos.z : d.z };
	});
function pianta(b) {
	// contorno di ogni palazzo visto dall'alto
	const R = b.d.r,
		q = (w, h) => [[-w, -h], [w, -h], [w, h], [-w, h]].map(([x, z]) => b.W(x, 0, z)),
		o = (r, n = 26) => [...Array(n)].map((_, i) => b.W(Math.cos((i / n) * TAU) * r, 0, Math.sin((i / n) * TAU) * r));
	switch (b.d.f) {
		case 'gradoni':
			return [q(R * 0.74, R * 0.74), q(R * 0.55, R * 0.55), q(R * 0.36, R * 0.36), q(R * 0.18, R * 0.18)];
		case 'cupola':
			return [o(R * 0.86), o(R * 0.5), o(R * 0.2)];
		case 'caduto':
			return [q(R * 0.92, 13), q(R * 0.92, 4)];
		case 'hangar':
			return [q(R * 0.95, 19), q(R * 0.95, 7)];
		case 'lama':
			return [q(R * 0.98, 9)];
		case 'disco':
			return [o(R * 1.75), o(R * 0.6)];
		case 'chiocciola':
			return [o(R * 0.95), o(R * 0.6), o(R * 0.25)];
		case 'elica':
			return [o(R * 0.95, 6), o(R * 0.45, 6)];
		default:
			return [q(R * 0.9, R * 0.9), q(R * 0.4, R * 0.4)];
	}
}
function disegnaMappa() {
	const cv = $('mcv'),
		q = Math.min(devicePixelRatio || 1, 2),
		L = Math.max(120, Math.round(cv.clientWidth)),
		c = cv.getContext('2d'),
		X = x => ((x + MM) / (2 * MM)) * L,
		Z = X,
		poly = P => {
			c.beginPath();
			P.forEach((p, i) => (i ? c.lineTo(X(p[0]), Z(p[2])) : c.moveTo(X(p[0]), Z(p[2]))));
			c.closePath();
		};
	mappa.lato = L;
	mappa.fondo ??= fondoMappa();
	cv.width = cv.height = Math.round(L * q);
	c.setTransform(cv.width / L, 0, 0, cv.height / L, 0, 0);
	c.imageSmoothingQuality = 'high';
	c.drawImage(mappa.fondo, 0, 0, L, L);
	c.lineJoin = c.lineCap = 'round';
	const u = clamp(L / 640, 0.8, 1.25);
	// la porta
	const [gx, gz] = GATE,
		acceso = world.gate.goal > 0;
	c.lineWidth = 6 * u;
	c.strokeStyle = '#0b0d14';
	c.beginPath();
	c.moveTo(X(gx - GATE_R), Z(gz));
	c.lineTo(X(gx + GATE_R), Z(gz));
	c.stroke();
	c.lineWidth = 2.6 * u;
	c.strokeStyle = acceso ? '#19c8ff' : '#efe6d2';
	c.stroke();
	// i palazzi: grigi finche il loro animale non e capito
	for (const b of blds) {
		const P = pianta(b),
			on = b.tw.goal > 0;
		c.save();
		c.translate(2.6 * u, 3 * u);
		c.fillStyle = 'rgba(11,13,20,.55)';
		poly(P[0]);
		c.fill();
		c.restore();
		P.forEach((p, i) => {
			poly(p);
			c.fillStyle = on ? (i % 2 ? '#efe6d2' : TINTA[b.d.id] || '#9a5cff') : i % 2 ? '#8d8a92' : '#b9b4b4';
			c.fill();
			c.lineWidth = (i ? 1 : 1.9) * u;
			c.strokeStyle = '#0b0d14';
			c.stroke();
		});
	}
	// gli animali
	const R = 13.5 * u;
	mappa.punti = animaliMappa().map(a => ({ ...a, px: X(a.x), pz: Z(a.z) }));
	c.textAlign = 'center';
	for (const a of [...mappa.punti].sort((p, q) => (p.d.imp === mappa.scelta) - (q.d.imp === mappa.scelta) || p.fatto - q.fatto)) {
		const s = a.d.imp === mappa.scelta,
			r = R * (a.fatto ? 0.78 : s ? 1.22 : 1);
		c.beginPath();
		c.arc(a.px + 2 * u, a.pz + 2.4 * u, r, 0, TAU);
		c.fillStyle = 'rgba(11,13,20,.6)';
		c.fill();
		c.beginPath();
		c.arc(a.px, a.pz, r, 0, TAU);
		c.fillStyle = s ? '#f2c91b' : a.fatto ? TINTA[a.d.imp] || '#9a5cff' : '#efe6d2';
		c.fill();
		c.lineWidth = 2.6 * u;
		c.strokeStyle = '#0b0d14';
		c.stroke();
		c.save();
		c.translate(a.px, a.pz);
		c.scale((r * 1.5) / 24, (r * 1.5) / 24);
		c.translate(-12, -12);
		c.lineWidth = 1.9;
		c.fillStyle = '#0b0d14';
		c.stroke(pathOf[a.d.k][0]);
		c.fill(pathOf[a.d.k][1]);
		c.restore();
		if (mappa.meta === a.d.imp && !a.fatto) {
			c.beginPath();
			c.arc(a.px, a.pz, r + 5 * u, 0, TAU);
			c.lineWidth = 2.4 * u;
			c.strokeStyle = '#ff2a7a';
			c.stroke();
		}
	}
	// il ragazzo
	const h = hero.pos,
		a = Math.atan2(Math.cos(hero.yaw), Math.sin(hero.yaw));
	c.save();
	c.translate(X(clamp(h.x, -MM, MM)), Z(clamp(h.z, -MM, MM)));
	c.rotate(a);
	c.beginPath();
	c.moveTo(15 * u, 0);
	c.lineTo(-9 * u, 9.5 * u);
	c.lineTo(-4.5 * u, 0);
	c.lineTo(-9 * u, -9.5 * u);
	c.closePath();
	c.fillStyle = '#ff2a7a';
	c.fill();
	c.lineWidth = 3 * u;
	c.strokeStyle = '#0b0d14';
	c.stroke();
	c.lineWidth = 1;
	c.strokeStyle = '#fff';
	c.stroke();
	c.restore();
}
const ROSA = ['nord', 'nord est', 'est', 'sud est', 'sud', 'sud ovest', 'ovest', 'nord ovest'];
function testoMappa() {
	const A = mappa.punti,
		a = A.find(p => p.d.imp === mappa.scelta),
		conta = k => {
			const v = A.filter(p => p.d.k === k),
				f = v.filter(p => p.fatto).length;
			return f === v.length ? 'tutti studiati' : `${v.length - f} da studiare`;
		};
	$('mleg').innerHTML = Object.keys(SAGOMA)
		.map(
			k =>
				`<div><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${SAGOMA[k][0]}"/><path class="f" d="${SAGOMA[k][1]}"/></svg><dt>${NAMES[k]}</dt><dd>${conta(k)}</dd></div>`
		)
		.join('');
	if (a) {
		const dx = a.x - hero.pos.x,
			dz = a.z - hero.pos.z,
			m = Math.round(Math.hypot(dx, dz)),
			v = ROSA[(Math.round(Math.atan2(dx, -dz) / (Math.PI / 4)) + 8) % 8],
			n = (INN[a.d.imp] || INN.x)[0];
		$('msel').innerHTML = `<b>${NAMES[a.d.k]}</b>${a.fatto ? `Studiato: ${n}.` : `A ${m} metri, verso ${v}. Innesto da capire.`}`;
	} else $('msel').textContent = 'Tocca un animale per sapere dove sta e seguirlo.';
	$('mseg').hidden = !a || a.fatto;
	$('mseg').textContent = a && mappa.meta === a.d.imp ? 'Smetti di seguire' : 'Segui';
}
function apriMappa(v) {
	if (v === mappa.on || (v && (!game.on || game.cine || hero.dead))) return;
	mappa.on = v;
	game.paused = v;
	game.on = !v;
	$('mappa').hidden = !v;
	letGo();
	SFX.quiet(v);
	if (v) {
		if (document.pointerLockElement) document.exitPointerLock();
		const seg = mappa.meta && !has(mappa.meta) ? mappa.meta : null;
		mappa.scelta = seg;
		disegnaMappa();
		testoMappa();
		$('mx').focus({ preventScroll: true });
	} else lock();
}
function legaMappa() {
	const rif = () => {
		disegnaMappa();
		testoMappa();
	};
	$('map').onclick = () => apriMappa(true);
	$('mx').onclick = () => apriMappa(false);
	$('mcv').addEventListener('pointerdown', e => {
		const b = $('mcv').getBoundingClientRect(),
			x = ((e.clientX - b.left) / b.width) * mappa.lato,
			y = ((e.clientY - b.top) / b.height) * mappa.lato;
		let m = 34,
			s = null;
		for (const p of mappa.punti) {
			const d = Math.hypot(p.px - x, p.pz - y);
			if (d < m) {
				m = d;
				s = p.d.imp;
			}
		}
		mappa.scelta = s;
		rif();
	});
	$('mseg').onclick = () => {
		mappa.meta = mappa.meta === mappa.scelta ? null : mappa.scelta;
		if (mappa.meta) apriMappa(false);
		else rif();
	};
	addEventListener('resize', () => mappa.on && rif());
}
// ---------------------------------------------------------------- il segnale sullo schermo verso l'animale scelto
const seg = { v: false, x: 0, y: 0, m: -1, a: 0 };
function segnale() {
	const b = mappa.meta && beasts.find(q => q.imp === mappa.meta),
		e = $('meta');
	if (mappa.meta && (!b || b.studied || b.gone)) mappa.meta = null;
	const d = b ? b.dist() : 0,
		v = !!b && !b.dead && game.on && !game.cine && d > 13;
	if (v !== seg.v) {
		seg.v = v;
		e.hidden = !v;
	}
	if (!v) return;
	_v.set(b.pos.x, b.pos.y + 2.4 * b.s, b.pos.z).applyMatrix4(cam.matrixWorldInverse);
	const dietro = _v.z > -0.5,
		vx = _v.x,
		vy = _v.y;
	_v.applyMatrix4(cam.projectionMatrix);
	let x = dietro ? Math.sign(vx || 1) * 2 : _v.x,
		y = dietro ? clamp(vy * 0.02, -0.5, 0.3) : _v.y;
	const fuori = dietro || Math.abs(x) > 0.86 || y > 0.66 || y < -0.62;
	const px = Math.round((clamp(x, -0.86, 0.86) * 0.5 + 0.5) * innerWidth),
		py = Math.round((-clamp(y, -0.62, 0.66) * 0.5 + 0.5) * innerHeight),
		m = Math.round(d),
		a = fuori ? Math.round(Math.atan2(-(y - clamp(y, -0.62, 0.66)) * innerHeight, (x - clamp(x, -0.86, 0.86)) * innerWidth) * 57.3) : 90;
	if (px !== seg.x || py !== seg.y) {
		seg.x = px;
		seg.y = py;
		e.style.transform = `translate(${px}px,${py}px) translate(-50%,-50%)`;
	}
	if (a !== seg.a) {
		seg.a = a;
		e.firstElementChild.style.transform = `rotate(${a}deg)`;
	}
	if (m !== seg.m) {
		seg.m = m;
		e.lastElementChild.textContent = `${m} m`;
	}
}
