'use strict';
// Come si muovono, sentono e attaccano i Ceduti.
// Non vedono e non parlano: sentono i passi. La molla sul braccio trema, la bocca della tromba si appoggia alla sabbia e ascolta.
// Chi sta fermo, per loro non c'e.

const _eu = new THREE.Euler(0, 0, 0, 'YXZ'),
	_qa = new THREE.Quaternion(),
	_qb = new THREE.Quaternion(),
	_va = new THREE.Vector3(),
	_vb = new THREE.Vector3(),
	_ma = new THREE.Matrix4();
const v3 = a => new THREE.Vector3(...a),
	eul = (q, x, y, z) => q.setFromEuler(_eu.set(x, y, z)),
	// rotazione che porta la coppia (direzione, fianco) di partenza su quella di arrivo
	terna = (d, p) => {
		const z = _va.copy(p).addScaledVector(d, -p.dot(d)).normalize(),
			x = _vb.crossVectors(d, z);
		return new THREE.Quaternion().setFromRotationMatrix(_ma.makeBasis(x, d, z));
	};
const OFF = {},
	TER = {};
{
	const via = (a, b) => (OFF[b] = v3(sub(PERNI[b], PERNI[a])));
	via('bacino', 'spina');
	via('spina', 'torace');
	via('torace', 'collo');
	via('collo', 'testa');
	via('torace', 'braccioD');
	via('braccioD', 'lama');
	via('torace', 'braccioS');
	via('braccioS', 'corno');
	for (const s of 'DS') {
		via('bacino', 'coscia' + s);
		via('coscia' + s, 'gamba' + s);
		via('gamba' + s, 'piede' + s);
		via('piede' + s, 'dita' + s);
		TER['coscia' + s] = terna(OFF['gamba' + s].clone().normalize(), v3([0, 0, 1])).invert();
		TER['gamba' + s] = terna(OFF['piede' + s].clone().normalize(), v3([0, 0, 1])).invert();
	}
	OFF.punta = v3(sub(PUNTA_L, PERNI.lama));
	OFF.bocca = v3(sub(BOCCA, PERNI.corno));
	OFF.mollaA = v3(sub(PERNI.molla, PERNI.braccioS));
	OFF.mollaB = v3(sub(MOLLA_B, PERNI.corno));
	TER.braccioD = terna(OFF.lama.clone().normalize(), v3([-1, 0, 0])).invert();
	TER.lama = terna(OFF.punta.clone().normalize(), v3([-1, 0, 0])).invert();
	SCHIENA.forEach((_, i) => {
		const a = i === 0 ? 'testa' : i < 2 ? 'collo' : 'torace';
		OFF['cresta' + i] = v3(sub(PERNI['cresta' + i], PERNI[a]));
		OFF['cresta' + i].su = a;
	});
}
const L_COSCIA = OFF.gambaD.length(),
	L_GAMBA = OFF.piedeD.length(),
	L_BRACCIO = OFF.lama.length(),
	L_LAMA = OFF.punta.length();

// le pose: numeri soltanto, si passa dall'una all'altra senza scatti
// y altezza del bacino, z avanti; b bacino, s schiena, n collo, t testa (inclina, gira, piega); k quanto la lama poggia a terra;
// a braccio della lama se non poggia (avanti, gira, apre), g gomito; h direzione della tromba; c cresta; f passo dei piedi (largo, avanti, sfalsati)
const PC = {
	disegno: { y: 0.9, z: 0, b: [0.05, 0.05, 0.03], s: [0.1, -0.06, -0.05], n: [0.16, 0.08, 0.04], t: [0.1, 0.1, -0.13], k: 0, a: [-0.06, 0.1, -0.08], g: [0, 0, 0], h: [0.42, -0.9, 0.16], c: 0.12, f: [0.155, 0.02, 0.1] },
	basso: { y: 0.6, z: -0.3, b: [0.98, 0.06, 0.04], s: [0.3, 0.1, 0.02], n: [-0.62, 0, 0], t: [-0.5, 0.08, 0.16], k: 1, a: [-1, 0, 0], g: [0, 0, 0], h: [0.62, -0.42, 0.66], c: 0.75, f: [0.2, -0.36, 0.13] },
	fiuta: { y: 0.68, z: -0.24, b: [0.8, 0.02, 0.03], s: [0.28, 0.06, 0], n: [-0.3, 0.12, 0], t: [-0.3, 0.1, 0.1], k: 1, a: [-1, 0, 0], g: [0, 0, 0], h: [0.3, -0.78, 0.5], c: 0.15, f: [0.17, -0.28, 0.1] },
	ascolta: { y: 0.44, z: -0.3, b: [0.72, 0.1, 0.05], s: [0.42, 0.12, 0.06], n: [0.12, 0.5, -0.1], t: [-0.1, 0.3, -0.5], k: 1, a: [-1, 0, 0], g: [0, 0, 0], h: [0.02, -1, 0.06], c: 0.05, f: [0.21, -0.22, 0.24] },
	corre: { y: 0.62, z: -0.3, b: [1.08, 0, 0], s: [0.24, 0, 0], n: [-0.62, 0, 0], t: [-0.6, 0, 0], k: 1, a: [-1, 0, 0], g: [0, 0, 0], h: [0.5, 0.18, -0.86], c: 1, f: [0.17, -0.32, 0] },
	ulula: { y: 0.94, z: 0.02, b: [-0.1, 0.08, 0], s: [-0.34, 0.1, 0], n: [-0.3, 0.1, 0], t: [-0.42, 0.1, 0.1], k: 0, a: [0.3, 0.2, -0.75], g: [0.1, 0, -0.1], h: [0.16, 1, 0.24], c: 1, f: [0.24, 0.04, 0.12] },
	falceSu: { y: 0.78, z: -0.1, b: [0.3, -0.35, 0], s: [0.05, -0.75, 0.1], n: [0, 0.6, 0], t: [-0.1, 0.4, -0.1], k: 0, a: [0.2, -0.45, -1.5], g: [-0.1, -0.2, -0.75], h: [0.75, -0.3, 0.45], c: 1, f: [0.26, 0, 0.3] },
	falceGiu: { y: 0.66, z: 0.14, b: [0.55, 0.4, 0], s: [0.3, 0.7, 0], n: [-0.3, -0.5, 0], t: [-0.25, -0.35, 0], k: 0, a: [-1.15, 0.55, -0.55], g: [-0.35, 0.1, 0.1], h: [0.7, 0.05, -0.75], c: 1, f: [0.3, 0, -0.34] },
	carica: { y: 0.4, z: -0.42, b: [1.02, 0, 0], s: [0.38, 0, 0], n: [-0.7, 0, 0], t: [-0.6, 0, 0], k: 1, a: [-1, 0, 0], g: [0, 0, 0], h: [0.45, 0.3, -0.85], c: 1, f: [0.22, -0.3, 0.05] },
	volo: { y: 0.9, z: 0, b: [0.35, 0, 0], s: [-0.4, 0, 0], n: [-0.1, 0, 0], t: [-0.2, 0, 0], k: 0, a: [-2.75, 0.1, -0.35], g: [-0.35, 0, 0], h: [0.55, 0.35, -0.75], c: 1, f: [0.2, -0.45, 0.1] },
	pianta: { y: 0.46, z: -0.12, b: [0.95, 0, 0], s: [0.42, 0.1, 0], n: [-0.4, 0, 0], t: [-0.3, 0, 0.2], k: 1, a: [-1.4, 0, 0], g: [-0.3, 0, 0], h: [0.75, -0.1, -0.5], c: 0.6, f: [0.26, -0.2, 0.2] },
	tromba: { y: 0.74, z: -0.06, b: [0.28, -0.3, 0], s: [0.1, -0.25, 0], n: [-0.1, 0.35, 0], t: [-0.15, 0.2, 0.3], k: 0.0, a: [0.45, 0, -0.55], g: [0.2, 0, -0.1], h: [0.06, 0.02, 1], c: 1, f: [0.24, -0.02, 0.3] },
	lutto: { y: 0.46, z: -0.2, b: [0.5, 0, 0], s: [0.55, 0, 0], n: [0.5, 0, 0.05], t: [0.4, 0, 0.1], k: 1, a: [-1, 0, 0], g: [0, 0, 0], h: [0.35, -0.95, 0.1], c: 0, f: [0.2, -0.2, 0.2] },
	ascolto: { y: 0.5, z: -0.22, b: [0.42, 0, 0], s: [0.4, -0.1, 0], n: [0.25, 0.1, 0.1], t: [0.2, 0.05, 0.28], k: 1, a: [-1, 0, 0], g: [0, 0, 0], h: [0.12, -0.42, 0.9], c: 0, f: [0.21, -0.2, 0.22] },
	libri: { y: 0.8, z: -0.04, b: [0.2, 0.1, 0], s: [0.22, 0.08, 0], n: [0.05, 0.35, 0.05], t: [0.05, 0.35, -0.42], k: 0, a: [0.1, 0.1, -0.2], g: [0.1, 0, 0], h: [-0.02, -0.05, 1], c: 0, f: [0.17, 0, 0.16] },
	morto: { y: 0.15, z: 0.1, b: [-1.44, 0.1, 0.16], s: [-0.1, 0.12, 0.08], n: [-0.12, 0.45, 0.1], t: [0.05, 0.5, 0.2], k: 0, a: [-0.15, 0, -1.15], g: [0.1, 0, 0.2], h: [0.94, 0.03, -0.34], c: 0, f: [0.22, 0.78, 0.14] }
};
const NUMERI = p => [p.y, p.z, ...p.b, ...p.s, ...p.n, ...p.t, p.k, ...p.a, ...p.g, ...p.h, p.c, ...p.f];
for (const k in PC) PC[k] = new Float32Array(NUMERI(PC[k]));

class Ceduto extends Beast {
	constructor(d, i) {
		super({ k: 'ceduto', imp: d.id, x: d.x, z: d.z, s: d.s || 1, hp: d.hp || 85 }, i);
		this.uomo = true;
		this.tech.dispose();
		this.gola = { value: 0 }; // quanto e aperta la bocca del cannone
		this.tech = ferroMat(this.gola);
		ceduti.carne ??= carneCeduti();
		ceduti.ferro ??= [0, 1, 2].map(macchinaCeduti);
		const o = this.obj;
		o.scale.setScalar(1);
		this.B = {};
		for (const n of OSSI) {
			const b = (this.B[n] = new THREE.Bone());
			b.position.set(...PERNI[n]);
			o.add(b);
		}
		const m = this.B.molla;
		m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v3(nrm(sub(PERNI.molla, MOLLA_B))));
		this.mollaL = len(sub(MOLLA_B, PERNI.molla));
		o.updateMatrixWorld(true);
		const sk = (this.sk = new THREE.Skeleton(OSSI.map(n => this.B[n])));
		this.pelle = pelleCed(d.tinta || [1, 1, 1], this.gola);
		this.carne = new THREE.SkinnedMesh(ceduti.carne[0], this.pelle);
		this.ferro = new THREE.SkinnedMesh(ceduti.ferro[0], this.tech);
		this.ombra = [ceduti.carne[1], ceduti.ferro[1]].map(g => new THREE.SkinnedMesh(g, depthSk));
		for (const q of [this.carne, this.ferro, ...this.ombra]) {
			q.frustumCulled = q === this.carne || q === this.ferro; // la sfera attorno al corpo sta nella forma: chi e fuori campo non si disegna
			q.bind(sk, new THREE.Matrix4());
		}
		o.add(this.carne, this.ferro);
		// l'ombra la disegna branco.js con le ossa: quella comune, senza ossa, lo farebbe stare sempre dritto
		Object.defineProperty(o.userData, 'cast', { get: () => false, set() {} });
		o.scale.setScalar(this.s);
		this.P = PC.disegno.slice();
		this.furia = this.sa = this.v = this.phi = this.alt = this.trema = 0;
		this.liv = 0;
		this.fa = 'sta';
		this.ft = Math.random() * 3;
		this.ultimo = [d.x, d.z];
		this.giro = Math.random() * TAU;
		this.piedi = { D: { p: new THREE.Vector3(), a: 0, y: 0 }, S: { p: new THREE.Vector3(), a: 0, y: 0 } };
		this.appoggio = new THREE.Vector3(-0.32, 0, 0.62);
		// arti: dove poggiano nel mondo, e il passo in corso
		this.arti = ['D', 'S', 'L'].map((n, j) => ({ n, w: [d.x, d.z], da: null, su: 0, u: 1, f: [0, 0.5, 0.27][j], g: [0, 0.14, 0.52][j] }));
	}
	// posa: dai numeri alle ossa. Tutto nello spazio del corpo (metri, avanti = z)
	ossa(dt, t) {
		const p = this.P,
			B = this.B,
			q0 = B.bacino.quaternion,
			met = (n, da) => B[n].position.copy(OFF[n]).applyQuaternion(B[da].quaternion).add(B[da].position);
		B.bacino.position.set(0, p[0], p[1]);
		eul(q0, p[2], p[3], p[4]);
		met('spina', 'bacino');
		B.spina.quaternion.copy(q0).multiply(eul(_qa, p[5] * 0.55, p[6] * 0.5, p[7] * 0.5));
		met('torace', 'spina');
		B.torace.quaternion.copy(B.spina.quaternion).multiply(eul(_qa, p[5] * 0.45, p[6] * 0.5, p[7] * 0.5));
		met('collo', 'torace');
		B.collo.quaternion.copy(B.torace.quaternion).multiply(eul(_qa, p[8], p[9], p[10]));
		met('testa', 'collo');
		B.testa.quaternion.copy(B.collo.quaternion).multiply(eul(_qa, p[11], p[12], p[13]));
		for (let i = 0; i < 5; i++) {
			const n = 'cresta' + i,
				a = OFF[n].su;
			B[n].position.copy(OFF[n]).applyQuaternion(B[a].quaternion).add(B[a].position);
			B[n].quaternion.copy(B[a].quaternion).multiply(eul(_qa, 0.12 + p[24] * (1.15 + 0.18 * Math.sin(t * 31 + i * 2) * this.furia), 0, 0.05 * Math.sin(t * 2.2 + i * 1.3)));
		}
		// ---- braccio della lama
		met('braccioD', 'torace');
		const S = B.braccioD.position;
		B.braccioD.quaternion.copy(B.torace.quaternion).multiply(eul(_qa, p[15], p[16], p[17]));
		B.lama.quaternion.copy(B.braccioD.quaternion).multiply(eul(_qa, p[18], p[19], p[20]));
		if (p[14] > 0.001 && this.appoggio) {
			const T = this.appoggio,
				[K, d1, d2] = this.piega(S, T, this.gomito || (this.gomito = v3([-0.75, 0.25, -0.6])), L_BRACCIO, L_LAMA),
				a = terna(d1, _g1.set(-0.9, 0, 0.45)).multiply(TER.braccioD),
				b = terna(d2, _g1.set(-0.55, 0, 0.85)).multiply(TER.lama);
			B.braccioD.quaternion.slerp(a, p[14]);
			B.lama.quaternion.slerp(b, p[14]);
		}
		met('lama', 'braccioD');
		// ---- tromba: si dice dove guarda la bocca, spalla e gomito si dividono la strada
		met('braccioS', 'torace');
		const h = _g1.set(p[21], p[22], p[23]).normalize(),
			g0 = _g2.copy(OFF.corno).normalize().applyQuaternion(B.torace.quaternion),
			g1 = _g3.copy(g0).lerp(h, 0.55).normalize();
		B.braccioS.quaternion.setFromUnitVectors(g0, g1).multiply(B.torace.quaternion);
		met('corno', 'braccioS');
		g0.copy(OFF.bocca).normalize().applyQuaternion(B.braccioS.quaternion);
		B.corno.quaternion.setFromUnitVectors(g0, h).multiply(B.braccioS.quaternion);
		// ---- molla: tesa tra spalla e tromba, trema quanto sente
		const A = B.molla.position.copy(OFF.mollaA).applyQuaternion(B.braccioS.quaternion).add(B.braccioS.position),
			F = _g2.copy(OFF.mollaB).applyQuaternion(B.corno.quaternion).add(B.corno.position),
			tr = this.trema || 0;
		F.x += Math.sin(t * 71) * 0.012 * tr;
		F.y += Math.sin(t * 89 + 1) * 0.016 * tr;
		const d = _g3.copy(A).sub(F),
			l = d.length();
		B.molla.quaternion.setFromUnitVectors(_g1.set(0, 1, 0), d.multiplyScalar(1 / l));
		B.molla.scale.set(1, clamp(l / this.mollaL, 0.35, 2.2), 1);
		// ---- gambe
		for (const s of 'DS') {
			met('coscia' + s, 'bacino');
			const H = B['coscia' + s].position,
				f = this.piedi[s],
				[K, d1, d2] = this.piega(H, f.p, _g4.set(s === 'D' ? -0.32 : 0.32, 0, 1).applyAxisAngle(ASSE_Y, p[3] * 0.5), L_COSCIA, L_GAMBA),
				po = _g5.copy(_g4);
			B['coscia' + s].quaternion.copy(terna(d1, po)).multiply(TER['coscia' + s]);
			B['gamba' + s].position.copy(K);
			B['gamba' + s].quaternion.copy(terna(d2, po)).multiply(TER['gamba' + s]);
			B['piede' + s].position.copy(K).addScaledVector(d2, L_GAMBA);
			eul(B['piede' + s].quaternion, f.a || 0, f.y || 0, 0);
			met('dita' + s, 'piede' + s);
			eul(B['dita' + s].quaternion, f.d || 0, f.y || 0, 0);
		}
	}
	piega(H, T, polo, a, b) {
		// due ossa tra H e T: dove va il ginocchio
		const d = new THREE.Vector3().copy(T).sub(H);
		let l = d.length();
		d.multiplyScalar(1 / (l || 1));
		l = clamp(l, Math.abs(a - b) + 0.02, (a + b) * 0.998);
		const x = (a * a - b * b + l * l) / (2 * l),
			y = Math.sqrt(Math.max(a * a - x * x, 0)),
			p = new THREE.Vector3().copy(polo).addScaledVector(d, -polo.dot(d)).normalize(),
			K = new THREE.Vector3().copy(H).addScaledVector(d, x).addScaledVector(p, y),
			E = new THREE.Vector3().copy(H).addScaledVector(d, l);
		return [K, K.clone().sub(H).normalize(), E.sub(K).normalize()];
	}
	fermo() {
		// piedi a terra sotto il corpo, per le pose da fermo
		const p = this.P;
		this.piedi = { D: { p: v3([-p[25], 0.125, p[26] - p[27]]), y: -0.28 }, S: { p: v3([p[25], 0.125, p[26] + p[27]]), y: 0.3 } };
	}
	implantPos() {
		const v = _v.copy(this.B.torace.position).applyMatrix4(this.obj.matrixWorld);
		return [v.x, v.y, v.z];
	}
	// ================================================================ passi
	// posto di riposo di ogni arto, nel corpo
	riposo(n) {
		const p = this.P;
		return n === 'L' ? [-0.3 - p[25] * 0.1, 0.6 + p[1] * 0.35 + 0.12] : n === 'D' ? [-p[25], p[26] - p[27]] : [p[25], p[26] + p[27]];
	}
	mondo(x, z) {
		const c = Math.cos(this.yaw),
			s = Math.sin(this.yaw),
			k = this.s;
		return [this.pos.x + (x * c + z * s) * k, this.pos.z + (z * c - x * s) * k];
	}
	cammino(dt) {
		const S = this.s,
			v = Math.abs(this.v),
			run = sst(3.2, 6.5, v),
			L = lerp(1.05, 3.5, run) * S * lerp(0.55, 1, clamp(v / 2, 0, 1)),
			duty = lerp(0.64, 0.36, run);
		this.run = run;
		this.phi = (this.phi + (this.v / L) * dt + 1) % 1;
		const inAria = this.alt > 0.05 || this.dead;
		for (const q of this.arti) {
			const [hx, hz] = this.riposo(q.n);
			let lift = 0;
			if (inAria) {
				q.w = this.mondo(hx, hz);
				q.u = 1;
				q.su = 0;
			} else if (v > 0.35) {
				// passo legato alla strada fatta: chi poggia resta fermo sulla sabbia
				const ph = (this.phi + lerp(q.f, q.g, run)) % 1,
					a = (L / S) * duty;
				let z;
				if (ph < duty) z = a / 2 - (ph / duty) * a;
				else {
					const u = (ph - duty) / (1 - duty);
					z = lerp(-a / 2, a / 2, sst(0, 1, u));
					lift = Math.sin(Math.PI * u) * lerp(0.13, 0.36, run) * (q.n === 'L' ? 0.8 : 1);
				}
				const t = this.mondo(hx, hz + z * (this.v < 0 ? -1 : 1)),
					k = 1 - Math.exp(-lerp(16, 60, clamp((this.mossa || 0) * 3, 0, 1)) * dt);
				q.w = [lerp(q.w[0], t[0], k), lerp(q.w[1], t[1], k)];
				if (q.su > 0.05 && lift < 0.02 && !q.giu) {
					q.giu = true;
					this.pesta(q, run);
				} else if (lift > 0.05) q.giu = false;
				q.u = 1;
			} else {
				// da fermo: un arto alla volta torna al suo posto
				const t = this.mondo(hx, hz),
					e = Math.hypot(t[0] - q.w[0], t[1] - q.w[1]);
				if (q.u >= 1 && e > 0.24 * S && !this.arti.some(o => o !== q && o.u < 1)) {
					q.u = 0;
					q.da = q.w;
				}
				if (q.u < 1) {
					q.u = Math.min(1, q.u + dt / 0.24);
					const k = sst(0, 1, q.u);
					q.w = [lerp(q.da[0], t[0], k), lerp(q.da[1], t[1], k)];
					lift = Math.sin(Math.PI * q.u) * 0.13;
					if (q.u >= 1) this.pesta(q, 0);
				}
			}
			q.su = lift;
			// dal mondo al corpo
			const dx = (q.w[0] - this.pos.x) / S,
				dz = (q.w[1] - this.pos.z) / S,
				c = Math.cos(this.yaw),
				s = Math.sin(this.yaw),
				y = (inAria ? 0 : groundAt(q.w[0], q.w[1]) - this.pos.y) / S + lift;
			if (q.n === 'L') this.appoggio.set(dx * c - dz * s, y - 0.03, dx * s + dz * c);
			else {
				const f = this.piedi[q.n];
				f.p.set(dx * c - dz * s, clamp(y, -0.5, 0.9) + 0.125 + (inAria ? this.gambe || 0 : 0), dx * s + dz * c);
				f.y = q.n === 'D' ? -0.28 : 0.3;
				f.a = damp(f.a, lift > 0.04 ? 0.7 : 0, 18, dt);
				f.d = f.a * -0.4;
			}
		}
		this.mossa = v > 0.35 ? (this.mossa || 0) + dt : 0;
	}
	pesta(q, run) {
		if (this.dist() > 40) return;
		const g = groundAt(...q.w);
		if (g < -90) return;
		stamp(q.w[0], q.w[1], q.n === 'L' ? 0.1 : 0.2, q.n === 'L' ? 0.22 : 0.26, this.yaw, 0.5, 0.35);
		if (run > 0.4) burst(q.w[0], g + 0.05, q.w[1], 3, 1.6, 0.7, 0.5, 0);
	}
	posa(P, k, dt) {
		const a = 1 - Math.exp(-k * dt);
		for (let i = 0; i < P.length; i++) this.P[i] += (P[i] - this.P[i]) * a;
	}
	// ================================================================ orecchio
	senti(dt) {
		const d = this.dist(),
			R = rumore(),
			k = this.st === 'idle' ? (this.fa === 'ascolta' ? 1.45 : this.fa === 'libri' ? 0.6 : this.fa === 'va' ? 0.8 : 1) : 1.6;
		this.odo = d < R * k || d < 1.5;
		if (this.odo) this.sa = Math.min(1.2, this.sa + dt * (0.45 + 2.4 * clamp(1 - d / (R * k), 0, 1)));
		else this.sa = Math.max(0, this.sa - dt * 0.4);
		const tr = game.calm || this.branco?.pace ? 0 : clamp((1 - d / (R * 1.9 + 3)) * 1.6, 0, 1) * clamp(R / 9, 0.05, 1);
		this.trema = damp(this.trema, this.dead ? 0 : Math.max(tr, this.furia * 0.35), 7, dt);
		if (this.odo) {
			const e = this.st === 'idle' ? 1.5 : 0;
			this.ultimo = [hero.pos.x + (Math.random() - 0.5) * e, hero.pos.z + (Math.random() - 0.5) * e];
			this.perso = 0;
		} else this.perso = (this.perso || 0) + dt;
		return d;
	}
	muovi(x, z, sp, dt, giro = 4.5) {
		const a = Math.atan2(x - this.pos.x, z - this.pos.z),
			d = Math.hypot(x - this.pos.x, z - this.pos.z);
		this.turn(a, giro, dt);
		const k = clamp(1.35 - Math.abs(angDiff(this.yaw, a)) * 0.9, 0.12, 1);
		this.v = damp(this.v, sp * k * clamp(d / 1.2, 0.2, 1), 4.5, dt);
		return d;
	}
	// ================================================================ vita
	update(dt, t) {
		this.common(dt);
		const S = this.s,
			d = this.senti(dt),
			a = this.toHero(),
			br = this.branco,
			vivo = !this.dead && this.stun <= 0,
			f = [Math.sin(this.yaw), Math.cos(this.yaw)];
		let posa = PC.basso,
			rapido = 6,
			fur = 0,
			vMax = null;
		if (vivo) {
			switch (this.st) {
				case 'idle':
					posa = this.calmo(dt, d);
					rapido = 3.2;
					break;
				case 'home': {
					posa = PC.fiuta;
					const q = this.muovi(this.home.x, this.home.z, 3.2, dt);
					this.hp = Math.min(this.max, this.hp + 10 * dt);
					if (q < 3) this.set('idle');
					if (this.sa >= 1 && !game.calm) this.allarme();
					break;
				}
				case 'ulula':
					posa = PC.ulula;
					rapido = 7;
					fur = 1;
					this.v = damp(this.v, 0, 8, dt);
					if (!this.did && this.t > 0.42) {
						this.did = true;
						this.ulula();
					}
					if (this.t > 1.75) this.set('chase');
					break;
				case 'chase':
					fur = 1;
					posa = this.caccia(dt, t, d);
					rapido = 8;
					break;
				case 'wind': {
					fur = 1;
					const k = this.t / this.windT;
					this.v = damp(this.v, 0, 10, dt);
					this.turn(a, this.odo ? (k < 0.75 ? 4.5 : 0.7) : 0.6, dt);
					posa = this.mode === 'falce' ? PC.falceSu : this.mode === 'balzo' ? PC.carica : PC.tromba;
					rapido = 11;
					if (k >= 1) {
						this.set('strike');
						this.parte();
					}
					break;
				}
				case 'scarto': {
					// salta indietro come un gatto, poi torna
					fur = 1;
					const u = clamp(this.t / 0.34, 0, 1);
					posa = PC.carica;
					rapido = 14;
					this.v = -10 * (1 - u * 0.6);
					this.alt = 0.42 * 4 * u * (1 - u);
					if (u >= 1) {
						this.alt = 0;
						this.v = 0;
						this.cd = 0;
						if (this.odo && d > 3.6 && d < 10) {
							this.mode = 'balzo';
							this.windT = 0.5;
							this.set('wind');
							voce.ringhio?.(d, 'balzo');
						} else this.set('chase');
					}
					break;
				}
				case 'strike':
					fur = 1;
					posa = this.colpo(dt, f);
					rapido = this.mode === 'tromba' ? 9 : 26;
					vMax = 0;
					break;
				case 'cerca': {
					// ti ha perso: va dove ti ha sentito l'ultima volta e appoggia la tromba
					fur = 0.3;
					const [x, z] = this.meta || this.ultimo;
					if (!this.did) {
						posa = PC.fiuta;
						if (this.muovi(x, z, 3.4, dt) < 1.1 || this.t > 6) {
							this.did = true;
							this.t = 0;
						}
					} else {
						posa = PC.ascolta;
						rapido = 4.5;
						this.v = damp(this.v, 0, 7, dt);
						if (this.t > 3.6) {
							this.giri = (this.giri || 0) + 1;
							const q = Math.random() * TAU,
								r = 3 + Math.random() * 5;
							this.meta = [this.ultimo[0] + Math.sin(q) * r, this.ultimo[1] + Math.cos(q) * r];
							if (this.giri > 3) this.set('home');
							else this.set('cerca');
						}
					}
					if (this.odo && this.sa > 0.55 && !game.calm) {
						this.meta = null;
						this.giri = 0;
						d > 6 && Math.random() < 0.4 ? this.set('ulula') : this.set('chase');
					}
				}
			}
		} else if (this.dead) {
			posa = PC.morto;
			rapido = 5.5;
			this.v = 0;
		} else {
			// stordito: barcolla
			fur = 0.6;
			posa = PC.carica;
			this.v = 0;
		}
		if (vMax === 0) this.v = 0;
		if (vivo && this.st !== 'strike') this.go(this.v, dt);
		else if (this.dead) this.alt = Math.max(0, this.alt - dt * 6);
		this.separa(dt);
		this.furia = clamp(this.furia + clamp(fur - this.furia, -dt / 1.2, dt / 0.45), 0, 1);
		this.pos.y = groundAt(this.pos.x, this.pos.z);
		const vicinoCam = Math.hypot(cam.position.x - this.pos.x, cam.position.z - this.pos.z);
		this.posa(posa, rapido, dt);
		this.ago = (this.ago || 0) + dt;
		if (vicinoCam < 70 || ((this.quadro = (this.quadro || 0) + 1) + this.i) % 3 === 0) {
			this.anima(this.ago, t);
			this.ago = 0;
		}
		const liv = vicinoCam < 13 ? 0 : vicinoCam < 34 ? 1 : 2;
		if (liv !== this.liv) {
			this.liv = liv;
			this.carne.geometry = ceduti.carne[liv];
			this.ferro.geometry = ceduti.ferro[liv];
		}
		// la gola: lancia quando corre, bocca quando ascolta e quando urla, narice quando fiuta
		const vive = !this.dead,
			gt = this.dead ? -0.3 : posa === PC.ascolta || posa === PC.libri ? 0.3 + 0.05 * Math.sin(t * 2.1) : posa === PC.fiuta ? -0.42 + 0.3 * Math.sin(t * 5.2 + this.i) * (0.5 + 0.5 * Math.sin(t * 0.9)) : posa === PC.ulula ? 0.42 + 0.07 * Math.sin(t * 49) : posa === PC.tromba ? (this.st === 'wind' ? lerp(-0.7, 0.1, sst(0.3, 1, this.t / this.windT)) : 0.62 * Math.exp(-this.t * 1.6)) : posa === PC.disegno || posa === PC.lutto || posa === PC.ascolto ? -0.06 + 0.05 * Math.sin(t * 1.3 + this.i) : posa === PC.basso ? -0.55 : -0.86;
		this.gola.value = damp(this.gola.value, vive && this.trema > 0.4 && this.st === 'idle' ? Math.max(gt, 0.1) : gt, this.mode === 'tromba' && this.st === 'strike' ? 30 : 9, dt);
		// colori: spenti finche non sentono, poi salgono
		const u = this.tech.uniforms;
		u.uPow.value = this.furia;
		if (this.dead) u.uCol.value = this.furia;
		u.uGlow.value = this.st === 'wind' && this.t > this.windT * 0.55 ? 0.35 * (0.5 + 0.5 * Math.sin(this.t * 46)) : 0;
		u.uBase.value = this.pos.y - 0.3;
		u.uTop.value = this.pos.y + 2.4 * S;
		const k = this.pelle.uniforms;
		k.uAcc.value = this.furia;
		k.uHit.value = this.hit;
	}
	// quando e tranquillo: sta, fiuta, ascolta. In lutto o in pace non attacca
	calmo(dt, d) {
		const br = this.branco;
		this.ft -= dt;
		const m = br && (br.lutto > 0 || br.pace) && br.morto && !br.morto.gone ? br.morto : null;
		if (m) {
			// in cerchio attorno a chi e caduto
			const L = br.l.filter(b => !b.dead),
				q = (L.indexOf(this) / Math.max(1, L.length)) * TAU + 0.9,
				x = m.pos.x + Math.sin(q) * 2.3,
				z = m.pos.z + Math.cos(q) * 2.3;
			if (Math.hypot(x - this.pos.x, z - this.pos.z) > 0.7) {
				this.muovi(x, z, 3.4, dt);
				return PC.fiuta;
			}
			this.v = damp(this.v, 0, 8, dt);
			const w = br.pace && hero.pos.distanceTo(m.pos) < 9 ? hero.pos : m.pos;
			this.turn(Math.atan2(w.x - this.pos.x, w.z - this.pos.z), 2.4, dt);
			return br.pace ? PC.ascolto : PC.lutto;
		}
		if (br?.pace && d < 6) {
			// ti riconosce: se ti avvicini si ferma, abbassa la tromba e piega la testa verso di te
			this.v = damp(this.v, 0, 6, dt);
			this.turn(this.toHero(), 1.6, dt);
			return PC.ascolto;
		}
		if (this.fa === 'va') {
			const q = this.muovi(this.goal[0], this.goal[1], 1.5, dt, 1.8);
			if (q < (this.scaf ? 0.45 : 1) || this.ft < 0) {
				this.fa = this.scaf && q < 0.6 ? 'libri' : Math.random() < 0.62 ? 'ascolta' : 'sta';
				this.ft = this.fa === 'libri' ? 11 + Math.random() * 9 : 4 + Math.random() * 5;
			}
			if (!br?.pace && this.sa >= 1 && !game.calm) this.allarme();
			return PC.fiuta;
		}
		this.v = damp(this.v, 0, 6, dt);
		if (this.ft < 0) {
			const q = Math.random() * TAU,
				r = 4 + Math.random() * 8;
			this.fa = 'va';
			this.ft = 9;
			this.scaf = null;
			this.goal = [this.home.x + Math.sin(q) * r, this.home.z + Math.cos(q) * r];
			if (br?.id === 'b1' && rovine.scaffali.length && Math.random() < 0.85) {
				// quelli della biblioteca vanno ad ascoltare i libri, uno scaffale dopo l'altro
				this.scaf = rovine.scaffali[(Math.random() * rovine.scaffali.length) | 0];
				this.goal = this.scaf;
				this.ft = 22;
			}
		}
		if (!br?.pace && this.sa > 0.35 && !game.calm) {
			// ha sentito qualcosa: si gira piano da quella parte
			this.turn(Math.atan2(this.ultimo[0] - this.pos.x, this.ultimo[1] - this.pos.z), 1.4, dt);
			this.ft = Math.max(this.ft, 1.5);
			if (this.sa >= 1) this.allarme();
		}
		if (this.fa === 'libri' && this.scaf) {
			this.turn(this.scaf[2], 2.2, dt);
			return PC.libri;
		}
		return this.fa === 'ascolta' ? PC.ascolta : PC.disegno;
	}
	allarme() {
		// il primo che sente chiama gli altri
		const br = this.branco;
		this.seen = true;
		this.cd = 1.2 + Math.random();
		if (this.dist() < 4.5) this.set('chase');
		else this.set('ulula');
		if (br && !(br.sveglia > game.t)) {
			br.sveglia = game.t + 6;
			for (const b of br.l)
				if (b !== this && !b.dead && b.st === 'idle' && Math.hypot(b.pos.x - this.pos.x, b.pos.z - this.pos.z) < 40) {
					b.ultimo = [...this.ultimo];
					b.cd = 1.6 + Math.random() * 1.4;
					b.sa = 1;
					b.set('chase');
				}
		}
		hintOnce('ced', 'I Ceduti non vedono: sentono i passi. Cammina piano, o fermati.', 'I Ceduti non vedono: sentono i passi. Vai piano, o fermati.', 6);
	}
	ulula() {
		const p = this.bocca(),
			su = [0, 1, 0.25];
		for (let i = 0; i < 3; i++) lampo('giro', mad(p, su, 0.35 + i * 0.7), su, (0.9 + i * 0.55) * this.s, 0.8, ROSSO_C, VERM, 0.12 * i);
		voce.ululo?.(this.dist(), this.i);
		for (const b of ceduti.l) if (b !== this && Math.hypot(b.pos.x - this.pos.x, b.pos.z - this.pos.z) < 60) b.trema = 1;
	}
	bocca() {
		const v = _v.copy(OFF.bocca).applyQuaternion(this.B.corno.quaternion).add(this.B.corno.position).applyMatrix4(this.obj.matrixWorld);
		return [v.x, v.y, v.z];
	}
	caccia(dt, t, d) {
		const br = this.branco,
			[x, z] = this.ultimo,
			q = Math.hypot(x - this.pos.x, z - this.pos.z),
			a = Math.atan2(x - this.pos.x, z - this.pos.z),
			att = br ? br.l.filter(b => b !== this && !b.dead && (b.st === 'wind' || b.st === 'strike')).length : 0;
		if (game.calm || hero.dead) {
			this.set('home');
			return PC.fiuta;
		}
		if (this.perso > 0.9 && (q < 2.2 || this.perso > 5)) {
			// silenzio: l'ha perso
			this.meta = null;
			this.giri = 0;
			this.set('cerca');
			return PC.fiuta;
		}
		if (Math.hypot(this.pos.x - this.home.x, this.pos.z - this.home.z) > 85 && d > 14) this.set('home');
		const max = br && br.l.filter(b => !b.dead).length > 2 ? 2 : 1;
		if (this.cd < 0 && att < max && Math.abs(angDiff(this.yaw, a)) < 0.7 && this.perso < 0.5) {
			const m = q < 2.9 * this.s ? 'falce' : q > 4.4 && q < 9.8 && Math.random() < 0.75 ? 'balzo' : q > 6 && q < 17 && Math.random() < 0.5 ? 'tromba' : null;
			if (m) {
				this.mode = m;
				this.windT = { falce: 0.55, balzo: 0.7, tromba: 0.95 }[m];
				this.set('wind');
				voce.ringhio?.(d, m);
				return PC.basso;
			}
			this.cd = 0.25;
		}
		// gira attorno finche non tocca a lui
		const n = br ? br.l.indexOf(this) : 0,
			N = br ? br.l.length : 1,
			att1 = this.cd < 0.6 && att < max;
		this.giro += dt * (n % 2 ? 0.5 : -0.5);
		const R = att1 ? 2 : 6.4 + 1.2 * Math.sin(t * 0.7 + n * 2),
			w = this.giro + (n / N) * TAU,
			gx = x + Math.sin(w) * R,
			gz = z + Math.cos(w) * R;
		if (q > 13 || att1) {
			this.muovi(x, z, att1 && q < 4 ? 3.4 : 8.6, dt, 5);
			return this.v > 3.4 ? PC.corre : PC.basso;
		}
		this.muovi(gx, gz, 4.2, dt, 4.5);
		if (this.v < 2) this.turn(a, 3, dt);
		return this.v > 4 ? PC.corre : PC.basso;
	}
	parte() {
		// il colpo comincia
		if (this.mode === 'balzo') {
			const p = this.perso < 0.4 ? [hero.pos.x + hero.vel.x * 0.32, hero.pos.z + hero.vel.z * 0.32] : this.ultimo,
				dx = p[0] - this.pos.x,
				dz = p[1] - this.pos.z,
				l = Math.hypot(dx, dz) || 1,
				k = clamp(l - 0.95 * this.s, 1.5, 9) / l;
			this.salto = { a: [this.pos.x, this.pos.z], b: [this.pos.x + dx * k, this.pos.z + dz * k], T: 0.42 + 0.02 * l * k };
			this.yaw = Math.atan2(dx, dz);
			burst(this.pos.x, this.pos.y + 0.1, this.pos.z, 14, 3.5, 1.3, 0.8, 0);
			SFX.swing(true);
		} else if (this.mode === 'tromba') {
			const p = this.bocca(),
				d = nrm([hero.pos.x - p[0], hero.pos.y + 0.9 - p[1], hero.pos.z - p[2]]),
				v = this.odo ? d : [Math.sin(this.yaw), 0, Math.cos(this.yaw)];
			soffi.push({ p, d: v, r: 0.5, own: this, hit: false });
			for (let i = 0; i < 4; i++) lampo('giro', mad(p, v, 0.3 + i * 1.5), v, (0.7 + i * 0.75) * this.s, 0.5, ROSSO_C, VERM, 0.045 * i);
			lampo('stella', p, null, 1.1, 0.18, ROSSO_C, VERM);
			game.shake(0.2);
			voce.grido?.(this.dist());
		} else SFX.swing(true);
	}
	colpo(dt, f) {
		const S = this.s,
			t = this.t;
		if (this.mode === 'balzo') {
			const j = this.salto,
				u = clamp(t / j.T, 0, 1);
			if (!this.did) {
				this.pos.x = lerp(j.a[0], j.b[0], u);
				this.pos.z = lerp(j.a[1], j.b[1], u);
				this.alt = 1.75 * 4 * u * (1 - u);
				this.gambe = 0.28 * Math.sin(Math.PI * u);
				if (u >= 1) {
					this.did = true;
					this.t = 0;
					this.alt = 0;
					const x = this.pos.x + f[0] * 0.95 * S,
						z = this.pos.z + f[1] * 0.95 * S,
						g = groundAt(x, z);
					this.piantata = this.mondo(-0.12, 1.02);
					this.arti[2].w = [...this.piantata];
					this.damageAt(x, z, 1.35 * S, 19, { heavy: true });
					burst(x, g + 0.1, z, 20, 4.6, 1.5, 0.9, 0);
					schizzo(x, z, 14);
					lampo('stella', [x, g + 0.5, z], null, 1.5 * S, 0.2, ROSSO_C, VERM);
					stamp(x, z, 0.9, 0.9, 0, 0.8, 0.7);
					game.shake(0.3);
					SFX.slam();
				}
				return u < 0.72 ? PC.volo : PC.pianta;
			}
			// la lama e rimasta nella sabbia: tira per liberarla, e il momento di colpirlo
			this.arti[2].w = [...this.piantata];
			this.scossa = Math.sin(t * 23) * 0.5 + 0.5;
			if (t > 1.25) this.fine(0.5);
			return PC.pianta;
		}
		if (this.mode === 'falce') {
			if (t < 0.17) this.go(6.2 * S, dt);
			if (!this.did && t > 0.1) {
				this.did = true;
				const x = this.pos.x + f[0] * 1.15 * S,
					z = this.pos.z + f[1] * 1.15 * S;
				this.damageAt(x, z, 1.35 * S, 14);
				lampo('stella', [x, this.pos.y + 0.95 * S, z], null, 1.1 * S, 0.16, ROSSO_C, VERM);
				burst(x, this.pos.y + 0.2, z, 8, 3, 0.9, 0.6, 0);
			}
			if (t > 0.6) this.fine(0.45);
			return PC.falceGiu;
		}
		if (t > 0.7) this.fine(0.8);
		return PC.tromba;
	}
	fine(cd) {
		this.set('chase');
		this.cd = cd + Math.random() * 0.8;
		this.gambe = 0;
	}
	separa(dt) {
		// non si salgono addosso
		if (this.dead) return;
		for (const b of ceduti.l) {
			if (b === this || b.dead || b.gone) continue;
			const dx = this.pos.x - b.pos.x,
				dz = this.pos.z - b.pos.z,
				d = Math.hypot(dx, dz);
			if (d > 1.7 || d < 1e-3) continue;
			this.pos.x += (dx / d) * (1.7 - d) * 3 * dt;
			this.pos.z += (dz / d) * (1.7 - d) * 3 * dt;
		}
	}
	anima(dt, t) {
		const p = this.P,
			sv = {},
			agg = (i, x) => {
				sv[i] ??= p[i];
				p[i] += x;
			};
		this.cammino(dt);
		const v = Math.abs(this.v),
			w = clamp(v / 1.2, 0, 1),
			run = this.run,
			q = this.phi * TAU;
		if (!this.dead) {
			// respiro: si gonfia il torace, la vita no
			agg(5, 0.02 * Math.sin(t * lerp(1.7, 5, this.furia) + this.i));
			// passo e galoppo: la schiena si piega dove non c'e piu niente
			agg(0, w * (0.02 * Math.sin(q * 2) * (1 - run) + 0.11 * Math.sin(q + 0.6) * run));
			agg(2, run * 0.24 * Math.sin(q - 0.6));
			agg(5, run * -0.42 * Math.sin(q - 0.9));
			agg(8, run * 0.18 * Math.sin(q - 0.9));
			agg(4, w * (1 - run) * 0.07 * Math.sin(q));
			agg(3, w * (1 - run) * 0.1 * Math.cos(q));
			agg(6, w * (1 - run) * -0.14 * Math.cos(q));
			const calmoOra = this.st === 'idle' || this.st === 'cerca' || this.st === 'home';
			if (calmoOra && this.fa === 'va') agg(21, 0.5 * Math.sin(t * 1.9 + this.i)); // la tromba spazza la sabbia come un naso
			// la testa scatta a piccoli colpi, come un uccello
			const h = Math.floor(t * 1.3 + this.i * 0.37),
				r = k => Math.sin(h * 12.9898 + k * 78.2 + this.i) * 0.5;
			this.tz ??= [0, 0, 0];
			for (let k = 0; k < 3; k++) this.tz[k] = damp(this.tz[k], r(k) * lerp(0.42, 0.6, this.furia), 16, dt);
			agg(11, this.tz[0] * 0.5);
			agg(12, this.tz[1]);
			agg(13, this.tz[2]);
			if (this.st === 'ulula') {
				// l'ululato lo scuote tutto: la tromba disegna un arco nel cielo
				const u = clamp((this.t - 0.35) / 1.3, 0, 1),
					k = Math.sin(Math.PI * u);
				agg(21, 0.55 * Math.sin(u * 5 - 1.2) * k + 0.03 * Math.sin(t * 57) * k);
				agg(23, 0.2 * Math.cos(u * 5) * k);
				agg(5, -0.16 * k + 0.02 * Math.sin(t * 61) * k);
				agg(0, 0.05 * k);
				agg(17, -0.35 * k);
				agg(13, 0.05 * Math.sin(t * 53) * k);
			}
			if (this.stun > 0) {
				agg(4, 0.12 * Math.sin(t * 31));
				agg(7, 0.12 * Math.sin(t * 27));
			}
			if (this.scossa && this.st === 'strike') {
				agg(0, 0.05 * this.scossa);
				agg(2, -0.12 * this.scossa);
			}
			if (this.hit > 0) agg(5, -0.25 * this.hit);
		}
		this.obj.position.set(this.pos.x, this.pos.y + this.alt, this.pos.z);
		this.obj.rotation.set(0, this.yaw, 0);
		if (this.sotto) this.obj.position.y -= this.sotto;
		this.ossa(dt, t);
		if (this.resa) {
			const L = this.B.lama;
			L.position.lerp(_g1.set(LAPIDE.p[0], LAPIDE.p[1] + groundAt(...this.mondo(LAPIDE.p[0], LAPIDE.p[2])) - this.pos.y + this.sotto, LAPIDE.p[2]), this.resa);
			L.quaternion.slerp(eul(_qa, ...LAPIDE.r), this.resa);
		}
		for (const i in sv) p[i] = sv[i];
	}
	core() {
		const v = this.B.torace.position,
			c = Math.cos(this.yaw),
			s = Math.sin(this.yaw);
		return [this.pos.x + (v.x * c + v.z * s) * this.s, this.pos.y + this.alt + (v.y + 0.15) * this.s, this.pos.z + (v.z * c - v.x * s) * this.s];
	}
	hurt(n, dir, o = {}) {
		if (this.dead) return false;
		const br = this.branco,
			ignaro = (this.st === 'idle' || this.st === 'cerca' || this.st === 'home') && this.sa < 0.95,
			piantato = this.st === 'strike' && this.mode === 'balzo' && this.did;
		if (br) {
			br.lutto = 0;
			br.pace = false;
		}
		if (ignaro) {
			n *= 2.2;
			o = { ...o, big: true, stun: Math.max(o.stun || 0, 0.9) };
			lampo('stella', this.core(), null, 1.5, 0.22, [1, 0.95, 0.8], ROSSO_C);
			hintOnce('ceds', 'Non ti aveva sentito: il colpo vale il doppio.', '', 4);
		} else if (piantato) n *= 1.5;
		this.sa = 1.2;
		this.ultimo = [hero.pos.x, hero.pos.z];
		this.perso = 0;
		const r = super.hurt(n, dir, o);
		if (this.dead) {
			this.gambe = 0;
			if (br) {
				br.lutto = 9;
				br.morto = this;
				for (const b of br.l)
					if (!b.dead) {
						b.set('idle');
						b.fa = 'sta';
						b.sa = 0;
					}
			}
			voce.lamento?.(this.dist());
		} else if (this.st !== 'strike' && this.st !== 'wind') {
			this.colpiti = (this.colpiti || 0) + 1;
			if (this.colpiti > 1 && !o.stun && Math.random() < 0.6) {
				this.colpiti = 0;
				this.set('scarto');
				SFX.swing(false);
			} else this.set('chase');
			this.cd = Math.min(this.cd, 0.5);
			if (br)
				for (const b of br.l)
					if (b !== this && !b.dead && b.st === 'idle' && Math.hypot(b.pos.x - this.pos.x, b.pos.z - this.pos.z) < 30) {
						b.sa = 1;
						b.ultimo = [...this.ultimo];
						b.cd = 1 + Math.random();
						b.set('chase');
					}
		} else if (o.stun) this.set('chase');
		return r;
	}
}
const _g1 = new THREE.Vector3(),
	_g2 = new THREE.Vector3(),
	_g3 = new THREE.Vector3(),
	_g4 = new THREE.Vector3(),
	_g5 = new THREE.Vector3(),
	ASSE_Y = new THREE.Vector3(0, 1, 0);

// per guardarne uno da fermo
function provaCeduto(x, z, yaw, col = 1, posa = 'disegno', extra) {
	if (!(extra && extra.insieme))
		for (const q of ceduti.l.splice(0)) {
			lasciaOssa(q.sk);
			world.scene.remove(q.obj);
			ombreCeduti.remove(...q.ombra);
		}
	const c = new Ceduto({ id: 'prova', x, z, ...(extra || {}) }, 99);
	c.yaw = yaw;
	c.obj.position.set(x, groundAt(x, z), z);
	c.obj.rotation.y = yaw;
	c.P = PC[posa].slice();
	c.fermo();
	c.appoggio = v3([-0.32, 0, 0.62]);
	c.ossa(0, 1);
	const u = c.tech.uniforms;
	u.uCol.value = u.uPow.value = col;
	c.furia = col;
	c.pelle.uniforms.uAcc.value = col > 0.99 ? 1 : 0;
	c.obj.updateMatrixWorld(true);
	ombreCeduti.add(...c.ombra);
	ceduti.l.push(c);
	return c;
}
ossa.chi.push(() => ceduti.l.filter(b => b.obj.visible).map(b => b.sk));
const ombreCeduti = new THREE.Scene();
ombreCeduti.autoUpdate = false;
function ombraCeduti(R, c, rt) {
	// corpi con le ossa nella carta delle ombre vicine
	let k = 0;
	for (const b of ceduti.l) {
		const v = b.obj.visible && !b.gone && Math.hypot(b.pos.x - cam.position.x, b.pos.z - cam.position.z) < 40;
		for (const m of b.ombra) {
			m.visible = v;
			if (v) k++;
		}
	}
	if (!k) return;
	R.autoClear = false;
	R.setRenderTarget(rt);
	R.render(ombreCeduti, c.cam);
	R.setRenderTarget(null);
	R.autoClear = true;
}

// ---------------------------------------------------------------- quanto rumore fa il ragazzo: in metri, da quanto lontano lo sentono
function rumore() {
	const h = hero;
	if (!game.on || game.cine || h.dead || h.indoor || h.pos.y > groundAt(h.pos.x, h.pos.z) + 6) return 0;
	const v = Math.hypot(h.vel.x, h.vel.z);
	let r = h.board ? 15 + v * 1.15 : v < 0.5 ? 1.7 : 1.7 + 0.62 * Math.pow(v, 1.92);
	if (h.atk) r = Math.max(r, 13);
	if (h.dodge > 0) r = Math.max(r, 15);
	if (h.study > 0) r = Math.max(r, 3);
	return Math.min(r, 48);
}
// ---------------------------------------------------------------- l'urlo della tromba: un muro di sabbia che ti spinge via
const soffi = [];
function stepSoffi(dt) {
	for (const w of soffi) {
		w.r += dt * 30;
		const h = hero,
			dx = h.pos.x - w.p[0],
			dz = h.pos.z - w.p[2],
			l = Math.hypot(dx, dz) || 1,
			a = Math.atan2(w.d[0], w.d[2]);
		for (let i = 0; i < 5; i++) {
			const q = a + (Math.random() - 0.5) * 0.75,
				r = w.r * (0.86 + 0.14 * Math.random()),
				x = w.p[0] + Math.sin(q) * r,
				z = w.p[2] + Math.cos(q) * r;
			puff(x, groundAt(x, z) + 0.15 + Math.random() * 0.9, z, Math.sin(q) * 9, 1.2 + Math.random() * 1.6, Math.cos(q) * 9, 1.2 + w.r * 0.05, 0.75, 0, 1.5);
		}
		if (!w.hit && w.r > l) {
			w.hit = true;
			if (l < 16 && Math.abs(angDiff(a, Math.atan2(dx, dz))) < 0.42 && h.dodge <= 0 && !h.dead && Math.abs(h.pos.y + 0.9 - w.p[1]) < 3.5) {
				const p = h.hp;
				game.hurtHero(8, a);
				if (h.hp < p) {
					h.vel.x += Math.sin(a) * 8;
					h.vel.z += Math.cos(a) * 8;
				}
			}
		}
	}
	for (let i = soffi.length; i--; ) if (soffi[i].r > 17) soffi.splice(i, 1);
}

// ---------------------------------------------------------------- i branchi: dove vivono
const BRANCHI = [
	{ id: 'b1', x: -172, z: 300, n: 2 }, // attorno alla biblioteca di pietra
	{ id: 'b2', x: 22, z: -18, n: 4 }, // nella pancia della nave
	{ id: 'b3', x: 268, z: 236, n: 2 },
	{ id: 'b4', x: -286, z: 40, n: 3 },
	{ id: 'b5', x: 70, z: -318, n: 3 },
	{ id: 'b6', x: -196, z: -300, n: 2 }
];
const TINTE = [[1, 1, 1], [0.82, 0.78, 0.8], [1.12, 0.98, 0.9], [0.72, 0.62, 0.58], [1.05, 1.02, 1.08]];
const mani = { fatte: [], lapidi: [], KEY: 'mare-di-sabbia-mani' };
{
	try {
		const q = JSON.parse(localStorage.getItem(mani.KEY)) || {};
		if (Array.isArray(q.fatte)) mani.fatte = BRANCHI.map(b => b.id).filter(k => q.fatte.includes(k));
		if (Array.isArray(q.lapidi)) mani.lapidi = q.lapidi.filter(l => Array.isArray(l) && l.length === 3 && l.every(v => typeof v === 'number' && Math.abs(v) < 900)).slice(0, 30);
	} catch (e) {}
}
function nasciCeduti() {
	for (const b of ceduti.l) lasciaOssa(b.sk);
	ceduti.l.length = 0;
	ceduti.ric = null;
	ombreCeduti.remove(...ombreCeduti.children.slice());
	soffi.length = 0;
	let i = DENS.length;
	for (const d of BRANCHI) {
		const br = { ...d, l: [], lutto: 0, pace: mani.fatte.includes(d.id), sveglia: 0 },
			r = rng(d.x * 3 + d.z);
		for (let k = 0; k < d.n - (br.pace ? 1 : 0); k++) {
			const a = (k / d.n) * TAU + r(),
				q = 3 + 4 * r(),
				b = new Ceduto({ id: d.id + k, x: d.x + Math.sin(a) * q, z: d.z + Math.cos(a) * q, s: 0.95 + 0.16 * r(), hp: 92, tinta: TINTE[Math.floor(r() * TINTE.length)] }, i++);
			b.branco = br;
			b.yaw = r() * TAU;
			b.fa = ['ascolta', 'sta', 'va', 'ascolta'][k % 4];
			b.goal = [d.x, d.z];
			b.pos.y = groundAt(b.pos.x, b.pos.z);
			for (const q of b.arti) q.w = b.mondo(...b.riposo(q.n));
			b.obj.visible = false;
			b.anima(0.016, 0);
			br.l.push(b);
			ceduti.l.push(b);
			beasts.push(b);
			ombreCeduti.add(...b.ombra);
		}
	}
	for (const o of ceduti.lapidi.splice(0)) world.scene.remove(o);
	for (const l of mani.lapidi) lapide(l);
}
function stepCeduti(dt) {
	stepSoffi(dt);
	stepRicordo(dt);
	let mt = 0,
		md = 99;
	for (const b of ceduti.l) {
		if (b.beam) b.beam.visible = false;
		if (b.obj.visible && b.dist() > 170 && Math.hypot(b.pos.x - cam.position.x, b.pos.z - cam.position.z) > 170) b.obj.visible = false;
		if (b.dono && !b.gone) stepDono(b, dt);
		if (!b.dead && b.trema > mt) {
			mt = b.trema;
			md = b.dist();
		}
		const br = b.branco;
		if (br && br.l[0] === b && br.lutto > 0 && (br.lutto -= dt) <= 0) {
			// finito il lutto: se nessuno ha lasciato una mano, si ricordano di te
			br.lutto = 0;
			if (!br.pace)
				for (const o of br.l)
					if (!o.dead && hero.hp > 0 && o.dist() < 32) {
						o.sa = 1;
						o.ultimo = [hero.pos.x, hero.pos.z];
						o.perso = 0;
						o.cd = 1 + Math.random() * 1.5;
						o.set(o === br.l.find(q => !q.dead) ? 'ulula' : 'chase');
					}
		}
	}
	ceduti.tic = (ceduti.tic || 0) - dt;
	if (mt > 0.12 && ceduti.tic < 0) {
		ceduti.tic = lerp(0.32, 0.045, mt);
		voce.molla(mt, md);
	}
}

// ================================================================ la mano e i ricordi
// La tribu ha tenuto le mani e ha dato la memoria. Loro hanno dato le mani e la memoria l'hanno tenuta: passa di tromba in tromba da ottomila anni.
// Quando uno cade gli altri si fermano. Se in quel momento gli lasci una mano dipinta, il branco ti riconosce e ti rende un ricordo.
const RICORDI = [
	'Il mare. C’era una cosa che si chiamava mare ed era proprio qui, dove hai i piedi. Di notte faceva il rumore di uno che dorme.',
	'Il primo è stato il gatto del terzo piano. Si è svegliato con una zampa di ferro e ha ripreso a cacciare. All’inizio nessuno ha avuto paura.',
	'Abbiamo capito tardi la regola. La malattia non uccideva: faceva uno scambio. A chi non aveva niente da dare, non offriva niente.',
	'Le macchine ci avrebbero ancora obbedito. Eravamo noi a non ricordare più le parole. Siamo usciti dalla città e abbiamo lasciato le luci accese.',
	'Una notte ci siamo divisi. Chi voleva restare intero ha lasciato i ricordi sulla porta. Noi li abbiamo raccolti, e abbiamo lasciato il resto.',
	'Le mani le ho date per ultime. Non so più dirti che cosa si prova. So dirti che cosa stavo toccando: un’altra mano.'
];
const DONI = ['Gli hai lasciato una mano. Adesso ne ha una.', 'Una mano sul petto. Gli altri abbassano le trombe.', 'Il branco si calma. Uno di loro ha qualcosa da dirti.'];
const salvaMani = () => remember(mani.KEY, JSON.stringify({ fatte: mani.fatte, lapidi: mani.lapidi }));
function manoTex() {
	if (manoTex.t) return manoTex.t;
	const p = new Pittura(256, 256, 11),
		c = document.createElement('canvas'),
		g = c.getContext('2d');
	p.k = 1;
	c.width = c.height = 256;
	p.mano(128, 138, 78, -0.12, pitt.OCRA, {});
	const o = tinta(p, { r: [206, 74, 26] });
	for (const [x, y] of [[-2, 0], [2, 1], [0, 0]]) g.drawImage(o, x, y);
	manoTex.t = new THREE.CanvasTexture(c);
	R.initTexture(manoTex.t); // subito, non in mezzo al prossimo disegno
	return manoTex.t;
}
function donaMano(b) {
	const br = b.branco,
		n = mani.fatte.length;
	b.studied = true;
	b.dono = 0.001;
	b.pelle.uniforms.uMano.value = manoTex();
	hero.hp = hero.max;
	br.pace = true;
	br.lutto = 0;
	for (const o of br.l)
		if (!o.dead) {
			o.set('idle');
			o.fa = 'sta';
			o.ft = 5;
			o.sa = 0;
		}
	if (!mani.fatte.includes(br.id)) mani.fatte.push(br.id);
	mani.lapidi.push([b.pos.x, b.pos.z, b.yaw].map(v => Math.round(v * 100) / 100));
	salvaMani();
	count();
	voce.trovato();
	say(DONI[Math.min(n, DONI.length - 1)], 4);
	if (n < RICORDI.length) poi(4.6, () => ricordo(n), true);
}
// il ricordo: la tromba parla, le parole arrivano una alla volta come da un disco rovinato
function ricordo(i) {
	let d = $('ric');
	if (!d) {
		d = document.createElement('div');
		d.id = 'ric';
		d.setAttribute('role', 'status');
		d.innerHTML = '<i></i><p></p>';
		$('hud').after(d);
		const s = document.createElement('style');
		s.textContent = `#ric{position:absolute;inset:0;pointer-events:none;z-index:6;opacity:0;transition:opacity 1.1s;background:radial-gradient(120% 90% at 50% 40%,rgba(8,4,4,0) 38%,rgba(8,4,4,.62) 100%)}#ric.on{opacity:1}
#ric p{position:absolute;left:50%;bottom:19%;transform:translateX(-50%);width:min(720px,84vw);margin:0;text-align:center;color:#fff3e6;font-weight:600;font-size:clamp(18px,2.7vw,27px);line-height:1.38;text-wrap:balance;text-shadow:0 2px 0 rgba(20,6,2,.9),0 0 18px rgba(20,6,2,.8)}
#ric p span{opacity:0;transition:opacity .5s}#ric p span.v{opacity:1}
#ric i{position:absolute;left:50%;bottom:calc(19% - 34px);transform:translateX(-50%);font-style:normal;font-weight:600;font-size:15px;color:#ffd2b8;text-shadow:0 1px 0 rgba(20,6,2,.9),0 0 10px rgba(20,6,2,.8)}
@media (max-width:520px){#ric p{bottom:300px}#ric i{bottom:270px}}`;
		document.head.append(s);
	}
	const p = d.querySelector('p');
	p.textContent = '';
	for (const w of RICORDI[i].split(' ')) {
		const e = document.createElement('span');
		e.textContent = w + ' ';
		p.append(e);
	}
	d.querySelector('i').textContent = `Ricordo ${i + 1} di ${RICORDI.length}`;
	d.classList.add('on');
	$('msg').classList.remove('on');
	ceduti.ric = { t: 0, S: [...p.children], n: 0, d };
	voce.disco?.(RICORDI[i].split(' ').length * 0.3 + 3);
}
function stepRicordo(dt) {
	const r = ceduti.ric;
	if (!r) return;
	r.t += dt;
	while (r.n < r.S.length && r.t > 0.7 + r.n * 0.27) r.S[r.n++].classList.add('v');
	if (r.t > 0.7 + r.S.length * 0.27 + 4.2) {
		r.d.classList.remove('on');
		ceduti.ric = null;
	}
}
// ---------------------------------------------------------------- la lapide: la sua lama piantata nella sabbia, con la mano sopra
function geoLama() {
	const g = ceduti.ferro[1],
		I = g.index.array,
		S = g.attributes.skinIndex.array,
		k = OSSI.indexOf('lama'),
		m = new Map(),
		ix = [],
		o = new THREE.BufferGeometry();
	for (let i = 0; i < I.length; i++) {
		const v = I[i];
		if (S[v * 4] !== k) continue;
		if (!m.has(v)) m.set(v, m.size);
		ix.push(m.get(v));
	}
	for (const n of ['position', 'normal', 'aC', 'aE', 'aQ', 'aM']) {
		const a = g.attributes[n],
			A = new a.array.constructor(m.size * a.itemSize);
		for (const [v, j] of m) for (let q = 0; q < a.itemSize; q++) A[j * a.itemSize + q] = a.array[v * a.itemSize + q] - (n === 'position' ? PERNI.lama[q] : 0);
		o.setAttribute(n, new THREE.BufferAttribute(A, a.itemSize, a.normalized));
	}
	o.setIndex(ix);
	return o;
}
const LAPIDE = { p: [0.06, 0.44, -1.22], r: [0.1, 0.35, -0.06] }; // dove va la lama rispetto al corpo, coricato
function lapide([x, z, yaw]) {
	const L = (lapide.k ??= {
			g: geoLama(),
			m: toonMat({ col: 0.0, line: 0.0052 }),
			q: new THREE.PlaneGeometry(0.2, 0.2),
			mm: new THREE.ShaderMaterial({
				side: THREE.DoubleSide,
				uniforms: { uTx: { value: manoTex() }, uNight: U.uNight },
				vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
				fragmentShader: 'varying vec2 v;uniform sampler2D uTx;uniform float uNight;void main(){vec4 c=texture2D(uTx,v);if(c.a<.4)discard;gl_FragColor=vec4(c.rgb*mix(1.,.5,uNight),.05*uNight);}'
			})
		}),
		o = new THREE.Object3D(),
		c = Math.cos(yaw),
		s = Math.sin(yaw),
		[a, , b] = LAPIDE.p;
	o.position.set(x + a * c + b * s, 0, z + b * c - a * s);
	o.position.y = groundAt(o.position.x, o.position.z) + LAPIDE.p[1];
	o.quaternion.setFromEuler(_eu.set(0, yaw, 0)).multiply(eul(_qa, ...LAPIDE.r));
	o.userData.cast = true;
	const m = new THREE.Mesh(L.g, L.m);
	o.add(m);
	for (const e of [1, -1]) {
		const q = new THREE.Mesh(L.q, L.mm);
		q.position.set(-0.075, 0.13, -0.022 + 0.0225 * e);
		q.rotation.y = e < 0 ? Math.PI : 0;
		o.add(q);
	}
	world.scene.add(o);
	ceduti.lapidi.push(o);
	return o;
}
ceduti.lapidi = [];
function stepDono(b, dt) {
	// la mano appare, il corpo rende la lama e la sabbia se lo riprende
	b.dono += dt;
	const t = b.dono;
	b.pelle.uniforms.uDono.value = sst(0, 1.1, t);
	b.resa = sst(4.6, 6.6, t);
	b.sotto = sst(7, 13, t) * 0.55;
	if (t > 13 && !b.gone) {
		b.gone = true;
		b.obj.visible = false;
		lapide([b.pos.x, b.pos.z, b.yaw]);
	}
}

// ---------------------------------------------------------------- i guanti: segnano il confine. E la cosa che gli manca
function guanto(V, p, r, col, s) {
	// appeso per il polso, dita in giu: mosso dal vento quanto piu e lontano dal filo
	const y0 = p[1],
		a = r() * TAU,
		ex = [Math.cos(a), 0, Math.sin(a)],
		ez = [-ex[2], 0, ex[0]],
		sw = y => 0.05 + (y0 - y) * 0.55,
		at = (x, y, z = 0) => add(mad(p, ex, x * s), add([0, -y * s, 0], mul(ez, z * s))),
		c = mul(col, 0.8 + 0.4 * r()),
		tubo = (P, R, pi, m) => V.stelo(P, R, m, c, { forma: (u, g) => 1 - pi * Math.abs(Math.sin(g)), sw: u => sw(lerp(P[0][1], P[P.length - 1][1], u)) });
	tubo([at(0, -0.01), at(0, 0.05), at(0, 0.11), at(0.004, 0.17), at(0.004, 0.2)], [0.042 * s, 0.038 * s, 0.045 * s, 0.05 * s, 0.036 * s], 0, 7);
	const mano = r() < 0.5 ? 1 : -1;
	for (const [x, l, q] of [[-0.036, 0.075, -0.16], [-0.012, 0.09, -0.04], [0.013, 0.086, 0.06], [0.036, 0.066, 0.2]]) {
		const k = r() * 0.03;
		tubo([at(x, 0.185), at(x + q * l * 0.5, 0.19 + l * 0.55, k * 0.5), at(x + q * l * (0.9 + r() * 0.4), 0.19 + l, k)], [0.0125 * s, 0.0125 * s, 0.006 * s], 0, 5);
	}
	tubo([at(0.036 * mano, 0.1), at(0.066 * mano, 0.135), at(0.074 * mano, 0.18)], [0.014 * s, 0.013 * s, 0.006 * s], 0, 5);
}
const CUOI = [[0.42, 0.2, 0.075], [0.5, 0.42, 0.28], [0.22, 0.13, 0.08], [0.5, 0.075, 0.035], [0.16, 0.2, 0.22], [0.62, 0.5, 0.12]];
function mettiGuanti() {
	for (const d of BRANCHI) {
		const V = new Ibr(),
			r = rng(Math.round(d.x * 7 + d.z * 13)),
			O = [d.x, 0, d.z];
		let fatti = 0;
		for (let k = 0; k < 16 && fatti < 5; k++) {
			const a = (k / 16) * TAU + r() * 0.3,
				R = 21 + r() * 8,
				x = Math.sin(a) * R,
				z = Math.cos(a) * R,
				l = 2.4 + r() * 1.4,
				t = [Math.cos(a), 0, -Math.sin(a)],
				A = [x - t[0] * l * 0.5, 0, z - t[2] * l * 0.5],
				B = [x + t[0] * l * 0.5, 0, z + t[2] * l * 0.5];
			if (![A, B].every(p => propFree(d.x + p[0], groundAt(d.x + p[0], d.z + p[2]) + 1, d.z + p[2]))) continue;
			if (k % 3 && r() < 0.4) continue;
			fatti++;
			const T = [];
			for (const p of [A, B]) {
				// pali: ossa e tubi, piantati storti
				const y = groundAt(d.x + p[0], d.z + p[2]),
					h = 1.75 + r() * 0.7,
					e = [(r() - 0.5) * 0.5, h, (r() - 0.5) * 0.5],
					osso = r() < 0.5,
					c = osso ? [0.62, 0.55, 0.43] : [0.23, 0.13, 0.08],
					q = [[p[0], y - 0.4, p[2]], [p[0] + e[0] * 0.3, y + h * 0.35, p[2] + e[2] * 0.3], [p[0] + e[0], y + h, p[2] + e[2]]];
				V.stelo(catmull(q, 6), osso ? [0.05, 0.034, 0.036, 0.055] : 0.03, 7, c);
				T.push(q[2]);
			}
			const n = 3 + Math.floor(r() * 3),
				F = [...Array(9)].map((_, i) => {
					const u = i / 8;
					return add(mix3(T[0], T[1], u), [0, -0.34 * Math.sin(Math.PI * u), 0]);
				});
			V.stelo(F, 0.006, 4, [0.05, 0.04, 0.035]);
			for (let i = 0; i < n; i++) {
				const u = (i + 0.7 + r() * 0.5) / (n + 0.6),
					q = Math.min(7, Math.floor(u * 8)),
					p = mix3(F[q], F[q + 1], u * 8 - q);
				guanto(V, p, r, CUOI[Math.floor(r() * CUOI.length)], 1.15 + r() * 0.35);
			}
		}
		if (!V.m) continue;
		const m = new THREE.Mesh(V.geo(), vivaMat({ sw: 0.55 }));
		m.position.set(...O);
		m.matrixAutoUpdate = false;
		m.updateMatrix();
		m.userData = { st: true, near: true };
		m.geometry.computeBoundingSphere();
		world.scene.add(m);
		daLontano(m, [0.03, 0.12], [26, 60]);
		ceduti.guanti.push(m);
	}
}
ceduti.guanti = [];

// ---------------------------------------------------------------- le loro voci
{
	const pronto = () => voce.c && !SFX.muted,
		osc = (at, tipo, F, d, A, filtro) => {
			// F e A: punti [tempo, valore] di frequenza e volume
			const c = voce.c,
				n = c.currentTime + at,
				x = c.createOscillator(),
				g = c.createGain();
			x.type = tipo;
			x.frequency.setValueAtTime(F[0][1], n);
			for (const [t, v] of F.slice(1)) x.frequency.exponentialRampToValueAtTime(v, n + t);
			g.gain.setValueAtTime(0.0001, n);
			for (const [t, v] of A) g.gain.linearRampToValueAtTime(Math.max(v, 0.0001), n + t);
			let e = x;
			for (const [f, q, tipo2] of filtro || []) {
				const b = c.createBiquadFilter();
				b.type = tipo2 || 'bandpass';
				b.frequency.value = f;
				b.Q.value = q;
				e.connect(b);
				e = b;
			}
			e.connect(g);
			g.connect(voce.out);
			x.start(n);
			x.stop(n + d + 0.1);
			return x;
		},
		soffia = (at, f0, f1, d, a, q = 1) => {
			const c = voce.c,
				n = c.currentTime + at,
				s = c.createBufferSource(),
				b = c.createBiquadFilter(),
				g = c.createGain();
			s.buffer = voce.nb;
			s.loop = true;
			b.type = 'bandpass';
			b.frequency.setValueAtTime(f0, n);
			b.frequency.exponentialRampToValueAtTime(f1, n + d);
			b.Q.value = q;
			g.gain.setValueAtTime(0.0001, n);
			g.gain.linearRampToValueAtTime(a, n + d * 0.18);
			g.gain.linearRampToValueAtTime(0.0001, n + d);
			s.connect(b);
			b.connect(g);
			g.connect(voce.out);
			s.start(n, Math.random());
			s.stop(n + d + 0.05);
		},
		forza = d => Math.pow(clamp(1 - d / 150, 0, 1), 1.7);
	// l'ululato: una sirena che prova a essere una gola
	voce.ululo = (d, i = 0) => {
		if (!pronto()) return;
		const a = forza(d),
			k = 1 + ((i * 7) % 5) * 0.045;
		if (a < 0.02) return;
		for (const [m, v, tipo] of [[1, 0.16, 'sawtooth'], [1.006, 0.13, 'sawtooth'], [2.01, 0.05, 'square']])
			osc(0, tipo, [[0, 118 * k * m], [0.5, 318 * k * m], [1.1, 345 * k * m], [2.1, 196 * k * m]], 2.2, [[0.12, v * a], [0.9, v * a * 1.1], [1.5, v * a * 0.7], [2.15, 0]], [[620, 2.2], [1500, 0.6, 'lowpass']]);
		osc(0.1, 'sine', [[0, 59 * k], [0.5, 159 * k], [2, 98 * k]], 2.1, [[0.2, 0.16 * a], [1.4, 0.14 * a], [2.05, 0]]);
		soffia(0, 700, 1500, 2.1, 0.05 * a, 1.4);
	};
	// il ringhio che annuncia il colpo
	voce.ringhio = (d, m) => {
		if (!pronto()) return;
		const a = forza(d) * 0.9,
			l = m === 'tromba' ? 0.95 : 0.6;
		osc(0, 'sawtooth', [[0, 62], [l, m === 'tromba' ? 240 : 96]], l, [[0.05, 0.13 * a], [l * 0.9, 0.2 * a], [l, 0]], [[420, 1.2]]);
		for (let i = 0; i < l * 22; i++) soffia(i / 22, 900 + i * 40, 700, 0.03, 0.09 * a, 2.5);
	};
	// l'urlo che ti butta via
	voce.grido = d => {
		if (!pronto()) return;
		const a = Math.max(0.25, forza(d));
		for (const m of [1, 1.5, 2.02]) osc(0, 'sawtooth', [[0, 520 * m], [0.12, 210 * m], [0.8, 88 * m]], 0.9, [[0.02, 0.17 * a / m], [0.35, 0.12 * a / m], [0.85, 0]], [[900, 0.8], [2600, 0.5, 'lowpass']]);
		soffia(0, 2600, 260, 0.9, 0.42 * a, 0.6);
		osc(0, 'sine', [[0, 120], [0.5, 34]], 0.6, [[0.01, 0.4 * a], [0.55, 0]]);
	};
	// quando uno cade: note lunghe, basse, che non riescono a chiudersi
	voce.lamento = d => {
		if (!pronto()) return;
		const a = Math.max(0.2, forza(d));
		[[0.7, 196, 164.8], [2.3, 174.6, 146.8], [4.1, 164.8, 110]].forEach(([t, f, g]) => {
			osc(t, 'sawtooth', [[0, f], [0.6, f], [2.4, g]], 2.5, [[0.5, 0.07 * a], [1.5, 0.055 * a], [2.45, 0]], [[380, 1.6], [900, 0.7, 'lowpass']]);
			osc(t, 'sine', [[0, f / 2], [2.4, g / 2]], 2.5, [[0.5, 0.08 * a], [2.45, 0]]);
		});
	};
	// la tromba che racconta: fruscio di disco e, sotto, un fiato quasi umano
	voce.disco = d => {
		if (!pronto()) return;
		const r = Math.random;
		soffia(0, 1900, 1700, d, 0.035, 0.5);
		for (let i = 0; i < d * 7; i++) soffia(r() * d, 3000 + r() * 2500, 2400, 0.012 + r() * 0.02, 0.05 + 0.08 * r(), 4);
		for (let t = 0.5; t < d - 1; t += 0.2 + r() * 0.24) {
			const f = 104 + r() * 44;
			osc(t, 'sawtooth', [[0, f * 1.06], [0.15, f * (0.9 + r() * 0.16)]], 0.17, [[0.03, 0.05], [0.16, 0]], [[420 + r() * 900, 5], [2400, 0.7, 'lowpass']]);
		}
	};
	// il telefono della cabina: due campanelle vecchie
	voce.telefono = a => {
		if (!pronto() || a < 0.02) return;
		for (let q = 0; q < 2; q++) for (let i = 0; i < 17; i++) osc(q * 1.5 + i * 0.052, 'triangle', [[0, i % 2 ? 1320 : 1180], [0.05, i % 2 ? 1300 : 1160]], 0.09, [[0.004, 0.1 * a], [0.085, 0]]);
	};
	voce.cigolio = (a, v) => {
		if (!pronto() || a < 0.03) return;
		osc(0, 'sawtooth', [[0, v ? 640 : 520], [0.18, v ? 780 : 610], [0.3, v ? 700 : 480]], 0.32, [[0.05, 0.022 * a], [0.2, 0.03 * a], [0.31, 0]], [[1700, 6]]);
	};
	voce.goccia = () => {
		if (!pronto()) return;
		for (let i = 0; i < 4; i++) osc(i * 0.16, 'sine', [[0, 420 + 90 * i], [0.09, 980 + 120 * i]], 0.12, [[0.01, 0.12], [0.11, 0]]);
	};
	// la molla che trema: ferro sottile, piu fitto quanto piu ti sente
	voce.molla = (k, d) => {
		if (!pronto()) return;
		const a = k * Math.pow(clamp(1 - d / 34, 0, 1), 1.3);
		if (a < 0.03) return;
		osc(0, 'triangle', [[0, 1500 + 900 * Math.random()], [0.05, 1200]], 0.06, [[0.003, 0.05 * a], [0.055, 0]]);
	};
}

{
	NAMES.ceduto = 'Ceduto';
	storia.scorda = () => {
		mani.fatte.length = mani.lapidi.length = 0;
		for (const o of ceduti.lapidi.splice(0)) world.scene.remove(o);
		try {
			localStorage.removeItem(mani.KEY);
		} catch (e) {}
	};
	const g = gapTo,
		impara = learn,
		studia = stepStudy;
	learn = b => (b.uomo ? donaMano(b) : impara(b));
	stepStudy = dt => {
		studia(dt);
		if (game.stu?.uomo) $('stu').lastElementChild.textContent = inp.touch ? 'Lascia una mano' : 'Lascia una mano (tieni E)';
	};
	gapTo = (b, x, z) => (b.uomo ? Math.hypot(b.pos.x - x, b.pos.z - z) - 0.5 * b.s + (b.alt > 0.6 ? 1.5 : 0) : g(b, x, z));
}
