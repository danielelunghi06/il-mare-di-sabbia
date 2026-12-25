'use strict';
// L'introduzione: un film girato dentro il gioco, nei luoghi veri. Un'idea sola: qui tutto ha un prezzo, e si paga con il corpo.
// Le bestie hanno dato le zampe, le piante le foglie, i Ceduti le mani. La tribu ha dato la memoria: per questo tocca al ragazzo andare a vedere.

const prol = { S: null, t: 0, pronta: false, b: null };
const gyP = (x, z, u = 0) => groundAt(x, z) + u,
	mixP = (a, b, u) => a.map((v, i) => lerp(v, b[i], u)),
	liscio = u => u * u * (3 - 2 * u),
	oraP = t => {
		clock.t = t;
		skyState();
		game.repaint = game.force = true;
	},
	// il ragazzo sta vicino alla cinepresa anche quando non si vede: le ombre e le piante si preparano attorno a lui
	mettiR = (x, z, yaw = 0) => {
		setBoard(false);
		hero.pos.set(x, gyP(x, z), z);
		hero.vel.set(0, 0, 0);
		hero.yaw = hero.dir = yaw;
		hero.ground = true;
		hero.coat.fresh = true;
		prato.at[0] = 1e9;
	},
	bestiaP = (i, dx, dz) => {
		const b = beasts[i];
		prol.b = b;
		b.pos.set(b.home.x, gyP(b.home.x, b.home.z), b.home.z);
		mettiR(b.pos.x + dx, b.pos.z + dz, 0);
		b.obj.visible = true;
		return b;
	},
	attoreP = (x, z, yaw, posa, tinta) => {
		const c = new Ceduto({ id: 'attore', x, z, s: 1.05, tinta }, 90 + ceduti.l.length);
		c.yaw = yaw;
		c.pos.set(x, gyP(x, z), z);
		c.P = PC[posa].slice();
		c.posaP = PC[posa];
		for (const q of c.arti) q.w = c.mondo(...c.riposo(q.n));
		ombreCeduti.add(...c.ombra);
		ceduti.l.push(c);
		prol.att.push(c);
		return c;
	},
	recita = (c, dt, t, posa, k, fur, gola) => {
		c.posa(PC[posa], k, dt);
		c.furia = damp(c.furia, fur, 5, dt);
		c.gola.value = damp(c.gola.value, gola, 9, dt);
		c.anima(dt, t);
		const u = c.tech.uniforms;
		u.uCol.value = u.uPow.value = c.furia;
		u.uBase.value = c.pos.y - 0.3;
		u.uTop.value = c.pos.y + 2.5;
		c.pelle.uniforms.uAcc.value = c.furia;
		c.obj.visible = true;
	};
prol.att = [];
const PROLOGO = [
	{
		dur: 4.4,
		testo: 'Qui c’era il mare.',
		prep() {
			oraP(clock.day * 0.9);
			const a = rovine.W([84, 2, 20]);
			mettiR(a[0], a[2]);
			voce.onde?.(11);
		},
		cam(u) {
			const e = liscio(u),
				a = rovine.W([lerp(88, 80, e), 2, lerp(25, 17, e)]),
				b = rovine.W([lerp(44, 50, e), 9, 0]);
			return [[a[0], gyP(a[0], a[2], lerp(4.6, 2.6, e)), a[2]], b, 58];
		}
	},
	{
		dur: 4.6,
		testo: 'La nave lo aspetta ancora.',
		prep() {
			oraP(clock.day * 0.9);
			const a = rovine.W([-30, 5, 0]);
			mettiR(a[0], a[2]);
		},
		cam(u) {
			const a = rovine.W([lerp(-36, -22, u), 9, lerp(-1.6, 1.2, u)]),
				b = rovine.W([34, 10, 0]);
			return [[a[0], gyP(a[0], a[2], 1.7), a[2]], [b[0], gyP(b[0], b[2], 5.4), b[2]], 66, 0.03 * Math.sin(u * 3)];
		}
	},
	{
		dur: 5.4,
		testo: 'Quando l’acqua se n’è andata, la città è rimasta sola con le luci accese.',
		prep() {
			oraP(clock.day + clock.night * 0.36);
			mettiR(0, 560);
			this.w = world.towers.map(t => t.mesh.material.uniforms.uPow).filter(Boolean);
			this.v = this.w.map(q => q.value);
			voce.ronzio?.(5);
		},
		passo(t) {
			// i palazzi hanno ancora la corrente; poi, uno alla volta, si spengono
			prol.vene = 0;
			this.w.forEach((q, i) => (q.value = 1 - sst(3.2 + ((i * 5) % 7) * 0.22, 3.5 + ((i * 5) % 7) * 0.22, t)));
		},
		cam(u) {
			const e = liscio(u);
			return [[lerp(26, 6, e), gyP(0, 600, lerp(40, 30, e)), lerp(640, 604, e)], [lerp(-6, -20, e), gyP(0, 430, lerp(4, 10, e)), 400], 60];
		},
		fine() {
			this.w.forEach((q, i) => (q.value = this.v[i]));
		}
	},
	{
		dur: 5.6,
		testo: 'Allora dalla sabbia è salita una malattia che non uccideva. Faceva scambi.',
		prep() {
			oraP(clock.day + clock.night * 0.5);
			mettiR(-28, 420);
			this.g = viva.u.uGl;
		},
		passo(t) {
			prol.vene = lerp(0.02, 1, sst(0.5, 4.2, t)); // il labirinto cresce mentre lo guardi
		},
		cam(u) {
			const e = liscio(u);
			return [[lerp(-22, -31, e), gyP(-24, 428, lerp(1.5, 5.4, e)), lerp(431, 427, e)], [lerp(-31, -50, e), gyP(-34, 412, lerp(-1.6, -0.6, e)), lerp(414, 386, e)], 64];
		}
	},
	{
		dur: 2.7,
		testo: 'Lo scorpione ha dato la chela.',
		taglio: true,
		prep() {
			oraP(clock.day * 0.3);
			const b = bestiaP(0, 7, 7);
			b.set('chase');
			b.yaw = 0.8;
			b.furia = 0;
		},
		passo(t, dt) {
			const b = prol.b;
			b.set('chase');
			b.furia = clamp(t * 0.8 - 0.2, 0, 1);
			b.pos.set(b.home.x, gyP(b.home.x, b.home.z), b.home.z);
			b.update(dt, game.t);
			b.tech.uniforms.uCol.value = b.furia;
		},
		cam(u) {
			const c = prol.b.pos,
				a = 0.5 + u * 0.7,
				r = lerp(5.6, 4.2, liscio(u));
			return [[c.x + Math.sin(a) * r, gyP(c.x + Math.sin(a) * r, c.z + Math.cos(a) * r, 1.0 + 0.4 * u), c.z + Math.cos(a) * r], [c.x, c.y + 1.1, c.z], 52];
		}
	},
	{
		dur: 2.6,
		testo: 'Il serpente ha dato la schiena.',
		taglio: true,
		prep() {
			oraP(clock.day * 0.42);
			const b = bestiaP(2, 9, 6);
			b.set('chase');
		},
		passo(t, dt) {
			const b = prol.b;
			if (b.st !== 'chase' && b.st !== 'wind') b.set('chase');
			b.update(dt, game.t);
			b.tech.uniforms.uCol.value = clamp(t * 0.9, 0, 1);
		},
		cam(u) {
			const b = prol.b,
				h = b.P ? b.P[0] : b.pos.toArray(),
				a = 0.6 + u * 0.5;
			prol.occhi = prol.occhi && u > 0.02 ? mixP(prol.occhi, h, 0.1) : [...h];
			const c = prol.occhi;
			return [[c[0] + Math.sin(a) * 3.1, gyP(c[0] + Math.sin(a) * 3.1, c[2] + Math.cos(a) * 3.1, 0.75), c[2] + Math.cos(a) * 3.1], [c[0], gyP(c[0], c[2], 0.75), c[2]], 56];
		}
	},
	{
		dur: 2.8,
		testo: 'L’aquila ha dato le piume.',
		taglio: true,
		prep() {
			oraP(clock.day * 0.62);
			const b = bestiaP(4, 14, 10);
			b.set('chase');
			this.g = null;
		},
		passo(t, dt) {
			const b = prol.b;
			if (b.st !== 'chase' && b.st !== 'wind') b.set('chase');
			b.update(dt, game.t);
			b.tech.uniforms.uCol.value = clamp(t * 0.9, 0, 1);
			this.g = this.g === null ? b.yaw : this.g + angDiff(this.g, b.yaw) * (1 - Math.exp(-5 * dt));
		},
		cam(u) {
			// in volo accanto a lei, dal lato dell'ala che non e piu sua
			const b = prol.b,
				c = b.core(),
				g = this.g ?? b.yaw,
				F = [Math.sin(g), 0, Math.cos(g)],
				X = [Math.cos(g), 0, -Math.sin(g)],
				k = liscio(u),
				q = mad(mad(c, F, lerp(3.9, 1.7, k)), X, lerp(-1.6, -3.4, k));
			return [[q[0], c[1] + lerp(-1.7, -1.05, k), q[2]], mad(mad(c, X, -0.75), F, 0.1), lerp(52, 46, k), lerp(-0.05, 0.07, k)];
		}
	},
	{
		dur: 3.2,
		testo: 'Gli alberi hanno dato la linfa.',
		prep() {
			// di notte, con la luna dietro: nelle crepe della dracena scorre il sangue
			oraP(clock.day + clock.night * 0.35);
			const p = esotiche.posti.dracena[0];
			mettiR(p[0] + 6, p[2] + 6);
			this.p = p;
		},
		cam(u) {
			// dalla ferita alla chioma: si parte con il naso sulla corteccia
			const [x, y, z, s, H] = this.p,
				k = liscio(clamp(u * 1.15 - 0.08, 0, 1)),
				a = x * 0.7 + z + lerp(0.2, 0.5, k),
				d = lerp(2.7, H * s * 0.98, k),
				c = [x + Math.sin(a) * d, 0, z + Math.cos(a) * d];
			c[1] = Math.max(gyP(c[0], c[2], 0.5), y + lerp(2.1, 1.1, k));
			return [c, [x + Math.cos(a) * lerp(0, 0.5, k), y + H * s * lerp(0.235, 0.44, k), z - Math.sin(a) * lerp(0, 0.5, k)], lerp(46, 60, k)];
		}
	},
	{
		dur: 3.4,
		testo: 'Da allora nessuno è più riuscito a fermarli.',
		prep() {
			oraP(clock.day * 0.6);
			mettiR(-60, 392);
		},
		cam(u) {
			const e = liscio(u);
			return [mixP([-66, gyP(-66, 402, 2.4), 402], [-73, gyP(-71, 398, 7), 398], e), mixP([-84, gyP(-84, 414, 4), 414], [-88, gyP(-84, 414, 12), 420], e), 60];
		}
	},
	{ dur: 2.1, testo: 'Poi è toccato a noi.', nero: true, prep() {} },
	{
		dur: 4.6,
		testo: 'Alcuni hanno dato gli occhi, la voce, le mani. Li chiamiamo Ceduti.',
		prep() {
			oraP(clock.day + clock.night * 0.3);
			const [x, z] = [-16, 440];
			mettiR(x + 9, z + 6);
			this.c = attoreP(x, z, 0.5, 'ascolta', [1, 1, 1]);
			this.d = attoreP(x - 4.2, z - 7, 0.9, 'disegno', [0.8, 0.76, 0.8]);
			this.e = attoreP(x + 5.6, z - 11, 0.2, 'disegno', [1.05, 0.95, 0.9]);
		},
		passo(t, dt) {
			prol.radura = true;
			this.c.trema = 0.25 + 0.75 * sst(2.6, 4.2, t);
			recita(this.c, dt, game.t, 'ascolta', 4, 0.05, 0.32);
			recita(this.d, dt, game.t, 'disegno', 4, 0, 0);
			recita(this.e, dt, game.t, 'disegno', 4, 0, 0);
			if (t > 2.4 && ((t * 11) | 0) !== this.q) {
				this.q = (t * 11) | 0;
				voce.molla?.(0.9, 2);
			}
		},
		cam(u) {
			const c = this.c.pos,
				a = 1.05 - 0.28 * u,
				r = lerp(4.2, 2.7, liscio(u));
			return [[c.x + Math.sin(a) * r, gyP(c.x + Math.sin(a) * r, c.z + Math.cos(a) * r, lerp(0.9, 0.55, u)), c.z + Math.cos(a) * r], [c.x + 0.25, c.y + 0.55, c.z + 0.2], 48];
		}
	},
	{
		dur: 4.4,
		testo: 'Se cammini, ti sentono.',
		gia: true,
		prep() {
			const [x, z] = [-16, 440];
			mettiR(x + 9, z + 6);
			[this.c, this.d, this.e] = prol.att;
			for (const c of prol.att) c.st = 'ulula';
		},
		passo(t, dt) {
			prol.radura = true;
			for (const [c, a] of [[this.c, 0], [this.d, 0.9], [this.e, 1.5]]) {
				c.t = Math.max(0, t - a);
				const su = t > a;
				recita(c, dt, game.t, su ? 'ulula' : c === this.c ? 'ascolta' : 'disegno', su ? 5.5 : 4, su ? 1 : 0, su ? 0.42 + 0.06 * Math.sin(t * 49) : 0);
				if (su && c.t > 0.5 && !c.gridato) {
					c.gridato = true;
					c.ulula();
				}
			}
		},
		cam(u) {
			// controluce: la cinepresa sta dalla parte opposta alla luna
			const c = this.c.pos,
				m = clock.moon,
				l = Math.hypot(m[0], m[2]) || 1,
				r = 4.9,
				x = c.x - (m[0] / l) * r,
				z = c.z - (m[2] / l) * r;
			return [[x, Math.max(gyP(x, z, 0.35), c.y + 0.15), z], [c.x, c.y + lerp(1.3, 1.95, liscio(clamp(u * 2, 0, 1))), c.z], lerp(58, 50, u)];
		},
		fine() {
			cedutiGiro(false);
		}
	},
	{
		dur: 5.2,
		testo: 'Noi le mani le abbiamo tenute.',
		prep() {
			oraP(clock.day + clock.night * 0.42);
			mettiR(3, 609.5, Math.PI);
			prol.luce = 1;
		},
		cam(u) {
			// lungo la fila di mani in basso
			const q = lerp(0.56, 0.68, liscio(u)),
				d = lerp(1.5, 2.5, liscio(u));
			return [CAMPO.sullaParete(q, 0.74, d), CAMPO.sullaParete(q + 0.02, lerp(0.78, 0.66, u), -0.9), 46];
		},
		fine() {
			prol.luce = 0;
		}
	},
	{
		dur: 5.4,
		testo: 'Abbiamo dato la memoria. Di tutto quello che vedi non sappiamo più il nome.',
		prep() {
			oraP(clock.day * 0.915);
			mettiR(3, 609.5, Math.PI);
			prol.ragazzo = true;
		},
		cam(u) {
			const e = liscio(u);
			return [mixP([0.9, gyP(0.9, 616.2, 1.05), 616.2], [5.4, gyP(5.2, 622, 3.1), 622.4], e), mixP([-1.6, gyP(-1.6, 613.4, 0.75), 613.2], [-3, gyP(0, 605, 2.2), 600], e), lerp(46, 60, e)];
		}
	},
	{
		dur: 7.4,
		testo: 'Vai. Guarda. Riporta.',
		titolo: 3.0,
		prep() {
			oraP(clock.day * 0.93);
			this.c = new THREE.CatmullRomCurve3([[6, 566], [-6, 520], [14, 488], [-8, 446], [-30, 392], [4, 350], [-20, 296]].map(([x, z]) => new THREE.Vector3(x, 0, z)));
			const strada = this.c.getSpacedPoints(160);
			prato.salta = o => strada.some(k => Math.hypot(k.x - o.x, k.z - o.z) < 4.4);
			prato.at = [1e9, 0, 0];
			const p = this.c.getPointAt(0.02),
				q = this.c.getPointAt(0.06);
			mettiR(p.x, p.z, Math.atan2(q.x - p.x, q.z - p.z));
			setBoard(true);
			game.title = false;
			game.on = true;
			game.calm = true;
			prol.ragazzo = true;
			this.s = 0.03;
			this.o = null;
		},
		prima: 26,
		passo(t, dt) {
			// segue la vena sulla tavola
			const h = hero.pos;
			let m = 1e9,
				k0 = this.s;
			for (let k = 0; k < 40; k++) {
				const s = Math.min(1, this.s + k * 0.004),
					p = this.c.getPointAt(s),
					d = Math.hypot(p.x - h.x, p.z - h.z);
				if (d < m) {
					m = d;
					k0 = s;
				}
			}
			this.s = k0;
			const q = this.c.getPointAt(Math.min(1, k0 + 0.05)),
				w = Math.atan2(q.x - h.x, q.z - h.z);
			inp.mx = 0;
			inp.my = 1;
			camS.yaw = w;
			hero.yaw += angDiff(hero.yaw, w) * 0.12;
		},
		cam(u, dt) {
			const h = hero.pos,
				a = hero.dir + Math.PI - 0.5 + 0.35 * u,
				r = 4.4,
				c = [h.x + Math.sin(a) * r, 0, h.z + Math.cos(a) * r];
			c[1] = Math.max(gyP(c[0], c[2], 0.9), h.y + 1.35);
			this.o = this.o ? mixP(this.o, c, 1 - Math.exp(-16 * dt)) : c;
			return [this.o, [h.x + Math.sin(hero.dir) * 3, h.y + 1.25, h.z + Math.cos(hero.dir) * 3], 66];
		},
		fine() {
			inp.my = 0;
			game.on = false;
			game.title = true;
			setBoard(false);
			prato.salta = null;
			prato.at = [1e9, 0, 0];
		}
	}
];
// i rumori di ogni scena, oltre al tamburo e al flauto: [secondo, cosa]
const SUONI_P = {
	1: [[0.7, () => voce.cigolio?.(0.8, 1.1)], [2.6, () => voce.cigolio?.(0.6, 0.8)]],
	// la citta e vuota e da qualche parte un telefono suona ancora
	2: [[2.0, () => voce.telefono?.(0.34)]],
	4: [[0.1, () => SFX.rattle(0.5)], [0.6, () => SFX.carica(2)]], // sale, e si taglia prima dello sparo
	5: [[0.05, () => SFX.rattle(1.6)], [1.15, () => SFX.hiss()]],
	6: [[0.25, () => SFX.cry()], [0.95, () => SFX.wing()], [1.5, () => SFX.wing()], [2.05, () => SFX.wing()]],
	// un cuore
	9: [0.2, 0.52, 1.2, 1.52].map((t, i) => [t, () => voce.tamburo(0, i % 2 ? 0.34 : 0.6)])
};
// ---------------------------------------------------------------- proiettore
function scenaProl(i) {
	const p = prol,
		vecchia = p.S;
	if (vecchia && vecchia.fine) vecchia.fine();
	p.i = i;
	p.sq = 0;
	p.S = PROLOGO[i];
	p.t = 0;
	p.pronta = false;
	p.vene = null;
	if (p.radura) prato.at = [1e9, 0, 0];
	p.radura = false;
	p.ragazzo = false;
	p.occhi = null;
	p.b = null;
	const S = p.S,
		via = () => {
			if (!rac.on || p.S !== S) return;
			if (!S.gia || !p.att.length) S.prep();
			if (S.gia) S.prep();
			// un attimo al buio: le cose vicine si preparano, la tavola prende velocita
			p.C = S.cam ? S.cam(0, 0.03) : null;
			for (let k = 0; k < (S.prima || 3); k++) {
				S.passo && S.passo(0, 1 / 30);
				tick(1 / 30);
			}
			p.pronta = true;
			S.nero || S.taglio || voce.colpoP?.(i);
			if (S.taglio) voce.tamburo(0, 1);
		};
	window.__FILM ? via() : setTimeout(via, 0);
}
function iniziaRacconto(poi_) {
	rac.on = true;
	rac.fine = poi_;
	rac.zitto = 1e9;
	prol.gl = null;
	mostra('rac', true);
	maniReperti(false);
	requestAnimationFrame(() => $('rac').classList.add('on'));
	$('nero').style.opacity = 0;
	rac.luce ??= { p: [0, 0, 0], c: [1.5, 0.78, 0.34], r: 9, on: 0 };
	if (!world.lights.includes(rac.luce)) world.lights.push(rac.luce);
	$('ptit').classList.remove('on');
	scenaProl(0);
}
function finisciRacconto() {
	if (!rac.on || rac.esce) return;
	rac.esce = true;
	$('nero').style.opacity = 1;
	$('rac').classList.remove('on');
	setTimeout(() => {
		const S = prol.S;
		S && S.fine && S.fine();
		if (prol.att.length) PROLOGO.find(s => s.gia).fine();
		rac.on = rac.esce = false;
		rac.visto = true;
		rac.zitto = 0;
		rac.luce.on = 0;
		U.uSto.value = 1;
		if (prol.radura) prato.at = [1e9, 0, 0];
		prol.radura = false;
		prol.S = null;
		for (const b of beasts) {
			if (b.uomo) continue;
			b.pos.copy(b.home);
			b.pos.y = groundAt(b.home.x, b.home.z);
			b.furia = 0;
			b.set('idle');
		}
		$('ptit').classList.remove('on');
		$('pnero').style.opacity = 0;
		mostra('rac', false);
		maniReperti(true);
		game.play = 0;
		mettiR(...START, Math.PI);
		rac.fine && rac.fine();
		$('nero').style.opacity = 0;
	}, 650);
}
// la cinepresa: chiamata a ogni fotogramma al posto di quella del gioco
function camRacconto(dt) {
	const p = prol,
		S = p.S;
	if (!S) return;
	if (p.pronta) p.t += dt;
	const u = clamp(p.t / S.dur, 0, 1),
		e = $('rac').firstElementChild;
	if (p.pronta && S.passo) S.passo(p.t, Math.max(dt, 1e-3));
	for (const L = SUONI_P[p.i]; p.pronta && L && p.sq < L.length && L[p.sq][0] <= p.t; ) L[p.sq++][1]();
	U.uSto.value = p.vene ?? 1;
	rac.luce.on = p.luce ? 1.15 * (0.84 + 0.09 * Math.sin(game.t * 8.7) + 0.07 * Math.sin(game.t * 13.9 + 1)) : 0;
	if (S.cam) {
		const C = p.pronta ? S.cam(u, dt) : p.C || S.cam(0, dt),
			por = cam.aspect < 1.2 ? clamp(1.2 / cam.aspect, 1, 1.75) : 1;
		metticam(C[0], C[1], (Math.atan(Math.tan((C[2] * Math.PI) / 360) * por) * 360) / Math.PI, C[3] || 0);
		if (p.luce) rac.luce.p = add(C[0], [0.2, 0.9, 0.2]);
		for (const m of [hero.obj, hero.skin, hero.coat.mesh]) m.visible = p.ragazzo;
	}
	if (p.radura) {
		prato.at = cam.position.toArray();
		for (const n of viva.near) n.q.visible = false;
	}
	// parole e buio
	const T = p.t,
		su = p.pronta ? (S.taglio ? sst(0.05, 0.25, T) * sst(S.dur - 0.02, S.dur - 0.25, T) : sst(0.3, 0.85, T) * sst(S.dur - 0.05, S.dur - 0.5, T)) : 0,
		apre = S.taglio ? 0.07 : 0.35;
	prol.nero = S.nero ? 1 : p.pronta ? Math.max(1 - sst(0.02, apre, T), sst(S.dur - (S.taglio ? 0.06 : 0.3), S.dur, T)) : 1;
	if (e.textContent !== S.testo) e.textContent = S.testo;
	const via = S.titolo ? sst(S.titolo, S.titolo - 0.5, T) : 1;
	e.style.opacity = S.titolo ? Math.min(sst(0.3, 0.85, T), via) : su;
	$('pnero').style.opacity = prol.nero;
	if (S.titolo) $('ptit').classList.toggle('on', T > S.titolo && T < S.dur - 0.6);
	if (p.pronta && T >= S.dur) p.i + 1 < PROLOGO.length ? scenaProl(p.i + 1) : finisciRacconto();
}
{
	const s = document.createElement('style');
	s.textContent = `#pnero{position:fixed;inset:0;background:#0a0604;opacity:0;pointer-events:none}
#rac p{opacity:1;transition:none;position:relative;z-index:2;text-wrap:balance}#rac button{z-index:3}
#ptit{position:fixed;left:50%;top:36%;transform:translate(-50%,-50%) scale(.97);opacity:0;transition:opacity 1.1s,transform 4s;pointer-events:none;z-index:2;text-align:center}
#ptit.on{opacity:1;transform:translate(-50%,-50%) scale(1.03)}
#ptit canvas{width:min(620px,80vw);height:auto;filter:drop-shadow(0 2px 0 rgba(27,17,11,.9)) drop-shadow(0 0 22px rgba(27,17,11,.7))}`;
	document.head.append(s);
	const r = $('rac'),
		n = document.createElement('div'),
		t = document.createElement('div');
	n.id = 'pnero';
	t.id = 'ptit';
	t.setAttribute('aria-hidden', 'true');
	r.prepend(n);
	r.append(t);
	r.insertBefore(r.querySelector('p'), n);
	t.append(insegnaTitolo());
}
// ---------------------------------------------------------------- la musica dell'introduzione
{
	const c = () => voce.c && !SFX.muted && voce.c;
	const rumore_ = (at, d, f0, f1, a, q, tipo = 'lowpass') => {
		const C = voce.c,
			n = C.currentTime + at,
			s = C.createBufferSource(),
			b = C.createBiquadFilter(),
			g = C.createGain();
		s.buffer = voce.nb;
		s.loop = true;
		b.type = tipo;
		b.Q.value = q;
		b.frequency.setValueAtTime(f0, n);
		b.frequency.linearRampToValueAtTime(f1, n + d * 0.45);
		b.frequency.linearRampToValueAtTime(f0, n + d);
		g.gain.setValueAtTime(0.0001, n);
		g.gain.linearRampToValueAtTime(a, n + d * 0.45);
		g.gain.linearRampToValueAtTime(0.0001, n + d);
		s.connect(b);
		b.connect(g);
		g.connect(voce.out);
		s.start(n, Math.random());
		s.stop(n + d + 0.05);
	};
	// il mare che non c'e piu: tre onde, poi basta
	voce.onde = d => {
		if (!c()) return;
		for (let i = 0; i < 3; i++) {
			rumore_(i * 3.1, 4.2, 260, 1500 - i * 260, 0.3 - i * 0.07, 0.4);
			rumore_(i * 3.1 + 1.3, 2.8, 2200, 5200, 0.05 - i * 0.012, 0.6, 'bandpass');
		}
	};
	voce.ronzio = d => {
		if (!c()) return;
		const C = voce.c,
			n = C.currentTime;
		for (const [f, a] of [[50, 0.09], [100, 0.05], [150.4, 0.03], [3000, 0.004]]) {
			const x = C.createOscillator(),
				g = C.createGain();
			x.type = f < 200 ? 'sawtooth' : 'sine';
			x.frequency.value = f;
			g.gain.setValueAtTime(0.0001, n);
			g.gain.linearRampToValueAtTime(a, n + 0.8);
			g.gain.setValueAtTime(a, n + d - 1);
			g.gain.linearRampToValueAtTime(0.0001, n + d);
			x.connect(g);
			g.connect(voce.out);
			x.start(n);
			x.stop(n + d + 0.1);
		}
	};
	// una nota per scena
	const NOTE = { 0: [[1.2, 220, 2.4]], 1: [[0.6, 246.9, 1.2], [1.9, 220, 2.2]], 2: [[0.8, 164.8, 3]], 3: [[0.4, 220, 1.2], [1.7, 233.1, 1.4], [3.2, 207.7, 2]], 7: [[0.3, 277.2, 1], [1.4, 329.6, 1.6]], 8: [[0.2, 370, 0.8], [1.1, 440, 2]], 12: [[0.5, 220, 1.4], [2, 277.2, 1], [3.1, 329.6, 1.8]], 13: [[0.4, 329.6, 1.2], [1.8, 277.2, 1], [3, 246.9, 1.9]], 14: [[0.4, 220, 0.5], [1, 277.2, 0.5], [1.6, 329.6, 1.2], [3.1, 440, 1.2], [4.4, 493.9, 0.6], [5, 440, 2]] };
	voce.colpoP = i => {
		if (!c()) return;
		voce.tamburo(0, i === 10 ? 1 : 0.6);
		if (i === 14) for (let k = 0; k < 9; k++) voce.tamburo(0.75 + k * 0.62, k % 2 ? 0.45 : 0.9);
		for (const [a, f, d] of NOTE[i] || []) voce.flauto(a, f, d);
	};
}

// ---------------------------------------------------------------- la tappa dei Ceduti nel giro dei luoghi
function cedutiGiro(v) {
	for (const c of prol.att.splice(0)) {
		lasciaOssa(c.sk);
		world.scene.remove(c.obj);
		ombreCeduti.remove(...c.ombra);
		ceduti.l.splice(ceduti.l.indexOf(c), 1);
	}
	if (prol.radura) {
		prol.radura = false;
		prato.at = [1e9, 0, 0];
	}
	if (!v) return;
	const [x, z] = [-16, 440];
	attoreP(x, z, 0.5, 'ascolta', [1, 1, 1]);
	attoreP(x - 4.2, z - 7, 0.9, 'disegno', [0.8, 0.76, 0.8]);
	attoreP(x + 5.6, z - 11, 0.2, 'disegno', [1.05, 0.95, 0.9]);
}
function camCeduti(dt, G, fov) {
	// ascolta, si alza, ululano in tre, si abbassa e ti gira la testa. Poi da capo
	const T = G.t % 13,
		[c, d, e] = prol.att,
		m = clock.moon,
		l = Math.hypot(m[0], m[2]) || 1,
		u = sst(4.2, 6.2, T) * (1 - sst(12, 13, T));
	if (!c) return;
	prol.radura = true;
	prato.at = cam.position.toArray();
	for (const n of viva.near) n.q.visible = false;
	for (const [q, a] of [[c, 4.6], [d, 5.5], [e, 6.1]]) {
		const su = T > a && T < a + 2.6;
		q.st = su ? 'ulula' : 'chase';
		q.t = T - a;
		q.trema = q === c ? sst(2.4, 4.4, T) : 0;
		recita(q, dt, game.t, su ? 'ulula' : T > a ? 'basso' : q === c ? 'ascolta' : 'disegno', su ? 5.5 : 4, T > a ? 1 : 0.03, su ? 0.44 + 0.06 * Math.sin(T * 49) : T > a ? -0.5 : q === c ? 0.32 : 0);
		if (su && q.t > 0.5 && !q.gridato && !storia.spenta) {
			q.gridato = true;
			q.ulula();
		} else if (T < a) q.gridato = false;
		q.obj.visible = !storia.spenta; // com'era prima: qui non c'era nessuno
	}
	const p = c.pos,
		A = [p.x + 3.3, 0, p.z + 1.9],
		B = [p.x - (m[0] / l) * 4.8, 0, p.z - (m[2] / l) * 4.8];
	A[1] = groundAt(A[0], A[2]) + 0.75;
	B[1] = Math.max(groundAt(B[0], B[2]) + 0.4, p.y + 0.2);
	metticam(mix3(A, B, u), [p.x + 0.2 * (1 - u), p.y + lerp(0.62, 1.75, u), p.z], fov);
}
