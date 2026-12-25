'use strict';
// La vetrina: lo scorpione nuovo da girare con il dito, di giorno e di notte, spento e in battaglia. Serve a scegliere lo stile.

const vet = { on: false, yaw: 0.35, pitch: 0.1, zoom: 1, drag: -99, acceso: true, notte: false, vecchio: false, mossa: 0, save: null, qui: [48, 622], verso: 0.35 };
const VDATI = { k: 'scorpione', imp: 'x3', x: vet.qui[0], z: vet.qui[1], s: 1.45, hp: 360 };

function vetApri(da) {
	const h = hero;
	vet.on = true;
	vet.save = {
		p: h.pos.toArray(),
		vel: h.vel.toArray(),
		yaw: h.yaw,
		board: h.board,
		boardK: h.boardK,
		ground: h.ground,
		dead: h.dead,
		fight: h.fight,
		t: clock.t,
		title: game.title,
		da,
		cam: { ...camS, pos: camS.pos.clone(), tgt: camS.tgt.clone() }
	};
	game.title = false;
	game.paused = false;
	clock.run = false;
	$('hud').hidden = $('title').hidden = $('menu').hidden = true;
	$('vet').hidden = false;
	const [x, z] = vet.qui,
		f = [Math.sin(vet.verso), Math.cos(vet.verso)],
		hx = x + f[0] * 5.6 + f[1] * 4.4,
		hz = z + f[1] * 5.6 - f[0] * 4.4;
	h.pos.set(hx, groundAt(hx, hz), hz);
	h.vel.set(0, 0, 0);
	Object.assign(h, { yaw: Math.atan2(x - hx, z - hz), board: false, boardK: 0, ground: true, dead: 0, hurt: 0, atk: null, fight: 5, study: 0, look: 0 });
	h.coat.fresh = true;
	h.surf = h.indoor = null;
	rideReset();
	lens.clear();
	SFX.init();
	SFX.quiet(false);
	if (!vet.nuovo) {
		vet.nuovo = new Scorpione(VDATI, 8);
		vet.antico = new Scorpion(VDATI, 8);
		for (const b of [vet.nuovo, vet.antico]) b.allungo = 9;
	}
	for (const b of [vet.nuovo, vet.antico]) {
		b.pos.set(x, groundAt(x, z), z);
		b.yaw = vet.verso;
		for (const l of b.legs) l.w = null;
	}
	vet.yaw = 1.5;
	vet.pitch = 0.09;
	vet.zoom = 1;
	vet.drag = game.t;
	vetOra(vet.notte);
	vetStato();
}
function vetOra(n) {
	vet.notte = n;
	clock.t = n ? clock.day + clock.night * 0.42 : clock.day * 0.22;
	skyState();
	game.repaint = game.force = true;
}
function vetStato() {
	$('vora').textContent = vet.notte ? 'Giorno' : 'Notte';
	$('vacc').textContent = vet.acceso ? 'Spegni' : 'Accendi';
	$('vold').textContent = vet.vecchio ? 'Scorpione nuovo' : "Com'era prima";
	$('vacc').hidden = vet.vecchio;
	for (const b of [vet.nuovo, vet.antico]) {
		const v = (b === vet.antico) === vet.vecchio;
		b.obj.visible = v;
		if (b.fx) b.fx.visible = v;
		b.set(vet.acceso || vet.vecchio ? 'chase' : 'idle');
	}
	game.force = true;
}
function vetAnimali(dt) {
	const b = vet.vecchio ? vet.antico : vet.nuovo,
		[x, z] = vet.qui;
	b.cd = 99;
	b.wander = 99;
	b.goal = null;
	b.pos.set(x, groundAt(x, z), z);
	b.yaw = vet.verso;
	if ((b.st === 'chase' || b.st === 'home') && !vet.acceso && !vet.vecchio) b.set('idle');
	b.update(dt, game.t);
	if (b.st === 'home') b.set('chase');
	if (vet.vecchio) b.tech.uniforms.uCol.value = 0;
	else b.tech.uniforms.uCol.value = b.furia;
	stepShots(dt);
}
function vetCam(dt) {
	const [x, z] = vet.qui,
		f = [Math.sin(vet.verso), Math.cos(vet.verso)],
		por = cam.aspect < 0.9,
		c = [x + f[0] * 1.5, groundAt(x, z) + 2.15, z + f[1] * 1.5],
		d = (por ? 19 : 9.8) * vet.zoom,
		p = vet.pitch;
	if (game.t - vet.drag > 6) vet.yaw += dt * 0.12;
	game.sh = Math.max(0, game.sh - dt * 1.1);
	const s = game.sh * game.sh * 1.4,
		k = () => (Math.random() - 0.5) * s;
	const X = c[0] + Math.sin(vet.yaw) * Math.cos(p) * d,
		Z = c[2] + Math.cos(vet.yaw) * Math.cos(p) * d;
	cam.position.set(X + k(), Math.max(c[1] + Math.sin(p) * d, groundAt(X, Z) + 0.45) + k(), Z + k());
	cam.fov = por ? 56 : 50;
	cam.near = 0.12;
	cam.updateProjectionMatrix();
	cam.lookAt(c[0], c[1] + (por ? -0.6 : 0), c[2]);
	cam.updateMatrixWorld();
	cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
	for (const m of [hero.obj, hero.skin, hero.coat.mesh]) m.visible = true;
	game.foe = null;
}
function vetChiudi() {
	const h = hero,
		s = vet.save;
	vet.on = false;
	for (const b of [vet.nuovo, vet.antico]) {
		b.obj.visible = false;
		if (b.fx) {
			b.fx.visible = false;
			b.luce.on = 0;
		}
	}
	$('vet').hidden = true;
	$('hud').hidden = false;
	h.pos.fromArray(s.p);
	h.vel.fromArray(s.vel);
	Object.assign(h, { yaw: s.yaw, board: s.board, boardK: s.boardK, ground: s.ground, dead: s.dead, fight: s.fight });
	h.coat.fresh = true;
	clock.t = s.t;
	clock.run = true;
	skyState();
	game.repaint = game.force = true;
	Object.assign(camS, s.cam);
	camS.init = false;
	camS.hid = undefined;
	if (s.board) rideReset();
	if (s.title) {
		game.title = true;
		$('title').hidden = false;
	} else {
		game.paused = true;
		$('menu').hidden = false;
		SFX.quiet(true);
	}
	tick(0.016);
	draw();
}
function vetLega() {
	const P = {},
		cv = $('c');
	let q0 = 0;
	$('vatt').onclick = () => {
		const b = vet.vecchio ? vet.antico : vet.nuovo,
			M = ['claw', 'dart', 'tail'];
		if (b.st === 'wind' || b.st === 'strike') return;
		vet.acceso = true;
		vetStato();
		b.mode = M[vet.mossa++ % 3];
		b.windT = b.mode === 'dart' ? 1.5 : 1.05;
		b.set('wind');
		b.mode === 'dart' && b.sfera ? SFX.carica(b.windT) : SFX.wind();
	};
	$('vacc').onclick = () => {
		vet.acceso = !vet.acceso;
		SFX.ui();
		vetStato();
	};
	$('vora').onclick = () => {
		vetOra(!vet.notte);
		SFX.ui();
		vetStato();
	};
	$('vold').onclick = () => {
		vet.vecchio = !vet.vecchio;
		SFX.ui();
		vetStato();
	};
	$('vx').onclick = () => {
		SFX.ui();
		vetChiudi();
	};
	cv.addEventListener('pointerdown', e => {
		if (!vet.on) return;
		P[e.pointerId] = [e.clientX, e.clientY];
		q0 = 0;
		try {
			cv.setPointerCapture(e.pointerId);
		} catch (x) {}
	});
	addEventListener('pointermove', e => {
		const p = P[e.pointerId];
		if (!vet.on || !p) return;
		const ids = Object.keys(P),
			dx = e.clientX - p[0],
			dy = e.clientY - p[1];
		P[e.pointerId] = [e.clientX, e.clientY];
		vet.drag = game.t;
		if (ids.length > 1) {
			const [a, b] = ids.map(i => P[i]),
				l = Math.hypot(a[0] - b[0], a[1] - b[1]);
			if (q0) vet.zoom = clamp((vet.zoom * q0) / l, 0.3, 1.8);
			q0 = l;
		} else {
			vet.yaw -= dx * 0.0085;
			vet.pitch = clamp(vet.pitch + dy * 0.006, -0.25, 1.25);
		}
	});
	for (const n of ['pointerup', 'pointercancel'])
		addEventListener(n, e => {
			delete P[e.pointerId];
			q0 = 0;
		});
	cv.addEventListener(
		'wheel',
		e => {
			if (!vet.on) return;
			e.preventDefault();
			vet.drag = game.t;
			vet.zoom = clamp(vet.zoom * (1 + e.deltaY * 0.001), 0.3, 1.8);
		},
		{ passive: false }
	);
	addEventListener(
		'keydown',
		e => {
			if (vet.on && e.code === 'Escape') {
				e.stopImmediatePropagation();
				inp.escT = performance.now();
				vetChiudi();
			}
		},
		true
	);
	$('tovet').onclick = () => vetApri('title');
}
