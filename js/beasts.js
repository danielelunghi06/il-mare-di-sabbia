'use strict';
// Gli animali. Ogni individuo porta un innesto diverso (imp) e lo usa contro di te:
// sconfitto e studiato, quell'innesto diventa una tua meccanica.

const beasts = [];
const o3 = (a, b, c) => [b, c, a]; // dal modello (avanti, sinistra, alto) a (x, y, z) con z avanti
const DK = [0.27, 0.225, 0.2],
	LT = [1.25, 1.12, 0.88],
	TIP = [0.05, 0.035, 0.03];
let CHITIN, SNAKE, PLUME;
const bark = (c, k) => (u, a) => {
	const n = 0.5 + 0.5 * Math.sin(a * 5 + u * 13) * Math.sin(u * 29 + a * 3);
	return mix3(mul([0.4, 0.19, 0.062], 1), [0.2, 0.085, 0.028], n).map((v, i) => v * c[i] * (k || 1));
};

class Beast {
	constructor(d, i) {
		Object.assign(this, {
			d,
			i,
			kind: d.k,
			imp: d.imp,
			s: d.s,
			hp: d.hp,
			max: d.hp,
			st: 'idle',
			t: 0,
			cd: 1.5,
			yaw: Math.random() * TAU,
			hit: 0,
			stun: 0,
			dead: 0,
			studied: false,
			glow: 0,
			seen: false
		});
		this.home = new THREE.Vector3(d.x, 0, d.z);
		this.pos = this.home.clone();
		this.pos.y = groundAt(d.x, d.z);
		this.vel = new THREE.Vector3();
		this.knock = new THREE.Vector3();
		this.obj = new THREE.Object3D();
		this.obj.scale.setScalar(this.s);
		this.obj.userData.cast = true;
		world.scene.add(this.obj);
		this.tech = toonMat({
			col: 0,
			line: 0.01,
			glow: { morsa: ARA, dardo: MAG, onda: CYA, molla: GIA, ali: CYA, occhio: [1, 0.12, 0.08] }[d.imp] || VIO
		});
		this.wander = Math.random() * 9;
	}
	nat(g, p, mat) {
		const m = new THREE.Mesh(g, mat);
		m.frustumCulled = false;
		m.onBeforeRender = () => {
			// il materiale e lo stesso per tutti: colpo e dissolvenza si scrivono un attimo prima di disegnare
			mat.uniforms.uHit.value = this.hit;
			mat.uniforms.uFade.value = this.fade ?? 1;
			m.material.uniformsNeedUpdate = true;
		};
		p.add(m);
		return m;
	}
	tec(g, p) {
		const m = new THREE.Mesh(g, this.tech);
		m.frustumCulled = false;
		p.add(m);
		return m;
	}
	node(p, x = 0, y = 0, z = 0) {
		const n = new THREE.Object3D();
		n.position.set(x, y, z);
		p.add(n);
		return n;
	}
	dist() {
		return Math.hypot(hero.pos.x - this.pos.x, hero.pos.z - this.pos.z);
	}
	toHero() {
		return Math.atan2(hero.pos.x - this.pos.x, hero.pos.z - this.pos.z);
	}
	turn(a, r, dt) {
		this.yaw += clamp(angDiff(this.yaw, a), -r * dt, r * dt);
	}
	go(sp, dt) {
		this.pos.x += Math.sin(this.yaw) * sp * dt;
		this.pos.z += Math.cos(this.yaw) * sp * dt;
		this.moving = sp;
	}
	set(s) {
		this.st = s;
		this.t = 0;
		this.did = false;
	}
	hurt(n, dir, o = {}) {
		if (this.dead || this.high) return false;
		this.hp -= n;
		this.hit = 1;
		this.seen = true;
		this.knock.set(Math.sin(dir), 0, Math.cos(dir)).multiplyScalar((o.push || 2.4) / this.s);
		if (o.stun) {
			this.stun = Math.max(this.stun, o.stun);
			if (this.st === 'wind') this.set('chase');
		}
		if (this.st === 'idle') this.set('chase');
		const c = this.core();
		burst(c[0], c[1], c[2], o.big ? 16 : 9, 5, 0.13, 0.5, 2, 12);
		burst(c[0], c[1], c[2], 5, 2, 0.6, 0.5, 0);
		SFX.hit(o.big);
		if (this.hp <= 0) {
			this.dead = 0.001;
			this.stun = 0;
			this.set('dead');
			SFX.fall();
			game.onDefeat(this);
		}
		return true;
	}
	core() {
		return [this.pos.x, this.pos.y + 0.8 * this.s, this.pos.z];
	}
	common(dt) {
		this.hit = Math.max(0, this.hit - dt * 7);
		this.t += dt;
		this.cd -= dt;
		this.moving = 0;
		if (this.stun > 0) this.stun -= dt;
		this.pos.x += this.knock.x * dt * 4;
		this.pos.z += this.knock.z * dt * 4;
		this.knock.multiplyScalar(Math.exp(-9 * dt));
		if (this.dead) this.dead += dt;
		const w = this.st === 'wind' ? clamp(this.t / this.windT, 0, 1) : this.st === 'strike' ? 1 : 0;
		this.glow = damp(this.glow, w, 14, dt);
		const u = this.tech.uniforms;
		u.uGlow.value = this.glow * (0.75 + 0.25 * Math.sin(this.t * 40));
		u.uHit.value = this.hit > 0.55 ? 1 : 0;
	}
	damageAt(x, z, r, n, o) {
		if (Math.hypot(hero.pos.x - x, hero.pos.z - z) < r + 0.3 && Math.abs(hero.pos.y - this.pos.y) < (o && o.low ? 0.55 : 2.4))
			game.hurtHero(n, Math.atan2(hero.pos.x - this.pos.x, hero.pos.z - this.pos.z), o);
	}
}

// ================================================================ scorpione
const TH = [2.86, 2.36, 1.77, 1.13, 0.61],
	TS = [1.8, 1.15, 0.62, 0.2, 0.02],
	TL = [0.5, 0.54, 0.55, 0.55, 0.61];
const LEGS = [
	[0.52, 38, 1.28],
	[0.34, 72, 1.45],
	[0.15, 108, 1.62],
	[-0.05, 146, 1.86]
];
class Scorpion extends Beast {
	constructor(d, i) {
		super(d, i);
		const mt = CHITIN,
			B = (this.body = this.node(this.obj));
		this.windT = 0.75;
		const cyb = this.corredo(d);
		this.nat(this.trunk(), B, mt);
		this.dorso(B, cyb);
		// chele
		this.arms = [1, -1].map(q => {
			const n = this.node(B, q * 0.24, 0.55, 0.62),
				mech = cyb.claw && q === -1;
			const [ng, tg, piv] = this.arm(q, mech);
			this.nat(ng, n, mt);
			if (tg) this.tec(tg, n);
			const f = this.node(n, ...piv.p);
			if (mech) this.tec(this.fingerT(piv), f);
			else this.nat(this.finger(piv, q), f, mt);
			return { n, f, q, ax: piv.n };
		});
		// coda
		this.tail = [];
		let p = this.node(B, 0, 0.6, -1.48);
		for (let k = 0; k < 5; k++) {
			const mech = cyb.tail && k > (this.codaVera ?? 2);
			if (mech) this.tec(this.tailT(TL[k]), p);
			else this.nat(this.tailN(TL[k], [0.195, 0.185, 0.178, 0.168, 0.16][k], k), p, mt);
			this.tail.push(p);
			p = this.node(p, 0, 0, TL[k]);
		}
		if (cyb.tail) this.tec(this.stingT(), p);
		else this.nat(this.sting(), p, mt);
		this.tail.push(p);
		this.tip = this.node(p, 0, -0.52, 0.78);
		// zampe
		this.legs = [];
		for (const q of [1, -1])
			LEGS.forEach(([hx, an, L], k) => {
				const a = (an * Math.PI) / 180,
					id = (q > 0 ? 0 : 4) + k,
					mech = cyb.legs.includes(id),
					l1 = L * 0.56,
					l2 = L * 0.74,
					f = this.node(B),
					t = this.node(B);
				if (mech) {
					this.tec(this.legT(l1, 0.085, 0.06), f);
					this.tec(this.legT(l2, 0.05, 0.022), t);
				} else {
					this.nat(this.legN(l1, [0.062, 0.115], [0.05, 0.078], 0), f, mt);
					this.nat(this.legN(l2, [0.044, 0.055], [0.012, 0.012], 1), t, mt);
				}
				this.legs.push({
					f,
					t,
					l1,
					l2,
					h: [q * 0.36, 0.52, hx],
					r: [q * Math.sin(a) * L, 0, hx + Math.cos(a) * L],
					q,
					id,
					w: null,
					u: 1,
					from: null,
					to: null
				});
			});
	}
	corredo(d) {
		// quali pezzi del corpo sono macchina
		return {
			claw: d.imp === 'morsa' || d.imp === 'x3',
			tail: d.imp === 'dardo' || d.imp === 'x3',
			legs: d.imp === 'x1' ? [1, 2, 6] : d.imp === 'morsa' ? [5] : [],
			back: d.imp !== 'dardo'
		};
	}
	dorso(B, cyb) {
		const zc = 0.62;
		const eye = new Tech();
		for (const q of [-1, 1])
			eye.tube(o3(0.4, q * 0.078, zc + 0.19), o3(0.415, q * 0.088, zc + 0.232), 0.034, 0.022, 6, [0.01, 0.01, 0.012]);
		this.tec(eye.geometry(), B);
		if (cyb.back) {
			const t = new Tech();
			for (const [k, x] of [-0.32, -0.545, -0.76].entries()) {
				const nz = nrm(o3(0, -0.62, 0.78)),
					ey = nrm(crs(nz, o3(1, 0, 0))),
					po = o3(x, -0.3, zc + 0.205);
				t.slab(
					[
						[-0.098, -0.15],
						[0.098, -0.15],
						[0.098, 0.13],
						[0.06, 0.17],
						[-0.06, 0.17],
						[-0.098, 0.13]
					],
					po,
					o3(1, 0, 0),
					ey,
					nz,
					0.07,
					k === 1 ? WHI : YEL,
					NOEM,
					0.12
				);
				for (let z = 0; z < 3; z++)
					t.slab(
						rect(-0.065, -0.012, 0.065, 0.012),
						mad(mad(po, nz, 0.038), ey, -0.085 + 0.055 * z),
						o3(1, 0, 0),
						ey,
						nz,
						0.012,
						k === 1 ? [0.02, 0.1, 0.12] : INK,
						k === 1 ? em(CYA, 4) : NOEM
					);
			}
			this.tec(t.geometry(), B);
		}
	}
	trunk() {
		const b = new Nat(),
			zc = 0.62,
			tg = (keel, lip) => (u, a) => {
				const s = Math.sin(a),
					f = s < 0 ? 1 - 0.38 * Math.pow(-s, 1.2) : 1,
					g = (c, w) => Math.exp(-(((a - c) / w) ** 2));
				return (
					f +
					keel * (g(Math.PI / 2, 0.1) + 0.7 * g(Math.PI / 2 - 0.55, 0.1) + 0.7 * g(Math.PI / 2 + 0.55, 0.1)) +
					(s > -0.2 ? lip * Math.exp(-(((u - 0.93) / 0.06) ** 2)) * 0.45 : 0)
				);
			};
		const L = (P, rx, ry, o) =>
			b.loft(
				P.map(p => o3(...p)),
				rx,
				ry,
				{ gl: 0.3, ...o }
			);
		L(
			[
				[0.8, 0, zc - 0.02],
				[0.7, 0, zc],
				[0.52, 0, zc + 0.02],
				[0.28, 0, zc + 0.03],
				[0, 0, zc + 0.02],
				[-0.05, 0, zc]
			],
			[0.16, 0.29, 0.36, 0.42, 0.45, 0.4],
			[0.09, 0.15, 0.185, 0.21, 0.215, 0.18],
			{ n: 14, m: 24, shape: tg(0.04, 0), col: bark(DK, 1.1) }
		);
		let x = 0.02;
		const W = [0.45, 0.49, 0.515, 0.52, 0.505, 0.465, 0.39];
		for (let i = 0; i < 7; i++) {
			const l = i < 6 ? 0.215 : 0.25,
				w0 = W[i],
				w1 = i < 6 ? W[i + 1] : 0.27;
			L(
				[
					[x + 0.03, 0, zc + 0.005],
					[x - l * 0.5, 0, zc + 0.012],
					[x - l - 0.035, 0, zc + 0.012]
				],
				[w0 * 0.96, ((w0 + w1) / 2) * 1.02, i < 6 ? w1 * 1.03 : 0.22],
				[0.205, 0.232, i < 6 ? 0.222 : 0.17],
				{ n: 8, m: 24, shape: tg(0.05, 0.24), col: bark(DK, i % 2 ? 1.35 : 1) }
			);
			x -= l;
		}
		L(
			[
				[0.55, 0, zc - 0.12],
				[0, 0, zc - 0.145],
				[-0.9, 0, zc - 0.14],
				[-1.45, 0, zc - 0.07]
			],
			[0.2, 0.36, 0.4, 0.18],
			[0.09, 0.1, 0.1, 0.08],
			{ n: 10, m: 14, col: bark(LT, 1) }
		);
		for (const q of [-1, 1])
			L(
				[
					[0.74, q * 0.075, zc],
					[0.86, q * 0.08, zc + 0.01],
					[0.95, q * 0.07, zc - 0.01],
					[1.03, q * 0.035, zc - 0.05]
				],
				[0.07, 0.078, 0.05, 0.012],
				[0.07, 0.075, 0.05, 0.012],
				{ n: 7, m: 10, col: bark(LT, 0.8) }
			);
		return b.geometry();
	}
	bristle(b, P, r, n, sd) {
		const R = rng(sd);
		for (let i = 0; i < n; i++) {
			const u = R(),
				k = Math.min((u * (P.length - 1)) | 0, P.length - 2),
				c = mix3(P[k], P[k + 1], u * (P.length - 1) - k),
				d = nrm([R() - 0.5, R() - 0.3, R() - 0.5]),
				rr = interp(r, u) * 0.95,
				a = mad(c, d, rr),
				l = 0.05 + R() * 0.07;
			b.loft([a, mad(a, d, l)], [0.0045, 0.0006], undefined, { m: 3, col: [0.3, 0.16, 0.07], cap: false });
		}
	}
	arm(q, mech) {
		// spalla in origine; avanti +z
		const b = new Nat(),
			O = o3(0.62, 0.24, 0.55),
			J = [
				[0.62, 0.24, 0.55],
				[0.86, 0.46, 0.56],
				[1.02, 0.98, 0.72],
				[1.62, 1.22, 0.76],
				[2.1, 1.02, 0.68]
			].map(p => {
				const v = sub(o3(...p), O);
				return [v[0] * q, v[1], v[2]];
			}),
			rd = (u, a) => 1 + 0.09 * Math.pow(Math.max(0, Math.cos(3 * (a - 0.4))), 8) + 0.05 * Math.exp(-(((u - 0.95) / 0.05) ** 2));
		b.ball(J[0], 0.12, { col: bark(LT, 0.9) });
		b.loft([J[0], J[1]], [0.1, 0.105], undefined, { n: 5, col: bark(DK), shape: rd, gl: 0.3 });
		b.ball(J[1], 0.115, { col: bark(LT, 0.9) });
		b.loft([J[1], add(mix3(J[1], J[2], 0.5), [0, 0.04, 0]), J[2]], [0.095, 0.125, 0.115], undefined, {
			n: 10,
			col: bark(DK, 1.4),
			shape: rd,
			gl: 0.3
		});
		b.ball(J[2], 0.115, { col: bark(LT, 0.9) });
		const c = J[2],
			d = J[3];
		if (mech) {
			const t = new Tech(),
				dd = nrm(sub(d, c)),
				g0 = mad(c, dd, 0.3),
				rg = (p, R, w, col, E) => t.tube(mad(p, dd, -w / 2), mad(p, dd, w / 2), R, R, 8, col, E);
			b.loft([c, mad(c, dd, 0.16), mad(c, dd, 0.32)], [0.11, 0.14, 0.12], undefined, {
				n: 6,
				col: bark(DK, 1.4),
				shape: rd,
				gl: 0.3
			});
			rg(g0, 0.165, 0.07, YEL);
			rg(mad(g0, dd, 0.055), 0.135, 0.05, INK);
			rg(mad(g0, dd, 0.1), 0.15, 0.035, [0.03, 0.03, 0.03]);
			rg(mad(g0, dd, 0.1), 0.138, 0.02, [0.02, 0.1, 0.12], em(CYA, 5));
			t.tube(g0, mad(d, dd, 0.05), 0.085, 0.075, 8, PET);
			t.tube(mad(d, dd, -0.02), mad(d, dd, 0.12), 0.12, 0.12, 8, WHI);
			const ax = nrm([0.34, -0.02, 1]),
				n0 = nrm([-0.62, 0.66, 0.42]),
				ez = nrm(mad(n0, ax, -dot(n0, ax))),
				ey = crs(ez, ax),
				oo = mad(d, ax, 0.1),
				P2 = [
					[-0.02, -0.1],
					[0.1, -0.24],
					[0.44, -0.3],
					[0.66, -0.23],
					[0.74, -0.05],
					[0.7, 0.13],
					[0.52, 0.25],
					[0.16, 0.25],
					[-0.02, 0.12]
				],
				P3 = P2.map(([x, y]) => [x * 0.9 + 0.03, y * 0.88]),
				at = (x, y, z) => mad(mad(mad(oo, ax, x), ey, y), ez, z);
			t.slab(P2, oo, ax, ey, ez, 0.24, PET, NOEM, 0.12);
			for (const s of [-1, 1]) {
				t.slab(P3, mad(oo, ez, 0.12 * s), ax, ey, ez, 0.08, YEL, NOEM, 0.1);
				t.slab(
					[
						[0.1, -0.21],
						[0.19, -0.245],
						[0.36, 0.215],
						[0.27, 0.215]
					],
					mad(oo, ez, 0.165 * s),
					ax,
					ey,
					ez,
					0.012,
					INK
				);
				t.slab(
					[
						[0.215, -0.25],
						[0.245, -0.255],
						[0.415, 0.21],
						[0.385, 0.215]
					],
					mad(oo, ez, 0.165 * s),
					ax,
					ey,
					ez,
					0.012,
					RED
				);
				const ce = at(0.54, -0.04, 0.15 * s);
				t.tube(ce, mad(ce, ez, 0.045 * s), 0.115, 0.105, 10, INK);
				t.tube(mad(ce, ez, 0.03 * s), mad(ce, ez, 0.054 * s), 0.078, 0.078, 10, [0.02, 0.1, 0.12], em(CYA, 6));
				t.tube(mad(ce, ez, 0.04 * s), mad(ce, ez, 0.068 * s), 0.036, 0.036, 6, WHI);
			}
			this.fing(t, at(0.68, 0.15, 0), ax, ey, ez, -1);
			t.cable([add(c, [0, 0.13, 0]), add(c, [-0.06, 0.32, 0.15]), add(g0, [0, 0.28, 0.1]), at(-0.02, 0, 0.12)], 0.02, INK);
			t.cable([add(c, [0, 0.12, -0.06]), add(c, [-0.02, 0.38, 0.12]), add(g0, [0.04, 0.31, 0.12]), at(0, 0.1, 0.1)], 0.016, RED);
			return [b.geometry(), t.geometry(), { p: at(0.68, -0.17, 0), ax, ey, ez, n: ez }];
		}
		b.loft([c, add(mix3(c, d, 0.5), [0, 0.04, 0]), d], [0.11, 0.155, 0.13], undefined, {
			n: 10,
			col: bark(DK, 1.4),
			shape: rd,
			gl: 0.3
		});
		b.ball(d, 0.12, { col: bark(LT, 0.9) });
		const ax = nrm([-0.32 * q, -0.08, 0.52]),
			sd = nrm(add(crs(ax, [0, 1, 0]), [0, 0.35, 0])),
			m0 = mad(d, ax, 0.04),
			nn = crs(ax, sd),
			P = [0, 0.14, 0.36, 0.56, 0.68].map(k => mad(m0, ax, k));
		b.loft(P, [0.1, 0.2, 0.255, 0.21, 0.13], [0.09, 0.16, 0.195, 0.165, 0.11], {
			up: nn,
			n: 14,
			m: 20,
			col: bark(DK, 1.6),
			gl: 0.3,
			shape: (u, a) => 1 + 0.06 * Math.pow(Math.max(0, Math.cos(4 * a)), 6)
		});
		this.bristle(b, P, [0.1, 0.2, 0.235, 0.19, 0.12], 70, 3 + q);
		this.fingN(b, mad(mad(m0, ax, 0.6), sd, -0.115), ax, sd, nn, -1);
		return [b.geometry(), null, { p: mad(mad(m0, ax, 0.6), sd, 0.115), ax, ey: sd, ez: nn, n: nn }];
	}
	fingN(b, o, ax, sd, nn, sg) {
		const L = sg > 0 ? 0.8 : 0.74,
			P = [
				[0, 0],
				[0.3, 0.09],
				[0.65, 0.075],
				[0.9, 0],
				[1, -0.05]
			].map(([x, y]) => mad(mad(o, ax, x * L), sd, y * sg));
		b.loft(P, [0.098, 0.08, 0.058, 0.034, 0.006], undefined, { up: nn, n: 12, m: 12, col: bark(DK, 0.75), gl: 0.35 });
		const Q = catmull(P, 9);
		for (let i = 1; i < 8; i++) b.ball(mad(Q[i], sd, -sg * 0.045), 0.018, { m: 5, col: TIP });
	}
	finger(v) {
		const b = new Nat();
		this.fingN(b, [0, 0, 0], v.ax, v.ey, v.ez, 1);
		return b.geometry();
	}
	fing(t, fo, ax, ey, ez, sg) {
		const P =
				sg > 0
					? [
							[0, -0.1],
							[0.18, -0.115],
							[0.42, -0.08],
							[0.66, -0.03],
							[0.86, 0.07],
							[0.62, 0.065],
							[0.36, 0.055],
							[0.14, 0.085],
							[0, 0.07]
						]
					: [
							[0, -0.1],
							[0.14, -0.115],
							[0.38, -0.09],
							[0.62, -0.07],
							[0.8, -0.06],
							[0.6, 0.015],
							[0.34, 0.055],
							[0.14, 0.07],
							[0, 0.07]
						],
			g = sg > 0 ? -0.2 : 0.2,
			ex = nrm(add(mul(ax, Math.cos(g)), mul(ey, Math.sin(g)))),
			e2 = crs(ez, ex);
		t.slab(P, fo, ex, e2, ez, 0.13, WHI, NOEM, 0.16);
		for (const s of [-1, 1]) {
			t.slab(
				P.map(([x, y]) => [x * 0.72 + 0.03, y * 0.55]),
				mad(fo, ez, 0.072 * s),
				ex,
				e2,
				ez,
				0.02,
				PET
			);
			t.beam(
				mad(mad(fo, ex, 0.12), ez, 0.086 * s),
				mad(mad(fo, ex, 0.6), ez, 0.086 * s),
				0.018,
				0.012,
				[0.1, 0.02, 0.05],
				em(MAG, 5)
			);
		}
		t.tube(mad(mad(fo, ez, -0.1), ex, 0.03), mad(mad(fo, ez, 0.1), ex, 0.03), 0.085, 0.085, 8, INK);
		t.tube(mad(mad(fo, ez, -0.115), ex, 0.03), mad(mad(fo, ez, 0.115), ex, 0.03), 0.05, 0.05, 8, YEL);
		for (let k = 0; k < 5; k++) {
			const x = 0.2 + 0.115 * k,
				y = sg > 0 ? 0.05 : -0.1,
				s = sg > 0 ? 1 : -1;
			t.slab(
				[
					[x - 0.04, y],
					[x + 0.04, y],
					[x + 0.012, y + s * 0.055]
				],
				fo,
				ex,
				e2,
				ez,
				0.05,
				INK
			);
		}
	}
	fingerT(v) {
		const t = new Tech();
		this.fing(t, [0, 0, 0], v.ax, v.ey, v.ez, 1);
		return t.geometry();
	}
	tailN(L, r, k) {
		const b = new Nat();
		b.loft(
			[
				[0, 0, 0],
				[0, 0, L * 0.5],
				[0, 0, L * 1.03]
			],
			r,
			r * 0.95,
			{
				up: [0, 1, 0],
				n: 14,
				m: 20,
				gl: 0.3,
				col: bark(DK, 1.25 + 0.2 * k),
				shape: (u, a) =>
					1 +
					0.085 * Math.pow(Math.max(0, Math.cos(4 * (a - Math.PI / 4))), 10) +
					0.1 * Math.exp(-(((u - 0.88) / 0.06) ** 2)) -
					0.36 * Math.exp(-((u / 0.09) ** 2)) -
					0.2 * Math.exp(-(((u - 1) / 0.035) ** 2))
			}
		);
		b.ball([0, 0, L], r * 0.72, { m: 10, col: bark(LT, 0.8) });
		this.bristle(
			b,
			[
				[0, 0, 0.05],
				[0, 0, L]
			],
			[r, r],
			26,
			9 + k
		);
		return b.geometry();
	}
	tailT(L) {
		const t = new Tech();
		t.tube([0, 0, -0.04], [0, 0, L], 0.1, 0.1, 8, INK);
		[
			[0.05, 0.195, YEL],
			[0.34, 0.185, WHI],
			[0.63, 0.18, YEL]
		].forEach(([f, R, c]) => {
			t.tube([0, 0, L * f], [0, 0, L * (f + 0.17)], R * 0.92, R, 8, c, NOEM, 0.39);
			t.tube([0, 0, L * (f + 0.185)], [0, 0, L * (f + 0.235)], R * 0.74, R * 0.74, 8, [0.02, 0.1, 0.12], em(CYA, 4));
		});
		t.slab(rect(-0.05, -0.06, 0.4, 0.06), [0, 0.205, 0], [0, 0, 1], [1, 0, 0], [0, 1, 0], 0.05, PET, NOEM, 0.2);
		return t.geometry();
	}
	sting() {
		const b = new Nat();
		b.loft(
			[
				[0, 0, 0],
				[0, 0, 0.12],
				[0, -0.01, 0.28],
				[0, -0.03, 0.42]
			],
			[0.09, 0.18, 0.17, 0.09],
			undefined,
			{ up: [0, 1, 0], n: 10, m: 16, gl: 0.4, col: bark(LT, 0.85) }
		);
		b.loft(
			[
				[0, -0.03, 0.4],
				[0, -0.08, 0.6],
				[0, -0.22, 0.74],
				[0, -0.42, 0.8],
				[0, -0.58, 0.77]
			],
			[0.085, 0.06, 0.042, 0.025, 0.002],
			undefined,
			{ up: [1, 0, 0], n: 12, m: 10, gl: 0.6, col: u => mix3([0.12, 0.05, 0.02], [0.02, 0.012, 0.01], u) }
		);
		return b.geometry();
	}
	stingT() {
		const t = new Tech(),
			r = Math.PI / 8;
		t.tube([0, 0, -0.02], [0, 0, 0.05], 0.1, 0.17, 8, INK);
		t.tube([0, 0, 0.05], [0, 0, 0.15], 0.2, 0.215, 8, YEL, NOEM, r);
		t.tube([0, 0, 0.15], [0, 0, 0.4], 0.175, 0.165, 8, [0.05, 0.25, 0.28], em(CYA, 1.6), r);
		for (let k = 0; k < 8; k++) {
			const g = (k * Math.PI) / 4 + r,
				u = [Math.cos(g), Math.sin(g), 0];
			t.beam(mad([0, 0, 0.12], u, 0.19), mad([0, 0, 0.43], u, 0.178), 0.03, 0.03, INK);
		}
		t.tube([0, 0, 0.4], [0, 0, 0.5], 0.205, 0.13, 8, YEL, NOEM, r);
		const P = [
				[0, 0, 0.48],
				[0, -0.05, 0.64],
				[0, -0.2, 0.76],
				[0, -0.4, 0.8],
				[0, -0.58, 0.77]
			],
			R = [0.095, 0.066, 0.044, 0.026, 0.004];
		for (let i = 0; i < 4; i++)
			t.tube(P[i], P[i + 1], R[i], R[i + 1], 6, i < 3 ? WHI : [0.1, 0.02, 0.05], i < 3 ? NOEM : em(MAG, 6));
		return t.geometry();
	}
	legN(L, a, b_, low) {
		const b = new Nat();
		b.loft(
			[
				[0, 0, 0],
				[0, 0, L * 0.3],
				[0, 0, L * 0.75],
				[0, 0, L]
			],
			[a[0] * 0.8, a[0] * 1.05, b_[0] * 1.1, b_[0]],
			[a[1] * 0.8, a[1] * 1.08, b_[1] * 1.1, b_[1]],
			{
				up: [0, 1, 0],
				n: 10,
				m: 12,
				gl: 0.25,
				col: bark(LT, low ? 0.75 : 0.95),
				shape: (u, g) => 1 + 0.05 * Math.pow(Math.max(0, Math.cos(2 * g + 1.57)), 10)
			}
		);
		b.ball([0, 0, 0], Math.max(a[0], 0.04) * 1.05, { m: 8, col: bark(LT, 0.8) });
		this.bristle(
			b,
			[
				[0, 0, 0.08],
				[0, 0, L]
			],
			[a[0], b_[0]],
			low ? 26 : 14,
			(L * 100) | 0
		);
		return b.geometry();
	}
	legT(L, r, r2) {
		const t = new Tech();
		t.tube([-0.09, 0, 0], [0.09, 0, 0], r, r, 8, YEL);
		t.tube([-0.1, 0, 0], [0.1, 0, 0], r * 0.5, r * 0.5, 6, INK);
		for (const s of [-1, 1]) t.tube([s * r * 0.6, 0, 0], [s * r2 * 0.6, 0, L], r * 0.4, r2 * 0.5, 5, s > 0 ? WHI : PET);
		t.tube([0, r * 0.7, L * 0.15], [0, r2, L * 0.8], 0.016, 0.016, 5, [0.02, 0.1, 0.12], em(CYA, 5));
		return t.geometry();
	}

	update(dt, t) {
		this.common(dt);
		const d = this.dist(),
			a = this.toHero(),
			S = this.s,
			alive = !this.dead && this.stun <= 0;
		let tail = 0,
			claw = 0;
		const heavy = this.imp === 'morsa' || this.imp === 'x3',
			ranged = this.imp === 'dardo' || this.imp === 'x3';
		if (alive) {
			if (this.st === 'idle') {
				this.wander -= dt;
				if (this.wander < 0) {
					this.wander = 3 + Math.random() * 5;
					const q = Math.random() * TAU;
					this.goal = [this.home.x + Math.sin(q) * 8, this.home.z + Math.cos(q) * 8];
				}
				if (this.goal) {
					const g = Math.atan2(this.goal[0] - this.pos.x, this.goal[1] - this.pos.z);
					if (Math.hypot(this.goal[0] - this.pos.x, this.goal[1] - this.pos.z) > 1) {
						this.turn(g, 1.2, dt);
						this.go(1.0 * S, dt);
					}
				}
				if (d < 17 && !game.calm) {
					this.set('chase');
					this.seen = true;
					this.cd = 1.3;
					SFX.hiss();
				}
			} else if (this.st === 'chase') {
				const reach = (this.allungo ?? 2.75) * S;
				this.turn(a, 2.3, dt);
				if (d > reach) this.go(3.1 + 0.5 * S, dt);
				else if (d < (this.allungo ? 2.3 : 1.7) * S) this.go(-1.8, dt);
				else if (Math.sin(t * 0.6 + this.i) > 0.2) {
					this.pos.x += Math.cos(this.yaw) * dt;
					this.pos.z -= Math.sin(this.yaw) * dt;
					this.moving = 1;
				}
				if (Math.hypot(this.pos.x - this.home.x, this.pos.z - this.home.z) > 62 && d > 12) this.set('home');
				if (this.cd < 0 && Math.abs(angDiff(this.yaw, a)) < 0.45) {
					if (d < reach + 0.6) {
						this.mode = heavy && Math.random() < 0.6 ? 'claw' : 'tail';
						this.windT = this.mode === 'claw' ? 0.82 : 0.66;
						this.set('wind');
						SFX.wind();
					} else if (ranged && d < 17 && d > 5) {
						this.mode = 'dart';
						this.windT = 0.85;
						this.set('wind');
						this.sfera ? SFX.carica(this.windT) : SFX.wind();
					}
				}
			} else if (this.st === 'wind') {
				this.turn(a, this.t < this.windT * 0.7 ? 2.6 : 0.4, dt);
				if (this.t > this.windT) this.set('strike');
			} else if (this.st === 'strike') {
				const f = [Math.sin(this.yaw), Math.cos(this.yaw)];
				if (this.mode !== 'dart' && this.t < 0.16) this.go(6.5 * S, dt);
				if (!this.did && this.t > 0.13) {
					this.did = true;
					if (this.mode === 'tail') {
						this.damageAt(this.pos.x + f[0] * 2.0 * S, this.pos.z + f[1] * 2.0 * S, 1.05 * S, 15);
						burst(this.pos.x + f[0] * 2.1 * S, this.pos.y + 0.2, this.pos.z + f[1] * 2.1 * S, 8, 2.5, 1.0, 0.7, 0);
					} else if (this.mode === 'claw') {
						const l = (this.allungo ? 3.1 : 2.2) * S,
							x = this.pos.x + f[0] * l,
							z = this.pos.z + f[1] * l;
						this.damageAt(x, z, 1.7 * S, 24, { heavy: true });
						burst(x, groundAt(x, z) + 0.1, z, 22, 5, 1.6, 1.0, 0);
						burst(x, groundAt(x, z) + 0.1, z, 16, 5, 0.05, 0.8, 1, 9);
						stamp(x, z, 1.7 * S, 1.7 * S, 0, 0.8, 0.7);
						game.shake(0.35);
						SFX.slam();
					} else {
						this.tip.getWorldPosition(_v);
						game.dart([_v.x, _v.y, _v.z], null, this);
					}
				}
				if (this.t > 0.45) {
					this.set('chase');
					this.cd = (this.imp === 'x3' ? 0.6 : 1.0) + Math.random() * 0.9;
				}
			} else if (this.st === 'home') {
				const g = Math.atan2(this.home.x - this.pos.x, this.home.z - this.pos.z);
				this.turn(g, 2, dt);
				this.go(3, dt);
				this.hp = Math.min(this.max, this.hp + 12 * dt);
				if (Math.hypot(this.home.x - this.pos.x, this.home.z - this.pos.z) < 3) this.set('idle');
				if (d < 9) this.set('chase');
			}
		}
		const W = this.st === 'wind' ? sst(0, 0.55, this.t / this.windT) : 0,
			K = this.st === 'strike' ? (this.t < 0.13 ? sst(0, 0.13, this.t) : 1 - sst(0.18, 0.45, this.t)) : 0;
		if (this.mode === 'tail' || this.mode === 'dart') tail = W * -0.22 + K * (this.mode === 'dart' ? 0.45 : 1);
		if (this.mode === 'claw') claw = W * -1 + K * 1.1;
		const D = this.dead ? sst(0, 0.8, this.dead) : 0;
		const gy = groundAt(this.pos.x, this.pos.z);
		this.pos.y = gy;
		this.obj.position.copy(this.pos);
		_q.setFromUnitVectors(UP, _v.set(...groundN(this.pos.x, this.pos.z, 1.3)));
		this.obj.quaternion.setFromAxisAngle(UP, this.yaw).premultiply(_q);
		this.body.position.set(
			0,
			-0.1 * W - 0.34 * D + 0.03 * Math.sin(t * 2 + this.i) + (this.stun > 0 ? 0.03 * Math.sin(t * 40) : 0),
			-0.35 * W + 0.25 * K
		);
		this.body.rotation.set(-0.1 * W + 0.16 * K, 0, D * 0.1);
		let pv = 0;
		for (let k = 0; k < 6; k++) {
			const th =
				k < 5
					? lerp(TH[k] + Math.sin(t * 1.3 - k * 0.5 + this.i) * 0.05, TS[k], Math.max(0, tail)) +
						Math.min(0, tail) * -0.9 * (k < 3 ? 1 : 0.3) +
						D * [-0.0, 0.55, 0.75, 0.5, 0.3][k]
					: lerp(0.05, -0.55, Math.max(0, tail));
			this.tail[k].rotation.set(-(th - pv), D * 0.12, 0);
			pv = th;
		}
		for (const { n, f, q, ax } of this.arms) {
			const me = this.imp === 'morsa' || this.imp === 'x3' ? q < 0 : true,
				c = me ? claw : 0;
			n.rotation.set(c < 0 ? c * 1.15 : c * 0.3 + D * 0.25, 0.1 * Math.sin(t * 1.1 + q) - q * (c < 0 ? 0.15 : 0), 0);
			f.quaternion.setFromAxisAngle(_v.set(...ax), (c < 0 ? 0.5 : 0) + 0.1 + 0.1 * Math.sin(t * 2.1 + q * 2) - (c > 0 ? 0.2 : 0));
		}
		this.stepLegs(dt, D);
		if (this.moving && Math.random() < dt * 4)
			puff(this.pos.x + (Math.random() - 0.5) * 2, gy + 0.1, this.pos.z + (Math.random() - 0.5) * 2, 0, 0.4, 0, 0.8, 0.8);
	}
	stepLegs(dt, D) {
		this.obj.updateMatrixWorld();
		const m = this.body.matrixWorld;
		_pm.copy(m).invert();
		for (const L of this.legs) {
			_v.set(L.r[0] * (1 - 0.12 * D), 0, L.r[2]).applyMatrix4(this.obj.matrixWorld);
			_v.y = groundAt(_v.x, _v.z);
			if (!L.w) {
				L.w = _v.clone();
			}
			const dx = Math.hypot(_v.x - L.w.x, _v.z - L.w.z),
				g = (L.id + (L.q > 0 ? 0 : 1)) % 2;
			if (L.u >= 1 && dx > 0.34 * this.s && (!this.gait || this.gait === 1 + g)) {
				L.from = L.w.clone();
				L.u = 0;
				this.gait = 1 + g;
			}
			if (L.u < 1) {
				L.u = Math.min(1, L.u + dt * (this.moving > 2.5 ? 9 : 6));
				const s = L.u;
				_v2.lerpVectors(L.from, _v, s);
				L.w.copy(_v2);
				L.w.y = lerp(L.from.y, _v.y, s) + Math.sin(s * Math.PI) * 0.28 * this.s;
				if (L.u >= 1) {
					stamp(L.w.x, L.w.z, 0.1, 0.1, 0, 0.8, 0.5);
				}
			}
			_v.copy(L.w).applyMatrix4(_pm);
			const H = L.h,
				F = [_v.x, _v.y, _v.z],
				hf = sub(F, H),
				ds = clamp(len(hf), 0.2, L.l1 + L.l2 - 0.01),
				dn = nrm(hf),
				ca = clamp((L.l1 ** 2 + ds * ds - L.l2 ** 2) / (2 * L.l1 * ds), -1, 1),
				pole = nrm(mad([0, 1, 0], dn, -dn[1])),
				K = add(H, add(mul(dn, L.l1 * ca), mul(pole, L.l1 * Math.sqrt(1 - ca * ca))));
			const pt = (n, a, b) => {
				n.position.set(...a);
				const z = nrm(sub(b, a)),
					x = nrm(crs([0, 1, 0], z)),
					y = crs(z, x);
				_pm2.makeBasis(_a.set(...x), _b.set(...y), _c.set(...z));
				n.quaternion.setFromRotationMatrix(_pm2);
			};
			pt(L.f, H, K);
			pt(L.t, K, F);
		}
		if (this.legs.every(L => L.u >= 1)) this.gait = 0;
	}
	implantPos() {
		const n = this.imp === 'dardo' ? this.tail[5] : this.imp === 'morsa' || this.imp === 'x3' ? this.arms[1].f : this.body;
		n.getWorldPosition(_v);
		return [_v.x, _v.y, _v.z];
	}
}
const _pm2 = new THREE.Matrix4(),
	_a = new THREE.Vector3(),
	_b = new THREE.Vector3(),
	_c = new THREE.Vector3();

// ================================================================ serpente a sonagli
class Snake extends Beast {
	constructor(d, i) {
		super(d, i);
		const N = (this.N = 46),
			M = (this.M = 12);
		this.L = 5.2 * this.s;
		this.windT = 0.6;
		this.hist = [];
		for (let k = 0; k < 220; k++)
			this.hist.push([
				this.pos.x - Math.sin(this.yaw) * k * 0.06 + Math.sin(k * 0.16) * 0.28,
				this.pos.z - Math.cos(this.yaw) * k * 0.06
			]);
		this.P = [];
		for (let k = 0; k < N; k++) this.P.push([this.pos.x, this.pos.y + 0.1, this.pos.z]);
		const g = (this.geo = new THREE.BufferGeometry()),
			n = N * M,
			C = new Uint8Array(n * 4).fill(130),
			uv = new Float32Array(n * 2),
			ix = [];
		for (let a = 0; a < N; a++)
			for (let b = 0; b < M; b++) {
				uv.set([a / (N - 1), b / M], (a * M + b) * 2);
				if (a < N - 1) {
					const o = a * M + b,
						q = a * M + ((b + 1) % M);
					ix.push(o, o + M, q + M, o, q + M, q);
				}
			}
		this.vp = new Float32Array(n * 3);
		this.vn = new Float32Array(n * 3);
		g.setAttribute('position', new THREE.BufferAttribute(this.vp, 3));
		g.setAttribute('normal', new THREE.BufferAttribute(this.vn, 3));
		g.setAttribute('aC', new THREE.BufferAttribute(C, 4, true));
		g.setAttribute('aU', new THREE.BufferAttribute(uv, 2));
		g.setIndex(ix);
		this.obj.scale.setScalar(1);
		const m = this.nat(g, this.obj, SNAKE);
		m.userData.cast = true;
		this.head = this.node(this.obj);
		this.head.scale.setScalar(this.s);
		this.nat(this.headGeo(), this.head, CHITIN);
		this.jaw = this.node(this.head, 0, -0.035, 0.02);
		this.nat(this.jawGeo(), this.jaw, CHITIN);
		const e = new Tech();
		for (const s of [-1, 1]) {
			e.tube(
				[s * 0.115, 0.062, 0.2],
				[s * 0.14, 0.07, 0.205],
				0.03,
				0.022,
				8,
				GIA.map(v => v * 0.8)
			);
			e.beam([s * 0.143, 0.048, 0.206], [s * 0.143, 0.092, 0.206], 0.008, 0.01, [0.01, 0.01, 0.01]);
		}
		if (d.imp === 'x2') {
			e.slab(
				[
					[-0.15, 0.0],
					[-0.12, 0.22],
					[-0.05, 0.4],
					[0.05, 0.4],
					[0.12, 0.22],
					[0.15, 0]
				],
				[0, 0.125, 0.02],
				[1, 0, 0],
				[0, 0, 1],
				[0, 1, 0],
				0.05,
				YEL,
				NOEM,
				0.15
			);
			e.slab(
				rect(-0.02, 0.02, 0.02, 0.36),
				[0, 0.155, 0.02],
				[1, 0, 0],
				[0, 0, 1],
				[0, 1, 0],
				0.012,
				[0.1, 0.02, 0.05],
				em(VIO, 5)
			);
			for (const s of [-1, 1])
				e.slab(
					[
						[0, 0],
						[0.12, 0.02],
						[0.3, -0.02],
						[0.1, 0.07]
					],
					[s * 0.16, 0.02, 0.08],
					[0, 0, 1],
					[0, 1, 0],
					[1, 0, 0],
					0.02,
					WHI
				);
		}
		this.tec(e.geometry(), this.head);
		this.rat = this.node(this.obj);
		if (d.imp === 'onda') this.tec(this.rattleT(), this.rat);
		else this.nat(this.rattleN(), this.rat, CHITIN);
		this.rat.scale.setScalar(this.s);
		this.plates = [];
		if (d.imp === 'molla') {
			const g2 = this.plateT();
			for (let k = 0; k < 12; k++) {
				const q = this.node(this.obj);
				q.scale.setScalar(this.s * (1 - 0.03 * Math.abs(k - 4)));
				this.tec(g2, q);
				this.plates.push(q);
			}
		} else {
			const g2 = this.bandT();
			for (const k of [12, 24]) {
				const q = this.node(this.obj);
				q.scale.setScalar(this.s);
				this.tec(g2, q);
				this.plates.push(q);
				q.userData.k = k;
			}
		}
	}
	headGeo() {
		const b = new Nat(),
			c = (u, a) => {
				const t =
					Math.sin(a) > 0.1
						? mix3([0.4, 0.27, 0.14], [0.2, 0.115, 0.06], 0.5 + 0.5 * Math.sin(u * 14 + Math.cos(a) * 5))
						: [0.62, 0.5, 0.34];
				return t;
			};
		b.loft(
			[
				[0, 0, -0.12],
				[0, 0.01, 0.02],
				[0, 0.02, 0.14],
				[0, 0.012, 0.28],
				[0, -0.002, 0.4],
				[0, -0.012, 0.455]
			],
			[0.085, 0.155, 0.175, 0.125, 0.085, 0.035],
			[0.075, 0.085, 0.092, 0.078, 0.052, 0.022],
			{ up: [0, 1, 0], n: 16, m: 16, gl: 0.28, col: c, shape: (u, a) => 1 - 0.1 * Math.max(0, -Math.sin(a)) }
		);
		for (const s of [-1, 1]) {
			b.loft(
				[
					[s * 0.07, 0.085, 0.1],
					[s * 0.115, 0.092, 0.2],
					[s * 0.09, 0.07, 0.3]
				],
				[0.012, 0.022, 0.01],
				undefined,
				{ n: 6, m: 6, col: [0.24, 0.14, 0.07] }
			);
			b.ball([s * 0.045, 0.015, 0.425], [0.01, 0.01, 0.01], { m: 6, col: [0.03, 0.02, 0.02] });
		}
		return b.geometry();
	}
	jawGeo() {
		const b = new Nat();
		b.loft(
			[
				[0, 0, -0.02],
				[0, -0.012, 0.16],
				[0, -0.005, 0.34],
				[0, 0.0, 0.4]
			],
			[0.13, 0.12, 0.072, 0.03],
			[0.03, 0.034, 0.022, 0.012],
			{ up: [0, 1, 0], n: 9, m: 12, gl: 0.25, col: [0.62, 0.5, 0.34] }
		);
		b.ball([0, 0.022, 0.16], [0.09, 0.012, 0.17], { m: 10, col: [0.5, 0.12, 0.12], gl: 0.5 });
		for (const s of [-1, 1])
			b.loft(
				[
					[s * 0.05, 0.1, 0.33],
					[s * 0.05, 0.05, 0.345],
					[s * 0.048, 0.0, 0.325]
				],
				[0.013, 0.008, 0.001],
				undefined,
				{ n: 5, m: 6, col: [0.8, 0.76, 0.64], gl: 0.6 }
			);
		b.loft(
			[
				[0, 0.03, 0.3],
				[0, 0.035, 0.46],
				[-0.03, 0.02, 0.58]
			],
			[0.01, 0.007, 0.001],
			[0.003, 0.003, 0.001],
			{ n: 6, m: 5, col: [0.1, 0.02, 0.03] }
		);
		b.loft(
			[
				[0, 0.035, 0.46],
				[0.03, 0.02, 0.58]
			],
			[0.006, 0.001],
			[0.003, 0.001],
			{ m: 5, col: [0.1, 0.02, 0.03] }
		);
		return b.geometry();
	}
	rattleN() {
		const b = new Nat();
		for (let i = 0; i < 8; i++)
			b.ball([0, 0, i * 0.042], [0.05 - i * 0.0032, 0.04 - i * 0.0024, 0.026], {
				m: 10,
				col: mix3([0.5, 0.37, 0.2], [0.3, 0.19, 0.09], i % 2),
				gl: 0.3
			});
		return b.geometry();
	}
	rattleT() {
		const t = new Tech();
		for (let i = 0; i < 7; i++) {
			const z = i * 0.085,
				r = 0.115 - i * 0.01;
			t.tube([0, 0, z], [0, 0, z + 0.055], r, r * 0.9, 6, i % 2 ? WHI : YEL);
			t.tube([0, 0, z + 0.053], [0, 0, z + 0.087], r * 0.6, r * 0.6, 6, [0.02, 0.1, 0.12], em(CYA, 6));
		}
		return t.geometry();
	}
	plateT() {
		const t = new Tech();
		t.slab(
			[
				[-0.1, 0.02],
				[-0.05, 0.17],
				[0.04, 0.2],
				[0.12, 0.02]
			],
			[0, 0.03, 0],
			[0, 0, 1],
			[0, 1, 0],
			[1, 0, 0],
			0.05,
			YEL,
			NOEM,
			0.18
		);
		for (const s of [-1, 1])
			t.slab(
				[
					[-0.09, -0.05],
					[0.09, -0.05],
					[0.06, 0.06],
					[-0.06, 0.06]
				],
				[s * 0.085, 0.075, 0],
				[0, 0, 1],
				nrm([-s * 0.5, 0.86, 0]),
				nrm([s * 0.86, 0.5, 0]),
				0.03,
				PET
			);
		t.beam([-0.0, 0.06, -0.05], [0, 0.06, 0.1], 0.075, 0.02, [0.02, 0.1, 0.12], em(CYA, 5));
		return t.geometry();
	}
	bandT() {
		const t = new Tech();
		for (const [z, r, c, e] of [
			[-0.1, 0.15, YEL],
			[-0.02, 0.14, INK],
			[0.05, 0.15, WHI]
		])
			t.tube([0, 0, z], [0, 0, z + 0.06], r, r, 8, c, e);
		return t.geometry();
	}
	core() {
		return this.P[2] ? this.P[2].slice() : super.core();
	}
	update(dt, t) {
		this.common(dt);
		const d = this.dist(),
			a = this.toHero(),
			S = this.s,
			alive = !this.dead && this.stun <= 0;
		let speed = 0;
		if (alive) {
			if (this.st === 'idle') {
				this.wander -= dt;
				if (this.wander < 0) {
					this.wander = 4 + Math.random() * 6;
					const q = Math.random() * TAU;
					this.goal = [this.home.x + Math.sin(q) * 10, this.home.z + Math.cos(q) * 10];
				}
				if (this.goal && Math.hypot(this.goal[0] - this.pos.x, this.goal[1] - this.pos.z) > 1.5) {
					this.turn(Math.atan2(this.goal[0] - this.pos.x, this.goal[1] - this.pos.z), 1.4, dt);
					speed = 1.7;
				}
				if (d < 16 && !game.calm) {
					this.set('chase');
					this.seen = true;
					this.cd = 1.6;
					SFX.rattle(1.2);
				}
			} else if (this.st === 'chase') {
				this.turn(a, 2.4, dt);
				if (d > 4.6 * S) speed = 5.0;
				else if (d < 2.2 * S) {
					this.pos.x -= Math.sin(a) * 2 * dt;
					this.pos.z -= Math.cos(a) * 2 * dt;
				}
				if (Math.random() < dt * 0.5) SFX.rattle(0.5);
				if (Math.hypot(this.pos.x - this.home.x, this.pos.z - this.home.z) > 62 && d > 12) this.set('home');
				if (this.cd < 0) {
					if (this.imp === 'onda' && d < 10 && Math.random() < 0.55) {
						this.mode = 'ring';
						this.windT = 1.0;
						this.set('wind');
						SFX.rattle(1);
					} else if (this.imp === 'molla' && d > 4 && d < 15) {
						this.mode = 'leap';
						this.windT = 0.7;
						this.set('wind');
						SFX.wind();
					} else if (d < 5.4 * S) {
						this.mode = 'bite';
						this.windT = 0.55;
						this.set('wind');
						SFX.rattle(0.5);
					} else this.cd = 0.3;
				}
			} else if (this.st === 'wind') {
				this.turn(a, this.t < this.windT * 0.75 ? 5 : 0.3, dt);
				if (this.t > this.windT) {
					this.set('strike');
					this.from = [this.pos.x, this.pos.z];
					this.aim = this.mode === 'leap' ? clamp(d + 1.2, 4, 14) : 4.2 * S;
					if (this.mode === 'ring') {
						game.wave(this.pos.x, this.pos.z, this, 12);
						SFX.wave();
					}
				}
			} else if (this.st === 'strike') {
				const T = this.mode === 'leap' ? 0.5 : 0.2,
					u = this.t / T,
					f = [Math.sin(this.yaw), Math.cos(this.yaw)];
				if (this.mode === 'leap') {
					this.pos.x = this.from[0] + f[0] * this.aim * Math.min(u, 1);
					this.pos.z = this.from[1] + f[1] * this.aim * Math.min(u, 1);
				}
				if (!this.did && u > 0.72) {
					this.did = true;
					if (this.mode === 'bite') this.damageAt(this.pos.x + f[0] * 2.5 * S, this.pos.z + f[1] * 2.5 * S, 1.7 * S, 16);
					if (this.mode === 'leap') {
						this.damageAt(this.pos.x, this.pos.z, 2.0 * S, 20, { heavy: true });
						burst(this.pos.x, this.pos.y, this.pos.z, 14, 4, 1.3, 0.9, 0);
						game.shake(0.2);
						SFX.slam();
					}
				}
				if (this.t > (this.mode === 'ring' ? 0.8 : T + 0.5)) {
					this.set('chase');
					this.cd = 0.9 + Math.random() * 1.0;
				}
			} else if (this.st === 'home') {
				this.turn(Math.atan2(this.home.x - this.pos.x, this.home.z - this.pos.z), 2, dt);
				speed = 4;
				this.hp = Math.min(this.max, this.hp + 12 * dt);
				if (Math.hypot(this.home.x - this.pos.x, this.home.z - this.pos.z) < 3) this.set('idle');
				if (d < 9) this.set('chase');
			}
		}
		this.ph = (this.ph || 0) + speed * dt * 1.7;
		const wig = Math.cos(this.ph) * 0.75 * (speed ? 1 : 0);
		if (speed) {
			this.pos.x += Math.sin(this.yaw + wig) * speed * dt;
			this.pos.z += Math.cos(this.yaw + wig) * speed * dt;
			this.moving = speed;
		}
		const h0 = this.hist[0];
		if (Math.hypot(h0[0] - this.pos.x, h0[1] - this.pos.z) > 0.06) {
			this.hist.unshift([this.pos.x, this.pos.z]);
			if (this.hist.length > 240) this.hist.pop();
		}
		this.pos.y = groundAt(this.pos.x, this.pos.z);
		// corpo: segue la scia, oppure si raccoglie a spirale con il collo alzato
		const near = (this.st === 'chase' && d < 6 * S) || this.st === 'wind' || (this.st === 'strike' && this.mode !== 'leap');
		this.coil = damp(this.coil || 0, this.dead ? 0.0 : near ? 1 : 0, this.st === 'strike' ? 3 : 6, dt);
		const N = this.N,
			sg = this.L / (N - 1),
			K = this.st === 'strike' && this.mode === 'bite' ? (this.t < 0.2 ? sst(0, 0.2, this.t) : 1 - sst(0.28, 0.62, this.t)) : 0,
			W = this.st === 'wind' ? sst(0, 0.6, this.t / this.windT) : 0,
			D = this.dead ? sst(0, 0.7, this.dead) : 0,
			fx = Math.sin(this.yaw),
			fz = Math.cos(this.yaw),
			P = [];
		const Y = this.st === 'strike' && this.mode === 'leap' ? Math.sin(clamp(this.t / 0.5, 0, 1) * Math.PI) * 2.3 : 0;
		let acc = 0,
			hi = 0;
		for (let k = 0; k < N; k++) {
			const u = k / (N - 1),
				want = k * sg;
			while (
				hi < this.hist.length - 2 &&
				acc + Math.hypot(this.hist[hi + 1][0] - this.hist[hi][0], this.hist[hi + 1][1] - this.hist[hi][1]) < want
			) {
				acc += Math.hypot(this.hist[hi + 1][0] - this.hist[hi][0], this.hist[hi + 1][1] - this.hist[hi][1]);
				hi++;
			}
			const A = this.hist[hi],
				B = this.hist[hi + 1],
				sl = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1,
				f = clamp((want - acc) / sl, 0, 1),
				px = lerp(A[0], B[0], f),
				pz = lerp(A[1], B[1], f),
				r = this.rad(u);
			const p = [px, groundAt(px, pz) + r * 0.85 + (k < 5 ? (5 - k) * 0.055 * (1 - D) : 0) + Y * (1 - u * 0.6), pz];
			if (this.coil > 0.01) {
				const nk = 13;
				let q;
				if (k >= nk) {
					const v = (k - nk) / (N - nk),
						ang = this.yaw + Math.PI + v * TAU * 2.1,
						rr = (0.32 + 0.62 * (1 - Math.abs(v - 0.55) * 1.2)) * S;
					const x = this.pos.x - fx * 0.3 + Math.sin(ang) * rr,
						z = this.pos.z - fz * 0.3 + Math.cos(ang) * rr;
					q = [x, groundAt(x, z) + r * 0.85 + (1 - v) * 0.2 * S, z];
				} else {
					const v = 1 - k / nk,
						up = 0.22 + 1.05 * Math.sin(v * 1.75) * (1 + W * 0.22),
						fw = -0.42 + 1.05 * v * v - 0.45 * Math.sin(v * Math.PI) - W * 0.55 * v,
						sw = Math.sin(t * 1.6 + this.i) * 0.12 * v;
					q = [this.pos.x + (fx * fw + fz * sw) * S, this.pos.y + up * S, this.pos.z + (fz * fw - fx * sw) * S];
					if (K > 0) {
						const e = K * v;
						q = mix3(
							q,
							[this.pos.x + fx * 2.9 * S * v, this.pos.y + (0.35 + 0.55 * Math.sin(v * 2.4)) * S, this.pos.z + fz * 2.9 * S * v],
							e
						);
					}
				}
				P.push(mix3(p, q, this.coil));
			} else P.push(p);
		}
		for (let k = 0; k < N; k++) this.P[k] = mix3(this.P[k], P[k], 1 - Math.exp(-(this.st === 'strike' ? 40 : 16) * dt));
		this.skin(t, D);
		if (speed && Math.random() < dt * 5) puff(this.P[20][0], this.P[20][1], this.P[20][2], 0, 0.3, 0, 0.7, 0.7);
		if (speed) for (const k of [8, 22, 36]) stamp(this.P[k][0], this.P[k][2], 0.13, 0.13, 0, 0.5, 0.4);
	}
	rad(u) {
		return (0.052 + 0.088 * Math.sin(Math.pow(u, 0.62) * Math.PI) + 0.02 * (1 - u)) * this.s * 1.12;
	}
	skin(t, D) {
		const { N, M, P, vp, vn } = this;
		let S = null;
		const fr = [];
		for (let k = 0; k < N; k++) {
			const T = nrm(sub(P[Math.max(k - 1, 0)], P[Math.min(k + 1, N - 1)]));
			let s = nrm(crs([0, 1, 0], T));
			if (S && dot(S, s) < -0.2) s = mul(s, -1);
			if (S) s = nrm(mix3(S, s, 0.6));
			s = nrm(mad(s, T, -dot(s, T)));
			S = s;
			const u = crs(T, s),
				r = this.rad(k / (N - 1));
			fr.push([T, s, u, r]);
			for (let j = 0; j < M; j++) {
				const g = (j / M) * TAU,
					c = Math.cos(g),
					z = Math.sin(g),
					o = (k * M + j) * 3,
					ry = r * (z < 0 ? 0.78 : 0.95);
				for (let q = 0; q < 3; q++) {
					vp[o + q] = P[k][q] + s[q] * c * r + u[q] * z * ry;
					vn[o + q] = s[q] * c + u[q] * z;
				}
			}
		}
		this.geo.attributes.position.needsUpdate = this.geo.attributes.normal.needsUpdate = true;
		const put = (n, p, f, flip) => {
			n.position.set(...p);
			const T = flip ? mul(f[0], -1) : f[0],
				s = flip ? mul(f[1], -1) : f[1];
			_pm2.makeBasis(_a.set(...s), _b.set(...f[2]), _c.set(...T));
			n.quaternion.setFromRotationMatrix(_pm2);
		};
		put(this.head, P[0], fr[0]);
		if (this.coil > 0.3 && !this.dead) {
			_q.setFromEuler(_e.set(0.1, this.yaw, 0));
			this.head.quaternion.slerp(_q, 0.8 * this.coil);
		}
		this.jaw.rotation.x = 0.06 + (this.st === 'wind' ? 0.55 : this.st === 'strike' ? 0.8 : 0) * (1 - D) + 0.25 * D;
		const L = fr[N - 1];
		put(this.rat, P[N - 1], L, true);
		if (this.coil > 0.4 && !this.dead) {
			_q.setFromEuler(_e.set(-1.25 + Math.sin(t * 90) * 0.16, this.yaw + 2.6, Math.sin(t * 77) * 0.16));
			this.rat.quaternion.slerp(_q, this.coil);
		}
		this.plates.forEach((q, i) => {
			const k = q.userData.k || 4 + i * 3;
			put(q, P[k], fr[k]);
			if (this.imp !== 'molla') q.scale.setScalar(fr[k][3] / 0.145);
			else {
				q.position.y += 0;
			}
		});
	}
	implantPos() {
		const n = this.imp === 'onda' ? this.rat : this.imp === 'molla' ? this.plates[4] : this.head;
		n.getWorldPosition(_v);
		return [_v.x, _v.y, _v.z];
	}
}

// ================================================================ aquila
class Eagle extends Beast {
	constructor(d, i) {
		super(d, i);
		this.alt = 9;
		this.fl = 0;
		this.windT = 0.9;
		const B = (this.body = this.node(this.obj)),
			m = PLUME;
		this.nat(this.trunk(), B, m);
		this.neck = this.node(B, 0, 0.1, 0.42);
		this.nat(this.headGeo(), this.neck, m);
		const t = new Tech();
		if (d.imp === 'occhio') {
			t.slab(
				[
					[-0.02, -0.07],
					[0.17, -0.06],
					[0.21, 0.0],
					[0.15, 0.085],
					[-0.04, 0.07]
				],
				[0.105, 0.09, 0.1],
				[0, 0, 1],
				[0, 1, 0],
				[1, 0, 0],
				0.05,
				YEL,
				NOEM,
				0.12
			);
			t.tube([0.12, 0.095, 0.185], [0.185, 0.095, 0.2], 0.055, 0.048, 8, INK);
			t.tube([0.17, 0.095, 0.197], [0.195, 0.095, 0.203], 0.036, 0.036, 8, [0.1, 0.02, 0.02], em([1, 0.1, 0.06], 8));
			t.slab(
				[
					[0, 0],
					[0.1, 0.02],
					[-0.12, 0.1],
					[-0.1, 0.03]
				],
				[0.1, 0.17, 0.05],
				[0, 0, 1],
				[0, 1, 0],
				[1, 0, 0],
				0.02,
				WHI
			);
			t.cable(
				[
					[0.1, 0.06, 0.06],
					[0.13, -0.06, -0.02],
					[0.08, -0.16, -0.12]
				],
				0.012,
				RED,
				8
			);
		} else
			for (const s of [-1, 1]) t.tube([s * 0.078, 0.098, 0.19], [s * 0.092, 0.1, 0.195], 0.024, 0.018, 8, [0.75, 0.45, 0.03]);
		this.tec(t.geometry(), this.neck);
		this.w = [1, -1].map(s => {
			const mech = d.imp === 'ali' && s < 0,
				a = this.node(B, s * 0.17, 0.1, 0.16),
				b = this.node(a, s * 0.86, 0, 0);
			if (mech) {
				this.tec(this.innerT(s), a);
				this.tec(this.outerT(s), b);
			} else {
				this.nat(this.inner(s), a, m);
				this.nat(this.outer(s), b, m);
			}
			return { a, b, s };
		});
		this.tailN = this.node(B, 0, 0.02, -0.52);
		this.nat(this.tailG(), this.tailN, m);
		this.legsN = [1, -1].map(s => {
			const n = this.node(B, s * 0.1, -0.13, -0.06);
			this.nat(this.talon(s), n, m);
			return n;
		});
		this.obj.scale.setScalar(this.s * 1.25);
	}
	trunk() {
		const b = new Nat(),
			c = (u, a) =>
				mix3(
					mix3([0.16, 0.085, 0.04], [0.27, 0.155, 0.072], 0.5 + 0.5 * Math.sin(u * 44 + Math.floor(a * 5) * 1.6)),
					[0.36, 0.23, 0.12],
					Math.max(0, -Math.sin(a)) * 0.5
				);
		b.loft(
			[
				[0, 0.12, 0.52],
				[0, 0.08, 0.36],
				[0, 0.02, 0.12],
				[0, 0, -0.18],
				[0, 0.02, -0.46],
				[0, 0.03, -0.62]
			],
			[0.1, 0.165, 0.215, 0.2, 0.12, 0.05],
			[0.1, 0.165, 0.205, 0.185, 0.1, 0.04],
			{ up: [0, 1, 0], n: 18, m: 16, col: c, shape: (u, a) => 1 + 0.03 * Math.sin(u * 44 + Math.floor(a * 5) * 1.6) }
		);
		return b.geometry();
	}
	headGeo() {
		const b = new Nat(),
			G = (u, a) => mix3([0.58, 0.37, 0.15], [0.4, 0.23, 0.09], 0.5 + 0.5 * Math.sin(u * 30 + Math.floor(a * 4) * 2));
		b.loft(
			[
				[0, -0.06, -0.1],
				[0, 0.03, 0],
				[0, 0.09, 0.08],
				[0, 0.1, 0.18],
				[0, 0.085, 0.25]
			],
			[0.115, 0.115, 0.108, 0.09, 0.045],
			[0.115, 0.112, 0.105, 0.085, 0.045],
			{ up: [0, 1, 0], n: 14, m: 14, col: G }
		);
		b.loft(
			[
				[0, 0.085, 0.23],
				[0, 0.085, 0.3],
				[0, 0.06, 0.37],
				[0, 0.005, 0.395],
				[0, -0.045, 0.375]
			],
			[0.044, 0.038, 0.028, 0.016, 0.002],
			[0.052, 0.046, 0.034, 0.018, 0.002],
			{ up: [0, 1, 0], n: 10, m: 10, gl: 0.55, col: u => mix3([0.72, 0.47, 0.05], [0.05, 0.04, 0.035], sst(0.25, 0.6, u)) }
		);
		for (const s of [-1, 1])
			b.loft(
				[
					[s * 0.05, 0.135, 0.1],
					[s * 0.082, 0.142, 0.18],
					[s * 0.055, 0.118, 0.25]
				],
				[0.014, 0.018, 0.008],
				undefined,
				{ n: 5, m: 6, col: [0.3, 0.17, 0.07] }
			);
		return b.geometry();
	}
	feat(b, o, d, L, w, side, nor, r, dark) {
		const A = dark ? [0.045, 0.03, 0.024] : [0.17, 0.095, 0.048],
			B = dark ? [0.16, 0.1, 0.06] : [0.32, 0.19, 0.095];
		b.feather(
			[0, 0.3, 0.6, 0.85, 1].map(k => mad(mad(o, d, L * k), nor, -0.05 * L * k * k)),
			[w * 0.55, w, w * 0.95, w * 0.6, w * 0.06],
			{
				side,
				nor,
				gl: 0.12,
				col: (u, a) => {
					const e = Math.abs(a / TAU - 0.5) * 2;
					let c = mix3(B, A, sst(0.1, 0.75, u));
					if (Math.sin(u * 26 + r * 9) > 0.55 && u < 0.72) c = mul(c, 0.62);
					return mul(c, e < 0.2 ? 1.5 : 1 - 0.15 * r);
				}
			}
		);
	}
	inner(s) {
		const b = new Nat(),
			r = rng(5);
		b.loft(
			[
				[0, 0, 0],
				[s * 0.3, 0.035, 0.05],
				[s * 0.62, 0.03, 0.08],
				[s * 0.88, 0, 0.04]
			],
			[0.085, 0.07, 0.055, 0.042],
			[0.05, 0.045, 0.036, 0.026],
			{
				up: [0, 0, 1],
				n: 12,
				m: 10,
				col: (u, a) => mix3([0.22, 0.125, 0.06], [0.42, 0.27, 0.13], 0.5 + 0.5 * Math.sin(u * 40 + a * 3))
			}
		);
		for (let i = 0; i < 11; i++) {
			const u = i / 10;
			this.feat(
				b,
				[s * (0.04 + u * 0.84), -0.012, 0.02],
				nrm([s * (0.02 + 0.12 * u), 0, -1]),
				0.6 + 0.08 * u,
				0.066,
				[1, 0, 0],
				[0, 1, 0],
				r(),
				0
			);
		}
		for (const [z, L, w, y] of [
			[0.045, 0.34, 0.055, 0.012],
			[0.06, 0.2, 0.045, 0.028]
		])
			for (let i = 0; i < 14; i++) {
				const u = i / 13;
				this.feat(b, [s * (0.02 + u * 0.86), y, z], nrm([s * 0.05, 0, -1]), L, w, [1, 0, 0], [0, 1, 0], r(), 0);
			}
		return b.geometry();
	}
	outer(s) {
		const b = new Nat(),
			r = rng(8);
		b.loft(
			[
				[0, 0, 0.04],
				[s * 0.22, 0, 0.05],
				[s * 0.42, -0.005, 0.0]
			],
			[0.042, 0.032, 0.016],
			[0.026, 0.022, 0.012],
			{ up: [0, 0, 1], n: 7, m: 8, col: [0.26, 0.15, 0.07] }
		);
		for (let i = 0; i < 10; i++) {
			const u = i / 9,
				a = lerp(-1.42, 0.12, Math.pow(u, 1.15)),
				d = [s * Math.cos(a), 0, Math.sin(a)];
			this.feat(
				b,
				[s * (0.02 + u * 0.4), -0.01 - 0.004 * i, 0.02],
				d,
				lerp(0.7, 0.98, Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.62)),
				0.058,
				[-Math.sin(a) * s, 0, Math.cos(a)],
				[0, 1, 0],
				r(),
				1
			);
		}
		for (let i = 0; i < 8; i++) {
			const u = i / 7,
				a = lerp(-1.45, -0.25, u);
			this.feat(
				b,
				[s * u * 0.38, 0.012, 0.04],
				[s * Math.cos(a), 0, Math.sin(a)],
				0.3,
				0.045,
				[-Math.sin(a) * s, 0, Math.cos(a)],
				[0, 1, 0],
				r(),
				0
			);
		}
		return b.geometry();
	}
	innerT(s) {
		const t = new Tech();
		t.tube([0, 0, 0], [s * 0.1, 0.01, 0.015], 0.085, 0.075, 8, YEL);
		t.beam([0, 0, 0], [s * 0.88, 0.0, 0.05], 0.075, 0.055, INK);
		t.beam([s * 0.08, 0.035, 0.07], [s * 0.84, 0.035, 0.09], 0.028, 0.02, [0.02, 0.1, 0.12], em(CYA, 5));
		for (let i = 0; i < 8; i++) {
			const u = i / 7;
			t.slab(
				[
					[-0.05, 0],
					[0.05, 0],
					[0.056, -0.46],
					[0.02, -0.6 - 0.06 * u],
					[-0.05, -0.52]
				],
				[s * (0.08 + u * 0.78), -0.02 - 0.006 * (i % 2), 0.02],
				[1, 0, 0],
				[0, 0, 1],
				[0, 1, 0],
				0.012,
				[YEL, WHI, PET][i % 3],
				NOEM,
				0.1
			);
		}
		t.tube([s * 0.8, 0, 0.04], [s * 0.92, 0, 0.04], 0.055, 0.055, 8, WHI);
		return t.geometry();
	}
	outerT(s) {
		const t = new Tech();
		t.beam([0, 0, 0.04], [s * 0.42, 0, 0.02], 0.06, 0.045, INK);
		for (let i = 0; i < 8; i++) {
			const u = i / 7,
				a = lerp(-1.42, 0.1, u),
				d = [s * Math.cos(a), 0, Math.sin(a)],
				q = [-d[2], 0, d[0]],
				L = lerp(0.66, 0.98, Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.62));
			t.slab(
				[
					[0, -0.032],
					[L * 0.8, -0.052],
					[L, 0],
					[L * 0.82, 0.046],
					[0, 0.032]
				],
				[s * (0.02 + u * 0.4), -0.012 - 0.005 * i, 0.02],
				d,
				q,
				[0, 1, 0],
				0.01,
				[WHI, YEL, PET][i % 3],
				NOEM,
				0.1
			);
			t.beam(
				mad([s * (0.02 + u * 0.4), -0.002 - 0.005 * i, 0.02], d, 0.1),
				mad([s * (0.02 + u * 0.4), -0.002 - 0.005 * i, 0.02], d, L * 0.75),
				0.01,
				0.006,
				[0.1, 0.02, 0.05],
				em(i % 2 ? MAG : CYA, 5)
			);
		}
		return t.geometry();
	}
	tailG() {
		const b = new Nat(),
			r = rng(4);
		for (let i = 0; i < 9; i++) {
			const a = (i - 4) * 0.12;
			this.feat(
				b,
				[(i - 4) * 0.014, -0.004 * Math.abs(i - 4), 0],
				[Math.sin(a), 0, -Math.cos(a)],
				0.62,
				0.062,
				[Math.cos(a), 0, Math.sin(a)],
				[0, 1, 0],
				r(),
				1
			);
		}
		return b.geometry();
	}
	talon() {
		const b = new Nat();
		b.loft(
			[
				[0, 0, 0],
				[0, -0.1, 0.02],
				[0, -0.2, 0.0]
			],
			[0.075, 0.062, 0.032],
			undefined,
			{
				up: [0, 0, 1],
				n: 7,
				m: 10,
				col: (u, a) => mix3([0.2, 0.11, 0.055], [0.34, 0.2, 0.1], 0.5 + 0.5 * Math.sin(u * 30 + a * 4))
			}
		);
		b.loft(
			[
				[0, -0.19, 0],
				[0, -0.31, 0.02]
			],
			[0.024, 0.022],
			undefined,
			{ up: [0, 0, 1], m: 8, gl: 0.3, col: [0.62, 0.42, 0.06] }
		);
		for (const a of [-0.55, 0, 0.55, Math.PI]) {
			const d = [Math.sin(a), 0, Math.cos(a)],
				p = [0, -0.31, 0.02];
			b.loft([p, add(mad(p, d, 0.06), [0, -0.012, 0]), add(mad(p, d, 0.12), [0, -0.03, 0])], [0.018, 0.017, 0.013], undefined, {
				n: 5,
				m: 6,
				gl: 0.3,
				col: [0.62, 0.42, 0.06]
			});
			b.loft(
				[add(mad(p, d, 0.115), [0, -0.028, 0]), add(mad(p, d, 0.155), [0, -0.045, 0]), add(mad(p, d, 0.165), [0, -0.085, 0])],
				[0.012, 0.008, 0.001],
				undefined,
				{ n: 5, m: 6, gl: 0.7, col: [0.03, 0.025, 0.02] }
			);
		}
		return b.geometry();
	}
	core() {
		return [this.pos.x, this.pos.y + 0.55 * this.s, this.pos.z];
	}
	update(dt, t) {
		this.common(dt);
		const d = this.dist(),
			a = this.toHero(),
			alive = !this.dead,
			gy = groundAt(this.pos.x, this.pos.z);
		this.high = false;
		let flap = 1,
			fold = 0,
			pitch = 0,
			bank = 0,
			speed = 0;
		if (alive && this.stun > 0 && this.st !== 'down') {
			this.set('down');
		}
		if (alive) {
			const orbit = (cx, cz, r, alt, sp) => {
				const g = Math.atan2(this.pos.x - cx, this.pos.z - cz),
					q = g + 0.55,
					tx = cx + Math.sin(q) * r,
					tz = cz + Math.cos(q) * r;
				const w = Math.atan2(tx - this.pos.x, tz - this.pos.z),
					df = angDiff(this.yaw, w);
				this.yaw += clamp(df, -1.9 * dt, 1.9 * dt);
				bank = clamp(-df * 1.1, -0.7, 0.7);
				speed = sp;
				this.alt = damp(this.alt, alt, 1.1, dt);
			};
			if (this.st === 'idle') {
				orbit(this.home.x, this.home.z, 13, 11 + Math.sin(t * 0.4) * 1.5, 7.5);
				flap = 0.35 + 0.65 * sst(0.2, 0.6, Math.sin(t * 0.9 + this.i));
				if (d < 26 && !game.calm) {
					this.set('chase');
					this.cd = 2.2;
					this.seen = true;
					SFX.cry();
				}
			} else if (this.st === 'chase') {
				orbit(hero.pos.x, hero.pos.z, 9, 7.5, 9);
				flap = 0.8;
				if (Math.hypot(this.pos.x - this.home.x, this.pos.z - this.home.z) > 80) this.set('home');
				if (this.cd < 0 && this.alt > 5.5) {
					this.windT = this.imp === 'occhio' ? 0.85 : 1.0;
					this.set('wind');
					SFX.cry();
				}
			} else if (this.st === 'wind') {
				this.yaw += clamp(angDiff(this.yaw, a), -6 * dt, 6 * dt);
				this.alt = damp(this.alt, 7.2, 3, dt);
				flap = 1.7;
				pitch = -0.45;
				speed = -0.8;
				if (this.t < this.windT * (this.imp === 'occhio' ? 0.92 : 0.72))
					this.mark = [hero.pos.x + hero.vel.x * 0.12, hero.pos.z + hero.vel.z * 0.12];
				if (this.t > this.windT) {
					this.set('strike');
					this.from = [this.pos.x, this.alt, this.pos.z];
					SFX.dive();
				}
			} else if (this.st === 'strike') {
				const T = 0.52,
					u = clamp(this.t / T, 0, 1),
					e = u * u;
				this.pos.x = lerp(this.from[0], this.mark[0], u);
				this.pos.z = lerp(this.from[2], this.mark[1], u);
				this.alt = lerp(this.from[1], 0.35, e);
				fold = 0.9 * (1 - sst(0.8, 1, u));
				flap = 0;
				pitch = 0.75 * (1 - sst(0.75, 1, u));
				if (!this.did && u > 0.85) {
					this.did = true;
					this.damageAt(this.mark[0], this.mark[1], 1.75 * this.s, 18, { heavy: true });
					burst(this.mark[0], groundAt(...this.mark) + 0.1, this.mark[1], 18, 5, 1.5, 1, 0);
					stamp(this.mark[0], this.mark[1], 1.1, 1.1, 0, 0.8, 0.6);
					game.shake(0.25);
					SFX.slam();
					if (this.imp === 'ali') game.wave(this.mark[0], this.mark[1], this, 5);
				}
				if (this.t > T) this.set('down');
			} else if (this.st === 'down') {
				this.alt = damp(this.alt, 0.0, 12, dt);
				flap = this.t > 1.5 ? 1 : 0.12;
				fold = this.t > 1.5 ? 0.2 : 0.95;
				this.yaw += clamp(angDiff(this.yaw, a), -2 * dt, 2 * dt);
				if (this.t > 1.9 && this.stun <= 0) {
					this.set('rise');
					SFX.wing();
					burst(this.pos.x, gy + 0.1, this.pos.z, 12, 4, 1.5, 0.8, 0);
				}
			} else if (this.st === 'rise') {
				this.alt = damp(this.alt, 8.5, 1.7, dt);
				flap = 2;
				pitch = -0.3;
				speed = 5;
				this.yaw += 0.8 * dt;
				if (this.alt > 7) {
					this.set('chase');
					this.cd = 1.2 + Math.random() * 1.5;
				}
			} else if (this.st === 'home') {
				this.turn(Math.atan2(this.home.x - this.pos.x, this.home.z - this.pos.z), 2, dt);
				speed = 9;
				if (Math.hypot(this.pos.x - this.home.x, this.pos.z - this.home.z) < 15) {
					this.set('idle');
					this.hp = this.max;
				}
			}
			this.high = this.alt > 2.6;
			if (speed) {
				this.pos.x += Math.sin(this.yaw) * speed * dt;
				this.pos.z += Math.cos(this.yaw) * speed * dt;
			}
		} else {
			this.alt = damp(this.alt, 0, 6, dt);
			flap = 0;
		}
		const D = this.dead ? sst(0, 0.6, this.dead) : 0,
			low = 1 - sst(0.2, 2.2, this.alt);
		this.gy = this.gy === undefined ? gy : damp(this.gy, gy, 6, dt);
		this.pos.y = lerp(this.gy, gy, low) + this.alt;
		this.obj.position.set(this.pos.x, this.pos.y + lerp(0.56, 0.22, D) * this.s * 1.2, this.pos.z);
		this.fl += dt * (5 + 6 * flap);
		const f = Math.sin(this.fl * 1.35) * 0.62 * flap,
			f2 = Math.sin(this.fl * 1.35 - 1.1) * 0.5 * flap;
		this.p0 = damp(this.p0 || 0, pitch, 8, dt);
		this.b0 = damp(this.b0 || 0, bank, 4, dt);
		this.k0 = damp(this.k0 || 0, fold, 10, dt);
		this.obj.rotation.set(this.p0 - 0.25 * low * (1 - D), this.yaw, this.b0 + D * 1.1, 'YXZ');
		this.neck.rotation.set(
			-this.p0 * 0.7 + 0.15 * low + D * 0.7,
			clamp(angDiff(this.yaw, a), -0.9, 0.9) * (this.st === 'idle' || this.dead ? 0 : 0.8),
			0
		);
		for (const { a: A, b: B, s } of this.w) {
			const k = this.dead ? 0.35 * D : this.k0;
			A.rotation.set(0, s * k * 1.22, s * (f * (1 - k * 0.8) + 0.12 - low * 0.08 - k * 0.28 - D * 0.25));
			A.scale.set(1 - 0.25 * k, 1, 1 - 0.52 * k);
			B.rotation.set(0, s * (k * 0.12 + 0.08), s * ((f2 - 0.1) * (1 - k) - D * 0.1));
			B.scale.set(1 - 0.45 * k, 1, 1 - 0.1 * k);
		}
		this.tailN.rotation.x = 0.1 * f - 0.1 + 0.25 * low;
		for (const l of this.legsN)
			l.rotation.x = lerp(1.3, 0, Math.max(low, this.st === 'strike' ? sst(0.6, 0.9, this.t / 0.52) : 0)) + D * 0.8;
		if (this.st === 'chase' && this.alt < 3 && flap > 0.5) puff(this.pos.x, gy + 0.1, this.pos.z, 0, 0.5, 0, 1.2, 0.7);
	}
	implantPos() {
		const n = this.imp === 'ali' ? this.w[1].b : this.imp === 'occhio' ? this.neck : this.body;
		n.getWorldPosition(_v);
		return [_v.x, _v.y, _v.z];
	}
}

function buildBeasts(done) {
	CHITIN ??= natMat({ bump: 95 });
	SNAKE ??= natMat({ kind: 1, bump: 30 });
	PLUME ??= natMat({ bump: 110 });
	CORAZZA ??= vivoMat();
	DENS.forEach((d, i) => {
		if (done.includes(d.imp)) return;
		beasts.push(new { scorpione: window.VECCHIO ? Scorpion : Scorpione, serpente: Snake, aquila: Eagle }[d.k](d, i));
	});
}
