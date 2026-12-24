'use strict';
// Quello che il deserto lascia in giro: sassi, arbusti secchi, ciuffi, ossa (natura, realistici) e rottami (tecnologia, disegnati).
// Il posto di ogni cosa nasce da un numero fisso, quindi e sempre lo stesso; si disegna solo quello che sta attorno al ragazzo.

const PROP_VS = `attribute vec4 aC;varying vec3 vW,vN;varying vec4 vC;varying float vH;uniform float uR,uT,uSway;uniform vec3 uP;
#include <common>
void main(){vec3 o=instanceMatrix[3].xyz;float k=smoothstep(uR,uR*.80,distance(o.xz,uP.xz));vec3 p=position;
 float b=uSway*p.y*p.y;p.x+=b*(sin(uT*1.6+o.x)+.5*sin(uT*3.7+o.z));p.z+=b*(1.1+.8*sin(uT*1.1+o.z*.7));
 vec4 w=instanceMatrix*vec4(p*k,1.);vW=w.xyz;vH=w.y-o.y;vN=mat3(instanceMatrix)*normal;vC=aC;vC.rgb*=.80+.30*fract(sin(dot(floor(o.xz*4.),vec2(12.9898,78.233)))*43758.5);gl_Position=projectionMatrix*viewMatrix*w;}`;
const PROP_FS =
	COMMON +
	`varying vec3 vW,vN;varying vec4 vC;varying float vH;uniform sampler2D uGA,uRA;
void main(){
 vec3 n=normalize(vN),V=normalize(uCam-vW);if(!gl_FrontFacing)n=-n;vec3 a=vC.rgb*vC.rgb;
 float sky=texture2D(uGA,(vW.xz+${HALF.toFixed(1)})/${SIZE.toFixed(1)}).r,vis=min(terrVis(vW),shad(vW,n)),nz=nS(vW.xz*2.1+vW.y*1.3).r;
 #ifdef SASSO
 n=normalize(mix(n,normalize(cross(dFdx(vW),dFdy(vW))),.75)); // facce spaccate, non ciottoli
 vec3 an=abs(n);vec2 u=an.y>.6?vW.xz:an.x>an.z?vW.zy:vW.xy;vec3 t=texture2D(uRA,u*.42).rgb;float l=dot(t,vec3(.333))*1.9;a*=mix(1.,l,.85);
 n=normalize(n+(vec3(nS(u.xyy.xy*9.).rg,nS(u*9.).b)-.5)*.35);
 #endif
 // la sabbia copre il piede e si ferma sui piani
 float s=max(smoothstep(.10+.10*nz,.0,vH-.03)*vC.a,smoothstep(.62,.93,n.y+.25*(nz-.5))*.65*vC.a);a=mix(a,mix(vec3(.45,.255,.13),vec3(.64,.41,.225),nz),s);
 float ao=max(sky,.12)*mix(.45,1.,smoothstep(-.02,.28,vH));
 float nl=dot(n,uSun),w=mix(max((nl+.35)/1.35,0.),max(nl,0.),vC.a);
 vec3 c=nal(a)*(uSunC*1.18*w*vis+ambient(n)*1.1*ao);c+=a*uSunC*(1.-vC.a)*.45*pow(max(dot(-V,uSun),0.),3.)*vis;c+=a*lights(vW,n);
 float T=fogT(vW);gl_FragColor=vec4(outc(c*T+fogc(-V)*(1.-T)),0.);
}`;
const depthProp = new THREE.ShaderMaterial({
	uniforms: { uP: U.uP, uT: U.uT, uR: { value: 70 } },
	vertexShader:
		'uniform float uR;uniform vec3 uP;void main(){vec3 o=instanceMatrix[3].xyz;float k=smoothstep(uR,uR*.80,distance(o.xz,uP.xz));gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position*k,1.);}',
	fragmentShader: 'void main(){gl_FragColor=vec4(1.);}',
	side: THREE.DoubleSide
});

// ---------------------------------------------------------------- le forme
function propGeo(b) {
	const g = b.geometry();
	g.deleteAttribute('aU');
	return g;
}
function stoneGeo(sd, fl) {
	// sasso: una sfera scheggiata, piatta sotto
	const b = new Nat(),
		r = rng(sd),
		cut = [...Array(11)].map(() => [nrm([r() - 0.5, r() * 0.9 - 0.25, r() - 0.5]), 0.56 + 0.32 * r()]),
		c = [0.4, 0.19, 0.105],
		d = [0.62, 0.39, 0.24],
		k = r();
	b.ball([0, 0.1, 0], 1, {
		m: 14,
		R: v => {
			let q = mul(v, 1 + 0.22 * pn(v[0] * 1.3 + sd, v[2] * 1.3 + v[1]));
			for (const [n, l] of cut) {
				const e = dot(q, n) - l;
				if (e > 0) q = mad(q, n, -e);
			}
			return [q[0], q[1] * fl, q[2] * (0.72 + 0.3 * k)];
		},
		col: (u, g) => mix3(c, d, clamp(0.5 + 0.9 * pn(u * 5 + sd, g), 0, 1)),
		gl: 1
	});
	return propGeo(b);
}
function twig(b, o, d, l, w, lv, r, col) {
	// ramo secco che si divide
	const n = lv > 1 ? 4 : 3,
		P = [o];
	let g = d;
	for (let i = 1; i < n; i++) {
		P.push(mad(P[i - 1], g, l / (n - 1)));
		g = nrm(add(g, [(r() - 0.5) * 0.7, 0.12 + (r() - 0.5) * 0.5, (r() - 0.5) * 0.7]));
	}
	b.loft(P, [w, lv ? w * 0.6 : 0.0015], undefined, { m: 3, col, cap: false });
	if (lv)
		for (let i = 0; i < (lv > 1 ? 3 : 2); i++)
			twig(
				b,
				P[n - 1 - (i % 2)],
				nrm(add(g, [(r() - 0.5) * 1.7, (r() - 0.35) * 0.9, (r() - 0.5) * 1.7])),
				l * (0.55 + 0.3 * r()),
				w * 0.58,
				lv - 1,
				r,
				col
			);
}
function shrubGeo(sd) {
	const b = new Nat(),
		r = rng(sd);
	for (let i = 0; i < 6; i++) {
		const a = (i / 6) * TAU + r(),
			t = 0.45 + 0.75 * r();
		twig(
			b,
			[Math.cos(a) * 0.05, -0.05, Math.sin(a) * 0.05],
			nrm([Math.cos(a) * t, 0.75, Math.sin(a) * t]),
			0.3 + 0.2 * r(),
			0.017,
			2,
			r,
			u => mix3([0.16, 0.095, 0.05], [0.42, 0.3, 0.17], u)
		);
	}
	return propGeo(b);
}
function tuftGeo(sd) {
	// ciuffo d'erba secca: lame ricurve
	const p = [],
		c = [],
		ix = [],
		r = rng(sd);
	for (let i = 0; i < 34; i++) {
		const a = r() * TAU,
			l = 0.28 + 0.42 * r(),
			t = 0.12 + 0.5 * r(),
			w = 0.007 + 0.006 * r(),
			o = [Math.cos(a) * 0.07 * r(), -0.03, Math.sin(a) * 0.07 * r()],
			s = [-Math.sin(a), 0, Math.cos(a)],
			k = r(),
			b0 = p.length / 3;
		for (let j = 0; j < 4; j++) {
			const u = j / 3,
				q = add(o, [Math.cos(a) * t * l * u * u * 1.6, l * u * (1 - 0.32 * t * u), Math.sin(a) * t * l * u * u * 1.6]),
				h = w * (1 - u * 0.9),
				col = mix3([0.2, 0.125, 0.06], mix3([0.58, 0.44, 0.22], [0.44, 0.36, 0.2], k), 0.25 + 0.75 * u);
			p.push(...mad(q, s, -h), ...mad(q, s, h));
			for (let z = 0; z < 2; z++) c.push(...col.map(v => Math.sqrt(v) * 255), 0);
			if (j < 3) ix.push(b0 + j * 2, b0 + j * 2 + 1, b0 + j * 2 + 3, b0 + j * 2, b0 + j * 2 + 3, b0 + j * 2 + 2);
		}
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3));
	g.setAttribute('aC', new THREE.BufferAttribute(new Uint8Array(c), 4, true));
	g.setIndex(ix);
	g.computeVertexNormals();
	return g;
}
const OSSO = (u, a) => mix3([0.62, 0.53, 0.4], [0.4, 0.3, 0.2], clamp(0.5 + pn(u * 9, a * 1.7) * 1.2, 0, 1));
function carcassGeo() {
	// una carcassa mezza sepolta: vertebre, costole, cranio
	const b = new Nat(),
		o = { m: 7, col: OSSO, gl: 0.6 };
	const sp = u => [Math.sin(u * 2.4) * 0.25, 0.34 + 0.16 * Math.sin(u * Math.PI) - 0.42 * u * u, u * 2.6 - 1.3];
	for (let i = 0; i < 15; i++) {
		const p = sp(i / 14),
			k = 1 - i / 22;
		b.ball(p, [0.062 * k, 0.055 * k, 0.075 * k], { ...o, m: 7 });
		b.loft([add(p, [0, 0.03, 0]), add(p, [0, 0.16 * k, -0.05])], [0.018 * k, 0.006], undefined, { ...o, m: 4 });
	}
	for (let i = 2; i < 10; i++) {
		const p = sp(i / 14),
			k = Math.sin(((i - 0.5) / 10) * Math.PI) * 0.5 + 0.18;
		for (const s of [-1, 1]) {
			if ((i * 7 + s) % 6 === 0) continue;
			b.loft(
				[
					p,
					add(p, [s * k * 0.72, 0.06, -0.05]),
					add(p, [s * k * 1.02, -k * 0.5, -0.1]),
					add(p, [s * k * 0.72, -k * 1.15, -0.13])
				],
				[0.026, 0.023, 0.02, 0.009],
				undefined,
				{ ...o, n: 9, m: 5 }
			);
		}
	}
	const h = sp(-0.1);
	b.loft(
		[add(h, [0, -0.02, 0.12]), add(h, [0, 0.03, -0.06]), add(h, [0, 0, -0.26]), add(h, [0, -0.08, -0.5])],
		[0.07, 0.13, 0.1, 0.045],
		[0.06, 0.1, 0.075, 0.032],
		{ ...o, n: 10, m: 10 }
	);
	for (const s of [-1, 1]) {
		b.loft(
			[add(h, [s * 0.09, 0.06, -0.02]), add(h, [s * 0.26, 0.16, 0.06]), add(h, [s * 0.36, 0.34, 0.02])],
			[0.032, 0.022, 0.003],
			undefined,
			{
				...o,
				n: 7,
				m: 6
			}
		);
		b.ball(add(h, [s * 0.085, 0.045, -0.17]), [0.022, 0.03, 0.034], { m: 6, col: [0.05, 0.035, 0.025], gl: 0 });
	}
	return propGeo(b);
}
function boneGeo() {
	const b = new Nat(),
		o = { m: 7, col: OSSO, gl: 0.7 };
	b.loft(
		[
			[-0.24, 0.02, 0],
			[0, 0.04, 0.02],
			[0.24, 0.03, 0]
		],
		[0.03, 0.02, 0.03],
		undefined,
		{ ...o, n: 8 }
	);
	for (const s of [-1, 1]) for (const z of [-1, 1]) b.ball([s * 0.25, 0.03, z * 0.022], [0.034, 0.03, 0.03], o);
	return propGeo(b);
}
// rottami: pezzi di quello che e caduto dai palazzi
function scrapGeo(k) {
	const t = new Tech(),
		Z = [0, 0, 1];
	if (k === 0) {
		// lastra piegata con le costole
		const a = nrm([0.93, 0.36, 0]),
			n = [-a[1], a[0], 0];
		t.slab(rect(-0.05, -0.5, 0.95, 0.52), [0, 0.02, 0], a, Z, n, 0.05, TEAL, NOEM, 0.04);
		t.slab(
			[
				[-0.85, -0.5],
				[-0.05, -0.5],
				[-0.05, 0.52],
				[-0.6, 0.4]
			],
			[0, 0.03, 0],
			nrm([0.98, -0.1, 0.05]),
			Z,
			nrm([0.1, 0.98, 0]),
			0.05,
			BONE,
			NOEM,
			0.04
		);
		for (const z of [-0.3, 0, 0.3]) t.beam(mad([0, 0.05, z], a, 0.08), mad([0, 0.05, z], a, 0.86), 0.05, 0.05, STEEL);
	} else if (k === 1) {
		// fusto schiacciato
		t.tube([-0.42, 0.24, 0], [0.4, 0.3, 0.1], 0.3, 0.27, 10, BRICK);
		for (const u of [-0.42, -0.02, 0.38])
			t.tube([u - 0.02, 0.27 + u * 0.07, 0.05 + u * 0.12], [u + 0.03, 0.27 + u * 0.07, 0.056 + u * 0.12], 0.325, 0.325, 10, DARK);
		t.tube([0.41, 0.3, 0.1], [0.46, 0.305, 0.106], 0.07, 0.07, 6, YEL);
	} else if (k === 2) {
		// tubo spezzato e cavi
		t.tube([-0.7, 0.05, 0.1], [0.25, 0.16, 0], 0.09, 0.09, 8, BONE);
		t.tube([0.23, 0.157, 0.002], [0.33, 0.17, -0.01], 0.125, 0.125, 8, STEEL);
		t.tube([0.33, 0.17, -0.01], [0.62, 0.36, 0.1], 0.085, 0.08, 8, BONE);
		t.cable(
			[
				[0.6, 0.36, 0.1],
				[0.82, 0.42, 0.22],
				[0.95, 0.06, 0.4],
				[1.3, 0.02, 0.32]
			],
			0.022,
			INK,
			12,
			4
		);
		t.cable(
			[
				[0.6, 0.35, 0.08],
				[0.78, 0.33, 0.0],
				[0.84, 0.04, -0.2],
				[1.1, 0.02, -0.4]
			],
			0.016,
			RED,
			12,
			4
		);
	} else {
		// quadro strappato via dal muro, con le spie morte
		const n = nrm([0.25, 0.9, 0.3]),
			x = nrm(crs(n, Z)),
			z = crs(x, n);
		t.slab(rect(-0.45, -0.32, 0.45, 0.32), [0, 0.1, 0], x, z, n, 0.16, NAVY, NOEM, 0.05);
		t.slab(rect(-0.36, -0.24, 0.1, 0.22), mad([0, 0.1, 0], n, 0.09), x, z, n, 0.03, BONE);
		t.slab(rect(0.16, -0.22, 0.36, 0.2), mad([0, 0.1, 0], n, 0.09), x, z, n, 0.025, DARK);
		for (let i = 0; i < 3; i++)
			t.beam(
				mad(mad([0, 0.1, 0], n, 0.11), x, -0.3),
				mad(mad(mad([0, 0.1, 0], n, 0.11), x, 0.04), z, 0.0001 + i * 0.07 - 0.1),
				0.02,
				0.012,
				INK
			);
		t.cable([mad([0, 0.12, 0], x, 0.45), [0.62, 0.1, 0.1], [0.8, 0.02, -0.12]], 0.02, INK, 8, 4);
	}
	return t.geometry();
}

// ---------------------------------------------------------------- dove stanno
const props = { K: [], cells: new Map(), at: [1e9, 1e9], B: 32, R: 72 };
function buildProps() {
	const nat = (g, sway, stone) => ({
			g,
			m: new THREE.ShaderMaterial({
				vertexShader: PROP_VS,
				fragmentShader: PROP_FS,
				side: stone ? THREE.FrontSide : THREE.DoubleSide,
				defines: stone ? { SASSO: 1 } : {},
				uniforms: { ...U, uR: { value: props.R }, uSway: { value: sway } }
			})
		}),
		st = nat(null, 0, true).m,
		sh = nat(null, 0.1).m,
		tu = nat(null, 0.32).m,
		bo = nat(null, 0).m,
		tk = toonMat({ col: 0, line: 0.016, det: 2.6 });
	const add_ = (g, m, max) => {
		const q = new THREE.InstancedMesh(g, m, max);
		q.count = 0;
		q.frustumCulled = false;
		q.matrixAutoUpdate = false;
		q.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
		q.userData.inst = true;
		world.scene.add(q);
		props.K.push(q);
	};
	for (let i = 0; i < 3; i++) add_(stoneGeo(41 + i * 13, [0.62, 0.45, 0.8][i]), st, 340);
	add_(shrubGeo(5), sh, 60);
	add_(shrubGeo(19), sh, 60);
	add_(tuftGeo(8), tu, 160);
	add_(carcassGeo(), bo, 10);
	add_(boneGeo(), bo, 30);
	for (let i = 0; i < 4; i++) add_(scrapGeo(i), tk, 50);
}
function propFree(x, y, z) {
	// niente dentro i palazzi, sulle rampe, nell'acqua, nella roccia
	if (Math.hypot(x - POOL[0], z - POOL[1]) < POOL[2] * 1.7 || Math.hypot(x - START[0], z - START[1]) < 3) return false;
	for (const b of blds) {
		if (farB(b, x, z, 3)) continue;
		const p = b.L(x, y, z);
		if (b.inside(p[0], p[2])) return false;
		for (const s of b.pl) if (inPoly(s.P, p[0], p[2]) && Math.abs(s.a * p[0] + s.b * p[2] + s.c - p[1]) < 2.4) return false;
	}
	const q = [x, y + 0.5, z];
	rockPush(q, 0.45);
	return Math.hypot(q[0] - x, q[2] - z) < 0.01 && rockDown(x, y + 30, z, { y: y + 0.25 }).k !== 'roccia';
}
function propCell(i, j) {
	// contenuto di un riquadro, sempre uguale: [forma, x, y, z, giro, misura, inclinazione]
	const o = [],
		r = rng(i * 73856093 + j * 19349663),
		B = props.B;
	const put = (k, x, z, s, sink = 0) => {
		if (Math.max(Math.abs(x), Math.abs(z)) > EDGE - 30) return;
		const y = groundAt(x, z);
		if (!propFree(x, y, z)) return;
		const n = groundN(x, z);
		if (n[1] < 0.8) return;
		o.push([k, x, y - sink * s, z, r() * TAU, s, n]);
	};
	const cx = (i + 0.5) * B,
		cz = (j + 0.5) * B,
		stony = pn(cx / 90 + 5, cz / 90),
		green = pn(cx / 70 + 41, cz / 70 + 13),
		rk = GA[gaAt(cx, cz)] < 250 || ROCKS.some(q => q.k !== 't5' && Math.hypot(q.x - cx, q.z - cz) < q.r * 1.5 + 16),
		bl = BUILDS.some(b => Math.hypot(b.x - cx, b.z - cz) < b.r * 1.5 + 22);
	const X = () => (i + r()) * B,
		Zz = () => (j + r()) * B;
	// gruppi di sassi: uno grande e i suoi frammenti attorno
	for (let n = 0; n < (rk ? 8 : stony > 0.02 ? 6 : 3); n++) {
		const x = X(),
			z = Zz(),
			s = (0.11 + 0.44 * Math.pow(r(), 2.4)) * (rk ? 1.5 : 1);
		put((r() * 3) | 0, x, z, s, 0.18);
		for (let q = 0; q < 3 + 9 * r(); q++) {
			const a = r() * TAU,
				d = s * (1.2 + 5 * r() * r());
			put((r() * 3) | 0, x + Math.cos(a) * d, z + Math.sin(a) * d, s * (0.12 + 0.34 * r()), 0.1);
		}
	}
	const dark = GA[gaAt(cx, cz)] < 130;
	for (let n = 0; n < (dark ? 0 : green > 0.02 ? 4 : r() < 0.6 ? 1 : 0); n++) {
		const x = X(),
			z = Zz();
		put(3 + ((r() * 2) | 0), x, z, 0.75 + 0.7 * r());
		for (let q = 0; q < 1 + 4 * r(); q++) put(5, x + (r() - 0.5) * 5, z + (r() - 0.5) * 5, 0.6 + 0.6 * r());
	}
	if (r() < 0.045 && !bl) put(6, X(), Zz(), 0.9 + 0.8 * r(), 0.12);
	if (r() < 0.16) put(7, X(), Zz(), 0.7 + 0.7 * r());
	for (let n = 0; n < (bl ? 5 : r() < 0.2 ? 1 : 0); n++) put(8 + ((r() * 4) | 0), X(), Zz(), 0.7 + 0.8 * r(), 0.16);
	return o;
}
const _pq = new THREE.Quaternion(),
	_ps = new THREE.Vector3();
function stepProps() {
	const { B, R, K, cells, at } = props,
		x = cam.position.x,
		z = cam.position.z;
	if (Math.hypot(x - at[0], z - at[1]) < 5) return;
	at[0] = x;
	at[1] = z;
	const lim = gfx.alta ? 1 : 0.55,
		L = [];
	for (let j = Math.floor((z - R) / B); j <= Math.floor((z + R) / B); j++)
		for (let i = Math.floor((x - R) / B); i <= Math.floor((x + R) / B); i++) {
			const key = i * 1000 + j;
			let c = cells.get(key);
			if (!c) cells.set(key, (c = propCell(i, j)));
			c.forEach((o, q) => {
				const d = Math.hypot(o[1] - x, o[3] - z);
				if (d < R + 6 && !(lim < 1 && q % 9 >= 5) && !(o[5] < 0.09 && d > 30)) L.push([d, o]);
			});
		}
	L.sort((a, b) => a[0] - b[0]); // i vicini per primi: solo loro fanno ombra
	for (const k of K) k.count = k.userData.near = 0;
	for (const [d, [k, px, py, pz, a, s, n]] of L) {
		const m = K[k];
		if (m.count >= m.instanceMatrix.count) continue;
		_q.setFromUnitVectors(UP, _v.set(n[0] * 0.8, n[1], n[2] * 0.8).normalize());
		_pq.setFromAxisAngle(UP, a);
		_pm.compose(_v.set(px, py, pz), _q.multiply(_pq), _ps.setScalar(s));
		m.setMatrixAt(m.count++, _pm);
		if (d < 34) m.userData.near = m.count;
	}
	for (const k of K) {
		k.visible = k.count > 0;
		k.instanceMatrix.needsUpdate = true;
	}
}

// ---------------------------------------------------------------- trombe di sabbia: due colonne lontane che attraversano il deserto di giorno. Solo da vedere
const whirl = [];
function buildWhirls() {
	const g = new THREE.CylinderGeometry(1, 0.22, 1, 22, 16, true);
	g.translate(0, 0.5, 0);
	for (let i = 0; i < 2; i++) {
		const u = { ...U, uA: { value: 0 }, uS: { value: i * 40 } },
			m = new THREE.Mesh(
				g,
				new THREE.ShaderMaterial({
					transparent: true,
					depthWrite: false,
					side: THREE.DoubleSide,
					...KEEPA,
					uniforms: u,
					vertexShader:
						'uniform float uT,uS;varying vec3 vW,vN;varying vec2 vU;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);float h=uv.y;w.x+=sin(uT*.35+h*3.1+uS)*7.*h+sin(uT*.9+h*7.)*1.6*h;w.z+=cos(uT*.31+h*2.7+uS)*7.*h;vW=w.xyz;vN=normalize(mat3(modelMatrix)*vec3(normal.x,0.,normal.z));gl_Position=projectionMatrix*viewMatrix*w;}',
					fragmentShader:
						COMMON +
						`varying vec3 vW,vN;varying vec2 vU;uniform float uA,uS;void main(){vec3 V=normalize(uCam-vW);float f=pow(abs(dot(normalize(vN),V)),1.6);
 vec2 q=vec2(vU.x*9.+vU.y*2.5-uT*.55+uS,vU.y*7.-uT*.5);float n=vnoise(q)*.65+vnoise(q*2.6+4.)*.35;float a=f*smoothstep(.22,.75,n)*smoothstep(1.,.45,vU.y)*mix(1.,.75,vU.y)*smoothstep(0.,.04,vU.y)*uA;
 vec3 c=nal(vec3(.56,.365,.215))*(uSunC*(.40+.35*n+.6*pow(max(dot(-V,uSun),0.),4.))+uAmbA*.8+uAmbS*.3);float T=fogT(vW);gl_FragColor=vec4(outc(c*T+fogc(-V)*(1.-T)),a*.88);}`.replace(
							/vnoise\(([^()]+)\)/g,
							'nS($1).r'
						)
				})
			);
		m.frustumCulled = false;
		m.renderOrder = 45;
		m.matrixAutoUpdate = false;
		m.visible = false;
		world.scene.add(m);
		whirl.push({ m, u, t: i ? -60 : 0, L: 0 });
	}
}
function stepWhirls(dt) {
	const day = sst(6, 16, clock.el);
	for (const w of whirl) {
		w.t += dt;
		if (w.t > w.L) {
			// ricomincia altrove, mai addosso al ragazzo
			const a = Math.random() * TAU,
				d = 170 + 190 * Math.random();
			w.L = 45 + 40 * Math.random();
			w.t = 0;
			w.x = clamp(hero.pos.x + Math.cos(a) * d, -720, 720);
			w.z = clamp(hero.pos.z + Math.sin(a) * d, -720, 720);
			w.h = 55 + 50 * Math.random();
			w.r = 7 + 6 * Math.random();
			w.ok = w.t < 0 || !blds.some(b => Math.hypot(b.d.x - w.x, b.d.z - w.z) < b.d.r * 2 + 60);
		}
		const k =
			w.t < 0 || !w.ok
				? 0
				: sst(0, 9, w.t) * sst(w.L, w.L - 9, w.t) * day * sst(45, 95, Math.hypot(w.x - hero.pos.x, w.z - hero.pos.z));
		w.u.uA.value = k;
		w.m.visible = k > 0.01 && !arm.on;
		if (!w.m.visible) continue;
		w.x += WIND[0] * 1.3 * dt;
		w.z += WIND[2] * 1.3 * dt;
		w.m.matrix.makeScale(w.r, w.h, w.r).setPosition(w.x, groundAt(w.x, w.z) - 1, w.z);
		w.m.matrixWorld.copy(w.m.matrix);
	}
}

// ---------------------------------------------------------------- creste: il vento strappa la sabbia dal filo delle dune
const crest = { n: 0 };
function stepCrests(dt) {
	if (arm.on) return;
	const gust = 0.55 + 0.45 * Math.sin(game.t * 0.37) * Math.sin(game.t * 0.11 + 1); // il vento va a folate
	crest.n = Math.min(crest.n + dt * 330 * gust, 16); // tentativi: uno su sette trova una cresta
	while (crest.n > 1) {
		crest.n--;
		// un punto a caso davanti a chi guarda, poi si sale controvento fino al filo piu vicino
		const a = Math.atan2(cam.position.x - camS.tgt.x, cam.position.z - camS.tgt.z) + Math.PI + (Math.random() - 0.5) * 1.9,
			r = 9 + 115 * Math.pow(Math.random(), 0.75);
		let x = cam.position.x + Math.sin(a) * r,
			z = cam.position.z + Math.cos(a) * r,
			y = groundAt(x, z);
		for (let i = 0; i < 9; i++) {
			const X = x - WN[0] * 1.6,
				Z = z - WN[2] * 1.6,
				Y = groundAt(X, Z);
			if (Y <= y) break;
			x = X;
			z = Z;
			y = Y;
		}
		const drop = y - groundAt(x + WN[0] * 3, z + WN[2] * 3); // quanto scende di la: solo le creste vere fumano
		if (drop < 0.7 || GA[gaAt(x, z)] < 200) continue;
		const k = sst(0.7, 1.9, drop) * gust;
		puff(
			x + (Math.random() - 0.5) * 2,
			y + 0.05,
			z + (Math.random() - 0.5) * 2,
			WIND[0] * (1.5 + Math.random()),
			0.35 + 0.5 * Math.random(),
			WIND[2] * (1.5 + Math.random()),
			(1 + r * 0.014 + 1.6 * Math.random()) * (0.6 + 0.6 * k),
			1.4 + 1.6 * Math.random(),
			4
		);
	}
}
