'use strict';
// L'aria: ombre di contatto, fasci di luce nella polvere, aloni delle luci vicine, pulviscolo.
// Un passaggio a risoluzione ridotta legge la profondita della scena, uno la ammorbidisce senza sbavare sui bordi,
// e il fotogramma finale (resa.js) li somma. Se il dispositivo non sa leggere la profondita, tutto questo resta spento.

const air = {
	ok: false, // la prova iniziale dice se si puo leggere la profondita
	f: 1, // quanto se ne vede: scende piano a zero quando il dispositivo non ce la fa
	dark: 0, // quanto e al chiuso il ragazzo
	dens: new THREE.Vector2(0.0034, 0.13), // polvere nell'aria: fuori e dentro
	rt: null
};

const AIR_LIB = `
uniform sampler2D tD;uniform vec4 uPr;uniform vec2 uNF,uE;uniform mat4 uCW;
vec2 sn(vec2 u){return (floor(u/uE)+.5)*uE;} // sempre al centro di un punto della profondita: altrimenti il terreno si riga
float Z(vec2 u){float d=textureLod(tD,u,0.).r;return uNF.x*uNF.y/(uNF.y-(uNF.y-uNF.x)*d);}
vec3 P(vec2 u,float z){return vec3((u*2.-1.+uPr.zw)*uPr.xy*z,-z);}
float bay(vec2 p){ivec2 i=ivec2(p)&3;int x=i.x^i.y;return (float((x&1)<<3|(i.y&1)<<2|(x>>1&1)<<1|(i.y>>1&1))+.5)/16.;}
`;
const airFS = (AO, NS) =>
	COMMON +
	AIR_LIB +
	`varying vec2 v;uniform vec2 uD;uniform float uVL;uniform sampler2D uGA;
bool in1(vec3 c){return all(greaterThan(c,vec3(.004)))&&all(lessThan(c,vec3(.996)));}
void main(){
 vec2 v0=sn(v);float z=Z(v0),j=bay(gl_FragCoord.xy);vec3 p=P(v0,z);
 // quanto cielo resta coperto attorno al punto
 float ao=1.;
 if(z<900.){
  vec2 ex=vec2(uE.x,0.),ey=vec2(0.,uE.y);float l=Z(v0-ex),r=Z(v0+ex),d=Z(v0-ey),t=Z(v0+ey);
  vec3 dx=abs(l-z)<abs(r-z)?p-P(v0-ex,l):P(v0+ex,r)-p,dy=abs(d-z)<abs(t-z)?p-P(v0-ey,d):P(v0+ey,t)-p,n=normalize(cross(dx,dy));
  float R=clamp(z*.055,.40,7.);vec2 ru=min(R/(z*uPr.xy)*.5,vec2(.11));float s=0.;
  for(int i=0;i<${AO};i++){float a=float(i)*2.39996+j*6.2831853,q=sqrt((float(i)+.35+j*.5)/${AO}.);vec2 u=sn(v0+vec2(cos(a),sin(a))*q*ru);vec3 e=P(u,Z(u))-p;float L=length(e)+1e-4;s+=max(dot(e,n)/L-.13-.0009*z,0.)*(1.-smoothstep(R*.6,R*1.5,L));}
  ao=clamp(1.-s*2.1/${AO}.,0.,1.);
 }
 // luce del sole (o della luna) nella polvere: si avanza lungo lo sguardo e si chiede alle carte delle ombre
 vec3 D=normalize(mat3(uCW)*p);float dist=length(p),L=min(dist,uVL),s=0.;
 vec3 a0=(uM0*vec4(uCam,1.)).xyz*.5+.5,d0=(uM0*vec4(D,0.)).xyz*.5,a1=(uM1b*vec4(uCam,1.)).xyz*.5+.5,d1=(uM1b*vec4(D,0.)).xyz*.5,a2=(uM2b*vec4(uCam,1.)).xyz*.5+.5,d2=(uM2b*vec4(D,0.)).xyz*.5;
 for(int i=0;i<${NS};i++){
  float f=(float(i)+j)/${NS}.,t=L*f*f,w=2.*f/${NS}.*L;vec3 c=a0+d0*t;float k;
  if(in1(c))k=step(c.z-.0003,textureLod(uS0,c.xy,0.).r);else{c=a1+d1*t;if(in1(c))k=step(c.z-.0006,textureLod(uS1b,c.xy,0.).r);else{c=a2+d2*t;k=in1(c)?step(c.z-.0015,textureLod(uS2b,c.xy,0.).r):1.;}}
  vec3 q=uCam+D*t;s+=k*w*exp(-t*.022)*(q.y<textureLod(uGA,(q.xz+${HALF.toFixed(1)})/${SIZE.toFixed(1)},0.).a*400.-50.?uD.y:uD.x); // la polvere e fitta solo sotto un tetto
 }
 float m=max(dot(D,uSun),0.),ph=.28+.34*m*m+1.1*pow(m,9.);
 s*=mix(1.,.30,smoothstep(1200.,4000.,z)); // il cielo ha gia la sua foschia dipinta
 gl_FragColor=vec4(ao,s*ph,z,1.);
}`;
// aloni attorno alle luci vicine e fascio della torcia: integrale esatto lungo lo sguardo, quindi senza grana
const HALO_FS =
	COMMON +
	AIR_LIB +
	`varying vec2 v;uniform float uH;
void main(){
 float z=Z(v);vec3 p=P(v,z),D=normalize(mat3(uCW)*p),s=vec3(0.);float T=min(length(p),160.);
 for(int i=0;i<6;i++){vec3 c=uLC[i];if(dot(c,c)<1e-5)continue;vec3 o=uCam-uLP[i].xyz;float b=dot(o,D),h=sqrt(max(dot(o,o)-b*b,.12));s+=c*(atan((T+b)/h)-atan(b/h))/h*smoothstep(uLP[i].w*1.2,0.,h);}
 if(uLamp.w>.001){vec3 o=uCam-uLamp.xyz;for(int i=0;i<6;i++){float t=min(T,26.)*(float(i)+bay(gl_FragCoord.xy))/6.;vec3 q=o+D*t;float l=length(q)+.05;s+=vec3(1.,.80,.55)*uLamp.w*smoothstep(.72,.99,dot(q/l,uLampD))/(1.+l*l*.05)*min(T,26.)/6.*.10;}}
 gl_FragColor=vec4(s*uH,1.);
}`;
const AIR_BLUR = `
void main(){vec4 c=texture2D(tA,v);vec3 s=vec3(0.);float w=0.;
 for(int y=-2;y<2;y++)for(int x=-2;x<2;x++){vec4 q=texture2D(tA,v+p*vec2(float(x),float(y)));float k=1./(.004+abs(q.b-c.b)/c.b);s+=vec3(q.rg,1.)*k;w+=k;}
 gl_FragColor=vec4(s.rg/w,c.b,1.);}`;

// Prova vera, non fidarsi della dichiarazione: si disegna a profondita meta in un bersaglio a piu campioni e la si rilegge.
function airTest(R) {
	let ok = false;
	const t = new THREE.WebGLMultisampleRenderTarget(8, 8, { stencilBuffer: true }),
		o = new THREE.WebGLRenderTarget(2, 2, { depthBuffer: false }),
		sc = new THREE.Scene(),
		m = new THREE.Mesh(world.tri),
		c = new THREE.Camera(),
		mk = (v, f, u = {}) =>
			new THREE.ShaderMaterial({ vertexShader: v, fragmentShader: 'precision highp float;' + f, uniforms: u });
	m.frustumCulled = false;
	sc.add(m);
	try {
		airDepth(t, 8, 8);
		m.material = mk('void main(){gl_Position=vec4(position.xy,-.25,1.);}', 'void main(){gl_FragColor=vec4(1.);}');
		R.setRenderTarget(t);
		R.clear();
		R.render(sc, c);
		const a = m.material;
		m.material = mk(
			'void main(){gl_Position=vec4(position.xy,0.,1.);}',
			'uniform sampler2D tD;void main(){gl_FragColor=vec4(texture2D(tD,vec2(.5)).r);}',
			{
				tD: { value: t.depthTexture }
			}
		);
		m.material.depthTest = false;
		R.setRenderTarget(o);
		R.render(sc, c);
		const b = new Uint8Array(4);
		R.readRenderTargetPixels(o, 0, 0, 1, 1, b);
		ok = Math.abs(b[0] - 96) < 5; // profondita scritta: (1 - .25) / 2 = .375
		a.dispose();
		m.material.dispose();
	} catch (e) {
		ok = false;
	}
	R.setRenderTarget(null);
	t.dispose();
	o.dispose();
	return ok;
}
function airDepth(t, w, h) {
	t.depthTexture = new THREE.DepthTexture(
		w,
		h,
		THREE.UnsignedInt248Type,
		undefined,
		undefined,
		undefined,
		THREE.NearestFilter,
		THREE.NearestFilter,
		undefined,
		THREE.DepthStencilFormat
	);
}
function buildAir(R) {
	air.ok = post.hf && post.ms !== false && airTest(R);
	air.u = {
		tD: { value: null },
		uPr: { value: new THREE.Vector4() },
		uNF: { value: new THREE.Vector2() },
		uCW: { value: new THREE.Matrix4() },
		uE: { value: new THREE.Vector2() },
		uD: { value: air.dens },
		uVL: { value: 90 },
		uH: { value: 0 }
	};
	const mk = f =>
		new THREE.ShaderMaterial({
			depthTest: false,
			depthWrite: false,
			uniforms: { ...U, ...air.u },
			vertexShader: post.V,
			fragmentShader: f
		});
	air.mat = { alta: mk(airFS(9, 14)), media: mk(airFS(6, 8)) };
	air.halo = mk(HALO_FS);
	air.blur = post.mk(AIR_BLUR);
	buildMotes();
}
function sizeAir(w, h) {
	for (const t of air.rt || []) t.dispose();
	air.rt = null;
	if (!air.ok) return;
	const k = gfx.alta ? 2 : 3,
		o = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, type: THREE.HalfFloatType, depthBuffer: false },
		a = Math.max(2, Math.ceil(w / k)),
		b = Math.max(2, Math.ceil(h / k));
	air.rt = [new THREE.WebGLRenderTarget(a, b, o), new THREE.WebGLRenderTarget(a, b, o)];
	air.rt.push(
		new THREE.WebGLRenderTarget(a >> 1, b >> 1, { ...o, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter })
	);
}
function stepAir(dt) {
	// dove il dispositivo non ce la fa, l'effetto svanisce piano
	const g = GA[gaAt(hero.pos.x, hero.pos.z)] / 255;
	air.dark = hero.indoor ? 1 : hero.pos.y - groundAt(hero.pos.x, hero.pos.z) < 9 ? clamp(1.25 - g * 2.2, 0, 1) : 0;
	air.f = damp(air.f, game.slow ? 0 : 1, 1.2, dt);
}
function drawAir(R) {
	// restituisce vero se le carte dell'aria sono pronte per il fotogramma finale
	if (!air.rt || air.f < 0.02) return false;
	const u = air.u,
		e = cam.projectionMatrix.elements,
		m = post.main,
		go = (mt, to) => {
			post.m.material = mt;
			R.setRenderTarget(to);
			R.render(post.sc, post.cam);
		};
	u.tD.value = m.depthTexture;
	u.uPr.value.set(1 / e[0], 1 / e[5], e[8], e[9]);
	u.uNF.value.set(cam.near, cam.far);
	u.uCW.value.copy(cam.matrixWorld);
	u.uE.value.set(1 / m.width, 1 / m.height);
	u.uVL.value = lerp(120, 70, air.dark);
	go(gfx.alta ? air.mat.alta : air.mat.media, air.rt[0]);
	air.blur.uniforms.tA.value = air.rt[0].texture;
	air.blur.uniforms.p.value.set(1 / air.rt[0].width, 1 / air.rt[0].height);
	go(air.blur, air.rt[1]);
	u.uH.value = lerp(0.045, 0.085, air.dark) * (0.45 + 0.55 * Math.max(U.uNight.value, air.dark));
	go(air.halo, air.rt[2]);
	return true;
}

// ---------------------------------------------------------------- pulviscolo: granelli sospesi, si vedono dove passa la luce
function buildMotes() {
	const n = 420,
		p = new Float32Array(n * 3),
		a = new Float32Array(n),
		r = rng(71);
	for (let i = 0; i < n; i++) {
		p.set([r() * 16, r() * 7, r() * 16], i * 3);
		a[i] = r();
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.BufferAttribute(p, 3));
	g.setAttribute('aS', new THREE.BufferAttribute(a, 1));
	const m = (air.motes = new THREE.Points(
		g,
		new THREE.ShaderMaterial({
			transparent: true,
			depthWrite: false,
			...ADDB,
			uniforms: { ...U, uA: { value: 0 } },
			vertexShader:
				COMMON +
				`attribute float aS;varying vec3 vC;uniform float uA;
void main(){vec3 B=vec3(16.,7.,16.),d=vec3(sin(uT*.21+aS*40.),.35*sin(uT*.33+aS*90.),cos(uT*.17+aS*70.))*.7+vec3(.05,.03,.12)*uT;
 vec3 q=mod(position+d-uCam+B*.5,B)-B*.5+uCam;float l=length(q-uCam);
 vec3 c=(uM0*vec4(q,1.)).xyz*.5+.5;float k=inw(c,.01,.05)>0.?step(c.z-.0004,textureLod(uS0,c.xy,0.).r):0.;
 vec3 s=uSunC*k*.55;for(int i=0;i<6;i++){vec3 e=uLP[i].xyz-q;float r=uLP[i].w,l2=dot(e,e);if(l2<r*r)s+=uLC[i]*.10/(1.+l2*.5);}
 if(uLamp.w>.001){vec3 e=q-uLamp.xyz;float o=length(e)+.01;s+=vec3(1.,.84,.62)*uLamp.w*smoothstep(.75,.97,dot(e/o,uLampD))*.35/(1.+o*o*.04);}
 vC=s*uA*smoothstep(.5,1.6,l)*(1.-smoothstep(5.,8.,l))*(.35+.65*aS);
 gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);gl_PointSize=clamp((.010+.016*aS)/(l*uPx),1.3,16.);}`,
			fragmentShader:
				'precision highp float;varying vec3 vC;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(sqrt(vC)*(1.-smoothstep(.25,1.,r)),0.);}'
		})
	));
	m.frustumCulled = false;
	m.renderOrder = 68;
	world.scene.add(m);
}
function stepMotes(dt) {
	const u = air.motes.material.uniforms.uA;
	u.value = damp(u.value, lerp(0.06, 1, air.dark), 1.5, dt);
	air.motes.visible = u.value > 0.02 && !arm.on;
}
