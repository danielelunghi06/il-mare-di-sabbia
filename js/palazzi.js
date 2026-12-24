'use strict';
// I palazzi: undici, di otto forme, tutti percorribili. Ogni costruttore disegna la forma e insieme
// dichiara dove si cammina (piani e rampe), dove si urta (muri e colonne), le luci, gli ascensori e cosa c'e dentro.

const blds = [],
	items = [];
const STEEL = [0.16, 0.19, 0.26],
	DARK = [0.055, 0.065, 0.09],
	BONE = [0.6, 0.57, 0.5],
	TEAL = [0.07, 0.3, 0.34],
	BRICK = [0.52, 0.13, 0.13],
	NAVY = [0.07, 0.11, 0.2],
	OCRA = [0.72, 0.46, 0.06],
	LILLA = [0.36, 0.22, 0.5];
// cumuli di sabbia dentro i palazzi: stessa sabbia di fuori, stessi colori e stesse increspature
const sandMat = () =>
	blds.sand ||
	(blds.sand = new THREE.ShaderMaterial({
		uniforms: U,
		vertexShader:
			'varying vec3 vW,vN;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}',
		fragmentShader:
			COMMON +
			`varying vec3 vW,vN;uniform sampler2D uGA,uSR;
void main(){vec3 n=normalize(vN),V=normalize(uCam-vW);float dist=length(uCam-vW),near=1.-smoothstep(3.,20.,dist);vec2 p=vW.xz;
 vec4 B=nS(p*.13+7.),G=mix(texture2D(uNoise,vec2(p.x+p.y,vW.y)*88./256.),texture2D(uNoise,p*88./256.),smoothstep(.45,.7,n.y)),r=texture2D(uSR,p/9.);float a=smoothstep(.72,.95,n.y)*.8;vec3 m=normalize(n-vec3((r.r-.5)*a+(G.r-.5)*.34*near,0.,(r.g-.5)*a+(G.g-.5)*.34*near));
 vec3 alb=mix(vec3(.43,.255,.145),vec3(.70,.47,.285),smoothstep(.2,.8,B.r*.6+nS(p*.9).g*.4))*(1.+(r.b-.5)*.4*a)*(1.+(G.b-.5)*.46*near);
 float ao=max(texture2D(uGA,(p+${HALF.toFixed(1)})/${SIZE.toFixed(1)}).r,.12),vis=shad(vW,n);
 vec3 c=nal(alb)*(uSunC*1.18*max(dot(m,uSun),0.)*vis+ambient(m)*1.05*ao)+alb*vec3(1.,.70,.48)*dot(uSunC,vec3(.333))*.16*ao*(1.-ao)*4.*(1.-uNight*.75)+alb*lights(vW,m);
 float T=fogT(vW);gl_FragColor=vec4(outc(c*T+fogc(-V)*(1.-T)),0.);}`
	}));

class Bld {
	constructor(d, i) {
		this.d = d;
		this.i = i;
		this.r = rng((d.sd || i + 1) * 911 + 5);
		this.r2 = rng(i * 77 + 3); // per i particolari aggiunti dopo: cosi la pianta e gli arredi non cambiano
		this.E = new Tech();
		this.I = new Tech();
		this.S = new Nat();
		this.pl = [];
		this.wl = [];
		this.cy = [];
		this.li = [];
		this.lights = [];
		this.its = [];
		this.rad = d.r;
		this.y = groundAt(d.x, d.z);
		const m = (this.m = new THREE.Matrix4()),
			t = d.tilt || [0, 0];
		m.makeRotationFromEuler(new THREE.Euler(t[0], d.yaw, t[1], 'XYZ'));
		m.setPosition(d.x, this.y, d.z);
		this.im = m.clone().invert();
		const e = m.elements;
		this.R = [
			[e[0], e[1], e[2]],
			[e[4], e[5], e[6]],
			[e[8], e[9], e[10]]
		];
		this.col = [
			[TEAL, BONE, NAVY],
			[BRICK, BONE, STEEL],
			[OCRA, NAVY, BONE],
			[LILLA, TEAL, BONE],
			[BONE, BRICK, NAVY]
		][i % 5];
		this.neon = [CYA, MAG, GIA, VIO, ARA][(i * 2 + 1) % 5];
		this.neon2 = [MAG, CYA, VIO, GIA, CYA][(i * 2 + 1) % 5];
	}
	L(x, y, z) {
		const e = this.im.elements;
		return [
			e[0] * x + e[4] * y + e[8] * z + e[12],
			e[1] * x + e[5] * y + e[9] * z + e[13],
			e[2] * x + e[6] * y + e[10] * z + e[14]
		];
	}
	W(x, y, z) {
		const e = this.m.elements;
		return [
			e[0] * x + e[4] * y + e[8] * z + e[12],
			e[1] * x + e[5] * y + e[9] * z + e[13],
			e[2] * x + e[6] * y + e[10] * z + e[14]
		];
	}
	// ---- superfici: poligono convesso [x, z], quota y (o piano inclinato a x + b z + c)
	plane(P, a, b, c) {
		let s = 0;
		for (let i = 0; i < P.length; i++) {
			const u = P[i],
				v = P[(i + 1) % P.length];
			s += u[0] * v[1] - v[0] * u[1];
		}
		this.pl.push({ P: s < 0 ? [...P].reverse() : P, a, b, c });
	}
	deck(P, y, o = {}) {
		const T = o.ext ? this.E : this.I,
			th = o.th || 0.4;
		T.slab(P, [0, y - th / 2, 0], [1, 0, 0], [0, 0, 1], [0, 1, 0], th, o.col || mul(CONC, 0.8 + 0.3 * this.r()));
		if (!o.ghost) this.plane(P, 0, 0, y);
		if (o.rim)
			for (let i = 0; i < P.length; i++) {
				const a = P[i],
					b = P[(i + 1) % P.length];
				T.beam([a[0], y + 0.02, a[1]], [b[0], y + 0.02, b[1]], 0.16, 0.1, INK, em(o.rim, 6));
			}
	}
	rect(x0, z0, x1, z1, y, o) {
		if (x1 - x0 > 0.05 && z1 - z0 > 0.05)
			this.deck(
				[
					[x0, z0],
					[x1, z0],
					[x1, z1],
					[x0, z1]
				],
				y,
				o
			);
	}
	ramp(a, b, w, o = {}) {
		// da a = [x, y, z] a b, larghezza w
		const T = o.ext ? this.E : this.I,
			d = nrm([b[0] - a[0], 0, b[2] - a[2]]),
			s = [(-d[2] * w) / 2, (d[0] * w) / 2],
			P = [
				[a[0] - s[0], a[2] - s[1]],
				[b[0] - s[0], b[2] - s[1]],
				[b[0] + s[0], b[2] + s[1]],
				[a[0] + s[0], a[2] + s[1]]
			],
			L = Math.hypot(b[0] - a[0], b[2] - a[2]),
			g = (b[1] - a[1]) / L;
		this.quadRamp(
			[
				[P[0][0], a[1], P[0][1]],
				[P[1][0], b[1], P[1][1]],
				[P[2][0], b[1], P[2][1]],
				[P[3][0], a[1], P[3][1]]
			],
			T,
			o
		);
		const n = Math.max(2, (L / 1.6) | 0);
		for (let i = 1; i < n; i++) {
			const u = i / n,
				x = lerp(a[0], b[0], u),
				z = lerp(a[2], b[2], u),
				y = lerp(a[1], b[1], u) + 0.03;
			T.beam([x - s[0] * 0.94, y, z - s[1] * 0.94], [x + s[0] * 0.94, y, z + s[1] * 0.94], 0.1, 0.05, INK);
		}
		if (o.rail !== false)
			for (const k of [-1, 1])
				T.beam(
					[a[0] + s[0] * k, a[1] + 0.12, a[2] + s[1] * k],
					[b[0] + s[0] * k, b[1] + 0.12, b[2] + s[1] * k],
					0.18,
					0.26,
					o.rc || STEEL,
					o.glow ? em(o.glow, 5) : NOEM
				);
		return g;
	}
	quadRamp(Q, T, o = {}) {
		// quattro angoli in ordine, quasi complanari
		const n = nrm(crs(sub(Q[1], Q[0]), sub(Q[3], Q[0]))),
			N = n[1] < 0 ? mul(n, -1) : n,
			c = mul(Q.reduce(add, [0, 0, 0]), 0.25),
			th = o.th || 0.35,
			D = Q.map(q => sub(q, [0, th, 0])),
			col = o.col || mul(CONC, 0.9);
		(T || this.I).quad(...Q, col, NOEM, sub(c, [0, 1, 0]));
		(T || this.I).quad(...D, mul(col, 0.8), NOEM, add(c, [0, 1, 0]));
		for (let i = 0; i < 4; i++) (T || this.I).quad(Q[i], Q[(i + 1) % 4], D[(i + 1) % 4], D[i], col, NOEM, sub(c, [0, th / 2, 0]));
		this.plane(
			Q.map(q => [q[0], q[2]]),
			-N[0] / N[1],
			-N[2] / N[1],
			c[1] + (N[0] * c[0] + N[2] * c[2]) / N[1]
		);
	}
	solid(x0, z0, x1, z1, y0, y1) {
		this.wl.push([x0, z0, x1, z1, y0, y1]);
	}
	box(x0, y0, z0, x1, y1, z1, col, e, o = {}) {
		const T = o.ext ? this.E : this.I;
		T.slab(rect(x0, z0, x1, z1), [0, (y0 + y1) / 2, 0], [1, 0, 0], [0, 0, 1], [0, 1, 0], y1 - y0, col, e);
		if (o.solid) {
			this.solid(x0, z0, x1, z0, y0, y1);
			this.solid(x1, z0, x1, z1, y0, y1);
			this.solid(x1, z1, x0, z1, y0, y1);
			this.solid(x0, z1, x0, z0, y0, y1);
			if (o.top)
				this.plane(
					[
						[x0, z0],
						[x1, z0],
						[x1, z1],
						[x0, z1]
					],
					0,
					0,
					y1
				);
		}
	}
	// muro dritto con porte [da, a, altezza]; k: 0 pieno, 1 finestre, 2 vetrata rotta
	wall(x0, z0, x1, z1, y0, y1, o = {}) {
		const T = o.int ? this.I : this.E,
			L = Math.hypot(x1 - x0, z1 - z0),
			d = [(x1 - x0) / L, 0, (z1 - z0) / L],
			up = [0, 1, 0],
			n = [-d[2], 0, d[0]],
			O = [x0, y0, z0],
			H = y1 - y0,
			th = o.th || 0.35,
			col = o.col || this.col[0],
			S = (a, b, c, e, cc, em_) => {
				if (b - a > 0.05 && e - c > 0.05) T.slab(rect(a, c, b, e), O, d, up, n, th, cc || col, em_);
			},
			C = (a, b, c, e) => {
				if (b - a > 0.05) this.solid(x0 + d[0] * a, z0 + d[2] * a, x0 + d[0] * b, z0 + d[2] * b, y0 + c, y0 + e);
			};
		let at = 0;
		for (const [a, b, h] of [...(o.doors || []), [L, L, 0]]) {
			const A = at,
				B = a;
			if (B - A > 0.05) {
				C(A, B, 0, H);
				if (!o.k || H < 2.6) S(A, B, 0, H);
				else {
					const sill = 1.0,
						hd = Math.min(H - 0.5, 4.4),
						m = Math.max(1, Math.round((B - A) / 2.6));
					S(A, B, 0, sill);
					S(A, B, hd, H);
					for (let i = 0; i <= m; i++) {
						const x = lerp(A, B, i / m);
						S(Math.max(A, x - 0.16), Math.min(B, x + 0.16), sill, hd, STEEL);
					}
					for (let i = 0; i < m; i++) {
						const q = this.r(),
							u = lerp(A, B, i / m) + 0.16,
							v = lerp(A, B, (i + 1) / m) - 0.16;
						if (q < (o.k === 2 ? 0.22 : 0.5))
							T.slab(
								rect(u, sill, v, hd),
								O,
								d,
								up,
								n,
								0.06,
								q < 0.16 ? DARK : [0.1, 0.2, 0.26],
								q < 0.16 ? em(this.r() < 0.6 ? this.neon : ARA, 1.5) : NOEM
							);
						else if (q < 0.72) {
							// vetro rotto: resti irregolari in basso e uno che pende dall'alto
							(this.r(), this.r());
							const f = this.r2,
								P = (x, y) => add(O, add(mul(d, x), [0, y, 0])),
								w = v - u,
								H1 = hd - sill,
								G = [0.12, 0.24, 0.3],
								c = lerp(0.3, 0.7, f());
							T.fan(
								[
									P(u, sill),
									P(u + w * c, sill),
									P(u + w * c * 0.92, sill + H1 * (0.1 + 0.2 * f())),
									P(u + w * c * 0.45, sill + H1 * (0.2 + 0.35 * f())),
									P(u, sill + H1 * (0.35 + 0.5 * f()))
								],
								G
							);
							T.fan(
								[
									P(u + w * c, sill),
									P(v, sill),
									P(v, sill + H1 * (0.2 + 0.45 * f())),
									P(u + w * lerp(c, 1, 0.45), sill + H1 * (0.08 + 0.2 * f()))
								],
								G
							);
							if (f() < 0.6)
								T.fan(
									[
										P(v, hd),
										P(v, hd - H1 * (0.2 + 0.3 * f())),
										P(v - w * (0.15 + 0.15 * f()), hd - H1 * 0.12),
										P(v - w * (0.35 + 0.4 * f()), hd)
									],
									G
								);
						}
					}
				}
			}
			if (b > a) {
				if (H - h > 0.1) {
					S(a, b, h, H);
					C(a, b, h, H);
				}
				S(a - 0.22, a, 0, h, INK);
				S(b, b + 0.22, 0, h, INK);
				T.beam(
					add(O, add(mul(d, a), [0, h - 0.06, 0])),
					add(O, add(mul(d, b), [0, h - 0.06, 0])),
					0.2,
					0.12,
					INK,
					em(this.neon, 7)
				);
			}
			at = b;
		}
	}
	col_(x, z, r, y0, y1, o = {}) {
		(o.ext ? this.E : this.I).tube([x, y0, z], [x, y1, z], r, o.r1 || r, o.m || 8, o.col || mul(CONC, 0.9));
		this.cy.push([x, z, r, y0, y1]);
	}
	lamp(x, y, z, c, r = 16, k = 1.6) {
		this.lights.push({ p: this.W(x, y, z), c: mul(c, k), r, b: this });
	}
	// rampa a spirale: raggi, quota, salita per giro
	spiral(r0, r1, y0, y1, rise, o = {}) {
		const sg = o.n || 20,
			a0 = o.a || 0,
			N = Math.round(((y1 - y0) / rise) * sg),
			dir = o.dir || 1,
			p = (k, r) => {
				const a = a0 + ((dir * k) / sg) * TAU;
				return [Math.cos(a) * r, y0 + (rise * k) / sg, Math.sin(a) * r];
			};
		for (let k = 0; k < N; k++) {
			this.quadRamp([p(k, r0), p(k, r1), p(k + 1, r1), p(k + 1, r0)], o.ext ? this.E : this.I, {
				col: k % 5 === 4 ? mul(CONC, 0.62) : o.col || mul(CONC, 0.95),
				th: 0.4
			});
			for (const [r, on] of [
				[r0, o.in],
				[r1, o.out]
			])
				if (on)
					this.I.beam(add(p(k, r), [0, 0.1, 0]), add(p(k + 1, r), [0, 0.1, 0]), 0.16, 0.22, STEEL, k % 2 ? NOEM : em(on, 5));
		}
		return a0 + ((dir * N) / sg) * TAU;
	}
	lift(x, z, r, y0, y1) {
		const l = {
			b: this,
			x,
			z,
			r,
			y0,
			y1,
			y: y0,
			go: 0,
			wait: 0,
			P: [...Array(8)].map((_, i) => [x + Math.cos((i / 8) * TAU + 0.39) * r, z + Math.sin((i / 8) * TAU + 0.39) * r])
		};
		const t = new Tech();
		t.slab(
			l.P.map(p => [p[0] - x, p[1] - z]),
			[0, -0.15, 0],
			[1, 0, 0],
			[0, 0, 1],
			[0, 1, 0],
			0.3,
			YEL
		);
		t.slab(
			l.P.map(p => [(p[0] - x) * 0.72, (p[1] - z) * 0.72]),
			[0, 0.02, 0],
			[1, 0, 0],
			[0, 0, 1],
			[0, 1, 0],
			0.05,
			INK,
			em(this.neon, 6)
		);
		l.g = t.geometry();
		this.li.push(l);
		for (const q of [0, 2, 4, 6]) {
			const [a, b] = l.P[q];
			this.I.beam(
				[x + (a - x) * 1.06, y0, z + (b - z) * 1.06],
				[x + (a - x) * 1.06, y1 + 2.4, z + (b - z) * 1.06],
				0.16,
				0.16,
				STEEL,
				em(this.neon2, 2.2)
			);
		}
	}
	item(t, id, x, y, z) {
		this.its.push({ t, id, x, y, z });
	}
	// ---- arredi
	desk(x, y, z, a, w = 2.4) {
		const c = Math.cos(a),
			s = Math.sin(a),
			X = [c, 0, s],
			Z = [-s, 0, c],
			O = [x, y, z],
			T = this.I;
		T.slab(rect(-w / 2, 0, w / 2, 0.78), O, X, [0, 1, 0], Z, 0.62, this.col[2]);
		T.slab(rect(-w / 2 - 0.06, -0.42, w / 2 + 0.06, 0.42), add(O, [0, 0.82, 0]), X, Z, [0, 1, 0], 0.08, BONE);
		const n = Math.max(1, (w / 1.1) | 0);
		for (let i = 0; i < n; i++) {
			const u = ((i + 0.5) / n) * w - w / 2,
				on = this.r() < 0.75;
			T.slab(
				rect(-0.44, 0, 0.44, 0.56),
				add(O, add(mul(X, u), add(mul(Z, 0.18), [0, 0.92, 0]))),
				X,
				nrm(add([0, 1, 0], mul(Z, 0.16))),
				Z,
				0.06,
				DARK
			);
			T.slab(
				rect(-0.39, 0.05, 0.39, 0.51),
				add(O, add(mul(X, u), add(mul(Z, 0.14), [0, 0.92, 0]))),
				X,
				nrm(add([0, 1, 0], mul(Z, 0.16))),
				Z,
				0.03,
				DARK,
				on ? em([this.neon, this.neon2, CYA][(this.r() * 3) | 0], 2.4) : NOEM
			);
			T.slab(rect(-0.36, -0.1, 0.36, 0.1), add(O, add(mul(X, u), add(mul(Z, -0.2), [0, 0.88, 0]))), X, Z, [0, 1, 0], 0.03, INK);
		}
		this.solid(x - (c * w) / 2, z - (s * w) / 2, x + (c * w) / 2, z + (s * w) / 2, y, y + 0.8);
	}
	rack(x, y, z, a, h = 2.6, n = 3) {
		const c = Math.cos(a),
			s = Math.sin(a),
			X = [c, 0, s],
			Z = [-s, 0, c],
			T = this.I;
		for (let i = 0; i < n; i++) {
			const O = add([x, y, z], mul(X, (i - (n - 1) / 2) * 1.12));
			T.slab(rect(-0.5, 0, 0.5, h), O, X, [0, 1, 0], Z, 0.9, i % 2 ? DARK : NAVY);
			for (let k = 0; k < h / 0.34 - 1; k++)
				if (this.r() < 0.8)
					T.slab(
						rect(-0.38, 0.22 + k * 0.34, -0.38 + 0.2 + 0.5 * this.r(), 0.3 + k * 0.34),
						add(O, mul(Z, -0.47)),
						X,
						[0, 1, 0],
						Z,
						0.03,
						INK,
						em(this.r() < 0.7 ? this.neon : [CYA, MAG, GIA][(this.r() * 3) | 0], 5)
					);
		}
		this.solid(x - c * n * 0.56, z - s * n * 0.56, x + c * n * 0.56, z + s * n * 0.56, y, y + h);
	}
	crate(x, y, z, a, k = 1) {
		const c = Math.cos(a),
			s = Math.sin(a),
			T = this.I,
			O = [x, y + k * 0.5, z],
			cc = [YEL, BRICK, TEAL, BONE][(this.r() * 4) | 0];
		T.slab(rect(-k * 0.7, -k * 0.5, k * 0.7, k * 0.5), O, [c, 0, s], [0, 1, 0], [-s, 0, c], k, cc, NOEM, 0.08);
		T.slab(rect(-k * 0.72, -k * 0.09, k * 0.72, k * 0.09), O, [c, 0, s], [0, 1, 0], [-s, 0, c], k * 1.04, INK);
		this.cy.push([x, z, k * 0.72, y, y + k]);
		this.plane(
			[
				[x - k * 0.55, z - k * 0.55],
				[x + k * 0.55, z - k * 0.55],
				[x + k * 0.55, z + k * 0.55],
				[x - k * 0.55, z + k * 0.55]
			],
			0,
			0,
			y + k
		);
	}
	pod(x, y, z, a) {
		const c = Math.cos(a),
			s = Math.sin(a),
			T = this.I,
			f = [c, 0, s],
			p = (u, h) => add([x, y + h, z], mul(f, u));
		T.tube(p(-1.15, 0.62), p(1.15, 0.62), 0.58, 0.58, 8, BONE, NOEM, 0.39);
		T.tube(p(-1.32, 0.62), p(-1.15, 0.62), 0.42, 0.62, 8, INK, NOEM, 0.39);
		T.tube(p(1.15, 0.62), p(1.32, 0.62), 0.62, 0.42, 8, INK, NOEM, 0.39);
		T.slab(rect(-0.8, -0.3, 0.8, 0.3), p(0, 1.17), f, [-s, 0, c], [0, 1, 0], 0.1, DARK, em(this.neon, 1.8));
		this.solid(x - c * 1.2, z - s * 1.2, x + c * 1.2, z + s * 1.2, y, y + 1.2);
	}
	cables(a, b, n = 3) {
		for (let i = 0; i < n; i++) {
			const m = mix3(a, b, 0.3 + 0.4 * this.r());
			m[1] -= 1 + 2.2 * this.r();
			const j = () => (this.r() - 0.5) * 1.2;
			this.I.cable([add(a, [j(), 0, j()]), m, add(b, [j(), 0, j()])], 0.035 + 0.03 * this.r(), [INK, DARK, BRICK][i % 3], 10, 4);
		}
	}
	drift(x, y, z, r, h) {
		const s = this.r() * 9;
		this.S.ball([x, y - h * 0.12, z], [r, h, r], {
			m: 18,
			R: v => [
				v[0] * (1 + 0.25 * pn(v[0] / r + s, v[2] / r)),
				v[1] * (1 + 0.2 * pn((v[0] / r) * 1.5, (v[2] / r) * 1.5 + s)),
				v[2] * (1 + 0.25 * pn(v[2] / r, v[0] / r + s))
			],
			col: () => [0.6, 0.345, 0.165],
			gl: 0
		});
		if (h > 0.3)
			for (const [k, u] of [
				[0.92, 0.26],
				[0.78, 0.5],
				[0.6, 0.68],
				[0.4, 0.8]
			])
				this.plane(
					[...Array(8)].map((_, i) => [x + Math.cos((i / 8) * TAU) * r * k, z + Math.sin((i / 8) * TAU) * r * k]),
					0,
					0,
					y + h * u
				);
	}
	sign(x, y, z, o, n, c) {
		// insegna verticale con glifi inventati, o = verso l'esterno
		const tn = [-o[2], 0, o[0]],
			w = 2.6,
			ce = w / 5,
			R = n * 7,
			T = this.E,
			up = [0, 1, 0],
			O = [x, y, z];
		T.slab(rect(-ce * 0.4, -ce, w + ce * 0.4, R * ce), O, o, up, tn, 0.5, DARK);
		for (let g = 0; g < n; g++)
			for (let k = 0; k < 6; k++) {
				const h = [this.r() < 0.55, this.r() < 0.55, this.r() < 0.55];
				for (let i = 0; i < 5; i++)
					if (h[i < 3 ? i : 4 - i])
						for (const s of [-1, 1]) {
							const q = mad(mad(mad(O, o, (i + 0.5) * ce), up, (g * 7 + k + 0.5) * ce), tn, s * 0.36),
								e = ce * 0.43;
							T.quad(
								mad(mad(q, o, -e), up, -e),
								mad(mad(q, o, e), up, -e),
								mad(mad(q, o, e), up, e),
								mad(mad(q, o, -e), up, e),
								DARK,
								em(c, 8),
								mad(q, tn, -s)
							);
						}
			}
		this.lamp(x + o[0] * 3, y + R * ce * 0.4, z + o[2] * 3, c, 34, 2.2);
	}
	insegna(x, y, z, n, w, h, c) {
		// cartello steso sulla facciata: fondo scuro, telaio, glifi inventati. n = verso l'esterno
		const T = this.E,
			f = this.r2,
			up = [0, 1, 0],
			t = [n[2], 0, -n[0]],
			O = [x, y, z],
			P = (u, v, k = 0) => mad(mad(mad(O, t, u), up, v), n, k),
			ce = h / 8,
			N = Math.floor((w - ce * 2) / (ce * 6)),
			u0 = (-(N * 6 - 1) * ce) / 2;
		T.slab(rect(-w / 2, 0, w / 2, h), O, t, up, n, 0.22, DARK);
		for (const v of [0, h]) T.beam(P(-w / 2, v, 0.06), P(w / 2, v, 0.06), 0.2, 0.3, STEEL);
		for (const u of [-w / 2, w / 2]) {
			T.beam(P(u, 0, 0.06), P(u, h, 0.06), 0.2, 0.3, STEEL);
			T.beam(P(u * 0.8, h * 0.5, 0), P(u * 0.8, h * 0.5, -1.1), 0.12, 0.12, STEEL);
		}
		for (let g = 0; g < N; g++)
			for (let k = 0; k < 6; k++) {
				const a = [f() < 0.55, f() < 0.5, f() < 0.6],
					row = [a[0], a[1], a[2], a[1], a[0]];
				for (let i = 0; i < 5; i++) {
					if (!row[i]) continue;
					let j = i;
					while (j < 4 && row[j + 1]) j++;
					const a0 = u0 + (g * 6 + i + 0.07) * ce,
						a1 = u0 + (g * 6 + j + 0.93) * ce,
						b0 = (k + 1.08) * ce,
						b1 = (k + 1.92) * ce;
					T.quad(P(a0, b0, 0.13), P(a1, b0, 0.13), P(a1, b1, 0.13), P(a0, b1, 0.13), DARK, em(c, 8), O);
					i = j;
				}
			}
		this.lamp(...P(0, h * 0.4, 2.6), c, 16 + w, 1.7);
	}
	unita(x, y, z, n, k = 1) {
		// condizionatore appeso alla facciata, con la griglia e il tubo che scende
		const T = this.E,
			up = [0, 1, 0],
			t = [n[2], 0, -n[0]],
			O = mad([x, y, z], n, 0.34 * k);
		T.slab(rect(-0.62 * k, 0, 0.62 * k, 0.9 * k), O, t, up, n, 0.6 * k, this.r2() < 0.5 ? BONE : STEEL, NOEM, 0.04);
		T.tube(mad(add(O, [0, 0.45 * k, 0]), n, 0.29 * k), mad(add(O, [0, 0.45 * k, 0]), n, 0.35 * k), 0.34 * k, 0.32 * k, 8, DARK);
		for (const s of [-1, 1])
			T.beam(mad(mad(O, t, s * 0.45 * k), n, -0.4 * k), mad(mad(O, t, s * 0.45 * k), n, 0.3 * k), 0.08, 0.1, STEEL);
		if (this.r2() < 0.6)
			T.beam(
				mad(mad(O, t, 0.4 * k), n, -0.28 * k),
				mad(mad(add(O, [0, -1.6 - 2.4 * this.r2(), 0]), t, 0.4 * k), n, -0.28 * k),
				0.07,
				0.07,
				BRICK
			);
	}
	tubo(P, r, col) {
		// condotta con i collari
		for (let i = 0; i < P.length - 1; i++) {
			this.E.tube(P[i], P[i + 1], r, r, 6, col);
			const L = len(sub(P[i + 1], P[i]));
			for (let u = 0; u < L; u += 5)
				this.E.tube(mix3(P[i], P[i + 1], u / L), mix3(P[i], P[i + 1], Math.min(1, (u + 0.24) / L)), r * 1.3, r * 1.3, 6, DARK);
		}
	}
	finish() {
		(DECORI[this.d.f] || (() => {}))(this);
		const d = this.d,
			em_ = (this.extM = toonMat({
				col: 0,
				base: this.y - 2,
				top: this.y + d.h,
				line: d.h > 90 ? 0.11 : 0.07,
				det: d.h > 90 ? 11 : 8
			})),
			im = (this.intM = toonMat({ col: 0, line: 0.035, in: 1, det: 5 }));
		for (const k of ['uCol', 'uBase', 'uTop', 'uPow']) im.uniforms[k] = em_.uniforms[k];
		const add_ = (g, m, near) => {
			const q = new THREE.Mesh(g, m);
			g.computeBoundingSphere();
			q.matrix.copy(this.m);
			q.matrixWorld.copy(this.m);
			q.matrixAutoUpdate = false;
			q.userData.st = true;
			q.userData.near = near;
			world.scene.add(q);
			world.statics.push(q);
			return q;
		};
		// luce del giorno dentro: forte vicino alle facciate, scarsa in fondo. Si calcola su una griglia di due metri
		const G = {},
			lit = (x, y, z) => {
				const i = Math.round(x / 2),
					j = Math.round(z / 2),
					k = i * 1000 + j;
				if (G[k] !== undefined) return G[k];
				let s = 0;
				for (let a = 0; a < 12; a++) {
					const c = Math.cos(a * 0.5236) * 2,
						d = Math.sin(a * 0.5236) * 2;
					let q = 0;
					while (q < 12 && this.inside(i * 2 + c * q, j * 2 + d * q)) q++;
					s += 1 - q / 12;
				}
				return (G[k] = Math.max(
					sst(0.05, 0.62, s / 12),
					this.open > 0.45 ? 0.62 : 0,
					this.well ? 1 - sst(this.well, this.well + 7, Math.hypot(x, z)) : 0
				));
			};
		this.ext = add_(this.E.geometry(), em_);
		this.int = add_(this.I.geometry(lit), im);
		this.int.userData.bi = 1;
		if (this.S.p.length) this.sand = add_(this.S.geometry(), sandMat(), true);
		this.ext.position.set(d.x, this.y, d.z);
		for (const l of this.li) {
			l.m = new THREE.Mesh(l.g, im);
			l.m.matrixAutoUpdate = false;
			l.m.userData.cast = true;
			world.scene.add(l.m);
		}
		world.towers.push((this.tw = { id: d.id, mesh: this.ext, y: this.y, h: d.h, goal: 0, pow: 0, b: this }));
		for (const l of this.lights) world.lights.push(l);
		this.E = this.I = this.S = null;
		for (const q of this.its) {
			const p = this.W(q.x, q.y, q.z);
			items.push({ t: q.t, id: q.id, b: this, p });
		}
		this.its = null;
		// dentro c'e meno cielo: la sabbia del piano terra va in ombra
		const R = this.rad * 1.2;
		for (let z = -R; z < R; z += 1.4)
			for (let x = -R; x < R; x += 1.4)
				if (this.inside(x, z, 0.5)) {
					const w = this.W(x, 0, z),
						k = gaAt(w[0], w[2]);
					GA[k] = Math.min(GA[k], 255 * (this.open || 0.42));
					GA[k + 3] = roofA(this.y + d.h);
				}
		let h = this.d.h;
		this.top = h + 14;
		return this;
	}
}

// ---------------------------------------------------------------- le forme
const FORMS = {
	capsule(b) {
		// torre di cellule abitative attorno a un vano scala
		const H = 33.2,
			q = 5.4,
			w = 2.3,
			up = 6.8;
		b.inside = (x, z) => Math.abs(x) < q && Math.abs(z) < q;
		const lv = [...Array(20)].map((_, k) => (k * up) / 4);
		const S = [
				[[q - w / 2, -q + w], [q - w / 2, q - w], 0],
				[[q - w, q - w / 2], [-q + w, q - w / 2], 1],
				[[-q + w / 2, q - w], [-q + w / 2, -q + w], 2],
				[[-q + w, -q + w / 2], [q - w, -q + w / 2], 3]
			],
			C = [
				[q - w / 2, q - w / 2],
				[-q + w / 2, q - w / 2],
				[-q + w / 2, -q + w / 2],
				[q - w / 2, -q + w / 2]
			];
		for (let k = 0; k < 19; k++) {
			const s = S[k % 4],
				y = lv[k];
			b.ramp([s[0][0], y, s[0][1]], [s[1][0], y + up / 4, s[1][1]], w, { rail: false, col: mul(CONC, 0.8 + 0.1 * (k % 3)) });
			const c = C[k % 4];
			b.rect(c[0] - w / 2, c[1] - w / 2, c[0] + w / 2, c[1] + w / 2, y + up / 4, {
				col: k % 2 ? mul(TEAL, 1.2) : mul(CONC, 0.9)
			});
		}
		for (const [x, z] of [
			[1, 1],
			[-1, 1],
			[1, -1],
			[-1, -1]
		]) {
			b.I.beam([x * (q - w), 0, z * (q - w)], [x * (q - w), H + 2, z * (q - w)], 0.34, 0.34, STEEL, NOEM);
			b.cy.push([x * (q - w), z * (q - w), 0.2, 0, H + 2]);
			b.E.beam([x * q, 0, z * q], [x * q, H + 1, z * q], 0.7, 0.7, STEEL);
		}
		const cells = [];
		for (let k = 0; k < 19; k++) cells.push({ s: k % 4, k, y: lv[k + 1] });
		const N = [
				[1, 0],
				[0, 1],
				[-1, 0],
				[0, -1]
			],
			doors = [[], [], [], []];
		for (const c of cells)
			if (c.y > 3) {
				// la cellula si apre sul pianerottolo d'angolo
				const n = N[(c.s + (c.k % 3 === 1 ? 1 : 0)) % 4],
					t = [-n[1], n[0]],
					C0 = C[c.k % 4],
					along = C0[0] * t[0] + C0[1] * t[1],
					D = 5.2,
					W = 2.4,
					y = c.y,
					pk = [YEL, BONE, TEAL, BRICK, BONE][c.k % 5],
					P = (u, v) => [n[0] * u + t[0] * v, n[1] * u + t[1] * v],
					dir = N.findIndex(v => v[0] === n[0] && v[1] === n[1]);
				doors[dir].push([along, y]);
				const v0 = along - W,
					v1 = along + W,
					bx = (u0, a0, u1, a1, y0, y1, col, e) => {
						const A = P(u0, a0),
							B = P(u1, a1);
						b.box(Math.min(A[0], B[0]), y0, Math.min(A[1], B[1]), Math.max(A[0], B[0]), y1, Math.max(A[1], B[1]), col, e, {
							ext: true
						});
					};
				bx(q, v0, q + D, v1, y - 0.45, y - 0.05, pk);
				bx(q, v0, q + D, v1, y + 2.9, y + 3.3, pk);
				bx(q, v0, q + D, v0 + 0.28, y - 0.1, y + 3, pk);
				bx(q, v1 - 0.28, q + D, v1, y - 0.1, y + 3, pk);
				const A = P(q, v0),
					B = P(q + D, v1);
				b.plane(
					[
						[Math.min(A[0], B[0]), Math.min(A[1], B[1])],
						[Math.max(A[0], B[0]), Math.min(A[1], B[1])],
						[Math.max(A[0], B[0]), Math.max(A[1], B[1])],
						[Math.min(A[0], B[0]), Math.max(A[1], B[1])]
					],
					0,
					0,
					y
				);
				for (const v of [v0, v1]) {
					const p = P(q, v),
						r = P(q + D, v);
					b.solid(p[0], p[1], r[0], r[1], y, y + 3.2);
				}
				const e0 = P(q + D, v0),
					e1 = P(q + D, v1);
				b.solid(e0[0], e0[1], e1[0], e1[1], y, y + 3.2);
				const f = [n[0], 0, n[1]],
					tt = [t[0], 0, t[1]],
					O = [n[0] * (q + D - 0.1) + t[0] * along, y + 1.45, n[1] * (q + D - 0.1) + t[1] * along],
					hex = r => [...Array(8)].map((_, i) => [Math.cos((i / 8) * TAU + 0.39) * r, Math.sin((i / 8) * TAU + 0.39) * r]);
				b.E.slab(
					[
						[-W, -1.5],
						[W, -1.5],
						[W, -1.0],
						[-W, -1.0]
					],
					O,
					tt,
					[0, 1, 0],
					f,
					0.3,
					pk
				);
				b.E.slab(
					[
						[-W, 1.05],
						[W, 1.05],
						[W, 1.5],
						[-W, 1.5]
					],
					O,
					tt,
					[0, 1, 0],
					f,
					0.3,
					pk
				);
				for (const s of [-1, 1])
					b.E.slab(
						[
							[s * 1.15, -1.0],
							[s * W, -1.0],
							[s * W, 1.05],
							[s * 1.15, 1.05]
						],
						O,
						tt,
						[0, 1, 0],
						f,
						0.3,
						pk
					);
				b.E.slab(hex(1.2), O, tt, [0, 1, 0], f, 0.06, [0.1, 0.22, 0.28], b.r() < 0.4 ? em(ARA, 1.3) : NOEM);
				const g = P(q + 3.6, along),
					a = Math.atan2(n[1], n[0]);
				if (c.k % 3 === 0) b.pod(g[0], y, g[1], a + Math.PI / 2);
				else if (c.k % 3 === 1) b.desk(g[0], y, g[1], a - Math.PI / 2, 2.2);
				else {
					b.crate(g[0], y, g[1], a, 0.9);
					b.rack(...(p => [p[0], y, p[1]])(P(q + 4.5, along)), a - Math.PI / 2, 2, 2);
				}
				b.lamp(...(p => [p[0], y + 2.2, p[1]])(P(q + 2.5, along)), c.k % 2 ? ARA : CYA, 8, 0.9);
				if (c.k === 17) b.item('pezzo', 'lente', ...(p => [p[0], y + 1.1, p[1]])(P(q + 2.1, along)));
			}
		N.forEach((n, i) => {
			// ogni muro si costruisce a meta: le porte dei due angoli stanno a quote diverse
			const t = [-n[1], n[0]],
				at = v => [n[0] * q + t[0] * v, n[1] * q + t[1] * v],
				c = { col: i % 2 ? STEEL : NAVY },
				seg = (v0, v1, y0, y1, D) => {
					if (y1 - y0 > 0.1) b.wall(...at(v0), ...at(v1), y0, y1, { ...c, doors: D });
				};
			seg(-q, q, 0, 3.4, i === 3 || i === 2 ? [[q - 1.5, q + 1.5, 2.9]] : []);
			for (const h of [-1, 1]) {
				const v0 = h < 0 ? -q : 0;
				let y = 3.4;
				for (const [al, dy] of doors[i].filter(d => d[0] * h > 0).sort((a, c) => a[1] - c[1])) {
					if (dy < y - 0.3) continue;
					seg(v0, v0 + q, y, dy, []);
					const m = al - v0;
					seg(v0, v0 + q, Math.max(y, dy), dy + 2.9, [[clamp(m - 1.05, 0.1, q - 2.2), clamp(m + 1.05, 2.2, q - 0.1), 2.7]]);
					y = dy + 2.9;
				}
				seg(v0, v0 + q, y, H, []);
			}
		});
		b.deck(rect(-q, -q, q - w, q), H, { col: mul(CONC, 0.7) });
		b.E.beam([-2, H, -2], [-2, H + 9, -2], 0.3, 0.3, STEEL);
		b.E.beam([-2, H + 9, -2], [-2, H + 9.6, -2], 0.5, 0.5, INK, em(MAG, 12));
		b.item('nucleo', 'n', 0, 1.1, 0);
		b.lamp(0, 3, 0, b.neon, 12, 1.6);
		b.lamp(0, 17, 0, b.neon2, 14, 1.4);
		b.sign(q, 9, q, nrm([1, 0, 1]), 3, MAG);
		b.drift(3.8, 0, 3.5, 2, 0.7);
		b.open = 0.3;
	},
	gradoni(b) {
		// piramide di terrazze con un pozzo di luce al centro
		const Hf = [36, 28.5, 21, 14],
			h = 7.2,
			A = 8.5;
		b.inside = (x, z) => Math.max(Math.abs(x), Math.abs(z)) < 36;
		b.well = 9; // raggio del pozzo di luce
		const ring = (o, i, y, op) => {
			b.rect(-o, -o, o, -i, y, op);
			b.rect(-o, i, o, o, y, op);
			b.rect(-o, -i, -i, i, y, op);
			b.rect(i, -i, o, i, y, op);
		};
		Hf.forEach((f, k) => {
			const y = k * h,
				L = 2 * f,
				c = b.col[k % 3],
				D = k === 0 ? [[f - 4, f + 4, 5]] : [[f - 1.7, f + 1.7, 3.6]];
			[
				[-f, -f, f, -f],
				[f, -f, f, f],
				[f, f, -f, f],
				[-f, f, -f, -f]
			].forEach((s, j) => {
				const ex = k === 0 && j % 2 ? [[8, 11.5, 3.6], ...D, [L - 11.5, L - 8, 3.6]] : D;
				b.wall(...s, y, y + h, { col: c, k: 1, doors: ex, th: 0.6 });
			});
			ring(f, A, y + h, { ext: true, th: 0.7, col: mul(CONC, 0.95) });
			for (let j = 0; j < 4; j++) {
				const [x0, z0, x1, z1] = [
					[-f, -f, f, -f],
					[f, -f, f, f],
					[f, f, -f, f],
					[-f, f, -f, -f]
				][j];
				b.E.beam([x0, y + h + 0.06, z0], [x1, y + h + 0.06, z1], 0.5, 0.5, c, em(b.neon, k % 2 ? 0 : 3));
			}
			for (const [x, z] of [
				[-1, -1],
				[1, -1],
				[1, 1],
				[-1, 1]
			]) {
				b.col_(x * A, z * A, 0.6, y, y + h, { m: 6, col: STEEL });
				if (k < 2) b.col_(x * (f - 9), z * (f - 9), 0.7, y, y + h, { m: 6 });
				if (k === 0) {
					b.col_(x * (f - 9), z * 6, 0.7, y, y + h, { m: 6 });
					b.col_(x * 6, z * (f - 9), 0.7, y, y + h, { m: 6 });
				}
			}
			for (const s of [-1, 1]) {
				b.I.beam([-A, y + h + 0.9, s * A], [A, y + h + 0.9, s * A], 0.12, 0.12, STEEL, em(b.neon2, 3));
				b.I.beam([s * A, y + h + 0.9, -A], [s * A, y + h + 0.9, A], 0.12, 0.12, STEEL, em(b.neon2, 3));
			}
		});
		// rampe esterne: una per terrazza, girando
		const R = 5.2;
		b.ramp([-30, 0, 36 + R / 2], [2, h, 36 + R / 2], R, { ext: true, glow: b.neon });
		b.rect(2, 36, 8, 36 + R, h, { ext: true });
		b.ramp([28.5 + R / 2 + 0.2, h, 18], [28.5 + R / 2 + 0.2, 2 * h, -9], R, { ext: true, glow: b.neon });
		b.rect(28.5, -14, 28.5 + R + 0.2, -9, 2 * h, { ext: true });
		b.ramp([12, 2 * h, -21 - R / 2 - 0.2], [-14, 3 * h, -21 - R / 2 - 0.2], R, { ext: true, glow: b.neon });
		b.rect(-19, -21 - R - 0.2, -14, -21, 3 * h, { ext: true });
		b.ramp([-14 - R / 2 - 0.2, 3 * h, -13], [-14 - R / 2 - 0.2, 4 * h, 13], R, { ext: true, glow: b.neon });
		b.rect(-14 - R - 0.2, 13, -14, 17, 4 * h, { ext: true });
		// rampa interna, stanze
		b.ramp([-24, 0, -20], [-4, h, -20], 4, { glow: b.neon2 });
		for (let i = 0; i < 6; i++) {
			b.desk(-26 + i * 4.4, 0, 27, Math.PI, 3);
			b.rack(29, 0, -22 + i * 5, Math.PI / 2, 3, 3);
		}
		for (let i = 0; i < 4; i++) b.pod(-30, 0, -6 + i * 4, 0);
		for (let i = 0; i < 9; i++) b.crate(14 + 9 * b.r(), 0, 14 + 9 * b.r(), b.r() * 3, 0.8 + b.r() * 0.7);
		for (let i = 0; i < 4; i++) {
			b.desk(-18 + i * 9, h, 22, Math.PI, 3.4);
			b.rack(-22, h, -12 + i * 6, -Math.PI / 2, 2.8, 3);
			b.pod(20, h, -15 + i * 5, 0);
		}
		b.desk(0, 2 * h, 16, Math.PI, 4);
		b.desk(0, 2 * h, -16, 0, 4);
		// il reattore sospeso nel pozzo
		for (const [r, y, c] of [
			[4.2, 13, BONE],
			[3.2, 16.4, YEL],
			[5, 19.2, NAVY]
		])
			b.I.tube([0, y, 0], [0, y + 1.8, 0], r, r * 0.86, 8, c);
		b.I.tube([0, 11, 0], [0, 25, 0], 1.3, 1.3, 8, DARK, em(b.neon, 8));
		for (let i = 0; i < 8; i++) {
			const a = (i / 8) * TAU;
			b.cables([Math.cos(a) * 4, 20, Math.sin(a) * 4], [Math.cos(a) * 11.5, 4 * h - 0.4, Math.sin(a) * 11.5], 2);
		}
		b.I.tube([0, 0, 0], [0, 0.9, 0], 2.4, 1.7, 8, STEEL);
		b.cy.push([0, 0, 1.9, 0, 0.9]);
		b.item('nucleo', 'n', 0, 1.9, 0);
		b.item('pezzo', 'maglio', 0, 4 * h + 1.2, 11);
		b.box(-1, 4 * h, 10, 1, 4 * h + 0.5, 12, STEEL, NOEM, { ext: true });
		b.lamp(0, 6, 0, b.neon, 26, 2.4);
		b.lamp(-20, 4, 22, ARA, 18, 1.5);
		b.lamp(22, 4, -18, b.neon2, 18, 1.6);
		b.lamp(-18, h + 4, 0, CYA, 18, 1.2);
		b.lamp(0, 2 * h + 4, 16, MAG, 16, 1.2);
		b.sign(-36.4, 3, -36.4, nrm([-1, 0, -1]), 4, b.neon);
		b.sign(28.6, h + 2, 28.6, nrm([1, 0, 1]), 3, MAG);
		for (const [x, z] of [
			[33, 3],
			[-33, -4],
			[4, 33],
			[-3, -32]
		])
			b.drift(x, 0, z, 5, 1.1);
		b.open = 0.34;
	},
	elica(b) {
		// grattacielo che si avvita: un piano dopo l'altro attorno all'ascensore
		const d = b.d,
			fh = 6,
			m = d.m,
			N = (d.h / fh) | 0,
			tap = d.tap || 0.22,
			sh = k => (1 - tap * Math.pow(k / N, 1.3)) * d.R,
			rot = k => (d.tw * k) / N,
			P = (k, i, s = 1) => {
				const a = (i / m) * TAU + rot(k);
				return [Math.cos(a) * sh(k) * s, Math.sin(a) * sh(k) * s];
			},
			ap = Math.cos(Math.PI / m),
			kM = (() => {
				let k = 0;
				while (k < N - 3 && sh(k + 1) * ap > 10.5) k++;
				return k;
			})();
		b.inside = (x, z) => Math.hypot(x, z) < d.R * 0.95;
		const hole = 3.4,
			core = (k, i) => {
				const a = (i / m) * TAU + rot(k);
				return [(Math.cos(a) * hole) / ap, (Math.sin(a) * hole) / ap];
			};
		for (let k = 0; k <= N; k++) {
			const y = k * fh,
				c = mul(CONC, 0.75 + 0.3 * b.r()),
				use = k <= kM;
			if (k > 0)
				for (let i = 0; i < m; i++) {
					if (use && i === (k - 1) % m) {
						const a = P(k, i),
							e = P(k, i + 1);
						b.I.beam([a[0], y - 0.2, a[1]], [e[0], y - 0.2, e[1]], 0.5, 0.5, STEEL);
						continue;
					}
					if (!use && b.r() < 0.3) continue;
					b.deck([core(k, i), P(k, i), P(k, i + 1), core(k, i + 1)], y, { col: i % 2 ? c : mul(c, 0.9), ghost: !use, ext: !use });
				}
			if (k < N)
				for (let i = 0; i < m; i++) {
					const a = P(k, i, 1.02),
						e = P(k, i + 1, 1.02),
						A = P(k + 1, i, 1.02),
						B = P(k + 1, i + 1, 1.02),
						T = b.E,
						q = b.r(),
						y1 = y + fh;
					T.beam([a[0], y, a[1]], [A[0], y1, A[1]], 1.1, 1.1, mul(STEEL, 1.2), (i + k) % 7 === 0 ? em(b.neon, 6) : NOEM);
					T.beam([a[0], y - 0.1, a[1]], [e[0], y - 0.1, e[1]], 0.8, 0.9, b.col[1]);
					const dam = q < 0.1 + 0.45 * sq(k / N),
						door = k === 0;
					if (dam || (k === 0 && i % 2 === 0 && !door)) continue;
					const Q = [
							[a[0], y + 0.4, a[1]],
							[e[0], y + 0.4, e[1]],
							[B[0], y1 - 0.5, B[1]],
							[A[0], y1 - 0.5, A[1]]
						],
						mid = (u, v) => mix3(mix3(Q[0], Q[1], u), mix3(Q[3], Q[2], u), v),
						pan = (u0, v0, u1, v1, c, e) =>
							T.quad(mid(u0, v0), mid(u1, v0), mid(u1, v1), mid(u0, v1), c, e || NOEM, [0, y + 3, 0]),
						stripe = (i + ((k * (d.tw > 0 ? 1 : -1)) >> 2) + 60) % m;
					if (door) {
						if (i % 2 === 0) {
							b.solid(...a, ...lerp2(a, e, 0.3), 0, fh);
							b.solid(...lerp2(a, e, 0.7), ...e, 0, fh);
							b.solid(...lerp2(a, e, 0.3), ...lerp2(a, e, 0.7), 4.4, fh);
							pan(0, 0, 0.3, 1, b.col[0]);
							pan(0.7, 0, 1, 1, b.col[0]);
							pan(0.3, 0.78, 0.7, 1, b.col[2]);
							const u = mid(0.3, 0.78),
								v = mid(0.7, 0.78);
							T.beam(u, v, 0.3, 0.25, INK, em(b.neon, 9));
						} else {
							b.solid(...a, ...e, 0, fh);
							pan(0, 0, 1, 0.2, b.col[0]);
							pan(0, 0.8, 1, 1, b.col[0]);
							for (let j = 0; j < 4; j++)
								if (b.r() < 0.7) pan(j / 4 + 0.02, 0.22, j / 4 + 0.23, 0.78, [0.1, 0.2, 0.26], b.r() < 0.3 ? em(ARA, 1.4) : NOEM);
						}
						continue;
					}
					if (use) b.solid(...lerp2(a, A, 0.3), ...lerp2(e, B, 0.3), y, y1);
					if (stripe === 0) {
						pan(0, 0, 1, 1, b.col[0]);
						if (k % 3 === 0) pan(0.1, 0.35, 0.9, 0.45, DARK, em(b.neon, 5));
					} else if (stripe === 1) pan(0, 0, 1, 1, b.col[1]);
					else {
						pan(0, 0, 1, 0.18, b.col[2]);
						for (let j = 0; j < 4; j++)
							if (b.r() < 0.62)
								pan(
									j / 4 + 0.02,
									0.2,
									j / 4 + 0.23,
									0.98,
									[0.1, 0.2, 0.26],
									b.r() < 0.22 ? em(b.r() < 0.7 ? ARA : b.neon2, 1.4) : NOEM
								);
					}
				}
			if (k < kM) {
				const i = k % m,
					rm = 0.7,
					a = P(k, i, rm),
					e = P(k + 1, i + 1, rm);
				b.ramp([a[0], y, a[1]], [e[0], y + fh, e[1]], Math.min(5.2, sh(k) * 0.34), {
					glow: k % 2 ? b.neon : b.neon2,
					col: mul(CONC, 1.05)
				});
				const j = (i + 2) % m,
					g = a2 => P(k, j + 0.5, a2),
					p = g(0.66),
					an = Math.atan2(p[1], p[0]);
				if (k > 0) {
					[
						() => b.desk(p[0], y, p[1], an + Math.PI / 2, 3.2),
						() => b.rack(p[0], y, p[1], an - Math.PI / 2, 2.8, 3),
						() => b.pod(p[0], y, p[1], an + Math.PI / 2),
						() => {
							b.crate(p[0], y, p[1], an, 1.1);
							b.crate(p[0] * 0.82, y, p[1] * 0.82, an + 1, 0.8);
						},
						() => b.drift(p[0], y, p[1], 3.2, 0.9)
					][(k * 3 + b.i) % 5]();
				}
				if (k % 3 === 1) b.lamp(p[0] * 0.9, y + 3.6, p[1] * 0.9, k % 2 ? b.neon : ARA, 15, 1.4);
			}
		}
		b.lift(0, 0, 2.7, 0.4, kM * fh);
		const T = kM * fh;
		for (let i = 0; i < m; i++) {
			const a = P(0, i + 0.5, 1.1),
				n = nrm([a[0], 0, a[1]]);
			if (i % 2 === 0) b.E.beam([a[0], 5.2, a[1]], add([a[0], 5.2, a[1]], mul(n, 3)), 5, 0.3, b.col[2]);
		}
		b.item('nucleo', 'n', ...(p => [p[0], 1.1, p[1]])(P(0, ((0 + 3) % m) + 0.5, 0.62)));
		b.item(
			'pezzo',
			d.id === 'dardo' ? 'arco' : d.x < 0 ? 'falce' : 'asta',
			...(p => [p[0], T + 1.1, p[1]])(P(kM, ((kM + 2) % m) + 0.5, 0.62))
		);
		b.lamp(0, 4, 0, b.neon, 24, 2.2);
		b.lamp(...(p => [p[0], T + 3, p[1]])(P(kM, (kM % m) + 2.5, 0.5)), b.neon2, 18, 1.8);
		const s0 = P((N * 0.2) | 0, 0, 1.08);
		b.sign(s0[0], N * 0.2 * fh, s0[1], nrm([s0[0], 0, s0[1]]), 7, b.neon);
		const s1 = P((N * 0.45) | 0, 2, 1.08);
		b.sign(s1[0], N * 0.45 * fh, s1[1], nrm([s1[0], 0, s1[1]]), 5, b.neon2);
		b.E.beam([0, N * fh, 0], [0, N * fh + 18, 0], 0.9, 0.9, STEEL);
		b.E.beam([0, N * fh + 18, 0], [0, N * fh + 20, 0], 1.4, 1.4, INK, em(MAG, 12));
		b.open = 0.36;
		b.up = T;
	},
	cupola(b) {
		// planetario: una calotta bucata, la balconata, i mondi appesi
		const R = 40,
			S = 32,
			V = 9,
			p = (i, j, r = R) => {
				const a = (i / S) * TAU,
					e = ((j / V) * Math.PI) / 2;
				return [Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r * 1.02, Math.sin(a) * Math.cos(e) * r];
			},
			door = i => i % 8 === 0 || i % 8 === 7;
		b.inside = (x, z) => Math.hypot(x, z) < R * 0.97;
		for (let j = 0; j < V; j++)
			for (let i = 0; i < S; i++) {
				const a = p(i, j),
					c = p(i + 1, j),
					d = p(i + 1, j + 1),
					e = p(i, j + 1),
					T = b.E,
					q = b.r(),
					st = j > 5 ? 2 : 1;
				if (j < V - 1 && i % (j > 5 ? 4 : 2) === 0) T.beam(a, e, 0.8, 0.8, mul(STEEL, 1.3), i % 8 === 0 ? em(b.neon, 5) : NOEM);
				if (!(j === 0 && door(i))) T.beam(a, c, j === 0 ? 1.6 : 0.55, j === 0 ? 1 : 0.55, b.col[1]);
				if (j === 0) {
					if (!door(i)) {
						b.solid(a[0], a[2], c[0], c[2], 0, 8);
						T.quad(a, c, d, e, b.col[0], NOEM, [0, 0, 0]);
					}
					continue;
				}
				if (j === 1) b.solid(a[0], a[2], c[0], c[2], 7, 14);
				if (q < (j < 3 ? 0.74 : 0.4))
					T.quad(
						...[a, c, d, e].map(v => mul(v, 0.995)),
						[b.col[0], b.col[2], b.col[1], [0.1, 0.22, 0.28]][(i * 3 + j * 5 + ((b.r() * 2) | 0)) % 4],
						q < 0.05 ? em(b.neon2, 2) : NOEM,
						[0, 0, 0]
					);
			}
		for (let g = 0; g < 4; g++) {
			const a = (g * Math.PI) / 2,
				n = [Math.cos(a), 0, Math.sin(a)],
				t = [-n[2], 0, n[0]],
				O = mul(n, R - 1);
			for (const s of [-1, 1]) {
				b.E.slab(rect(-3, 0, 5, 9), add(O, mul(t, s * 7.6)), n, [0, 1, 0], t, 1.2, b.col[1]);
				const u = add(O, mul(t, s * 7.6));
				b.solid(u[0] - n[0] * 3, u[2] - n[2] * 3, u[0] + n[0] * 5, u[2] + n[2] * 5, 0, 9);
			}
			b.E.slab(rect(-3, -8.2, 5, 8.2), add(O, [0, 9.4, 0]), n, t, [0, 1, 0], 1.0, b.col[2]);
			b.E.beam(
				add(add(O, mul(n, 5.1)), add(mul(t, -7), [0, 8.6, 0])),
				add(add(O, mul(n, 5.1)), add(mul(t, 7), [0, 8.6, 0])),
				0.3,
				0.3,
				INK,
				em(b.neon, 9)
			);
		}
		// balconata ad anello a 7 metri e due rampe curve
		const Y = 7;
		for (let i = 0; i < S; i++) {
			const a = (i / S) * TAU,
				c = ((i + 1) / S) * TAU,
				gap = i % 16 < 4,
				r0 = gap ? 31.5 : 26,
				r1 = 37;
			b.deck(
				[
					[Math.cos(a) * r0, Math.sin(a) * r0],
					[Math.cos(a) * r1, Math.sin(a) * r1],
					[Math.cos(c) * r1, Math.sin(c) * r1],
					[Math.cos(c) * r0, Math.sin(c) * r0]
				],
				Y,
				{ col: i % 2 ? mul(CONC, 0.9) : mul(CONC, 0.78) }
			);
			b.I.beam(
				[Math.cos(a) * r0, Y + 0.9, Math.sin(a) * r0],
				[Math.cos(c) * r0, Y + 0.9, Math.sin(c) * r0],
				0.12,
				0.12,
				STEEL,
				em(b.neon, 3)
			);
			if (i % 2 === 0) b.col_(Math.cos(a) * 32, Math.sin(a) * 32, 0.5, 0, Y, { m: 6, col: STEEL });
		}
		for (const o of [0, Math.PI]) {
			const n = 6,
				p2 = (k, r) => {
					const a = o - 0.02 + (k / n) * (TAU / 8);
					return [Math.cos(a) * r, (Y * k) / n, Math.sin(a) * r];
				};
			for (let k = 0; k < n; k++)
				b.quadRamp([p2(k, 26.2), p2(k, 31.4), p2(k + 1, 31.4), p2(k + 1, 26.2)], b.I, { col: mul(CONC, 1.05) });
		}
		// i mondi: un pianeta di sabbia e la sua luna, com'era prima di rompersi
		b.I.tube([0, 0, 0], [0, 1.2, 0], 7, 6.2, 16, STEEL);
		b.cy.push([0, 0, 6.6, 0, 1.2]);
		b.plane(
			[...Array(12)].map((_, i) => [Math.cos((i / 12) * TAU) * 6.2, Math.sin((i / 12) * TAU) * 6.2]),
			0,
			0,
			1.2
		);
		b.I.tube([0, 1.2, 0], [0, 12, 0], 0.5, 0.3, 8, INK);
		const ball = (c, r, m, col, e) => {
			for (let j = 0; j < m / 2; j++)
				for (let i = 0; i < m; i++) {
					const q = (u, v) => {
						const a = (u / m) * TAU,
							l = (v / (m / 2)) * Math.PI;
						return add(c, [Math.sin(l) * Math.cos(a) * r, Math.cos(l) * r, Math.sin(l) * Math.sin(a) * r]);
					};
					b.I.quad(q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1), col(i, j), e ? e(i, j) : NOEM, c);
				}
		};
		ball(
			[0, 16.5, 0],
			5,
			18,
			(i, j) => [OCRA, mul(OCRA, 1.25), BRICK][(j + (pn(i / 3, j / 2) > 0.1 ? 1 : 0)) % 3],
			(i, j) => (pn(i / 2 + 9, j / 1.5) > 0.42 ? em(GIA, 1.4) : NOEM)
		);
		ball(
			[13, 20, 4],
			1.9,
			12,
			() => BONE,
			(i, j) => (j < 1 ? em(CYA, 2) : NOEM)
		);
		for (const [r, y, t] of [
			[8.5, 16.5, 0.3],
			[13.6, 18, 0.22],
			[18.5, 20, -0.16]
		])
			for (let i = 0; i < 40; i++) {
				const f = a => [Math.cos(a) * r, y + Math.sin(a + 1) * r * t, Math.sin(a) * r];
				b.I.beam(f((i / 40) * TAU), f(((i + 1) / 40) * TAU), 0.22, 0.22, YEL, i % 5 ? NOEM : em(b.neon, 6));
			}
		for (const [r, a, s, c] of [
			[18.5, 2.2, 1.1, TEAL],
			[18.5, 5, 0.8, LILLA],
			[13.6, 3.6, 0.7, BRICK]
		])
			ball(
				[Math.cos(a) * r, (r > 15 ? 20 : 18) + Math.sin(a + 1) * r * (r > 15 ? -0.16 : 0.22), Math.sin(a) * r],
				s,
				10,
				() => c
			);
		for (let i = 0; i < 6; i++)
			b.cables([Math.cos(i) * 2, 22, Math.sin(i) * 2], [Math.cos(i * 1.05) * 15, 37, Math.sin(i * 1.05) * 15], 1);
		for (let i = 0; i < 28; i++)
			if (i % 7 > 1) {
				const a = (i / 28) * TAU,
					r = 16 + (i % 2) * 4;
				b.desk(Math.cos(a) * r, 0, Math.sin(a) * r, a + Math.PI / 2, 2.4);
			}
		for (let i = 0; i < 10; i++) {
			const a = 0.7 + i * 0.62,
				q = [Math.cos(a) * 35, Math.sin(a) * 35];
			i % 2 ? b.rack(q[0], Y, q[1], a - Math.PI / 2, 2.6, 3) : b.pod(q[0], Y, q[1], a + Math.PI / 2);
		}
		b.item('nucleo', 'n', 0, 2.3, 4.6);
		b.item('pezzo', 'disco', ...(a => [Math.cos(a) * 31, Y + 1.1, Math.sin(a) * 31])(Math.PI * 0.5 + 0.25));
		b.lamp(0, 9, 0, b.neon, 34, 2.6);
		b.lamp(22, 9, 22, b.neon2, 24, 1.8);
		b.lamp(-24, 9, -18, ARA, 24, 1.8);
		for (const a of [0.9, 2.6, 4.1]) b.drift(Math.cos(a) * 24, 0, Math.sin(a) * 24, 7, 1.6);
		b.open = 0.5;
	},
	caduto(b) {
		// grattacielo sdraiato: i piani sono diventati pareti, dentro si corre in tavola
		const L = 152,
			R = 13.5,
			cy = 6,
			n = 6,
			M = 24,
			dx = L / M,
			p = (k, i) => {
				const a = ((i + 0.5) / n) * TAU,
					r = R * (k > M - 4 ? 1 - 0.07 * (k - M + 4) : 1);
				return [k * dx - L / 2, cy + Math.sin(a) * r, Math.cos(a) * r];
			};
		b.inside = (x, z) => Math.abs(x) < L / 2 && Math.abs(z) < 11;
		for (let k = 0; k <= M; k++) {
			for (let i = 0; i < n; i++) {
				const a = p(k, i),
					c = p(k, i + 1);
				b.E.beam(a, c, k % 4 ? 0.5 : 1.1, k % 4 ? 0.5 : 1.1, k % 4 ? STEEL : b.col[1]);
			}
			if (k < M)
				for (let i = 0; i < n; i++) {
					const a = p(k, i),
						c = p(k + 1, i),
						d = p(k + 1, i + 1),
						e = p(k, i + 1),
						side = i === 0 || i === 5 || i === 2 || i === 3,
						topS = i === 1,
						q = b.r();
					b.E.beam(a, c, 0.7, 0.7, mul(STEEL, 1.2), i === 1 || i === 2 ? em(b.neon, k % 3 ? 0 : 7) : NOEM);
					const open = topS ? q < 0.52 : q < 0.2;
					if (open || i === 4) continue;
					const m = (u, v) => mix3(mix3(a, c, u), mix3(e, d, u), v);
					if (q < 0.5) b.E.quad(a, c, d, e, b.col[(k >> 2) % 2 ? 0 : 2], NOEM, [a[0], cy, 0]);
					else
						for (let j = 0; j < 3; j++)
							if (b.r() < 0.75)
								b.E.quad(
									m(0.05, j / 3 + 0.03),
									m(0.95, j / 3 + 0.03),
									m(0.95, j / 3 + 0.3),
									m(0.05, j / 3 + 0.3),
									[0.1, 0.2, 0.26],
									b.r() < 0.25 ? em(b.r() < 0.6 ? ARA : b.neon2, 1.5) : NOEM,
									[a[0], cy, 0]
								);
				}
			if (k < M && k !== 9 && k !== 16)
				for (const s of [-1, 1]) b.solid(k * dx - L / 2, s * 11.2, (k + 1) * dx - L / 2, s * 11.2, -3, 12);
			// vecchi solai: paratie con un varco da infilare
			if (k > 1 && k < M - 1 && k % 3 === 0) {
				const x = k * dx - L / 2,
					g = [-5.4, 4.8, 0][(k / 3) % 3],
					w = 3.4,
					T = b.I,
					hex = [...Array(n)].map((_, i) => {
						const q = p(k, i);
						return [q[2], q[1]];
					}),
					clip = (P, f) => {
						const o = [];
						for (let i = 0; i < P.length; i++) {
							const a = P[i],
								c = P[(i + 1) % P.length],
								u = f(a),
								v = f(c);
							if (u >= 0) o.push(a);
							if (u * v < 0) {
								const t = u / (u - v);
								o.push([lerp(a[0], c[0], t), lerp(a[1], c[1], t)]);
							}
						}
						return o;
					},
					cc = mul(CONC, 0.7 + 0.3 * b.r()),
					S = P => P.length > 2 && T.slab(P, [x, 0, 0], [0, 0, 1], [0, 1, 0], [1, 0, 0], 0.5, cc);
				S(clip(hex, v => g - w - v[0]));
				S(clip(hex, v => v[0] - g - w));
				S(
					clip(
						clip(
							clip(hex, v => v[0] - g + w),
							v => g + w - v[0]
						),
						v => v[1] - 7
					)
				);
				b.solid(x, -12, x, g - w, -3, 16);
				b.solid(x, g + w, x, 12, -3, 16);
				b.solid(x, g - w, x, g + w, 7, 16);
				for (const s of [-1, 1])
					T.beam([x - 0.3, 0, g + s * w], [x - 0.3, 7, g + s * w], 0.22, 0.22, INK, em(k % 2 ? b.neon : b.neon2, 8));
				T.beam([x - 0.3, 7, g - w], [x - 0.3, 7, g + w], 0.22, 0.22, INK, em(k % 2 ? b.neon : b.neon2, 8));
				b.lamp(x, 6, g, k % 2 ? b.neon : b.neon2, 20, 1.7);
				for (let j = 0; j < 3; j++) {
					const z = (g > 0 ? -1 : 1) * (4 + j * 2.4);
					T.slab(rect(-0.9, -0.35, 0.9, 0.35), [x + 1.1, 3 + j * 2.2, z], [0, 1, 0], [0, 0, 1], [1, 0, 0], 0.08, BONE);
					T.beam([x + 0.2, 3 + j * 2.2 - 0.8, z], [x + 1.1, 3 + j * 2.2 - 0.8, z], 0.08, 0.08, INK);
					T.slab(
						rect(-0.4, -0.28, 0.4, 0.28),
						[x + 1.35, 3.2 + j * 2.2, z],
						[0, 1, 0],
						[0, 0, 1],
						[1, 0, 0],
						0.4,
						DARK,
						b.r() < 0.5 ? em(CYA, 2) : NOEM
					);
				}
			}
		}
		b.ramp([-17.6, 0, 8.2], [-5, 4.8, 8.2], 4, { glow: b.neon });
		b.rect(-5, 6.2, -0.5, 10.4, 4.8, { rim: b.neon2 });
		b.ramp([18, 0, -7.5], [30, 3.6, -7.5], 5.4, { glow: b.neon2 });
		b.item('nucleo', 'n', 4, 1.4, -7.5);
		b.item('pezzo', 'frusta', -2.4, 5.9, 8.4);
		for (const x of [-60, -10, 40, 62]) b.drift(x, 0, (b.r() - 0.5) * 12, 5.5, 1.3);
		for (let i = 0; i < 14; i++) b.cables([-65 + i * 9.5, 17, -5], [-61 + i * 9.5, 17, 6], 2);
		b.lamp(4, 4, -7, ARA, 18, 1.8);
		b.lamp(-70, 6, 0, b.neon, 24, 2);
		b.lamp(70, 6, 0, b.neon2, 24, 2);
		b.open = 0.4;
		b.rad = 80;
	},
	lama(b) {
		// lastra altissima con un giardino vuoto nel mezzo
		const X = 23,
			Z = 7,
			fh = 6,
			N = 26,
			gx = [5, 20],
			g0 = 11,
			g1 = 17,
			lx = [-14, 3],
			lz = [1.2, 5.4],
			ho = (x, k) => k > g0 && k < g1 && x > gx[0] && x < gx[1];
		b.inside = (x, z) => Math.abs(x) < X && Math.abs(z) < Z;
		for (let k = 0; k <= N; k++) {
			const y = k * fh,
				o = { col: mul(CONC, 0.75 + 0.3 * b.r()) };
			if (k > 0) {
				const xr = k > g0 && k < g1 ? gx[0] : X,
					dir = k % 2;
				b.rect(-22 + 4.6, -Z, xr, lz[0], y, o);
				b.rect(-X, -Z, -22 + 4.6, -4.6, y, o);
				b.rect(-X, 0.2, -22 + 4.6, Z, y, o);
				b.rect(-22 + 4.6, lz[1], xr, Z, y, o);
				b.rect(-22 + 4.6, lz[0], lx[0] - 0.2, lz[1], y, o);
				b.rect(lx[1] + 0.2, lz[0], xr, lz[1], y, o);
				if (k > g0 && k < g1) b.rect(gx[1], -Z, X, Z, y, o);
			}
			if (k < N) {
				const d = k % 2;
				b.ramp([d ? lx[1] : lx[0], y, 3.3], [d ? lx[0] : lx[1], y + fh, 3.3], 4, { glow: k % 2 ? b.neon : b.neon2 });
				for (const s of [-1, 1])
					for (let i = 0; i < 9; i++) {
						const x0 = lerp(-X, X, i / 9),
							x1 = lerp(-X, X, (i + 1) / 9),
							q = b.r(),
							T = b.E,
							op = ho((x0 + x1) / 2, k),
							P = (u, v) => [lerp(x0, x1, u), y + v * fh, s * (Z + 0.05)],
							pan = (a, c, d2, e, cc, em_) => T.quad(P(a, c), P(d2, c), P(d2, e), P(a, e), cc, em_ || NOEM, [x0, y, 0]);
						if (op) continue;
						T.beam(P(0, 0), P(0, 1), 0.55, 0.55, mul(STEEL, 1.2));
						T.beam(P(0, 0), P(1, 0), 0.55, 0.7, b.col[1], i === 4 && k % 5 === 0 ? em(b.neon, 6) : NOEM);
						if (k === 0 && (i === 4 || i === 7)) {
							T.beam(P(0, 0.8), P(1, 0.8), 0.3, 0.3, INK, em(b.neon, 9));
							continue;
						}
						const broken = q > 0.93 - (0.2 * k) / N;
						if (k > 0 && broken) continue;
						b.solid(x0, s * Z, x1, s * Z, y, y + fh);
						const ck = (i + k * 2 + (s > 0 ? 1 : 0)) % 7;
						if (ck === 0) pan(0, 0.05, 1, 1, b.col[0]);
						else if (ck === 3) pan(0, 0.05, 1, 1, b.col[2]);
						else {
							pan(0, 0.05, 1, 0.22, b.col[1]);
							if (q < 0.68) pan(0.05, 0.25, 0.48, 0.95, [0.1, 0.2, 0.26], q < 0.13 ? em(ARA, 1.4) : NOEM);
							if (b.r() < 0.68) pan(0.52, 0.25, 0.95, 0.95, [0.1, 0.2, 0.26], b.r() < 0.16 ? em(b.neon2, 1.4) : NOEM);
						}
					}
				for (const s of [-1, 1]) {
					b.solid(s * X, -Z, s * X, Z, y, y + fh);
					b.E.quad(
						[s * (X + 0.05), y + 0.1, -Z],
						[s * (X + 0.05), y + 0.1, Z],
						[s * (X + 0.05), y + fh, Z],
						[s * (X + 0.05), y + fh, -Z],
						(k + (s > 0 ? 2 : 0)) % 6 < 4 ? b.col[0] : b.col[2],
						NOEM,
						[0, y, 0]
					);
				}
				if (k > 0 && k % 2) {
					const x = 14,
						f = ho(x, k);
					if (!f) {
						b.desk(8, y, -3, 0, 3);
						b.rack(17, y, 5.2, 0, 2.7, 4);
					} else b.desk(-6, y, -4, 0, 3);
					b.lamp(2, y + 4, -3, k % 4 === 1 ? b.neon : ARA, 14, 1.2);
				} else if (k > 0) {
					b.pod(-10, y, -4, 0);
					b.crate(0, y, -4.5, b.r(), 1);
					if (!ho(14, k)) b.drift(15, y, -1, 3.4, 0.9);
				}
			}
		}
		// il giardino nel vuoto
		const G = (g0 + 0) * fh + fh;
		for (const s of [-1, 1]) for (let k = g0 + 1; k < g1; k++) b.solid(gx[0], s * Z, gx[0], s * -Z * -0.2, k * fh, k * fh + fh);
		const y = (g0 + 1) * fh - fh;
		void G;
		b.rect(gx[0], -Z, gx[1], Z, (g0 + 1) * fh - 0.01, { rim: b.neon, col: mul(TEAL, 1.2), ext: true });
		b.drift(12.5, (g0 + 1) * fh, 0, 4.6, 1.5);
		b.item('pezzo', 'molla', 12.5, (g0 + 1) * fh + 2.3, 0);
		for (let k = 0; k < 5; k++) {
			const q = 7 + (11 * k) / 4;
			b.I.cable(
				[
					[q, g1 * fh - 0.5, -5],
					[q + 1, g1 * fh - 9 - 4 * b.r(), -4.6],
					[q + 0.4, g1 * fh - 16 - 5 * b.r(), -5]
				],
				0.07,
				TEAL,
				10,
				4
			);
		}
		b.lift(-19.7, -2.2, 2.1, 1.0, (g0 + 1) * fh);
		b.item('nucleo', 'n', 12, 1.2, -3);
		b.lamp(10, 4, 0, b.neon, 22, 2);
		b.lamp(12.5, (g0 + 1) * fh + 5, 0, b.neon2, 26, 2.4);
		b.sign(X + 0.2, 30, Z - 2, [1, 0, 0], 8, b.neon);
		b.sign(-X - 0.2, 78, -Z + 2, [-1, 0, 0], 8, b.neon2);
		for (let i = 0; i < 3; i++) b.desk(-2 + i * 5, 0, -5, 0, 3.4);
		b.drift(16, 0, 4, 4, 1);
		b.open = 0.32;
		b.rad = 24;
	},
	disco(b) {
		// osservatorio su stelo: rampa a chiocciola, ascensore, sala tonda con vista
		const r = 7.8,
			S = 16,
			Y = 58,
			D = 31,
			V = 28,
			p = (i, n, q, y) => [Math.cos((i / n) * TAU) * q, y, Math.sin((i / n) * TAU) * q];
		b.inside = (x, z) => Math.hypot(x, z) < r;
		for (let i = 0; i < S; i++) {
			const dr = i % 8 === 0;
			for (let k = 0; k < 10; k++) {
				const y0 = k * 5.6,
					y1 = y0 + 5.6,
					a = p(i, S, r, y0),
					c = p(i + 1, S, r, y0),
					T = b.E,
					q = b.r();
				if (k === 0 && dr) {
					T.beam([a[0], 4.6, a[2]], [c[0], 4.6, c[2]], 0.4, 0.4, INK, em(b.neon, 9));
					T.quad([a[0], 4.6, a[2]], [c[0], 4.6, c[2]], [c[0], y1, c[2]], [a[0], y1, a[2]], b.col[1], NOEM, [0, y0, 0]);
					continue;
				}
				b.solid(a[0], a[2], c[0], c[2], y0, y1);
				if (q < 0.8 || k === 0)
					T.quad(a, c, [c[0], y1, c[2]], [a[0], y1, a[2]], [b.col[0], b.col[1], b.col[0], b.col[2]][(i + k) % 4], NOEM, [
						0,
						y0,
						0
					]);
				T.beam(a, [a[0], y1, a[2]], 0.45, 0.45, STEEL, i % 4 === 2 ? em(b.neon, 5) : NOEM);
				if (k % 2 === 0) T.beam(a, c, 0.6, 0.5, mul(STEEL, 1.3));
			}
		}
		b.spiral(3.0, 7.3, 0, Y, 7.6, { n: 16, a: Math.PI * 0.62, in: b.neon, col: mul(CONC, 0.9) });
		b.lift(0, 0, 2.3, 0.4, Y);
		for (let i = 0; i < V; i++) {
			const T = b.E,
				a = (q, y) => p(i, V, q, y),
				c = (q, y) => p(i + 1, V, q, y),
				qd = (r0, y0, r1, y1, col, e) =>
					T.quad(a(r0, y0), c(r0, y0), c(r1, y1), a(r1, y1), col, e || NOEM, [0, (y0 + y1) / 2 + (y1 > Y ? -3 : 4), 0]);
			qd(r, Y - 9, D, Y - 1.6, b.col[i % 7 < 3 ? 0 : 2]);
			qd(D, Y - 1.6, D + 1.2, Y - 0.2, b.col[1]);
			T.beam(a(D + 1.2, Y - 0.1), c(D + 1.2, Y - 0.1), 0.6, 0.6, YEL, em(b.neon, 6));
			if (b.r() < 0.72) qd(D - 0.5, Y + 1.1, D - 2.2, Y + 6.4, [0.1, 0.22, 0.28], b.r() < 0.08 ? em(b.neon2, 1.5) : NOEM);
			T.beam(a(D - 0.5, Y), a(D - 2.2, Y + 6.6), 0.4, 0.4, STEEL);
			qd(D, Y, D - 0.4, Y + 1.1, b.col[1]);
			if (b.r() < 0.84) qd(D - 1.6, Y + 6.6, 15, Y + 11, b.col[i % 7 < 3 ? 2 : 0]);
			if (i % 4 && b.r() < 0.8) qd(15, Y + 11, 5, Y + 14, b.col[1]);
			T.beam(a(15, Y + 11), c(15, Y + 11), 0.6, 0.6, STEEL, em(b.neon2, 5));
			const A = p(i, V, D - 0.8, 0),
				C = p(i + 1, V, D - 0.8, 0);
			b.solid(A[0], A[2], C[0], C[2], Y, Y + 7);
			const m = p(i + 0.5, V, 1, 0);
			const r0 = (i / V) * TAU > 0 ? 7.6 : 7.6;
			b.deck(
				[
					[Math.cos((i / V) * TAU) * r0, Math.sin((i / V) * TAU) * r0],
					[Math.cos((i / V) * TAU) * (D - 0.6), Math.sin((i / V) * TAU) * (D - 0.6)],
					[Math.cos(((i + 1) / V) * TAU) * (D - 0.6), Math.sin(((i + 1) / V) * TAU) * (D - 0.6)],
					[Math.cos(((i + 1) / V) * TAU) * r0, Math.sin(((i + 1) / V) * TAU) * r0]
				],
				Y,
				{ col: mul(CONC, 0.7 + 0.25 * (i % 2)) }
			);
			void m;
		}
		for (let i = 0; i < 4; i++) {
			const a = (i / 4) * TAU + 0.8;
			b.ramp([Math.cos(a) * 2.2, Y, Math.sin(a) * 2.2], [Math.cos(a) * 8.4, Y + 0.02, Math.sin(a) * 8.4], 3.6, { rail: false });
		}
		for (let i = 0; i < 18; i++) {
			const a = (i / 18) * TAU + 0.1,
				q = 25;
			if (i % 6 === 5) continue;
			i % 3 === 0
				? b.rack(Math.cos(a) * 13, Y, Math.sin(a) * 13, a - Math.PI / 2, 2.8, 3)
				: b.desk(Math.cos(a) * q, Y, Math.sin(a) * q, a + Math.PI / 2, 3.4);
		}
		// il telescopio puntato sulla luna
		const o = [15, Y, -13],
			k = nrm([0.45, 0.62, -0.64]);
		b.I.tube([o[0], Y, o[2]], [o[0], Y + 1.2, o[2]], 2.2, 1.6, 8, STEEL);
		b.cy.push([o[0], o[2], 2, Y, Y + 2]);
		const c = [o[0], Y + 2.6, o[2]];
		b.I.tube(mad(c, k, -2.4), mad(c, k, 3.4), 0.75, 1.05, 10, BONE);
		b.I.tube(mad(c, k, 3.4), mad(c, k, 4.2), 1.25, 1.35, 10, YEL);
		b.I.tube(mad(c, k, 4.1), mad(c, k, 4.25), 1.1, 1.1, 10, DARK, em(CYA, 6));
		b.I.tube(mad(c, k, -3), mad(c, k, -2.4), 0.35, 0.5, 8, INK);
		b.item('nucleo', 'n', 0, 1.6, 5.2);
		b.its.pop();
		b.item('nucleo', 'n', -14, Y + 1.2, 12);
		b.item('pezzo', 'lama', 16, Y + 1.1, 9);
		b.lamp(0, 5, 0, b.neon, 16, 1.6);
		b.lamp(0, 30, 0, b.neon2, 18, 1.4);
		b.lamp(18, Y + 4, 8, b.neon, 26, 2);
		b.lamp(-18, Y + 4, -6, b.neon2, 26, 2);
		b.drift(-20, Y, -14, 4, 1);
		b.sign(r + 0.4, 12, 0, [1, 0, 0], 4, b.neon2);
		b.open = 0.3;
		b.rad = 9;
		b.far = D + 6;
	},
	hangar(b) {
		// officina: una navata di costole e la carcassa di una macchina che camminava
		const L = 92,
			W = 22,
			H = 25,
			M = 10,
			K = 10,
			p = (k, j) => {
				const a = (j / K) * Math.PI,
					x = (k / M) * L - L / 2;
				return [x, Math.pow(Math.sin(a), 0.8) * H, -Math.cos(a) * W];
			};
		b.inside = (x, z) => Math.abs(x) < L / 2 && Math.abs(z) < W;
		for (let k = 0; k <= M; k++) {
			for (let j = 0; j < K; j++) {
				b.E.beam(p(k, j), p(k, j + 1), 1.2, 1.5, b.col[1], k % 5 === 0 ? em(b.neon, 6) : NOEM);
				if (k < M) {
					const a = p(k, j),
						c = p(k + 1, j),
						d = p(k + 1, j + 1),
						e = p(k, j + 1),
						q = b.r();
					if (j) b.E.beam(a, c, 0.4, 0.4, STEEL);
					const low = j < 2 || j > K - 3;
					if (q < (low ? 0.82 : 0.52)) b.E.quad(a, c, d, e, [b.col[0], b.col[2]][(k + (j >> 1)) % 2], NOEM, [a[0], 0, 0]);
				}
			}
			if (k < M)
				for (const s of [-1, 1])
					if (!(k === 4 && s > 0) && !(k === 7 && s < 0)) {
						const x0 = (k / M) * L - L / 2,
							x1 = x0 + L / M;
						b.solid(x0, s * (W - 0.3), x1, s * (W - 0.3), -1, 6);
						b.solid(x0, s * (W - 1.6), x1, s * (W - 1.6), 6, 13);
					}
		}
		for (const s of [-1, 1])
			for (let i = 0; i < 3; i++) {
				const z = [-15, 0, 15][i];
				if (i !== 1) {
					b.E.slab(
						[
							[-7, 0],
							[7, 0],
							[7, 13],
							[-3 * s * 0 - 4, 17]
						].map(v => [v[0], Math.min(v[1], Math.sqrt(Math.max(0, 1 - sq((z + v[0]) / W))) * H - 0.5)]),
						[(s * L) / 2, 0, z],
						[0, 0, 1],
						[0, 1, 0],
						[1, 0, 0],
						0.6,
						b.col[0]
					);
					b.solid((s * L) / 2, z - 7, (s * L) / 2, z + 7, 0, 14);
				}
			}
		// ballatoi
		for (const s of [-1, 1]) {
			for (let i = 0; i < 6; i++)
				b.rect(-34 + i * 10, s > 0 ? 13 : -18, -24 + i * 10, s > 0 ? 18 : -13, 8, { col: mul(CONC, 0.75 + 0.2 * (i % 2)) });
			b.I.beam([-34, 8.9, s * 13], [26, 8.9, s * 13], 0.14, 0.14, STEEL, em(b.neon, 4));
			for (let i = 0; i < 7; i++) b.col_(-34 + i * 10, s * 13.5, 0.4, 0, 8, { m: 6, col: STEEL });
			b.ramp([44 - 1, 0, s * 15.5], [26, 8, s * 15.5], 4.4, { glow: b.neon2 });
		}
		b.rect(-6, -13, 0, 13, 8, { rim: b.neon, col: mul(YEL, 0.8) });
		// il camminatore: busto a terra, una gamba piegata, l'occhio spento
		const T = b.I,
			j = (a, c, r0, r1, col, m = 8) => T.tube(a, c, r0, r1, m, col);
		T.slab(
			[
				[-6, 0],
				[5, 0],
				[7.4, 2.6],
				[6, 5.6],
				[-3, 6.4],
				[-7, 3.8]
			],
			[-18, 0, 0],
			[1, 0, 0],
			[0, 1, 0],
			[0, 0, 1],
			8,
			BRICK,
			NOEM,
			0.1
		);
		T.slab(rect(-4, 1.4, 4.4, 4.6), [-18, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], 9.6, BONE, NOEM, 0.08);
		for (let i = 0; i < 4; i++)
			T.slab(
				rect(-3.2 + i * 1.9, 1.9, -2.2 + i * 1.9, 4.1),
				[-18, 0, 0],
				[1, 0, 0],
				[0, 1, 0],
				[0, 0, 1],
				9.9,
				DARK,
				em(ARA, 2.4)
			);
		T.slab(
			[
				[0, 0],
				[5, 0.4],
				[6, 2.2],
				[3.6, 4],
				[0, 3.6]
			],
			[-10.6, 0.6, 0],
			[1, 0, 0],
			[0, 1, 0],
			[0, 0, 1],
			4.4,
			YEL,
			NOEM,
			0.1
		);
		T.tube([-5.6, 2.6, 0], [-4.7, 2.6, 0], 1.3, 1.1, 10, INK);
		T.tube([-4.8, 2.6, 0], [-4.5, 2.6, 0], 0.9, 0.9, 10, DARK, em(MAG, 7));
		for (const s of [-1, 1]) {
			const h = [-20, 4, s * 5];
			j(h, add(h, [0, 0, s * 1.6]), 1.8, 1.8, STEEL, 10);
			const k = [-29, 9.4, s * 7],
				f = [-36, 0.6, s * 7.5];
			j(h, k, 1.2, 0.9, BONE);
			j(k, f, 0.9, 0.6, NAVY);
			j(add(k, [0, 0, -1.2]), add(k, [0, 0, 1.2]), 1.3, 1.3, YEL, 10);
			T.slab(
				[
					[-2.6, 0],
					[1.6, 0],
					[1, 1.4],
					[-1.4, 1.2]
				],
				f,
				[1, 0, 0],
				[0, 1, 0],
				[0, 0, 1],
				2.6,
				STEEL
			);
			b.cy.push([f[0], f[2], 1.8, 0, 2]);
			const a1 = [-13, 5, s * 5.4],
				e1 = [-7, 3, s * 8.4],
				w1 = [2, 0.8, s * 7.2];
			j(a1, e1, 0.9, 0.7, BRICK);
			j(e1, w1, 0.7, 0.5, BONE);
			for (let i = 0; i < 3; i++) j(w1, add(w1, [2.6, -0.3, (i - 1) * 0.9]), 0.3, 0.14, INK, 6);
		}
		b.solid(-25, -4.2, -11, -4.2, 0, 6);
		b.solid(-25, 4.2, -11, 4.2, 0, 6);
		b.solid(-25, -4.2, -25, 4.2, 0, 6);
		b.solid(-11, -4.2, -11, 4.2, 0, 6);
		b.solid(-11, -2, -5, -2, 0, 4);
		b.solid(-11, 2, -5, 2, 0, 4);
		b.solid(-5, -2, -5, 2, 0, 4);
		for (let i = 0; i < 6; i++) {
			b.crate(18 + 9 * b.r(), 0, -8 + 16 * b.r(), b.r() * 3, 1 + b.r());
			b.desk(-30 + i * 9, 0, -20, 0, 4);
			b.rack(-30 + i * 9, 0, 20, Math.PI, 3, 4);
			b.cables([-40 + i * 15, 21, -9], [-32 + i * 15, 22, 9], 3);
		}
		for (const z of [-7, 7]) b.I.beam([-42, 19.5, z], [42, 19.5, z], 0.7, 0.9, YEL);
		b.I.beam([8, 19, -7], [8, 19, 7], 1.2, 1.2, BRICK);
		b.I.beam([8, 18.5, 1], [8, 9, 1], 0.14, 0.14, INK);
		b.I.tube([8, 8, 1], [8, 9, 1], 0.9, 0.4, 6, YEL);
		b.item('nucleo', 'n', -1.6, 1.2, 0);
		b.item('pezzo', 'pistone', -30, 9.1, -15.5);
		b.lamp(-4, 4, 0, MAG, 24, 2.2);
		b.lamp(20, 10, 0, b.neon, 30, 2.4);
		b.lamp(-34, 10, 0, b.neon2, 28, 2.2);
		b.lamp(-18, 5, 9, ARA, 18, 1.6);
		for (const [x, z] of [
			[42, 4],
			[-43, -3],
			[33, -12]
		])
			b.drift(x, 0, z, 6, 1.4);
		b.open = 0.42;
		b.rad = 50;
	},
	chiocciola(b) {
		// tamburo con una rampa continua: si scende tutta in tavola
		const R = 27,
			S = 28,
			H = 40,
			up = 8,
			r0 = 16.5,
			r1 = 25.6,
			p = (i, q, y) => [Math.cos((i / S) * TAU) * q, y, Math.sin((i / S) * TAU) * q];
		b.inside = (x, z) => Math.hypot(x, z) < R;
		for (let k = 0; k < 6; k++)
			for (let i = 0; i < S; i++) {
				const o = k * 0.035,
					q0 = R * (1 + (k % 2) * 0.06),
					y = k * up,
					y1 = y + up,
					a = p(i + o, q0, y),
					c = p(i + 1 + o, q0, y),
					T = b.E,
					dr = k === 0 && i % 14 < 2,
					top = k === 5,
					h1 = top ? y + 3.2 : y1;
				if (dr) {
					T.beam([a[0], 5.6, a[2]], [c[0], 5.6, c[2]], 0.5, 0.5, INK, em(b.neon, 9));
					T.quad([a[0], 5.6, a[2]], [c[0], 5.6, c[2]], [c[0], y1, c[2]], [a[0], y1, a[2]], b.col[1], NOEM, [0, y, 0]);
					b.solid(a[0], a[2], c[0], c[2], 5.6, y1);
					continue;
				}
				b.solid(a[0], a[2], c[0], c[2], y, h1);
				const L = (u, v) => mix3(mix3(a, c, u), mix3([a[0], h1, a[2]], [c[0], h1, c[2]], u), v),
					pan = (u0, v0, u1, v1, col, e) => T.quad(L(u0, v0), L(u1, v0), L(u1, v1), L(u0, v1), col, e || NOEM, [0, y + 4, 0]);
				if (top) {
					if (b.r() < 0.8) pan(0, 0, 1, 1, b.col[1]);
					continue;
				}
				pan(0, 0, 1, 0.28, b.col[k % 2 ? 0 : 2]);
				pan(0, 0.72, 1, 1, b.col[k % 2 ? 0 : 2]);
				if (b.r() < 0.55) pan(0.04, 0.32, 0.96, 0.68, [0.1, 0.2, 0.26], b.r() < 0.25 ? em(k % 2 ? b.neon : ARA, 1.5) : NOEM);
				T.beam(a, [a[0], h1, a[2]], 0.4, 0.4, STEEL);
				T.beam(a, c, 0.7, 0.5, b.col[1], i % 7 === 0 ? em(b.neon2, 6) : NOEM);
			}
		const end = b.spiral(r0, r1, 0, H, up, { n: S, a: 0.9, in: b.neon, col: mul(CONC, 1.0) });
		for (let i = 0; i < S; i++) {
			const a = end + (i / S) * TAU,
				c = end + ((i + 1) / S) * TAU,
				q = i < S * 0.36 ? 20.5 : r0;
			b.deck(
				[
					[Math.cos(a) * r0, Math.sin(a) * r0],
					[Math.cos(a) * r1, Math.sin(a) * r1],
					[Math.cos(c) * r1, Math.sin(c) * r1],
					[Math.cos(c) * r0, Math.sin(c) * r0]
				],
				H + (i === 0 ? 0.02 : 0),
				{ col: i % 2 ? mul(CONC, 0.8) : mul(CONC, 0.9) }
			);
			void q;
		}
		b.pl.slice(-Math.round(S * 0.72)).length;
		// la colonna di luce nel pozzo
		for (let k = 0; k < 9; k++) {
			const y = 2 + k * 4.4;
			b.I.tube([0, y, 0], [0, y + 3, 0], 1.6, 1.6, 8, DARK, em(k % 2 ? b.neon : b.neon2, 6));
			b.I.tube([0, y + 3, 0], [0, y + 4.4, 0], 2.5, 2.5, 8, k % 2 ? YEL : BONE);
			for (let i = 0; i < 4; i++)
				if (b.r() < 0.6) {
					const a = b.r() * TAU;
					b.cables(
						[Math.cos(a) * 2.4, y + 3.6, Math.sin(a) * 2.4],
						[Math.cos(a + 0.4) * r0, y + 1 + 6 * b.r(), Math.sin(a + 0.4) * r0],
						1
					);
				}
		}
		b.cy.push([0, 0, 2.6, 0, 42]);
		b.I.tube([0, 0, 0], [0, 1, 0], 5, 4, 12, STEEL);
		b.cy.push([0, 0, 4.4, 0, 1]);
		for (let i = 0; i < 10; i++) {
			const a = (i / 10) * TAU + 0.2;
			i % 2
				? b.desk(Math.cos(a) * 10.5, 0, Math.sin(a) * 10.5, a + Math.PI / 2, 2.6)
				: b.crate(Math.cos(a) * 11.5, 0, Math.sin(a) * 11.5, a, 1.2);
		}
		b.item('nucleo', 'n', 0, 2.1, 6.4);
		b.item('pezzo', 'punte', ...(a => [Math.cos(a) * 21, H + 1.1, Math.sin(a) * 21])(end + 2.4));
		b.lamp(0, 7, 6, b.neon, 26, 2.2);
		b.lamp(8, 20, 0, b.neon2, 28, 2);
		b.lamp(-8, 34, 0, b.neon, 28, 2);
		b.sign(R + 0.6, 6, 0, [1, 0, 0], 5, b.neon);
		b.drift(12, 0, -8, 4, 1);
		b.open = 0.5;
		b.rad = 28;
	}
};
// insegne, condotte e macchinari in facciata: solo da guardare, mai dove si passa
const DECORI = {
	capsule(b) {
		b.insegna(5.5, 34.6, 0, [1, 0, 0], 9, 3.4, b.neon);
		for (const s of [-1, 1]) b.E.beam([4.6, 33.2, s * 3.6], [4.6, 38, s * 3.6], 0.24, 0.24, STEEL);
		b.insegna(0, 3.6, 5.75, [0, 0, 1], 6, 1.5, ARA);
		for (let i = 0; i < 9; i++) b.unita(-5.6, 5 + i * 3.1, -3.4 + 6.4 * b.r2(), [-1, 0, 0], 0.8);
		b.tubo(
			[
				[-5.8, 0, -5],
				[-5.8, 32, -5]
			],
			0.2,
			BRICK
		);
	},
	gradoni(b) {
		b.insegna(0, 5.35, 36.5, [0, 0, 1], 15, 1.7, b.neon);
		b.insegna(0, 5.35, -36.5, [0, 0, -1], 15, 1.7, MAG);
		b.insegna(-14.6, 23.4, 0, [-1, 0, 0], 13, 3.4, b.neon2);
		b.insegna(21.6, 16.2, 3, [1, 0, 0], 11, 2.6, ARA);
		for (let k = 1; k < 4; k++) {
			// macchinari sulle terrazze, addossati al parapetto del piano sopra
			const f = [36, 28.5, 21, 14][k],
				y = k * 7.2;
			for (let i = 0; i < 7; i++) {
				const s = b.r2() < 0.5 ? -1 : 1,
					v = (b.r2() * 1.5 - 0.75) * f;
				if (Math.abs(v) < 3.4) continue;
				i % 2 ? b.unita(s * f, y + 3.9, v, [s, 0, 0], 1.1) : b.unita(v, y + 3.9, s * f, [0, 0, s], 1.1);
			}
		}
		b.tubo(
			[
				[36.5, 6.6, -30],
				[36.5, 6.6, 30]
			],
			0.26,
			OCRA
		);
		b.tubo(
			[
				[-29, 13.6, -28.9],
				[22, 13.6, -28.9]
			],
			0.24,
			BRICK
		);
		b.tubo(
			[
				[-28.9, 0.4, 28.9],
				[-28.9, 14, 28.9]
			],
			0.3,
			BONE
		);
	},
	cupola(b) {
		for (let g = 0; g < 4; g++) {
			const a = (g * Math.PI) / 2,
				n = [Math.cos(a), 0, Math.sin(a)];
			b.insegna(n[0] * 44.3, 10, n[2] * 44.3, n, 12, 1.8, g % 2 ? b.neon : b.neon2);
		}
	},
	lama(b) {
		for (let i = 0; i < 46; i++) {
			const s = b.r2() < 0.5 ? -1 : 1;
			b.unita(-21 + 42 * b.r2(), 9 + 140 * b.r2(), s * 7.1, [0, 0, s], 0.9 + 0.7 * b.r2());
		}
		b.tubo(
			[
				[-22.2, 0, 7.5],
				[-22.2, 150, 7.5]
			],
			0.34,
			BRICK
		);
		b.tubo(
			[
				[-21.2, 0, 7.5],
				[-21.2, 96, 7.5]
			],
			0.24,
			OCRA
		);
		b.tubo(
			[
				[22.2, 0, -7.5],
				[22.2, 128, -7.5]
			],
			0.34,
			TEAL
		);
		b.insegna(-8, 44, 7.4, [0, 0, 1], 16, 5, b.neon2);
		b.insegna(9, 116, -7.4, [0, 0, -1], 18, 6, b.neon);
		b.insegna(-2.5, 4.9, 7.4, [0, 0, 1], 6, 1.3, b.neon);
	},
	disco(b) {
		b.insegna(8.2, 6.2, 0, [1, 0, 0], 6, 1.6, b.neon2);
		for (let i = 0; i < 10; i++) {
			const a = 0.5 + i * 0.6;
			b.unita(Math.cos(a) * 7.7, 9 + i * 3.7, Math.sin(a) * 7.7, [Math.cos(a), 0, Math.sin(a)], 1);
		}
	},
	hangar(b) {
		for (const s of [-1, 1]) b.insegna(s * 46.6, 17.6, 0, [s, 0, 0], 15, 3, s > 0 ? b.neon : MAG);
	},
	caduto(b) {
		b.tubo(
			[
				[-60, 6, 13.7],
				[30, 6, 13.7]
			],
			0.42,
			BRICK
		);
		b.tubo(
			[
				[-20, 4.6, 13.6],
				[62, 4.6, 13.6]
			],
			0.3,
			OCRA
		);
	},
	chiocciola(b) {
		for (let i = 0; i < 16; i++) {
			const a = i * 0.393 + 0.2;
			b.unita(Math.cos(a) * 28.6, 6 + ((i * 7) % 5) * 7, Math.sin(a) * 28.6, [Math.cos(a), 0, Math.sin(a)], 1.2);
		}
		for (const a of [0.7, 2.4, 4.3])
			b.tubo(
				[
					[Math.cos(a) * 29.2, 0, Math.sin(a) * 29.2],
					[Math.cos(a) * 29.2, 40, Math.sin(a) * 29.2]
				],
				0.34,
				a > 2 ? OCRA : BRICK
			);
		const n = [Math.cos(0.22), 0, Math.sin(0.22)];
		b.insegna(n[0] * 28.4, 6, n[2] * 28.4, n, 7, 1.6, b.neon2);
	}
};
const lerp2 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
function buildTowers() {
	BUILDS.forEach((d, i) => {
		const b = new Bld(d, i);
		FORMS[d.f](b);
		blds.push(b.finish());
	});
}

// ---------------------------------------------------------------- cose da raccogliere: nuclei (riaccendono il palazzo) e pezzi (serviranno a costruire le armi)
const PEZZI = {
	// nomi provvisori
	lama: ['Lama a segmenti', 'Tasselli affilati tenuti insieme dal nulla. Lontani, tagliano ancora.'],
	arco: ['Arco senza corda', 'La corda compare solo quando la cerchi con le dita.'],
	maglio: ['Testa di maglio', 'Pesa più di quanto dovrebbe, e solo quando lo decide lei.'],
	asta: ['Asta telescopica', 'Si allunga di tre volte senza un rumore.'],
	disco: ['Disco piatto', 'Lo lasci andare e cerca la strada per tornare.'],
	falce: ['Falce a scatto', 'Chiusa sembra un ferro qualunque.'],
	frusta: ['Cavo vivo', 'Segue il polso con mezzo secondo di ritardo.'],
	molla: ['Spira carica', 'Restituisce tutto quello che le dai.'],
	lente: ['Lente fredda', 'Quello che guardi attraverso di lei rallenta.'],
	pistone: ['Pistone', 'Un colpo solo, ma non si è mai stancato.'],
	punte: ['Punte retrattili', 'Escono quando sentono qualcosa di vivo.'],
	luna: ['Scheggia di luna', 'È caduta qui prima che ci fosse qualcuno a vederla.'],
	sole: ['Pietra calda', 'Non si è più raffreddata.']
};
function buildItems() {
	const [a, b] = ROCKS,
		h = (x, z, u) => [x, groundAt(x, z) + u, z];
	items.push(
		{ t: 'pezzo', id: 'luna', p: h(a.x - 92, a.z + 78, 1.3) },
		{ t: 'pezzo', id: 'sole', p: h(a.x - 57, a.z + 15, 1.3) }
	);
	const nG = (() => {
			const t = new Tech();
			t.tube([0, -0.34, 0], [0, 0.34, 0], 0.3, 0.3, 8, DARK, em(CYA, 9));
			for (const s of [-1, 1]) t.tube([0, s * 0.34, 0], [0, s * 0.56, 0], 0.4, 0.26, 8, YEL);
			for (let i = 0; i < 4; i++) {
				const q = (i / 4) * TAU;
				t.beam([Math.cos(q) * 0.44, -0.5, Math.sin(q) * 0.44], [Math.cos(q) * 0.44, 0.5, Math.sin(q) * 0.44], 0.07, 0.07, BONE);
			}
			return t.geometry();
		})(),
		pG = (() => {
			const t = new Tech(),
				o = [
					[0, 0.5],
					[0.34, 0.1],
					[0.2, -0.42],
					[-0.2, -0.42],
					[-0.34, 0.1]
				];
			t.slab(o, [0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], 0.16, BONE, NOEM, 0.2);
			t.slab(
				o.map(v => mul([...v, 0], 0.55).slice(0, 2)),
				[0, 0, 0],
				[1, 0, 0],
				[0, 1, 0],
				[0, 0, 1],
				0.24,
				DARK,
				em(MAG, 8)
			);
			return t.geometry();
		})();
	for (const it of items) {
		it.key = it.t === 'nucleo' ? 'n' + it.b.i : it.id;
		const m = (it.m = new THREE.Mesh(it.t === 'nucleo' ? nG : pG, toonMat({ line: 0.012, pow: 1 })));
		m.userData.cast = true;
		m.position.set(...it.p);
		world.scene.add(m);
		it.light = { p: [it.p[0], it.p[1] + 0.3, it.p[2]], c: mul(it.t === 'nucleo' ? CYA : MAG, 1.1), r: 9, on: 1 };
		world.lights.push(it.light);
	}
}
function stepItems(dt, t) {
	for (const it of items) {
		if (it.got && it.k <= 0) {
			it.m.visible = false;
			it.light.on = 0;
			continue;
		}
		const d = Math.hypot(hero.pos.x - it.p[0], hero.pos.z - it.p[2]);
		it.m.visible = d < 120;
		if (it.got) {
			it.k -= dt * 1.4;
			it.m.scale.setScalar(Math.max(it.k, 0.01));
			it.light.on = Math.max(0, it.k);
		}
		it.m.rotation.y = t * 0.9;
		it.m.position.y = it.p[1] + Math.sin(t * 1.7 + it.p[0]) * 0.1;
		it.m.updateMatrix();
	}
}

// ---------------------------------------------------------------- piani, muri, ascensori: collisioni
const farB = (b, x, z, m) => {
	const R = (b.far || b.d.r * 1.15) + m;
	return Math.abs(x - b.d.x) > R || Math.abs(z - b.d.z) > R;
};
const inPoly = (P, x, z) => {
	for (let i = 0; i < P.length; i++) {
		const a = P[i],
			b = P[(i + 1) % P.length];
		if ((b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]) < -0.02) return false;
	}
	return true;
};
function planeAt(b, p, a, c, d, P) {
	const D = [b.R[0][1], b.R[1][1], b.R[2][1]],
		q = D[1] - a * D[0] - c * D[2],
		t = (a * p[0] + c * p[2] + d - p[1]) / q;
	return inPoly(P, p[0] + D[0] * t, p[2] + D[2] * t) ? t : null;
}
function bldDown(x, y, z, best) {
	for (const b of blds) {
		if (farB(b, x, z, 2)) continue;
		const p = b.L(x, y, z);
		for (const s of b.pl) {
			const t = planeAt(b, p, s.a, s.b, s.c, s.P);
			if (t !== null && t <= 0 && y + t > best.y) {
				best.y = y + t;
				const n = nrm([-s.a, 1, -s.b]);
				best.n = [
					b.R[0][0] * n[0] + b.R[1][0] * n[1] + b.R[2][0] * n[2],
					b.R[0][1] * n[0] + b.R[1][1] * n[1] + b.R[2][1] * n[2],
					b.R[0][2] * n[0] + b.R[1][2] * n[1] + b.R[2][2] * n[2]
				];
				best.k = 'piano';
				best.l = null;
			}
		}
		for (const l of b.li) {
			const t = planeAt(b, p, 0, 0, l.y, l.P);
			if (t !== null && t <= 0 && y + t > best.y) {
				best.y = y + t;
				best.n = [b.R[1][0], b.R[1][1], b.R[1][2]];
				best.k = 'piano';
				best.l = l;
			}
		}
	}
	return best;
}
function bldCeil(x, y0, y1, z) {
	for (const b of blds) {
		if (farB(b, x, z, 2)) continue;
		const p = b.L(x, y0, z);
		for (const s of b.pl) {
			const t = planeAt(b, p, s.a, s.b, s.c - 0.4, s.P);
			if (t !== null && t > 0 && t < y1 - y0) return true;
		}
	}
	return false;
}
function bldLow(x, y, z, h) {
	// un piano troppo basso per starci sotto in piedi: quanto spazio lascia (t) e da che parte la testa si libera (n)
	for (const b of blds) {
		if (farB(b, x, z, 2)) continue;
		const p = b.L(x, y + 0.2, z);
		for (const s of b.pl) {
			const t = planeAt(b, p, s.a, s.b, s.c - 0.4, s.P);
			if (t === null || t <= 0 || t >= h - 0.2) continue;
			const l = Math.hypot(s.a, s.b);
			return { t, n: l < 0.03 ? [0, 0, 0] : nrm([b.R[0][0] * s.a + b.R[2][0] * s.b, 0, b.R[0][2] * s.a + b.R[2][2] * s.b]) };
		}
	}
	return null;
}
function bldPush(p, h, R, hit) {
	// p = piedi [x, y, z], alto h, raggio R
	for (const b of blds) {
		if (farB(b, p[0], p[2], R)) continue;
		let q = b.L(...p),
			mv = false;
		const k = (dx, dz, a) => {
			q[0] += dx * a;
			q[2] += dz * a;
			mv = true;
			if (hit) hit.push([b.R[0][0] * dx + b.R[2][0] * dz, 0, b.R[0][2] * dx + b.R[2][2] * dz]);
		};
		for (const w of b.wl) {
			if (q[1] + h < w[4] || q[1] + 0.45 > w[5]) continue;
			const ex = w[2] - w[0],
				ez = w[3] - w[1],
				L2 = ex * ex + ez * ez;
			if (L2 < 1e-6) continue;
			const t = clamp(((q[0] - w[0]) * ex + (q[2] - w[1]) * ez) / L2, 0, 1),
				dx = q[0] - w[0] - ex * t,
				dz = q[2] - w[1] - ez * t,
				d = Math.hypot(dx, dz),
				r = R + 0.2;
			if (d < r) {
				if (d > 1e-4) k(dx / d, dz / d, r - d);
				else {
					const l = Math.sqrt(L2);
					k(-ez / l, ex / l, r);
				}
			}
		}
		for (const c of b.cy) {
			if (q[1] + h < c[3] || q[1] + 0.45 > c[4]) continue;
			const dx = q[0] - c[0],
				dz = q[2] - c[1],
				d = Math.hypot(dx, dz),
				r = R + c[2];
			if (d < r && d > 1e-4) k(dx / d, dz / d, r - d);
		}
		if (mv) {
			const w = b.W(...q);
			p[0] = w[0];
			p[2] = w[2];
		}
	}
}
function bldRay(a, e) {
	let f = 1;
	const L = Math.hypot(e[0] - a[0], e[2] - a[2]);
	for (const b of blds) {
		if (farB(b, a[0], a[2], L)) continue;
		const p = b.L(...a),
			d = sub(b.L(...e), p);
		for (const w of b.wl) {
			const ex = w[2] - w[0],
				ez = w[3] - w[1],
				den = d[0] * ez - d[2] * ex;
			if (Math.abs(den) < 1e-6) continue;
			const t = ((w[0] - p[0]) * ez - (w[1] - p[2]) * ex) / den,
				u = ((w[0] - p[0]) * d[2] - (w[1] - p[2]) * d[0]) / den;
			if (t > 0 && t < f && u >= -0.02 && u <= 1.02) {
				const y = p[1] + d[1] * t;
				if (y > w[4] && y < w[5]) f = t;
			}
		}
		for (const s of b.pl) {
			const den = d[1] - s.a * d[0] - s.b * d[2];
			if (Math.abs(den) < 1e-6) continue;
			const off = d[1] > 0 ? -0.4 : 0,
				t = (s.a * p[0] + s.b * p[2] + s.c + off - p[1]) / den;
			if (t > 0 && t < f && inPoly(s.P, p[0] + d[0] * t, p[2] + d[2] * t)) f = t;
		}
		for (let k = 3; k <= 8; k++) {
			const u = k / 8;
			if (u >= f) break;
			const x = p[0] + d[0] * u,
				y = p[1] + d[1] * u,
				z = p[2] + d[2] * u;
			for (const s of b.pl) {
				const h = y - s.a * x - s.b * z - s.c;
				if (h < 0.22 && h > -0.66 && inPoly(s.P, x, z)) {
					f = Math.min(f, (k - 1) / 8);
					break;
				}
			}
		}
	}
	return f;
}
function stepLifts(dt) {
	for (const b of blds) {
		if (b.int) b.int.visible = Math.hypot(hero.pos.x - b.d.x, hero.pos.z - b.d.z) < (b.int.visible ? 190 : 170);
		for (const l of b.li) {
			const on = hero.surf && hero.surf.l === l && hero.ground,
				pow = b.tw.pow >= 0.5;
			l.m.visible = b.int.visible;
			if (on && !pow && !l.told) {
				l.told = 1;
				say("L'ascensore è spento. Trova il nucleo del palazzo.", 4);
			}
			if (!on) l.told = 0;
			if (on && pow) {
				l.wait += dt;
				if (l.wait > 0.7 && !l.go) {
					l.go = l.y < (l.y0 + l.y1) / 2 ? 1 : -1;
					SFX.lift();
				}
			} else {
				l.wait = 0;
				if (
					!l.go &&
					pow &&
					l.y > l.y0 &&
					hero.pos.y < b.y + l.y - 8 &&
					Math.hypot(hero.pos.x - b.d.x, hero.pos.z - b.d.z) < b.d.r * 1.6
				)
					l.go = -1;
				if (
					!l.go &&
					pow &&
					l.y < l.y1 &&
					b.W(l.x, l.y1, l.z)[1] < hero.pos.y + 2 &&
					Math.hypot(hero.pos.x - b.d.x, hero.pos.z - b.d.z) < b.d.r * 1.6
				)
					l.go = 1;
			}
			const q0 = b.W(l.x, l.y, l.z);
			if (l.go) {
				const sp = 15,
					left = l.go > 0 ? l.y1 - l.y : l.y - l.y0,
					v = Math.min(sp, 2 + left * 1.6, (l.v || 0) + 14 * dt);
				l.v = v;
				l.y = clamp(l.y + l.go * v * dt, l.y0, l.y1);
				if (l.y === l.y0 || l.y === l.y1) {
					l.go = 0;
					l.v = 0;
					l.wait = -1.6;
				}
				if (on) {
					const q1 = b.W(l.x, l.y, l.z);
					hero.pos.x += q1[0] - q0[0];
					hero.pos.y += q1[1] - q0[1];
					hero.pos.z += q1[2] - q0[2];
				}
			}
			l.m.matrix.copy(b.m).multiply(_pm.makeTranslation(l.x, l.y, l.z));
			l.m.matrixWorld.copy(l.m.matrix);
		}
	}
}
