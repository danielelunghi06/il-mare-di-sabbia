// Il luogo: dune, montagne ai margini, cielo che gira tra giorno e notte, luna spezzata, porta ad anello, ombre, tracce, polvere.
'use strict';

const world = { scene: new THREE.Scene(), chunks: [], towers: [], lights: [] };
world.scene.matrixAutoUpdate = false;

// ---------------------------------------------------------------- altezze
const GN = 900,
	GA = new Uint8Array(GN * GN * 4); // celle di 2 m: luce del cielo (r), roccia (g), bagnato (b), quota del tetto dove c'e (a)
const roofA = y => clamp(((y + 50) / 400) * 255, 1, 255);
const gaAt = (x, z) => {
	const i = clamp(((x + HALF) / 2) | 0, 0, GN - 1),
		j = clamp(((z + HALF) / 2) | 0, 0, GN - 1);
	return (j * GN + i) * 4;
};
async function buildGround(tick, rocks) {
	for (let i = 0; i < GA.length; i += 4) GA[i] = 255;
	for (let j = 0; j < HN; j++) {
		const z = j * CELL - HALF;
		for (let i = 0; i < HN; i++) {
			const x = i * CELL - HALF;
			let h = terrRaw(x, z);
			if (Math.max(Math.abs(x), Math.abs(z)) > EDGE - 60) {
				const m = mountain(x, z);
				if (m > 0) {
					h = lerp(h, 4, sst(2, 26, m) * 0.8) + m;
					const k = gaAt(x, z);
					GA[k + 1] = Math.max(GA[k + 1], 255 * sst(1.5, 7, m));
				}
			}
			HM[j * HN + i] = h;
		}
		if (j % 64 === 63) await tick((j / HN) * 0.6);
	}
	const each = (x, z, r, f) => {
		const a = clamp(Math.floor((x - r + HALF) / CELL), 0, HN - 1),
			b = clamp(Math.ceil((x + r + HALF) / CELL), 0, HN - 1),
			c = clamp(Math.floor((z - r + HALF) / CELL), 0, HN - 1),
			e = clamp(Math.ceil((z + r + HALF) / CELL), 0, HN - 1);
		for (let j = c; j <= e; j++)
			for (let i = a; i <= b; i++) {
				const d = Math.hypot(i * CELL - HALF - x, j * CELL - HALF - z);
				if (d < r) f(j * HN + i, d);
			}
	};
	for (const f of FLAT)
		each(f.x, f.z, f.r, (k, d) => {
			HM[k] = lerp(HM[k], f.h, f.k * (1 - sst(f.r * f.i, f.r, d)));
		});
	for (const b of BUILDS)
		if (!b.long)
			each(b.x, b.z, b.r * 2, (k, d) => {
				HM[k] += 1.5 * Math.exp(-sq((d - b.r * 1.22) / (b.r * 0.2)));
			});
	for (const r of ROCKS.slice(2, 17))
		each(r.x, r.z, r.r * 2, (k, d) => {
			HM[k] += r.r * 0.07 * Math.exp(-sq(d / (r.r * 0.9)));
		});
	each(POOL[0], POOL[1], POOL[2] * 2, (k, d) => {
		const x = (k % HN) * CELL,
			z = ((k / HN) | 0) * CELL;
		HM[k] -= 2.0 * (1 - sst(POOL[2] * 0.45, POOL[2] * 1.5, d * (1 + 0.55 * pn(x / 9, z / 9) + 0.2 * pn(x / 3.4, z / 3.4)))); // riva irregolare
	});
	for (const r of ROCKS.slice(0, 2)) {
		const g = rocks[r.k].g,
			A = b64u8(g.a);
		for (let j = 0; j < g.n[1]; j++)
			for (let i = 0; i < g.n[0]; i++)
				for (const [u, v] of [
					[0, 0],
					[1, 0],
					[0, 1],
					[1, 1]
				]) {
					const k = gaAt(r.x + g.o[0] + (i * 2 + u) * 2, r.z + g.o[1] + (j * 2 + v) * 2);
					GA[k] = A[j * g.n[0] + i];
				}
	}
	{
		const q = new Uint8Array(GN * GN);
		for (let i = 0; i < q.length; i++) q[i] = GA[i * 4];
		for (let j = 1; j < GN - 1; j++)
			for (let i = 1; i < GN - 1; i++) {
				const k = j * GN + i;
				if (q[k] < 30) {
					let m = 0;
					for (const d of [-1, 1, -GN, GN, -GN - 1, GN + 1, GN - 1, 1 - GN]) m = Math.max(m, q[k + d]);
					GA[k * 4] = Math.max(q[k], m * 0.6);
				}
			}
	}
	for (const r of ROCKS.slice(2)) {
		const R = r.r * 0.95;
		for (let z = -R * 1.5; z < R * 1.5; z += 2)
			for (let x = -R * 1.5; x < R * 1.5; x += 2) {
				const d = Math.hypot(x, z) / R,
					k = gaAt(r.x + x, r.z + z);
				GA[k] = Math.min(GA[k], 255 * lerp(0.45, 1, sst(0.55, 1.4, d)));
			}
	}
}
// La sabbia portata dal vento si appoggia a muri e rocce: rampa alta dal lato esposto, coda lunga dietro, scavo ai fianchi.
// Alza il terreno vero, quindi ci si cammina sopra, e scurisce il cielo coperto vicino agli ostacoli alti.
function accumula() {
	const h0 = HM.slice(),
		cover = new Float32Array(GN * GN).fill(1);
	const seg = (x0, z0, x1, z1, base, H, w, tall) => {
		// base: quota da raggiungere comunque (piede del muro), null per le rocce
		const ex = x1 - x0,
			ez = z1 - z0,
			L2 = ex * ex + ez * ez || 1e-6,
			W = w * 1.7,
			i0 = clamp(Math.floor((Math.min(x0, x1) - W + HALF) / CELL), 1, HN - 2),
			i1 = clamp(Math.ceil((Math.max(x0, x1) + W + HALF) / CELL), 1, HN - 2),
			j0 = clamp(Math.floor((Math.min(z0, z1) - W + HALF) / CELL), 1, HN - 2),
			j1 = clamp(Math.ceil((Math.max(z0, z1) + W + HALF) / CELL), 1, HN - 2);
		for (let j = j0; j <= j1; j++)
			for (let i = i0; i <= i1; i++) {
				const x = i * CELL - HALF,
					z = j * CELL - HALF,
					t = clamp(((x - x0) * ex + (z - z0) * ez) / L2, 0, 1),
					dx = x - x0 - ex * t,
					dz = z - z0 - ez * t,
					d = Math.hypot(dx, dz);
				if (d > W) continue;
				const q = d > 0.01 ? (dx * WN[0] + dz * WN[2]) / d : 0, // meno 1 sopravento, piu 1 sottovento
					R = w * (q > 0 ? 1 + 0.7 * q : 1),
					u = 1 - d / R;
				if (u <= 0) continue;
				const nz = 0.5 + 0.9 * pn(x / 7.3 + 11, z / 7.3) + 0.35 * pn(x / 2.6, z / 2.6 + 31),
					k = j * HN + i,
					up = H * clamp(nz, 0.12, 1.15) * (0.52 + 0.48 * Math.abs(q)),
					top = base === null ? h0[k] + up : Math.max(h0[k], base + up);
				HM[k] = Math.max(HM[k], lerp(h0[k], top, Math.pow(u, 1.45)));
			}
		if (tall)
			for (let z = Math.min(z0, z1) - 5; z <= Math.max(z0, z1) + 5; z += 2)
				for (let x = Math.min(x0, x1) - 5; x <= Math.max(x0, x1) + 5; x += 2) {
					const k = gaAt(x, z) / 4,
						cx = (k % GN) * 2 + 1 - HALF,
						cz = ((k / GN) | 0) * 2 + 1 - HALF,
						t = clamp(((cx - x0) * ex + (cz - z0) * ez) / L2, 0, 1);
					cover[k] = Math.min(cover[k], lerp(1 - 0.5 * tall, 1, sst(0.2, 4.2, Math.hypot(cx - x0 - ex * t, cz - z0 - ez * t))));
				}
	};
	for (const b of blds) {
		for (const w of b.wl) {
			if (w[4] > 0.6 || w[5] < 0.6) continue;
			const a = b.W(w[0], 0, w[1]),
				c = b.W(w[2], 0, w[3]),
				k = clamp((w[5] - w[4]) / 4, 0.12, 1);
			seg(a[0], a[2], c[0], c[2], Math.min(a[1], c[1]) - 0.1, 1.05 * k, 1 + 2.7 * k, k > 0.6 ? 1 : 0);
		}
		for (const c of b.cy)
			if (c[3] < 0.6) {
				const a = b.W(c[0], 0, c[1]);
				seg(a[0], a[2], a[0], a[2], a[1] - 0.1, 0.28, c[2] + 1.3, 0);
			}
	}
	for (const r of rockI) {
		const T = r.t.T,
			big = clamp(r.r / 12, 0.1, 1),
			at = o => {
				const lx = T[o] * r.s,
					lz = T[o + 2] * r.s;
				return [lx * r.c + lz * r.n + r.x, T[o + 1] * r.s + r.y, -lx * r.n + lz * r.c + r.z];
			};
		for (let o = 0; o < T.length; o += 9) {
			const y0 = Math.min(T[o + 1], T[o + 4], T[o + 7]) * r.s + r.y,
				y1 = Math.max(T[o + 1], T[o + 4], T[o + 7]) * r.s + r.y;
			if (y1 < r.y - 14 || y0 > r.y + 14) continue;
			const P = [at(o), at(o + 3), at(o + 6)],
				g = groundAt(P[0][0], P[0][2]) + 0.12;
			if (y0 > g || y1 < g) continue;
			// dove il triangolo taglia il piano della sabbia
			const c = [];
			for (let i = 0; i < 3; i++) {
				const a = P[i],
					b = P[(i + 1) % 3];
				if (a[1] < g !== b[1] < g) c.push(mix3(a, b, (g - a[1]) / (b[1] - a[1])));
			}
			if (c.length < 2) continue;
			const wet = sst(POOL[2] * 1.25, POOL[2] * 1.9, Math.hypot(c[0][0] - POOL[0], c[0][2] - POOL[1]));
			if (wet > 0) seg(c[0][0], c[0][2], c[1][0], c[1][2], null, 1.25 * big * wet, 0.8 + 3.4 * big, big > 0.5 ? 0.7 : 0);
		}
	}
	// dove la roccia fa da tetto (la grotta, l'arco): solo li sotto la polvere e fitta
	for (const r of ROCKS.slice(0, 2))
		for (let z = r.z - r.r; z < r.z + r.r; z += 2)
			for (let x = r.x - r.r; x < r.x + r.r; x += 2) {
				const k = gaAt(x, z);
				if (GA[k] > 150) continue;
				const y = rockRoof(x, groundAt(x, z) + 1, z);
				if (y) GA[k + 3] = roofA(y + 1.5);
			}
	for (let k = 0; k < cover.length; k++) GA[k * 4] *= cover[k];
}
// carte per la scheda grafica: quote, luce del cielo, rumore, normali, orizzonti
function bakeGround(renderer) {
	const tx = (a, n, f, t, l) => {
		const q = new THREE.DataTexture(a, n, n, f, t);
		q.minFilter = q.magFilter = l ? THREE.LinearFilter : THREE.NearestFilter;
		q.needsUpdate = true;
		return q;
	};
	U.uHM.value = tx(HM, HN, THREE.RedFormat, THREE.FloatType, false);
	U.uGA.value = tx(GA, GN, THREE.RGBAFormat, THREE.UnsignedByteType, true);
	const r = rng(77),
		B = new Uint8Array(256 * 256 * 4);
	for (let i = 0; i < B.length; i++) B[i] = r() * 256;
	const bt = tx(B, 256, THREE.RGBAFormat, THREE.UnsignedByteType, true);
	bt.wrapS = bt.wrapT = THREE.RepeatWrapping;
	bt.minFilter = THREE.LinearMipmapLinearFilter;
	bt.generateMipmaps = true;
	U.uNoise.value = bt;
	// normali e orizzonti in cinque direzioni: bastano per le ombre delle dune a ogni ora
	world.bake = [];
	const tri = (world.tri = new THREE.BufferGeometry());
	tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
	const pass = body => {
		const rt = new THREE.WebGLRenderTarget(HN, HN, {
				depthBuffer: false,
				minFilter: THREE.LinearMipmapLinearFilter,
				magFilter: THREE.LinearFilter,
				generateMipmaps: true,
				wrapS: THREE.MirroredRepeatWrapping,
				wrapT: THREE.MirroredRepeatWrapping,
				anisotropy: 4
			}),
			s = new THREE.Scene(),
			m = new THREE.Mesh(
				tri,
				new THREE.ShaderMaterial({
					depthTest: false,
					depthWrite: false,
					uniforms: { uHM: U.uHM },
					vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
					fragmentShader: `precision highp float;precision highp sampler2D;uniform sampler2D uHM;
   float H(ivec2 c){return texelFetch(uHM,clamp(c,ivec2(0),ivec2(${HN - 1})),0).r;}
   float hor(ivec2 c,float h,float a){vec2 d=vec2(${AZ[0].toFixed(5)},${AZ[2].toFixed(5)})*cos(a)+vec2(${BZ[0].toFixed(5)},${BZ[2].toFixed(5)})*sin(a);float m=0.,t=1.7;for(int i=0;i<21;i++){m=max(m,(H(c+ivec2(d*t/${CELL.toFixed(6)}))-h-.25)/t);t*=1.29;}return atan(m)/1.0472;}
   void main(){ivec2 c=ivec2(gl_FragCoord.xy);float h=H(c);${body}}`
				})
			);
		m.frustumCulled = false;
		s.add(m);
		const go = () => {
			renderer.setRenderTarget(rt);
			renderer.render(s, new THREE.Camera());
			renderer.setRenderTarget(null);
		};
		go();
		world.bake.push(go); // si ripetono se la scheda grafica si perde
		return rt.texture;
	};
	U.uNM.value = pass(
		`float a=H(c+ivec2(-1,0)),b=H(c+ivec2(1,0)),d=H(c+ivec2(0,-1)),e=H(c+ivec2(0,1));vec3 n=normalize(vec3(a-b,${(2 * CELL).toFixed(6)},d-e));gl_FragColor=vec4(n.x*.5+.5,n.z*.5+.5,clamp(.5-(a+b+d+e-4.*h)*.55,0.,1.),hor(c,h,3.14159265));`
	);
	U.uHZ.value = pass('gl_FragColor=vec4(hor(c,h,0.),hor(c,h,.7853982),hor(c,h,1.5707963),hor(c,h,2.3561945));');
}
const b64u8 = s => {
	const b = atob(s),
		n = b.length,
		a = new Uint8Array(n);
	for (let i = 0; i < n; i++) a[i] = b.charCodeAt(i);
	return a;
};

const WN = nrm([WIND[0], 0, WIND[2]]), // direzione del vento a terra: la trama delle increspature ci si orienta
	TR = 2048; // lato della carta delle tracce
const SAND_FS =
	COMMON +
	ROCK_GL +
	`
varying vec3 vW;uniform sampler2D uTrail,uGA,uSR;
const vec2 W=vec2(${WN[0].toFixed(5)},${WN[2].toFixed(5)}),X=vec2(-W.y,W.x);
void main(){
 vec3 V=normalize(uCam-vW);float dist=length(uCam-vW);vec2 p=vW.xz;
 vec4 g=texture2D(uNM,wuv(vW)),ga=texture2D(uGA,(p+${HALF.toFixed(1)})/${SIZE.toFixed(1)});
 vec3 n=vec3(g.r*2.-1.,0.,g.g*2.-1.);if(abs(p.x)>${HALF.toFixed(1)})n.x=-n.x;if(abs(p.y)>${HALF.toFixed(1)})n.z=-n.z;n.y=sqrt(max(1.-n.x*n.x-n.z*n.z,.04));
 vec4 A=nS(p*.021),B=nS(p*.13+7.),C=texture2D(uNoise,p*.9/256.);
 float T=fogT(vW),rk=ga.g*smoothstep(.90,.72,n.y+.10*(B.r-.5)),vis=terrVis(vW)*shad(vW,n),ao=max(ga.r,.10);
 vec3 c=vec3(0.),sun=uSunC*1.18;
 if(rk<.99){
  vec3 m=n;float near=1.-smoothstep(3.,20.,dist),flat_=smoothstep(.83,.95,n.y),open=mix(.40,1.,smoothstep(.2,.7,ga.r));
  // increspature: la stessa trama a due misure, la grande si legge fino a lontano
  vec2 q=p+4.*vec2(sin(p.y*.027+1.7*sin(p.x*.013)),sin(p.x*.021+1.3*sin(p.y*.017)));q=vec2(dot(q,W),dot(q,X));
  vec4 r1=texture2D(uSR,q/11.),r2=texture2D(uSR,q/67.+.31);
  float a1=flat_*open*(.30+.95*smoothstep(.30,.68,B.g*.65+A.b*.35))*(1.-smoothstep(45.,150.,dist)),a2=flat_*(.35+.65*A.a)*(1.-smoothstep(200.,520.,dist));
  {float lo=mix(.50,1.,smoothstep(.12,.62,uSun.y))*mix(1.,.62,uNight);a1*=lo;a2*=lo;} // con la luce radente bastano pendenze piu dolci
  vec2 s=(r1.rg-.5)*a1*1.45+(r2.rg-.5)*a2*.62;s=W*s.x+X*s.y;
  // versanti ripidi: niente increspature, ma colate sottili che scendono col vento
  float sl=(1.-flat_)*smoothstep(.45,.85,abs(dot(normalize(n.xz+1e-4),W)))*(1.-smoothstep(110.,300.,dist)),run=0.;
  if(sl>.01){sl*=(.35+.65*smoothstep(.35,.7,B.a))*mix(.45,1.,vis)*mix(1.,.6,uNight);float b=q.y+.9*sin(q.x*.19)+1.6*(A.b-.5);vec4 u=nS(vec2(b*2.3,q.x*.16)),w=nS(vec2(b*7.1,q.x*.55));run=((u.r-.5)*.8+(w.g-.5)*.9)*sl;s+=X*((u.g-.5)*.12+(w.b-.5)*.16)*sl;}
  // granelli: visibili solo da vicino
  vec4 G=texture2D(uNoise,p*88./256.),F=texture2D(uNoise,p*211./256.+.37);s+=((G.rg-.5)*.15+(F.rg-.5)*.26)*near;
  m=normalize(m-vec3(s.x,0.,s.y));
  float tr=0.;vec2 dp=abs(p-uP.xz);float tm=1.-smoothstep(26.,30.,max(dp.x,dp.y));
  if(tm>0.){vec2 tu=p/64.;const float o1=1./${TR}.;vec2 cc=texture2D(uTrail,tu).rg,x=texture2D(uTrail,tu+vec2(o1,0.)).rg,z=texture2D(uTrail,tu+vec2(0.,o1)).rg;tr=cc.r*tm;
   vec2 gd=vec2((x.g-x.r)-(cc.g-cc.r),(z.g-z.r)-(cc.g-cc.r))*tm*2.4;gd/=1.+length(gd)*.9;m=normalize(m-vec3(gd.x,0.,gd.y));}
  // colore: ocra e ferro a chiazze larghe, creste chiare, conche scure, granelli scuri nei solchi
  vec3 alb=mix(vec3(.43,.255,.145),vec3(.70,.47,.285),smoothstep(.22,.78,A.r*.45+B.r*.35+C.r*.20));
  alb=mix(alb,alb*vec3(1.06,.84,.68),smoothstep(.48,.80,A.g*.7+B.b*.3)*.75);
  alb*=.70+.60*g.b;alb*=1.+(r1.b-.5)*.42*a1+(r2.b-.5)*.22*a2;alb*=1.+((G.b-.5)*.18+(F.b-.5)*.40)*near;alb*=mix(1.,.78,step(.92,F.a)*near);
  alb*=1.+run*.15;alb*=1.-.20*tr;alb*=1.-.55*ga.b;
  float nl=max(dot(m,uSun),0.),rl=clamp(1.+((r1.b-.5)*1.25*a1+(r2.b-.5)*.80*a2+run*.22)*(1.-.6*vis*nl),.45,1.5); // in ombra i solchi vedono meno cielo delle creste
  c=nal(alb)*(sun*nl*vis+ambient(m)*1.05*ao*rl);
  c+=alb*vec3(1.,.70,.48)*dot(uSunC,vec3(.333))*.16*ao*(1.-ao)*4.*(1.-uNight*.75); // luce rimbalzata dove il cielo e coperto
  float bk=pow(max(dot(-V,uSun),0.),5.);c+=alb*uSunC*bk*.55*vis*(1.-m.y*.55); // controluce: le creste si accendono
  float sp=texture2D(uNoise,p*29.1/256.).g*texture2D(uNoise,p*18.3/256.+V.xz*.35).b;c+=uSunC*smoothstep(.84,.95,sp)*vis*1.3*(1.-smoothstep(3.,22.,dist));
  c+=alb*lights(vW,m);
  if(uCau>.01&&ga.b>.02&&vW.y<uPool.y)c+=alb*(uSunC*.7+uAmbS*.7)*cau(p*1.05)*uCau*1.15*smoothstep(0.,.35,uPool.y-vW.y);
  // sabbia portata dal vento: fili sottili che corrono a terra
  vec2 w=vec2(dot(p,W),dot(p,X));float ws=smoothstep(.50,.80,n2(vec2(w.x*.10-uT*1.7,w.y*.9+.5*sin(w.x*.12)))*.6+n2(vec2(w.x*.31-uT*3.6,w.y*2.3))*.4);
  ws*=smoothstep(.42,.72,nS(vec2(w.x*.016-uT*.10,w.y*.03)).r)*smoothstep(3.,14.,dist)*(1.-smoothstep(130.,420.,dist))*smoothstep(.35,.85,ga.r);
  c=mix(c,nal(vec3(.74,.50,.30))*(sun*(.30+.55*uSun.y+bk*.8)*vis+ambient(vec3(0.,1.,0.))),ws*mix(.20,.04,uNight));
 }
 if(rk>.01){vec3 m=n;vec3 a=rockAlb(vW,m,dist,1.);c=mix(c,rockLit(vW,a,m,V,min(ao,.55+.45*g.b),vis),rk);}
 vec3 o=c*T+fogc(-V)*(1.-T);
 gl_FragColor=vec4(outc(o),0.);
}`;
const SAND_VS = `precision highp float;precision highp sampler2D;uniform sampler2D uHM;varying vec3 vW;
float H(ivec2 c){c=c<ivec2(0)?-c:c;c=ivec2(c.x>${HN - 1}?${2 * HN - 2}-c.x:c.x,c.y>${HN - 1}?${2 * HN - 2}-c.y:c.y);return texelFetch(uHM,clamp(c,ivec2(0),ivec2(${HN - 1})),0).r;}
float hAt(vec2 p){vec2 u=(p+${HALF.toFixed(1)})/${CELL.toFixed(8)};vec2 f=floor(u);ivec2 i=ivec2(f);f=u-f;return mix(mix(H(i),H(i+ivec2(1,0)),f.x),mix(H(i+ivec2(0,1)),H(i+ivec2(1,1)),f.x),f.y);}
void main(){vec4 w=modelMatrix*vec4(position,1.);w.y=hAt(w.xz)+position.y;vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`.replace(
	'c=c<ivec2(0)?-c:c;',
	'c=abs(c);'
);
const CH = 32,
	CS = SIZE / CH,
	BIG = 4;
function buildSand() {
	const mat = new THREE.ShaderMaterial({ vertexShader: SAND_VS, fragmentShader: SAND_FS, uniforms: U });
	// quattro livelli di dettaglio per riquadro, piu uno che ne copre sedici in un colpo solo per quando sono tutti lontani
	const geo = [64, 32, 16, 8, 32].map((s, lv) => {
		const p = [],
			ix = [],
			n = s + 3,
			c = (lv > 3 ? CS * BIG : CS) / s;
		for (let j = 0; j < n; j++)
			for (let i = 0; i < n; i++) {
				const a = clamp(i - 1, 0, s),
					b = clamp(j - 1, 0, s),
					sk = i === 0 || j === 0 || i === n - 1 || j === n - 1;
				p.push(a * c, sk ? -1.6 : 0, b * c);
			}
		for (let j = 0; j < n - 1; j++)
			for (let i = 0; i < n - 1; i++) {
				const a = j * n + i;
				ix.push(a, a + n, a + 1, a + 1, a + n, a + n + 1);
			}
		const g = new THREE.BufferGeometry();
		g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3));
		g.setIndex(ix);
		return g;
	});
	for (let j = 0; j < CH; j++)
		for (let i = 0; i < CH; i++) {
			const m = new THREE.Mesh(geo[3], mat);
			m.position.set(i * CS - HALF, 0, j * CS - HALF);
			m.updateMatrixWorld();
			m.matrixAutoUpdate = false;
			m.frustumCulled = false;
			let lo = 1e9,
				hi = -1e9;
			for (let b = 0; b < 64; b += 4)
				for (let a = 0; a < 64; a += 4) {
					const h = HM[(j * 64 + b) * HN + i * 64 + a];
					lo = Math.min(lo, h);
					hi = Math.max(hi, h);
				}
			m.userData.s = new THREE.Sphere(
				new THREE.Vector3(m.position.x + CS / 2, (lo + hi) / 2, m.position.z + CS / 2),
				Math.hypot(CS * 0.72, (hi - lo) / 2 + 3)
			);
			world.scene.add(m);
			world.chunks.push(m);
		}
	world.geo = geo;
	world.big = [];
	for (let j = 0; j < CH; j += BIG)
		for (let i = 0; i < CH; i += BIG) {
			const m = new THREE.Mesh(geo[4], mat),
				b = new THREE.Box3();
			m.position.set(i * CS - HALF, 0, j * CS - HALF);
			m.updateMatrixWorld();
			m.matrixAutoUpdate = false;
			m.frustumCulled = false;
			m.userData.sub = [];
			for (let v = 0; v < BIG; v++)
				for (let u = 0; u < BIG; u++) {
					const q = world.chunks[(j + v) * CH + i + u],
						c = q.userData.s;
					m.userData.sub.push(q);
					b.expandByPoint(new THREE.Vector3(q.position.x, c.center.y - c.radius + CS * 0.7, q.position.z));
					b.expandByPoint(new THREE.Vector3(q.position.x + CS, c.center.y + c.radius - CS * 0.7, q.position.z + CS));
				}
			m.userData.b = b;
			world.scene.add(m);
			world.big.push(m);
		}
	{
		// dune lontane, specchiate oltre il bordo: a riquadri, cosi si disegna solo quello che si guarda
		const n = 241,
			c = 15.6,
			p = [],
			G = {};
		for (let j = 0; j < n; j++)
			for (let i = 0; i < n; i++) {
				const x = (i - 120) * c,
					z = (j - 120) * c;
				p.push(x, Math.max(Math.abs(x), Math.abs(z)) < HALF - 4 ? -30 : 0, z);
			}
		const pos = new THREE.BufferAttribute(new Float32Array(p), 3);
		for (let j = 0; j < n - 1; j++)
			for (let i = 0; i < n - 1; i++) {
				const a = j * n + i;
				if (Math.max(Math.abs((i - 119.5) * c), Math.abs((j - 119.5) * c)) < HALF - 34) continue;
				(G[((i / 48) | 0) * 5 + ((j / 48) | 0)] ??= []).push(a, a + n, a + 1, a + 1, a + n, a + n + 1);
			}
		for (const k in G) {
			const g = new THREE.BufferGeometry(),
				m = new THREE.Mesh(g, mat);
			g.setAttribute('position', pos);
			g.setIndex(G[k]);
			g.boundingSphere = new THREE.Sphere(new THREE.Vector3((((k / 5) | 0) * 48 - 96) * c, 25, ((k % 5) * 48 - 96) * c), 545);
			m.matrixAutoUpdate = false;
			world.scene.add(m);
		}
	}
}
const _fr = new THREE.Frustum(),
	_pm = new THREE.Matrix4();
function cullSand(cam, q) {
	_fr.setFromProjectionMatrix(_pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
	for (const g of world.big) {
		const { b, sub } = g.userData,
			see = _fr.intersectsBox(b),
			far = b.distanceToPoint(cam.position) > 250 * q;
		g.visible = see && far;
		for (const m of sub) {
			const s = m.userData.s,
				d = Math.max(0, s.center.distanceTo(cam.position) - CS * 0.7);
			if ((m.visible = see && !far && _fr.intersectsSphere(s)))
				m.geometry = world.geo[d < 34 * q ? 0 : d < 110 * q ? 1 : d < 250 * q ? 2 : 3];
		}
	}
}

// ---------------------------------------------------------------- il tempo: giorno, tramonto, notte, alba
const AZ = nrm([-0.12, 0, -1]),
	BZ = [-AZ[2], 0, AZ[0]],
	RAD = Math.PI / 180; // il sole scende verso AZ, passando dal lato BZ
const clock = { t: 540 * 0.905, day: 540, night: 360, run: true, moon: [0, 0, -1], sunD: [0, 0, -1], n: 0, el: 0 };
const KEYS_SKY = [
	// altezza del sole in gradi, poi i colori: luce, ambiente lontano dal sole, verso il sole, dal cielo, nebbia x2, cielo (zenit, medio x2, orizzonte x2), nuvole x3, foschia
	[
		-15,
		[0.46, 0.66, 1.12],
		[0.07, 0.108, 0.232],
		[0.13, 0.2, 0.41],
		[0.11, 0.17, 0.36],
		[0.015, 0.028, 0.07],
		[0.05, 0.09, 0.175],
		[0.003, 0.007, 0.026],
		[0.008, 0.02, 0.062],
		[0.016, 0.036, 0.092],
		[0.02, 0.04, 0.1],
		[0.052, 0.102, 0.205],
		[0.012, 0.02, 0.05],
		[0.04, 0.065, 0.125],
		[0.1, 0.16, 0.28],
		0.0008
	],
	[
		-5,
		[0.0, 0.0, 0.0],
		[0.15, 0.16, 0.35],
		[0.42, 0.24, 0.32],
		[0.25, 0.25, 0.44],
		[0.105, 0.08, 0.165],
		[0.52, 0.165, 0.135],
		[0.011, 0.022, 0.072],
		[0.08, 0.062, 0.165],
		[0.3, 0.12, 0.18],
		[0.155, 0.095, 0.2],
		[0.78, 0.215, 0.12],
		[0.09, 0.055, 0.125],
		[0.42, 0.12, 0.13],
		[1.0, 0.3, 0.16],
		0.001
	],
	[
		3,
		[1.75, 0.66, 0.24],
		[0.29, 0.29, 0.52],
		[1.0, 0.43, 0.29],
		[0.6, 0.58, 0.82],
		[0.3, 0.15, 0.2],
		[1.05, 0.3, 0.1],
		[0.014, 0.04, 0.105],
		[0.13, 0.115, 0.215],
		[0.52, 0.185, 0.15],
		[0.36, 0.185, 0.205],
		[1.14, 0.3, 0.085],
		[0.21, 0.1, 0.16],
		[0.82, 0.23, 0.12],
		[2.0, 0.7, 0.2],
		0.00115
	],
	[
		14,
		[2.15, 1.17, 0.62],
		[0.33, 0.37, 0.6],
		[1.05, 0.52, 0.32],
		[0.7, 0.72, 0.95],
		[0.335, 0.175, 0.2],
		[1.02, 0.345, 0.115],
		[0.018, 0.058, 0.135],
		[0.15, 0.17, 0.265],
		[0.52, 0.235, 0.165],
		[0.44, 0.25, 0.215],
		[1.1, 0.335, 0.1],
		[0.23, 0.115, 0.165],
		[0.8, 0.26, 0.13],
		[1.9, 0.78, 0.24],
		0.00098
	],
	[
		28,
		[1.3, 0.94, 0.61],
		[0.24, 0.3, 0.47],
		[0.56, 0.45, 0.39],
		[0.46, 0.53, 0.72],
		[0.41, 0.4, 0.45],
		[0.95, 0.58, 0.32],
		[0.02, 0.078, 0.235],
		[0.12, 0.215, 0.42],
		[0.36, 0.34, 0.42],
		[0.44, 0.42, 0.47],
		[0.95, 0.6, 0.35],
		[0.44, 0.38, 0.41],
		[0.95, 0.69, 0.5],
		[1.85, 1.2, 0.7],
		0.0012
	],
	[
		48,
		[0.88, 0.71, 0.53],
		[0.19, 0.25, 0.4],
		[0.3, 0.29, 0.33],
		[0.34, 0.4, 0.54],
		[0.41, 0.47, 0.57],
		[0.74, 0.62, 0.5],
		[0.021, 0.092, 0.29],
		[0.12, 0.27, 0.54],
		[0.25, 0.36, 0.56],
		[0.44, 0.51, 0.61],
		[0.74, 0.64, 0.53],
		[0.55, 0.55, 0.58],
		[0.95, 0.88, 0.78],
		[1.5, 1.32, 1.04],
		0.00125
	]
];
const SK = { value: [...Array(8)].map(() => new THREE.Vector3()) };
function skyState() {
	// porta l'orologio nelle uniformi
	const c = clock,
		D = c.day,
		isDay = c.t < D,
		d = c.t / D,
		n = (c.t - D) / c.night;
	let el, az;
	if (isDay) {
		const th = Math.PI * (1 - d),
			s = nrm(add(mul(AZ, Math.cos(th)), mul([BZ[0] * 0.669, 0.743, BZ[2] * 0.669], Math.sin(th))));
		c.sunD = s;
		el = Math.asin(s[1]) / RAD;
	} else {
		const k = n < 0.5 ? n / 0.2 : (1 - n) / 0.2,
			e = -15 * Math.min(1, k),
			a = n < 0.5 ? AZ : mul(AZ, -1);
		el = e;
		c.sunD = nrm(add(a, [0, Math.tan(e * RAD), 0]));
	}
	c.n = isDay ? 0 : n;
	c.el = el;
	const ma = (14 + 46 * c.n) * RAD,
		me = (isDay ? -20 : 6 + 9 * Math.sin(Math.PI * clamp(n * 0.92 + 0.04, 0, 1))) * RAD;
	c.moon = [
		Math.cos(me) * (AZ[0] * Math.cos(ma) + BZ[0] * Math.sin(ma)),
		Math.sin(me),
		Math.cos(me) * (AZ[2] * Math.cos(ma) + BZ[2] * Math.sin(ma))
	];
	c.moonK = isDay ? 0 : sst(0.03, 0.15, n) * (1 - sst(0.88, 0.97, n));
	const nk = isDay ? 0 : sst(0.1, 0.24, n) * (1 - sst(0.8, 0.92, n));
	U.uNight.value = nk;
	let i = 0;
	while (i < KEYS_SKY.length - 2 && el > KEYS_SKY[i + 1][0]) i++;
	const A = KEYS_SKY[i],
		B = KEYS_SKY[i + 1],
		f = clamp((el - A[0]) / (B[0] - A[0]), 0, 1),
		g = j => mix3(A[j], B[j], f),
		set = (u, v) => u.value.set(...v);
	const lit = nk > 0,
		L = lit ? nrm([c.moon[0], Math.max(c.moon[1], 0.4), c.moon[2]]) : c.sunD; // la luna illumina da poco piu in alto del disco: da cosi bassa le dune la coprirebbero ovunque
	let sc = g(1);
	if (lit) sc = mul(KEYS_SKY[0][1], nk);
	else if (el <= -1.5) sc = [0, 0, 0];
	else if (el < 3) sc = mul(KEYS_SKY[2][1], sst(-1.5, 3, el));
	const l = L[1] < 0.03 ? nrm([L[0], 0.03, L[2]]) : L;
	SUN[0] = l[0];
	SUN[1] = l[1];
	SUN[2] = l[2];
	set(U.uSun, l);
	set(U.uSunC, sc);
	U.uSunK.value = lit ? 0.6 * nk : el < 3 ? 0.67 * sst(-1.5, 3, el) : lerp(0.67, 1, sst(3, 14, el));
	set(U.uAmbA, g(2));
	set(U.uAmbT, g(3));
	set(U.uAmbS, g(4));
	set(U.uFogA, g(5));
	set(U.uFogT, g(6));
	for (let j = 0; j < 8; j++) SK.value[j].set(...g(7 + j));
	U.uFog.value = lerp(A[15], B[15], f);
	az = Math.atan2(l[0] * BZ[0] + l[2] * BZ[2], l[0] * AZ[0] + l[2] * AZ[2]);
	az = clamp(az < -1.6 ? Math.PI : az, 0, Math.PI) / (Math.PI / 4);
	const w = [0, 0, 0, 0, 0],
		q = Math.min(az | 0, 3);
	w[q] = 1 - (az - q);
	w[q + 1] = az - q;
	U.uHA.value.set(w[0], w[1], w[2], w[3]);
	U.uHB.value = w[4];
	U.uEl.value = Math.asin(l[1]);
}
// ---------------------------------------------------------------- cielo: ridipinto a strisce mentre il sole si muove
const SKY_FN = `uniform vec3 uSk[8];uniform float uDay;
float vn(vec2 p,int o){float a=.5,s=0.,t=0.;for(int i=0;i<8;i++){if(i>=o)break;s+=a*texture2D(uNoise,(p+float(i)*vec2(17.3,9.1))/256.).r;t+=a;a*=.54;p*=2.03;}return s/t;}
vec4 sky(vec3 D){
 float el=asin(clamp(D.y,-1.,1.)),saz=atan(uSun.x,uSun.z),az=atan(D.x,D.z);float daz=mod(az-saz+3.14159265,6.2831853)-3.14159265;float ang=acos(clamp(dot(D,uSun),-1.,1.));
 float t=clamp(el/.66,0.,1.),w=exp(-(daz/.8)*(daz/.8));
 vec3 hz=mix(uSk[3],uSk[4],w),md=mix(uSk[1],uSk[2],w);
 vec3 s=mix(hz,md,smoothstep(0.,.30,t));s=mix(s,mix(uSk[1],uSk[0],.62),smoothstep(.22,.62,t));s=mix(s,uSk[0],smoothstep(.55,1.1,t));
 float ca=cos(.2),sa=sin(.2);vec2 uv=D.xz/max(D.y+.09,.05);vec2 q=vec2(uv.x*ca-uv.y*sa,uv.x*sa+uv.y*ca)+60.;
 float wp=vn(q*.5+9.,4)*2.2;float c1=vn(vec2(q.x*.55+wp,q.y*1.9+wp*.6),7);float cm=smoothstep(.50,.72,c1)*smoothstep(.015,.10,el)*(1.-smoothstep(.62,1.05,el))*mix(.45,1.,uDay);
 vec3 cc=mix(mix(uSk[5],uSk[6],smoothstep(.2,.75,exp(-(ang/.9)*(ang/.9)))),uSk[7],exp(-(ang/.55)*(ang/.55)));
 float mk=0.;
 if(uDay<1.){vec3 g=normalize(vec3(.55,.42,-.72));float b=dot(D,g);float mw=exp(-b*b*9.)*(.35+.9*vn(vec2(az*9.,el*9.)+20.,6))*smoothstep(.30,.75,vn(vec2(az*4.+b*6.,el*5.)+70.,5)+.22);mk=mw*(1.-uDay);
  s+=vec3(.055,.070,.125)*mk*1.25*smoothstep(.02,.22,el);}
 s=mix(s,cc,cm*.74);
 float dk=smoothstep(.55,.80,vn(vec2(q.x*.8+wp+30.,q.y*2.6+wp),6))*smoothstep(.02,.09,el)*(1.-smoothstep(.22,.40,el));s=mix(s,uSk[5]*.5,dk*.5);
 // i resti della luna, sparsi in un anello
 vec3 rn=normalize(vec3(.48,.62,.27));float rq=dot(D,rn)-.10;vec3 ra=normalize(cross(rn,vec3(0.,1.,0.))),rb=cross(rn,ra);float ph=atan(dot(D,rb),dot(D,ra));
 float rg=0.;vec3 R1=vec3(0.,.0158,-.0128),R2=vec3(.0075,.0026,.0017),R3=vec3(1.,.8,.6);
 for(int i=0;i<3;i++){float o=i==0?R1.x:i==1?R1.y:R1.z,ww=i==0?R2.x:i==1?R2.y:R2.z,al=i==0?R3.x:i==1?R3.y:R3.z;rg=max(rg,(1.-smoothstep(ww*.8,ww*1.05,abs(rq-o)))*smoothstep(.44,.50,texture2D(uNoise,vec2(ph*20.+50.,7.+o*300.)/256.).r)*al);}
 rg*=smoothstep(.12,.32,el)*(1.-cm*.7);s+=rg*mix(vec3(.17,.21,.30),mix(vec3(.20,.21,.27),uSk[4]*.5,exp(-(ang/.8)*(ang/.8))),uDay)*.8;
 return vec4(s,cm);}`;
const SKW = 2048,
	SKH = 768,
	SKN = 24,
	skyB = { i: 0, cur: 0, mix: 1 };
function buildSky(renderer, moonTex) {
	const mk = () =>
		new THREE.WebGLRenderTarget(SKW, SKH, {
			depthBuffer: false,
			minFilter: THREE.LinearFilter,
			magFilter: THREE.LinearFilter,
			wrapS: THREE.RepeatWrapping
		});
	skyB.rt = [mk(), mk()];
	skyB.u = { uNoise: U.uNoise, uSun: V3(), uSk: { value: SK.value.map(v => v.clone()) }, uDay: { value: 1 } };
	const s = (skyB.sc = new THREE.Scene()),
		m = new THREE.Mesh(
			world.tri,
			new THREE.ShaderMaterial({
				depthTest: false,
				depthWrite: false,
				uniforms: skyB.u,
				vertexShader: 'varying vec2 vU;void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',
				fragmentShader:
					`precision highp float;precision highp sampler2D;uniform sampler2D uNoise;uniform vec3 uSun;` +
					SKY_FN +
					`varying vec2 vU;void main(){float az=(vU.x-.5)*6.2831853,el=vU.y*1.65-.08;vec3 D=vec3(sin(az)*cos(el),sin(el),cos(az)*cos(el));vec4 c=sky(D);float d=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;gl_FragColor=vec4(sqrt(sqrt(c.rgb/3.))+d/300.,c.a);}`
			})
		);
	m.frustumCulled = false;
	s.add(m);
	skyB.cam = new THREE.Camera();
	paintSky(renderer, true);
	const dome = new THREE.Mesh(
		world.tri,
		new THREE.ShaderMaterial({
			depthWrite: false,
			depthFunc: THREE.LessEqualDepth,
			uniforms: {
				...U,
				uIP: { value: new THREE.Matrix4() },
				uCW: { value: new THREE.Matrix4() },
				uSkA: { value: null },
				uSkB: { value: null },
				uMix: { value: 1 },
				uMoon: { value: moonTex },
				uMD: V3(),
				uSD: V3(),
				uMK: { value: 0 },
				uSE: { value: 0 },
				uStar: { value: 0 }
			},
			vertexShader: 'varying vec2 vU;void main(){vU=position.xy;gl_Position=vec4(position.xy,1.,1.);}',
			fragmentShader:
				COMMON +
				`varying vec2 vU;uniform sampler2D uSkA,uSkB,uMoon;uniform float uMix,uMK,uSE,uStar;uniform vec3 uMD,uSD;uniform mat4 uIP,uCW;void main(){vec4 v=uIP*vec4(vU,1.,1.);vec3 D=normalize(mat3(uCW)*(v.xyz/v.w));float az=atan(D.x,D.z),el=asin(clamp(D.y,-1.,1.));
     vec2 su=vec2(az/6.2831853+.5,clamp((el+.08)/1.65,.002,.998));vec4 k=mix(texture2D(uSkA,su),texture2D(uSkB,su),uMix);vec3 c=k.rgb*k.rgb;c=c*c*3.;float em=0.;
     // stelle: disegnate alla risoluzione dello schermo, mai piu piccole di un punto, cosi restano ferme quando ci si gira
     if(uStar>.01&&el>.02){float st=0.;for(int i=0;i<3;i++){float f=i==0?150.:i==1?260.:430.;vec2 sp=vec2(az*cos(el)*f,el*f),sg=floor(sp);float sr=fract(sin(dot(sg,vec2(12.98,78.23)+float(i)))*43758.5);vec2 sf=fract(sp)-.5-(vec2(fract(sr*91.7),fract(sr*47.3))-.5)*.6;float w=i==0?.13:.19,q=max(w,uPx*f*.9);
       st+=step(i==2?.950:.985,sr)*smoothstep(q,q*.15,length(sf))*w*w/(q*q)*(i==0?2.2:i==1?1.3:.75)*(.35+.65*fract(sr*313.));}c+=vec3(.80,.90,1.10)*st*uStar*smoothstep(.02,.22,el)*(1.-k.a*.8);}
     float a=acos(clamp(dot(D,uSD),-1.,1.)),r=.070,up=smoothstep(-.09,.02,uSD.y),lo=1.-smoothstep(.15,.7,uSD.y);
     c+=(exp(-max(a-r,0.)/.05)*mix(vec3(1.5,1.2,.8),vec3(1.6,.70,.18),lo)*.8+exp(-a/.22)*vec3(.9,.36,.10)*.8*lo)*up*(1.-k.a*.5);c=mix(c,mix(vec3(5.2,2.6,.75),vec3(6.5,4.9,2.6),max(smoothstep(-1.,1.,(el-asin(uSD.y))/r),1.-lo)),(1.-smoothstep(r*.96,r*1.03,a))*up);em=(1.-smoothstep(r*.96,r*1.2,a))*up*.55;
     if(uMK>.001&&dot(D,uMD)>.8){vec3 X=normalize(cross(vec3(0.,1.,0.),uMD))*-1.,Y=cross(uMD,X)*-1.;Y=Y.y<0.?-Y:Y;const float R=.150;vec2 q=vec2(dot(D,X),dot(D,Y))/R;float d=length(q);vec2 uv=(q-.30)/1.72*.5+.5;c+=vec3(.10,.17,.34)*(exp(-max(d-1.,0.)*1.5)*.55+exp(-max(d-1.,0.)*.9)*.20)*smoothstep(.80,.93,dot(D,uMD))*uMK;
      if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.){vec4 m=texture2D(uMoon,uv);vec3 mc=m.rgb*m.rgb*vec3(1.30,1.42,1.62)*.78;float hz=smoothstep(-.01,.16,el);c=mix(c,mix(c*.5+mc*vec3(1.,.72,.55)*.55,mc,hz),m.a*uMK*(1.-k.a*.55)*smoothstep(-.02,.03,el));em=max(em,m.a*uMK*dot(mc,vec3(.333))*.16);}}
     if(D.y<0.)c=mix(c,fogc(D),smoothstep(0.,-.03,D.y));gl_FragColor=vec4(outc(c),em);}`
		})
	);
	dome.frustumCulled = false;
	dome.renderOrder = 50;
	world.scene.add(dome);
	world.dome = dome;
}
function paintSky(renderer, all) {
	// una striscia per fotogramma, poi dissolve
	const b = skyB,
		t = b.rt[1 - b.cur];
	const ac = renderer.autoClear;
	renderer.autoClear = false;
	const cap = () => {
		b.u.uSun.value.set(...(U.uNight.value > 0 ? clock.moon : clock.sunD));
		b.u.uSk.value.forEach((v, i) => v.copy(SK.value[i]));
		b.u.uDay.value = clamp(1 - sst(-3, -13, clock.el), 0, 1);
	};
	if (all) {
		cap();
		for (const r of b.rt) {
			renderer.setRenderTarget(r);
			renderer.render(b.sc, b.cam);
		}
		b.i = 0;
		b.mix = 1;
	} else if (b.mix >= 1) {
		if (b.i === 0) cap();
		t.scissorTest = true;
		t.scissor.set(0, (SKH / SKN) * b.i, SKW, SKH / SKN);
		t.viewport.set(0, 0, SKW, SKH);
		renderer.setRenderTarget(t);
		renderer.render(b.sc, b.cam);
		t.scissorTest = false;
		if (++b.i >= SKN) {
			b.i = 0;
			b.cur = 1 - b.cur;
			b.mix = 0;
		}
	} else b.mix = Math.min(1, b.mix + 1 / SKN);
	renderer.setRenderTarget(null);
	renderer.autoClear = ac;
	if (world.dome) {
		const u = world.dome.material.uniforms;
		u.uSkA.value = b.rt[1 - b.cur].texture;
		u.uSkB.value = b.rt[b.cur].texture;
		u.uMix.value = b.mix;
		u.uMD.value.set(...clock.moon);
		u.uSD.value.set(...clock.sunD);
		u.uMK.value = clock.moonK;
		u.uStar.value = sst(-3, -13, clock.el);
	}
}

function gateGeo(R) {
	const r = rng(31),
		b = new Tech(),
		n = 120,
		w = 10.5,
		dep = 12,
		A = k => (k / n) * TAU,
		p = (a, dr, dz) => [Math.cos(a) * (R + dr), Math.sin(a) * (R + dr), dz],
		ok = [...Array(n).keys()].map(i => pn(i / 7 + 11.1, 3.9) > -0.34),
		D = mul(PET, 1.5);
	const seg = (i, dr, dz, ww, hh, col, f = 1, e = NOEM) => {
		const m = A(i + 0.5),
			q = (TAU / n / 2) * f,
			a0 = p(m - q, dr - ww / 2, 0),
			a1 = p(m + q, dr - ww / 2, 0),
			b1 = p(m + q, dr + ww / 2, 0),
			b0 = p(m - q, dr + ww / 2, 0),
			z0 = [0, 0, dz - hh / 2],
			z1 = [0, 0, dz + hh / 2],
			c = p(m, dr, dz),
			X = [a0, a1, b1, b0];
		b.quad(...X.map(v => add(v, z0)), col, e, c);
		b.quad(...X.map(v => add(v, z1)), col, e, c);
		for (let k = 0; k < 4; k++) {
			const u = X[k],
				v = X[(k + 1) % 4];
			b.quad(add(u, z0), add(v, z0), add(v, z1), add(u, z1), col, e, c);
		}
	};
	for (let g = 0; g < n; g += 6) {
		const c = [D, mul(D, 1.35), [0.16, 0.22, 0.33], [0.62, 0.6, 0.54], D][(r() * 5) | 0],
			st = r() < 0.6,
			so = r() < 0.5 ? -1.9 : 1.9,
			sc = [YEL, RED, [0.62, 0.6, 0.54], [0.1, 0.4, 0.44]][(r() * 4) | 0],
			wn = r() < 0.6,
			wc = r() < 0.6 ? em(NEON[(r() * 6) | 0], 4) : em(ARA, 4);
		for (let i = g; i < g + 6; i++)
			if (ok[i]) {
				seg(i, 0, 0, w * 0.8, dep, c);
				if (st && i % 6 < 5) seg(i, so, 0, w * 0.26, dep + 1.6, sc, 0.86);
				if (i % 6 === 5) seg(i, 0, 0, w * 0.98, dep + 2, INK, 0.7);
				if (wn && r() < 0.6) seg(i, -0.3, 0, 0.9, dep + 2.2, INK, 0.6, wc);
			}
	}
	for (let i = 0; i < n; i++) {
		if (ok[i]) {
			seg(i, w * 0.45, 0, 1.6, dep + 1, INK);
			seg(i, -w * 0.45, 0, 1.6, dep + 1, YEL, 0.94);
			if (r() > 0.1) seg(i, -w * 0.45 - 1.1, 0, 0.7, dep * 0.3, [0.05, 0.05, 0.05], 0.92, em(CYA, 10));
		} else
			for (const z of [-4, 4]) {
				for (const d of [-3.8, 3.8]) b.beam(p(A(i), d, z), p(A(i + 1), d, z), 0.8, 0.8, mul(MET, 1.6));
				b.beam(p(A(i), -3.8, z), p(A(i + 1), 3.8, z), 0.5, 0.5, mul(MET, 1.6));
				b.beam(p(A(i), 3.8, z), p(A(i), -3.8, z), 0.55, 0.55, mul(MET, 1.6));
			}
	}
	return b.geometry();
}
function buildGate() {
	const y = groundAt(...GATE),
		m = new THREE.Mesh(gateGeo(GATE_R), toonMat({ col: 0, base: y - 4, top: y + GATE_R * 1.36, line: 0.13, det: 13 }));
	m.position.set(GATE[0], y + GATE_R * 0.24, GATE[1]);
	m.rotation.set(-0.05, 0.1, 0.62);
	m.rotation.order = 'YXZ';
	m.updateMatrixWorld();
	m.matrixAutoUpdate = false;
	m.userData.st = true;
	m.geometry.computeBoundingSphere();
	world.scene.add(m);
	world.gate = { id: 'gate', mesh: m, y, goal: 0, pow: 0 };
	world.towers.push(world.gate);
	// velo di luce, si accende quando la porta e viva
	const v = new THREE.Mesh(
		new THREE.CircleGeometry(GATE_R - 7, 64),
		new THREE.ShaderMaterial({
			transparent: true,
			depthWrite: false,
			side: THREE.DoubleSide,
			...ADDB,
			uniforms: { ...U, uA: { value: 0 } },
			vertexShader:
				'varying vec2 vU;varying vec3 vW;void main(){vU=position.xy;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
			fragmentShader:
				COMMON +
				`varying vec2 vU;varying vec3 vW;uniform float uA;void main(){float r=length(vU)/${(GATE_R - 7).toFixed(1)};float w=n2(vU*.35+uT*2.)*.6+n2(vU*1.1-uT*3.)*.4;float k=smoothstep(.45,.8,w)*.35+pow(r,5.)*.9+.05;k*=(.8+.2*sin(r*38.-uT*3.))*mix(.22,.75,smoothstep(25.,120.,length(uCam-vW)));gl_FragColor=vec4(vec3(.10,.75,1.)*k*uA,k*uA*.25);}`
		})
	);
	v.matrixAutoUpdate = false;
	v.matrix.copy(m.matrixWorld);
	v.matrixWorldNeedsUpdate = true;
	v.visible = false;
	v.renderOrder = 60;
	world.scene.add(v);
	world.veil = v;
}

// ---------------------------------------------------------------- ombre: vicino, intorno, lontano
const depthMat = new THREE.ShaderMaterial({
	vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
	fragmentShader: 'void main(){gl_FragColor=vec4(1.);}',
	side: THREE.DoubleSide
});
const depthSk = new THREE.ShaderMaterial({
	vertexShader:
		'#include <common>\n#include <skinning_pars_vertex>\nvoid main(){\n#include <skinbase_vertex>\n#include <begin_vertex>\n#include <skinning_vertex>\ngl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.);}',
	fragmentShader: 'void main(){gl_FragColor=vec4(1.);}',
	side: THREE.DoubleSide,
	skinning: true
});
// Da sola three.js manda le ossa alla scheda grafica mentre sta gia disegnando, una volta per corpo e per passaggio. Su schede come quella
// dell'iPad ogni invio a meta strada ferma tutto: l'immagine a quattro campioni va messa via e poi ripresa, e con un branco attorno
// il gioco rallentava. Qui partono tutte insieme prima del fotogramma, a turno su carte diverse: cosi non si scrive mai
// su una carta che la scheda sta ancora leggendo.
const ossa = { chi: [], n: 4 }; // chi: funzioni che dicono quali scheletri si disegnano adesso
function mandaOssa(renderer) {
	for (const f of ossa.chi)
		for (const s of f()) {
			if (!s.carte) {
				const n = Math.max(4, THREE.MathUtils.ceilPowerOfTwo(Math.sqrt(s.bones.length * 4)));
				s.carte = Array.from(
					{ length: ossa.n },
					() => new THREE.DataTexture(new Float32Array(n * n * 4), n, n, THREE.RGBAFormat, THREE.FloatType)
				);
				s.boneTextureSize = n;
				s.turno = 0;
				s.update = () => {}; // three.js la chiama a ogni passaggio: ci pensa gia questa funzione, una volta sola
			}
			const t = s.carte[(s.turno = (s.turno + 1) % ossa.n)];
			s.boneTexture = t;
			s.boneMatrices = t.image.data;
			THREE.Skeleton.prototype.update.call(s);
			renderer.initTexture(t);
		}
}
const lasciaOssa = s => {
	for (const t of s.carte || []) t.dispose();
};
function shadowRT(w, h) {
	const rt = new THREE.WebGLRenderTarget(w, h, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
	rt.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
	rt.depthTexture.minFilter = rt.depthTexture.magFilter = THREE.NearestFilter;
	return rt;
}
const casc = [
	{ s: 22, d: 420, f: 900 },
	{ s: 125, d: 700, f: 1500 },
	{ s: 960, d: 1500, f: 3200 }
].map(c => ({ ...c, cam: new THREE.OrthographicCamera(-c.s, c.s, c.s, -c.s, 1, c.f), at: [1e9, 0, 0], sun: [0, 0, 0] }));
function buildShadows() {
	casc.forEach((c, i) => {
		c.rt = shadowRT(2048, 2048);
		if (i) {
			c.old = shadowRT(2048, 2048);
			c.f = 1;
			c.T = 1;
			c.part = 0; // la prossima fetta da rifare, 0 se non c'è nulla in sospeso
			c.n = i > 1 ? 12 : 5;
			U['uS' + i].value = c.old.depthTexture;
			U['uS' + i + 'b'].value = c.rt.depthTexture;
		} else U.uS0.value = c.rt.depthTexture;
	});
}
function aimShadow(c, p) {
	const k = c.cam,
		t = (2 * c.s) / 2048;
	k.up.set(0, 1, 0);
	k.position.set(SUN[0], SUN[1], SUN[2]);
	k.lookAt(0, 0, 0);
	k.updateMatrixWorld();
	const m = k.matrixWorld.elements,
		X = [m[0], m[1], m[2]],
		Y = [m[4], m[5], m[6]],
		Z = [m[8], m[9], m[10]],
		a = Math.round(dot(p, X) / t) * t,
		b = Math.round(dot(p, Y) / t) * t,
		q = add(add(mul(X, a), mul(Y, b)), mul(Z, dot(p, Z) + c.d));
	k.position.set(...q);
	k.updateMatrixWorld();
	k.matrixWorldInverse.copy(k.matrixWorld).invert();
	c.at = [...p];
	c.sun = [...SUN];
}
// part: le carte lontane si rifanno a fette, una per fotogramma, cosi nessuno porta da solo tutto il peso
function castShadow(renderer, c, i, rt, part = -1) {
	const k = c.cam,
		sc = world.scene,
		vis = sc.children.map(o => o.visible),
		ac = renderer.autoClear;
	let j = 0;
	for (const o of sc.children) {
		const u = o.userData;
		o.visible = u.st ? (!u.near || i < 2) && (part < 0 || j++ % c.n === part) : i === 0 && o.visible && !!u.cast;
	}
	sc.overrideMaterial = depthMat;
	renderer.autoClear = false;
	renderer.setRenderTarget(rt);
	if (part < 1) renderer.clear();
	const sk = i === 0 && hero.skin.visible;
	hero.skin.visible = false;
	renderer.render(sc, k);
	if (i === 0) {
		// chi ha le ossa e chi e disegnato a istanze vuole un materiale suo
		for (const [f, m] of [
			[o => sk && o === hero.skin, depthSk],
			[o => o.userData.near > 0 && o.userData.inst, depthProp]
		]) {
			for (const o of sc.children) o.visible = !!f(o);
			sc.overrideMaterial = m;
			const swap = () => {
				if (m === depthProp) for (const o of props.K) [o.count, o.userData.near] = [o.userData.near, o.count];
				else [hero.skin.geometry, hero.skin.userData.lite] = [hero.skin.userData.lite, hero.skin.geometry];
			};
			swap();
			renderer.render(sc, k);
			swap();
		}
	}
	renderer.autoClear = ac;
	renderer.setRenderTarget(null);
	sc.overrideMaterial = null;
	sc.children.forEach((o, j) => (o.visible = vis[j]));
}
let shT = 0;
function shadows(renderer, h, force) {
	const p = [h.x, h.y, h.z],
		[a, b, c] = casc,
		dt = clamp(U.uT.value - shT, 0, 0.1),
		use = (q, i) => U['uM' + i + (i ? 'b' : '')].value.multiplyMatrices(q.cam.projectionMatrix, q.cam.matrixWorldInverse),
		start = (q, i, at, T) => {
			aimShadow(q, at);
			castShadow(renderer, q, i, force ? q.rt : q.old, force ? -1 : 0);
			q.T = T;
			q.part = force ? 0 : 1;
			if (!force) return;
			use(q, i);
			q.f = 1;
		};
	shT = U.uT.value;
	aimShadow(a, p);
	castShadow(renderer, a, 0, a.rt);
	use(a, 0);
	// le carte lontane si rifanno di rado, su quella vecchia che nessuno guarda; finita, entra in dissolvenza
	for (const q of [b, c]) q.f = Math.min(1, q.f + dt / q.T);
	const go = Math.hypot(p[0] - b.at[0], p[1] - b.at[1], p[2] - b.at[2]) > 24,
		sun = (q, r) => dot(q.sun, SUN) < Math.cos(r),
		i = b.part ? 1 : c.part ? 2 : 0;
	if (i && !force) {
		const q = casc[i];
		castShadow(renderer, q, i, q.old, q.part);
		q.part = (q.part + 1) % q.n;
		if (!q.part) {
			[q.old, q.rt] = [q.rt, q.old];
			U['uS' + i].value = q.old.depthTexture;
			U['uS' + i + 'b'].value = q.rt.depthTexture;
			U['uM' + i].value.copy(U['uM' + i + 'b'].value);
			use(q, i);
			q.f = 0;
		}
	} else {
		const near = b.f >= 1 && (go || sun(b, 0.008));
		if (force || near) start(b, 1, p, go ? 0.25 : 1.2);
		if (force || (!near && c.f >= 1 && sun(c, 0.014))) start(c, 2, [0, 0, 0], 2.2);
	}
	U.uSF.value.set(sst(0, 1, b.f), sst(0, 1, c.f));
}

// ---------------------------------------------------------------- tracce sulla sabbia (mappa che scorre col ragazzo)
const trail = { q: [], n: 0, at: null };
function buildTrail(renderer) {
	const rt = new THREE.WebGLRenderTarget(TR, TR, {
		depthBuffer: false,
		minFilter: THREE.LinearFilter,
		magFilter: THREE.LinearFilter,
		wrapS: THREE.RepeatWrapping,
		wrapT: THREE.RepeatWrapping
	});
	trail.rt = rt;
	U.uTrail.value = rt.texture;
	renderer.setRenderTarget(rt);
	renderer.setClearColor(0, 0);
	renderer.clear();
	renderer.setRenderTarget(null);
	trail.cam = new THREE.OrthographicCamera(0, 64, 64, 0, -1, 1);
	trail.sc = new THREE.Scene();
	trail.p = new Float32Array(3 * 4 * 160);
	trail.u = new Float32Array(4 * 4 * 160);
	const g = (trail.g = new THREE.BufferGeometry()),
		ix = [];
	for (let i = 0; i < 160; i++) ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
	g.setAttribute('position', new THREE.BufferAttribute(trail.p, 3));
	g.setAttribute('aU', new THREE.BufferAttribute(trail.u, 4));
	g.setIndex(ix);
	const m = new THREE.Mesh(
		g,
		new THREE.ShaderMaterial({
			depthTest: false,
			depthWrite: false,
			transparent: true,
			blending: THREE.CustomBlending,
			blendEquation: THREE.MaxEquation,
			blendSrc: THREE.OneFactor,
			blendDst: THREE.OneFactor,
			vertexShader:
				'attribute vec4 aU;varying vec4 vU;void main(){vU=aU;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
			fragmentShader:
				'precision highp float;varying vec4 vU;void main(){float r=vU.w<0.?abs(vU.x):length(vU.xy);float d=(1.-smoothstep(.42,.62,r))*vU.z,e=exp(-pow((r-.76)/.13,2.))*abs(vU.w);gl_FragColor=vec4(d,e,0.,1.);}'
		})
	);
	m.frustumCulled = false;
	trail.sc.add(m);
	trail.m = m;
	trail.fsc = new THREE.Scene();
	const f = new THREE.Mesh(
		world.tri,
		new THREE.ShaderMaterial({
			depthTest: false,
			depthWrite: false,
			transparent: true,
			blending: THREE.CustomBlending,
			blendEquation: THREE.ReverseSubtractEquation,
			blendSrc: THREE.OneFactor,
			blendDst: THREE.OneFactor,
			vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
			fragmentShader: 'void main(){gl_FragColor=vec4(.0045);}'
		})
	);
	f.frustumCulled = false;
	trail.fsc.add(f);
	trail.esc = new THREE.Scene();
	trail.eb = [0, 1].map(() => {
		const q = new THREE.Mesh(
			new THREE.PlaneGeometry(1, 1),
			new THREE.MeshBasicMaterial({ color: 0, depthTest: false, depthWrite: false, side: THREE.DoubleSide })
		);
		q.frustumCulled = false;
		trail.esc.add(q);
		return q;
	});
}
function stamp(x, z, rx, rz, a, d = 1, e = 0.8) {
	if (trail.q.length < 150) trail.q.push([x, z, rx, rz, a, d, e]);
}
function groove(x0, z0, x1, z1, w, d, e) {
	stamp((x0 + x1) / 2, (z0 + z1) / 2, w, Math.hypot(x1 - x0, z1 - z0) / 2 + 0.03, Math.atan2(x1 - x0, z1 - z0), d, -e);
} // solco continuo: bordi solo ai lati
function drawTrail(renderer, p) {
	const md = v => ((v % 64) + 64) % 64;
	let n = 0;
	const put = (x, z, s) => {
		if (n >= 160) return;
		const [, , rx, rz, a, d, e] = s,
			c = Math.cos(a),
			k = Math.sin(a),
			Q = [
				[-1, -1],
				[1, -1],
				[1, 1],
				[-1, 1]
			];
		Q.forEach(([u, v], i) => {
			const o = n * 4 + i;
			trail.p[o * 3] = x + u * rx * c + v * rz * k;
			trail.p[o * 3 + 1] = z - u * rx * k + v * rz * c;
			trail.p[o * 3 + 2] = 0;
			trail.u.set([u, v, d, e], o * 4);
		});
		n++;
	};
	for (const s of trail.q) {
		const x = md(s[0]),
			z = md(s[1]),
			r = Math.max(s[2], s[3]);
		put(x, z, s);
		if (x < r) put(x + 64, z, s);
		if (x > 64 - r) put(x - 64, z, s);
		if (z < r) put(x, z + 64, s);
		if (z > 64 - r) put(x, z - 64, s);
	}
	trail.q.length = 0;
	const ac = renderer.autoClear;
	renderer.autoClear = false;
	renderer.setRenderTarget(trail.rt);
	// dopo un salto da un posto all'altro la carta parla ancora del posto vecchio: si cancella
	if (!trail.at || Math.hypot(p.x - trail.at[0], p.z - trail.at[1]) > 6) renderer.clear();
	trail.at = [p.x, p.z];
	const ex = md(p.x + 32),
		ez = md(p.z + 32);
	trail.eb[0].position.set(ex, 32, 0);
	trail.eb[0].scale.set(3.4, 64, 1);
	trail.eb[1].position.set(32, ez, 0);
	trail.eb[1].scale.set(64, 3.4, 1);
	renderer.render(trail.esc, trail.cam);
	if (++trail.n % 22 === 0) renderer.render(trail.fsc, trail.cam);
	if (n) {
		trail.g.setDrawRange(0, n * 6);
		trail.g.attributes.position.needsUpdate = trail.g.attributes.aU.needsUpdate = true;
		renderer.render(trail.sc, trail.cam);
	}
	renderer.setRenderTarget(null);
	renderer.autoClear = ac;
}

// ---------------------------------------------------------------- polvere e scintille
const DUST = 1100,
	dust = {
		p: new Float32Array(DUST * 3),
		v: new Float32Array(DUST * 3),
		a: new Float32Array(DUST * 4),
		l: new Float32Array(DUST),
		m: new Float32Array(DUST),
		g: new Float32Array(DUST),
		s: new Float32Array(DUST),
		i: 0
	};
function buildDust() {
	const g = (dust.geo = new THREE.BufferGeometry());
	g.setAttribute('position', new THREE.BufferAttribute(dust.p, 3));
	g.setAttribute('aA', new THREE.BufferAttribute(dust.a, 4));
	const m = new THREE.Points(
		g,
		new THREE.ShaderMaterial({
			transparent: true,
			depthWrite: false,
			uniforms: U,
			blending: THREE.CustomBlending,
			blendSrc: THREE.SrcAlphaFactor,
			blendDst: THREE.OneMinusSrcAlphaFactor,
			blendSrcAlpha: THREE.ZeroFactor,
			blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
			vertexShader:
				COMMON +
				`attribute vec4 aA;varying vec4 vA;varying vec3 vW,vC,vC2;varying vec2 vD;void main(){vA=aA;vW=position;vC=vC2=vec3(0.);if(aA.y<=0.){vD=vec2(1.,0.);gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;}vD=vec2(1.,0.);float vL=aA.y>0.&&(aA.z<1.5||aA.z>3.5)?terrVis(position)*shad(position+vec3(0.,.25,0.),vec3(0.,1.,0.)):1.;vec4 v=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(aA.x/(-v.z*uPx),1.,420.);if(aA.z>3.5){vec4 b=projectionMatrix*viewMatrix*vec4(position+vec3(${WN[0].toFixed(4)},0.,${WN[2].toFixed(4)}),1.);vec2 d=b.xy/b.w-gl_Position.xy/gl_Position.w;d.x*=projectionMatrix[1][1]/projectionMatrix[0][0];vD=normalize(d+vec2(1e-5,0.));vA.y*=1.-smoothstep(.09,.24,(uCam.y-position.y)/length(uCam-position));} // i veli si vedono di taglio, mai dall alto
 // la luce e la stessa per tutto lo sbuffo: si calcola qui una volta, non in ogni punto dello schermo che copre
 vec3 S=uSunC*vL,V=normalize(uCam-vW),L=lights(vW,vec3(0.,1.,0.));float sun=pow(max(dot(-V,uSun),0.),5.),ds=length(uCam-vW),al=smoothstep(.22,.75,uEl);
 if(aA.z>3.5){vC=outc(nal(vec3(.70,.48,.305))*(uAmbA*.55+uAmbT*.55+uAmbS*.15+S*(.34+.42*al)+S*.6*sun+L));vA.y*=smoothstep(7.,32.,ds);}
 else if(aA.z>2.5){vC=uAmbA*.45+S*(.08+.04*al)+S*.30*sun+L;vC2=S*(.26+.44*al);vA.y*=smoothstep(.9,3.4,ds);}
 else if(aA.z<.5){vC=outc(nal(vec3(.66,.43,.26))*(uAmbA*.55+S*(.22+.62*al)+S*.75*sun+L));vA.y*=smoothstep(1.3,4.8,ds)*(1.-.35*uNight);}
 else if(aA.z<1.5)vC=outc(nal(vec3(.80,.52,.30))*(uAmbA*.55+S*(.25+.8*sun)+L));
 if(vA.y<.009){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;} // cosi leggero, o cosi vicino agli occhi, che non si vedrebbe
}`,
			fragmentShader:
				COMMON +
				`varying vec4 vA;varying vec3 vW,vC,vC2;varying vec2 vD;void main(){vec2 q=gl_PointCoord-.5;float r=length(q)*2.;vec3 c;float a;
   if(vA.z>3.5){ // velo strappato dalle creste: allungato lungo il vento
    vec2 w=vec2(q.x,-q.y),g=vec2(dot(w,vD),dot(w,vec2(-vD.y,vD.x)));float n=nS(vec2(g.x*5.,g.y*15.)+vA.w*80.).r*.6+nS(vec2(g.x*14.,g.y*46.)+vA.w*30.).g*.4;a=smoothstep(1.,.10,length(g*vec2(2.05,4.4))+(n-.5)*1.05)*vA.y;c=vC;}
   else if(vA.z>2.5){vec2 g=gl_PointCoord;float n=n2(g*7.+vA.w*170.)*.6+n2(g*17.+vA.w*60.)*.4,f=n2(g*190.+vA.w*50.)*.55+n2(g*88.+vA.w*31.)*.45,m=smoothstep(1.,.05,r+(n-.5)*1.15);m*=1.-smoothstep(.72,1.,r);a=max(smoothstep(.86-.66*m,1.06-.50*m,f)*.85,m*m*.40)*m*vA.y;float up=smoothstep(.34,-.30,q.y+(n-.5)*.7);c=outc(nal(vec3(.64,.44,.285))*(.80+.30*f)*(vC+vC2*up));}
   else if(vA.z<.5){float n=nS(gl_PointCoord*5.+vA.w*90.).r*.65+nS(gl_PointCoord*13.+vA.w*40.).g*.35;a=(1.-smoothstep(.10,1.,r+n*.7-.25))*vA.y;c=vC;}
   else if(vA.z<1.5){a=(1.-smoothstep(.6,1.,r))*vA.y;c=vC;}
   else{float s=max(abs(q.x),abs(q.y))*2.;a=step(s,.96)*vA.y;c=s>.62?vec3(.03,.035,.05):mix(vec3(.15,.95,1.),vec3(1.,.12,.55),step(.5,fract(vA.w*3.)));if(vA.w>.8)c=s>.62?vec3(.03,.035,.05):vec3(1.,.9,.2);}
   if(a<.01)discard;
   if(vA.z<.5||vA.z>3.5){vec3 P=vW+vA.x*(q.x*vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0])-q.y*vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]));a*=smoothstep(-.04,vA.z>3.5?.30:.13,P.y-gndH(P.xz));} // si dissolve dove tocca la sabbia
   gl_FragColor=vec4(c,a);}`
		})
	);
	m.frustumCulled = false;
	m.renderOrder = 70;
	world.scene.add(m);
	dust.a.fill(0);
}
// kind: 0 nuvola, 1 granello, 2 scheggia disegnata, 3 spruzzo di sabbia fitta, 4 velo che il vento strappa dalle creste
function puff(x, y, z, vx, vy, vz, size, life, kind = 0, grav = 0) {
	const i = (dust.i = (dust.i + 1) % DUST);
	dust.p.set([x, y, z], i * 3);
	dust.v.set([vx, vy, vz], i * 3);
	dust.l[i] = dust.m[i] = life;
	dust.g[i] = grav;
	dust.s[i] = size;
	dust.a[i * 4 + 2] = kind;
	dust.a[i * 4 + 3] = Math.random();
}
function burst(x, y, z, n, sp, size, life, kind, grav = 0) {
	for (let i = 0; i < n; i++) {
		const a = Math.random() * TAU,
			u = Math.random(),
			s = sp * (0.4 + 0.8 * Math.random());
		puff(
			x,
			y,
			z,
			Math.cos(a) * s * (1 - u * 0.5),
			s * (0.25 + u * 0.9),
			Math.sin(a) * s * (1 - u * 0.5),
			size * (0.6 + 0.8 * Math.random()),
			life * (0.6 + 0.7 * Math.random()),
			kind,
			grav
		);
	}
}
function stepDust(dt) {
	const { p, v, a, l, m, g, s } = dust,
		dr = Math.exp(-1.9 * dt),
		d3 = Math.exp(-0.7 * dt);
	for (let i = 0; i < DUST; i++) {
		if (l[i] <= 0) {
			a[i * 4 + 1] = 0;
			continue;
		}
		l[i] -= dt;
		const k = a[i * 4 + 2],
			t = 1 - l[i] / m[i],
			o = i * 3;
		v[o + 1] -= g[i] * dt;
		if (k > 3.5) v[o + 1] -= 0.22 * dt;
		else if (k < 0.5) {
			v[o] *= dr;
			v[o + 1] *= dr;
			v[o + 2] *= dr;
			v[o] += 0.5 * dt;
		} else if (k > 2.5) {
			v[o] *= d3;
			v[o + 2] *= d3;
		}
		p[o] += v[o] * dt;
		p[o + 1] += v[o + 1] * dt;
		p[o + 2] += v[o + 2] * dt;
		a[i * 4] =
			k > 3.5
				? s[i] * (1.5 + 3.4 * Math.sqrt(t))
				: k > 2.5
					? s[i] * (0.45 + 1.15 * Math.sqrt(t))
					: k < 0.5
						? s[i] * (0.45 + 1.5 * Math.sqrt(t))
						: s[i] * (k > 1.5 ? 1 - t * 0.7 : 1);
		a[i * 4 + 1] =
			k > 3.5
				? Math.min(1, t * 6) * (1 - t)
				: k > 2.5
					? 0.88 * Math.min(1, t * 16) * Math.pow(1 - t, 1.25)
					: k < 0.5
						? 0.34 * Math.min(1, t * 9) * (1 - t) * (1 - t * 0.3)
						: Math.min(1, l[i] * 6);
	}
	dust.geo.attributes.position.needsUpdate = dust.geo.attributes.aA.needsUpdate = true;
}
