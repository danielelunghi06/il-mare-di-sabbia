'use strict';
// Le due mani con cui si costruiscono gli animali.
// Vivo: il corpo, il piu vero possibile. Ferro: le armi, disegnate ed esagerate.

// ---------------------------------------------------------------- corpo
// In piu rispetto a Nat ogni punto porta quattro numeri: quanto cielo vede (tra una piastra e l'altra poco),
// quanta luce lascia passare (membrane e punte sottili), se e membrana, quanto e consumato.
class Vivo extends Nat {
	constructor() {
		super();
		this.k = [];
	}
	att(o, u, g) {
		super.att(o, u, g);
		this.k.push(...(typeof o.k === 'function' ? o.k(u, g) : o.k || [1, 0.12, 0, 0.5]));
	}
	loft(P, rx, ry, o = {}) {
		const base = this.p.length / 3;
		super.loft(P, rx, ry, o);
		this.L = { base, n: o.n || P.length, m: o.m || 14 };
	}
	at(u, a) {
		// punto e normale dell'ultima forma fatta
		const { base, n, m } = this.L,
			i = Math.round(clamp(u, 0, 1) * (n - 1)),
			j = ((Math.round((a / TAU) * m) % m) + m) % m,
			g = k => [this.p[k * 3], this.p[k * 3 + 1], this.p[k * 3 + 2]],
			p = g(base + i * m + j);
		let c = [0, 0, 0];
		for (let q = 0; q < m; q++) c = add(c, g(base + i * m + q));
		return [p, nrm(sub(p, mul(c, 1 / m)))];
	}
	dente(p, d, r, h, col, k) {
		// granello a punta sulle creste: quattro facce e basta, ce ne sono migliaia
		const S = nrm(crs(d, Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])),
			T = crs(S, d),
			o = { col, gl: 0.75, k: k || [0.95, 0.3, 0, 0.9] },
			i = this.p.length / 3;
		for (const [x, y] of [
			[1, 0],
			[0, 1],
			[-1, 0],
			[0, -1]
		]) {
			this.p.push(...add(mad(p, d, -r * 0.5), add(mul(S, x * r), mul(T, y * r))));
			this.att(o, 0, 0);
		}
		this.p.push(...mad(p, d, h));
		this.att(o, 1, 0);
		for (let q = 0; q < 4; q++) this.i.push(i + q, i + 4, i + ((q + 1) % 4));
	}
	fila(u0, u1, a, n, r, h, col) {
		for (let i = 0; i < n; i++) {
			const u = lerp(u0, u1, n > 1 ? i / (n - 1) : 0),
				[p, d] = this.at(u, typeof a === 'function' ? a(u) : a),
				z = 0.72 + 0.5 * Math.abs(Math.sin(i * 12.9 + a * 7));
			this.dente(p, d, r * z, h * z, col);
		}
	}
	peli(n, sd, l0, l1, o = {}) {
		// setole: sottili, piegate, controluce si accendono
		const R = rng(sd),
			L = this.L,
			dir = o.dir || [0, 0, 1];
		for (let i = 0; i < n; i++) {
			const u = lerp(o.u0 ?? 0.05, o.u1 ?? 0.97, R()),
				a = lerp(o.a0 ?? 0, o.a1 ?? TAU, R()),
				[p, d] = this.at(u, a),
				v = nrm(add(mad(d, dir, 0.25 + R() * 0.6), [(R() - 0.5) * 0.7, (R() - 0.3) * 0.7, (R() - 0.5) * 0.7])),
				l = lerp(l0, l1, R() * R()),
				w = o.w || 0.0021,
				c = R() < 0.3 ? [0.05, 0.025, 0.012] : [0.4, 0.2, 0.065],
				S = nrm(crs(v, [R() - 0.5, R() - 0.5, R() - 0.5])),
				m = mad(p, v, l * 0.5),
				q = { col: c, gl: 0.6, k: [1, 1, 0, 0] },
				i0 = this.p.length / 3;
			for (const [c, z] of [
				[p, 1],
				[mad(m, dir, l * 0.02), 0.78],
				[add(mad(p, v, l * 0.8), mul(dir, l * 0.12)), 0.45]
			])
				for (const e of [-1, 1]) {
					this.p.push(...mad(c, S, e * w * z));
					this.att(q, 0, 0);
				}
			this.p.push(...add(mad(p, v, l), mul(dir, l * 0.26)));
			this.att(q, 0, 0);
			for (const j of [0, 2]) this.i.push(i0 + j, i0 + j + 1, i0 + j + 3, i0 + j, i0 + j + 3, i0 + j + 2);
			this.i.push(i0 + 4, i0 + 5, i0 + 6);
		}
		this.L = L;
	}
	geometry() {
		const g = super.geometry(),
			K = new Uint8Array(this.k.length);
		for (let i = 0; i < K.length; i++) K[i] = clamp(this.k[i] * 255, 0, 255);
		g.setAttribute('aK', new THREE.BufferAttribute(K, 4, true));
		// in coda all'indice c'e una versione leggera: serve da lontano e per le ombre
		const a = g.index.array,
			b = lite(g, 0.062).index.array,
			I = new (this.p.length / 3 > 65535 ? Uint32Array : Uint16Array)(a.length + b.length);
		I.set(a);
		I.set(b, a.length);
		g.setIndex(new THREE.BufferAttribute(I, 1));
		g.userData.tutto = a.length;
		return g;
	}
}

const VIVO_VS = `attribute vec4 aC,aK;attribute vec2 aU;varying vec3 vW,vN,vP,vO;varying vec4 vC,vK;
void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;vO=normal;vP=position;vC=aC;vK=aK;gl_Position=projectionMatrix*viewMatrix*w;}`;
const VIVO_FS =
	COMMON +
	`
varying vec3 vW,vN,vP,vO;varying vec4 vC,vK;uniform float uHit,uFade,uAcc;uniform vec3 uAccC;uniform sampler2D uGA,uCN;uniform mat4 modelMatrix;
// quello che una corazza lucida riflette: cielo, orizzonte di dune, sabbia. ru: quanto e ruvida, quindi quanto sfuma
vec3 envi(vec3 R,float ru){
 float az=atan(R.x,R.z),hz=.012+.055*nS(vec2(az*2.6+9.,1.5)).r;
 vec3 sky=mix(fogc(R)*1.05,uAmbS*.92+uAmbA*.55,smoothstep(.0,.55,R.y));
 vec3 sand=nal(vec3(.70,.47,.285))*(uSunC*max(uSun.y,0.)*.92+uAmbA*.55);
 return mix(sky,sand,smoothstep(.02+ru*.55,-.04-ru*.55,R.y-hz));}
float ggx(float nh,float a){float a2=a*a,d=nh*nh*(a2-1.)+1.;return a2/(3.1416*d*d+1e-5);}
void main(){
 vec3 V=normalize(uCam-vW),no=normalize(vO),N0=normalize(vN);float gf=gl_FrontFacing?1.:-1.;N0*=gf;
 float dist=length(uCam-vW),far=smoothstep(5.,42.,dist);
 vec3 base=vC.rgb*vC.rgb;float gl=vC.a,cie=vK.x,pas=vK.y,mem=vK.z,uso=vK.w;
 // ---- rilievo: la stessa trama a due misure, presa dai tre lati
 vec3 w=pow(abs(no),vec3(5.));w/=w.x+w.y+w.z;vec3 p=vP;
 const float K1=1.28,K2=.37;
 vec3 a1=texture2D(uCN,p.zy*K1).rgb,b1=texture2D(uCN,p.xz*K1+.37).rgb,c1=texture2D(uCN,p.xy*K1+.71).rgb;
 vec3 a2=texture2D(uCN,p.zy*K2+.13).rgb,b2=texture2D(uCN,p.xz*K2+.57).rgb,c2=texture2D(uCN,p.xy*K2+.91).rgb;
 vec2 A=(a1.rg*2.-1.)+(a2.rg*2.-1.)*.8,B=(b1.rg*2.-1.)+(b2.rg*2.-1.)*.8,C=(c1.rg*2.-1.)+(c2.rg*2.-1.)*.8;
 float cav=(a1.b*w.x+b1.b*w.y+c1.b*w.z),cv2=(a2.b*w.x+b2.b*w.y+c2.b*w.z);
 vec3 dn=vec3(0.,A.y,A.x)*w.x+vec3(B.x,0.,B.y)*w.y+vec3(C.x,C.y,0.)*w.z;
 vec3 mv=vec3(0.);if(mem>.02){float r=sin((p.z*74.+3.*nS(p.xy*9.).r));mv=vec3(0.,0.,cos(p.z*74.+3.*nS(p.xy*9.).r))*.55*mem;} // le membrane fanno le grinze
 float forza=mix(1.15,.35,mem)*(1.-pas*.55);
 vec3 n1=normalize(no-dn*forza-mv),n2_=normalize(no-dn*forza*.34-mv*.5);
 mat3 M=mat3(modelMatrix);vec3 n=normalize(M*n1)*gf,nc=normalize(M*n2_)*gf; // nc: la vernice sopra, piu liscia
 // ---- colore: chiazze, bordi consumati, solchi scuri
 vec4 g1=nS(p.xz*7.+p.y*5.),g2=nS(p.zy*23.+p.x*11.);float mk=g1.r*.62+g2.g*.38;
 vec3 c=base*mix(.62,1.42,smoothstep(.25,.75,mk));c=mix(c,c*vec3(1.35,.86,.62),smoothstep(.55,.80,g1.b)*.55);
 c*=mix(1.,.34+1.15*cav,.85*(1.-pas*.5));c=mix(c,base*1.6+vec3(.030,.016,.008),smoothstep(.70,.95,cav)*uso*.55);
 // polvere del deserto: sui piani e nei solchi, mai sulle punte
 float du=smoothstep(.30,1.05,n.y+.22*(g2.r-.5))*smoothstep(.22,.86,g1.g*.42+nS(p.xz*57.+p.y*31.).b*.34+nS(p.xz*131.).g*.24)*.62+smoothstep(.52,.36,cav)*.24+(1.-cie)*.34;du*=1.-pas*.45;du=clamp(du,0.,.72);
 c=mix(c,vec3(.56,.375,.225),du);
 // ---- luce
 float vis0=terrVis(vW),vis=min(vis0,shad(vW,N0)),ga=max(texture2D(uGA,(vW.xz+${HALF.toFixed(1)})/${SIZE.toFixed(1)}).r,.30),h=vW.y-gndH(vW.xz);
 float ao=cie*mix(.42,1.,smoothstep(-.9,.35,N0.y+smoothstep(.0,1.3,h)))*mix(.72,1.,cav);
 vec3 H=normalize(uSun+V);float nl=dot(n,uSun),nv=max(dot(n,V),1e-3),nvc=max(dot(nc,V),1e-3),wr=max((nl+.12+.30*pas)/(1.12+.30*pas),0.);
 vec3 suolo=nal(vec3(.62,.41,.25))*uSunC*max(uSun.y,0.)*max(-n.y*.55+.45,0.)*exp(-max(h,0.)*.55)*.42*mix(.5,1.,vis0); // la sabbia al sole rischiara il ventre
 vec3 lit=nal(c)*(uSunC*wr*vis+(ambient(n)*1.30*ga+suolo)*ao);
 // luce che attraversa: membrane, zampe, punte delle chele
 float tr=pow(clamp(dot(-V,normalize(uSun-N0*.42)),0.,1.),2.4)*.95+pow(clamp(.5-.5*dot(n,uSun),0.,1.),1.6)*.34;
 lit+=pas*tr*uSunC*mix(.25,1.,vis0)*mix(vec3(1.,.34,.07),vec3(1.,.66,.33),smoothstep(.05,.5,base.r))*(.05+base*1.12)*mix(1.,.32,uNight);
 // vernice della corazza: riflesso largo e scintilla stretta, rotti dai granelli
 float lu=clamp(gl*(1.-du*1.05),0.,1.),r1=mix(.52,.24,lu)+.12*far,r2=mix(.30,.085,lu)+.10*far;
 float F=.045+.80*pow(1.-nvc,5.),nh=max(dot(n,H),0.),nhc=max(dot(nc,H),0.);
 lit+=uSunC*vis*max(nl,0.)*(ggx(nh,r1*r1+.02)*.050+min(ggx(nhc,r2*r2+.004),130.)*.030*lu)*mix(.6,1.,cav);
 vec3 Rf=reflect(-V,nc);float so=mix(.18,1.,ao)*mix(.35,1.,smoothstep(-.35,.25,dot(Rf,N0)));
 lit=lit*(1.-F*lu*.7)+envi(Rf,r2)*F*mix(.30,1.55,lu)*so*mix(1.,.8,far);
 lit+=c*lights(vW,n)+lights(vW,nc)*lu*.05;
 // in battaglia l'innesto pulsa sotto le membrane
 lit+=uAccC*uAcc*(mem*.05+pas*.012*pow(1.-nv,2.))*(.75+.25*sin(uT*7.+p.z*5.));
 float T=fogT(vW);vec3 o=lit*T+fogc(-V)*(1.-T),g=outc(o);g=mix(g,vec3(1.),clamp(uHit-.35,0.,1.)*1.1);
#ifdef SFUMA
 if(uFade<1.&&fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)>uFade)discard;
#endif
 gl_FragColor=vec4(g,clamp(uAcc*mem*.05,0.,1.)*T);
}`;
const vivoMat = () =>
	new THREE.ShaderMaterial({
		vertexShader: VIVO_VS,
		fragmentShader: VIVO_FS,
		side: THREE.DoubleSide,
		uniforms: {
			...U,
			uHit: { value: 0 },
			uFade: { value: 1 },
			uAcc: { value: 0 },
			uAccC: { value: new THREE.Vector3(1, 0.05, 0.4) }
		}
	});

// ---------------------------------------------------------------- armi
// striscia, lama, canna, corona: come Tech, ma le forme curve non hanno righe d'inchiostro nel mezzo
class Ferro extends Tech {
	striscia(L, R, col, e, ctr) {
		for (let i = 0; i < L.length - 1; i++) {
			let [a, b, c, d] = [L[i], L[i + 1], R[i + 1], R[i]],
				n = nrm(crs(sub(c, a), sub(d, b))),
				f = false;
			const m = mul(add(add(a, b), add(c, d)), 0.25);
			if (ctr && dot(n, sub(m, typeof ctr === 'function' ? ctr(i) : ctr)) < 0) {
				n = mul(n, -1);
				f = true;
			}
			const o = this.p.length / 3,
				w0 = len(sub(d, a)),
				w1 = len(sub(c, b));
			this.p.push(...a, ...b, ...c, ...d);
			this.q.push(1e3, 0, 2e3, w0, 1e3, 0, 2e3, w1, 1e3, w1, 2e3, w1, 1e3, w0, 2e3, w0);
			for (let k = 0; k < 4; k++) {
				this.n.push(...n);
				this.c.push(...col);
				this.e.push(...(e || NOEM));
			}
			f ? this.i.push(o, o + 2, o + 1, o, o + 3, o + 2) : this.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
		}
	}
	// C: linea di mezzo nel piano (ex, ey), W: mezza larghezza, th: spessore, b: smusso
	lama(C, W, o, ex, ey, ez, th, col, e, b = 0) {
		const at = ([x, y], z) => mad(mad(mad(o, ex, x), ey, y), ez, z),
			bd = (s, k) =>
				C.map(([x, y], i) => {
					const p = C[Math.max(i - 1, 0)],
						q = C[Math.min(i + 1, C.length - 1)],
						l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1,
						h = Math.max(W[i] - k, W[i] * 0.25) * s;
					return [x - ((q[1] - p[1]) / l) * h, y + ((q[0] - p[0]) / l) * h];
				}),
			ce = i => at(mixv(C[i], C[Math.min(i + 1, C.length - 1)]), 0),
			mk = (P, z) => P.map(v => at(v, z)),
			A = bd(1, 0),
			B = bd(-1, 0),
			Ai = b ? bd(1, b) : A,
			Bi = b ? bd(-1, b) : B,
			h = th / 2,
			z = h - b * 0.8;
		for (const s of [-1, 1]) {
			this.striscia(mk(Ai, h * s), mk(Bi, h * s), col, e, ce);
			if (b) {
				this.striscia(mk(A, z * s), mk(Ai, h * s), col, e, ce);
				this.striscia(mk(B, z * s), mk(Bi, h * s), col, e, ce);
			}
		}
		this.striscia(mk(A, -z), mk(A, z), col, e, ce);
		this.striscia(mk(B, -z), mk(B, z), col, e, ce);
		for (const i of [0, C.length - 1]) this.quad(at(A[i], -z), at(B[i], -z), at(B[i], z), at(A[i], z), col, e, at(C[i ? i - 1 : 1], 0));
	}
	canna(P, r, col, e, n = 14, m = 8, tappo = true) {
		const Q = catmull(P, n),
			G = [];
		let S = null;
		for (let i = 0; i < n; i++) {
			const T = nrm(sub(Q[Math.min(i + 1, n - 1)], Q[Math.max(i - 1, 0)]));
			let s = S ? nrm(mad(S, T, -dot(S, T))) : nrm(crs(T, Math.abs(T[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]));
			S = s;
			const t = crs(s, T),
				R = interp(r, i / (n - 1));
			G.push([...Array(m)].map((_, j) => add(Q[i], add(mul(s, Math.cos((j / m) * TAU) * R), mul(t, Math.sin((j / m) * TAU) * R)))));
		}
		for (let j = 0; j < m; j++) this.striscia(G.map(g => g[j]), G.map(g => g[(j + 1) % m]), col, e, i => mul(add(Q[i], Q[i + 1]), 0.5));
		if (tappo) for (const i of [0, n - 1]) this.fan(G[i], col, e, Q[i ? i - 1 : 1]);
		return Q;
	}
	corona(c, d, R0, R1, w, m, col, e, rot = 0) {
		// anello con il buco: R0 raggio interno, R1 esterno, w larghezza lungo d
		d = nrm(d);
		const S = nrm(crs(d, Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])),
			T = crs(S, d),
			g = (R, z) =>
				[...Array(m)].map((_, j) => {
					const a = (j / m) * TAU + rot;
					return mad(mad(mad(c, S, Math.cos(a) * R), T, Math.sin(a) * R), d, z);
				}),
			A = g(R1, -w / 2),
			B = g(R1, w / 2),
			a = g(R0, -w / 2),
			b = g(R0, w / 2);
		for (let j = 0; j < m; j++) {
			const k = (j + 1) % m,
				me = mul(add(add(A[j], B[k]), add(a[j], b[k])), 0.25);
			this.quad(A[j], A[k], B[k], B[j], col, e, me);
			this.quad(a[j], a[k], b[k], b[j], col, e, me);
			this.quad(A[j], A[k], a[k], a[j], col, e, me);
			this.quad(B[j], B[k], b[k], b[j], col, e, me);
		}
	}
}
const mixv = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
// linea morbida nel piano per n punti
const linea = (P, n) => catmull(P.map(([x, y]) => [x, y, 0]), n).map(([x, y]) => [x, y]);

// ---------------------------------------------------------------- fuoco disegnato: tre colori a bordo netto, dodici disegni al secondo
const fuocoMat = (a, b) =>
	new THREE.ShaderMaterial({
		side: THREE.DoubleSide,
		uniforms: { ...U, uK: { value: 0 }, uA: { value: new THREE.Vector3(...a) }, uB: { value: new THREE.Vector3(...b) } },
		vertexShader: `attribute float aS;varying vec3 v;uniform float uK,uT;void main(){float t=floor(uT*14.)/14.;float l=.25+.75*uK*(.82+.36*fract(sin(aS*91.7+t*37.3)*43758.5));vec3 p=position;p.z*=l;v=vec3(uv,aS);gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.);}`,
		fragmentShader: `precision highp float;precision highp sampler2D;varying vec3 v;uniform sampler2D uNoise;uniform float uT,uK;uniform vec3 uA,uB;
void main(){if(uK<.02)discard;float t=floor(uT*14.)/14.,x=v.x*2.-1.,y=v.y;
 vec2 q=vec2(x*1.1+v.z*17.,y*3.2-t*7.);vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);float n=texture2D(uNoise,(i+f+.5)/256.).r;q=vec2(x*2.3+v.z*31.,y*6.5-t*11.);i=floor(q);f=fract(q);f=f*f*(3.-2.*f);n=n*.66+texture2D(uNoise,(i+f+.5)/256.).g*.34;
 float w=(.34+.66*sqrt(clamp(y*5.,0.,1.)))*pow(1.-y,.72);float d=abs(x)/max(w,.001)+(n-.5)*mix(.5,2.3,y);
 if(d>1.)discard;vec3 c=d<.42?vec3(1.):d<.70?mix(uA,vec3(1.),.35):d<.88?uA:uB;gl_FragColor=vec4(c,d<.88?.85:.5);}`
	});
function fiamma(sd, r, l) {
	// due piani incrociati lungo z
	const g = new THREE.BufferGeometry(),
		p = [],
		u = [],
		s = [],
		ix = [];
	for (const [k, [x, y]] of [
		[1, 0],
		[0, 1]
	].entries()) {
		const o = k * 4;
		p.push(-x * r, -y * r, 0, x * r, y * r, 0, x * r, y * r, l, -x * r, -y * r, l);
		u.push(0, 0, 1, 0, 1, 1, 0, 1);
		for (let i = 0; i < 4; i++) s.push(sd + k * 0.37);
		ix.push(o, o + 1, o + 2, o, o + 2, o + 3);
	}
	g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3));
	g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(u), 2));
	g.setAttribute('aS', new THREE.BufferAttribute(new Float32Array(s), 1));
	g.setIndex(ix);
	return g;
}
// alone di neon sulla sabbia sotto l'animale
const aloneMat = c =>
	new THREE.ShaderMaterial({
		transparent: true,
		depthWrite: false,
		...ADDB,
		uniforms: { ...U, uK: { value: 0 }, uA: { value: new THREE.Vector3(...c) } },
		vertexShader: `varying vec2 v;uniform highp sampler2D uHM;
float H(ivec2 c){return texelFetch(uHM,clamp(c,ivec2(0),ivec2(${HN - 1})),0).r;}
float hAt(vec2 p){vec2 u=(p+${HALF.toFixed(1)})/${CELL.toFixed(8)};vec2 f=floor(u);ivec2 i=ivec2(f);f=u-f;return mix(mix(H(i),H(i+ivec2(1,0)),f.x),mix(H(i+ivec2(0,1)),H(i+ivec2(1,1)),f.x),f.y);}
void main(){v=uv*2.-1.;vec4 w=modelMatrix*vec4(position,1.);w.y=hAt(w.xz)+.035;gl_Position=projectionMatrix*viewMatrix*w;gl_Position.z-=.0006*gl_Position.w;}`,
		fragmentShader: `precision highp float;varying vec2 v;uniform float uK,uNight;uniform vec3 uA;void main(){float d=length(v),a=smoothstep(1.,.0,d);a=a*a*(.62+.38*smoothstep(.15,.55,d));gl_FragColor=vec4(uA*a*uK*mix(.13,.20,uNight),a*uK*.10*uNight);}`
	});
