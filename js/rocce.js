'use strict';
// Montagne, grotte, torri di roccia e massi: forme scolpite in anticipo (cartella data) e collisioni sui triangoli veri.

const ROCK_VS = `attribute float aO;varying vec3 vW,vN;varying float vO;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;vO=aO;gl_Position=projectionMatrix*viewMatrix*w;}`;
const ROCK_FS =
	COMMON +
	ROCK_GL +
	`varying vec3 vW,vN;varying float vO;uniform sampler2D uGA;void main(){
 vec3 n=normalize(vN),V=normalize(uCam-vW),g=n;float dist=length(uCam-vW),ao=vO*vO*(3.-2.*vO);ao=max(mix(vO,ao,.4),.035);
 float vis=dot(g,uSun)>0.?shad(vW,g):0.;
 vec3 a=rockAlb(vW,n,dist,smoothstep(.25,.7,vO));
 float bn=0.;{float gh=vW.y-gndH(vW.xz);if(gh<3.5){vec4 z=nS(vW.xz*.42+vW.y*.2),y=nS(vW.xz*2.3),x=nS(vW.xz*7.1+vW.y*5.3);float top=.02+.95*z.r*z.r+.30*(y.g-.4)+.22*(x.r-.5),s=smoothstep(.16,-.10,gh-top),L=texture2D(uGA,(vW.xz+${HALF.toFixed(1)})/${SIZE.toFixed(1)}).r;
  vec3 sc=mix(vec3(.43,.255,.145),vec3(.70,.47,.285),z.g*.6+y.r*.4)*(.86+.28*x.g);a=mix(a,sc,max(s,smoothstep(top+1.9,top,gh)*.38*smoothstep(.35,.7,y.b)));n=normalize(mix(n,normalize(g+vec3((x.b-.5)*.5,.9,(x.a-.5)*.5)),s*.8));
  ao=mix(ao,max(L,.10)*.95,s);bn=L*smoothstep(3.,.2,gh)*smoothstep(-.1,.4,gh)*smoothstep(.45,-.5,g.y);}}
 vec3 c=rockLit(vW,a,n,V,ao,vis)+a*vec3(.62,.43,.26)*uSunC*max(uSun.y,0.)*bn*.6; // sotto gli sbalzi arriva la luce rimbalzata dalla sabbia
 float T=fogT(vW);c=c*T+fogc(-V)*(1.-T);gl_FragColor=vec4(outc(c),0.);}`;

const rockT = {},
	rockI = [];
// Infittisce solo gli spigoli vivi e lunghi (aperture, creste vicine a terra): il profilo smette di essere una spezzata.
// Il criterio dipende solo dai due estremi dello spigolo, quindi i triangoli vicini restano combacianti.
function smussa(P, N, A, I, top) {
	const p = Array.from(P),
		n = Array.from(N, v => v / 127),
		a = Array.from(A);
	let ix = I;
	for (let it = 0; it < 2; it++) {
		const M = new Map(),
			out = [],
			mid = (i, j) => {
				const u = i * 3,
					v = j * 3,
					d = n[i * 4] * n[j * 4] + n[i * 4 + 1] * n[j * 4 + 1] + n[i * 4 + 2] * n[j * 4 + 2];
				if (d > 0.76 || p[u + 1] + p[v + 1] > top * 2) return -1;
				const e = [p[v] - p[u], p[v + 1] - p[u + 1], p[v + 2] - p[u + 2]],
					L = len(e);
				if (L < 0.75) return -1;
				const k = i < j ? i * 65536 + j : j * 65536 + i;
				let m = M.get(k);
				if (m !== undefined) return m;
				// punto medio portato sulla curva che le due normali suggeriscono, con un poco di irregolarita
				const na = [n[i * 4], n[i * 4 + 1], n[i * 4 + 2]],
					nb = [n[j * 4], n[j * 4 + 1], n[j * 4 + 2]],
					c = [(p[u] + p[v]) / 2, (p[u + 1] + p[v + 1]) / 2, (p[u + 2] + p[v + 2]) / 2],
					q = nrm(add(na, nb)),
					f =
						clamp(((dot(e, nb) - dot(e, na)) / 4) * -0.75, -0.28 * L, 0.28 * L) +
						0.13 * L * pn(c[0] * 0.9 + c[1] * 0.7, c[2] * 0.9 - c[1] * 0.5);
				m = p.length / 3;
				p.push(c[0] + q[0] * f, c[1] + q[1] * f, c[2] + q[2] * f);
				n.push(q[0], q[1], q[2], 0);
				a.push((a[i] + a[j]) / 2);
				M.set(k, m);
				return m;
			};
		for (let t = 0; t < ix.length; t += 3) {
			const i = ix[t],
				j = ix[t + 1],
				k = ix[t + 2],
				x = mid(i, j),
				y = mid(j, k),
				z = mid(k, i),
				c = (x >= 0) + (y >= 0) + (z >= 0);
			if (!c) out.push(i, j, k);
			else if (c === 3) out.push(i, x, z, x, j, y, z, y, k, x, y, z);
			else if (c === 1) x >= 0 ? out.push(i, x, k, x, j, k) : y >= 0 ? out.push(j, y, i, y, k, i) : out.push(k, z, j, z, i, j);
			else if (z < 0) out.push(x, j, y, i, x, y, i, y, k);
			else if (x < 0) out.push(y, k, z, j, y, z, j, z, i);
			else out.push(z, i, x, k, z, x, k, x, j);
		}
		ix = out;
		if (!M.size) break;
	}
	return [new Float32Array(p), new Int8Array(n.map(v => clamp(v * 127, -127, 127))), new Uint8Array(a), new Uint16Array(ix)];
}
// Pezzi piccoli che condividono gli stessi vertici: ogni ripresa (occhio, ombre, riflesso) disegna solo quelli che vede.
function pieces(g, max = 7000) {
	const P = g.attributes.position.array,
		I = g.index.array,
		out = [],
		v = new THREE.Vector3(),
		cut = T => {
			const B = new THREE.Box3();
			for (const t of T) for (let c = 0; c < 3; c++) B.expandByPoint(v.fromArray(P, I[t * 3 + c] * 3));
			if (T.length > max) {
				B.getSize(v);
				const a = v.x > v.y && v.x > v.z ? 0 : v.y > v.z ? 1 : 2,
					m = (B.min.getComponent(a) + B.max.getComponent(a)) / 2,
					L = T.filter(t => P[I[t * 3] * 3 + a] < m);
				if (L.length && L.length < T.length) {
					cut(L);
					return cut(T.filter(t => P[I[t * 3] * 3 + a] >= m));
				}
			}
			const q = new THREE.BufferGeometry(),
				ix = new Uint16Array(T.length * 3);
			for (const k in g.attributes) q.setAttribute(k, g.attributes[k]);
			T.forEach((t, i) => ix.set(I.subarray(t * 3, t * 3 + 3), i * 3));
			q.setIndex(new THREE.BufferAttribute(ix, 1));
			q.boundingSphere = B.getBoundingSphere(new THREE.Sphere());
			out.push(q);
		};
	cut(Uint32Array.from({ length: I.length / 3 }, (_, i) => i));
	return out;
}
function decodeRock(d, k) {
	const parts = d.parts.map(p => {
		const q = new Uint16Array(b64u8(p.p).buffer),
			n = q.length / 3,
			P = new Float32Array(n * 3),
			N = new Int8Array(b64u8(p.n).buffer),
			I = new Uint16Array(b64u8(p.i).buffer),
			N4 = new Int8Array(n * 4);
		for (let i = 0; i < n; i++)
			for (let c = 0; c < 3; c++) {
				P[i * 3 + c] = d.lo[c] + (q[i * 3 + c] / 65535) * (d.hi[c] - d.lo[c]);
				N4[i * 4 + c] = N[i * 3 + c];
			}
		const g = new THREE.BufferGeometry(),
			[P2, N2, A2, I2] = k === 'a' || k === 'b' ? smussa(P, N4, b64u8(p.a), I, 30) : [P, N4, b64u8(p.a), I]; // si vede liscio, ma ci si urta contro la forma originale
		g.setAttribute('position', new THREE.BufferAttribute(P2, 3));
		g.setAttribute('normal', new THREE.BufferAttribute(N2, 4, true));
		g.setAttribute('aO', new THREE.BufferAttribute(A2, 1, true));
		g.setIndex(new THREE.BufferAttribute(I2, 1));
		return { G: pieces(g), P, I };
	});
	// triangoli in una griglia vista dall'alto: serve a camminare, urtare, tenere la telecamera fuori dalla roccia
	const cs = k === 'a' || k === 'b' ? 3 : k === 't5' || k === 't4' ? 1 : 2,
		nx = Math.ceil((d.hi[0] - d.lo[0]) / cs) + 1,
		nz = Math.ceil((d.hi[2] - d.lo[2]) / cs) + 1;
	let nt = 0;
	for (const p of parts) nt += p.I.length / 3;
	const T = new Float32Array(nt * 9);
	let o = 0;
	for (const p of parts)
		for (let i = 0; i < p.I.length; i++) {
			const v = p.I[i] * 3;
			T[o++] = p.P[v];
			T[o++] = p.P[v + 1];
			T[o++] = p.P[v + 2];
		}
	const box = (t, f) => {
		const a = t * 9,
			x0 = Math.min(T[a], T[a + 3], T[a + 6]),
			x1 = Math.max(T[a], T[a + 3], T[a + 6]),
			z0 = Math.min(T[a + 2], T[a + 5], T[a + 8]),
			z1 = Math.max(T[a + 2], T[a + 5], T[a + 8]),
			i0 = ((x0 - d.lo[0]) / cs) | 0,
			i1 = ((x1 - d.lo[0]) / cs) | 0,
			j0 = ((z0 - d.lo[2]) / cs) | 0,
			j1 = ((z1 - d.lo[2]) / cs) | 0;
		for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) f(j * nx + i);
	};
	const st = new Uint32Array(nx * nz + 1);
	for (let t = 0; t < nt; t++) box(t, c => st[c + 1]++);
	for (let i = 0; i < nx * nz; i++) st[i + 1] += st[i];
	const L = new Uint32Array(st[nx * nz]),
		at = st.slice();
	for (let t = 0; t < nt; t++)
		box(t, c => {
			L[at[c]++] = t;
		});
	return { parts, T, st, L, nx, nz, cs, lo: d.lo, hi: d.hi };
}
function buildRocks(data) {
	const mat = new THREE.ShaderMaterial({ vertexShader: ROCK_VS, fragmentShader: ROCK_FS, uniforms: U });
	for (const k in data) rockT[k] = decodeRock(data[k], k);
	for (const r of ROCKS) {
		const t = rockT[r.k],
			y = groundAt(r.x, r.z) - (r.k === 't5' ? 0.35 * r.s : 0);
		rockI.push({ ...r, t, y, c: Math.cos(r.a), n: Math.sin(r.a), h: t.hi[1] * r.s });
		for (const g of t.parts.flatMap(p => p.G)) {
			const m = new THREE.Mesh(g, mat);
			m.position.set(r.x, y, r.z);
			m.rotation.y = r.a;
			m.scale.setScalar(r.s);
			m.updateMatrixWorld();
			m.matrixAutoUpdate = false;
			m.userData.st = true;
			m.userData.near = r.k === 't5';
			if (r.k === 'a') {
				// si specchia nell'acqua; le parti lontane con meno triangoli
				const b = _v.copy(g.boundingSphere.center).applyMatrix4(m.matrixWorld);
				m.userData.cave = true;
				if (Math.hypot(b.x - POOL[0], b.z - POOL[1]) - g.boundingSphere.radius * r.s > 50) m.userData.lite = lite(g, 3.2 / r.s);
			}
			world.scene.add(m);
		}
	}
	// il fascio di luce che cade dal lucernario: serve solo dove l'aria (aria.js) non puo calcolarlo davvero
	const b = (world.shaft = new THREE.Mesh(
		new THREE.CylinderGeometry(1, 1, 1, 28, 1, true),
		new THREE.ShaderMaterial({
			transparent: true,
			depthWrite: false,
			side: THREE.DoubleSide,
			...ADDB,
			uniforms: { ...U, uA: { value: 0 } },
			vertexShader:
				'varying float vY;varying vec3 vN,vW;void main(){vY=uv.y;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*vec3(normal.x,0.,normal.z));gl_Position=projectionMatrix*viewMatrix*w;}',
			fragmentShader:
				COMMON +
				'varying float vY;varying vec3 vN,vW;uniform float uA;void main(){vec3 V=normalize(uCam-vW);float f=pow(abs(dot(normalize(vN),V)),1.7);float d=.6+.5*n2(vec2(vW.x*2.+vW.z*1.4,vW.y*.8-uT*.3)*1.2);gl_FragColor=vec4(uSunC*f*d*uA*smoothstep(0.,.25,vY)*smoothstep(1.,.7,vY)*smoothstep(1.,7.,length(uCam-vW)),0.);}'
		})
	));
	b.matrixAutoUpdate = false;
	b.frustumCulled = false;
	b.renderOrder = 63;
	world.scene.add(b);
}
function stepShaft() {
	// il fascio segue sole e luna attraverso il lucernario
	const b = world.shaft,
		T = [ROCKS[0].x - 77, world.poolY + 24, ROCKS[0].z + 88],
		L = 40,
		el = SUN[1],
		A = clamp((el - 0.45) / 0.3, 0, 1) * 0.02;
	b.material.uniforms.uA.value = A;
	b.visible = !air.ok && A > 0.001 && Math.hypot(hero.pos.x - T[0], hero.pos.z - T[2]) < 90;
	if (!b.visible) return;
	_q.setFromUnitVectors(UP, _v.set(...SUN));
	b.matrix.compose(
		_v2.set(T[0] - SUN[0] * L * 0.32, T[1] - SUN[1] * L * 0.32, T[2] - SUN[2] * L * 0.32),
		_q,
		_v.set(5.2, L, 5.2)
	);
	b.matrixWorld.copy(b.matrix);
	b.matrixWorldNeedsUpdate = false;
}

// ---------------------------------------------------------------- collisioni: roccia
const near = (r, x, z, m) => Math.abs(x - r.x) < r.r * 1.35 + m && Math.abs(z - r.z) < r.r * 1.35 + m;
const toL = (r, x, y, z) => {
		const a = (x - r.x) / r.s,
			b = (z - r.z) / r.s;
		return [a * r.c - b * r.n, (y - r.y) / r.s, a * r.n + b * r.c];
	},
	toWd = (r, v) => [v[0] * r.c + v[2] * r.n, v[1], -v[0] * r.n + v[2] * r.c];
function rockDown(x, y, z, best) {
	// superficie piu alta sotto y
	for (const r of rockI) {
		if (!near(r, x, z, 0)) continue;
		const t = r.t,
			p = toL(r, x, y, z),
			i = ((p[0] - t.lo[0]) / t.cs) | 0,
			j = ((p[2] - t.lo[2]) / t.cs) | 0;
		if (i < 0 || j < 0 || i >= t.nx || j >= t.nz || p[0] < t.lo[0] || p[2] < t.lo[2]) continue;
		const c = j * t.nx + i,
			T = t.T;
		for (let k = t.st[c]; k < t.st[c + 1]; k++) {
			const o = t.L[k] * 9,
				ax = T[o],
				az = T[o + 2],
				e1x = T[o + 3] - ax,
				e1z = T[o + 5] - az,
				e2x = T[o + 6] - ax,
				e2z = T[o + 8] - az,
				d = e1x * e2z - e2x * e1z;
			if (d > -1e-7) continue;
			const qx = p[0] - ax,
				qz = p[2] - az,
				u = (qx * e2z - e2x * qz) / d,
				v = (e1x * qz - qx * e1z) / d;
			if (u < -1e-3 || v < -1e-3 || u + v > 1.001) continue;
			const h = T[o + 1] + u * (T[o + 4] - T[o + 1]) + v * (T[o + 7] - T[o + 1]);
			if (h > p[1]) continue;
			const wy = h * r.s + r.y;
			if (wy > best.y) {
				const n = nrm(crs([e1x, T[o + 4] - T[o + 1], e1z], [e2x, T[o + 7] - T[o + 1], e2z]));
				if (n[1] < 0.3) continue;
				best.y = wy;
				best.n = toWd(r, n);
				best.k = 'roccia';
			}
		}
	}
	return best;
}
function rockAbove(x, y, z, f) {
	// chiama f(quota, guarda in su?) per ogni faccia di roccia sopra il punto
	for (const r of rockI) {
		if (!near(r, x, z, 0)) continue;
		const t = r.t,
			T = t.T,
			p = toL(r, x, y, z),
			i = ((p[0] - t.lo[0]) / t.cs) | 0,
			j = ((p[2] - t.lo[2]) / t.cs) | 0;
		if (i < 0 || j < 0 || i >= t.nx || j >= t.nz || p[0] < t.lo[0] || p[2] < t.lo[2]) continue;
		for (let c = j * t.nx + i, k = t.st[c]; k < t.st[c + 1]; k++) {
			const o = t.L[k] * 9,
				ax = T[o],
				az = T[o + 2],
				e1x = T[o + 3] - ax,
				e1z = T[o + 5] - az,
				e2x = T[o + 6] - ax,
				e2z = T[o + 8] - az,
				d = e1x * e2z - e2x * e1z;
			if (Math.abs(d) < 1e-9) continue;
			const u = ((p[0] - ax) * e2z - e2x * (p[2] - az)) / d,
				v = (e1x * (p[2] - az) - (p[0] - ax) * e1z) / d;
			if (u < 0 || v < 0 || u + v >= 1) continue;
			const h = T[o + 1] + u * (T[o + 4] - T[o + 1]) + v * (T[o + 7] - T[o + 1]);
			if (h > p[1]) f(h * r.s + r.y, d < 0);
		}
	}
}
// dentro la roccia piena? sopra la testa le facce che guardano in su sono piu di quelle che guardano in giu
function rockIn(x, y, z) {
	let s = 0;
	rockAbove(x, y, z, (h, up) => (s += up ? 1 : -1));
	return s > 0;
}
// quota del soffitto di roccia sopra un punto, 0 se c'e il cielo
function rockRoof(x, y, z) {
	let m = 1e9;
	rockAbove(x, y, z, (h, up) => up || (m = Math.min(m, h)));
	return m < 1e9 ? m : 0;
}
function closest(p, T, o) {
	// punto del triangolo piu vicino
	const a = [T[o], T[o + 1], T[o + 2]],
		b = [T[o + 3], T[o + 4], T[o + 5]],
		c = [T[o + 6], T[o + 7], T[o + 8]],
		ab = sub(b, a),
		ac = sub(c, a),
		ap = sub(p, a),
		d1 = dot(ab, ap),
		d2 = dot(ac, ap);
	if (d1 <= 0 && d2 <= 0) return a;
	const bp = sub(p, b),
		d3 = dot(ab, bp),
		d4 = dot(ac, bp);
	if (d3 >= 0 && d4 <= d3) return b;
	const vc = d1 * d4 - d3 * d2;
	if (vc <= 0 && d1 >= 0 && d3 <= 0) return mad(a, ab, d1 / (d1 - d3));
	const cp = sub(p, c),
		d5 = dot(ab, cp),
		d6 = dot(ac, cp);
	if (d6 >= 0 && d5 <= d6) return c;
	const vb = d5 * d2 - d1 * d6;
	if (vb <= 0 && d2 >= 0 && d6 <= 0) return mad(a, ac, d2 / (d2 - d6));
	const va = d3 * d6 - d5 * d4;
	if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) return mad(b, sub(c, b), (d4 - d3) / (d4 - d3 + (d5 - d6)));
	const q = 1 / (va + vb + vc);
	return add(add(a, mul(ab, vb * q)), mul(ac, vc * q));
}
function rockPush(p, R, hit) {
	// spinge una sfera fuori dalla roccia; hit raccoglie la normale dell'urto
	for (const r of rockI) {
		if (!near(r, p[0], p[2], R)) continue;
		const t = r.t,
			T = t.T,
			rr = R / r.s;
		let q = toL(r, ...p),
			moved = false;
		const i0 = Math.max(0, ((q[0] - rr - t.lo[0]) / t.cs) | 0),
			i1 = Math.min(t.nx - 1, ((q[0] + rr - t.lo[0]) / t.cs) | 0),
			j0 = Math.max(0, ((q[2] - rr - t.lo[2]) / t.cs) | 0),
			j1 = Math.min(t.nz - 1, ((q[2] + rr - t.lo[2]) / t.cs) | 0);
		for (let j = j0; j <= j1; j++)
			for (let i = i0; i <= i1; i++) {
				const c = j * t.nx + i;
				for (let k = t.st[c]; k < t.st[c + 1]; k++) {
					const o = t.L[k] * 9,
						y0 = Math.min(T[o + 1], T[o + 4], T[o + 7]),
						y1 = Math.max(T[o + 1], T[o + 4], T[o + 7]);
					if (y0 > q[1] + rr || y1 < q[1] - rr) continue;
					const cp = closest(q, T, o),
						d = sub(q, cp),
						l = len(d);
					if (l > rr) continue;
					const n = nrm(
						crs(
							[T[o + 3] - T[o], T[o + 4] - T[o + 1], T[o + 5] - T[o + 2]],
							[T[o + 6] - T[o], T[o + 7] - T[o + 1], T[o + 8] - T[o + 2]]
						)
					);
					if (n[1] > 0.62) continue;
					const side = dot(d, n);
					let dir = side > 0 && l > 1e-4 ? mul(d, 1 / l) : n,
						amt = side > 0 ? rr - l : rr + l;
					dir = [dir[0], 0, dir[2]];
					const hl = Math.hypot(dir[0], dir[2]);
					if (hl < 0.15) continue;
					dir = [dir[0] / hl, 0, dir[2] / hl];
					amt = Math.min(amt / Math.max(hl, 0.5), rr * 1.2);
					q = mad(q, dir, amt);
					moved = true;
					if (hit) hit.push(toWd(r, dir));
				}
			}
		if (moved) {
			const w = toWd(r, q);
			p[0] = w[0] * r.s + r.x;
			p[2] = w[2] * r.s + r.z;
		}
	}
}
function rockRay(a, b) {
	// quanto si puo andare da a verso b (0..1) prima di toccare roccia
	let f = 1;
	const L = Math.hypot(b[0] - a[0], b[2] - a[2]);
	for (const r of rockI) {
		if (!near(r, a[0], a[2], L)) continue;
		const t = r.t,
			T = t.T,
			p = toL(r, ...a),
			e = sub(toL(r, ...b), p),
			n = Math.max(2, Math.ceil(Math.hypot(e[0], e[2]) / (t.cs * 0.4)));
		let lc = -1;
		for (let s = 0; s <= n; s++) {
			const i = ((p[0] + (e[0] * s) / n - t.lo[0]) / t.cs) | 0,
				j = ((p[2] + (e[2] * s) / n - t.lo[2]) / t.cs) | 0;
			if (i < 0 || j < 0 || i >= t.nx || j >= t.nz) continue;
			const c = j * t.nx + i;
			if (c === lc) continue;
			lc = c;
			for (let k = t.st[c]; k < t.st[c + 1]; k++) {
				const o = t.L[k] * 9,
					A = [T[o], T[o + 1], T[o + 2]],
					u = [T[o + 3] - A[0], T[o + 4] - A[1], T[o + 5] - A[2]],
					v = [T[o + 6] - A[0], T[o + 7] - A[1], T[o + 8] - A[2]],
					h = crs(e, v),
					dt = dot(u, h);
				if (Math.abs(dt) < 1e-9) continue;
				const g = 1 / dt,
					w = sub(p, A),
					x = g * dot(w, h);
				if (x < 0 || x > 1) continue;
				const q = crs(w, u),
					y = g * dot(e, q);
				if (y < 0 || x + y > 1) continue;
				const d = g * dot(v, q);
				if (d > 0 && d < f) f = d;
			}
			if (f < s / n) break;
		}
	}
	return f;
}
