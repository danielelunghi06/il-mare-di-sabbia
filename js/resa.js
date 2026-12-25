'use strict';
// Resa finale: scena in un buffer, aria, alone dei neon e dell'inchiostro lunare, abbaglio del sole, luci vicine, torcia del ragazzo.

const ADDB = {
	blending: THREE.CustomBlending,
	blendEquation: THREE.AddEquation,
	blendSrc: THREE.OneFactor,
	blendDst: THREE.OneFactor,
	blendSrcAlpha: THREE.OneFactor,
	blendDstAlpha: THREE.OneFactor
};
const KEEPA = {
	blending: THREE.CustomBlending,
	blendSrc: THREE.SrcAlphaFactor,
	blendDst: THREE.OneMinusSrcAlphaFactor,
	blendSrcAlpha: THREE.ZeroFactor,
	blendDstAlpha: THREE.OneMinusSrcAlphaFactor
};
// scelta del menu di pausa: alta o media. La nitidezza si regola comunque da sola (adapt, in game.js)
const gfx = { alta: true };
try {
	gfx.alta = localStorage.getItem('mare-di-sabbia-grafica') !== 'media';
} catch (e) {}

const post = { lv: 5, V: 'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}' };
post.mk = (f, u, v = post.V) =>
	new THREE.ShaderMaterial({
		depthTest: false,
		depthWrite: false,
		vertexShader: v,
		fragmentShader: 'precision highp float;precision highp sampler2D;varying vec2 v;uniform sampler2D tA,tB;uniform vec2 p;' + f,
		uniforms: { tA: { value: null }, tB: { value: null }, p: { value: new THREE.Vector2() }, ...u }
	});
function buildPost(R) {
	const mk = post.mk;
	post.br = mk(
		'void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec4 c=texture2D(tA,v+p*vec2(i<2?-1.:1.,mod(float(i),2.)<.5?-1.:1.));s+=c.rgb*c.rgb*c.a;}gl_FragColor=vec4(s*.25,1.);}'
	);
	post.dn = mk(
		'void main(){vec3 s=texture2D(tA,v).rgb*4.;for(int i=0;i<4;i++)s+=texture2D(tA,v+p*vec2(i<2?-1.:1.,mod(float(i),2.)<.5?-1.:1.)).rgb;gl_FragColor=vec4(s/8.,1.);}'
	);
	post.up = mk(
		'void main(){vec3 s=vec3(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)s+=texture2D(tA,v+p*vec2(float(x),float(y))).rgb*(x==0?2.:1.)*(y==0?2.:1.);gl_FragColor=vec4(s/16.*.92+texture2D(tB,v).rgb,1.);}'
	);
	// La scena puo essere piu piccola dello schermo (nitidezza, in game.js). Ingrandirla e basta farebbe vedere i quadretti: qui ogni punto
	// si ricostruisce da sedici vicini lungo una curva, un po' tesa per ridare i dettagli fini, e i quattro piu vicini
	// dicono entro che limiti restare, cosi attorno ai bordi non nascono aloni.
	post.su = mk(
		`uniform vec2 uM;uniform float t;
void main(){
 vec2 q=v*uM-.5,i=floor(q),f=q-i,f2=f*f,f3=f2*f;ivec2 I=ivec2(i),M=ivec2(uM)-1,O=ivec2(0);
 vec3 a=texelFetch(tA,clamp(I,O,M),0).rgb,b=texelFetch(tA,clamp(I+ivec2(1,0),O,M),0).rgb,c=texelFetch(tA,clamp(I+ivec2(0,1),O,M),0).rgb,d=texelFetch(tA,clamp(I+1,O,M),0).rgb;
 vec3 lo=min(min(a,b),min(c,d)),hi=max(max(a,b),max(c,d)),e=(hi-lo)*.12;
 const float A=-.68;
 vec2 w0=A*(f3-2.*f2+f),w1=(A+2.)*f3-(A+3.)*f2+1.,w3=A*(f2-f3),w2=1.-w0-w1-w3,w=w1+w2,c0=(i-.5)*p,c1=(i+.5+w2/w)*p,c3=(i+2.5)*p;
 vec3 o=texture2D(tA,vec2(c1.x,c0.y)).rgb*(w.x*w0.y)+texture2D(tA,vec2(c0.x,c1.y)).rgb*(w0.x*w.y)+texture2D(tA,c1).rgb*(w.x*w.y)+texture2D(tA,vec2(c3.x,c1.y)).rgb*(w3.x*w.y)+texture2D(tA,vec2(c1.x,c3.y)).rgb*(w.x*w3.y);
 o=clamp(o/(w.x*w0.y+w0.x*w.y+w.x*w.y+w3.x*w.y+w.x*w3.y),lo-e,hi+e);
 o+=(fract(sin(dot(gl_FragCoord.xy+t,vec2(12.9898,78.233)))*43758.5453)-.5)*.012;gl_FragColor=vec4(o,1.);}`,
		{ uM: { value: new THREE.Vector2() }, t: { value: 0 } }
	);
	const FI = `uniform float uGr,k,t,sp,uAsp;uniform vec3 uGl;uniform vec2 uGp;varying float vS;
#ifdef ARIA
uniform sampler2D tC,tH,tD;uniform vec2 uNF,uAR;uniform vec3 uSC;uniform float uAK;
float Z(vec2 u){float d=textureLod(tD,u,0.).r;return uNF.x*uNF.y/(uNF.y-(uNF.y-uNF.x)*d);}
#endif
void main(){
 vec2 q=v-.5;float r=dot(q,q);vec4 s=texture2D(tA,v);vec3 c=s.rgb;
 if(sp>.01){c=vec3(0.);for(int i=0;i<5;i++){float f=float(i)*.25;c+=texture2D(tA,v-q*r*sp*.15*f).rgb*vec3(1.3-.6*f,1.,.7+.6*f);}c*=.2;}
#ifdef ARIA
 // si prendono i quattro punti vicini della carta piccola, contando di piu quelli alla stessa distanza
 float z=Z(v);vec2 u=v*uAR-.5,i=floor(u),f=u-i,a=vec2(0.);float w=0.;
 for(int j=0;j<4;j++){vec2 o=vec2(j&1,j>>1);vec4 g=texelFetch(tC,clamp(ivec2(i+o),ivec2(0),ivec2(uAR)-1),0);float b=(o.x>.5?f.x:1.-f.x)*(o.y>.5?f.y:1.-f.y)/(.01+abs(g.b-z)/z)+1e-4;a+=g.rg*b;w+=b;}
 a/=w;float ao=mix(1.,a.r,uAK*exp(-z*.0021)*(1.-min(s.a*2.5,1.)));
 c*=mix(vec3(.30,.255,.30),vec3(1.),ao);
 vec3 L=1.-exp(-uSC*a.g*uAK);c+=L*(1.-c*.92);
 vec3 H=1.-exp(-texture2D(tH,v).rgb*uAK);c+=H*(1.-c);
#endif
 // il sole negli occhi: un velo caldo che svanisce quando qualcosa lo copre
 if(vS>.002){float d=length((v-uGp)*vec2(uAsp,1.));c+=uGl*vS*(.17*exp(-d*7.)+.075*exp(-d*2.1))*(1.-c*.6);}
 vec3 b=texture2D(tB,v).rgb*k;c=1.-(1.-c)*(1.-clamp(sqrt(b)*.62*clamp(length(b)*3.,0.,1.),0.,1.));
 c*=1.-smoothstep(.18,.66,r)*.26;c+=(fract(sin(dot(gl_FragCoord.xy+t,vec2(12.9898,78.233)))*43758.5453)-.5)*.012*uGr;gl_FragColor=vec4(c,1.);}`,
		FV = `varying vec2 v;varying float vS;uniform vec2 uGp;uniform float uAsp,uGk;
#ifdef ARIA
uniform highp sampler2D tD;
#endif
void main(){v=position.xy*.5+.5;float s=uGk;
#ifdef ARIA
 if(s>0.){float o=0.;for(int i=0;i<12;i++){float a=float(i)*2.4,r=.052*sqrt((float(i)+.5)/12.);o+=step(.99999,textureLod(tD,clamp(uGp+vec2(cos(a)/uAsp,sin(a))*r,.002,.998),0.).r);}s*=o/12.;}
#endif
 vS=s;gl_Position=vec4(position.xy,0.,1.);}`,
		un = () => ({
			uGr: { value: 1 }, // la grana: si aggiunge alla misura vera dello schermo, quindi da chi disegna per ultimo
			k: { value: 1 },
			t: { value: 0 },
			sp: { value: 0 },
			uAsp: { value: 1 },
			uGl: { value: new THREE.Vector3() },
			uGp: { value: new THREE.Vector2() },
			uGk: { value: 0 }
		});
	post.fi = mk(FI, un(), FV); // senza aria
	post.fa = mk(
		'\n#define ARIA\n' + FI,
		{
			...un(),
			tC: { value: null },
			tH: { value: null },
			tD: { value: null },
			uNF: { value: new THREE.Vector2() },
			uAR: { value: new THREE.Vector2() },
			uSC: { value: new THREE.Vector3() },
			uAK: { value: 1 }
		},
		'#define ARIA\n' + FV
	);
	{
		const g = R.getContext(),
			t = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false });
		R.setRenderTarget(t);
		post.hf = g.checkFramebufferStatus(g.FRAMEBUFFER) === g.FRAMEBUFFER_COMPLETE;
		R.setRenderTarget(null);
		t.dispose();
	} // dove i mezzi numeri non si possono disegnare, basta il formato normale
	post.sc = new THREE.Scene();
	post.m = new THREE.Mesh(world.tri, post.fi);
	post.m.frustumCulled = false;
	post.sc.add(post.m);
	post.cam = new THREE.Camera();
	buildAir(R);
}
function sizePost(w, h, su) {
	// su: la scena e piu piccola dello schermo, serve una carta in piu da ingrandire
	if (post.main) {
		post.main.dispose();
		if (post.co) post.co.dispose();
		for (const r of [...post.d, ...post.u]) r && r.dispose();
	}
	const o = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat };
	const om = { ...o, stencilBuffer: true };
	post.co = su ? new THREE.WebGLRenderTarget(w, h, { ...o, depthBuffer: false }) : null;
	post.main = post.ms === false ? new THREE.WebGLRenderTarget(w, h, om) : new THREE.WebGLMultisampleRenderTarget(w, h, om);
	if (post.main.samples) post.main.samples = 4;
	if (air.ok) airDepth(post.main, w, h);
	sizeAir(w, h);
	post.d = [];
	post.u = [];
	for (let i = 0; i < post.lv; i++) {
		w = Math.max(2, w >> 1);
		h = Math.max(2, h >> 1);
		const q = { ...o, type: post.hf ? THREE.HalfFloatType : THREE.UnsignedByteType, depthBuffer: false };
		post.d.push(new THREE.WebGLRenderTarget(w, h, q));
		post.u.push(i < post.lv - 1 ? new THREE.WebGLRenderTarget(w, h, q) : null);
	}
}
function finish(R, t, sp) {
	const go = (m, a, b, to) => {
		post.m.material = m;
		m.uniforms.tA.value = a.texture;
		if (b) m.uniforms.tB.value = b.texture;
		m.uniforms.p.value.set((m === post.br ? 0.5 : 1) / a.width, (m === post.br ? 0.5 : 1) / a.height);
		R.setRenderTarget(to);
		R.render(post.sc, post.cam);
	};
	const aria = drawAir(R),
		fi = aria ? post.fa : post.fi,
		u = fi.uniforms;
	go(post.br, post.main, null, post.d[0]);
	for (let i = 1; i < post.lv; i++) go(post.dn, post.d[i - 1], null, post.d[i]);
	let s = post.d[post.lv - 1];
	for (let i = post.lv - 2; i >= 0; i--) {
		go(post.up, s, post.d[i], post.u[i]);
		s = post.u[i];
	}
	u.k.value = 0.55 + 0.75 * U.uNight.value;
	u.t.value = (t % 10) * 60;
	u.sp.value = sp;
	// dove sta il sole sullo schermo e quanto abbaglia
	u.uAsp.value = cam.aspect;
	_v.set(...clock.sunD)
		.multiplyScalar(1000)
		.add(cam.position)
		.project(cam);
	const S = clock.sunD,
		f = cam.matrixWorld.elements,
		front = -(S[0] * f[8] + S[1] * f[9] + S[2] * f[10]) > 0.2;
	u.uGk.value =
		front && clock.el > -2 && aria ? sst(-2, 3, clock.el) * (1 - sst(1, 1.35, Math.max(Math.abs(_v.x), Math.abs(_v.y)))) : 0;
	u.uGp.value.set(_v.x * 0.5 + 0.5, _v.y * 0.5 + 0.5);
	u.uGl.value.set(1, lerp(0.62, 0.9, sst(4, 34, clock.el)), lerp(0.3, 0.72, sst(4, 34, clock.el)));
	if (aria) {
		u.tC.value = air.rt[1].texture;
		u.tH.value = air.rt[2].texture;
		u.tD.value = post.main.depthTexture;
		u.uNF.value.set(cam.near, cam.far);
		u.uAR.value.set(air.rt[1].width, air.rt[1].height);
		// colore della luce nella polvere: la tinta del sole, senza la sua forza quando e basso
		const c = U.uSunC.value;
		u.uSC.value
			.copy(c)
			.multiplyScalar(Math.min(1.15, 0.72 / (Math.max(c.x, c.y, c.z) * 0.62 + 0.01)) * (U.uNight.value > 0 ? 0.7 : 1));
		u.uAK.value = air.f;
	}
	u.uGr.value = post.co ? 0 : 1;
	go(fi, post.main, s, post.co);
	drawLens(R);
	if (!post.co) return;
	post.su.uniforms.uM.value.set(post.co.width, post.co.height);
	post.su.uniforms.t.value = u.t.value;
	go(post.su, post.co, null, null);
}
// ---------------------------------------------------------------- le sei luci piu vicine e la torcia
const lampS = { k: 0, sun: 1, t: 0 },
	fillC = new THREE.Vector3();
function sunAt(p) {
	// il sole (o la luna) arriva a chi sta in p? dune, palazzi e rocce lungo la direzione della luce
	const a = [p.x, p.y + 1.1, p.z];
	for (let t = 2; t < 260; t *= 1.35) if (groundAt(a[0] + SUN[0] * t, a[2] + SUN[2] * t) > a[1] + SUN[1] * t) return 0;
	const e = mad(a, SUN, 150);
	return bldRay(a, e) < 1 || rockRay(a, e) < 1 ? 0 : 1;
}
function stepLights(dt, yaw) {
	const h = hero.pos,
		L = [];
	for (const l of world.lights) {
		const on = l.b ? Math.max(l.b.tw.pow, l.b.tw.mesh.material.uniforms.uCol.value) : l.on;
		if (on < 0.01) continue;
		const d = Math.hypot(l.p[0] - h.x, (l.p[1] - h.y) * 1.3, l.p[2] - h.z) - l.r;
		if (d > 90) continue;
		L.push([d, l, on * sst(90, 45, d)]);
	}
	L.sort((a, b) => a[0] - b[0]);
	const lim = L.length > 6 ? L[6][0] : 1e9; // chi sta per uscire dalle sei si spegne piano, non di colpo
	for (let i = 0; i < 6; i++) {
		const v = U.uLP.value[i],
			c = U.uLC.value[i];
		if (i < L.length) {
			const [d, l, on] = L[i],
				f = on * sst(0, 7, lim - d);
			v.set(l.p[0], l.p[1], l.p[2], l.r);
			c.set(l.c[0] * f, l.c[1] * f, l.c[2] * f);
		} else {
			v.set(0, -999, 0, 1);
			c.set(0, 0, 0);
		}
	}
	if ((lampS.t -= dt) <= 0) {
		lampS.t = 0.25;
		lampS.sun = U.uNight.value > 0 && !hero.indoor ? sunAt(h) : 0;
	}
	const g = GA[gaAt(h.x, h.z)] / 255,
		low = h.y - groundAt(h.x, h.z) < 9,
		want = hero.dead
			? 0
			: Math.max(
					Math.max(U.uNight.value * 0.36, clamp(-clock.el / 12, 0, 0.36)) * (1 - 0.7 * lampS.sun * U.uNight.value), // sotto la luna la torcia serve poco
					hero.indoor ? 0.62 : 0,
					low ? clamp(1.05 - g * 2.2, 0, 1) : 0
				);
	lampS.k = damp(lampS.k, want, 2.5, dt);
	// riempimento: poco sotto il sole, di piu in ombra, al chiuso e di notte
	const nk = U.uNight.value,
		f = lerp(0.42, 1.05, Math.max(air.dark, nk, sst(4, -6, clock.el)));
	fillC
		.set(
			lerp(lerp(0.8, 0.5, nk), 0.95, air.dark),
			lerp(lerp(0.82, 0.56, nk), 0.86, air.dark),
			lerp(lerp(0.95, 0.74, nk), 0.8, air.dark)
		)
		.multiplyScalar(f);
	U.uFill.value.lerp(fillC, 1 - Math.exp(-3 * dt));
	const fx = Math.sin(yaw),
		fz = Math.cos(yaw);
	U.uLamp.value.set(h.x + fx * 0.35, h.y + 1.5, h.z + fz * 0.35, lampS.k * 1.15);
	U.uLampD.value.set(fx * 0.97, -0.17, fz * 0.97).normalize();
}
