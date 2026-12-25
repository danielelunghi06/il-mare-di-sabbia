'use strict';
// Noi, ottomila anni dopo. La nostra epoca e diventata roccia: sta dalla parte della terra, quindi e realistica, bianca come osso.
// Una strada che scende verso il centro, un tram che affiora come una balena, la foresta di guglie con un nido in cima.

const OSSO_ = [0.6, 0.53, 0.43],
	OSSO2 = [0.72, 0.66, 0.56],
	RUGG = [0.33, 0.17, 0.09],
	VUOTO = [0.05, 0.045, 0.042],
	ASSI = [
		[1, 0, 0],
		[0, 1, 0],
		[0, 0, 1]
	];
const FOSS_VS = `attribute vec4 aC;attribute vec2 aU;varying vec3 vW,vN;varying vec4 vC;varying vec2 vU;
void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;vC=aC;vU=aU;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FOSS_FS =
	COMMON +
	`varying vec3 vW,vN;varying vec4 vC;varying vec2 vU;uniform sampler2D uGA,uRA,uRN,uVI,uTx;uniform float uSb;
void main(){
 vec3 n=normalize(vN),V=normalize(uCam-vW);if(!gl_FrontFacing)n=-n;float dist=length(uCam-vW),nf=1.-smoothstep(30.,140.,dist);
 vec3 w=pow(abs(n),vec3(4.));w/=w.x+w.y+w.z;vec2 ux=vW.zy,uy=vW.xz,uz=vW.xy;const float s=1./4.6;
 vec3 t=texture2D(uRA,ux*s).rgb*w.x+texture2D(uRA,uy*s).rgb*w.y+texture2D(uRA,uz*s).rgb*w.z,nx=texture2D(uRN,ux*s).rgb,ny=texture2D(uRN,uy*s).rgb,nz=texture2D(uRN,uz*s).rgb;
 vec3 g0=normalize(n);n=normalize(n+(vec3(0.,nx.g*2.-1.,nx.r*2.-1.)*w.x+vec3(ny.r*2.-1.,0.,ny.g*2.-1.)*w.y+vec3(nz.r*2.-1.,nz.g*2.-1.,0.)*w.z)*BUMP*nf);
 float ht=nx.b*w.x+ny.b*w.y+nz.b*w.z,l=dot(t,vec3(.333))*1.95;
 vec3 a=vC.rgb*vC.rgb;float ru=vC.a;
 #ifdef SCRITTA
 {float m=texture2D(uTx,vU).r*smoothstep(.30,.52,nS(vU*vec2(26.,13.)).r*.6+nS(vU*vec2(70.,40.)).g*.4+.12);a=mix(a,vec3(.075,.13,.115),m*.86);}
 #endif
 // sedimento: righe orizzontali, colature di ferro, crepe scure
 #ifdef MARMO
 float b1=nS(vW.xz*.31+vW.y*.17).r;a*=mix(1.,l,.32)*(.86+.22*b1);a*=.86+.2*smoothstep(.10,.52,ht);
 {vec2 o=vec2(n2(vW.xz*.55+vW.y*.4),n2(vW.zy*.6+3.));float ve=abs(n2(vec2(vW.x+vW.z*.8,vW.y*.7+vW.x*.5)*.62+o*2.4)-.5);a*=mix(vec3(.62,.60,.66),vec3(1.),smoothstep(.0,.055,ve));}
 #else
 float q=vW.y*1.6+vW.x*.12+2.*n2(vW.xz*.4),b1=texture2D(uNoise,vec2(q*2.1,5.5)/256.).r;a*=mix(1.,l,.80)*(.80+.36*b1);a*=.62+.62*smoothstep(.10,.52,ht);
 #endif
 float st=smoothstep(.52,.80,n2(vec2((vW.x+vW.z)*2.6,vW.y*.22))*.6+n2(vec2((vW.x-vW.z)*7.,vW.y*.5))*.4)*(1.-smoothstep(.3,.8,g0.y));
 #ifdef MARMO
 a*=mix(vec3(1.),vec3(.40,.35,.32),st*(.25+.75*ru));
 #else
 a=mix(a,mix(vec3(.30,.13,.055),vec3(.46,.27,.13),b1),st*(.30+.55*ru));
 #endif
 float gh=vW.y-gndH(vW.xz),nz_=nS(vW.xz*.9+vW.y*.3).r;
 // il virus prova anche con noi: un'ombra di labirinto vicino a terra
 {vec2 vu=w.y>.5?uy:w.x>w.z?ux:uz;float v=texture2D(uVI,vu/3.4).r,m=smoothstep(.50,.62,v)*smoothstep(.40,.75,nS(vu*.35+3.).g+.35*smoothstep(3.,.0,gh))*nf;a=mix(a,a*vec3(.50,.55,.46),m*.55);}
 float sab=max(smoothstep(.45*uSb,.0,gh-.55*nz_*uSb),smoothstep(.80,.97,g0.y+.26*(nz_-.5))*.80*uSb);vec3 sc=mix(vec3(.46,.28,.155),vec3(.66,.43,.25),nz_);a=mix(a,sc,sab);n=normalize(mix(n,normalize(g0+vec3(0.,.4,0.)),sab*.7));
 float sky=max(texture2D(uGA,(vW.xz+${HALF.toFixed(1)})/${SIZE.toFixed(1)}).r,.14),ao=sky*mix(.42,1.,smoothstep(-.1,.9,gh))*(.70+.30*ht),vis=min(terrVis(vW),shad(vW,g0)),nl=max(dot(n,uSun),0.);
 #ifdef ORO
 vec3 R=reflect(-V,normalize(mix(g0,n,.25)));vec3 cie=mix(fogc(R),uAmbS*.9+uAmbA*.5,smoothstep(0.,.5,R.y));cie=mix(nal(vec3(.50,.335,.205))*(uSunC*max(uSun.y,0.)*.6+uAmbA*.5),cie,smoothstep(-.1,.05,R.y));
 vec3 c=vec3(1.,.62,.17)*(cie*cie*1.1+cie*.28+uSunC*(pow(max(dot(R,uSun),0.),26.)*5.*vis+.24*nl*vis))*(.75+.35*l)+vec3(1.,.72,.28)*lights(vW,n)*.6+vec3(.10,.065,.02)*uNight;
 #else
 vec3 c=nal(a)*(uSunC*1.10*nl*vis+ambient(n)*1.18*ao)+a*lights(vW,n);c+=a*vec3(1.,.70,.48)*dot(uSunC,vec3(.333))*.20*ao*(1.-ao)*4.*(1.-uNight*.75);
 c+=(uSunC*.08*vis+uAmbS*.05*ao)*pow(1.-max(dot(n,V),0.),4.);
 #endif
 float T=fogT(vW);gl_FragColor=vec4(outc(c*T+fogc(-V)*(1.-T)),0.);
}`;
const fossMat = (o = {}) =>
	new THREE.ShaderMaterial({
		vertexShader: FOSS_VS,
		fragmentShader: FOSS_FS,
		side: THREE.DoubleSide,
		defines: { ...(o.oro ? { ORO: 1 } : {}), ...(o.tx ? { SCRITTA: 1 } : {}), ...(o.marmo ? { MARMO: 1 } : {}), BUMP: o.marmo ? '.26' : '.62' },
		uniforms: { ...U, uTx: { value: o.tx || null }, uSb: { value: o.sabbia ?? 1 } }
	});

// forme consumate dal tempo
class Fos extends Nat {
	// blocco con gli spigoli mangiati: centro c, mezzi lati h, assi R
	blocco(c, h, col, o = {}) {
		const R = o.R || ASSI,
			r = Math.min(o.r ?? 0.14, Math.min(...h) * 0.9),
			amp = o.amp ?? 0.035,
			sd = o.sd ?? c[0] * 1.7 + c[2] * 2.3,
			d = o.d || 0.7;
		for (let ax = 0; ax < 3; ax++)
			for (const s of [-1, 1]) {
				const u = (ax + 1) % 3,
					v = (ax + 2) % 3,
					nu = clamp(Math.ceil((2 * h[u]) / d), 1, 14),
					nv = clamp(Math.ceil((2 * h[v]) / d), 1, 14),
					b = this.p.length / 3; // due file strette lungo lo spigolo, per arrotondarlo
				const pos = (i, n, H) => (i === 0 ? -H : i === n + 2 ? H : i === 1 ? -H + r : i === n + 1 ? H - r : lerp(-H + r, H - r, (i - 1) / n));
				for (let j = 0; j <= nv + 2; j++)
					for (let i = 0; i <= nu + 2; i++) {
						const p = [0, 0, 0];
						p[ax] = s * h[ax];
						p[u] = pos(i, nu, h[u]);
						p[v] = pos(j, nv, h[v]);
						const q = p.map((x, k) => clamp(x, -(h[k] - r), h[k] - r)),
							dv = nrm(sub(p, q)),
							e = add(q, mul(dv, r)),
							nz = amp * (1.1 * pn(e[0] * 1.3 + sd, e[1] * 1.3 + e[2] * 0.9) + 0.8 * pn(e[2] * 3.1 + sd, e[1] * 3.1 - e[0] * 2.3)) - amp * 2.6 * sst(0.28, 0.6, pn(e[0] * 0.9 + sd * 3, e[1] * 0.8 + e[2] * 1.1 + 7)),
							g = add(e, mul(dv, nz));
						this.p.push(...add(c, add(add(mul(R[0], g[0]), mul(R[1], g[1])), mul(R[2], g[2]))));
						this.att({ col, gl: o.ru ?? 0.4 }, i / (nu + 2), (j / (nv + 2)) * TAU);
					}
				const m = nu + 3;
				for (let j = 0; j < nv + 2; j++)
					for (let i = 0; i < nu + 2; i++) {
						const a = b + j * m + i;
						s > 0 ? this.i.push(a, a + 1, a + m + 1, a, a + m + 1, a + m) : this.i.push(a, a + m + 1, a + 1, a, a + m, a + m + 1);
					}
			}
	}
	palo(P, r, col, o = {}) {
		const sd = P[0][0] * 3.1 + P[0][2];
		this.loft(P, r, o.r2, { n: o.n, m: o.m || 7, col, gl: o.ru ?? 0.5, up: o.up, shape: o.shape || ((u, a) => 1 + 0.09 * pn(u * 9 + sd, a * 1.3) - 0.22 * sst(0.3, 0.6, pn(u * 6 + sd, a + 5))) });
	}
	// sposta e gira tutto quello che e stato aggiunto da un certo punto in poi
	metti(da, at, yaw = 0, tilt = [0, 0], s = 1) {
		const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(tilt[0], yaw, tilt[1], 'YXZ')).scale(new THREE.Vector3(s, s, s)),
			v = new THREE.Vector3();
		m.setPosition(...at);
		for (let i = da * 3; i < this.p.length; i += 3) {
			v.set(this.p[i], this.p[i + 1], this.p[i + 2]).applyMatrix4(m);
			this.p[i] = v.x;
			this.p[i + 1] = v.y;
			this.p[i + 2] = v.z;
		}
		return m;
	}
	get ora() {
		return this.p.length / 3;
	}
	geo() {
		// i vertici che coincidono condividono la normale, cosi gli spigoli consumati non hanno cuciture
		const g = this.geometry(),
			P = g.attributes.position.array,
			N = g.attributes.normal.array,
			M = new Map();
		for (let i = 0; i < P.length; i += 3) {
			const k = `${Math.round(P[i] * 500)},${Math.round(P[i + 1] * 500)},${Math.round(P[i + 2] * 500)}`,
				q = M.get(k);
			if (q) {
				q[0] += N[i];
				q[1] += N[i + 1];
				q[2] += N[i + 2];
				q.push(i);
			} else M.set(k, [N[i], N[i + 1], N[i + 2], i]);
		}
		for (const q of M.values()) {
			const n = nrm([q[0], q[1], q[2]]);
			for (let j = 3; j < q.length; j++) N.set(n, q[j]);
		}
		return g;
	}
}
const fossili = { M: [], punti: {} };
function posaFossile(b, o = {}) {
	const m = new THREE.Mesh(b.geo(), o.mat || (fossili.mat ??= fossMat()));
	m.matrixAutoUpdate = false;
	m.updateMatrixWorld();
	m.geometry.computeBoundingSphere();
	world.scene.add(m);
	fossili.M.push(m);
	ombraLieve(m, o.cella || 0.16);
	if (o.lod) daLontano(m, o.lod, o.dist || 90);
	return m;
}

// ---------------------------------------------------------------- le cose della strada
function lampione(b, r) {
	const H = 7.4;
	b.blocco([0, 0.35, 0], [0.26, 0.4, 0.26], OSSO_, { r: 0.1, d: 0.5 });
	b.palo(
		[
			[0, 0.4, 0],
			[0, H * 0.55, 0],
			[0, H * 0.86, 0],
			[0.35, H * 0.98, 0],
			[1.1, H * 1.02, 0],
			[1.75, H, 0]
		],
		[0.13, 0.1, 0.085, 0.07, 0.06, 0.05],
		OSSO2,
		{ n: 22, ru: 0.6 }
	);
	b.ball([2.05, H - 0.03, 0], [0.46, 0.12, 0.2], { m: 10, col: OSSO_, gl: 0.4 });
	b.ball([2.1, H - 0.11, 0], [0.3, 0.08, 0.14], { m: 8, col: VUOTO, gl: 0 });
}
function semaforo(b, o = {}) {
	const H = o.H || 3.5;
	b.palo(
		[
			[0, 0, 0],
			[0, H * 0.5, 0],
			[0, H, 0]
		],
		[0.085, 0.075, 0.07],
		OSSO_,
		{ n: 8, ru: 0.7 }
	);
	b.blocco([0, H + 0.42, 0.03], [0.19, 0.56, 0.15], [0.24, 0.215, 0.18], { r: 0.05, d: 0.3, amp: 0.014 });
	for (let i = 0; i < 3; i++) {
		const y = H + 0.77 - i * 0.35;
		b.loft(
			[
				[0, y, 0.17],
				[0, y + 0.015, 0.36]
			],
			[0.135, 0.15],
			undefined,
			{ n: 3, m: 12, cap: false, col: [0.2, 0.18, 0.15], gl: 0.3, shape: (u, a) => (Math.sin(a) < -0.35 ? 1 - 0.0 : 1) }
		);
		b.ball([0, y, 0.18], [0.115, 0.115, 0.035], { m: 12, col: [[0.34, 0.035, 0.025], [0.42, 0.22, 0.02], [0.03, 0.2, 0.1]][i], gl: 0 });
	}
}
function cartello(b, k) {
	b.palo(
		[
			[0, 0, 0],
			[0, 1.5, 0],
			[0, 2.9, 0]
		],
		0.045,
		OSSO_,
		{ n: 6, m: 6, ru: 0.8 }
	);
	const n = [3, 8, 24][k],
		R = [0.5, 0.42, 0.38][k];
	b.loft(
		[
			[0, 2.75, 0.03],
			[0, 2.75, 0.075]
		],
		R,
		undefined,
		{ n: 2, m: n, col: (u, a) => (k === 1 ? [0.36, 0.1, 0.07] : OSSO2), gl: 0.4, up: [0, 1, 0] }
	);
	if (k !== 1) b.loft([[0, 2.75, 0.07], [0, 2.75, 0.086]], R * 0.72, undefined, { n: 2, m: n, col: [0.5, 0.46, 0.38], gl: 0.2 });
}
function auto(b, r) {
	// una berlina ridotta a guscio: fiancate, cofano, padiglione su sei montanti, vetri spariti, sedili e volante ancora al loro posto
	const L = 2.05,
		W = 0.84,
		tubo = (P, q, col = OSSO2, n) => b.loft(P, q, undefined, { n, m: 6, up: ASSI[1], col, gl: 0.55 });
	b.loft([[-L, 0.52, 0], [-L * 0.94, 0.6, 0], [-L * 0.62, 0.66, 0], [-0.35, 0.68, 0], [0.55, 0.67, 0], [L * 0.72, 0.62, 0], [L * 0.95, 0.54, 0], [L, 0.48, 0]], [0.6, 0.79, W, W, W, 0.82, 0.74, 0.54], [0.17, 0.26, 0.3, 0.31, 0.3, 0.25, 0.19, 0.12], {
		n: 24, m: 20, up: ASSI[1], col: OSSO2, gl: 0.55, shape: (u, a) => Math.pow(Math.pow(Math.abs(Math.cos(a)), 6) + Math.pow(Math.abs(Math.sin(a)), 6), -1 / 6) * (1 + 0.02 * pn(u * 9, a * 2)) });
	b.blocco([-0.16, 0.93, 0], [1.0, 0.07, 0.66], VUOTO, { r: 0.05, d: 0.7 });
	for (const s of [-1, 1]) {
		// l'arco del padiglione, da un cofano all'altro
		tubo([[1.02, 0.9, s * 0.74], [0.7, 1.16, s * 0.68], [0.34, 1.4, s * 0.62], [-0.18, 1.46, s * 0.62], [-0.72, 1.41, s * 0.62], [-1.08, 1.15, s * 0.68], [-1.32, 0.92, s * 0.74]], 0.055, OSSO2, 17);
		tubo([[-0.16, 0.92, s * 0.76], [-0.17, 1.44, s * 0.63]], 0.045);
		for (const x of [-1.28, 1.3]) {
			b.loft([[x, 0.33, s * 0.6], [x, 0.33, s * 0.85]], [0.34, 0.33], undefined, { n: 3, m: 16, col: [0.16, 0.145, 0.13], gl: 0.2 });
			b.loft([[x, 0.33, s * 0.84], [x, 0.33, s * 0.875]], [0.2, 0.13], undefined, { n: 3, m: 12, col: OSSO_, gl: 0.7 });
			const P = [];
			for (let i = 0; i <= 8; i++) P.push([x + Math.cos((i / 8) * Math.PI) * 0.43, 0.34 + Math.sin((i / 8) * Math.PI) * 0.43, s * 0.845]);
			tubo(P, 0.045);
		}
		// fari e fanali: orbite vuote
		b.ball([L * 0.965, 0.6, s * 0.55], [0.07, 0.1, 0.15], { m: 10, col: VUOTO });
		b.ball([-L * 0.985, 0.64, s * 0.6], [0.05, 0.08, 0.13], { m: 8, col: [0.3, 0.07, 0.05] });
		for (const x of [-1.0, -0.16, 0.86]) b.loft([[x, 0.42, s * 0.838], [x, 0.66, s * 0.85], [x, 0.93, s * 0.8]], 0.011, undefined, { m: 4, up: ALTO_, col: VUOTO });
		b.blocco([0.14, 1.05, s * 0.34], [0.07, 0.3, 0.2], [0.3, 0.2, 0.13], { r: 0.06, d: 0.4, R: [[0.97, 0.24, 0], [-0.24, 0.97, 0], ASSI[2]] });
	}
	for (const [x, y] of [[0.34, 1.41], [-0.72, 1.42]]) tubo([[x, y, -0.62], [x, y + 0.03, 0], [x, y, 0.62]], 0.045);
	b.blocco([-0.19, 1.47, 0], [0.55, 0.035, 0.6], OSSO2, { r: 0.03, d: 0.4, amp: 0.02, ru: 0.7 });
	for (const x of [-1, 1]) tubo([[x * L * 0.96, 0.36, -0.78], [x * (L + 0.06), 0.36, -0.5], [x * (L + 0.08), 0.36, 0.5], [x * L * 0.96, 0.36, 0.78]], 0.075, OSSO_, 9);
	for (const y of [0.46, 0.52, 0.58]) tubo([[L * 1.0, y, -0.34], [L * 1.0, y, 0.34]], 0.014, VUOTO);
	// il volante
	const P = [];
	for (let i = 0; i <= 12; i++) P.push([0.52 + Math.sin((i / 12) * TAU) * 0.07, 1.1 + Math.sin((i / 12) * TAU) * 0.16, 0.34 + Math.cos((i / 12) * TAU) * 0.17]);
	b.loft(P, 0.018, undefined, { m: 5, up: ASSI[0], col: VUOTO, cap: false });
}
function tram(b, r) {
	const L = 6.6,
		W = 1.16;
	b.blocco([0, 0.62, 0], [L * 0.96, 0.3, W * 0.8], [0.34, 0.29, 0.23], { d: 0.9 });
	for (const x of [-3.9, 3.9]) for (const z of [-0.72, 0.72]) for (const d of [-0.75, 0.75]) b.loft([[x + d, 0.36, z - 0.06], [x + d, 0.36, z + 0.06]], 0.36, undefined, { n: 3, m: 14, col: [0.3, 0.25, 0.2], gl: 0.8 });
	b.blocco([0, 0.98, 0], [L, 0.09, W], OSSO_, { r: 0.05, d: 1 });
	for (const s of [-1, 1]) {
		b.blocco([0, 1.42, s * W], [L, 0.4, 0.05], OSSO2, { r: 0.05, d: 0.8, amp: 0.045, ru: 0.7 });
		b.blocco([0, 2.75, s * W], [L, 0.14, 0.06], OSSO2, { r: 0.05, d: 0.8, amp: 0.03 });
		for (let i = 0; i <= 10; i++) {
			if (r() < 0.08) continue;
			b.blocco([lerp(-L, L, i / 10), 2.22, s * W], [i % 5 ? 0.055 : 0.13, 0.5, 0.05], OSSO2, { r: 0.03, d: 0.6, amp: 0.02 });
		}
		// sedili di legno, uno dietro l'altro
		for (let i = 0; i < 7; i++)
			if (r() < 0.8) {
				const x = -4.6 + i * 1.5;
				b.blocco([x, 1.42, s * 0.72], [0.22, 0.03, 0.34], OSSO_, { r: 0.03, d: 0.5, amp: 0.02 });
				b.blocco([x - 0.22, 1.72, s * 0.72], [0.03, 0.3, 0.34], OSSO_, { r: 0.03, d: 0.5, amp: 0.02 });
			}
	}
	for (const s of [-1, 1]) {
		// testate tonde: tre finestre, un faro
		for (let i = 0; i < 7; i++) {
			const a = ((i - 3) / 3) * 1.25,
				x = s * (L + 0.62 * Math.cos(a) - 0.1),
				z = W * 0.98 * Math.sin(a) * 1.02;
			b.blocco([x, 1.4, z], [0.07, 0.42, 0.24], OSSO2, { r: 0.05, d: 0.5, R: [[Math.cos(a) * s, 0, Math.sin(a)], ASSI[1], [-Math.sin(a), 0, Math.cos(a) * s]] });
			if (i % 2 === 0) b.blocco([x, 2.25, z], [0.05, 0.5, 0.06], OSSO2, { r: 0.03, d: 0.6 });
			b.blocco([x, 2.78, z], [0.07, 0.13, 0.24], OSSO2, { r: 0.05, d: 0.5, R: [[Math.cos(a) * s, 0, Math.sin(a)], ASSI[1], [-Math.sin(a), 0, Math.cos(a) * s]] });
		}
		b.loft([[s * (L + 0.5), 1.32, 0], [s * (L + 0.74), 1.32, 0]], [0.2, 0.22], undefined, { n: 3, m: 14, col: OSSO_, gl: 0.6 });
		b.ball([s * (L + 0.72), 1.32, 0], [0.05, 0.17, 0.17], { m: 10, col: [0.55, 0.5, 0.38] });
	}
	b.loft(
		[-L - 0.55, -L * 0.8, 0, L * 0.8, L + 0.55].map(x => [x, 2.93, 0]),
		[0.72, W * 1.03, W * 1.04, W * 1.03, 0.72],
		[0.12, 0.27, 0.3, 0.27, 0.12],
		{ n: 26, m: 16, up: [0, 1, 0], col: OSSO2, gl: 0.6, shape: (u, a) => 1 + 0.035 * pn(u * 14, a * 2) - 0.1 * sst(0.35, 0.6, pn(u * 9 + 3, a * 1.4)) }
	);
	b.blocco([0, 3.24, 0], [L * 0.78, 0.13, 0.5], OSSO_, { r: 0.08, d: 0.8, amp: 0.04 });
	b.palo([[1, 3.35, 0], [-1.6, 3.9, 0.1], [-4.4, 4.75, 0.3]], [0.06, 0.05, 0.035], OSSO_, { n: 9, m: 6, ru: 0.9 });
}
// ---------------------------------------------------------------- le guglie
function figura(b, s, col, o = {}) {
	// una persona di pietra: veste, spalle, testa, braccia
	b.loft([[0, 0, 0], [0, 0.35 * s, 0], [0, 0.72 * s, 0.01 * s], [0, 0.98 * s, 0], [0, 1.2 * s, 0], [0, 1.34 * s, 0]], [0.27 * s, 0.22 * s, 0.17 * s, 0.155 * s, 0.17 * s, 0.05 * s], [0.24 * s, 0.19 * s, 0.14 * s, 0.12 * s, 0.11 * s, 0.05 * s], {
		n: 10, m: 10, up: [0, 0, 1], col, gl: 0.2, shape: (u, a) => 1 + 0.11 * (1 - u) * Math.sin(a * 7 + u * 3) });
	b.ball([0, 1.46 * s, 0.015 * s], [0.078 * s, 0.105 * s, 0.092 * s], { m: 8, col, gl: 0.1 });
	for (const x of [-1, 1]) {
		const e = o.braccia ?? 0.5;
		b.loft([[x * 0.15 * s, 1.22 * s, 0], [x * (0.27 + 0.1 * e) * s, 1.02 * s, 0.05 * s], [x * (0.3 + 0.28 * e) * s, (0.8 + 0.2 * e) * s, 0.16 * s]], [0.052 * s, 0.045 * s, 0.028 * s], undefined, { n: 5, m: 6, up: [0, 0, 1], col });
	}
}
// ---------------------------------------------------------------- la foresta di pietra: guglie, trafori, archi rampanti
const MARMO_ = [0.82, 0.74, 0.67],
	QUADRO = a => 0.8 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))), // sezione quadrata
	SPIG = a => Math.abs(Math.cos(2 * a)) < 0.4,
	ALTO_ = [0, 0, 1];
function pinnacolo(b, x, y, z, q, h, col) {
	// fusto quadrato, cornice, piramide con le foglie di pietra sugli spigoli, bocciolo in cima
	const N = 10;
	b.loft([[x, y, z], [x, y + h * 0.4, z]], q, undefined, { n: 2, m: 8, up: ALTO_, cap: false, col, gl: 0.2, shape: (u, a) => QUADRO(a) });
	b.loft([[x, y + h * 0.36, z], [x, y + h * 0.41, z]], [q * 1.1, q * 1.4], undefined, { n: 2, m: 8, up: ALTO_, col, gl: 0.2, shape: (u, a) => QUADRO(a) });
	b.loft([[x, y + h * 0.4, z], [x, y + h * 0.93, z]], [q * 1.02, q * 0.14], undefined, { n: N, m: 8, up: ALTO_, cap: false, col, gl: 0.2, shape: (u, a) => QUADRO(a) * (SPIG(a) && Math.round(u * (N - 1)) % 2 ? 1.5 : 0.92) });
	b.ball([x, y + h * 0.95, z], [q * 0.4, h * 0.05, q * 0.4], { m: 5, col, gl: 0.2 });
}
// arco a sesto acuto tra due piedi, con lo stesso raggio dei due centri: il gotico sta tutto qui
function ogiva(b, A, B, h, q, col) {
	const P = [],
		f = 1 / 0.866;
	for (let i = 0; i <= 8; i++) {
		const s = i <= 4 ? 1 : -1,
			t = ((i <= 4 ? i : 8 - i) / 4) * (Math.PI / 3),
			x = 1 - Math.cos(t);
		P.push(add(mix3(s > 0 ? A : B, s > 0 ? B : A, x), [0, Math.sin(t) * f * h, 0]));
	}
	b.loft(P, q, undefined, { m: 4, up: nrm(crs(sub(B, A), ASSI[1])), col, gl: 0.2, cap: false });
}
function finestra(b, O, d, w, H, q, col) {
	// due luci, un occhio di pietra e l'arco che le tiene insieme
	const L = (x, y) => [O[0] + d[0] * x, O[1] + y, O[2] + d[2] * x],
		h = w * 0.95,
		y1 = H - h,
		asta = (x, y0, y, k = 1) => b.loft([L(x, y0), L(x, y)], q * k, undefined, { n: 2, m: 5, up: d, col, gl: 0.15, cap: false }),
		cerchio = (x, y, r0) => {
			const P = [];
			for (let i = 0; i <= 10; i++) P.push(L(x + Math.cos((i / 10) * TAU) * r0, y + Math.sin((i / 10) * TAU) * r0));
			b.loft(P, q * 0.55, undefined, { m: 4, up: crs(d, ASSI[1]), col, gl: 0.15, cap: false });
		};
	asta(-w / 2, 0, y1, 1.15);
	asta(w / 2, 0, y1, 1.15);
	asta(0, 0, y1, 0.8);
	ogiva(b, L(-w / 2, y1), L(w / 2, y1), h, q * 1.1, col);
	ogiva(b, L(-w / 2, y1 - h * 0.1), L(0, y1 - h * 0.1), h * 0.5, q * 0.65, col);
	ogiva(b, L(0, y1 - h * 0.1), L(w / 2, y1 - h * 0.1), h * 0.5, q * 0.65, col);
	cerchio(0, y1 + h * 0.5, w * 0.155);
}
function timpano(b, O, d, w, h, q, col) {
	const L = (x, y) => [O[0] + d[0] * x, O[1] + y, O[2] + d[2] * x];
	b.loft([L(-w / 2, 0), L(0, h), L(w / 2, 0)], q, undefined, { m: 4, up: crs(d, ASSI[1]), col, gl: 0.2 });
	b.ball(L(0, h + q), [q * 1.9, q * 2.6, q * 1.9], { m: 5, col, gl: 0.2 });
}
function guglia(b, r, H, w, st = true, ricca = true) {
	const h1 = H * 0.34,
		h2 = H * 0.54,
		col = MARMO_,
		sott = (x, z, y0, y1, q) => b.loft([[x, y0, z], [x, y1, z]], q, undefined, { n: 2, m: 5, up: ALTO_, col, gl: 0.15, cap: false });
	// nucleo in ombra e colonnine staccate: da qui viene l'aria di pizzo
	b.loft([[0, -2, 0], [0, h1, 0]], w * 0.6, undefined, { n: 3, m: 8, up: ALTO_, col: mul(MARMO_, 0.5), gl: 0.3 });
	for (let i = 0; i < 8; i++) {
		const a = (i / 8) * TAU + Math.PI / 8,
			x = Math.cos(a) * w * 0.88,
			z = Math.sin(a) * w * 0.88,
			c = a + Math.PI / 8,
			d = [-Math.sin(c), 0, Math.cos(c)],
			O = [Math.cos(c) * w * 0.84, 0, Math.sin(c) * w * 0.84],
			l = w * 0.62;
		sott(x, z, -2, h1, w * 0.095);
		pinnacolo(b, x, h1, z, w * 0.12, H * (i % 2 ? 0.15 : 0.2), col);
		if (r() < 0.9) {
			ogiva(b, add(O, [d[0] * -l * 0.5, h1 - l * 0.95, d[2] * -l * 0.5]), add(O, [d[0] * l * 0.5, h1 - l * 0.95, d[2] * l * 0.5]), l * 0.9, w * 0.05, col);
			if (ricca && i % 2) timpano(b, add(O, [0, h1 - l * 0.35, 0]), d, l * 1.1, l * 1.25, w * 0.05, col);
		}
	}
	for (const y of [0.09, 0.2, 0.335]) b.loft([[0, H * y - 0.04, 0], [0, H * y + 0.05, 0]], [w * 0.96, w * 1.06], undefined, { n: 2, m: 8, up: ALTO_, col, gl: 0.3 });
	// secondo ordine
	b.loft([[0, h1, 0], [0, h2, 0]], [w * 0.36, w * 0.3], undefined, { n: 3, m: 8, up: ALTO_, col: mul(MARMO_, 0.72), gl: 0.2 });
	for (let i = 0; i < 4; i++) {
		const a = (i / 4) * TAU + Math.PI / 4,
			x = Math.cos(a) * w * 0.5,
			z = Math.sin(a) * w * 0.5,
			c = a + Math.PI / 4,
			d = [-Math.sin(c), 0, Math.cos(c)];
		sott(x, z, h1, h2, w * 0.08);
		pinnacolo(b, x, h2, z, w * 0.1, H * 0.15, col);
		timpano(b, [Math.cos(c) * w * 0.38, h2 - w * 0.1, Math.sin(c) * w * 0.38], d, w * 0.6, w * 0.7, w * 0.05, col);
	}
	// l'ago, con le foglie che si arrampicano sugli spigoli
	const N = 26;
	b.loft([[0, h2, 0], [0, H * 0.8, 0], [0, H, 0]], [w * 0.3, w * 0.14, 0.05], undefined, { n: N, m: 8, up: ALTO_, col, gl: 0.2, shape: (u, a) => QUADRO(a) * (SPIG(a) && Math.round(u * (N - 1)) % 2 ? 1.75 : 0.95) });
	b.loft([[0, H - 0.05, 0], [0, H + 0.04, 0]], [0.16, 0.26], undefined, { n: 2, m: 8, up: ALTO_, col, gl: 0.2 });
	if (st) {
		const o = b.ora;
		figura(b, 1.05, MARMO_, { braccia: r() * 0.7 });
		b.metti(o, [0, H, 0], r() * 6, [0, 0], 0.9 + 0.35 * r());
	}
}
function arco(b, a, c) {
	// arco rampante: la curva che porta, il dorso dritto con le foglie, le colonnine in mezzo
	const P = [],
		n = 9;
	for (let i = 0; i < n; i++) {
		const u = i / (n - 1);
		P.push([lerp(a[0], c[0], u), lerp(a[1], c[1] + 0.5, Math.sin((u * Math.PI) / 2)), lerp(a[2], c[2], u)]);
	}
	b.loft(P, 0.13, 0.2, { m: 6, up: ASSI[1], col: MARMO_, gl: 0.25 });
	const A = add(a, [0, 1.9, 0]),
		C = add(c, [0, 1.35, 0]);
	b.loft([A, C], 0.1, 0.13, { n: 15, m: 6, up: ASSI[1], col: MARMO_, gl: 0.25, shape: (u, g) => (Math.sin(g) > 0.5 && Math.round(u * 14) % 2 ? 2.3 : 1) });
	for (let i = 1; i < 6; i++) {
		const u = i / 7,
			p = P[Math.round(u * (n - 1))],
			t = mix3(A, C, Math.round(u * (n - 1)) / (n - 1));
		if (t[1] - p[1] > 0.25) b.loft([p, t], 0.055, undefined, { n: 2, m: 4, up: ALTO_, col: MARMO_, gl: 0.2, cap: false });
	}
}
function balaustra(b, P, k, r) {
	// archetti e trafori tra una guglia e l'altra, con qualche buco
	const n = P.length - 1;
	for (let i = 0; i < n; i++) {
		if (r() < 0.12) continue;
		const A = P[i],
			B = P[i + 1],
			h = 1.02;
		b.loft([add(A, [0, h, 0]), add(B, [0, h, 0])], 0.075, 0.055, { m: 6, up: ASSI[1], col: MARMO_, gl: 0.25 });
		b.loft([add(A, [0, 0.16, 0]), add(B, [0, 0.16, 0])], 0.08, 0.06, { m: 6, up: ASSI[1], col: MARMO_, gl: 0.25 });
		const M = mix3(A, B, 0.5);
		for (const [p, q] of [[A, M], [M, B]]) ogiva(b, add(p, [0, 0.5, 0]), add(q, [0, 0.5, 0]), 0.44, 0.032, MARMO_);
		b.loft([add(M, [0, 0.16, 0]), add(M, [0, 0.52, 0])], 0.035, undefined, { n: 2, m: 4, up: ALTO_, col: MARMO_, cap: false });
		pinnacolo(b, A[0], A[1] - 0.5, A[2], 0.085, i % 2 ? 2.1 : 2.6, MARMO_);
	}
}
const DUOMO = { x: 62, z: 330, yaw: 0.5 };
function buildDuomo() {
	const r = rng(1386),
		b = new Fos(),
		{ x, z, yaw } = DUOMO,
		c = Math.cos(yaw),
		s = Math.sin(yaw),
		W = (u, v) => [x + u * c + v * s, z - u * s + v * c],
		y0 = groundAt(x, z),
		quota = -1.2, // il piano delle terrazze: la sabbia ci arriva quasi sopra
		LV = [y0 + quota],
		at = (u, v, y) => {
			const q = W(u, v);
			return [q[0], LV[0] + y, q[1]];
		};
	const R = [[c, 0, -s], ASSI[1], [s, 0, c]];
	// navata che affiora: lastroni inclinati, crinale traforato
	for (const v of [-1, 1])
		for (let i = 0; i < 7; i++) {
			const u = -24 + i * 8;
			b.blocco(at(u, v * 8.6, 0.6 - 0.2 * r()), [4.05, 0.35, 4.6], OSSO_, { R, d: 1.6, amp: 0.09, r: 0.16 });
			b.blocco(at(u, v * 3.2, 3.1), [4.05, 0.3, 3.3], OSSO2, { R: [R[0], nrm(add(R[1], mul(R[2], v * 0.24))), nrm(add(R[2], mul(R[1], -v * 0.24)))], d: 1.6, amp: 0.08, r: 0.16 });
		}
	for (let i = 0; i < 27; i++) {
		if (r() < 0.14 || Math.abs(-26 + i * 2 - 4) < 5) continue;
		const A = at(-27 + i * 2, 0, 3.75),
			B = at(-25 + i * 2, 0, 3.75);
		ogiva(b, A, B, 1.25, 0.06, MARMO_);
		pinnacolo(b, ...A, 0.1, i % 2 ? 1.5 : 2.2, MARMO_);
	}
	for (const v of [-1, 1])
		for (let i = 0; i < 8; i++) {
			const u = -28 + i * 8,
				q = b.ora,
				H = (i % 2 ? 9.5 : 12) * (0.85 + 0.35 * r()),
				rotta = r() < 0.18;
			guglia(b, r, H, 0.82 + 0.15 * r(), !rotta);
			const p = at(u, v * 13, 0.4);
			b.metti(q, p, yaw + r() * 0.2, [(r() - 0.5) * (rotta ? 0.5 : 0.09), (r() - 0.5) * (rotta ? 0.5 : 0.09)]);
			storia.cil.push([p[0], p[2], 1, p[1] - 3, p[1] + H * 0.5]);
			if (Math.abs(u - 4) > 5) arco(b, at(u, v * 12.2, 2.0), at(u, v * 5.4, 3.3));
			if (i < 7) {
				const P = [];
				for (let k = 0; k <= 5; k++) P.push(at(u + 1.1 + k * 1.16, v * 13.2, 0.5));
				balaustra(b, P, 0, r);
				b.loft([add(P[5], [0, -0.4, 0]), add(P[5], [0, 1.1, 0])], 0.09, undefined, { n: 2, m: 6, up: ALTO_, col: MARMO_ });
				storia.seg.push([P[0][0], P[0][2], P[5][0], P[5][2], LV[0] - 1, LV[0] + 1.4, 0.15]);
			}
		}
	// la torre di mezzo
	const q = b.ora,
		ot = (u, a) => 1 / Math.cos(((a + TAU / 16) % (TAU / 8)) - TAU / 16), // ottagono
		T = 44;
	b.loft([[0, -2, 0], [0, 3, 0], [0, 6.2, 0]], [4.5, 4.4, 4.3], undefined, { n: 8, m: 16, up: ALTO_, col: mul(MARMO_, 0.55), gl: 0.35, shape: ot });
	b.loft([[0, 6.0, 0], [0, 6.35, 0]], [4.95, 5.25], undefined, { n: 2, m: 16, up: ALTO_, col: MARMO_, gl: 0.3, shape: ot });
	b.loft([[0, 6.3, 0], [0, 7.6, 0], [0, 9.2, 0], [0, 10.9, 0]], [4.4, 3.2, 2.0, 1.5], undefined, { n: 11, m: 16, up: ALTO_, col: OSSO2, gl: 0.3, shape: ot });
	b.loft([[0, 10.6, 0], [0, 15, 0], [0, 22, 0], [0, 25.5, 0]], [1.3, 1.0, 0.56, 0.36], undefined, { n: T, m: 16, up: ALTO_, col: MARMO_, gl: 0.2, shape: (u, a) => (Math.abs(Math.sin(a * 4)) < 0.1 ? (Math.round(u * (T - 1)) % 2 ? 1.42 : 1.08) : 0.86) });
	for (let i = 0; i < 8; i++) {
		const a = (i / 8) * TAU,
			e = a + TAU / 16,
			d = [-Math.sin(e), 0, Math.cos(e)],
			P = (g, y, k) => [Math.cos(g) * k, y, Math.sin(g) * k];
		finestra(b, P(e, -0.4, 4.72), d, 2.5, 6.0, 0.11, MARMO_);
		timpano(b, P(e, 5.6, 4.95), d, 2.9, 2.6, 0.1, MARMO_);
		for (const g of [-0.05, 0.05]) b.loft([P(a + g, -2, 5.05), P(a + g, 6.4, 4.95)], 0.14, undefined, { n: 3, m: 6, up: ALTO_, cap: false, col: MARMO_, gl: 0.2 });
		b.loft([P(a, 6.3, 4.9), P(a, 7.7, 3.45), P(a, 9.2, 2.15), P(a, 10.9, 1.6)], [0.14, 0.12, 0.1, 0.09], undefined, { n: 17, m: 6, up: ALTO_, cap: false, col: MARMO_, gl: 0.2, shape: u => (Math.round(u * 16) % 2 ? 1.9 : 1) });
		// la corona attorno all'ago
		pinnacolo(b, ...P(a, 10.4, 1.75), 0.14, 3.4, MARMO_);
		ogiva(b, P(a, 11.2, 1.7), P(a + TAU / 8, 11.2, 1.7), 1.0, 0.06, MARMO_);
		pinnacolo(b, ...P(a, 16.2, 1.02), 0.09, 1.9, MARMO_);
	}
	b.loft([[0, 16.0, 0], [0, 16.25, 0]], [0.95, 1.22], undefined, { n: 2, m: 16, up: ALTO_, col: MARMO_ });
	b.loft([[0, 25.3, 0], [0, 25.5, 0]], [0.3, 0.62], undefined, { n: 2, m: 12, up: ALTO_, col: MARMO_ });
	b.metti(q, at(4, 0, 2.5), yaw);
	for (let i = 0; i < 8; i++) {
		const a = (i / 8) * TAU,
			g = b.ora;
		guglia(b, r, 8.4, 0.5, true, false);
		b.metti(g, at(4 + Math.cos(a) * 5.1, Math.sin(a) * 5.1, 8.3), yaw + a);
	}
	posaFossile(b, { mat: (fossili.marmo ??= fossMat({ marmo: true })), cella: [0.4, 1.1], lod: [0.34, 0.85, 1.9], dist: [78, 190, 430] });
	fossili.tri = b.i.length / 3;
	const p = at(4, 0, 2.5 + 25.4);
	nido(p); // in cima non c'e piu nessuna statua: qualcuno ci ha fatto il nido
	fossili.nido = p;
	storia.cil.push([p[0], p[2], 6, LV[0] - 2, LV[0] + 11]);
	for (const v of [-1, 1]) {
		const a = at(-28, v * 6.4, 0),
			e = at(28, v * 6.4, 0);
		storia.seg.push([a[0], a[2], e[0], e[2], LV[0] - 3, LV[0] + 2.4, 0.4]);
	}
	storia.vuoti.push([x, z, 21], [...W(-20, 0), 16], [...W(20, 0), 16]);
	// da dove si guarda il nido: il punto del bordo piu vicino alla strada
	let m = 1e9;
	for (let u = -26; u <= 26; u += 4)
		for (const v of [-17, 17]) {
			const q = W(u, v),
				d = Math.hypot(q[0] - 10, q[1] - 390);
			if (d < m) {
				m = d;
				fossili.punti.nido = [q[0], groundAt(...q) + 1.4, q[1]];
			}
		}
}

// ---------------------------------------------------------------- la strada verso il centro
const STRADA = [
	[3, 566],
	[-3, 530],
	[-9, 494],
	[-12, 456],
	[2, 424]
];
function scritta(righe) {
	const c = document.createElement('canvas');
	c.width = 1024;
	c.height = 512;
	const g = c.getContext('2d');
	g.fillStyle = '#000';
	g.fillRect(0, 0, 1024, 512);
	g.strokeStyle = g.fillStyle = '#fff';
	g.lineWidth = 14;
	g.strokeRect(22, 22, 980, 468);
	g.textBaseline = 'middle';
	righe.forEach(([t, y, h, f]) => {
		g.font = `700 ${h}px "Chakra Petch",Arial,sans-serif`;
		g.fillText(t, 210, y);
		if (f) {
			// freccia che indica avanti
			g.lineWidth = 26;
			g.beginPath();
			g.moveTo(116, y + h * 0.4);
			g.lineTo(116, y - h * 0.36);
			g.moveTo(66, y - h * 0.02);
			g.lineTo(116, y - h * 0.4);
			g.lineTo(166, y - h * 0.02);
			g.stroke();
		}
	});
	const t = new THREE.CanvasTexture(c);
	t.anisotropy = 8;
	return t;
}
function buildStrada() {
	const r = rng(2026),
		b = new Fos(),
		Q = catmull(
			STRADA.map(p => [p[0], 0, p[1]]),
			80
		),
		lato = (i, d) => {
			const T = nrm(sub(Q[Math.min(i + 1, 79)], Q[Math.max(i - 1, 0)]));
			return [Q[i][0] - T[2] * d, Q[i][2] + T[0] * d, Math.atan2(T[0], T[2])];
		};
	// i lampioni reggono ancora la prospettiva della strada
	for (let i = 0; i < 11; i++) {
		const v = i % 2 ? 1 : -1,
			[x, z, a] = lato(clamp(4 + i * 7, 0, 79), v * (8.2 + r())),
			o = b.ora,
			giu = [0.4, 2.2, 1.1, 3.4, 0.8, 2.6, 1.6, 4, 1.2, 0.6, 2.9][i],
			y = groundAt(x, z) - giu,
			t = [(r() - 0.5) * 0.3, (r() - 0.5) * 0.36];
		lampione(b, r);
		b.metti(o, [x, y, z], a + Math.PI / 2, t);
		storia.cil.push([x, z, 0.22, y, y + 6]);
	}
	const punto = (k, i, d, u = 1.4) => {
		const [x, z] = lato(i, d - Math.sign(d) * 1.1);
		fossili.punti[k] = [x, groundAt(x, z) + u, z];
	};
	const metti = (f, i, d, giu, yaw, t, R, hy) => {
		const [x, z, a] = lato(i, d),
			o = b.ora,
			y = groundAt(x, z) - giu;
		f();
		const m = b.metti(o, [x, y, z], a + yaw, t);
		if (R) storia.cil.push([x, z, R, y, y + hy]);
		return [x, y, z, a + yaw, m];
	};
	metti(() => semaforo(b), 9, 5.4, 0.5, Math.PI + 0.3, [0.1, -0.24], 0.2, 4.5);
	metti(() => semaforo(b), 47, -5.6, 1.1, Math.PI - 0.5, [-0.14, 0.2], 0.2, 4);
	metti(() => cartello(b, 1), 17, -5.2, 0.5, Math.PI + 0.2, [0.08, 0.3], 0.15, 3);
	metti(() => cartello(b, 0), 33, 5.6, 0.9, Math.PI - 0.3, [-0.2, -0.16], 0.15, 3);
	metti(() => cartello(b, 2), 58, 5.2, 0.4, Math.PI + 0.6, [0.12, 0.14], 0.15, 3);
	for (const [i, d, giu, yaw, t] of [
		[13, 2.2, 0.2, 0.2, [0.03, -0.05]],
		[22, -2.6, 0.5, Math.PI + 0.15, [-0.1, 0.05]],
		[27, 2.8, 0.34, 0.5, [0.05, 0.12]],
		[41, -1.6, 0.16, Math.PI - 0.7, [-0.05, -0.03]],
		[52, 2.4, 0.6, 0.1, [0.05, 0.12]],
		[66, -2.2, 0.3, Math.PI + 0.4, [0.08, 0.02]]
	]) {
		// l'auto segue la pendenza della duna
		const [x, z, a] = lato(i, d),
			n = groundN(x, z),
			g = a + yaw + Math.PI / 2,
			c = Math.cos(g),
			s = Math.sin(g);
		metti(() => auto(b, r), i, d, giu, yaw + Math.PI / 2, [Math.asin(n[0] * s + n[2] * c) + t[0], -Math.asin(n[0] * c - n[2] * s) + t[1]], 1.25, 1.9);
	}
	punto('semaforo', 9, 5.4);
	punto('stop', 17, -5.2);
	punto('auto', 13, 4.4);
	punto('lampione', 32, 8.4);
	punto('centro', 24, -2.6);
	punto('tram', 38, -11.2);
	{
		// il tram affiora come una balena
		const [x, z, a] = lato(38, -13.5),
			o = b.ora,
			y = groundAt(x, z);
		tram(b, r);
		b.metti(o, [x, y - 0.9, z], a + Math.PI / 2 + 0.24, [0.1, 0.2]);
		const cs = Math.cos(a + Math.PI / 2 + 0.24),
			sn = Math.sin(a + Math.PI / 2 + 0.24);
		storia.seg.push([x - cs * 6.4, z + sn * 6.4, x + cs * 6.6, z - sn * 6.6, y - 4, y + 3.2, 1.35]);
		fossili.tram = [x, y, z];
	}
	// il portale della strada: indica ancora il centro
	const [x, z, a] = lato(24, 0),
		c = Math.cos(a),
		s = Math.sin(a),
		y = Math.min(groundAt(x - c * 8, z + s * 8), groundAt(x + c * 8, z - s * 8)) - 1.6,
		o = b.ora;
	for (const v of [-1, 1]) b.palo([[v * 7.6, 0, 0], [v * 7.6, 3.6, 0], [v * 7.5, 7.3, 0]], [0.24, 0.2, 0.18], OSSO2, { n: 9, m: 8, ru: 0.7 });
	for (const h of [6.5, 7.2]) b.palo([[-7.9, h, 0], [0, h + 0.05, 0], [7.9, h - 0.05, 0]], 0.11, OSSO2, { n: 14, m: 7, ru: 0.8 });
	for (let i = 0; i < 12; i++) b.palo([[-7.5 + i * 1.25, 6.5, 0], [-6.9 + i * 1.25, 7.2, 0]], 0.045, OSSO_, { n: 3, m: 5 });
	b.blocco([-2.7, 6.75, 0.24], [3.05, 1.35, 0.07], OSSO2, { r: 0.05, d: 0.9, amp: 0.03, ru: 0.7 });
	b.blocco([4.6, 6.3, 0.3], [1.5, 0.95, 0.06], OSSO2, { r: 0.05, d: 0.7, amp: 0.03, ru: 0.9, R: [[0.95, -0.31, 0], [0.31, 0.95, 0], [0, 0, 1]] });
	const m = b.metti(o, [x, y, z], a + Math.PI, [0.05, -0.035]);
	for (const v of [-1, 1]) storia.cil.push([x + c * 7.6 * v, z - s * 7.6 * v, 0.3, y, y + 7]);
	posaFossile(b, { cella: [0.16, 0.5], lod: [0.2, 0.42, 1.1], dist: [45, 95, 260] });
	for (const [righe, W, H, p, g] of [
		[[['CENTRO', 150, 170, 1], ['MUSEO', 350, 120, 0]], 5.9, 2.5, [-2.7, 6.75, 0.33], 0],
		[[['USCITA', 256, 170, 0]], 2.8, 1.7, [4.6, 6.3, 0.38], -0.315]
	]) {
		const q = new THREE.PlaneGeometry(W, H, 1, 1);
		q.rotateZ(g);
		q.translate(...p);
		q.applyMatrix4(m);
		const n = q.attributes.position.count,
			C = new Uint8Array(n * 4);
		for (let i = 0; i < n; i++) C.set([...OSSO2.map(v => Math.sqrt(v) * 255), 160], i * 4);
		q.setAttribute('aC', new THREE.BufferAttribute(C, 4, true));
		q.setAttribute('aU', q.attributes.uv);
		const k = new THREE.Mesh(q, fossMat({ tx: scritta(righe) }));
		k.matrixAutoUpdate = false;
		world.scene.add(k);
	}
	for (const i of [6, 20, 34, 48, 62, 76]) storia.vuoti.push([Q[i][0], Q[i][2], 3.4]);
}
storia.prima.push(buildStrada, buildDuomo);
