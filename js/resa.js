'use strict';
// Resa finale: scena in un buffer, alone dei neon e dell'inchiostro lunare, luci vicine, torcia del ragazzo.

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
const post = { lv: 5, on: true };
function buildPost(R) {
	const V = 'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',
		mk = (f, u) =>
			new THREE.ShaderMaterial({
				depthTest: false,
				depthWrite: false,
				vertexShader: V,
				fragmentShader: 'precision highp float;varying vec2 v;uniform sampler2D tA,tB;uniform vec2 p;' + f,
				uniforms: { tA: { value: null }, tB: { value: null }, p: { value: new THREE.Vector2() }, ...u }
			});
	post.br = mk(
		'void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec4 c=texture2D(tA,v+p*vec2(i<2?-1.:1.,mod(float(i),2.)<.5?-1.:1.));s+=c.rgb*c.rgb*c.a;}gl_FragColor=vec4(s*.25,1.);}'
	);
	post.dn = mk(
		'void main(){vec3 s=texture2D(tA,v).rgb*4.;for(int i=0;i<4;i++)s+=texture2D(tA,v+p*vec2(i<2?-1.:1.,mod(float(i),2.)<.5?-1.:1.)).rgb;gl_FragColor=vec4(s/8.,1.);}'
	);
	post.up = mk(
		'void main(){vec3 s=vec3(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)s+=texture2D(tA,v+p*vec2(float(x),float(y))).rgb*(x==0?2.:1.)*(y==0?2.:1.);gl_FragColor=vec4(s/16.*.92+texture2D(tB,v).rgb,1.);}'
	);
	post.fi = mk(
		'uniform float k,t,sp;void main(){vec2 q=v-.5;float r=dot(q,q);vec3 c;if(sp>.01){c=vec3(0.);for(int i=0;i<5;i++){float f=float(i)*.25;c+=texture2D(tA,v-q*r*sp*.15*f).rgb*vec3(1.3-.6*f,1.,.7+.6*f);}c*=.2;}else c=texture2D(tA,v).rgb;vec3 b=texture2D(tB,v).rgb*k;c=1.-(1.-c)*(1.-clamp(sqrt(b)*.62*clamp(length(b)*3.,0.,1.),0.,1.));c*=1.-smoothstep(.16,.62,r)*.34;c+=(fract(sin(dot(gl_FragCoord.xy+t,vec2(12.9898,78.233)))*43758.5453)-.5)*.012;gl_FragColor=vec4(c,1.);}',
		{ k: { value: 1 }, t: { value: 0 }, sp: { value: 0 } }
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
}
function sizePost(w, h) {
	if (post.main) {
		post.main.dispose();
		for (const r of [...post.d, ...post.u]) r && r.dispose();
	}
	const o = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat };
	const om = { ...o, stencilBuffer: true };
	post.main = post.ms === false ? new THREE.WebGLRenderTarget(w, h, om) : new THREE.WebGLMultisampleRenderTarget(w, h, om);
	if (post.main.samples) post.main.samples = 4;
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
	go(post.br, post.main, null, post.d[0]);
	for (let i = 1; i < post.lv; i++) go(post.dn, post.d[i - 1], null, post.d[i]);
	let s = post.d[post.lv - 1];
	for (let i = post.lv - 2; i >= 0; i--) {
		go(post.up, s, post.d[i], post.u[i]);
		s = post.u[i];
	}
	post.fi.uniforms.k.value = 0.55 + 0.75 * U.uNight.value;
	post.fi.uniforms.t.value = (t % 10) * 60;
	post.fi.uniforms.sp.value = sp;
	go(post.fi, post.main, s, null);
}
// ---------------------------------------------------------------- le sei luci piu vicine e la torcia
const lampS = { k: 0 };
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
	const g = GA[gaAt(h.x, h.z)] / 255,
		low = h.y - groundAt(h.x, h.z) < 9,
		want = hero.dead
			? 0
			: Math.max(
					U.uNight.value * 0.62,
					clamp(-clock.el / 12, 0, 0.6),
					hero.indoor ? 0.62 : 0,
					low ? clamp(1.05 - g * 2.2, 0, 1) : 0
				);
	lampS.k = damp(lampS.k, want, 2.5, dt);
	const fx = Math.sin(yaw),
		fz = Math.cos(yaw);
	U.uLamp.value.set(h.x + fx * 0.35, h.y + 1.5, h.z + fz * 0.35, lampS.k * 1.15);
	U.uLampD.value.set(fx * 0.97, -0.17, fz * 0.97).normalize();
}
