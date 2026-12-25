'use strict';
// Regole, comandi, combattimento, innesti, telecamera, schermate.

const $ = i => document.getElementById(i);
const ICON = {
	morsa: '<path d="M4 12h5l3-6 7-1-4 5M9 12l3 6 7 1-4-5"/>',
	dardo: '<path d="M3 21 15 9M11 5l8-1-1 8zM4 14l-1 7 7-1"/>',
	onda: '<path d="M12 12h.01M8 8a6 6 0 0 0 0 8M16 8a6 6 0 0 1 0 8M5 4a11 11 0 0 0 0 16M19 4a11 11 0 0 1 0 16"/>',
	molla: '<path d="M4 6h8M4 12h12M4 18h8M14 5l7 7-7 7"/>',
	ali: '<path d="M12 17C10 9 6 6 2 5c1 5 3 8 7 9M12 17c2-8 6-11 10-12-1 5-3 8-7 9M12 14v6"/>',
	occhio: '<path d="M2 12c5-8 15-8 20 0-5 8-15 8-20 0z"/><circle cx="12" cy="12" r="3.2"/>',
	lama: '<path d="M4 20l4-4M6 14l4 4M9 15 19 3l2 2L11 17"/>',
	salto: '<path d="M12 19V5M6 11l6-6 6 6"/>',
	tavola: '<path d="M2 8c1 4 3 5 6 5h8c3 0 5-1 6-5"/><circle cx="8" cy="17" r="1.6"/><circle cx="16" cy="17" r="1.6"/>',
	schiva: '<path d="M4 6h8M4 12h12M4 18h8M14 5l7 7-7 7"/>',
	derapa: '<path d="M4 20c1-9 6-14 15-15M13 2l7 3-4 6M10 21c1-4 3-7 6-8M16 21c.4-1.6 1.2-2.8 2.6-3.6"/>'
};
const ICO = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;
const SIX = ['morsa', 'dardo', 'onda', 'molla', 'ali', 'occhio'];
const INN = {
	// testi provvisori: nome, descrizione, uso su computer, uso su telefono
	morsa: [
		'La morsa',
		'Due ganasce e un pistone. Servivano a tenere fermo il metallo mentre altri lo piegavano.',
		'Colpo pesante: tieni premuto il clic, poi lascia.',
		'Colpo pesante: tieni premuta la lama, poi lascia.'
	],
	dardo: [
		'Il pungiglione',
		'Una canna cava che raccoglie luce. Un tempo saldava le giunture dei palazzi.',
		'Dardo: premi Q per colpire da lontano.',
		'Dardo: tocca il nuovo pulsante per colpire da lontano.'
	],
	onda: [
		'Il sonaglio',
		"Anelli che vibrano uno contro l'altro. Avvisavano la città quando arrivava la tempesta.",
		'Onda: premi R per respingere e stordire chi ti sta intorno.',
		'Onda: tocca il nuovo pulsante per respingere e stordire chi ti sta intorno.'
	],
	molla: [
		'La spina a molla',
		'Vertebre che si caricano a ogni passo. Reggevano il peso di macchine enormi.',
		'Scatto: la schivata (Maiusc) va più lontano e ferisce chi attraversi.',
		'Scatto: la schivata va più lontano e ferisce chi attraversi.'
	],
	ali: [
		"L'ala di lamiera",
		"Penne sottili, ancora affilate. Portavano i messaggi da una torre all'altra.",
		'Planata: in aria tieni premuto Spazio.',
		'Planata: in aria tieni premuta la freccia in su.'
	],
	occhio: [
		"L'occhio",
		'Una lente che cerca da sola ciò che è vivo. Qualcuno la usava per non perdersi.',
		'Vista: colonne di luce segnano gli animali rimasti e la porta.',
		'Vista: colonne di luce segnano gli animali rimasti e la porta.'
	],
	x: [
		'Pezzi già noti',
		'Li riconosci al tatto. Li smonti e li monti sulla lama.',
		'Lama rinforzata: i tuoi colpi fanno più male.',
		'Lama rinforzata: i tuoi colpi fanno più male.'
	]
};
const NAMES = { scorpione: 'Scorpione', serpente: 'Serpente a sonagli', aquila: 'Aquila' };
const HOW = {
	pc: [
		['Muoviti', 'W A S D'],
		['Guarda', 'mouse o frecce'],
		['Attacca', 'clic o J'],
		['Salta', 'Spazio'],
		['Schiva', 'Maiusc'],
		['Tavola', 'F'],
		['Studia', 'tieni E'],
		['Mappa', 'Tab'],
		['Pausa', 'Esc'],
		['In tavola, salto alto', 'tieni Spazio e lascia'],
		['Derapata e scatto', 'tieni Maiusc in curva'],
		['Acrobazie', 'tieni Maiusc in aria']
	],
	tc: [
		['Muoviti', 'pollice a sinistra'],
		['Guarda', 'trascina a destra'],
		['Attacca', 'lama'],
		['Tavola', 'pulsante sopra la lama'],
		['Salta', 'freccia in su'],
		['Schiva', 'freccia di lato'],
		['Mappa', 'in alto a destra'],
		['In tavola, salto alto', 'tieni la freccia in su e lascia'],
		['Derapata e scatto', 'tieni la freccia curva'],
		['Acrobazie', 'freccia curva in aria']
	]
};

const game = {
	on: false,
	calm: true,
	t: 0,
	play: 0,
	done: [],
	freeze: 0,
	sh: 0,
	waves: [],
	darts: [],
	beams: [],
	cine: null,
	hint: 0,
	hints: {},
	won: false,
	q: 1,
	charge: 0,
	poi: [], // cose che succedono tra poco, vedi poi()
	lost: false // la scheda grafica non risponde
};
const has = k => game.done.includes(k);
// Tra s secondi di gioco: si ferma in pausa e sparisce quando si ricomincia. Con libero aspetta anche che non ci sia altro in primo piano.
const poi = (s, f, libero) => game.poi.push({ s, f, libero });
function stepPoi(dt) {
	for (const q of game.poi) q.s -= dt;
	const i = game.poi.findIndex(q => q.s <= 0 && (!q.libero || (game.on && !game.cine)));
	if (i >= 0) game.poi.splice(i, 1)[0].f();
}
const inp = {
	mx: 0,
	my: 0,
	look: [0, 0],
	lookT: -9,
	k: {},
	jump: false,
	jumpQ: 0,
	atkQ: 0,
	atkH: false,
	dodgeQ: 0,
	dodgeH: false,
	dodgeT: -9,
	studyH: false,
	mouse: null, // tasto premuto senza puntatore bloccato: dove, quanto si e mosso
	touch: matchMedia('(pointer:coarse)').matches
};
const camS = { yaw: Math.PI, pitch: 0.16, d: 5.4, pos: new THREE.Vector3(), tgt: new THREE.Vector3(), fov: 58, init: false };
let R, cam;

// ---------------------------------------------------------------- salvataggio nel browser di chi gioca
const KEY = 'mare-di-sabbia-2';
const save = () => {
	const p = hero.pos;
	remember(
		KEY,
		JSON.stringify({
			done: game.done,
			play: Math.round(game.play),
			won: game.won,
			x: p.x,
			y: p.y,
			z: p.z,
			it: items.filter(i => i.got).map(i => i.key),
			t: Math.round(clock.t)
		})
	);
};
// Un salvataggio puo essere vecchio, rovinato o scritto a mano: si tiene solo quello che ha senso.
function loadSave() {
	const s = { done: [], it: [], play: 0, won: false, t: null, p: null };
	try {
		const q = JSON.parse(localStorage.getItem(KEY)) || {},
			num = (v, a, b) => typeof v === 'number' && v >= a && v <= b;
		if (Array.isArray(q.done)) s.done = DENS.map(d => d.imp).filter(k => q.done.includes(k));
		if (Array.isArray(q.it)) s.it = q.it;
		if (num(q.play, 0, 1e9)) s.play = q.play;
		s.won = q.won === true;
		if (num(q.t, 0, clock.day + clock.night)) s.t = q.t;
		if (num(q.x, -EDGE, EDGE) && num(q.z, -EDGE, EDGE)) s.p = [q.x, num(q.y, -100, 500) ? q.y : null, q.z];
	} catch (e) {}
	return s;
}
const remember = (k, v) => {
	try {
		localStorage.setItem(k, v);
	} catch (e) {}
};
const wipe = () => {
	try {
		localStorage.removeItem(KEY);
	} catch (e) {}
};

// ---------------------------------------------------------------- messaggi
let msgT = 0;
function say(s, d = 4) {
	$('msg').textContent = s;
	$('msg').classList.add('on');
	msgT = d;
}
function hintOnce(k, pc, tc, d = 5) {
	// pc: testo per tastiera e mouse; tc: per lo schermo tattile, se diverso
	if (game.hints[k]) return;
	game.hints[k] = 1;
	say((inp.touch && tc) || pc, d);
}

// ---------------------------------------------------------------- colpi
const calmo = matchMedia('(prefers-reduced-motion:reduce)'); // chi ha chiesto meno movimento
game.shake = k => (game.sh = Math.max(game.sh, calmo.matches ? k * 0.2 : k));
const flash = (id, a, ms) => {
	const e = $(id);
	e.style.transition = 'none';
	e.style.opacity = a;
	requestAnimationFrame(() => {
		e.style.transition = `opacity ${ms}ms`;
		e.style.opacity = 0;
	});
};
game.hurtHero = (n, dir, o = {}) => {
	const h = hero;
	if (h.dead || h.inv > 0 || h.dodge > 0 || game.cine || !game.on) return;
	h.hp -= n;
	h.inv = 0.75;
	h.hurt = 0.28;
	h.atk = null;
	h.study = 0;
	h.calmT = 0;
	const p = o.heavy ? 7.5 : 4.5;
	h.vel.x += Math.sin(dir) * p;
	h.vel.z += Math.cos(dir) * p;
	if (h.ground) {
		h.vel.y = 2.4;
		h.ground = false;
		h.airT = 0.2;
	}
	game.shake(0.28);
	flash('red', 0.8, 500);
	SFX.hurt();
	if (o.heavy) game.freeze = 0.05;
	burst(h.pos.x, h.pos.y + 1, h.pos.z, 8, 4, 0.09, 0.4, 2, 10);
	if (h.hp <= 0) {
		h.hp = 0;
		h.dead = 0.001;
		h.board = false;
		rideReset();
		SFX.die();
		game.respawn = 3.2;
		say('La sabbia ti chiude gli occhi.', 3);
	}
};
function gapTo(b, x, z) {
	// distanza orizzontale dal corpo dell'animale
	if (b.kind === 'serpente') {
		let m = 1e9;
		for (let k = 0; k < 40; k += 2) m = Math.min(m, Math.hypot(b.P[k][0] - x, b.P[k][2] - z));
		return m - 0.2;
	}
	if (b.kind === 'aquila') return Math.hypot(b.pos.x - x, b.pos.z - z) - 0.75 * b.s;
	const f = [Math.sin(b.yaw), Math.cos(b.yaw)];
	let m = 1e9;
	for (const k of [-1.1, -0.3, 0.5, 1.5]) m = Math.min(m, Math.hypot(b.pos.x + f[0] * k * b.s - x, b.pos.z + f[1] * k * b.s - z));
	return m - 0.62 * b.s;
}
const power = () => 1 + 0.16 * game.done.filter(k => k[0] === 'x').length + 0.1 * (hero.lv || 0);
function nearest(max, cone) {
	let r = null,
		m = max;
	for (const b of beasts)
		if (!b.dead && !b.gone) {
			const d = gapTo(b, hero.pos.x, hero.pos.z),
				a = Math.abs(angDiff(hero.yaw, Math.atan2(b.pos.x - hero.pos.x, b.pos.z - hero.pos.z)));
			if (d < m && (!cone || a < cone || d < 1.4)) {
				m = d;
				r = b;
			}
		}
	return r;
}
function strike(type) {
	const h = hero;
	h.atk = { type, t: 0, dur: [0.4, 0.4, 0.54, 0.8, 0.3][type], hit: false };
	h.fight = 5;
	const b = nearest(5.5, h.board ? 9 : 2.2);
	if (b && !h.board) {
		h.yaw = Math.atan2(b.core()[0] - h.pos.x, b.core()[2] - h.pos.z);
		const g = gapTo(b, h.pos.x, h.pos.z);
		if (type < 4 && g > 0.9) {
			const p = Math.min(5.2, g * 2.6);
			h.vel.x += Math.sin(h.yaw) * p;
			h.vel.z += Math.cos(h.yaw) * p;
		}
	}
	if (type < 4) SFX.swing(type > 1);
}
function resolveHit() {
	const h = hero,
		a = h.atk,
		R_ = [1.75, 1.75, 1.95, 2.55][a.type] + 0.1 * (h.lv || 0) + (h.board ? 0.8 : 0),
		D = [12, 12, 20, 44][a.type] * power();
	let any = false;
	for (const b of beasts)
		if (!b.dead && !b.gone) {
			const c = b.core(),
				dir = Math.atan2(c[0] - h.pos.x, c[2] - h.pos.z);
			if (
				gapTo(b, h.pos.x, h.pos.z) < R_ &&
				(h.board || Math.abs(angDiff(h.yaw, dir)) < 1.45) &&
				b.hurt(D * (h.board ? 1.3 : 1), dir, { big: a.type > 1, push: a.type > 1 ? 4.5 : 2, stun: a.type === 3 ? 1.1 : 0 })
			)
				any = true;
		}
	if (any) {
		game.freeze = a.type > 1 ? 0.085 : 0.045;
		game.shake(a.type > 1 ? 0.24 : 0.1);
		if (a.type > 1) flash('lines', 0.9, 260);
	}
	if (a.type === 3) {
		const x = h.pos.x + Math.sin(h.yaw) * 1.7,
			z = h.pos.z + Math.cos(h.yaw) * 1.7;
		burst(x, groundAt(x, z) + 0.1, z, 16, 4.5, 1.3, 0.9, 0);
		stamp(x, z, 1, 1, 0, 0.8, 0.7);
		SFX.slam();
		game.shake(0.25);
	}
}
game.onDefeat = b => {
	game.freeze = 0.16;
	game.shake(0.4);
	flash('lines', 1, 420);
	b.fallT = 0;
	poi(0.9, () =>
		hintOnce(
			'study',
			'Avvicinati e tieni premuto E per studiare il suo innesto.',
			'Avvicinati e tieni premuto Studia per capire il suo innesto.',
			6
		)
	);
};

// dardi e onde: li usano loro, poi li usi tu
let dartG, dartM, waveMat;
const wavePool = [];
function dartGeo() {
	const t = new Tech();
	t.slab(
		[
			[-0.3, 0],
			[-0.05, -0.06],
			[0.42, 0],
			[-0.05, 0.06]
		],
		[0, 0, 0],
		[0, 0, 1],
		[1, 0, 0],
		[0, 1, 0],
		0.05,
		[0.1, 0.02, 0.05],
		em(MAG, 8),
		0.2
	);
	t.slab(
		[
			[-0.3, 0],
			[-0.05, -0.06],
			[0.42, 0],
			[-0.05, 0.06]
		],
		[0, 0, 0],
		[0, 0, 1],
		[0, 1, 0],
		[1, 0, 0],
		0.05,
		WHI,
		NOEM,
		0.2
	);
	return t.geometry();
}
game.dart = (p, target, own) => {
	const forte = own && own.sfera, // il cannone degli scorpioni: palla di plasma, non una scheggia
		m = forte ? saetta(own) : new THREE.Mesh(dartG, dartM);
	m.position.set(...p);
	const g = target ? target.core() : [hero.pos.x + hero.vel.x * 0.25, hero.pos.y + 0.95, hero.pos.z + hero.vel.z * 0.25],
		d = nrm(sub(g, p));
	world.scene.add(m);
	game.darts.push({ m, d, own, target, forte, sp: own ? 17 : 36, l: 1.8 });
	SFX[forte ? 'sparo' : 'dart']();
};
function waveMesh() {
	const n = 72,
		g = new THREE.BufferGeometry(),
		u = new Float32Array(n * 2 + 2),
		ix = [];
	for (let i = 0; i <= n; i++) {
		u[i * 2 + 1] = 1;
		if (i < n) ix.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2);
	}
	g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 2 * 3 + 6), 3));
	g.setAttribute('aV', new THREE.BufferAttribute(u, 1));
	g.setIndex(ix);
	const m = new THREE.Mesh(g, waveMat.clone());
	m.frustumCulled = false;
	m.renderOrder = 62;
	world.scene.add(m);
	return m;
}
game.wave = (x, z, own, max) => {
	const m = wavePool.pop() || waveMesh();
	m.visible = true;
	game.waves.push({ m, x, z, own, max, r: 0.4, hit: new Set() });
};
const waveOff = w => {
	w.m.visible = false;
	wavePool.push(w.m);
};
function stepShots(dt) {
	for (const w of game.waves) {
		w.r += dt * (w.own ? 9.5 : 14);
		const n = 72,
			a = w.m.geometry.attributes.position.array,
			k = 1 - w.r / w.max;
		for (let i = 0; i <= n; i++) {
			const g = (i / n) * TAU,
				c = Math.sin(g),
				s = Math.cos(g),
				x0 = w.x + c * (w.r - 0.9),
				z0 = w.z + s * (w.r - 0.9),
				x1 = w.x + c * w.r,
				z1 = w.z + s * w.r;
			a.set([x0, groundAt(x0, z0) + 0.06, z0, x1, groundAt(x1, z1) + 0.55 * Math.min(1, k * 2 + 0.15), z1], i * 6);
		}
		w.m.geometry.attributes.position.needsUpdate = true;
		w.m.material.uniforms.uK.value = k;
		if (w.own) {
			const d = Math.hypot(hero.pos.x - w.x, hero.pos.z - w.z);
			if (!w.hit.has(0) && Math.abs(d - w.r) < 0.55) {
				w.hit.add(0);
				if (hero.pos.y - groundAt(hero.pos.x, hero.pos.z) < 0.42)
					game.hurtHero(14, Math.atan2(hero.pos.x - w.x, hero.pos.z - w.z));
			}
		} else
			for (const b of beasts)
				if (!b.dead && !b.gone && !w.hit.has(b) && gapTo(b, w.x, w.z) < w.r) {
					w.hit.add(b);
					if (b.kind === 'aquila' && b.alt < 9) {
						b.high = false;
						if (b.alt > 1) b.set('down');
					}
					b.hurt(10 * power(), Math.atan2(b.pos.x - w.x, b.pos.z - w.z), { push: 7, stun: 1.7, big: true });
				}
	}
	game.waves = game.waves.filter(w => {
		if (w.r < w.max) return true;
		waveOff(w);
		return false;
	});
	for (const d of game.darts) {
		d.l -= dt;
		const p = d.m.position;
		if (d.target && !d.target.dead) {
			const g = nrm(sub(d.target.core(), [p.x, p.y, p.z]));
			d.d = nrm(mix3(d.d, g, 1 - Math.exp(-9 * dt)));
		}
		p.x += d.d[0] * d.sp * dt;
		p.y += d.d[1] * d.sp * dt;
		p.z += d.d[2] * d.sp * dt;
		d.m.lookAt(p.x + d.d[0], p.y + d.d[1], p.z + d.d[2]);
		if (d.forte) saettaVola(d, dt);
		else puff(p.x, p.y, p.z, 0, 0, 0, 0.1, 0.28, 2);
		if (d.own) {
			if (Math.hypot(p.x - hero.pos.x, p.y - hero.pos.y - 0.95, p.z - hero.pos.z) < 0.75) {
				game.hurtHero(13, Math.atan2(d.d[0], d.d[2]));
				d.l = 0;
			}
		} else
			for (const b of beasts)
				if (!b.dead && !b.gone && len(sub(b.core(), [p.x, p.y, p.z])) < 1.15 * b.s) {
					const hi = b.high;
					b.high = false;
					b.hurt(15 * power(), Math.atan2(d.d[0], d.d[2]), { push: 1 });
					b.high = hi;
					if (b.kind === 'aquila' && !b.dead) {
						b.dc = (b.dc || 0) + 1;
						if (b.dc % 3 === 0) b.set('down');
					}
					d.l = 0;
					break;
				}
		if (p.y < groundAt(p.x, p.z)) d.l = 0;
		if (d.l <= 0) d.forte ? saettaFine(d) : burst(p.x, p.y, p.z, 7, 3, 0.09, 0.35, 2, 6);
	}
	stepLampi(dt);
	game.darts = game.darts.filter(d => {
		if (d.l > 0) return true;
		world.scene.remove(d.m);
		return false;
	});
}

// ---------------------------------------------------------------- il ragazzo si muove
function surfAt(x, y, z, up = 0.65) {
	const b = { y: groundAt(x, z), n: null, k: 'sabbia', l: null };
	rockDown(x, y + up, z, b);
	bldDown(x, y + up, z, b);
	if (!b.n) b.n = groundN(x, z, 0.7);
	return b;
}
function lowEdge(h, p, hit) {
	// sotto la parte bassa di una rampa non si passa: ci si scorre accanto. Chi c'e gia puo solo andare verso l'alto
	if (h.surf && h.surf.k === 'piano' && h.surf.n[1] < 0.99) return; // sulla rampa si sale comunque: i piani hanno varchi stretti
	const H = h.board ? 1.35 : 1.6,
		low = bldLow(...p, H);
	if (!low) return;
	const now = bldLow(h.pos.x, h.pos.y, h.pos.z, H);
	if (now && low.t >= now.t - 1e-3) return;
	const n = low.n,
		dx = p[0] - h.pos.x,
		dz = p[2] - h.pos.z,
		v = dx * n[0] + dz * n[2];
	p[0] = h.pos.x + dx - n[0] * v;
	p[2] = h.pos.z + dz - n[2] * v;
	const q = bldLow(...p, H);
	if (v >= 0 || (q && !(now && q.t >= now.t - 1e-3))) {
		p[0] = h.pos.x;
		p[2] = h.pos.z;
	}
	hit.push(v < 0 ? n : nrm([-dx, 0, -dz]));
}
const freeAt = (x, y, z) => {
	// ci si sta in piedi e ci si muove?
	if (rockIn(x, y + 0.9, z) || bldLow(x, y, z, 1.7)) return false;
	const p = [x, y, z];
	for (const k of [0.62, 1.35]) {
		const q = [p[0], y + k, p[2]];
		rockPush(q, 0.4);
		p[0] = q[0];
		p[2] = q[2];
	}
	bldPush(p, 1.7, 0.36);
	return Math.hypot(p[0] - x, p[2] - z) < 0.05;
};
function libera(p) {
	// porta p nel punto libero piu vicino: serve a chi riprende una partita salvata in un posto scomodo
	for (let i = 0; i < 260; i++) {
		const a = i * 2.39996,
			d = 1.1 * Math.sqrt(i),
			x = clamp(p.x + Math.cos(a) * d, -EDGE + 14, EDGE - 14),
			z = clamp(p.z + Math.sin(a) * d, -EDGE + 14, EDGE - 14);
		for (const y0 of p.y > groundAt(x, z) + 0.3 ? [p.y, groundAt(x, z)] : [groundAt(x, z)]) {
			const y = surfAt(x, y0, z, 0.8).y;
			if (Math.abs(y - y0) < 1.2 && freeAt(x, y, z)) return p.set(x, y, z);
		}
	}
	return p.set(START[0], groundAt(...START), START[1]);
}
function slide(h, dt) {
	// avanza a piccoli passi e scivola lungo roccia e muri
	const dx = h.vel.x * dt,
		dz = h.vel.z * dt,
		n = clamp(Math.ceil(Math.hypot(dx, dz) / 0.28), 1, 12),
		hit = [];
	for (let i = 0; i < n; i++) {
		const p = [h.pos.x + dx / n, h.pos.y, h.pos.z + dz / n];
		for (const y of [0.62, 1.35]) {
			const q = [p[0], p[1] + y, p[2]];
			rockPush(q, 0.4, hit);
			p[0] = q[0];
			p[2] = q[2];
		}
		bldPush(p, 1.7, 0.36, hit);
		lowEdge(h, p, hit);
		h.pos.x = p[0];
		h.pos.z = p[2];
		if (h.board && h.ground) {
			const s = surfAt(h.pos.x, h.pos.y, h.pos.z, 0.9);
			if (s.y > h.pos.y) h.pos.y = s.y;
		}
	}
	if (h.board) {
		rideHit(h, hit);
		return;
	}
	for (const m of hit) {
		const v = h.vel.x * m[0] + h.vel.z * m[2];
		if (v < 0) {
			h.vel.x -= m[0] * v;
			h.vel.z -= m[2] * v;
		}
	}
}
const inBld = (x, y, z) => {
	for (const b of blds) {
		if (farB(b, x, z, 4)) continue;
		const p = b.L(x, y, z);
		if (p[1] > -2 && p[1] < b.d.h + 4 && (b.inside(p[0], p[2]) || (b.far && p[1] > 50 && Math.hypot(p[0], p[2]) < 31))) return b;
	}
	return null;
};
hero.onStep = (x, run) => {
	const h = hero;
	if (h.surf && h.surf.k !== 'sabbia') {
		SFX.step(run);
		return;
	}
	const c = Math.cos(h.yaw),
		s = Math.sin(h.yaw),
		px = h.pos.x + c * 0.1 * x + s * 0.15,
		pz = h.pos.z - s * 0.1 * x + c * 0.15;
	stamp(px, pz, 0.11, 0.21, h.yaw, 1, 0.8);
	SFX.step(run);
	if (run > 0.4) puff(px, h.pos.y + 0.06, pz, -h.vel.x * 0.08, 0.5, -h.vel.z * 0.08, 0.7, 0.55);
};
function setBoard(on) {
	const h = hero;
	if (h.board === on || h.dead) return;
	h.board = on;
	h.study = 0;
	SFX.board(on);
	rideReset();
	padRide(on);
	if (on) {
		h.lean = 0;
		if (!h.ground) {
			ride.t0 = game.t;
			ride.from = [h.pos.x, h.pos.z];
		}
		h.dir = Math.hypot(h.vel.x, h.vel.z) > 1 ? Math.atan2(h.vel.x, h.vel.z) : h.yaw;
		const p = Math.max(Math.hypot(h.vel.x, h.vel.z), 7);
		h.vel.x = Math.sin(h.dir) * p;
		h.vel.z = Math.cos(h.dir) * p;
		burst(h.pos.x, h.pos.y + 0.1, h.pos.z, 8, 2.5, 0.9, 0.7, 0);
		hintOnce(
			'ride',
			'Scendi lungo le dune per prendere velocità. Tieni premuto Spazio e lascialo sulla cresta per saltare più in alto.',
			'Scendi lungo le dune per prendere velocità. Tieni premuta la freccia in su e lasciala sulla cresta per saltare più in alto.',
			6.5
		);
	}
}
function moveHero(dt) {
	const h = hero;
	h.inv = Math.max(0, h.inv - dt);
	h.hurt = Math.max(0, h.hurt - dt);
	h.fight = Math.max(0, (h.fight || 0) - dt);
	h.calmT = (h.calmT || 0) + dt;
	h.dash = Math.max(0, (h.dash || 0) - dt);
	h.dartC = Math.max(0, (h.dartC || 0) - dt);
	h.waveC = Math.max(0, (h.waveC || 0) - dt);
	h.dodgeC = Math.max(0, (h.dodgeC || 0) - dt);
	inp.atkQ -= dt;
	inp.jumpQ -= dt;
	inp.dodgeQ -= dt;
	if (h.calmT > 5 && h.hp < h.max && !h.dead) h.hp = Math.min(h.max, h.hp + 7 * dt);
	if (h.dead) {
		h.dead += dt;
		h.vel.x *= 0.9;
		h.vel.z *= 0.9;
	}
	let mx = inp.mx,
		my = inp.my;
	const m = Math.min(1, Math.hypot(mx, my)),
		ctl = game.on && !game.cine && !h.dead && h.hurt <= 0;
	if (!ctl) mx = my = 0;
	const wa = camS.yaw + Math.atan2(-mx, my),
		mv = ctl ? m : 0,
		sf = surfAt(h.pos.x, h.pos.y, h.pos.z),
		g = sf.y,
		N = sf.n;
	h.surf = sf;
	h.indoor = inBld(h.pos.x, h.pos.y + 1, h.pos.z);
	// attacchi
	if (ctl && game.on) {
		if (inp.atkH && !h.atk) {
			game.charge += dt;
		}
		if (!inp.atkH) {
			if (game.charge > 0.42 && has('morsa') && !h.atk) {
				strike(3);
			}
			game.charge = 0;
		}
		if (inp.atkQ > 0) {
			const a = h.atk;
			if (!a) {
				strike(h.combo && h.comboT > 0 ? h.combo : 0);
				inp.atkQ = 0;
			} else if (a.type < 2 && a.t / a.dur > 0.62) {
				strike(a.type + 1);
				inp.atkQ = 0;
			}
		}
		if (inp.dodgeQ > 0 && h.dodgeC <= 0 && !h.board) {
			inp.dodgeQ = 0;
			const l = has('molla');
			h.dodge = l ? 0.34 : 0.38;
			h.dodgeC = l ? 0.62 : 0.72;
			h.atk = null;
			h.study = 0;
			h.dd = mv > 0.1 ? wa : h.yaw;
			h.yaw = h.dd;
			h.dsp = l ? 17 : 9.5;
			h.dh = new Set();
			SFX.dodge();
			burst(h.pos.x, h.pos.y + 0.1, h.pos.z, l ? 12 : 5, 2.5, 1, 0.6, 0);
		}
	}
	h.comboT = (h.comboT || 0) - dt;
	if (h.atk) {
		const a = h.atk;
		a.t += dt;
		const u = a.t / a.dur;
		if (!a.hit && a.type < 4 && u > [0.4, 0.38, 0.48, 0.6][a.type]) {
			a.hit = true;
			resolveHit();
		}
		if (u >= 1) {
			h.combo = a.type < 2 ? a.type + 1 : 0;
			h.comboT = 0.45;
			h.atk = null;
		}
	}
	if (h.board) {
		rideMove(h, dt, ctl, mv, wa, sf);
		return;
	}
	if (h.dodge > 0) {
		h.dodge -= dt;
		const k = h.dsp * (0.35 + (0.65 * h.dodge) / 0.38);
		h.vel.x = Math.sin(h.dd) * k;
		h.vel.z = Math.cos(h.dd) * k;
		if (has('molla')) {
			for (const b of beasts)
				if (!b.dead && !b.gone && !b.high && !h.dh.has(b) && gapTo(b, h.pos.x, h.pos.z) < 0.6) {
					h.dh.add(b);
					b.hurt(16 * power(), h.dd, { push: 1.5 });
					game.freeze = 0.04;
				}
			puff(h.pos.x, h.pos.y + 0.9, h.pos.z, 0, 0, 0, 0.12, 0.3, 2);
		}
	} else if (h.ground || h.airT < 0.1) {
		const run = m > 0.82,
			sp =
				mv *
				(run ? 6.5 : 3.6) *
				(h.atk ? 0.25 : h.study > 0 ? 0 : 1) *
				(1 - 0.28 * clamp(-(N[0] * Math.sin(wa) + N[2] * Math.cos(wa)) * 1.6, 0, 1)),
			k = 1 - Math.exp(-(h.atk ? 6 : 11) * dt);
		h.vel.x = lerp(h.vel.x, Math.sin(wa) * sp, k);
		h.vel.z = lerp(h.vel.z, Math.cos(wa) * sp, k);
		if (mv > 0.1 && !h.atk && !h.study) h.yaw += angDiff(h.yaw, wa) * (1 - Math.exp(-13 * dt));
	} else {
		const k = 1 - Math.exp(-(h.glide ? 1.9 : 1.6) * dt),
			sp = h.glide ? 11 : 6.5;
		if (mv > 0.1) {
			h.vel.x = lerp(h.vel.x, Math.sin(wa) * sp * mv, k);
			h.vel.z = lerp(h.vel.z, Math.cos(wa) * sp * mv, k);
			h.yaw += angDiff(h.yaw, wa) * (1 - Math.exp(-6 * dt));
		}
	}
	// salto, planata, terra
	if (ctl && inp.jumpQ > 0 && (h.ground || h.airT < 0.12) && !h.atk) {
		inp.jumpQ = 0;
		h.vel.y = 7.2 + Math.max(0, h.gv || 0) * 0.8;
		h.ground = false;
		h.airT = 0.2;
		SFX.jump();
		burst(h.pos.x, h.pos.y + 0.1, h.pos.z, 6, 2, 0.9, 0.6, 0);
	}
	h.glide = !h.ground && has('ali') && inp.jump && h.vel.y < 1.2 && ctl;
	if (!h.ground) {
		h.airT = (h.airT || 0) + dt;
		h.vel.y -= (h.glide ? 4 : 17.5) * dt;
		if (h.glide) h.vel.y = Math.max(h.vel.y, -1.9);
	}
	slide(h, dt);
	for (const b of beasts)
		if (!b.gone && !b.dead && !b.high && h.dodge <= 0 && b.kind !== 'serpente') {
			const c = gapTo(b, h.pos.x, h.pos.z);
			if (c < 0.25) {
				const a = Math.atan2(h.pos.x - b.pos.x, h.pos.z - b.pos.z),
					k = (0.25 - c) * 8 * dt;
				h.pos.x += Math.sin(a) * k * 2;
				h.pos.z += Math.cos(a) * k * 2;
			}
		}
	stayIn(h);
	const s1 = surfAt(h.pos.x, h.pos.y, h.pos.z, 0.65),
		g1 = s1.y,
		gv = (g1 - g) / Math.max(dt, 1e-4);
	if (h.ground && g1 < h.pos.y - (s1.l || sf.l ? 2.2 : 0.45 + Math.hypot(h.vel.x, h.vel.z) * dt * 1.1)) {
		h.ground = false;
		h.airT = 0.13;
		h.vel.y = -1;
	}
	if (h.ground) {
		h.pos.y = g1;
		h.vel.y = 0;
		h.gv = lerp(h.gv || 0, gv, 0.5);
	}
	if (!h.ground) bump(h, dt);
	if (!h.ground) {
		h.pos.y += h.vel.y * dt;
		if (h.pos.y <= g1) {
			const v = -h.vel.y;
			h.pos.y = g1;
			h.ground = true;
			h.airT = 0;
			h.vel.y = 0;
			h.gv = gv;
			h.land = clamp(v / 12, 0, 1);
			SFX.land(h.land);
			if (v > 4 && s1.k === 'sabbia') {
				burst(h.pos.x, g1 + 0.1, h.pos.z, (6 + v) | 0, 1.5 + v * 0.22, 1.1, 0.8, 0);
				stamp(h.pos.x, h.pos.z, 0.4, 0.4, 0, 0.7, 0.7);
			}
			if (v > 9) game.shake(0.12);
		}
	} else h.airT = 0;
}
function bump(h, dt) {
	// testata contro un soffitto: si smette di salire
	const { x, y, z } = h.pos,
		up = 1.85 + h.vel.y * dt;
	if (h.vel.y > 0 && (bldCeil(x, y + 1, y + up, z) || rockRay([x, y + 1, z], [x, y + up, z]) < 1)) h.vel.y = 0;
}
let edT = 0;
function stayIn(h) {
	// il bordo del mondo
	if (Math.max(Math.abs(h.pos.x), Math.abs(h.pos.z)) <= EDGE - 12) return;
	h.pos.x = clamp(h.pos.x, -EDGE, EDGE);
	h.pos.z = clamp(h.pos.z, -EDGE, EDGE);
	if (game.on && game.t - edT > 7) {
		edT = game.t;
		say('Oltre queste montagne, per ora, non si passa.', 3.5);
	}
}

// ---------------------------------------------------------------- studiare un innesto
function stepStudy(dt) {
	const h = hero;
	let b = null,
		m = 3.6;
	if (game.on && !game.cine && !h.dead && h.ground) {
		for (const q of beasts)
			if (q.dead > 0.7 && !q.studied) {
				const c = q.core(),
					i = q.implantPos(),
					d = Math.min(Math.hypot(c[0] - h.pos.x, c[2] - h.pos.z), Math.hypot(i[0] - h.pos.x, i[2] - h.pos.z));
				if (d < m) {
					m = d;
					b = q;
				}
			}
		if (!b) {
			m = 2.8; // con 2.4 il nucleo dei gradoni, sopra la sua pedana, restava fuori portata per due centimetri
			for (const q of items)
				if (!q.got) {
					const d = Math.hypot(q.p[0] - h.pos.x, q.p[1] - h.pos.y - 1, q.p[2] - h.pos.z);
					if (d < m) {
						m = d;
						b = q;
					}
				}
		}
	}
	const s = $('stu'),
		it = b && b.t && b.p && !b.core,
		T = it ? 0.9 : 1.7,
		at = () => (it ? b.p : b.implantPos()),
		w = it && b.t === 'nucleo' ? 'Riaccendi' : 'Studia';
	s.style.display = b ? 'flex' : 'none';
	if (b) s.lastElementChild.textContent = inp.touch ? w : w + ' (tieni E)';
	game.stu = b && !it ? b : null;
	if (b && inp.studyH) {
		if (h.board) setBoard(false);
		if (!h.study) h.study = 0.001;
		const o = h.study;
		h.study += dt;
		h.vel.x *= 0.7;
		h.vel.z *= 0.7;
		const i = at();
		h.yaw += angDiff(h.yaw, Math.atan2(i[0] - h.pos.x, i[2] - h.pos.z)) * Math.min(1, dt * 8);
		if (((o * 7) | 0) !== ((h.study * 7) | 0)) {
			SFX.tick(h.study / T);
			puff(...i, (Math.random() - 0.5) * 2, 1.4, (Math.random() - 0.5) * 2, 0.09, 0.6, 2);
		}
		if (!it) b.tech.uniforms.uGlow.value = (h.study / T) * 0.6;
		if (h.study > T) {
			h.study = 0;
			it ? take(b) : learn(b);
		}
	} else h.study = 0;
	$('arc').setAttribute('stroke-dasharray', `${((h.study / T) * 101).toFixed(1)} 101`);
}
function take(q) {
	// un nucleo riaccende il palazzo, un pezzo finisce nello zaino
	q.got = true;
	q.k = 1;
	inp.studyH = false;
	burst(...q.p, 22, 4, 0.1, 1, 2, 2);
	count();
	save();
	game.shake(0.12);
	if (q.t === 'nucleo') {
		q.b.tw.powG = 1;
		SFX.power();
		poi(0.5, () => SFX.bloom(true));
		say(q.b.li.length ? "Il palazzo si riaccende. Adesso l'ascensore sale." : 'Il palazzo si riaccende.', 4.5);
	} else {
		const c = PEZZI[q.id];
		SFX.bloom();
		say(`${c[0]}. ${c[1]}`, 6);
	}
}
function count() {
	const n = t => {
		const a = items.filter(i => i.t === t);
		return `${a.filter(i => i.got).length} di ${a.length}`;
	};
	$('cnt').innerHTML = `Nuclei ${n('nucleo')}<br>Pezzi ${n('pezzo')}`;
	$('cnt2').textContent =
		`Innesti capiti: ${SIX.filter(has).length} di 6. Nuclei riaccesi: ${n('nucleo')}. Pezzi trovati: ${n('pezzo')}.`;
}
function learn(b) {
	b.studied = true;
	game.done.push(b.imp);
	save();
	const u = b.tech.uniforms;
	u.uBase.value = b.pos.y - 0.5;
	u.uTop.value = b.pos.y + (b.fx ? 3.6 * b.s : 2.6);
	b.bloom = 0.001;
	SFX.bloom();
	game.calm = true;
	hero.hp = hero.max;
	const i = b.implantPos();
	burst(...i, 26, 4, 0.1, 1.1, 2, 2);
	poi(1.15, () => openCard(b.imp), true);
}
function dress() {
	// cio che ha capito se lo porta addosso
	for (const k in hero.mods) hero.mods[k].forEach(m => (m.visible = has(k)));
	const n = game.done.length,
		lv = n >= 6 ? 2 : n >= 2 ? 1 : 0;
	const up = lv > (hero.lv || 0);
	hero.lv = lv;
	for (const a of hero.arcs) {
		a.on.visible = has(a.k);
		a.off.visible = !a.on.visible;
	}
	hero.blades.forEach((m, i) => (m.visible = i === lv));
	$('imp').innerHTML = SIX.map(k => `<span class="${has(k) ? 'on' : ''}">${ICO(k)}</span>`).join('');
	drawPad();
	count();
	return up;
}
function openCard(k) {
	const c = INN[k[0] === 'x' ? 'x' : k],
		up = dress();
	$('ct').textContent = c[0];
	$('cd').textContent = c[1];
	$('cu').textContent =
		c[inp.touch ? 3 : 2] + (up ? (hero.lv === 2 ? ' La lama è diventata una tenaglia.' : ' La lama ha messo i denti.') : '');
	$('card').hidden = false;
	$('msg').classList.remove('on');
	game.on = false;
	letGo();
	if (document.pointerLockElement) document.exitPointerLock();
	sketch(k);
	setTimeout(() => $('cok').focus({ preventScroll: true }), 60);
	game.cardK = k;
}
function closeCard() {
	$('card').hidden = true;
	SFX.ui();
	game.on = true;
	const k = game.cardK,
		T = world.towers.filter(t => t.id === k);
	lock();
	for (const t of T) t.goal = 1;
	const all = SIX.every(has),
		go = t => {
			game.cine = { t: 0, d: 4.2, at: [t.mesh.position.x, t.y + (t.h ? t.h * 0.45 : GATE_R * 0.7), t.mesh.position.z], f: 0 };
		};
	if (T[0]) go(T[0]);
	SFX.bloom(true);
	if (all && !world.gate.goal)
		game.after = () => {
			world.gate.goal = 1;
			world.towers.filter(t => t.id === 'porta').forEach(t => (t.goal = 1));
			go(world.gate);
			game.cine.d = 5.5;
			SFX.bloom(true);
			say("Hai capito tutto quello che c'era. La porta si è accesa: attraversala.", 7);
			game.hints.pt = 1;
			game.after = null;
		};
	else
		game.after = () => {
			const n = SIX.filter(q => !has(q)).length;
			if (n)
				say(
					n === 1 ? 'Manca un solo innesto da capire.' : `Mancano ${n} innesti da capire. Ogni palazzo spento ha il suo animale.`,
					5
				);
		};
	poi(5.2, () => (game.calm = false));
}
function sketch(k) {
	// l'innesto prima a matita, poi a colori
	const cv = $('sk'),
		c = cv.getContext('2d'),
		S = {
			morsa: [
				[
					'#f2c91b',
					[
						[60, 210],
						[90, 130],
						[170, 95],
						[230, 130],
						[245, 210],
						[200, 270],
						[110, 275]
					]
				],
				[
					'#efe6d2',
					[
						[225, 130],
						[330, 70],
						[355, 95],
						[300, 150],
						[240, 175]
					]
				],
				[
					'#efe6d2',
					[
						[235, 215],
						[310, 235],
						[352, 290],
						[322, 305],
						[225, 262]
					]
				],
				[
					'#0d2c38',
					[
						[120, 150],
						[175, 140],
						[190, 205],
						[135, 220]
					]
				]
			],
			dardo: [
				[
					'#f2c91b',
					[
						[60, 270],
						[130, 200],
						[185, 250],
						[115, 325]
					]
				],
				[
					'#19c8ff',
					[
						[140, 190],
						[195, 135],
						[245, 185],
						[190, 240]
					]
				],
				[
					'#efe6d2',
					[
						[205, 125],
						[255, 85],
						[300, 125],
						[255, 175]
					]
				],
				[
					'#ff2a7a',
					[
						[275, 85],
						[345, 40],
						[300, 120]
					]
				]
			],
			onda: [0, 1, 2, 3, 4]
				.map(i => [
					['#f2c91b', '#efe6d2', '#0d2c38'][i % 3],
					[
						[70 + i * 50, 110 + i * 14],
						[106 + i * 50, 118 + i * 12],
						[106 + i * 50, 262 - i * 12],
						[70 + i * 50, 270 - i * 14]
					]
				])
				.concat([
					[
						'#19c8ff',
						[
							[322, 178],
							[350, 184],
							[350, 196],
							[322, 202]
						]
					]
				]),
			molla: [0, 1, 2, 3, 4]
				.map(i => [
					['#f2c91b', '#efe6d2', '#0d2c38'][i % 3],
					[
						[70 + i * 52, 250 - i * 14],
						[92 + i * 52, 130 - i * 8],
						[120 + i * 52, 130 - i * 8],
						[126 + i * 52, 240 - i * 14]
					]
				])
				.concat([
					[
						'#19c8ff',
						[
							[60, 270],
							[340, 200],
							[342, 214],
							[62, 286]
						]
					]
				]),
			ali: [0, 1, 2, 3, 4, 5]
				.map(i => [
					['#f2c91b', '#efe6d2', '#0d2c38'][i % 3],
					[
						[90 + i * 26, 110],
						[116 + i * 26, 108],
						[150 + i * 38, 250 + (5 - i) * 14],
						[124 + i * 36, 290 + (5 - i) * 10]
					]
				])
				.concat([
					[
						'#19c8ff',
						[
							[70, 90],
							[270, 84],
							[272, 108],
							[72, 116]
						]
					]
				]),
			occhio: [
				[
					'#f2c91b',
					[
						[60, 150],
						[160, 90],
						[290, 110],
						[335, 200],
						[270, 280],
						[130, 285],
						[55, 225]
					]
				],
				[
					'#0d2c38',
					[
						[130, 140],
						[215, 125],
						[270, 190],
						[225, 255],
						[140, 250],
						[100, 195]
					]
				],
				[
					'#ff2a7a',
					[
						[165, 165],
						[210, 160],
						[232, 195],
						[206, 228],
						[164, 226],
						[144, 195]
					]
				]
			]
		}[k] || [
			[
				'#efe6d2',
				[
					[70, 240],
					[260, 80],
					[320, 60],
					[300, 125],
					[110, 290]
				]
			],
			[
				'#f2c91b',
				[
					[60, 230],
					[100, 200],
					[145, 250],
					[105, 290]
				]
			],
			[
				'#0d2c38',
				[
					[40, 290],
					[70, 255],
					[100, 285],
					[70, 325]
				]
			],
			[
				'#19c8ff',
				[
					[140, 215],
					[285, 90],
					[292, 98],
					[148, 225]
				]
			]
		];
	let t0 = 0;
	const step = t => {
		if ($('card').hidden) return;
		t0 = t0 || t;
		const u = (t - t0) / 1000;
		c.clearRect(0, 0, 380, 380);
		c.strokeStyle = 'rgba(90,60,30,.16)';
		c.lineWidth = 1;
		for (let i = 20; i < 380; i += 24) {
			c.beginPath();
			c.moveTo(0, i);
			c.lineTo(380, i);
			c.stroke();
		}
		S.forEach(([f, P], i) => {
			const q = clamp((u - i * 0.12) / 0.45, 0, 1),
				g = clamp((u - 0.9 - i * 0.1) / 0.5, 0, 1);
			c.beginPath();
			P.forEach((p, j) => (j ? c.lineTo(...p) : c.moveTo(...p)));
			c.closePath();
			c.globalAlpha = g;
			c.fillStyle = f;
			c.fill();
			c.globalAlpha = 1;
			let L = 0;
			P.forEach((p, j) => {
				const n = P[(j + 1) % P.length];
				L += Math.hypot(n[0] - p[0], n[1] - p[1]);
			});
			c.setLineDash([L * q, L]);
			c.strokeStyle = '#0b0d14';
			c.lineWidth = 6;
			c.lineJoin = 'round';
			c.stroke();
			c.setLineDash([]);
		});
		if (u < 2.6) requestAnimationFrame(step);
	};
	requestAnimationFrame(step);
}

// ---------------------------------------------------------------- telecamera
function stepCam(dt) {
	if (arm.on) {
		armStep(dt);
		return;
	}
	if (vet.on) {
		vetCam(dt);
		return;
	}
	const h = hero,
		C = camS,
		sp = Math.hypot(h.vel.x, h.vel.z),
		por = cam.aspect < 0.9;
	C.yaw -= inp.look[0];
	C.pitch = clamp(C.pitch + inp.look[1], -0.32, 1.1);
	if (inp.look[0] || inp.look[1]) inp.lookT = game.t;
	inp.look[0] = inp.look[1] = 0;
	const kr = (inp.k.ArrowRight ? 1 : 0) - (inp.k.ArrowLeft ? 1 : 0),
		ku = (inp.k.ArrowDown ? 1 : 0) - (inp.k.ArrowUp ? 1 : 0);
	if (kr || ku) {
		C.yaw -= kr * 2.2 * dt;
		C.pitch = clamp(C.pitch + ku * 1.2 * dt, -0.32, 1.1);
		inp.lookT = game.t;
	}
	if (h.study > 0 && game.stu) {
		const i = game.stu.implantPos(),
			a = Math.atan2(i[0] - h.pos.x, i[2] - h.pos.z);
		C.yaw += angDiff(C.yaw, a - 0.75) * (1 - Math.exp(-3.5 * dt));
		C.pitch = damp(C.pitch, 0.3, 3, dt);
	}
	const free = game.t - inp.lookT,
		f = game.on ? nearest(13) : null;
	let foe = f && f.st !== 'idle' ? f : null;
	if (h.board && sp > 3) {
		// bassa e vicina: segue la corsa, non la punta, cosi in derapata si vede la tavola di traverso
		const r = ride,
			k = sst(0.5, 1.6, free) * 3.3,
			up = h.ground ? clamp(r.gv / Math.max(sp, 6), -0.55, 0.55) : 0,
			air = !h.ground && !r.wall;
		C.yaw += angDiff(C.yaw, Math.atan2(h.vel.x, h.vel.z) + r.slip * 0.38) * (1 - Math.exp(-k * dt));
		C.pitch = damp(
			C.pitch,
			lerp(0.13, 0.05, sst(8, 30, sp)) - up * 0.55 + (air ? clamp(h.vel.y * -0.018, -0.1, 0.3) : 0),
			k * 0.9,
			dt
		);
	} else if (foe) {
		const a = Math.atan2(foe.pos.x - h.pos.x, foe.pos.z - h.pos.z),
			k = sst(0.7, 1.8, free) * (inp.touch ? 2.4 : 1.5);
		C.yaw += angDiff(C.yaw, a + 0.34) * (1 - Math.exp(-k * dt));
		C.pitch = damp(C.pitch, foe.high ? -0.2 : 0.27, k * 0.5, dt);
	} else if (sp > 1.2 && Math.abs(inp.mx) > 0.1) {
		const k = sst(1, 2.5, free) * 0.9;
		C.yaw += clamp(angDiff(C.yaw, h.yaw), -1, 1) * k * dt;
	}
	C.d = damp(
		C.d,
		h.study > 0 ? 4.3 : (h.indoor ? (h.board ? 4 : 4.3) : h.board ? 3.7 + sp * 0.016 : foe ? (foe.fx ? 5.9 + 1.5 * foe.s : 6.1) : 5.2) * (por ? 1.22 : 1),
		3,
		dt
	);
	C.fov = damp(
		C.fov,
		(h.board ? 60 + sst(8, 46, sp) * 24 + (ride.boost > 0 ? 7 : 0) : h.glide ? 66 : 58) + (por ? 12 : 0),
		4,
		dt
	);
	let yaw = C.yaw,
		pitch = C.pitch,
		d = C.d,
		ty = 1.42;
	const q = game.cine;
	if (q) {
		q.t += dt;
		q.f = damp(q.f, q.t < q.d - 0.9 ? 1 : 0, 3.2, dt);
		const a = Math.atan2(q.at[0] - h.pos.x, q.at[2] - h.pos.z),
			D = Math.hypot(q.at[0] - h.pos.x, q.at[2] - h.pos.z),
			e = Math.atan2(q.at[1] - h.pos.y - 2, D);
		yaw += angDiff(yaw, a) * q.f;
		pitch = lerp(pitch, clamp(-e * 0.72 + 0.02, -0.5, 0.2), q.f);
		d = lerp(d, 6.6, q.f);
		if (q.t > q.d) {
			C.yaw = yaw;
			C.pitch = 0.14;
			game.cine = null;
			inp.lookT = game.t;
			const fn = game.after;
			game.after = null;
			fn && fn();
		}
	}
	if (game.title) {
		yaw = Math.PI + Math.sin(game.t * 0.07) * 0.35 + (por ? 0.1 : 0.42);
		pitch = 0.03;
		d = por ? 5.8 : 4.6;
		ty = 1.55;
	}
	if (h.board && !game.title) ty = lerp(1.38, 1.02, sst(6, 30, sp));
	C.dipV = (C.dipV || 0) + (-170 * (C.dip || 0) - 17 * (C.dipV || 0)) * Math.min(dt, 0.03);
	C.dip = clamp((C.dip || 0) + C.dipV * Math.min(dt, 0.03), -0.42, 0.3);
	const lim = h.board ? 1.5 : 2.2,
		k = 1 - Math.exp(-(h.board ? 22 : 13) * dt);
	C.tgt.lerp(_v.set(h.pos.x, h.pos.y + ty, h.pos.z), C.init ? k : 1);
	C.tgt.y = clamp(C.tgt.y, h.pos.y + 0.7, h.pos.y + 3);
	if (Math.hypot(C.tgt.x - h.pos.x, C.tgt.z - h.pos.z) > lim) {
		const l = lim / Math.hypot(C.tgt.x - h.pos.x, C.tgt.z - h.pos.z);
		C.tgt.x = h.pos.x + (C.tgt.x - h.pos.x) * l;
		C.tgt.z = h.pos.z + (C.tgt.z - h.pos.z) * l;
	}
	C.init = true;
	const cp = Math.cos(pitch);
	let x = C.tgt.x - Math.sin(yaw) * cp * d,
		y = C.tgt.y + Math.sin(pitch) * d,
		z = C.tgt.z - Math.cos(yaw) * cp * d;
	const lx = Math.cos(yaw) * (game.title && !por ? -2.35 : 0.32),
		lz = -Math.sin(yaw) * (game.title && !por ? -2.35 : 0.32);
	{
		const o = [C.tgt.x - lx, C.tgt.y, C.tgt.z - lz],
			e = [x - lx, y, z - lz],
			D = Math.hypot(e[0] - o[0], e[1] - o[1], e[2] - o[2]),
			free_ = !game.title;
		let w = free_ ? Math.max(0.5, Math.min(1, bldRay(o, e), rockRay(o, e)) * D - 0.38) : D;
		w = Math.min(w, D);
		C.k = w < (C.k ?? D) ? w : Math.min(D, damp(C.k ?? D, w, 4, dt));
		const r = Math.min(1, C.k / D);
		x = lerp(C.tgt.x, x, r);
		y = lerp(C.tgt.y, y, r);
		z = lerp(C.tgt.z, z, r);
		C.near = C.k;
	}
	let up = 0;
	for (const s of [0.45, 0.75, 1]) {
		const gx = lerp(C.tgt.x, x, s),
			gz = lerp(C.tgt.z, z, s),
			gy = lerp(C.tgt.y, y, s),
			n = groundAt(gx, gz) + (h.board ? 0.34 : 0.42);
		if (n > gy && n < h.pos.y + 9) up = Math.max(up, (n - gy) / s);
	}
	y += up + C.dip;
	const calm = calmo.matches,
		rb = h.board && h.ground && !calm ? sst(22, 48, sp) * 0.016 : 0;
	y += rb * (Math.sin(game.t * 61) + Math.sin(game.t * 37 + 1));
	x += rb * 0.7 * Math.sin(game.t * 47 + 2);
	C.roll = damp(
		C.roll || 0,
		h.board && !calm
			? clamp(h.lean, -1.7, 1.7) * 0.085 * sst(6, 24, sp) +
					(ride.wall ? 0.16 * Math.sign(ride.wall.n[0] * Math.cos(h.dir) - ride.wall.n[2] * Math.sin(h.dir)) * -1 : 0)
			: 0,
		5,
		dt
	);
	game.sh = Math.max(0, game.sh - dt * 1.1);
	const s = game.sh * game.sh * 1.8;
	cam.position.set(x - lx + (Math.random() - 0.5) * s, y + (Math.random() - 0.5) * s, z - lz + (Math.random() - 0.5) * s);
	const hid = C.near < 1.0;
	if (hid !== C.hid) {
		C.hid = hid;
		for (const m of [hero.obj, hero.skin, hero.coat.mesh]) m.visible = !hid;
	}
	cam.fov = C.fov;
	cam.near = damp(cam.near, h.indoor || C.near < 1.6 ? 0.12 : 0.28, 8, dt);
	cam.updateProjectionMatrix();
	cam.lookAt(C.tgt.x - lx, C.tgt.y + up * 0.5 + C.dip * 0.5, C.tgt.z - lz);
	if (Math.abs(C.roll) > 0.001) cam.rotateZ(-C.roll);
	cam.updateMatrixWorld();
	cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
	game.foe = foe;
}

// ---------------------------------------------------------------- ciclo
function buildBeams() {
	const g = new THREE.CylinderGeometry(1, 1, 1, 10, 1, true);
	g.translate(0, 0.5, 0);
	const mk = c =>
		new THREE.ShaderMaterial({
			transparent: true,
			depthWrite: false,
			side: THREE.DoubleSide,
			...ADDB,
			uniforms: { ...U, uC: { value: new THREE.Vector3(...c) }, uA: { value: 0 } },
			vertexShader:
				'varying float vY;varying vec3 vN,vW;void main(){vY=position.y;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normal;gl_Position=projectionMatrix*viewMatrix*w;}',
			fragmentShader:
				COMMON +
				'varying float vY;varying vec3 vN,vW;uniform vec3 uC;uniform float uA;void main(){vec3 V=normalize(uCam-vW);float f=abs(dot(normalize(vN),V));gl_FragColor=vec4(uC*pow(f,1.6)*(1.-vY)*uA*(.8+.2*sin(vY*60.-uT*5.)),.0);}'
		});
	game.mkBeam = c => {
		const m = new THREE.Mesh(g, mk(c));
		m.scale.set(0.9, 70, 0.9);
		m.renderOrder = 61;
		m.visible = false;
		m.frustumCulled = false;
		world.scene.add(m);
		return m;
	};
	for (const b of beasts) b.beam = game.mkBeam([1, 0.25, 0.12]);
	game.gBeam = game.mkBeam([0.1, 0.7, 1]);
}
function keepOut(b) {
	// gli animali non entrano nei palazzi ne nella roccia, e lasciano perdere chi si ripara
	if (b.dead && !(b.alt > 0.05)) return; // un'aquila colpita in volo deve cadere dove la si puo raggiungere
	const x0 = b.pos.x,
		z0 = b.pos.z;
	for (const q of blds) {
		const R = q.rad + 1.5;
		if (q.d.long) {
			const p = q.L(b.pos.x, b.pos.y, b.pos.z),
				X = q.d.r + 1,
				Z = q.d.f === 'hangar' ? 24 : 15;
			if (Math.abs(p[0]) < X && Math.abs(p[2]) < Z) {
				p[2] = p[2] < 0 ? -Z : Z;
				const w = q.W(...p);
				b.pos.x = w[0];
				b.pos.z = w[2];
			}
			continue;
		}
		const dx = b.pos.x - q.d.x,
			dz = b.pos.z - q.d.z,
			d = Math.hypot(dx, dz) || 1;
		if (d < R) {
			b.pos.x = q.d.x + (dx / d) * R;
			b.pos.z = q.d.z + (dz / d) * R;
		}
	}
	if (b.kind !== 'aquila') {
		const p = [b.pos.x, b.pos.y + 0.9, b.pos.z];
		rockPush(p, 1.1 * b.s);
		b.pos.x = p[0];
		b.pos.z = p[2];
	} else if (b.dead)
		for (const r of ROCKS) {
			const dx = b.pos.x - r.x,
				dz = b.pos.z - r.z,
				d = Math.hypot(dx, dz) || 1,
				R = r.r * 1.1 + 1;
			if (r.r < 60 && d < R) {
				b.pos.x = r.x + (dx / d) * R;
				b.pos.z = r.z + (dz / d) * R;
			}
		}
	if (b.dead) {
		// scivola di lato mentre cade, senza saltare
		b.pos.x = lerp(x0, b.pos.x, 0.15);
		b.pos.z = lerp(z0, b.pos.z, 0.15);
	}
	if ((hero.indoor || hero.pos.y > groundAt(hero.pos.x, hero.pos.z) + 5) && b.st === 'chase' && b.dist() > 6) b.set('home');
}
function tick(dt) {
	game.t += dt;
	U.uT.value = game.t;
	if (game.on) {
		game.play += dt;
		if (clock.run) clock.t = (clock.t + dt) % (clock.day + clock.night);
	}
	const fuori = arm.on || vet.on; // armeria e vetrina: il mondo aspetta
	if (!fuori) stepPoi(dt); // nell'armeria il mondo aspetta: niente rinascite, ascensori o messaggi
	skyState();
	if (msgT > 0 && (msgT -= dt) <= 0) $('msg').classList.remove('on');
	let k = dt;
	if (game.freeze > 0) {
		game.freeze -= dt;
		k = dt * 0.04;
	}
	if (game.on || game.title || game.end) {
		moveHero(k);
		if (!game.title)
			for (const b of beasts)
				if (!b.gone) {
					const d = b.dist();
					if (d < 150 || b.dead) {
						b.update(k, game.t);
						if (!b.high) keepOut(b);
					} else if (b.fx) b.fx.visible = false;
					b.obj.visible = d < 260;
					b.obj.userData.cast = d < 34;
				}
		stepShots(k);
	}
	if (!fuori) stepLifts(dt);
	stepItems(dt, game.t);
	stepStudy(k);
	for (const b of beasts) {
		if (b.bloom) {
			b.bloom += dt;
			b.tech.uniforms.uCol.value = Math.min(1, b.bloom / 1.0);
			b.tech.uniforms.uGlow.value = 0;
			if (b.bloom > 7 && !b.gone) {
				b.fade = clamp(1 - (b.bloom - 7) / 1.6, 0, 1);
				if (!b.sfuma) {
					b.sfuma = true;
					b.obj.traverse(o => {
						if (o.material && o.material.uniforms.uFade) o.material = sfumato(o.material);
					});
				}
				if (b.fade <= 0) {
					b.gone = true;
					b.obj.visible = false;
				}
			}
		} else if (!b.dead || b.fx) {
			b.tech.uniforms.uCol.value = Math.max(has(b.imp) ? 1 : 0, b.furia || 0); // il colore sale quando ti vede, si spegne quando muore
		}
		const v = has('occhio') && !b.studied && !b.gone && b.dist() > 22 && game.on;
		b.beam.visible = v;
		if (v) {
			b.beam.position.set(b.pos.x, groundAt(b.pos.x, b.pos.z) - 2, b.pos.z);
			b.beam.material.uniforms.uA.value = 0.75;
		}
	}
	if (game.gBeam) {
		const v = has('occhio') && !!world.gate.goal && game.on;
		game.gBeam.visible = v;
		if (v) {
			game.gBeam.position.set(GATE[0], world.gate.y - 2, GATE[1]);
			game.gBeam.material.uniforms.uA.value = 0.5;
		}
	}
	for (const t of world.towers) {
		if (t.powG && t.pow < 1) {
			t.pow = Math.min(1, t.pow + dt / 1.6);
			t.mesh.material.uniforms.uPow.value = sst(0, 1, t.pow);
		}
		const u = t.mesh.material.uniforms.uCol;
		if (u.value < t.goal) u.value = Math.min(1, u.value + dt / (t.id === 'gate' ? 3.6 : 3.1));
	}
	const gl = world.gate.mesh.material.uniforms.uCol.value;
	world.veil.visible = gl >= 1;
	if (gl >= 1) {
		const a = world.veil.material.uniforms.uA;
		a.value = damp(a.value, 1, 0.8, dt);
		if (game.on && !game.won) {
			_v.set(hero.pos.x, hero.pos.y + 1, hero.pos.z).applyMatrix4(_pm.copy(world.gate.mesh.matrixWorld).invert());
			if (Math.abs(_v.z) < 2.4 && Math.hypot(_v.x, _v.y) < GATE_R - 6) win();
		}
	}
	if (!fuori && game.respawn && (game.respawn -= dt) <= 0) {
		game.respawn = 0;
		const h = hero;
		let s = START,
			m = Math.hypot(h.pos.x - START[0], h.pos.z - START[1]);
		for (const k of game.done) {
			const t = DENS.find(d => d.imp === k),
				d = Math.hypot(h.pos.x - t.x, h.pos.z - t.z);
			if (d < m) {
				m = d;
				s = [t.x, t.z];
			}
		}
		h.pos.set(s[0], groundAt(...s) + 0.1, s[1]);
		h.vel.set(0, 0, 0);
		h.hp = h.max;
		h.dead = 0;
		h.inv = 2;
		h.ground = true;
		rideReset();
		padRide(false);
		h.coat.fresh = true;
		camS.init = false;
		for (const b of beasts)
			if (!b.dead) {
				b.set('home');
				b.hp = b.max;
			}
		say('La tribù ti ha ritrovato. Riprova.', 3.5);
	}
	if (vet.on) vetAnimali(k);
	poseHero(k, game.t);
	world.scene.updateMatrixWorld();
	clothHero(Math.max(k, 0.002), game.t);
	stepRide(k);
	stepDust(k);
	stepCam(dt);
	stepProps();
	stepWhirls(dt);
	stepCrests(dt);
	stepLights(dt, hero.board ? hero.dir : camS.yaw);
	stepAir(dt);
	stepWater(dt);
	stepMotes(dt);
	stepShaft();
	SFX.amb(
		game.t,
		Math.hypot(hero.vel.x, hero.vel.z),
		hero.board,
		!hero.ground,
		!!game.foe,
		Math.abs(ride.slip) * (ride.drift ? 1 : 0.4),
		ride.boost > 0
	);
	hints();
	hud();
	segnale();
}
function hints() {
	if (!game.on || game.cine) return;
	const h = hero;
	if (game.play > 1)
		hintOnce(
			'mv',
			'W A S D per muoverti, mouse o frecce per guardarti intorno.',
			'Trascina a sinistra per muoverti, a destra per guardarti intorno.',
			6
		);
	if (h.indoor && items.some(i => i.b === h.indoor && i.t === 'nucleo' && !i.got))
		hintOnce('nu', "Da qualche parte qui dentro c'è un nucleo. Riaccende tutto il palazzo.", '', 6);
	if (h.board && ride.rideT > 9 && Math.hypot(h.vel.x, h.vel.z) > 12)
		hintOnce(
			'drf',
			'In curva tieni premuto Maiusc per derapare. Più a lungo derapi, più forte è lo scatto quando lasci.',
			'In curva tieni premuta la freccia curva per derapare. Più a lungo derapi, più forte è lo scatto quando lasci.',
			6.5
		);
	if (game.play > 9) hintOnce('bd', 'Premi F per salire sulla tavola.', 'Tocca il pulsante con la tavola per salirci.', 5);
	const lit = world.gate.goal > 0;
	if (!lit && !game.foe && !SIX.some(has)) {
		// lo scopo del gioco, in due volte
		if (game.play > 22)
			hintOnce(
				'sc',
				'La città è spenta. Ogni palazzo ha il suo animale: battilo e studia il suo innesto, e il palazzo riprende colore.',
				'',
				8
			);
		if (game.play > 45) hintOnce('s2', 'Quando avrai capito tutti e sei gli innesti, la porta ad anello si accenderà.', '', 6);
	}
	const toGate = Math.hypot(h.pos.x - GATE[0], h.pos.z - GATE[1]);
	if (!lit && toGate < 130) hintOnce('ps', 'La porta è spenta. Si accende quando avrai capito tutti e sei gli innesti.', '', 6);
	if (lit && !game.won && toGate > 130) hintOnce('pt', 'La porta ad anello è accesa: attraversala.', '', 6);
	const f = game.foe;
	if (f) {
		hintOnce(
			'at',
			'Clic per colpire. Tre colpi di fila fanno una serie.',
			'Tocca la lama per colpire. Tre colpi di fila fanno una serie.',
			4.5
		);
		if (f.st === 'wind')
			hintOnce(
				'dg',
				"L'innesto si accende: sta per colpire. Maiusc per schivare.",
				"L'innesto si accende: sta per colpire. Tocca la freccia di lato per schivare.",
				4.5
			);
		if (f.st === 'wind' && f.mode === 'ring') hintOnce('rg', "L'onda si salta.", '', 3);
		if (f.kind === 'aquila' && f.st === 'down') hintOnce('eg', 'È a terra: colpiscila adesso.', '', 3);
	}
}
const E = {};
function hud() {
	const h = hero,
		set = (k, v) => {
			if (E[k] !== v) {
				E[k] = v;
				return true;
			}
			return false;
		},
		l = Math.round((h.hp / h.max) * 200) / 200;
	if (set('hp', l)) document.querySelector('#life .h').style.transform = `scaleX(${l})`;
	h.gh = damp(h.gh ?? 1, l, 3, 0.016);
	const g = Math.round(h.gh * 100) / 100;
	if (set('gh', g)) document.querySelector('#life .g').style.transform = `scaleX(${g})`;
	const f = game.on && game.foe;
	if (set('fo', f ? f.i : -1)) {
		$('foe').hidden = !f;
		if (f) $('foe').firstElementChild.textContent = NAMES[f.kind];
	}
	if (f && set('fh', Math.round((f.hp / f.max) * 100)))
		document.querySelector('#foe i').style.transform = `scaleX(${Math.max(0, f.hp / f.max)})`;
	for (const [k, v] of [
		['dardo', h.dartC / 1.1],
		['onda', h.waveC / 6],
		['schiva', h.dodgeC / 0.7]
	]) {
		const q = Math.round(clamp((k === 'schiva' && h.board ? 0 : v) || 0, 0, 1) * 20) / 20;
		if (set('c' + k, q)) document.querySelectorAll(`[data-a="${k}"] b`).forEach(e => (e.style.transform = `scaleY(${q})`));
	}
	if (set('lv', h.board ? ride.lv : 0))
		document
			.querySelectorAll('[data-a="schiva"]')
			.forEach(e => (e.style.background = ['', '#19c8ff', '#ff2a7a', '#f2c91b'][E.lv]));
	if (set('jc', h.board ? Math.round(ride.jc * 12) / 12 : 0))
		document.querySelectorAll('[data-a="salto"] b').forEach(e => {
			e.style.background = '#19c8ff';
			e.style.transform = `scaleY(${E.jc})`;
		});
}

let last = 0,
	dpr = 1;
// La tela ha sempre la misura vera dello schermo; dpr dice quanto e grande la scena, che poi viene ingrandita (post.su, in resa.js).
// Cosi quando la nitidezza cambia non si rifa la tela, e un calo non si vede a quadretti.
const schermo = () => Math.min(devicePixelRatio || 1, 2);
function size() {
	const w = innerWidth,
		h = innerHeight,
		k = Math.max(schermo(), dpr);
	if (size.k !== k || size.w !== w || size.h !== h) {
		R.setPixelRatio(k);
		R.setSize(w, h, false);
		Object.assign(size, { k, w, h });
	}
	const c = R.domElement;
	sizePost(k > dpr ? Math.floor(w * dpr) : c.width, k > dpr ? Math.floor(h * dpr) : c.height, k > dpr);
	cam.aspect = w / h;
	cam.updateProjectionMatrix();
}
function draw() {
	mandaOssa(R);
	cam.updateMatrixWorld();
	U.uCam.value.copy(cam.position);
	U.uP.value.copy(hero.pos);
	U.uPx.value = (2 * Math.tan((cam.fov * Math.PI) / 360)) / post.main.height;
	U.uScr.value = post.main.height;
	const d = world.dome.material.uniforms;
	d.uIP.value.copy(cam.projectionMatrix).invert();
	d.uCW.value.copy(cam.matrixWorld);
	const h = hero.dead ? 0.35 : 1;
	U.uSat.value = damp(U.uSat.value, h, 2, 0.016);
	cullSand(cam, game.q);
	shadows(R, hero.pos, game.force);
	game.force = false;
	paintSky(R, game.repaint);
	game.repaint = false;
	drawTrail(R, hero.pos);
	drawWater(R);
	R.setRenderTarget(post.main);
	R.render(world.scene, cam);
	finish(R, game.t, hero.board ? sst(18, 46, Math.hypot(hero.vel.x, hero.vel.z)) + (ride.boost > 0 ? 0.35 : 0) : 0);
	drawLens(R);
}
// ---------------------------------------------------------------- nitidezza
// Se i fotogrammi non arrivano in tempo si disegna una scena un po' piu piccola. Le regole: passi corti; mai sotto minDpr finche si gioca
// decentemente; gli scatti isolati non contano; se calare non serve si torna com'era; una misura che non ha retto si riprova di rado;
// in mezzo a una lotta non si fanno prove, e quando finisce si torna subito nitidi.
const maxDpr = () => Math.min(schermo(), gfx.alta ? (inp.touch ? 1.6 : 2) : 1.25), // su un tablet oltre 1,6 l'occhio non vede differenza e la scheda si: meglio tenerne da parte
	minDpr = () => Math.min(maxDpr(), schermo() < 1.5 ? 0.75 : gfx.alta ? 1.1 : 0.9),
	FONDO = 0.7; // solo per i dispositivi che al minimo restano sotto i trenta
// L: durata degli ultimi fotogrammi; casa: la misura che di solito regge; calo: quando e scesa fuori da una lotta; cap: quella da non superare fino a capT;
// lock: una lentezza che non dipende dalla nitidezza; su e giu: quante volte di fila va bene o male; peggio e nit: il minimo visto, per la pausa
const fit = { L: [] };
function fitDaCapo() {
	Object.assign(fit, { want: 0, resize: false, casa: 9, prima: 0, calo: -99, cap: 9, capT: 0, capN: 0, tried: -99, from: null, lock: 0, lockT: 0, lockN: 0, su: 0, giu: 0, lotta: false, ms: 0, peggio: 0, nit: 9 });
	fit.L.length = 0;
}
fitDaCapo();
function frame(t) {
	requestAnimationFrame(frame);
	const raw = t - last;
	if (inp.touch && raw < 9.5 && raw >= 0) return; // sugli schermi da 120 si disegna una volta si e una no: meta del calore, e i 60 restano fermi
	const dt = Math.min(0.05, raw / 1000 || 0.016);
	last = t;
	const re = fit.resize || (fit.want && fit.want !== dpr);
	if (re && !document.hidden && !game.lost) {
		// cambiare misura cancella l'immagine: si fa sempre prima di disegnare, mai dopo, altrimenti si vede un lampo nero
		if (fit.want) dpr = fit.want;
		fit.want = 0;
		fit.resize = false;
		size();
		if (game.paused) draw();
	}
	if (document.hidden || game.paused || game.lost) {
		fit.L.length = 0;
		return;
	}
	tick(dt);
	draw();
	if (raw < 250) fit.L.push(raw);
	if (fit.L.length >= 48) {
		// media senza i peggiori: uno scatto isolato, come una cosa mai vista che si prepara, non e lentezza
		const a = fit.L.sort((x, y) => x - y).slice(0, 43);
		fit.L = [];
		adapt(a.reduce((x, y) => x + y, 0) / a.length);
	}
}
function adapt(ms) {
	const T = game.t,
		lotta = !!game.foe,
		mn = minDpr();
	if (fit.lotta && !lotta) fit.capT = fit.capN = 0;
	fit.lotta = lotta;
	fit.ms = ms;
	if (game.on) {
		fit.peggio = Math.max(fit.peggio, ms);
		fit.nit = Math.min(fit.nit, dpr);
	}
	if (T > fit.lockT) fit.lock = 0;
	if (ms <= 20) {
		const mx = Math.min(maxDpr(), T < fit.capT ? fit.cap : 9);
		fit.from = null;
		fit.giu = 0;
		if (ms > 17.5) return void (fit.su = 0);
		fit.su++;
		if (lotta) return;
		if (dpr < mx - 0.005) {
			if (fit.su < (T - fit.calo < 45 ? 12 : 3)) return; // dopo un calo si aspetta: niente su e giu
			fit.su = 0;
			fit.prima = dpr;
			fit.tried = T;
			game.q = 1;
			fit.want = dpr < fit.casa * 0.98 ? Math.min(mx, fit.casa, dpr * 1.25) : Math.min(mx, dpr * 1.07);
		} else if (fit.su > 9) {
			fit.casa = dpr;
			if (dpr > maxDpr() - 0.005) game.slow = false; // c'e di nuovo posto anche per i fasci di luce
		}
		return;
	}
	fit.su = 0;
	if (ms < fit.lock * 1.15) return;
	if (T - fit.tried < 12 && fit.prima < dpr) {
		// l'ultimo aumento non ha retto: si torna a quello di prima, e si riprova sempre piu tardi
		fit.want = fit.cap = fit.prima;
		fit.capT = T + 45 * 2 ** Math.min(fit.capN++, 4);
		fit.tried = -99;
		return;
	}
	const f = fit.from;
	if (f && ms > f.ms * 0.94 && (f.n > 2 || dpr <= mn + 0.005)) {
		// meno punti e nessun guadagno: il freno e altrove (per esempio il risparmio energetico, che ferma tutto a 30). Si torna nitidi e per un po' non si riprova
		fit.lock = ms;
		fit.lockT = T + 60 * 2 ** Math.min(fit.lockN++, 4);
		fit.want = f.dpr;
		fit.from = null;
		return;
	}
	if (!f) fit.from = { ms, dpr, n: 0 };
	const n = fit.from.n++;
	if (dpr > mn + 0.005) {
		fit.want = Math.max(mn, dpr * clamp(Math.sqrt(16 / ms), n ? 0.82 : 0.9, 0.95));
		if (!lotta) {
			fit.casa = Math.min(fit.casa, fit.want);
			fit.calo = T;
		}
	} else if (ms > 30 && ++fit.giu > 2) {
		fit.giu = 0;
		game.slow = true; // nemmeno cosi ce la fa: si rinuncia ai fasci di luce, che svaniscono piano
		game.q = 0.8;
		fit.want = Math.max(Math.min(FONDO, dpr), dpr * 0.85);
	}
}

// ---------------------------------------------------------------- la scheda grafica puo sparire
// Succede soprattutto su iPad quando si torna da un'altra app. Si salva, si mette in pausa e, appena torna, si ridipinge
// quello che la scheda aveva disegnato da sola (il resto lo ricarica three.js). Se non torna, si ricarica la pagina.
const lostT = { id: 0 };
function gfxLost(e) {
	e.preventDefault();
	if (game.on) pause(true);
	game.lost = true;
	clearTimeout(lostT.id);
	lostT.id = setTimeout(gfxDead, 5000);
}
function gfxDead() {
	if (!game.lost) return;
	if (document.hidden) return void (lostT.id = setTimeout(gfxDead, 3000));
	const K = 'mare-di-sabbia-ricarica';
	try {
		const t = +sessionStorage.getItem(K) || 0;
		if (Date.now() - t > 60000) {
			sessionStorage.setItem(K, Date.now());
			return location.reload();
		}
	} catch (e) {}
	$('perso').hidden = false; // gia provato da poco: decide chi gioca
}
function gfxBack() {
	clearTimeout(lostT.id);
	if (!window.ready) return gfxDead(); // successo durante il caricamento: meta delle carte manca, si ricomincia a caricare
	$('perso').hidden = true;
	game.lost = false;
	for (const f of world.bake) f();
	paintSky(R, true);
	trail.at = null;
	size.k = 0;
	size();
	game.force = game.repaint = true;
	draw();
}

// ---------------------------------------------------------------- comandi
const touches = {}; // dita sullo schermo: quella di sinistra cammina, le altre girano la visuale
function letGo() {
	// molla tutto: quando si apre una schermata o l'app perde il primo piano, nessun comando deve restare premuto
	inp.k = {};
	inp.mx = inp.my = inp.look[0] = inp.look[1] = 0;
	inp.atkH = inp.jump = inp.studyH = inp.dodgeH = false;
	inp.atkQ = inp.jumpQ = inp.dodgeQ = 0;
	inp.mouse = null;
	for (const k in touches) delete touches[k];
	$('stick').style.display = 'none';
	for (const e of document.querySelectorAll('#pad .dn')) e.classList.remove('dn');
}
const press = {
	attacco(on) {
		if (on) inp.atkQ = 0.28;
		inp.atkH = on;
	},
	salto(on) {
		if (on) inp.jumpQ = 0.16;
		inp.jump = on;
	},
	schiva(on) {
		if (on) {
			inp.dodgeQ = 0.2;
			inp.dodgeT = game.t;
		}
		inp.dodgeH = on;
	},
	tavola(on) {
		if (on && game.on && !game.cine) setBoard(!hero.board);
	},
	dardo(on) {
		const h = hero;
		if (on && game.on && has('dardo') && h.dartC <= 0 && !h.dead && !game.cine) {
			h.dartC = 1.1;
			strike(4);
			const p = bw('Lf', 0.08, -0.2, 0);
			game.dart(p, nearest(34) || null, null);
			if (!game.darts[game.darts.length - 1].target)
				game.darts[game.darts.length - 1].d = [Math.sin(h.yaw), 0.02, Math.cos(h.yaw)];
		}
	},
	onda(on) {
		const h = hero;
		if (on && game.on && has('onda') && h.waveC <= 0 && !h.dead && !game.cine) {
			h.waveC = 6;
			game.wave(h.pos.x, h.pos.z, null, 8.5);
			SFX.wave();
			game.shake(0.2);
			burst(h.pos.x, h.pos.y + 0.1, h.pos.z, 14, 5, 1.2, 0.8, 0);
		}
	},
	studia(on) {
		inp.studyH = on;
	}
};
const KEYS = {
	KeyJ: 'attacco',
	Space: 'salto',
	ShiftLeft: 'schiva',
	ShiftRight: 'schiva',
	KeyF: 'tavola',
	KeyQ: 'dardo',
	KeyR: 'onda',
	KeyE: 'studia'
};
function moveKeys() {
	const k = inp.k,
		x = (k.KeyD ? 1 : 0) - (k.KeyA ? 1 : 0),
		y = (k.KeyW ? 1 : 0) - (k.KeyS ? 1 : 0),
		l = Math.hypot(x, y) || 1;
	inp.mx = x / l;
	inp.my = y / l;
}
function setTouch(v) {
	if (inp.touch === v && document.body.className) return;
	inp.touch = v;
	document.body.className = v ? 'tc' : 'pc';
	const h = `<dl>${HOW[v ? 'tc' : 'pc'].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
	$('how').innerHTML = $('how2').innerHTML = h;
}
function drawPad() {
	const P = [
		['attacco', 'lama', 82, 8, 8, 'y'],
		['salto', 'salto', 62, 100, 6],
		['schiva', 'schiva', 60, 90, 80],
		['tavola', 'tavola', 58, 22, 102, 'y'],
		['dardo', 'dardo', 54, 172, 12],
		['onda', 'onda', 54, 94, 154]
	];
	$('pad').innerHTML = P.filter(p => !['dardo', 'onda'].includes(p[0]) || has(p[0]))
		.map(
			([a, i, s, r, b, y]) =>
				`<button class="ab ${y || ''}" data-a="${a}" aria-label="${a}" style="width:${s}px;height:${s}px;right:${r}px;bottom:${b}px"><b></b>${ICO(i)}</button>`
		)
		.join('');
	padRide(hero.board);
	$('keys').innerHTML = [
		['schiva', 'schiva', 'Maiusc'],
		['tavola', 'tavola', 'F'],
		['dardo', 'dardo', 'Q'],
		['onda', 'onda', 'R']
	]
		.filter(p => !['dardo', 'onda'].includes(p[0]) || has(p[0]))
		.map(([a, i, k]) => `<div class="kb"><div class="ab" data-a="${a}"><b></b>${ICO(i)}</div><u>${k}</u></div>`)
		.join('');
}
function padRide(on) {
	// in tavola la schivata diventa derapata, e in aria acrobazia
	for (const e of document.querySelectorAll('[data-a="schiva"]')) {
		const k = on ? 'derapa' : 'schiva';
		if (e.dataset.i === k) continue;
		e.dataset.i = k;
		e.querySelector('svg').outerHTML = ICO(k);
		e.style.background = '';
	}
}
function optText() {
	$('sab').textContent = `Sabbia sulla visuale: ${lens.on ? 'sì' : 'no'}`;
	$('gra').textContent = `Grafica: ${gfx.alta ? 'alta' : 'media'}`;
}
function setGfx(alta) {
	// alta: aria a mezza risoluzione, riflesso nitido, tutti i dettagli. Media: meno passi, meno sassi, nitidezza massima piu bassa
	gfx.alta = alta;
	remember('mare-di-sabbia-grafica', alta ? 'alta' : 'media');
	fitDaCapo();
	game.q = 1;
	game.slow = false;
	fit.want = Math.min(alta ? Math.max(dpr, 1.5) : dpr, maxDpr());
	props.at[0] = 1e9;
	sizeWater();
	fit.resize = true;
	optText();
}
function lock() {
	if (!inp.touch && game.on)
		try {
			const p = $('c').requestPointerLock && $('c').requestPointerLock();
			p && p.catch && p.catch(() => {});
		} catch (e) {}
}
function bindInput() {
	const cv = $('c'),
		T = touches;
	addEventListener('keydown', e => {
		if (e.repeat) {
			if (game.on) e.preventDefault();
			return;
		}
		setTouch(false);
		if (mappa.on && (e.code === 'Escape' || e.code === 'Tab')) {
			e.preventDefault();
			apriMappa(false);
			return;
		}
		if (e.code === 'Tab' && game.on) {
			e.preventDefault();
			apriMappa(true);
			return;
		}
		if (e.code === 'Escape' || e.code === 'KeyP') {
			if (performance.now() - (inp.escT || -1e4) < 350) return;
			if (game.on) pause(true);
			else if (game.paused) pause(false);
			return;
		}
		if (e.code === 'KeyM') {
			toggleSnd();
			return;
		}
		if (!game.on) return;
		inp.k[e.code] = 1;
		moveKeys();
		if (KEYS[e.code]) press[KEYS[e.code]](true);
		if (/Arrow|Space|Key|Shift/.test(e.code)) e.preventDefault();
	});
	addEventListener('keyup', e => {
		delete inp.k[e.code];
		moveKeys();
		if (KEYS[e.code]) press[KEYS[e.code]](false);
	});
	addEventListener('blur', letGo);
	for (const n of ['pointerup', 'keydown']) addEventListener(n, SFX.wake); // iOS ferma l'audio quando vuole e lo ridà solo a un gesto
	cv.addEventListener('contextmenu', e => e.preventDefault());
	cv.addEventListener('pointerdown', e => {
		if (!game.on) return;
		e.preventDefault();
		if (e.pointerType !== 'mouse') {
			// dita e matita
			setTouch(true);
			const L = e.clientX < innerWidth * 0.46 && !Object.values(T).some(q => q.L);
			T[e.pointerId] = { L, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY };
			if (L) {
				const s = $('stick');
				s.style.display = 'block';
				s.style.left = e.clientX + 'px';
				s.style.top = e.clientY + 'px';
				s.firstElementChild.style.transform = '';
			}
		} else {
			setTouch(false);
			if (document.pointerLockElement === cv) {
				if (e.button === 0) press.attacco(true);
			} else {
				inp.mouse = { x: e.clientX, y: e.clientY, m: 0, b: e.button };
				if (e.button === 0) inp.atkH = true;
				lock();
			}
		}
		try {
			cv.setPointerCapture(e.pointerId);
		} catch (x) {}
	});
	addEventListener('pointermove', e => {
		const q = T[e.pointerId];
		if (q) {
			if (q.L) {
				let dx = e.clientX - q.x0,
					dy = e.clientY - q.y0;
				const l = Math.hypot(dx, dy),
					m = 46;
				if (l > m) {
					dx *= m / l;
					dy *= m / l;
				}
				inp.mx = dx / m;
				inp.my = -dy / m;
				if (Math.hypot(inp.mx, inp.my) < 0.12) inp.mx = inp.my = 0;
				$('stick').firstElementChild.style.transform = `translate(${dx}px,${dy}px)`;
			} else {
				inp.look[0] += (e.clientX - q.x) * 0.0062;
				inp.look[1] += (e.clientY - q.y) * 0.0045;
				q.x = e.clientX;
				q.y = e.clientY;
			}
		} else if (document.pointerLockElement === cv) {
			inp.look[0] += clamp(e.movementX, -120, 120) * 0.0025;
			inp.look[1] += clamp(e.movementY, -120, 120) * 0.0019;
		} else if (inp.mouse && game.on) {
			const dx = e.clientX - inp.mouse.x,
				dy = e.clientY - inp.mouse.y;
			inp.mouse.m += Math.abs(dx) + Math.abs(dy);
			inp.mouse.x = e.clientX;
			inp.mouse.y = e.clientY;
			if (inp.mouse.m > 5) {
				inp.look[0] += dx * 0.0055;
				inp.look[1] += dy * 0.004;
			}
		}
	});
	const up = e => {
		const q = T[e.pointerId];
		if (q) {
			if (q.L) {
				inp.mx = inp.my = 0;
				$('stick').style.display = 'none';
			}
			delete T[e.pointerId];
		} else if (e.pointerType === 'mouse') {
			if (inp.mouse && inp.mouse.m < 6 && inp.mouse.b === 0 && game.on) inp.atkQ = 0.28;
			inp.mouse = null;
			inp.atkH = false;
		}
	};
	addEventListener('pointerup', up);
	addEventListener('pointercancel', up);
	document.addEventListener('pointerlockchange', () => {
		const on = !!document.pointerLockElement;
		if (!on) {
			inp.atkH = false;
			inp.mouse = null;
			if (inp.locked && game.on) {
				inp.escT = performance.now();
				pause(true);
			}
		}
		inp.locked = on;
	});
	const pd = $('pad');
	pd.addEventListener('pointerdown', e => {
		const b = e.target.closest('.ab');
		if (!b) return;
		e.preventDefault();
		e.stopPropagation();
		setTouch(true);
		b.classList.add('dn');
		try {
			b.setPointerCapture(e.pointerId);
		} catch (x) {}
		press[b.dataset.a](true);
	});
	for (const n of ['pointerup', 'pointercancel', 'lostpointercapture'])
		pd.addEventListener(n, e => {
			const b = e.target.closest('.ab');
			if (b && b.classList.contains('dn')) {
				b.classList.remove('dn');
				press[b.dataset.a](false);
			}
		});
	const st = $('stu');
	st.addEventListener('pointerdown', e => {
		e.preventDefault();
		inp.studyH = true;
		try {
			st.setPointerCapture(e.pointerId);
		} catch (x) {}
	});
	for (const n of ['pointerup', 'pointercancel', 'lostpointercapture'])
		st.addEventListener(n, () => {
			inp.studyH = false;
		});
	document.addEventListener(
		'touchmove',
		e => {
			if (game.on) e.preventDefault();
		},
		{ passive: false }
	);
}

// ---------------------------------------------------------------- schermate
const SND = m =>
	`<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/>${m ? '<path d="M17 9l5 6M22 9l-5 6"/>' : '<path d="M17 8a6 6 0 0 1 0 8"/>'}</svg>`;
function toggleSnd() {
	$('snd').innerHTML = SND(SFX.toggle());
}
function comeVa() {
	// in fondo alla pausa: quanto era fluido e nitido da quando si e ripreso a giocare. Serve a capire come va sui dispositivi degli altri
	if (!fit.peggio) return;
	const f = ms => Math.min(60, Math.round(1000 / ms)),
		n = v => Math.round((100 * v) / maxDpr());
	$('flu').textContent = `Fluidità ${f(fit.ms)} fotogrammi al secondo, nel momento peggiore ${f(fit.peggio)}. Nitidezza ${n(dpr)} su 100, al minimo ${n(Math.min(fit.nit, dpr))}.`;
	fit.nit = 9;
}
function pause(v) {
	if (v && !game.on) return;
	game.paused = v;
	game.on = !v;
	$('menu').hidden = !v;
	if (v) $('ora').textContent = clock.t > clock.day * 0.98 ? 'Passa al giorno' : 'Passa alla notte';
	letGo();
	SFX.quiet(v);
	v ? comeVa() : (fit.peggio = 0);
	if (v) {
		if (document.pointerLockElement) document.exitPointerLock();
		save();
		$('res').focus({ preventScroll: true });
	} else lock();
}
function win() {
	game.won = true;
	game.on = false;
	game.end = true;
	save();
	if (document.pointerLockElement) document.exitPointerLock();
	const m = (game.play / 60) | 0,
		s = Math.round(game.play % 60);
	$('es').textContent =
		`Hai studiato ${game.done.length} innesti in ${m} ${m === 1 ? 'minuto' : 'minuti'} e ${s} ${s === 1 ? 'secondo' : 'secondi'}. La città ricorda di nuovo i suoi colori.`;
	$('fade').style.opacity = 0.92;
	SFX.bloom(true);
	poi(1.2, () => {
		$('fade').style.opacity = 0;
		$('end').hidden = false;
	});
}
function begin() {
	SFX.init();
	SFX.ui();
	game.title = false;
	$('title').hidden = true;
	$('hud').classList.add('on');
	game.on = true;
	camS.init = false;
	camS.yaw = Math.PI;
	camS.pitch = 0.15;
	poi(2.5, () => (game.calm = false));
	lock();
	$('c').focus({ preventScroll: true });
}
function restart() {
	// da capo, senza ricaricare la pagina: si libera tutto quello che apparteneva alla partita di prima
	wipe();
	SFX.quiet(false);
	letGo();
	for (const b of beasts) {
		world.scene.remove(b.obj, b.beam);
		if (b.fx) b.smonta();
		b.obj.traverse(o => o.geometry && o.geometry.dispose());
		b.tech.dispose();
		b.beam.material.dispose();
	}
	beasts.length = 0;
	game.waves.forEach(waveOff);
	for (const d of game.darts) {
		world.scene.remove(d.m);
		if (d.forte) world.lights.splice(world.lights.indexOf(d.m.luce), 1);
	}
	for (const o of lampi.l) o.on = o.m.visible = false;
	dust.l.fill(0);
	$('msg').classList.remove('on');
	Object.assign(game, {
		done: [],
		play: 0,
		won: false,
		end: false,
		paused: false,
		waves: [],
		darts: [],
		cine: null,
		after: null,
		hints: {},
		respawn: 0,
		calm: true,
		stu: null,
		poi: [],
		charge: 0,
		freeze: 0,
		sh: 0
	});
	game.gBeam.visible = false;
	for (const q of items) {
		q.got = false;
		q.k = 1;
		q.light.on = 1;
		q.m.scale.setScalar(1);
	}
	for (const t of world.towers) {
		t.pow = t.powG = 0;
		if (t.mesh.material.uniforms.uPow) t.mesh.material.uniforms.uPow.value = 0;
	}
	for (const b of blds)
		for (const l of b.li) {
			l.y = l.y0;
			l.go = 0;
		}
	clock.t = clock.day * 0.905;
	game.repaint = game.force = true;
	count();
	for (const t of world.towers) t.mesh.material.uniforms.uCol.value = t.goal = 0;
	world.veil.visible = false;
	world.veil.material.uniforms.uA.value = 0;
	const h = hero;
	h.pos.set(START[0], groundAt(...START), START[1]);
	h.vel.set(0, 0, 0);
	Object.assign(h, { yaw: Math.PI, hp: h.max, dead: 0, board: false, ground: true, atk: null, study: 0, inv: 1, lv: 0, lean: 0 });
	for (const k of ['dodge', 'dodgeC', 'dartC', 'waveC', 'hurt', 'fight', 'combo', 'glide']) h[k] = 0;
	rideReset();
	lens.clear();
	h.coat.fresh = true;
	buildBeasts([]);
	for (const b of beasts) b.beam = game.mkBeam([1, 0.25, 0.12]);
	dress();
	for (const i of ['menu', 'end', 'card']) $(i).hidden = true;
	begin();
}

function sure(b, f) {
	// cancella la partita: il primo tocco chiede, il secondo entro tre secondi fa
	const txt = b.textContent;
	let id = 0;
	const back = () => {
		clearTimeout(id);
		id = 0;
		b.textContent = txt;
	};
	b.onclick = () => {
		if (id) {
			back();
			f();
			return;
		}
		b.textContent = 'Sicuro? Premi ancora';
		id = setTimeout(back, 3000);
	};
}
// La prima volta che una cosa si disegna la scheda grafica si ferma a prepararla: pochi decimi di secondo, che in mezzo a una lotta
// si vedono come uno scatto. Qui, mentre il gioco sta ancora caricando, si disegna una cosa per ogni tipo, dentro un punto solo.
function scalda() {
	const S = world.scene,
		vis = new Map(),
		via = [],
		tipi = new Set(),
		quanti = [];
	// chi nasce soltanto in battaglia si presenta adesso
	for (const t of ['giro', 'stella']) lampo(t, [0, 0, 0], [0, 1, 0], 1, 0.1, [1, 1, 1], [1, 1, 1]);
	game.wave(0, 0, null, 1);
	via.push(new THREE.Mesh(dartG, dartM));
	const tiratore = beasts.find(b => b.sfera);
	if (tiratore) {
		via.push(saetta(tiratore));
		world.lights.splice(world.lights.indexOf(via[1].luce), 1);
	}
	S.add(...via);
	const uno = sc => {
		// di ogni tipo si accende un solo esempio, con tutti quelli che lo reggono
		const L = [];
		sc.traverse(o => {
			vis.set(o, [o.visible, o.frustumCulled]);
			const m = o.material,
				g = o.geometry;
			if (!m || !g || !g.attributes.position) return;
			const k = [m.vertexShader, m.fragmentShader, JSON.stringify(m.defines), m.blending, m.blendSrc, m.blendDst, m.depthWrite, m.side, !!o.isInstancedMesh, !!o.isSkinnedMesh, Object.keys(g.attributes)].join('|');
			if (!tipi.has(k)) L.push(o);
			tipi.add(k);
		});
		sc.traverse(o => (o.visible = o === sc));
		for (const o of L) {
			o.frustumCulled = false;
			if (o.isInstancedMesh) {
				quanti.push([o, o.count]);
				o.count = Math.max(1, o.count);
			}
			for (let q = o; q; q = q.parent) q.visible = true;
		}
	};
	const dentro = (rt, sc, c, solo) => {
		rt.scissor.set(0, 0, 1, 1);
		rt.scissorTest = true;
		R.setRenderTarget(rt);
		sc.overrideMaterial = solo || null;
		R.render(sc, c);
		sc.overrideMaterial = null;
		rt.scissorTest = false;
		R.setRenderTarget(null);
	};
	try {
		mandaOssa(R);
		uno(S);
		dentro(post.main, S, cam);
		for (const sc of scalda.ombre) {
			// le ombre: stesse forme, altri disegni
			tipi.clear();
			uno(sc);
			dentro(casc[0].rt, sc, casc[0].cam);
		}
		trail.n = 21;
		stamp(hero.pos.x + 32, hero.pos.z, 0.1, 0.1, 0, 0, 0);
		drawTrail(R, hero.pos);
		lens.live = 1;
		drawLens(R);
	} catch (e) {
		console.warn('scalda', e);
	}
	lens.live = 0;
	for (const [o, [v, f]] of vis) [o.visible, o.frustumCulled] = [v, f];
	for (const [o, n] of quanti) o.count = n;
	for (const o of lampi.l) o.on = o.m.visible = false;
	game.waves.splice(0).forEach(waveOff);
	S.remove(...via);
	game.force = true;
}
scalda.ombre = []; // altre scene che disegnano ombre, le aggiunge chi le crea
async function boot() {
	const bar = document.querySelector('#load i'),
		nap = () => new Promise(r => setTimeout(r, 0)),
		pr = async v => {
			bar.style.transform = `scaleX(${v})`;
			await nap();
		};
	setTouch(inp.touch);
	$('snd').innerHTML = SND(false);
	drawPad();
	try {
		// sulla tela finisce solo l'immagine gia pronta: i quattro campioni e la profondita servono alla scena, non qui
		R = new THREE.WebGLRenderer({ canvas: $('c'), antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
		if (!R.capabilities.isWebGL2) throw 0;
	} catch (e) {
		$('sub').textContent =
			'Questo dispositivo non riesce a mostrare la grafica 3D del gioco. Prova con un browser aggiornato o da un computer.';
		$('load').hidden = true;
		return;
	}
	world.scene.autoUpdate = false;
	$('c').addEventListener('webglcontextlost', gfxLost);
	$('c').addEventListener('webglcontextrestored', gfxBack);
	cam = new THREE.PerspectiveCamera(58, 1, 0.12, 5200);
	dpr = Math.min(maxDpr(), inp.touch ? 1.5 : 1.6);
	addEventListener('resize', () => {
		fit.resize = true;
	});
	const D = {},
		names = ['a', 'b', 't2', 't3', 't4', 't5'];
	let got = 0;
	const tex = f => new Promise((ok, no) => new THREE.TextureLoader().load(f, ok, undefined, no));
	let ra, rn, rs, mo, co;
	try {
		[ra, rn, rs, mo, co] = await Promise.all([
			tex('data/roccia.jpg'),
			tex('data/roccia_n.jpg'),
			tex('data/sabbia.jpg'),
			tex('data/luna.png'),
			tex('data/corazza.jpg'),
			...names.map(async n => {
				D[n] = await (await fetch(`data/rock_${n}.json`)).json();
				await pr((++got / 6) * 0.3);
			})
		]);
	} catch (e) {
		return guasto('Non riesco a caricare le montagne. Controlla la connessione e riprova.');
	}
	rs.flipY = false; // le pendenze seguono gli assi della trama
	co.flipY = false;
	for (const t of [ra, rn, rs, co]) {
		t.wrapS = t.wrapT = THREE.RepeatWrapping;
		t.anisotropy = 8;
	}
	U.uRA.value = ra;
	U.uRN.value = rn;
	U.uSR.value = rs;
	U.uCN.value = co;
	U.uDT.value = detailTexture();
	const s = loadSave();
	if (s.t !== null) clock.t = s.t;
	skyState();
	await buildGround(v => pr(0.3 + v * 0.4), D);
	buildRocks(D);
	await pr(0.6);
	buildTowers();
	await pr(0.7);
	accumula();
	buildWater();
	bakeGround(R);
	buildSand();
	buildSky(R, mo);
	await pr(0.8);
	buildGate();
	buildItems();
	buildProps();
	buildWhirls();
	for (const q of items)
		if (s.it.includes(q.key)) {
			q.got = true;
			q.k = 0;
			if (q.t === 'nucleo') {
				q.b.tw.pow = q.b.tw.powG = 1;
				q.b.tw.mesh.material.uniforms.uPow.value = 1;
			}
		}
	world.scene.updateMatrixWorld(true);
	buildShadows();
	buildTrail(R);
	buildDust();
	buildPost(R);
	size();
	game.force = true;
	await pr(0.86);
	buildHero();
	buildRide();
	await pr(0.9);
	Object.assign(game, { done: s.done, play: s.play, won: s.won });
	buildBeasts(game.done);
	dartG = dartGeo();
	dartM = toonMat({ line: 0.008 });
	waveMat = new THREE.ShaderMaterial({
		transparent: true,
		depthWrite: false,
		side: THREE.DoubleSide,
		uniforms: { uK: { value: 1 } },
		vertexShader:
			'attribute float aV;varying float vV;void main(){vV=aV;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
		fragmentShader:
			'precision highp float;varying float vV;uniform float uK;void main(){vec3 c=vV>.90?vec3(.03,.035,.05):vV>.62?vec3(1.):vec3(.10,.82,1.);float a=vV>.62?1.:vV*.9;gl_FragColor=vec4(c,a*smoothstep(0.,.25,uK));}'
	});
	buildBeams();
	for (const t of world.towers) if (has(t.id)) t.mesh.material.uniforms.uCol.value = t.goal = 1;
	if (SIX.every(has))
		for (const t of world.towers) if (t.id === 'porta' || t.id === 'gate') t.mesh.material.uniforms.uCol.value = t.goal = 1;
	dress();
	const old = s.done.length || s.it.length || s.play > 20; // c'e una partita da continuare
	hero.pos.set(START[0], groundAt(...START), START[1]);
	if (old && s.p) libera(hero.pos.set(s.p[0], s.p[1] ?? groundAt(s.p[0], s.p[2]), s.p[2]));
	hero.yaw = Math.PI;
	await pr(0.96);
	bindInput();
	armBind();
	legaMappa();
	vetLega();
	optText();
	$('gra').onclick = () => setGfx(!gfx.alta);
	$('sab').onclick = () => {
		lens.on = !lens.on;
		remember('mare-di-sabbia-visuale', lens.on ? 'si' : 'no');
		optText();
		if (!lens.on) {
			lens.clear();
			draw();
		}
	};
	$('play').onclick = begin;
	for (const k of ['anew', 'again', 'rst']) sure($(k), restart);
	$('res').onclick = () => pause(false);
	$('pau').onclick = () => pause(true);
	$('snd').onclick = toggleSnd;
	count();
	$('ora').onclick = () => {
		const n = clock.t > clock.day * 0.98;
		clock.t = n ? clock.day * 0.72 : clock.day + clock.night * 0.3;
		skyState();
		game.repaint = game.force = true;
		$('ora').textContent = n ? 'Passa alla notte' : 'Passa al giorno';
		tick(0.016);
		draw();
	};
	$('cok').onclick = closeCard;
	$('stay').onclick = () => {
		$('end').hidden = true;
		game.end = false;
		game.on = true;
		lock();
	};
	document.addEventListener('visibilitychange', () => {
		if (document.hidden) game.on ? pause(true) : SFX.quiet(true);
		else if (!game.paused) SFX.quiet(false);
	});
	if (old) {
		$('play').textContent = 'Continua';
		$('anew').hidden = false;
	}
	game.title = true;
	R.compile(world.scene, cam); // tutti i materiali subito: niente scatti la prima volta che compare qualcosa
	tick(0.016);
	draw();
	await pr(0.98);
	scalda();
	draw();
	await pr(1);
	$('load').hidden = true;
	$('go').hidden = false;
	if (!window.__T)
		requestAnimationFrame(t => {
			last = t;
			frame(t);
		});
	window.ready = 1;
}
boot().catch(e => {
	console.error(e);
	guasto('Qualcosa si è rotto mentre preparavo il deserto. Riprova.');
});
