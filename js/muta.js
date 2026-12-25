'use strict';
// Il cerchio della muta: qui le bestie vengono a lasciare la parte di carne che non serve piu.
// Arti, corna, piume e pelli piantati nella sabbia come pietre. In mezzo il nodo, dove il virus e piu fitto.

const MUTA = { x: -64, z: 318, r: 12.5, nodo: null };
FLAT.push({ x: MUTA.x, z: MUTA.z, r: 40, k: 0.92, i: 0.5, h: (terrRaw(MUTA.x, MUTA.z) * 2 + terrRaw(MUTA.x + 14, MUTA.z) + terrRaw(MUTA.x - 14, MUTA.z) + terrRaw(MUTA.x, MUTA.z + 14) + terrRaw(MUTA.x, MUTA.z - 14)) / 6 - 1.6 });
VENE.via.push([6, [-20, 296], [-38, 306], [-56, 314]]);
VENE.macchie = [[MUTA.x, MUTA.z, 15, 1]];
storia.vuoti.push([MUTA.x, MUTA.z, 18]);

// corazza: quanto cielo vede, quanta luce passa, membrana, usura
const KC = [0.85, 0.12, 0, 1],
	BRUNO_ = [0.17, 0.1, 0.062],
	AMBRA_ = [0.5, 0.36, 0.22];
function chelaGrande(b, sd) {
	const r = rng(sd),
		sp = r() < 0.5 ? 1 : -1,
		col = (u, a) => mix3(BRUNO_, AMBRA_, clamp(0.5 + 0.32 * Math.sin(a * 2 + 1) + 0.5 * pn(u * 5 + sd, a * 1.5) - 0.5 * sst(0.75, 1, u), 0, 1)),
		G = { gl: 0.26, k: KC, col };
	b.loft([[-0.1 * sp, -0.5, 0], [0.02 * sp, 0.35, 0.02], [0.12 * sp, 1.35, 0.04], [0.1 * sp, 2.1, 0.03], [0.02 * sp, 2.6, 0.02]], [0.62, 0.74, 0.78, 0.66, 0.4], [0.42, 0.5, 0.52, 0.44, 0.28], { n: 30, m: 36, up: [0, 0, 1], ...G, shape: (u, a) => 1 + 0.11 * Math.pow(Math.abs(Math.cos(a * 2 + 0.4)), 10) + 0.05 * Math.pow(Math.abs(Math.cos(a * 5)), 6) + 0.05 * pn(u * 7 + sd, a * 2) });
	b.fila(0.1, 0.95, 0.1, 9, 0.05, 0.11, BRUNO_);
	b.fila(0.1, 0.95, Math.PI - 0.1, 9, 0.05, 0.11, BRUNO_);
	b.fila(0.15, 0.9, Math.PI / 2, 8, 0.045, 0.08, BRUNO_);
	b.peli(26, sd, 0.12, 0.34, { dir: [0, 0.7, 0.3], w: 0.005 });
	// dito fermo e dito mobile, aperti
	b.loft([[-0.22 * sp, 2.35, 0.02], [-0.42 * sp, 3.0, 0.04], [-0.38 * sp, 3.8, 0.04], [-0.08 * sp, 4.6, 0]], [0.32, 0.25, 0.17, 0.02], [0.24, 0.2, 0.14, 0.02], { n: 24, m: 18, up: [0, 0, 1], ...G, k: (u, a) => [0.95, 0.1 + 0.5 * u * u, 0, 0.7] });
	b.fila(0.15, 0.92, sp > 0 ? 0 : Math.PI, 13, 0.05, 0.1, [0.05, 0.025, 0.015]);
	b.loft([[0.4 * sp, 2.2, 0.02], [0.82 * sp, 2.85, 0.1], [0.92 * sp, 3.6, 0.12], [0.62 * sp, 4.35, 0.06]], [0.27, 0.22, 0.15, 0.02], [0.21, 0.18, 0.12, 0.02], { n: 24, m: 18, up: [0, 0, 1], ...G, k: (u, a) => [0.95, 0.1 + 0.5 * u * u, 0, 0.7] });
	b.fila(0.15, 0.92, sp > 0 ? Math.PI : 0, 13, 0.05, 0.1, [0.05, 0.025, 0.015]);
}
function zampaGrande(b, sd) {
	const G = { gl: 0.24, k: KC, col: (u, a) => mix3(BRUNO_, AMBRA_, 0.3 + 0.5 * u) },
		A = [0, -0.5, 0],
		B = [0.25, 1.7, 0.1],
		C = [-0.35, 3.3, 0.2],
		D = [0.2, 4.5, 0.1];
	b.loft([A, mix3(A, B, 0.5), B], [0.27, 0.32, 0.2], [0.2, 0.24, 0.17], { n: 14, m: 18, up: [0, 0, 1], ...G });
	b.fila(0.2, 0.95, 0, 9, 0.04, 0.1, BRUNO_);
	b.ball(B, [0.2, 0.17, 0.18], { m: 14, ...G, k: [0.8, 0.6, 0.8, 0.2], col: AMBRA_ });
	b.loft([B, mix3(B, C, 0.4), C], [0.16, 0.23, 0.13], [0.14, 0.19, 0.11], { n: 14, m: 16, up: [0, 0, 1], ...G });
	b.peli(18, sd, 0.1, 0.3, { dir: [0, 0.6, 0.4], w: 0.0045 });
	b.ball(C, [0.14, 0.12, 0.13], { m: 12, ...G, k: [0.8, 0.6, 0.8, 0.2], col: AMBRA_ });
	b.loft([C, mix3(C, D, 0.5), D], [0.12, 0.12, 0.015], undefined, { n: 12, m: 12, up: [0, 0, 1], ...G });
}
function cornoGrande(b, sd) {
	const s = sd % 2 ? 1 : -1,
		P = [];
	for (let i = 0; i < 9; i++) {
		const u = i / 8;
		P.push([s * (1.5 * Math.sin(u * 2.1) - 0.15), -0.4 + 4.6 * u - 0.7 * u * u, 0.6 * Math.sin(u * 3)]);
	}
	b.loft(P, [0.36, 0.31, 0.24, 0.16, 0.02], undefined, { n: 46, m: 18, up: [0, 0, 1], gl: 0.45, k: (u, a) => [0.95, 0.1 + 0.4 * u * u, 0, 0.9], col: (u, a) => mix3([0.11, 0.08, 0.06], [0.5, 0.42, 0.3], sst(0.05, 0.75, u)), shape: (u, a) => 1 + 0.09 * Math.pow(Math.abs(Math.sin(u * 52)), 3) * (1 - u) });
}
function piumaGrande(T, at, giro, tilt, H, sd) {
	// penna alta come un uomo e mezzo: rachide e barbe divise in ciocche
	const r = rng(sd),
		c = Math.cos(giro),
		s = Math.sin(giro),
		W = (x, y, z) => [at[0] + x * c + z * s + tilt * y * 0.4, at[1] + y, at[2] - x * s + z * c + tilt * y * 0.2],
		R = u => [0.34 * Math.sin(u * 1.4) - 0.05, -0.3 + H * u, 0.28 * u * u],
		scuro = [0.075, 0.045, 0.028],
		chiaro = [0.52, 0.42, 0.28];
	const P = [];
	for (let i = 0; i <= 12; i++) P.push(W(...R(i / 12)));
	T.stelo(P, u => 0.055 * (1 - u) + 0.006, 6, u => mix3([0.6, 0.52, 0.38], [0.2, 0.13, 0.08], u));
	for (const v of [-1, 1]) {
		let u = 0.2;
		while (u < 0.985) {
			const h = 0.028 + 0.05 * r(),
				g = r() < 0.12 ? 0.02 : 0.003,
				w = (v > 0 ? 0.5 : 0.36) * Math.pow(Math.sin(Math.PI * clamp((u - 0.12) / 0.92, 0, 1)), 0.55),
				d = 0.1 + 0.05 * r(),
				bn = t => mix3(mix3(scuro, chiaro, sst(-0.1, 0.35, Math.sin(t * 21 + 1.2 * v))), scuro, sst(0.7, 0.95, t));
			const q = (t, x) => {
				const p = R(Math.min(1, t + d * x));
				return W(p[0] + v * w * x, p[1], p[2] - 0.13 * x * x);
			};
			const o = T.m;
			for (let i = 0; i <= 3; i++)
				for (const t of [u, u + h]) {
					const x = i / 3,
						n = nrm([s * 0.9 + v * 0.3 * c * x, 0.15, c * 0.9 - v * 0.3 * s * x]);
					T.v(q(t, x), n, bn(t + 0.02 * x), 0, [t * 3, x * 3, 0, 0], null, null, 0.02 * u * u);
				}
			for (let i = 0; i < 3; i++) T.i.push(o + i * 2, o + i * 2 + 1, o + i * 2 + 3, o + i * 2, o + i * 2 + 3, o + i * 2 + 2);
			u += h + g;
		}
	}
}
// pelle lasciata dal serpente: rete di scaglie, in controluce
const pelleMat = () =>
	new THREE.ShaderMaterial({
		vertexShader: STOFFA_VS,
		side: THREE.DoubleSide,
		uniforms: U,
		extensions: { derivatives: true },
		fragmentShader:
			COMMON +
			`varying vec3 vW,vN,vC;varying vec2 vU;uniform sampler2D uGA;void main(){
 vec2 q=vU*vec2(22.,1.);q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q)-.5;float d=abs(f.x)*1.05+abs(f.y),w=fwidth(q.y)*1.2,rete=smoothstep(.36-w,.36+w,d),gr=nS(vU*vec2(3.,.35)+4.).r;
 float buco=step(.60,nS(vU*vec2(5.,.5)).r*.7+nS(vU*vec2(15.,1.6)).g*.3);if(buco>.5)discard;if(rete<.5&&fract(sin(dot(floor(q),vec2(12.99,78.23)))*437.5)<.16)discard;
 vec3 n=normalize(vN),V=normalize(uCam-vW);if(!gl_FrontFacing)n=-n;float ventre=smoothstep(.62,.78,abs(fract(vU.x+.25)-.5)*2.);
 vec3 a=mix(vec3(.60,.50,.34),vec3(.36,.25,.14),smoothstep(.45,.6,gr)*(1.-ventre));a=mix(a*.8,a*1.25+.05,rete);n=normalize(n+vec3(f.x,-f.y,0.)*.5*(1.-rete));
 float nl=dot(n,uSun),vis=min(terrVis(vW),shad(vW+uSun*.15,n)),sky=max(texture2D(uGA,(vW.xz+${HALF.toFixed(1)})/${SIZE.toFixed(1)}).r,.2);
 vec3 c=nal(a)*(uSunC*(max(nl,0.)*.75+max(-nl,0.)*.95)*vis+ambient(n)*1.1*sky);c+=a*uSunC*pow(max(dot(-V,uSun),0.),3.)*1.1*vis;c+=a*(lights(vW,n)+lights(vW,-n)*.7);c+=(uSunC*vis+uAmbS)*pow(1.-max(dot(n,V),0.),4.)*.10;
 float T=fogT(vW);gl_FragColor=vec4(outc(c*T+fogc(-V)*(1.-T)),0.);}`
	});
function mudaSerpente(T, P, R) {
	// guaina vuota appoggiata tra due arti e poi a terra, mezza sgonfia
	const n = 90,
		Q = catmull(P, n);
	let S = null;
	const F = Q.map((p, i) => {
		const t = nrm(sub(Q[Math.min(i + 1, n - 1)], Q[Math.max(i - 1, 0)]));
		S = S ? nrm(mad(S, t, -dot(S, t))) : nrm(crs(t, [0, 1, 0]));
		return [p, S, crs(S, t)];
	});
	const L = Q.reduce((s, p, i) => (i ? s + len(sub(p, Q[i - 1])) : 0), 0);
	T.falda(
		(u, v) => {
			const [p, s, t] = F[Math.round(v * (n - 1))],
				a = u * TAU,
				r = R * Math.pow(Math.sin(Math.PI * clamp(0.04 + v * 0.93, 0, 1)), 0.4) * (1 + 0.1 * Math.sin(v * 50 + a * 2)),
				z = 0.5 + 0.35 * Math.abs(Math.sin(v * 9)),
				q = add(p, add(mul(s, Math.cos(a) * r), mul(t, Math.sin(a) * r * z)));
			q[1] = Math.max(q[1], groundAt(q[0], q[2]) + 0.02 + 0.03 * Math.sin(a) + 0.02);
			return q;
		},
		18,
		n - 1,
		{ uv: [0, 0, 1, L / (R * 0.3)], col: [1, 1, 1], v: (u, v) => 0.05 }
	);
}
function nodo() {
	// corallo di macchina: canne corte che spuntano da ogni parte, ognuna con la sua luce
	const b = new Ibr(),
		r = rng(616),
		N = 150;
	b.bolla([0, 0.55, 0], [1.25, 1.2, 1.25], 18, 9, [0.03, 0.045, 0.045]);
	for (let i = 0; i < N; i++) {
		const y = 1 - (1.18 * (i + 0.5)) / N,
			q = Math.sqrt(1 - y * y),
			g = i * 2.399,
			d = nrm([Math.cos(g) * q, y * 1.05 + 0.05, Math.sin(g) * q]),
			o = add([0, 0.5, 0], [d[0] * 1.1, d[1] * 1.1, d[2] * 1.1]),
			l = 0.25 + 0.75 * Math.pow(r(), 2) * (0.5 + y * 0.7) + 0.35 * Math.max(0, pn(d[0] * 2.3, d[2] * 2.3 + y)),
			w = 0.055 + 0.075 * r(),
			c = [[0.05, 0.12, 0.12], [0.1, 0.035, 0.09], [0.035, 0.05, 0.075], [0.13, 0.1, 0.03]][(r() * 4) | 0],
			e = [ACQ, LFUX, ACQ, LUCE][(r() * 4) | 0],
			bend = [(r() - 0.5) * 0.25, 0.12, (r() - 0.5) * 0.25],
			m = add(mad(o, d, l * 0.6), mul(bend, l * 0.5)),
			t = add(mad(o, d, l), mul(bend, l)),
			T = nrm(sub(t, m));
		b.stelo([o, m, t], [w * 1.25, w, w * 1.18], 6, c, { k: 4, e: () => em(e, 5) });
		const s = nrm(crs(T, Math.abs(T[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])),
			v = crs(s, T),
			h = w * 1.02;
		b.quad(add(t, add(mul(s, -h), mul(v, -h))), add(t, add(mul(s, h), mul(v, -h))), add(t, add(mul(s, h), mul(v, h))), add(t, add(mul(s, -h), mul(v, h))), mul(c, 1.6), 3, em(e, 9));
	}
	// radici che si infilano nella sabbia e diventano le righe del labirinto
	for (let i = 0; i < 15; i++) {
		const g = (i / 15) * TAU + r() * 0.3,
			P = [],
			l = 3 + 4.5 * r();
		for (let k = 0; k < 8; k++) {
			const u = k / 7,
				a = g + 0.5 * Math.sin(k * 1.3 + i),
				x = Math.cos(a) * (0.9 + l * u),
				z = Math.sin(a) * (0.9 + l * u);
			P.push([x, (groundAt(MUTA.x + x * 1.35, MUTA.z + z * 1.35) - MUTA.y) / 1.35 + 0.24 * (1 - u) - 0.09 * u + 0.05 * Math.sin(k * 2.2), z]);
		}
		b.stelo(catmull(P, 16), u => 0.085 * (1 - u) + 0.025, 6, [0.03, 0.055, 0.055], { k: 4, e: () => em(i % 3 ? ACQ : LFUX, 6) });
	}
	return b;
}
function buildMuta() {
	const { x, z, r: R } = MUTA,
		r = rng(33),
		V = new Vivo(),
		O = new Ibr(),
		T = new Telo(),
		A = [];
	MUTA.y = groundAt(x, z);
	const N = 11,
		F = [chelaGrande, zampaGrande, null, cornoGrande, chelaGrande, null, zampaGrande, cornoGrande, chelaGrande, null, cornoGrande];
	for (let i = 0; i < N; i++) {
		const g = (i / N) * TAU + 0.2 * (r() - 0.5) + 0.3,
			q = R * (0.94 + 0.12 * r()),
			px = x + Math.cos(g) * q,
			pz = z + Math.sin(g) * q,
			py = groundAt(px, pz),
			s = 0.92 + 0.42 * r();
		A.push([px, py, pz, g, s]);
		storia.cil.push([px, pz, 0.5 * s, py - 1, py + 3]);
		if (!F[i]) {
			// un ventaglio di penne: da qualunque lato si guardi, una si vede di faccia
			for (let j = 0; j < 4; j++) {
				const k = (j - 1.5) * 0.75;
				piumaGrande(O, [px - Math.sin(g) * k, py, pz + Math.cos(g) * k], Math.PI / 2 - g + (j - 1.5) * 0.62 + 0.3 * (r() - 0.5), 0.22 * (j - 1.5) * (j % 2 ? 1 : 0.6), (j === 1 || j === 2 ? 4.4 : 3.2) * s, i * 7 + j);
			}
			continue;
		}
		const o = V.p.length / 3;
		F[i](V, i * 17 + 3);
		const m = new THREE.Matrix4()
				.makeRotationFromEuler(new THREE.Euler(-0.16 - 0.16 * r(), Math.PI / 2 - g + (r() - 0.5) * 0.9, 0.34 * (r() - 0.5), 'YXZ'))
				.scale(new THREE.Vector3(s, s, s))
				.setPosition(px, py, pz),
			v = new THREE.Vector3();
		for (let k = o * 3; k < V.p.length; k += 3) {
			v.set(V.p[k], V.p[k + 1], V.p[k + 2]).applyMatrix4(m);
			V.p[k] = v.x;
			V.p[k + 1] = v.y;
			V.p[k + 2] = v.z;
		}
	}
	const at = (i, h, k = 1) => [lerp(x, A[i][0], k), A[i][1] + h * A[i][4], lerp(z, A[i][2], k)];
	mudaSerpente(T, [at(0, 0.1, 1.35), at(0, 2.5, 1.1), at(0, 3.0, 1.0), add(mix3(at(0, 0, 1), at(1, 0, 1), 0.5), [0, 1.35, 0]), at(1, 3.1, 1.0), at(1, 1.6, 0.86), at(1, 0.15, 0.7), at(2, 0.12, 0.55), at(3, 0.1, 0.66), at(4, 0.1, 0.5)], 0.42);
	const g = V.geometry(),
		tutto = g.userData.tutto;
	g.setDrawRange(0, tutto);
	const m = new THREE.Mesh(g, vivoMat());
	m.matrixAutoUpdate = false;
	g.computeBoundingSphere();
	world.scene.add(m);
	{
		// l'ombra usa la versione leggera gia pronta in coda all'indice
		const q = new THREE.BufferGeometry(),
			o = new THREE.Mesh(q, depthMat);
		q.setAttribute('position', g.attributes.position);
		q.setIndex(new THREE.BufferAttribute(g.index.array.slice(tutto), 1));
		q.boundingSphere = g.boundingSphere;
		o.visible = false;
		o.userData = { st: true, near: true };
		world.scene.add(o);
		// da lontano la versione leggera, da molto lontano una sagoma
		const f = new THREE.BufferGeometry();
		for (const k in g.attributes) f.setAttribute(k, g.attributes[k]);
		f.setIndex(q.index);
		f.boundingSphere = g.boundingSphere;
		const w = new THREE.Mesh(lite(f, 0.3), m.material);
		w.matrixAutoUpdate = false;
		world.scene.add(w);
		MUTA.arti = d => {
			g.setDrawRange(d > 62 ? tutto : 0, d > 62 ? g.index.count - tutto : tutto);
			m.visible = d <= 240;
			w.visible = d > 240;
		};
	}
	pianta3(O, { st: 1, cella: 0.12, mat: vivaMat({ sw: 1, ink: 0 }) });
	const p = new THREE.Mesh(T.geo(), pelleMat());
	p.matrixAutoUpdate = false;
	p.userData = { st: true, near: true };
	world.scene.add(p);
	// il nodo ha luce sua anche di giorno
	MUTA.gl = { value: 0.5 };
	const nm = vivaMat({ ink: 0.012, trama: 2.4 });
	nm.uniforms.uGl = MUTA.gl;
	MUTA.nodo = pianta3(nodo(), { at: [x, MUTA.y, z], s: 1.35, mat: nm, st: 1, cella: 0.12 });
	daLontano(MUTA.nodo, [0.3, 0.7, 1.5], [45, 150, 380]);
	MUTA.luce = { p: [x, MUTA.y + 1.6, z], c: [0.1, 0.9, 0.75], r: 13, on: 0.4 };
	world.lights.push(MUTA.luce);
	storia.cil.push([x, z, 2.2, MUTA.y - 1, MUTA.y + 2.6]);
	// un braccio bianco, piantato a mano: e quello che manca all'Antenato
	const B = new Nat(),
		bx = x + 3.9,
		bz = z + 2.7,
		by = groundAt(bx, bz);
	B.loft([[0, -0.2, 0], [0.01, 0.22, 0.02], [0.05, 0.46, 0.05]], [0.052, 0.042, 0.028], undefined, { n: 14, m: 12, up: [0, 0, 1], col: [0.64, 0.6, 0.53], gl: 0.72 });
	manoDi(B, [0.05, 0.45, 0.05], nrm([0.12, 1, 0.1]), nrm([-0.5, 0.1, 0.8]), [0.64, 0.6, 0.53], 0.95);
	piazza(B.geometry(), natMat({ bump: 420 }), { at: [bx, by, bz], giro: 0.6 });
	MUTA.braccio = [bx, by + 0.5, bz];
}
storia.prima.push(buildMuta);
storia.passo.push((dt, t) => {
	const n = U.uNight.value;
	MUTA.arti(Math.hypot(cam.position.x - MUTA.x, cam.position.z - MUTA.z));
	MUTA.gl.value = lerp(0.2, 1, n) * (0.82 + 0.18 * Math.sin(t * 1.1));
	MUTA.luce.on = lerp(0.25, 1.1, n) * (0.85 + 0.15 * Math.sin(t * 1.1));
});
