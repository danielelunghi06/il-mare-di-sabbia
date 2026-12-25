'use strict';
// La tribu segue la luce. Ai piedi di ogni palazzo riacceso nasce un piccolo campo: un fuoco, un riparo, qualcuno.
// Da quattro palazzi accesi crescono gli orti, da otto ci sono le conche che raccolgono la rugiada.
// Nei palazzi vicini si sposta la gente del campo; in quelli lontani arriva altra gente, che ha visto la luce.

const AVA = { A: [], chiave: null, n: -1, prima: [], finto: null, strani: [] },
	// dove sta il fuoco di ogni palazzo (stesso ordine di BUILDS): sabbia piana, libera, lontana dalle bestie
	POSTI_A = [
		[44, 522],
		[-81, 475.8],
		[148.6, 358.5],
		[-9.2, 226.5],
		[226.7, 151.9],
		[-180.3, -40.8],
		[152.5, -147.4],
		[-318.7, -224.8],
		[391.7, -94.2],
		[-134.4, -532.5],
		[172, -567]
	],
	BIANCO_ = [0.66, 0.62, 0.54];
// chi del campo si sposta e dove: indice nella gente del campo, palazzo, posto accanto al fuoco, parole
const TRASLOCHI = [
	[5, 0, [1.7, -1.5], 'La donna della tenda', ['La luce resta accesa tutta la notte. I bambini non hanno più paura del buio.', 'Ho trovato un letto. Ci dormiva la sabbia.']],
	[3, 0, [-1.35, 0.5], 'La bambina', ['Adesso dormo con gli occhi chiusi.']],
	[4, 1, [1.6, 1.3], 'La guardia', ['Da qui si vede tutto, anche il nostro vecchio fuoco.', 'Le bestie girano al largo. La luce la conoscono.']],
	[1, 3, [-1.4, 0.45], 'Il cacciatore', ["L'agave ha rotto il tetto per vedere il cielo. Noi siamo entrati per non vederlo più."]],
	[2, 3, [1.2, 0.75], 'Il bambino con la faccia rossa', ['Ho messo la mano sul muro. Con tutte le dita.']]
];
// chi arriva da fuori: palazzo, in piedi o seduto, parole
const STRANIERI = [
	[2, 1, ['Credevamo di essere gli ultimi.', 'Abbiamo visto una luce dove non ce n\'era mai stata. Abbiamo camminato nove notti.']],
	[4, 0, ['Anche noi abbiamo una parete. La vostra luna è rotta come la nostra.']],
	[5, 1, ['Le nostre parole non sono le vostre. Il fuoco è lo stesso.']],
	[6, 0, ['Da lassù si contano i fuochi. Ieri erano meno.']],
	[7, 1, ['Qui dentro dormono dei gusci. Non li abbiamo svegliati.']],
	[8, 0, ['La rampa gira e gira. I bambini ci corrono tutto il giorno.']],
	[9, 1, ["Oltre l'anello si sente un rumore come di pioggia. Nessuno di noi ha mai visto la pioggia."]],
	[10, 0, ['Voi passerete di là. Noi teniamo accesa la luce, così sapete tornare.']]
];

// copia una pianta gia fatta (la geometria del prato) dentro un'altra forma, girata e scalata
function trapianta(V, q, at, yaw, s) {
	const c = Math.cos(yaw),
		n = Math.sin(yaw),
		o = V.m,
		{ position: p, aN, aC, aE, aQ, aP } = q.attributes,
		R = (a, i, k) => [(a[i] * c + a[i + 2] * n) * k, a[i + 1] * k, (a[i + 2] * c - a[i] * n) * k];
	for (let i = 0; i < p.count; i++) {
		const j = i * 4,
			w = aP.array[j + 3], // 0 fermo, 1 pannello che segue la luce, da 2 in su petalo incernierato
			gira = w > 0.5 && w < 1.5,
			C = aC.array,
			E = aE.array,
			N = gira ? [aN.array[j], aN.array[j + 1], aN.array[j + 2]] : R(aN.array, j, 1),
			v = gira ? [p.array[i * 3] * s, p.array[i * 3 + 1] * s, p.array[i * 3 + 2] * s] : R(p.array, i * 3, s);
		V.v(
			w > 0.5 ? v : add(v, at),
			mul(N, 1 / 127),
			[0, 1, 2].map(k => sq(C[j + k] / 255)),
			C[j + 3] / 32,
			[...aQ.array.subarray(j, j + 4)],
			[E[j] / 255, E[j + 1] / 255, E[j + 2] / 255, E[j + 3] / 16],
			w > 0.5 ? [...add(R(aP.array, j, s), at), w] : null,
			(aN.array[j + 3] / 127) * s
		);
	}
	for (const i of q.index.array) V.i.push(i + o);
}
function giara(B, p, s, c) {
	B.loft([p, add(p, [0, s * 0.5, 0]), add(p, [0, s * 1.4, 0]), add(p, [0, s * 2, 0]), add(p, [0, s * 2.3, 0])], [s * 0.6, s, s * 1.02, s * 0.5, s * 0.58], undefined, { n: 12, m: 14, up: [0, 0, 1], col: (u, a) => (Math.abs(u - 0.5) < 0.06 ? mul(GESSO_, 0.8) : c), gl: 0.35 });
}
// l'acqua: ferma, scura al centro, ci si specchia il cielo
const acquaMat = () =>
	new THREE.ShaderMaterial({
		uniforms: U,
		vertexShader: 'varying vec3 vW;varying vec2 vU;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vU=uv;gl_Position=projectionMatrix*viewMatrix*w;}',
		fragmentShader:
			COMMON +
			`varying vec3 vW;varying vec2 vU;void main(){vec3 V=normalize(uCam-vW);vec2 p=vW.xz;float g=length(vU-.5)*2.;
 vec2 o=vec2(sin(p.x*9.+uT*1.3)+sin(p.y*13.-uT*1.7),sin(p.y*10.+uT*1.1)+sin(p.x*12.-uT*1.9))*.012;vec3 n=normalize(vec3(o.x,1.,o.y)),R=reflect(-V,n);
 vec3 s=mix(fogc(R),uAmbS*.85+uAmbA*.5,smoothstep(0.,.55,R.y))+uSunC*pow(max(dot(R,uSun),0.),220.)*9.;float f=.10+.90*pow(1.-max(dot(n,V),0.),3.);
 vec3 c=mix(vec3(.035,.085,.075)*(uSunC*.5+uAmbS)+vec3(.02),s,f)+vec3(.35,.5,.45)*lights(vW,n)*.35;c*=mix(1.,.75,smoothstep(.75,1.,g));float T=fogT(vW);gl_FragColor=vec4(outc(c*T+fogc(-V)*(1.-T)),0.);}`
	});

// ---------------------------------------------------------------- si costruisce solo quando serve
function costruisci(i, strato) {
	const [X, Z] = POSTI_A[i],
		b = blds[i],
		yaw = Math.atan2(X - b.d.x, Z - b.d.z), // dal palazzo verso fuori
		s = Math.sin(yaw),
		c = Math.cos(yaw),
		r = rng(900 + i * 7 + strato),
		nostri = i < 2 || i === 3,
		P = (u, h, v) => {
			const x = X + u * c + v * s,
				z = Z - u * s + v * c;
			return [x, groundAt(x, z) + h, z];
		},
		T = new Telo(),
		B = new Nat(),
		V = new Ibr(),
		n0 = world.scene.children.length,
		cil = storia.cil.length,
		seg = storia.seg.length,
		urto = (u, v, q, h) => {
			const p = P(u, 0, v);
			storia.cil.push([p[0], p[2], q, p[1] - 1, p[1] + h]);
		},
		piante = (crescita.mat ??= vivaMat({ sw: 1, ink: 0.022, trama: 0.35 }));
	if (strato === 1) {
		// ---- il fuoco
		for (let k = 0; k < 10; k++) {
			const a = (k / 10) * TAU + r() * 0.2;
			B.ball(P(Math.cos(a) * 0.56, 0.05, Math.sin(a) * 0.56), [0.12 + 0.04 * r(), 0.09 + 0.04 * r(), 0.11], { m: 8, col: mul([0.3, 0.23, 0.17], 0.8 + 0.5 * r()) });
		}
		for (let k = 0; k < 6; k++) {
			const a = k * 2.3;
			B.loft([P(Math.cos(a) * 0.42, 0.03, Math.sin(a) * 0.42), P(Math.cos(a) * 0.05, 0.38, Math.sin(a) * 0.05)], [0.05, 0.03], undefined, { n: 4, m: 7, up: [0, 0, 1], col: [0.05, 0.035, 0.028] });
		}
		urto(0, 0, 0.6, 0.7);
		// ---- il riparo: un telo tirato tra due pali e la sabbia
		const L = 1.95 + 0.25 * r(),
			W = nostri ? [0.98, 0.9, 0.82] : [1, 1, 1],
			uv = nostri ? [[0, 1, 0.62, 0.46], [0.2, 0.58, 1, 0.12], [0.36, 1, 1, 0.52]][i % 3] : [[8.2, 0.6, 9, 0.12], [8, 0.62, 8.8, 0.2], [8.4, 0.98, 9, 0.5]][i % 3]; // da 8 in su: scolorita
		T.falda(
			(u, t) => {
				const q = lerp(-0.12, 1, t),
					h = lerp(2.12, 0.22, Math.max(q, 0)) + Math.min(q, 0) * 1.9 - 0.2 * Math.sin(u * Math.PI) * Math.sin(clamp(t, 0, 1) * Math.PI) + 0.02 * Math.sin(u * 23 + t * 11);
				return P(lerp(-L, L, u) * (1 + 0.04 * q), h, lerp(-2.5, -5.2, q));
			},
			22,
			14,
			{ uv, col: W, v: (u, t) => (t < 0.1 ? 0.12 : 0.04 * Math.sin(u * Math.PI)) }
		);
		T.falda(
			(u, t) => {
				const v = lerp(-2.55, -5.1, u),
					h = lerp(2.05, 0.24, u);
				return P(-L * (1 + 0.1 * t) - 0.12 * Math.sin(t * 5), h * (1 - t) + 0.02, v + 0.06 * Math.sin(t * 7 + u * 4));
			},
			10,
			10,
			{ uv: nostri ? [0.02, 0.4, 0.5, 0.2] : [8.02, 0.4, 8.5, 0.2], col: mul(W, 0.86), v: (u, t) => 0.05 * t * (1 - u) }
		);
		for (const q of [-1, 1]) {
			B.loft([P(q * L, -0.3, -2.55), P(q * L + 0.04, 1.1, -2.57), P(q * L, 2.28, -2.55)], [0.05, 0.043, 0.032], undefined, { n: 8, m: 7, col: [0.3, 0.2, 0.12] });
			corda(B, P(q * L, 2.18, -2.55), P(q * (L + 0.9), 0.02, -1.1), 0.05);
			urto(q * L, -2.55, 0.12, 2.2);
		}
		{
			const a = P(-L, 0, -5.1),
				e = P(L, 0, -5.1),
				d = P(-L, 0, -2.6);
			storia.seg.push([a[0], a[2], e[0], e[2], a[1] - 1, a[1] + 1.2, 0.1], [a[0], a[2], d[0], d[2], a[1] - 1, a[1] + 1.8, 0.1]);
		}
		// coperte arrotolate e giare
		for (let k = 0; k < 3; k++) B.loft([P(-0.2 + k * 0.1, 0.12 + 0.02 * k, -3.2 - k * 0.42), P(1.1 + k * 0.08, 0.12 + 0.02 * k, -3.25 - k * 0.42)], 0.13, undefined, { n: 8, m: 12, up: [0, 1, 0], col: (u, a) => mul((nostri ? [TERRA_, INDACO2, GREZZO] : [BIANCO_, [0.2, 0.19, 0.18], GREZZO])[(k + (Math.sin(u * 30) > 0.6 ? 1 : 0)) % 3], 0.85) });
		giara(B, P(L - 0.5, 0, -2.0), 0.2, [0.38, 0.17, 0.085]);
		giara(B, P(L - 0.95, 0, -1.85), 0.15, [0.44, 0.23, 0.12]);
		urto(L - 0.6, -1.95, 0.32, 0.5);
		// ---- lo stendardo: la mano per la tribu, l'onda per chi viene da lontano
		const su = 2.9,
			sv = -0.9;
		B.loft([P(su, -0.4, sv), P(su + 0.05, 1.8, sv), P(su, 3.5, sv)], [0.05, 0.042, 0.03], undefined, { n: 10, m: 7, col: [0.26, 0.17, 0.1] });
		B.loft([P(su - 0.52, 3.12, sv), P(su, 3.18, sv), P(su + 0.52, 3.1, sv)], 0.022, undefined, { n: 8, m: 6, up: [0, 0, 1], col: [0.3, 0.2, 0.12] });
		T.falda((u, t) => add(P(su, 0, sv), [(lerp(-0.45, 0.45, u) * (1 - 0.16 * t)) * c + (0.06 * Math.sin(u * 8 + t * 3) * t + 0.05) * s, 3.1 - 1.45 * t, -(lerp(-0.45, 0.45, u) * (1 - 0.16 * t)) * s + (0.06 * Math.sin(u * 8 + t * 3) * t + 0.05) * c]), 9, 14, {
			uv: nostri ? [[0.06, 0.96, 0.27, 0.64], [0.25, 0.99, 0.385, 0.77], [0.63, 0.92, 0.84, 0.6]][i % 3] : [8.525, 0.235, 8.715, 0.01],
			col: nostri ? [1, 0.95, 0.86] : [1, 1, 1],
			v: (u, t) => 0.3 * t * t
		});
		urto(su, sv, 0.14, 3);
		// ---- le luci: vetri della citta infilati su una corda. Di giorno sono pallidi, di notte restituiscono
		const cima = P(su, 3.42, sv);
		for (const [e, g] of [
			[P(-L, 2.26, -2.55), 0.55],
			[P(L, 2.26, -2.55), 0.2],
			[P(1.2, 4.6, -8.5), 0.9]
		]) {
			const C = corda(B, cima, e, g),
				m = Math.round(len(sub(e, cima)) / 0.62);
			for (let k = 1; k < m; k++) {
				const p = add(interp3(C, k / m), [0, -0.03, 0]),
					q = 0.038 + 0.016 * r();
				V.stelo([p, add(p, [0, -q, 0]), add(p, [0, -q * 2.4, 0]), add(p, [0, -q * 3.2, 0])], [0.008, q * 0.8, q, 0.01], 6, [0.93, 0.72, 0.36], { k: 1, e: () => em(k % 4 === 2 ? LFUX : LUCE, 9) });
			}
		}
	} else if (strato === 2) {
		// ---- l'orto: gomme d'auto piene di terra, piante che danno da mangiare e piante che danno luce
		const specie = (AVA.specie ??= [ginestra(1), notturno(1), soffione(1)]),
			G = [
				[3.8, 0.7],
				[4.9, 1.5],
				[3.9, 2.1],
				[5.1, 2.9],
				[4.2, 3.6]
			];
		G.forEach(([u, v], k) => {
			const R = 0.35 + 0.05 * r(),
				q = P(u, 0.06, v),
				K = [];
			for (let j = 0; j <= 17; j++) K.push(add(q, [Math.cos((j / 16) * TAU) * R, 0, Math.sin((j / 16) * TAU) * R])); // un passo in piu: la giunta si chiude
			B.loft(K, 0.125, 0.12, { n: 18, m: 9, up: [0, 1, 0], cap: false, col: (w, a) => mul([0.1, 0.086, 0.075], 0.8 + 0.5 * pn(w * 20, a * 2)), gl: 0.05 });
			B.ball(add(q, [0, 0.01, 0]), [R, 0.1, R], { m: 12, col: [0.13, 0.075, 0.045] });
			const p = add(q, [0, 0.06, 0]);
			if (k % 2) trapianta(V, specie[(k >> 1) % 3], p, r() * 6, 0.85 + 0.3 * r());
			else {
				for (let j = 0; j < 5; j++) fronda(V, add(p, [0.2 * Math.cos(j * 1.4), 0.24 + 0.09 * j, 0.2 * Math.sin(j * 1.4)]), nrm([Math.cos(j * 1.4), 0.55, Math.sin(j * 1.4)]), 0.34 + 0.08 * r(), r() * 6, verde(r), 0.02);
				for (let j = 0; j < 4; j++) B.ball(add(p, [0.24 * Math.cos(j * 1.7 + 0.5), 0.2 + 0.1 * j, 0.24 * Math.sin(j * 1.7 + 0.5)]), 0.036, { m: 7, col: [0.5, 0.05, 0.04], gl: 0.6 });
			}
			urto(u, v, R + 0.12, 0.35);
		});
		// zucche con il loro tralcio
		for (let k = 0; k < 6; k++) {
			const u = 3.3 + 3 * r(),
				v = 0.2 + 4.6 * r();
			if (G.some(g => Math.hypot(g[0] - u, g[1] - v) < 0.72)) continue;
			const R = 0.13 + 0.09 * r(),
				p = P(u, R * 0.7, v),
				col = [[0.62, 0.24, 0.05], [0.2, 0.3, 0.1], [0.66, 0.42, 0.1]][k % 3];
			B.ball(p, [R * 1.15, R * 0.85, R * 1.15], { m: 14, col, gl: 0.4, R: w => {
				const a = Math.atan2(w[2], w[0]),
					f = 1 - 0.1 * Math.pow(Math.abs(Math.cos(a * 4)), 6);
				return [w[0] * f, w[1], w[2] * f];
			} });
			V.stelo([add(p, [0, R * 0.8, 0]), add(p, [0.05, R * 0.8 + 0.1, 0.04]), P(u + 0.3, 0.05, v + 0.2), P(u + 0.62, 0.03, v + 0.1)], [0.022, 0.014, 0.012, 0.008], 5, VERDE2);
			fronda(V, P(u + 0.35, 0.16, v + 0.2), nrm([0.2, 1, 0.1]), 0.19, r() * 6, verde(r), 0.01);
		}
	} else {
		// ---- l'acqua: una parabola rovesciata raccoglie la rugiada
		const u = -4.1,
			v = 1.1,
			o = P(u, 0.02, v),
			R = 1.22,
			K = [0, 0.05, 0.16, 0.34, 0.52],
			Q = [0.12, 0.5, 0.85, 1.12, R],
			O = [];
		for (let k = 0; k <= 27; k++) O.push(add(o, [Math.cos((k / 26) * TAU) * R, 0.53, Math.sin((k / 26) * TAU) * R]));
		B.loft(O, 0.045, 0.035, { n: 28, m: 7, up: [0, 1, 0], cap: false, col: [0.6, 0.55, 0.47], gl: 0.5 });
		B.loft(K.map(h => add(o, [0, h, 0])), Q, undefined, { n: 14, m: 34, up: [0, 0, 1], cap: false, gl: 0.55, col: (w, a) => mul(mix3([0.62, 0.58, 0.5], [0.34, 0.16, 0.08], sst(0.15, 0.6, pn(w * 9 + 3, a * 2.3) + 0.12)), Math.abs(((a * 6) / Math.PI) % 1) < 0.05 ? 0.7 : 1) });
		for (let k = 0; k < 5; k++) B.ball(add(o, [Math.cos(k * 1.257) * 0.86, 0.04, Math.sin(k * 1.257) * 0.86]), [0.2, 0.15, 0.17], { m: 8, col: [0.3, 0.22, 0.16] });
		const w = new THREE.Mesh((AVA.gA ??= new THREE.CircleGeometry(1, 30).rotateX(-Math.PI / 2)), (AVA.mA ??= acquaMat()));
		w.position.set(o[0], o[1] + 0.475, o[2]);
		w.scale.setScalar(R - 0.02);
		w.updateMatrixWorld();
		w.matrixAutoUpdate = false;
		world.scene.add(w);
		giara(B, P(u + 1.5, 0, v - 0.5), 0.24, [0.36, 0.16, 0.08]);
		giara(B, P(u + 1.45, 0, v + 0.25), 0.18, [0.42, 0.21, 0.11]);
		giara(B, P(u - 0.3, 0, v - 1.6), 0.21, [0.3, 0.14, 0.08]);
		urto(u, v, R + 0.05, 0.55);
		urto(u + 1.5, v - 0.2, 0.42, 0.5);
	}
	const o = { cella: [0.1, 0.34], lod: [0.16, 0.42], dist: [38, 130] };
	if (T.p.length) piazza(T.geo(), CAMPO.stoffa, o);
	if (B.p.length) piazza(B.geometry(), CAMPO.legno, o);
	if (V.p.length) {
		const g = V.geo(),
			m = new THREE.Mesh(g, piante);
		m.matrixAutoUpdate = false;
		g.computeBoundingSphere();
		g.boundingSphere.radius += 0.5;
		world.scene.add(m);
		daLontano(m, (AVA.vuota ??= new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(0), 3)).setIndex([])), 210);
	}
	const S = { o: world.scene.children.slice(n0), cil: storia.cil.splice(cil), seg: storia.seg.splice(seg), su: false };
	world.scene.remove(...S.o);
	return S;
}
function mostraStrato(S, v) {
	if (S.su === v) return;
	S.su = v;
	for (const o of S.o) v ? world.scene.add(o) : world.scene.remove(o);
	if (v) {
		storia.cil.push(...S.cil);
		storia.seg.push(...S.seg);
	} else {
		storia.cil = storia.cil.filter(q => !S.cil.includes(q));
		storia.seg = storia.seg.filter(q => !S.seg.includes(q));
	}
}
// un posto accanto al fuoco, guardando il fuoco
function accanto(i, [u, v]) {
	const [X, Z] = POSTI_A[i],
		b = blds[i],
		a = Math.atan2(X - b.d.x, Z - b.d.z),
		x = X + u * Math.cos(a) + v * Math.sin(a),
		z = Z - u * Math.sin(a) + v * Math.cos(a);
	return [x, z, Math.atan2(X - x, Z - z), [X, groundAt(X, Z) + 0.6, Z]];
}
function straniero(piedi, p) {
	const base = AVA.strani.find(g => g.piedi === piedi);
	let g;
	if (base) {
		// stessa forma, un'altra persona: costa due oggetti in piu e niente memoria
		const [m, t] = [base.m, base.t].map(k => {
			const q = new THREE.Mesh(k.userData.G[2], k.material);
			q.userData = { cast: true, G: k.userData.G };
			q.scale.copy(k.scale);
			world.scene.add(q);
			return q;
		});
		g = { ...base, m, t, cil: [...base.cil], x: 0, z: 0, f: AVA.strani.length * 2.7 };
		CAMPO.gente.push(g);
		storia.cil.push(g.cil);
	} else
		g = piedi
			? persona({ posa: 'in piedi', at: [p[0], p[1]], yaw: 0, c1: BIANCO_, c2: [0.2, 0.19, 0.18], c3: BIANCO_, pelle: CARN[1], sd: 71, testa: { pelle: CARN[1], segni: 'punti', capo: 'turbante', tela: BIANCO_, tela2: [0.24, 0.23, 0.22] } })
			: persona({ posa: 'seduta', at: [p[0], p[1]], yaw: 0, c1: mul(BIANCO_, 0.9), c2: BIANCO_, c3: [0.2, 0.19, 0.18], pelle: CARN[3], scalda: true, sd: 83, testa: { pelle: CARN[3], segni: 'righe', capo: 'velo', tela: BIANCO_, tela2: mul(BIANCO_, 0.7) } });
	g.piedi = piedi;
	AVA.strani.push(g);
	return g;
}
function aggiornaAva(acc, liv) {
	const prima = [...AVA.A.keys()].filter(i => AVA.A[i]?.F.su);
	for (let i = 0; i < POSTI_A.length; i++) {
		const si = acc.includes(i);
		if (si && !AVA.A[i]) {
			const [x, z] = POSTI_A[i],
				y = groundAt(x, z),
				L = { p: [x, y + 0.8, z], c: [1.7, 0.72, 0.22], r: 14, on: 0 },
				fi = [0, 1].map(k => {
					const f = new THREE.Mesh(CAMPO.fiamme[0].geometry, CAMPO.fiamme[k].material);
					f.position.set(x + 0.1 * k, y + 0.03, z - 0.06 * k);
					f.scale.set(0.82 - k * 0.14, 1.12 - k * 0.25, 1);
					f.updateMatrixWorld();
					f.matrixAutoUpdate = false;
					f.renderOrder = 62;
					return f;
				});
			// e un filo di fumo, piu sottile di quello di casa: di giorno la citta abitata si vede cosi
			if (!AVA.gF) {
				AVA.gF = new THREE.PlaneGeometry(0.5, 1, 2, 40).translate(0, 0.5, 0);
				AVA.gF.boundingSphere = new THREE.Sphere(new THREE.Vector3(5, 23, 14), 34);
			}
			const fu = new THREE.Mesh(AVA.gF, CAMPO.fumo.material);
			fu.position.set(x, y, z);
			fu.updateMatrixWorld();
			fu.matrixAutoUpdate = false;
			fu.renderOrder = 46;
			fi.push(fu);
			world.lights.push(L);
			AVA.A[i] = { S: [], L, F: { o: fi, cil: [], seg: [], su: false } };
		}
		const A = AVA.A[i];
		if (!A) continue;
		A.L.on = si ? 1 : 0;
		mostraStrato(A.F, si);
		for (let k = 1; k < 4; k++) {
			const v = si && liv >= k;
			if (v) A.S[k] ??= costruisci(i, k);
			if (A.S[k]) mostraStrato(A.S[k], v);
		}
	}
	// la gente: chi si sposta, chi arriva
	for (const [g, i, q, chi, F] of TRASLOCHI) {
		const G = CAMPO.gente[g],
			si = acc.includes(i);
		sposta(G, si ? accanto(i, q) : G.casa);
		G.voce = si ? (G.fuori ??= { chi, f: () => F }) : null;
	}
	STRANIERI.forEach(([i, piedi, F], k) => {
		const si = acc.includes(i),
			q = piedi ? [1.55, 1.15] : [-1.4, 0.45];
		if (si && !STRANIERI[k].g) {
			const g = (STRANIERI[k].g = straniero(piedi, accanto(i, q)));
			g.voce = { chi: piedi ? 'Uno sconosciuto' : 'Una sconosciuta', f: () => F };
		}
		if (STRANIERI[k].g) sposta(STRANIERI[k].g, si ? accanto(i, q) : null);
	});
	if (mappa.fondo) prima.some(i => !acc.includes(i)) ? (mappa.fondo = null) : fuochiMappa(mappa.fondo, acc.filter(i => !prima.includes(i)));
	const o = AVA.punti.geometry.attributes.aO;
	for (let i = 0; i < o.count; i++) o.array[i] = acc.includes(i) ? 1 : 0;
	o.needsUpdate = true;
	game.force = true;
}
// i fuochi si vedono da lontano: undici punti in una sola chiamata
function buildAva() {
	const g = new THREE.BufferGeometry(),
		P = new Float32Array(POSTI_A.length * 3);
	POSTI_A.forEach(([x, z], i) => P.set([x, groundAt(x, z) + 0.75, z], i * 3));
	g.setAttribute('position', new THREE.BufferAttribute(P, 3));
	g.setAttribute('aO', new THREE.BufferAttribute(new Float32Array(POSTI_A.length), 1));
	const m = (AVA.punti = new THREE.Points(
		g,
		new THREE.ShaderMaterial({
			transparent: true,
			depthWrite: false,
			...ADDB,
			uniforms: U,
			vertexShader: `attribute float aO;uniform float uT,uScr,uNight;varying float vA;void main(){vec4 v=viewMatrix*vec4(position,1.);float d=-v.z;vA=aO*uNight*exp(-d*.0011)*smoothstep(14.,60.,d)*(.86+.14*sin(uT*7.+position.x*3.));gl_Position=projectionMatrix*v;if(vA<.004)gl_Position=vec4(9.,9.,9.,1.);gl_PointSize=clamp(uScr*22./max(d,1.),26.,380.);}`,
			fragmentShader: 'precision highp float;varying float vA;void main(){float r=length(gl_PointCoord-.5)*2.,h=(exp(-r*r*5.)*.30+exp(-r*r*26.)*.45)*smoothstep(1.,.6,r)*vA,k=exp(-r*r*420.)*1.6*vA;gl_FragColor=vec4(vec3(1.,.42,.10)*h+vec3(1.,.74,.36)*k,(h*.35+k)*.6);}'
		})
	));
	m.frustumCulled = false;
	m.matrixAutoUpdate = false;
	m.renderOrder = 61;
	world.scene.add(m);
}
function stepAva(dt, t) {
	const acc = storia.spenta ? [] : items.filter(q => q.t === 'nucleo' && q.got).map(q => q.b.i),
		n = acc.length,
		vero = [...acc];
	if (AVA.finto !== null && !storia.spenta && !acc.includes(AVA.finto)) acc.push(AVA.finto);
	const liv = AVA.finto !== null ? 3 : n >= 8 ? 3 : n >= 4 ? 2 : 1,
		k = acc.sort((a, b) => a - b) + '/' + liv;
	if (k !== AVA.chiave) {
		AVA.chiave = k;
		aggiornaAva(acc, liv);
	}
	if (n !== AVA.n && !storia.spenta) {
		if (n > AVA.n && AVA.n >= 0 && game.on && !game.title) {
			const nuovo = vero.find(i => !AVA.prima.includes(i)),
				altri = i => STRANIERI.some(q => q[0] === i),
				s =
				n === 1
					? "Fuori c'è già un fuoco. Vai a vedere chi è arrivato."
					: n === 4
						? 'Quattro palazzi accesi. Ai loro piedi nascono i primi orti.'
						: n === 8
							? "Otto palazzi accesi. C'è chi raccoglie la rugiada: adesso c'è anche l'acqua."
							: n === 11
								? 'Undici palazzi accesi. La città è di nuovo abitata.'
								: altri(nuovo) && !AVA.prima.some(altri)
									? "Fuori c'è un fuoco. Non è della tribù."
									: null;
			if (s)
				poi(4.8, () => {
					say(s, 5);
					if (voce.c) voce.tamburo(0, 0.6);
				});
		}
		AVA.n = n;
		AVA.prima = vero;
	}
	const buio = Math.max(U.uNight.value, sst(8, -2, clock.el));
	AVA.A.forEach((A, i) => {
		if (!A.F.su) return;
		A.L.on = lerp(0.3, 1, buio) * (0.86 + 0.1 * Math.sin(t * 8.3 + i) + 0.07 * Math.sin(t * 15.1 + i * 2));
		const d = Math.hypot(cam.position.x - POSTI_A[i][0], cam.position.z - POSTI_A[i][1]);
		for (let k = 0; k < 2; k++) A.F.o[k].visible = d < 190;
	});
}
// nel giro dei luoghi: un palazzo come sara quando qualcuno lo riaccende, con il ragazzo accanto al fuoco
function provaAva(i = null) {
	if (AVA.finto === i) return;
	AVA.disfa?.();
	AVA.disfa = null;
	AVA.finto = i;
	if (i === null) return;
	const w = blds[i].tw,
		u = w.mesh.material.uniforms.uPow,
		V = [w.pow, w.powG, u.value, hero.pos.x, hero.pos.y, hero.pos.z, hero.yaw],
		[x, z, yaw] = accanto(i, [-0.35, 2.1]);
	w.pow = w.powG = u.value = 1;
	hero.pos.set(x, groundAt(x, z), z);
	hero.yaw = yaw;
	AVA.disfa = () => {
		[w.pow, w.powG, u.value] = V;
		hero.pos.set(V[3], V[4], V[5]);
		hero.yaw = V[6];
	};
}
storia.prima.push(() => storia.vuoti.push(...POSTI_A.map(([x, z]) => [x, z, 6.6]))); // una radura: niente sassi e niente fiori dove nascera il campo
storia.dopo.push(buildAva);
storia.passo.push(stepAva);
