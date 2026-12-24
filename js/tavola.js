'use strict';
// La tavola: guida spericolata, derapata con scatto, salto caricato, acrobazie, corsa sui muri, cadute.
// Qui stanno anche cio che la guida alza e lascia: onda di sabbia, scia dei propulsori, granelli nel vento, sabbia sulla visuale.
// Convenzione: h.dir cresce girando a sinistra; h.lean positivo = piegato a destra.

const RIDE_MAX = 54,
	RIDE_G = 16; // metri al secondo, metri al secondo quadrato
const ride = {};
function rideReset() {
	Object.assign(ride, {
		drift: 0,
		ch: 0,
		lv: 0,
		boost: 0,
		jc: 0,
		air2: false,
		tk: null,
		res: null,
		done: [],
		wall: null,
		wallC: 0,
		wipe: 0,
		w0: 0,
		w1: 0,
		wx: 'x',
		gv: 0,
		grip: 7.5,
		slip: 0,
		from: null,
		t0: 0,
		nearT: 0,
		nearC: 0,
		hitT: 9,
		path: [],
		pathC: 0,
		ec: 0,
		eg: 0,
		lensT: 0,
		last: null,
		sprayC: 0,
		rideT: 0
	});
}
rideReset();
const TRICKS = {
	fx: ['Capriola', 'Doppia capriola', 'Tripla capriola'],
	bx: ['Capriola indietro', 'Doppia capriola indietro', 'Tripla capriola indietro'],
	y: ['Giro', 'Doppio giro', 'Triplo giro'],
	z: ['Vite', 'Doppia vite', 'Tripla vite'],
	w: ['Muro']
};

let trkT = 0;
function trickText(a, b = '') {
	const e = $('trk');
	e.firstElementChild.textContent = a;
	e.lastElementChild.textContent = b;
	e.classList.remove('on');
	void e.offsetWidth;
	e.classList.add('on');
	trkT = 1.9;
}

function rideBoost(h, dv, T, lv) {
	// spinta nella direzione della punta
	const q = Math.min(RIDE_MAX, Math.hypot(h.vel.x, h.vel.z) + dv);
	h.vel.x = Math.sin(h.dir) * q;
	h.vel.z = Math.cos(h.dir) * q;
	ride.boost = Math.max(ride.boost, T);
	ride.slip = 0;
	SFX.boost(lv);
	flash('lines', 0.3 + 0.16 * lv, 340);
	game.shake(0.1 + 0.05 * lv);
	burst(h.pos.x - Math.sin(h.dir) * 0.9, h.pos.y + 0.15, h.pos.z - Math.cos(h.dir) * 0.9, 5 + lv * 4, 3.5, 0.08, 0.4, 2, 4);
}
function endDrift(h) {
	const r = ride,
		l = r.lv;
	r.drift = 0;
	r.ch = r.lv = 0;
	if (l && Math.hypot(h.vel.x, h.vel.z) > 5) rideBoost(h, [0, 4, 8, 13][l], [0, 0.5, 0.9, 1.5][l], l);
}
function lift(h, vy) {
	const r = ride;
	if (r.drift) endDrift(h);
	h.ground = false;
	h.airT = 0.2;
	h.vel.y = Math.min(vy, 24);
	r.from = [h.pos.x, h.pos.z];
	r.t0 = game.t;
	r.air2 = false;
	r.done = [];
	r.wall = null;
}
function crash(h, a, ax) {
	// caduta: rotola, perde velocita, poi e di nuovo in piedi sulla tavola
	const r = ride;
	r.wipe = 1.15;
	r.wx = ax || 'x';
	r.w0 = a || 0;
	const s = (a || 1) < 0 ? -1 : 1;
	r.w1 = s * TAU * (Math.floor(Math.abs(a || 0) / TAU) + 2);
	r.tk = null;
	r.res = null;
	r.done = [];
	r.drift = r.ch = r.lv = r.boost = r.jc = 0;
	r.wall = null;
	h.vel.x *= 0.42;
	h.vel.z *= 0.42;
	h.hp = Math.max(Math.min(h.hp, 1), h.hp - 6);
	h.calmT = 0;
	h.inv = Math.max(h.inv, 0.8);
	h.atk = null;
	game.shake(0.42);
	SFX.crash();
	lens.hit(1.25, 0, -0.4);
	burst(h.pos.x, h.pos.y + 0.3, h.pos.z, 22, 5, 1.2, 0.9, 0);
	burst(h.pos.x, h.pos.y + 0.3, h.pos.z, 26, 6, 0.04, 0.8, 1, 9);
	trickText('Caduta');
}

function rideHit(h, hit) {
	// urto contro muro o roccia: di striscio ci corre sopra, di faccia cade
	const r = ride;
	let m = null,
		v = 0;
	for (const q of hit) {
		const d = h.vel.x * q[0] + h.vel.z * q[2];
		if (d < v) {
			v = d;
			m = q;
		}
	}
	if (!m) return;
	const sp = Math.hypot(h.vel.x, h.vel.z),
		vn = -v;
	r.hitT = 0;
	r.nearT = 0;
	if (r.wall) {
		const n = nrm([r.wall.n[0] + m[0], 0, r.wall.n[2] + m[2]]);
		r.wall.n = n;
		r.wall.miss = 0;
		h.vel.x -= m[0] * v;
		h.vel.z -= m[2] * v;
		return;
	}
	if (sp > 13 && vn / sp < 0.74 && r.wallC <= 0 && r.wipe <= 0 && !r.tk && h.vel.y > -14) {
		const L = [],
			p = [h.pos.x - m[0] * 0.3, h.pos.y + 2.4, h.pos.z - m[2] * 0.3];
		bldPush(p, 0.3, 0.7, L);
		if (!L.length) rockPush(p, 0.75, L);
		if (L.length) {
			const tx = h.vel.x - m[0] * v,
				tz = h.vel.z - m[2] * v,
				k = (sp * 0.98) / (Math.hypot(tx, tz) || 1),
				vy = h.ground ? 4.6 + sp * 0.11 : Math.max(h.vel.y, 3);
			if (h.ground) lift(h, vy);
			else h.vel.y = vy;
			h.vel.x = tx * k;
			h.vel.z = tz * k;
			h.dir = Math.atan2(tx, tz);
			r.wall = { n: [m[0], 0, m[2]], t: 0, miss: 0 };
			r.jc = 0;
			SFX.land(0.5);
			game.shake(0.14);
			burst(h.pos.x, h.pos.y + 0.3, h.pos.z, 8, 4, 0.08, 0.4, 2, 8);
			return;
		}
	}
	if (vn > 19 && r.wipe <= 0) {
		h.vel.x -= m[0] * v * 1.3;
		h.vel.z -= m[2] * v * 1.3;
		h.dir = Math.atan2(h.vel.x, h.vel.z);
		crash(h, 0, 'x');
		return;
	}
	h.vel.x -= m[0] * v * 1.22;
	h.vel.z -= m[2] * v * 1.22;
	if (vn > 4) {
		h.dir = Math.atan2(h.vel.x, h.vel.z);
		if (r.drift) {
			r.drift = 0;
			r.ch = r.lv = 0;
		}
		game.shake(Math.min(0.4, vn * 0.02));
		SFX.land(clamp(vn / 20, 0.1, 1));
		burst(h.pos.x, h.pos.y + 0.5, h.pos.z, 8, 4, 0.1, 0.4, 2, 9);
	}
}

function rideMove(h, dt, ctl, mv, wa, sf) {
	const r = ride,
		N = sf.n,
		sand = sf.k === 'sabbia';
	r.rideT += dt;
	if (r.wipe > 0) ctl = false;
	if (!ctl) mv = 0;
	const steer = ctl ? inp.mx : 0,
		hold = ctl && inp.dodgeH;
	let sp = Math.hypot(h.vel.x, h.vel.z),
		va = sp > 0.6 ? Math.atan2(h.vel.x, h.vel.z) : h.dir,
		turn = 0;
	const set = () => {
		h.vel.x = Math.sin(va) * sp;
		h.vel.z = Math.cos(va) * sp;
	};
	r.boost = Math.max(0, r.boost - dt);
	r.wallC = Math.max(0, r.wallC - dt);
	r.nearC = Math.max(0, r.nearC - dt);
	r.pathC = Math.max(0, r.pathC - dt);
	r.lensT = Math.max(0, r.lensT - dt);
	r.hitT += dt;
	if (r.wipe > 0 && (r.wipe -= dt) <= 0) {
		r.wipe = 0;
		SFX.board(true);
	}
	if (r.res) {
		r.res.a = damp(r.res.a, 0, 13, dt);
		if (Math.abs(r.res.a) < 0.01) r.res = null;
	}

	if (h.ground) {
		if (!r.drift && hold && sp > 8 && Math.abs(steer) > 0.22) {
			r.drift = -Math.sign(steer);
			r.ch = r.lv = 0;
			SFX.drift();
		}
		if (r.drift && (!hold || sp < 5)) {
			endDrift(h);
			sp = Math.hypot(h.vel.x, h.vel.z);
			va = sp > 0.6 ? Math.atan2(h.vel.x, h.vel.z) : h.dir;
		}
		if (r.drift) {
			h.dir += r.drift * (1.55 + 1.25 * clamp(-steer * r.drift, -1, 1)) * (1 - 0.2 * sst(15, 45, sp)) * dt;
			r.grip = 1.7;
			turn = r.drift;
		} else {
			turn = mv > 0.12 ? clamp(angDiff(h.dir, wa) * 1.4, -1, 1) : 0;
			h.dir += turn * 2.9 * (1 - 0.42 * sst(12, 45, sp)) * dt;
			r.grip = damp(r.grip, 7.5, 5, dt);
		}
		const s = clamp(angDiff(va, h.dir), -1.15, 1.15);
		h.dir = va + s;
		va += s * (1 - Math.exp(-r.grip * dt));
		r.slip = angDiff(va, h.dir);
		if (r.drift) {
			r.ch += dt * (0.45 + 0.95 * Math.min(1, Math.abs(r.slip) / 0.9));
			const l = r.ch > 2.3 ? 3 : r.ch > 1.25 ? 2 : r.ch > 0.5 ? 1 : 0;
			if (l > r.lv) {
				r.lv = l;
				SFX.level(l);
				burst(h.pos.x, h.pos.y + 0.15, h.pos.z, 6, 3, 0.07, 0.35, 2, 5);
			}
		}
		// il pendio spinge, il motore aiuta, la sabbia frena
		const sl = N[0] * Math.sin(va) + N[2] * Math.cos(va),
			back = !r.drift && mv > 0.2 && Math.abs(angDiff(h.dir, wa)) > 2.3;
		let a =
			sl * (sl > 0 ? 44 : lerp(13, 34, sst(0.38, 0.6, -sl))) -
			(0.02 * sp + 0.0036 * sp * sp) * (r.boost > 0 ? 0.55 : 1) -
			Math.abs(r.slip) * sp * 0.1;
		if (back) a -= 20;
		else if (mv > 0.12) a += 15 * mv * (1 - sst(15, 31, sp));
		if (r.boost > 0) a += 17 * (1 - sst(38, 54, sp));
		if (r.wipe > 0) a -= sp * 1.2;
		sp = clamp(sp + a * dt, 0, RIDE_MAX);
		set();
		h.lean = damp(h.lean, -turn * sst(1, 9, sp) * (r.drift ? 1.7 : 0.9), 8, dt);
		rideSpray(h, dt, sp, va, sand);
		// salto: tieni premuto per caricare, lascia per staccare
		if (ctl && inp.jump) r.jc = Math.min(1, r.jc + dt / 0.6);
		else if (ctl && (r.jc > 0 || inp.jumpQ > 0)) {
			const c = r.jc;
			inp.jumpQ = 0;
			r.jc = 0;
			lift(h, 7.6 + 6.6 * c + Math.min(3, sp * 0.06) + Math.max(0, r.gv));
			SFX.jump();
			if (c > 0.5) SFX.boost(0);
			burst(h.pos.x, h.pos.y + 0.1, h.pos.z, (7 + c * 8) | 0, 2.4 + 2 * c, 1, 0.7, 0);
		} else r.jc = 0;
	} else if (r.wall) {
		const w = r.wall,
			n = w.n;
		w.t += dt;
		w.miss += dt;
		const v = h.vel.x * n[0] + h.vel.z * n[2];
		let tx = h.vel.x - n[0] * v,
			tz = h.vel.z - n[2] * v;
		h.vel.y -= (w.t < 0.8 ? 5 : 16) * dt;
		va = h.dir = Math.atan2(tx, tz);
		r.slip = 0;
		h.lean = damp(h.lean, 0, 8, dt);
		h.airT = 0.3;
		if (Math.random() < dt * 60)
			puff(
				h.pos.x - n[0] * 0.3 - Math.sin(va) * 0.6,
				h.pos.y + 0.1,
				h.pos.z - n[2] * 0.3 - Math.cos(va) * 0.6,
				n[0] * 2 + Math.random() * 2 - 1,
				1 + Math.random() * 2,
				n[2] * 2 + Math.random() * 2 - 1,
				0.07,
				0.4,
				2,
				8
			);
		const off = (k, vy) => {
			h.vel.x = tx + n[0] * k;
			h.vel.z = tz + n[2] * k;
			h.vel.y = vy;
			if (w.t > 0.35) r.done.push(['w', 1]);
			r.wall = null;
			r.wallC = 0.45;
			r.t0 = game.t;
			r.air2 = false;
		};
		if (ctl && inp.jumpQ > 0) {
			inp.jumpQ = 0;
			off(10, 10.5);
			SFX.jump();
			SFX.boost(0);
			burst(h.pos.x, h.pos.y + 0.3, h.pos.z, 10, 5, 0.09, 0.45, 2, 6);
		} else if (w.t > 1.9 || w.miss > 0.14 || Math.hypot(tx, tz) < 8) off(w.miss > 0.14 ? 0 : 3, h.vel.y);
		else {
			h.vel.x = tx - n[0] * 3;
			h.vel.z = tz - n[2] * 3;
		}
	} else {
		const w = mv > 0.12 && !r.tk ? clamp(angDiff(va, wa), -1, 1) : 0;
		va += w * 1.15 * dt;
		set();
		h.dir += angDiff(h.dir, va) * (1 - Math.exp(-5 * dt));
		r.slip = 0;
		h.lean = damp(h.lean, -w * 0.5, 6, dt);
		h.airT = (h.airT || 0) + dt;
		h.vel.y -= (r.tk && Math.abs(h.vel.y) < 5 ? 10.5 : RIDE_G) * dt;
		const hg = h.pos.y - sf.y;
		if (ctl && r.jc > 0 && !inp.jump && game.t - r.t0 < 0.2) {
			h.vel.y = Math.max(h.vel.y, 0) + 7.6 + 6.6 * r.jc;
			r.jc = 0;
			SFX.jump();
		} else if (!inp.jump || game.t - r.t0 > 0.2) r.jc = 0;
		if (ctl && inp.jumpQ > 0 && !r.air2 && game.t - r.t0 > 0.16) {
			inp.jumpQ = 0;
			r.air2 = true;
			h.vel.y = Math.max(h.vel.y * 0.5, 0) + 9;
			sp = Math.min(RIDE_MAX, sp + 3);
			set();
			SFX.boost(1);
			game.shake(0.08);
			burst(h.pos.x, h.pos.y - 0.05, h.pos.z, 12, 4, 0.09, 0.45, 2, 4);
		}
		if (ctl && !r.tk && hg > 0.7 && inp.dodgeH && inp.dodgeT >= r.t0 - 0.04) {
			const tg = (h.vel.y + Math.sqrt(h.vel.y * h.vel.y + 2 * RIDE_G * hg)) / RIDE_G;
			if (tg > 0.3) {
				const X = inp.mx,
					Y = inp.my,
					k = Math.abs(X) > Math.abs(Y) && Math.abs(X) > 0.3 ? 'y' : Y > 0.3 ? 'fx' : Y < -0.3 ? 'bx' : 'z';
				r.tk = { k, ax: k.length > 1 ? 'x' : k, s: k === 'y' ? -Math.sign(X) : k === 'bx' ? -1 : 1, a: 0, w: 2, out: false };
				r.res = null;
				inp.dodgeT = -9;
				SFX.trick(0);
			}
		}
		if (r.tk) {
			const q = r.tk,
				W = q.ax === 'y' ? 9.6 : 7.6;
			if (!hold) q.out = true;
			if (!q.out) {
				q.w = damp(q.w, W, 14, dt);
				const o = (q.a / TAU) | 0;
				q.a += q.w * dt;
				if (((q.a / TAU) | 0) > o) SFX.trick(o + 1);
			} else {
				const n = Math.max(1, (q.a / TAU) % 1 < 0.1 ? Math.floor(q.a / TAU) : Math.ceil(q.a / TAU)),
					g = n * TAU;
				q.w = damp(q.w, W * 1.12, 14, dt);
				q.a = q.a > g ? Math.max(g, q.a - 6 * dt) : Math.min(g, q.a + q.w * dt);
				if (q.a === g) {
					r.done.push([q.k, n]);
					r.tk = null;
					SFX.trick(n);
				}
			}
		}
	}

	h.yaw = h.dir;
	const y0 = h.pos.y;
	slide(h, dt);
	sp = Math.hypot(h.vel.x, h.vel.z);
	va = sp > 0.6 ? Math.atan2(h.vel.x, h.vel.z) : h.dir;
	if (sp > 12)
		for (const b of beasts)
			if (
				!b.dead &&
				!b.gone &&
				!b.high &&
				gapTo(b, h.pos.x, h.pos.z) < 0.5 &&
				h.pos.y - groundAt(h.pos.x, h.pos.z) < 2.2 * b.s &&
				!(b.ram > game.t)
			) {
				b.ram = game.t + 1.2;
				b.hurt((18 + (r.boost > 0 ? 14 : 0)) * power(), h.dir, { push: 6, big: true, stun: 0.6 });
				h.vel.multiplyScalar(r.boost > 0 ? 0.85 : 0.6);
				game.freeze = 0.06;
				game.shake(0.3);
				flash('lines', 0.9, 260);
			}
	if (Math.max(Math.abs(h.pos.x), Math.abs(h.pos.z)) > EDGE - 12) {
		h.pos.x = clamp(h.pos.x, -EDGE, EDGE);
		h.pos.z = clamp(h.pos.z, -EDGE, EDGE);
		if (game.on) hintEdge();
	}
	rideNear(h, sp, dt);
	rideWakes(h, sp);

	// terra e distacco: si stacca solo dove il terreno scende davvero sotto la traiettoria
	const s1 = surfAt(h.pos.x, h.pos.y, h.pos.z, 1),
		g1 = s1.y,
		L = s1.l || sf.l,
		fx = Math.sin(va),
		fz = Math.cos(va);
	if (h.ground) {
		const gv =
			s1.k === 'sabbia'
				? ((groundAt(h.pos.x + fx * 1.2, h.pos.z + fz * 1.2) - groundAt(h.pos.x - fx * 1.2, h.pos.z - fz * 1.2)) / 2.4) * sp
				: clamp((g1 - y0) / Math.max(dt, 1e-4), -20, 20);
		r.gv = lerp(r.gv, gv, 1 - Math.exp(-22 * dt));
		if (g1 < h.pos.y - (L ? 2.2 : 0.45 + sp * dt * 1.1)) lift(h, clamp(r.gv, -6, 14));
		else {
			let fly = false;
			if (sp > 11 && !L && r.wipe <= 0) {
				const at = t =>
					h.pos.y +
					r.gv * t -
					(RIDE_G / 2) * t * t -
					surfAt(h.pos.x + h.vel.x * t, h.pos.y + r.gv * t, h.pos.z + h.vel.z * t, 1.2).y;
				fly = at(0.24) > (r.drift ? 1.2 : 0.4) && at(0.12) > 0.02;
			}
			if (fly) {
				const v = r.gv,
					c = ctl && inp.jump && r.jc > 0.1 ? 7.6 + 6.6 * r.jc : 0;
				r.jc = 0;
				lift(h, c + (v > 0 ? v * 1.14 + 0.6 : c ? 0 : v));
				if (c) SFX.boost(0);
				if (v > 5) {
					SFX.jump();
					hintOnce(
						'trk',
						'In aria tieni premuto Maiusc: acrobazie. La direzione sceglie quale.',
						'In aria tieni premuto schiva: acrobazie. Il pollice sinistro sceglie quale.',
						5
					);
				}
			} else {
				h.pos.y = g1;
				h.vel.y = 0;
				h.airT = 0;
			}
		}
	}
	if (!h.ground) {
		if (
			h.vel.y > 0 &&
			(bldCeil(h.pos.x, h.pos.y + 1, h.pos.y + 1.8 + h.vel.y * dt, h.pos.z) ||
				rockRay([h.pos.x, h.pos.y + 1, h.pos.z], [h.pos.x, h.pos.y + 1.85 + h.vel.y * dt, h.pos.z]) < 1)
		)
			h.vel.y = 0;
		h.pos.y += h.vel.y * dt;
		if (h.pos.y <= g1) rideLand(h, -h.vel.y, s1, sp, fx, fz);
	}
}

function rideLand(h, v, s1, sp, fx, fz) {
	const r = ride,
		q = r.tk;
	h.pos.y = s1.y;
	h.ground = true;
	h.airT = 0;
	h.vel.y = 0;
	r.jc = 0;
	r.wall = null;
	h.land = clamp(v / 14, 0, 1);
	SFX.land(h.land);
	camS.dipV = -Math.min(5.5, v * 0.3);
	const sand = s1.k === 'sabbia',
		K = sst(5, 20, v);
	if (sand && v > 3.5) {
		for (let i = 0; i < 6 + 26 * K; i++) {
			const a = Math.random() * TAU,
				s = (1.4 + 3.6 * K) * (0.5 + 0.7 * Math.random()),
				f = 0.72 + 0.22 * Math.random();
			puff(
				h.pos.x + Math.cos(a) * 0.3,
				s1.y + 0.1,
				h.pos.z + Math.sin(a) * 0.3,
				h.vel.x * f + Math.cos(a) * s,
				1.4 + (1.5 + 4.6 * K) * Math.random(),
				h.vel.z * f + Math.sin(a) * s,
				0.45 + 0.8 * K * Math.random(),
				0.55 + 0.35 * K,
				3,
				8.5
			);
		}
		burst(h.pos.x, s1.y + 0.1, h.pos.z, (6 + v * 1.2) | 0, 1.6 + v * 0.24, 1.15, 0.85, 0);
		burst(h.pos.x, s1.y + 0.1, h.pos.z, (v * 2) | 0, 2 + v * 0.32, 0.036, 0.8, 1, 9);
		stamp(h.pos.x, h.pos.z, 0.5 + K * 0.5, 0.7 + K * 0.6, h.dir, 0.8, 0.8);
		wake.kick = Math.max(wake.kick, K);
		if (v > 7) lens.hit(0.22 + 0.75 * K, 0, -1);
	}
	if (v > 9) game.shake(0.1 + 0.22 * K);
	if (q) {
		const n = Math.round(q.a / TAU),
			rem = q.a - n * TAU;
		r.tk = null;
		if (Math.abs(rem) > (q.ax === 'y' ? 1.55 : 1.2)) {
			crash(h, q.a * q.s, q.ax);
			return;
		}
		if (n) r.done.push([q.k, n]);
		r.res = { ax: q.ax, a: rem * q.s };
	}
	// chi atterra in discesa tiene la velocita della caduta, chi atterra in salita ne perde
	const sl = s1.n[0] * fx + s1.n[2] * fz,
		k = clamp(sp + Math.max(0, v) * (sl > 0 ? sl * 0.75 : sl * 0.3), 0, RIDE_MAX) / (sp || 1);
	if (sp > 1) {
		h.vel.x *= k;
		h.vel.z *= k;
	}
	r.gv = -sl * sp;
	h.dir = sp > 1 ? Math.atan2(h.vel.x, h.vel.z) : h.dir;
	r.grip = 7.5;
	const d = r.from ? Math.hypot(h.pos.x - r.from[0], h.pos.z - r.from[1]) : 0,
		far = d > 45 ? `Volo di ${Math.round(d)} metri` : '';
	if (r.done.length) {
		const T = r.done.reduce((s, [, n]) => s + n, 0),
			m = r.done
				.slice(-3)
				.map(([a, n]) => TRICKS[a][Math.min(n, TRICKS[a].length) - 1])
				.join(' + ');
		trickText(m, far);
		rideBoost(h, 3 + 3 * Math.min(T, 4), 0.4 + 0.3 * Math.min(T, 4), Math.min(3, T));
	} else if (far) trickText(far);
	r.done = [];
	r.from = null;
}

function rideNear(h, sp, dt) {
	// passare a un soffio da un muro o da un masso da una spinta
	const r = ride;
	if (sp > 24 && r.nearC <= 0 && r.hitT > 0.8 && !r.wall && r.wipe <= 0) {
		const L = [],
			p = [h.pos.x, h.pos.y, h.pos.z];
		bldPush(p, 1.7, 1.7, L);
		if (!L.length) {
			const q = [h.pos.x, h.pos.y + 1, h.pos.z];
			rockPush(q, 1.9, L);
		}
		if (L.length) {
			r.nearT = 0.22;
			return;
		}
	}
	if (r.nearT > 0 && (r.nearT -= dt) <= 0 && r.hitT > 0.8) {
		r.nearT = 0;
		r.nearC = 2.5;
		trickText('Per un soffio');
		if (h.ground) rideBoost(h, 5, 0.5, 1);
		else SFX.trick(1);
	}
}
function rideWakes(h, sp) {
	// dove sei gia passato la sabbia e ancora in aria: attraversarla sporca la visuale
	const r = ride,
		P = r.path;
	if (h.ground && sp > 13) {
		const l = P[P.length - 1];
		if (!l || Math.hypot(l[0] - h.pos.x, l[1] - h.pos.z) > 1.4) P.push([h.pos.x, h.pos.z, game.t]);
	}
	while (P.length && game.t - P[0][2] > 5) P.shift();
	if (r.pathC <= 0 && sp > 10)
		for (const q of P) {
			if (game.t - q[2] < 1.1) break;
			if (Math.hypot(q[0] - h.pos.x, q[1] - h.pos.z) < 2 && h.pos.y - groundAt(h.pos.x, h.pos.z) < 2.5) {
				r.pathC = 0.8;
				lens.hit(0.55, 0, 0);
				burst(h.pos.x, h.pos.y + 0.4, h.pos.z, 10, 3, 1.3, 0.8, 0);
				break;
			}
		}
}

function rideSpray(h, dt, sp, va, sand) {
	// nuvole, granelli, solco: tutto cio che si alza dalla sabbia
	const r = ride,
		sx = Math.sin(h.dir),
		cx = Math.cos(h.dir),
		L = [h.pos.x - sx * 0.7, h.pos.y, h.pos.z - cx * 0.7],
		w = sp / 32,
		d = Math.min(1, Math.abs(r.slip) * 1.1 + Math.abs(h.lean) * 0.22) * sst(4, 16, sp),
		sd = r.slip ? Math.sign(-r.slip) : Math.sign(h.lean) || 1; // la sabbia vola verso l'esterno della curva
	if (sp < 3) {
		r.last = null;
		return;
	}
	if (!sand) {
		r.last = null;
		if (Math.random() < sp * dt * 1.4)
			puff(
				L[0],
				L[1] + 0.05,
				L[2],
				h.vel.x * 0.4 + Math.random() * 2 - 1,
				1 + Math.random() * 2,
				h.vel.z * 0.4 + Math.random() * 2 - 1,
				0.07,
				0.4,
				2,
				8
			);
		return;
	}
	const ox = cx * sd,
		oz = -sx * sd;
	r.ec += dt * (10 + 34 * w + 46 * d);
	r.eg += dt * (14 * w + 190 * d * w + 20 * (r.boost > 0));
	if (r.ec > 6) r.ec = 6;
	if (r.eg > 12) r.eg = 12;
	r.es = (r.es || 0) + dt * (d > 0.25 ? 105 * d * sst(6, 24, sp) : 0) + dt * 64 * sst(16, 42, sp) * (1 - d);
	if (r.es > 8) r.es = 8;
	while (r.es > 1) {
		r.es--;
		const u = Math.random() * 1.3 - 0.5,
			px = L[0] + sx * u + ox * 0.12,
			pz = L[2] + cx * u + oz * 0.12,
			va_ = h.dir - r.slip,
			tx = Math.cos(va_) * sd,
			tz = -Math.sin(va_) * sd,
			s = d * (2.2 + 5.5 * Math.random()),
			f = 0.66 + 0.26 * Math.random(),
			side = d > 0.25 ? 0 : (Math.random() < 0.5 ? -1 : 1) * (1.6 + Math.random());
		puff(
			px,
			L[1] + 0.08,
			pz,
			h.vel.x * f + tx * s + cx * side,
			0.9 + 1.7 * w * Math.random() + (2.2 + 6.4 * Math.random()) * d,
			h.vel.z * f + tz * s - sx * side,
			0.34 + 0.34 * w * Math.random() + 0.85 * d * Math.random(),
			0.4 + 0.5 * d,
			3,
			8.5
		);
	}
	while (r.ec > 1) {
		r.ec--;
		const s = d * (3 + 5 * w) * Math.random() + (Math.random() - 0.5) * 1.6;
		const f = 0.52 + 0.3 * Math.random(),
			b = 0.5 + Math.random() * 0.8;
		puff(
			L[0] - sx * b * 0.3,
			L[1] + 0.1,
			L[2] - cx * b * 0.3,
			h.vel.x * f + ox * s,
			0.5 + (1.1 * w + 2.6 * d) * Math.random(),
			h.vel.z * f + oz * s,
			0.55 + 0.6 * w + 0.8 * d,
			0.5 + 0.45 * w
		);
	}
	while (r.eg > 1) {
		r.eg--;
		const s = d * (4 + 9 * w) * (0.3 + Math.random()) + (Math.random() - 0.5) * 2;
		const f = 0.45 + 0.4 * Math.random();
		puff(
			L[0],
			L[1] + 0.1,
			L[2],
			h.vel.x * f + ox * s,
			1.2 + (2.4 * w + 4.6 * d) * Math.random(),
			h.vel.z * f + oz * s,
			0.018 + 0.02 * Math.random(),
			0.8,
			1,
			11
		);
	}
	const o = r.last,
		D = o ? Math.hypot(h.pos.x - o[0], h.pos.z - o[1]) : 0;
	if (!o || D > 0.16) {
		if (o && D < 6) groove(o[0], o[1], h.pos.x, h.pos.z, (0.24 + 0.46 * d) * (0.93 + 0.14 * Math.random()), 0.8, 0.55 + 0.45 * d);
		r.last = [h.pos.x, h.pos.z];
	}
	if (d > 0.62 && sp > 13 && r.lensT <= 0) {
		r.lensT = 0.16;
		r.sprayC = Math.min(1, r.sprayC + 0.16);
		lens.hit(0.1 + 0.1 * r.sprayC, -r.drift * 0.9 || sd * 0.6, -0.75);
	} else if (d < 0.3) r.sprayC = Math.max(0, r.sprayC - dt);
}

// ---------------------------------------------------------------- onda di sabbia ai lati della tavola: un velo che si alza, si sfilaccia e ricade
const wake = { K: 44, M: 7, s: [], kick: 0, d: 0 };
function buildWake() {
	const { K, M } = wake;
	for (const sd of [1, -1]) {
		const n = K * M,
			g = new THREE.BufferGeometry(),
			ix = [];
		for (let i = 0; i < K - 1; i++)
			for (let j = 0; j < M - 1; j++) {
				const a = i * M + j;
				ix.push(a, a + 1, a + M + 1, a, a + M + 1, a + M);
			}
		const o = { sd, c: [], p: new Float32Array(n * 3), a: new Float32Array(n * 4) };
		g.setAttribute('position', new THREE.BufferAttribute(o.p, 3));
		g.setAttribute('aA', new THREE.BufferAttribute(o.a, 4));
		g.setIndex(ix);
		o.g = g;
		o.m = new THREE.Mesh(
			g,
			new THREE.ShaderMaterial({
				transparent: true,
				depthWrite: false,
				side: THREE.DoubleSide,
				...KEEPA,
				uniforms: U,
				vertexShader:
					'attribute vec4 aA;varying vec4 vA;varying vec3 vW;void main(){vA=aA;vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
				fragmentShader:
					COMMON +
					`varying vec4 vA;varying vec3 vW;void main(){
     float s=vA.x,u=vA.y,t=vA.z,k=vA.w;vec2 q=vec2(s*2.1,u*4.2-t*5.);float n=n2(q*2.3)*.5+n2(q*5.7+9.)*.3+n2(q*17.+3.)*.2,f=n2(vec2(s*46.,u*70.-t*30.));
     float cut=.06+.30*u+.44*t;float a=smoothstep(cut,cut+.24,n)*(1.-smoothstep(.55,1.,t))*k;a*=mix(1.,smoothstep(.30,.75,f),.25+.6*u);a*=smoothstep(1.,.62,u)*smoothstep(.0,.34,u+(n-.5)*.45)*.80;
     vec3 V=normalize(uCam-vW);a*=smoothstep(.8,2.8,length(uCam-vW));if(a<.012)discard;float bk=pow(max(dot(-V,uSun),0.),3.);
     vec3 c=nal(vec3(.66,.42,.25))*(.82+.30*f)*(uAmbA*.62+uSunC*(.30+.20*(1.-u)+.45*smoothstep(.22,.75,uEl))+uSunC*bk*.95+lights(vW,vec3(0.,1.,0.)));gl_FragColor=vec4(outc(c),min(a*.92,.95));}`
			})
		);
		o.m.frustumCulled = false;
		o.m.renderOrder = 69;
		o.m.visible = false;
		world.scene.add(o.m);
		wake.s.push(o);
	}
}
function stepWake(dt) {
	const h = hero,
		r = ride,
		{ K, M } = wake,
		sp = Math.hypot(h.vel.x, h.vel.z),
		on = h.board && h.ground && h.surf && h.surf.k === 'sabbia' && sp > 6 && r.wipe <= 0,
		x = h.pos.x - Math.sin(h.dir) * 0.15,
		z = h.pos.z - Math.cos(h.dir) * 0.15;
	wake.kick = Math.max(0, wake.kick - dt * 3.2);
	for (const o of wake.s) {
		const va = h.dir - r.slip,
			px = Math.cos(va) * o.sd,
			pz = -Math.sin(va) * o.sd,
			qx = Math.cos(h.dir) * o.sd,
			qz = -Math.sin(h.dir) * o.sd,
			out = -r.slip * o.sd,
			bk = 0.55 * Math.min(1, Math.abs(r.slip)),
			ox = lerp(px, qx, 0.3),
			oz = lerp(pz, qz, 0.3),
			bx = x - Math.sin(h.dir) * bk,
			bz = z - Math.cos(h.dir) * bk,
			w = sst(6, 34, sp),
			dr = sst(0.1, 0.85, out) * sst(5, 18, sp),
			ln = Math.max(0, h.lean * o.sd) * 0.22,
			U_ = 0.8 + 2.4 * w + 6.8 * dr + 2 * ln * w + 5.5 * wake.kick,
			O_ = 1.2 + 2.4 * w + 4.6 * dr + 4 * wake.kick;
		for (const c of o.c) c.t += dt;
		while (o.c.length && o.c[0].t > 0.95) o.c.shift();
		const l = o.c[o.c.length - 1];
		if (on) {
			const D = l ? Math.hypot(bx - l.x0, bz - l.z0) : 9;
			if (!l || l.end || D > 0.42) {
				const st = !l || l.end;
				o.d = (o.d || 0) + Math.min(D, 3);
				o.c.push({
					x0: bx,
					z0: bz,
					x: bx + ox * 0.14,
					z: bz + oz * 0.14,
					y: h.pos.y,
					ox,
					oz,
					fx: h.vel.x,
					fz: h.vel.z,
					u: U_,
					o: O_,
					k: st ? 0 : Math.min(1, 0.3 + 0.5 * w + 0.7 * dr + 0.6 * wake.kick),
					t: 0,
					s: o.d,
					f: 0.52 + 0.24 * dr
				});
				if (o.c.length > K) o.c.shift();
			}
		} else if (l && !l.end) {
			l.k = 0;
			l.end = true;
		}
		o.m.visible = o.c.length > 2;
		if (!o.m.visible) continue;
		for (let i = 0; i < K; i++) {
			const c = o.c[Math.max(0, i - (K - o.c.length))],
				t = c.t;
			for (let j = 0; j < M; j++) {
				const u = j / (M - 1),
					q = i * M + j,
					e = 1 - 0.35 * t,
					X = c.x + (c.ox * c.o * (0.25 + 0.75 * u) + c.fx * c.f) * t * e,
					Z = c.z + (c.oz * c.o * (0.25 + 0.75 * u) + c.fz * c.f) * t * e;
				o.p[q * 3] = X;
				o.p[q * 3 + 2] = Z;
				o.p[q * 3 + 1] = Math.max(c.y + c.u * u * t - 6.4 * t * t * (0.3 + 0.7 * u), groundAt(X, Z) + 0.015 + 0.05 * u);
				o.a[q * 4] = c.s;
				o.a[q * 4 + 1] = u;
				o.a[q * 4 + 2] = t / 0.95;
				o.a[q * 4 + 3] = c.k;
			}
		}
		o.g.attributes.position.needsUpdate = o.g.attributes.aA.needsUpdate = true;
	}
}

// ---------------------------------------------------------------- scia dei propulsori: tecnologia, quindi disegnata a tinte piatte
const jet = { n: 30, s: [] };
const JETC = [
	[0.1, 0.85, 1],
	[0.1, 0.85, 1],
	[1, 0.1, 0.5],
	[1, 0.86, 0.12]
];
function buildJets() {
	for (const x of [-0.085, 0.085]) {
		const n = jet.n,
			g = new THREE.BufferGeometry(),
			ix = [];
		for (let i = 0; i < n - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2);
		const o = { x, P: [], p: new Float32Array(n * 6), a: new Float32Array(n * 6), g };
		for (let i = 0; i < n; i++) {
			o.a[i * 6 + 1] = -1;
			o.a[i * 6 + 4] = 1;
		}
		g.setAttribute('position', new THREE.BufferAttribute(o.p, 3));
		g.setAttribute('aA', new THREE.BufferAttribute(o.a, 3));
		g.setIndex(ix);
		o.m = new THREE.Mesh(
			g,
			new THREE.ShaderMaterial({
				transparent: true,
				depthWrite: false,
				side: THREE.DoubleSide,
				uniforms: { uC: { value: new THREE.Vector3() } },
				vertexShader:
					'attribute vec3 aA;varying vec3 vA;void main(){vA=aA;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
				fragmentShader:
					'precision highp float;varying vec3 vA;uniform vec3 uC;void main(){float e=abs(vA.y),u=vA.x;vec3 c=e<.34*u?vec3(1.):e<.80?uC:vec3(.03,.035,.05);float a=smoothstep(0.,.16,u)*vA.z;gl_FragColor=vec4(c,a*(e<.80?1.:.75));}'
			})
		);
		o.m.frustumCulled = false;
		o.m.renderOrder = 66;
		o.m.visible = false;
		world.scene.add(o.m);
		jet.s.push(o);
	}
}
function stepJets(dt) {
	const h = hero,
		r = ride,
		sp = Math.hypot(h.vel.x, h.vel.z),
		on = h.board && h.boardK > 0.7 && r.wipe <= 0 && (sp > 12 || !h.ground),
		W = 0.024 + 0.016 * sst(12, 40, sp) + (r.boost > 0 ? 0.04 : 0) + 0.012 * r.lv,
		L = r.boost > 0 ? 0.34 : 0.2,
		C = JETC[r.lv || (r.boost > 0.8 ? 2 : 0)];
	for (const o of jet.s) {
		for (const q of o.P) q[3] -= dt;
		o.P = o.P.filter(q => q[3] > 0);
		if (on) {
			_v.set(o.x, 0.105, -0.88).applyMatrix4(h.boardM.matrixWorld);
			o.P.push([_v.x, _v.y, _v.z, L, L]);
			if (o.P.length > jet.n) o.P.shift();
		}
		const N = o.P.length;
		o.m.visible = N > 2;
		if (!o.m.visible) continue;
		o.m.material.uniforms.uC.value.lerp(_v.set(...C), 1 - Math.exp(-14 * dt));
		for (let i = 0; i < jet.n; i++) {
			const k = Math.max(0, i - (jet.n - N)),
				q = o.P[k],
				a = o.P[Math.max(0, k - 1)],
				b = o.P[Math.min(N - 1, k + 1)],
				T = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
				V = [cam.position.x - q[0], cam.position.y - q[1], cam.position.z - q[2]],
				S = nrm(crs(T, V)),
				u = q[3] / q[4],
				w = W * Math.sqrt(u) * sst(0.9, 4.2, len(V));
			for (const s of [0, 1]) {
				const m = i * 6 + s * 3,
					e = (s * 2 - 1) * w;
				o.p[m] = q[0] + S[0] * e;
				o.p[m + 1] = q[1] + S[1] * e;
				o.p[m + 2] = q[2] + S[2] * e;
				o.a[m] = u;
				o.a[m + 2] = 1;
			}
		}
		o.g.attributes.position.needsUpdate = o.g.attributes.aA.needsUpdate = true;
	}
}

// ---------------------------------------------------------------- granelli portati dal vento: fermi nell'aria, sei tu che li attraversi
const grit = {};
function buildGrit() {
	const n = 230,
		g = new THREE.BufferGeometry(),
		p = [],
		a = [],
		ix = [],
		r = rng(909);
	for (let i = 0; i < n; i++) {
		const P = [r() * 30, r() * 7, r() * 30],
			s = r();
		for (const [u, v] of [
			[0, -1],
			[0, 1],
			[1, 1],
			[1, -1]
		]) {
			p.push(...P);
			a.push(u, v, s);
		}
		const o = i * 4;
		ix.push(o, o + 1, o + 2, o, o + 2, o + 3);
	}
	g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3));
	g.setAttribute('aA', new THREE.BufferAttribute(new Float32Array(a), 3));
	g.setIndex(ix);
	grit.u = { ...U, uV: V3(), uK: { value: 0 } };
	const m = (grit.m = new THREE.Mesh(
		g,
		new THREE.ShaderMaterial({
			transparent: true,
			depthWrite: false,
			side: THREE.DoubleSide,
			...KEEPA,
			uniforms: grit.u,
			vertexShader: `precision highp float;attribute vec3 aA;uniform vec3 uCam,uV;uniform float uT;varying vec3 vA;varying vec3 vW;varying float vS;void main(){vS=fract(aA.z*37.);vec3 B=vec3(30.,7.,30.),w=position+vec3(${WIND.map(v => v.toFixed(2)).join()})*uT*(.6+aA.z);vec3 q=mod(w-uCam+B*.5,B)-B*.5+uCam+vec3(0.,1.2,0.);vec3 d=uV*(.020+.012*aA.z);vec3 s=normalize(cross(uV+vec3(0.,.001,0.),uCam-q))*(.005+.010*aA.z);q+=d*(aA.x-.5)+s*aA.y;float L=length(uCam-q);vA=vec3(aA.x,aA.y,smoothstep(1.,3.,L)*(1.-smoothstep(9.,15.,L)));vW=q;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
			fragmentShader:
				COMMON +
				'varying vec3 vA;varying vec3 vW;varying float vS;uniform float uK;void main(){vec3 V=normalize(uCam-vW);float bk=pow(max(dot(-V,uSun),0.),3.);vec3 c=nal(mix(vec3(.30,.16,.08),vec3(.86,.62,.40),vS))*(uAmbA*.6+uSunC*(.35+.9*bk)+uAmbS*.08);float a=(1.-abs(vA.x*2.-1.))*(1.-vA.y*vA.y)*vA.z*uK;if(a<.01)discard;gl_FragColor=vec4(outc(c),a);}'
		})
	));
	m.frustumCulled = false;
	m.renderOrder = 71;
	m.visible = false;
	world.scene.add(m);
}
function stepGrit() {
	const h = hero,
		sp = h.vel.length(),
		k = h.board && !h.indoor ? sst(14, 38, sp) * 0.8 : 0;
	grit.u.uK.value = k;
	grit.m.visible = k > 0.02;
	grit.u.uV.value.set(WIND[0] - h.vel.x, WIND[1] - h.vel.y, WIND[2] - h.vel.z);
}

// ---------------------------------------------------------------- sabbia sulla visuale: granelli e polvere che si attaccano, scivolano e volano via
const lens = { on: true, N: 420, i: 0, live: 0 };
try {
	lens.on = localStorage.getItem('mare-di-sabbia-visuale') !== 'no';
} catch (e) {}
function buildLens() {
	const n = lens.N,
		g = (lens.g = new THREE.BufferGeometry());
	lens.p = new Float32Array(n * 3);
	lens.a = new Float32Array(n * 4);
	lens.q = Array.from({ length: n }, () => ({ l: 0 }));
	g.setAttribute('position', new THREE.BufferAttribute(lens.p, 3));
	g.setAttribute('aA', new THREE.BufferAttribute(lens.a, 4));
	lens.u = { ...U, uH: { value: 900 } };
	const m = new THREE.Points(
		g,
		new THREE.ShaderMaterial({
			transparent: true,
			depthTest: false,
			depthWrite: false,
			uniforms: lens.u,
			vertexShader:
				'attribute vec4 aA;varying vec4 vA;varying vec2 vR;uniform float uH;void main(){vA=aA;vR=normalize(position.xy+vec2(1e-4));gl_Position=vec4(position.xy,0.,1.);gl_PointSize=clamp(aA.x*uH,1.,510.);if(aA.y<=0.)gl_Position=vec4(9.);}',
			fragmentShader:
				COMMON +
				`varying vec4 vA;varying vec2 vR;void main(){
    vec2 q=gl_PointCoord-.5;float r=length(q)*2.,sd=vA.w,a;vec2 w=vec2(dot(q,vec2(vR.x,-vR.y)),dot(q,vec2(vR.y,vR.x)));vec3 L=uAmbA*.42+uSunC*.20+uAmbS*.06,alb=mix(vec3(.50,.30,.17),vec3(.82,.58,.36),fract(sd*7.3));
    if(vA.z<.5){float n=n2(gl_PointCoord*9.+sd*180.)*.6+n2(gl_PointCoord*23.+sd*90.)*.4;a=smoothstep(1.,.10,r+(n-.5)*.9)*vA.y*(.45+.75*n);alb=vec3(.70,.44,.26);}
    else if(vA.z<1.5){float an=atan(q.y,q.x),e=.62+.24*sin(an*2.+sd*40.)+.14*sin(an*5.+sd*91.);a=(1.-smoothstep(e-.46,e+.06,r))*vA.y;alb*=.72+.75*smoothstep(.45,-.45,q.y+q.x*.5);}
    else{vec2 g=vec2(w.x*.45,w.y*1.7)+.5;float c=n2(g*7.+sd*140.)*.6+n2(g*19.+sd*70.)*.4;r=length(vec2(w.x*2.-.12,w.y*(3.4-2.*w.x)));float f=n2(gl_PointCoord*mix(64.,110.,fract(sd*3.7))+sd*50.),b=n2(gl_PointCoord*47.+sd*33.);float m=smoothstep(1.,.05,r+(c-.5)*1.3);a=smoothstep(.74-.62*m,1.02-.56*m,f*.6+b*.4)*m*vA.y;a=max(a,m*.30*vA.y);alb*=.70+.66*f;}
    a*=1.-smoothstep(.80,1.,length(q)*2.);if(a<.01)discard;gl_FragColor=vec4(outc(nal(alb)*L),min(a,.94));}`
		})
	);
	m.frustumCulled = false;
	lens.sc = new THREE.Scene();
	lens.sc.add(m);
	lens.cam = new THREE.Camera();
}
lens.put = (x, y, s, l, k, a) => {
	const i = (lens.i = (lens.i + 1) % lens.N),
		q = lens.q[i];
	Object.assign(q, { x, y, s, l, m: l, k, a, vx: 0, vy: 0, d: Math.random() * 0.45, sd: Math.random() });
};
lens.hit = (n, dx, dy) => {
	// n quanta sabbia (0..1.3), dx dy il lato da cui arriva
	if (!lens.on || !lens.g || game.title) return;
	const asp = cam.aspect,
		at = () => {
			for (let i = 0; i < 12; i++) {
				const D = Math.hypot(dx, dy);
				let x = Math.random() * 2 - 1,
					y = Math.random() * 2 - 1;
				if (D > 0.1) {
					x = clamp(x * 0.95 + dx * 0.55 * Math.random(), -1.05, 1.05);
					y = clamp(y * 0.95 + dy * 0.75 * Math.random(), -1.05, 1.05);
				}
				const c = Math.max(Math.abs(x), Math.abs(y));
				if (c > 0.52 + 0.2 * Math.random() || Math.random() < 0.1) return [x, y];
			}
			return [dx || 0.9, dy || -0.9];
		};
	for (let i = 0; i < 2 + n * 5; i++)
		lens.put(
			...at(),
			(0.26 + 0.36 * Math.random()) * (0.7 + 0.4 * n),
			0.6 + 0.8 * Math.random(),
			0,
			0.24 + 0.34 * n * Math.random()
		); // polvere
	for (let i = 0; i < n * 17; i++)
		lens.put(
			...at(),
			0.09 + 0.24 * Math.random() * (0.6 + 0.6 * n),
			0.8 + 1.5 * Math.random() * (0.5 + 0.6 * n),
			2,
			0.55 + 0.4 * Math.random()
		); // spruzzi
	for (let i = 0; i < n * 95; i++)
		lens.put(...at(), 0.004 + 0.012 * Math.pow(Math.random(), 2.6), 0.6 + 2 * Math.random(), 1, 0.6 + 0.35 * Math.random()); // granelli
};
function stepLens(dt) {
	if (!lens.g) return;
	const sp = Math.hypot(hero.vel.x, hero.vel.z),
		w = sst(4, 40, sp) * (hero.board ? 1 : 0.3);
	let live = 0;
	for (let i = 0; i < lens.N; i++) {
		const q = lens.q[i];
		if (q.l <= 0) {
			lens.a[i * 4 + 1] = 0;
			continue;
		}
		live++;
		q.l -= dt * (1 + w * 0.5);
		const t = 1 - q.l / q.m,
			R = Math.hypot(q.x, q.y) || 1;
		if (q.d > 0) q.d -= dt * (1 + w * 2);
		else {
			const f = (q.k === 1 ? 1.5 : q.k === 2 ? 0.5 : 0.25) * w * dt;
			q.vx += (q.x / R) * f * 1.6;
			q.vy += (q.y / R) * f * 1.6 - dt * (q.k === 1 ? 0.16 : 0.03) * (1 - w);
		}
		q.x += q.vx * dt;
		q.y += q.vy * dt;
		const s = q.k ? q.s : q.s * (1 + t * 0.35);
		lens.p[i * 3] = q.x;
		lens.p[i * 3 + 1] = q.y;
		lens.a[i * 4] = s;
		lens.a[i * 4 + 1] = q.a * Math.min(1, t * 24) * (q.k ? sst(0, 0.35, 1 - t) : (1 - t) * (1 - t));
		lens.a[i * 4 + 2] = q.k;
		lens.a[i * 4 + 3] = q.sd;
	}
	lens.live = live;
	if (live) lens.g.attributes.position.needsUpdate = lens.g.attributes.aA.needsUpdate = true;
}
lens.clear = () => {
	for (const q of lens.q || []) q.l = 0;
	lens.live = 0;
	if (lens.a) lens.a.fill(0);
};
function drawLens(R) {
	if (!lens.live || !lens.on) return;
	lens.u.uH.value = R.domElement.height;
	const a = R.autoClear;
	R.autoClear = false;
	R.setRenderTarget(null);
	R.render(lens.sc, lens.cam);
	R.autoClear = a;
}

// i propulsori illuminano la sabbia sotto la tavola
const boardL = { p: [0, 0, 0], c: [0.1, 1.1, 1.5], r: 6.5, on: 0 };
function stepBoardLight(dt) {
	const h = hero,
		C = JETC[ride.lv || (ride.boost > 0.8 ? 2 : 0)];
	boardL.on = damp(
		boardL.on,
		h.board && ride.wipe <= 0 ? 0.32 + 0.5 * U.uNight.value + 0.5 * air.dark + (ride.boost > 0 ? 0.6 : 0) : 0,
		9,
		dt
	);
	boardL.p = [h.pos.x - Math.sin(h.dir || 0) * 0.7, h.pos.y + 0.45, h.pos.z - Math.cos(h.dir || 0) * 0.7];
	for (let i = 0; i < 3; i++) boardL.c[i] = damp(boardL.c[i], C[i] * 1.5, 10, dt);
}
function buildRide() {
	world.lights.push(boardL);
	buildWake();
	buildJets();
	buildGrit();
	buildLens();
}
function stepRide(dt) {
	stepBoardLight(dt);
	stepWake(dt);
	stepJets(dt);
	stepGrit();
	stepLens(dt);
	if (trkT > 0 && (trkT -= dt) <= 0) $('trk').classList.remove('on');
}
const RAX = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) },
	RPIV = new THREE.Vector3(0, 0.82, 0);
function rideRot(q) {
	// rotazione di acrobazia o caduta, attorno al bacino
	const r = ride;
	if (r.wipe > 0) {
		const u = 1 - r.wipe / 1.15;
		return q.setFromAxisAngle(RAX[r.wx], lerp(r.w0, r.w1, 1 - (1 - u) * (1 - u)));
	}
	if (r.tk) return q.setFromAxisAngle(RAX[r.tk.ax], r.tk.a * r.tk.s);
	if (r.res) return q.setFromAxisAngle(RAX[r.res.ax], r.res.a);
	return q.identity();
}
