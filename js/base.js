'use strict';
// Fondamenta: matematica, rumore, dune, colori, shader condivisi, costruttori di forme.
// Regola visiva del gioco: la natura e realistica (Nat), la tecnologia e disegnata (Tech).

const TAU = Math.PI * 2;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const lerp = (a, b, t) => a + (b - a) * t;
const sst = (a, b, x) => {
	const t = clamp((x - a) / (b - a), 0, 1);
	return t * t * (3 - 2 * t);
};
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const angDiff = (a, b) => {
	let d = (b - a) % TAU;
	if (d > Math.PI) d -= TAU;
	if (d < -Math.PI) d += TAU;
	return d;
};
function rng(s) {
	return () => {
		s |= 0;
		s = (s + 0x6d2b79f5) | 0;
		let t = Math.imul(s ^ (s >>> 15), 1 | s);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

// vettori come array [x, y, z]
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const mad = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = a => Math.hypot(a[0], a[1], a[2]);
const nrm = a => {
	const l = len(a) || 1e-9;
	return [a[0] / l, a[1] / l, a[2] / l];
};
const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

// ---------------------------------------------------------------- rumore
const PERM = (() => {
	const r = rng(5),
		p = [...Array(256).keys()];
	for (let i = 255; i > 0; i--) {
		const j = (r() * (i + 1)) | 0;
		[p[i], p[j]] = [p[j], p[i]];
	}
	return new Uint8Array([...p, ...p]);
})();
const GX = new Float32Array(256),
	GY = new Float32Array(256);
for (let i = 0; i < 256; i++) {
	GX[i] = Math.cos(i * 2.399);
	GY[i] = Math.sin(i * 2.399);
}
function pn(x, y) {
	const fx = Math.floor(x),
		fy = Math.floor(y),
		xf = x - fx,
		yf = y - fy,
		xi = fx & 255,
		yi = fy & 255;
	const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10),
		v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
	const A = PERM[xi],
		B = PERM[(xi + 1) & 255],
		a = PERM[A + yi],
		b = PERM[B + yi],
		c = PERM[A + ((yi + 1) & 255)],
		d = PERM[B + ((yi + 1) & 255)];
	const n00 = GX[a] * xf + GY[a] * yf,
		n10 = GX[b] * (xf - 1) + GY[b] * yf,
		n01 = GX[c] * xf + GY[c] * (yf - 1),
		n11 = GX[d] * (xf - 1) + GY[d] * (yf - 1);
	return lerp(lerp(n00, n10, u), lerp(n01, n11, u), v) * 1.5;
}
function dune(u) {
	u -= Math.floor(u);
	const k = 0.7;
	if (u < k) {
		const a = u / k;
		return a * a * (1.6 - 0.6 * a);
	}
	return Math.pow((1 - u) / (1 - k), 1.12);
}

// ---------------------------------------------------------------- luogo
const SIZE = 1800,
	HN = 2048,
	CELL = SIZE / HN,
	HALF = SIZE / 2,
	EDGE = 800;
const SUN = nrm([0.2, 0.235, -1]); // direzione della luce attiva: sole di giorno, luna di notte
const START = [0, 600],
	GATE = [10, -480],
	GATE_R = 74;
// ogni palazzo ha una forma sua (vedi palazzi.js) e appartiene a un innesto: capirlo gli ridara colore
const BUILDS = [
	{ id: 'x1', f: 'capsule', x: 52, z: 508, yaw: 3.5, r: 13, h: 40 },
	{ id: 'morsa', f: 'gradoni', x: -104, z: 436, yaw: 0.35, r: 50, h: 36 },
	{ id: 'dardo', f: 'elica', x: 172, z: 372, yaw: 0.2, r: 21, h: 186, m: 6, R: 18, tw: 1.1, tilt: [0.012, -0.03] },
	{ id: 'onda', f: 'cupola', x: -62, z: 196, yaw: 0, r: 46, h: 42 },
	{ id: 'molla', f: 'caduto', x: 236, z: 132, yaw: -0.92, r: 84, h: 24, long: 1 },
	{ id: 'ali', f: 'lama', x: -186, z: -62, yaw: 0.55, r: 26, h: 162, tilt: [0.0, 0.025] },
	{ id: 'occhio', f: 'disco', x: 176, z: -156, yaw: 0.3, r: 14, h: 78 },
	{ id: 'x2', f: 'hangar', x: -336, z: -262, yaw: 0.75, r: 54, h: 27, long: 1 },
	{ id: 'x3', f: 'chiocciola', x: 404, z: -128, yaw: 0.4, r: 30, h: 46 },
	{
		id: 'porta',
		f: 'elica',
		x: -150,
		z: -566,
		yaw: 0.5,
		r: 21,
		h: 236,
		m: 4,
		R: 20,
		tw: 1.5,
		tilt: [0.015, 0.02],
		tap: 0.55,
		sd: 7
	},
	{ id: 'porta', f: 'elica', x: 172, z: -596, yaw: 0.1, r: 22, h: 270, m: 5, R: 21, tw: -1.2, tilt: [0, -0.02], tap: 0.6, sd: 12 }
];
// montagne scolpite: a = la gola con la sala scavata, b = l'arco; t = torri di roccia e massi
const ROCKS = [
	{ k: 'a', x: -486, z: 236, a: 0, s: 1, r: 205 },
	{ k: 'b', x: 528, z: 322, a: 0, s: 1, r: 128 },
	{ k: 't2', x: -286, z: 566, a: 0.4, s: 1.05, r: 34 },
	{ k: 't3', x: 332, z: 604, a: 1.2, s: 1.15, r: 28 },
	{ k: 't2', x: 306, z: -352, a: 2.2, s: 1.3, r: 42 },
	{ k: 't3', x: -250, z: -420, a: 0.2, s: 1.4, r: 34 },
	{ k: 't2', x: -620, z: -120, a: 4.1, s: 1.5, r: 48 },
	{ k: 't2', x: 604, z: -330, a: 5.2, s: 1.45, r: 47 },
	{ k: 't3', x: 636, z: 40, a: 3, s: 1.5, r: 36 },
	{ k: 't3', x: -590, z: -470, a: 5, s: 1.7, r: 40 },
	{ k: 't2', x: -560, z: 640, a: 1.7, s: 1.35, r: 44 },
	{ k: 't2', x: 620, z: 640, a: 3.6, s: 1.2, r: 40 },
	{ k: 't4', x: 16, z: 412, a: 0.8, s: 1, r: 9 },
	{ k: 't4', x: -232, z: 372, a: 2.4, s: 1.25, r: 11 },
	{ k: 't4', x: 84, z: 24, a: 4, s: 1.5, r: 13 },
	{ k: 't4', x: -30, z: -250, a: 5.5, s: 1.3, r: 12 },
	{ k: 't4', x: 392, z: 210, a: 1, s: 1.2, r: 11 }
];
{
	const r = rng(4242),
		T = [
			[-486, 236, 178, 26],
			[528, 322, 112, 20],
			[-286, 566, 34, 5],
			[332, 604, 28, 4],
			[306, -352, 40, 6],
			[-250, -420, 32, 5],
			[16, 412, 11, 3],
			[-232, 372, 14, 3],
			[84, 24, 15, 4],
			[604, -330, 46, 5],
			[-620, -120, 48, 6]
		];
	for (const [x, z, R, n] of T)
		for (let i = 0; i < n; i++) {
			const a = r() * TAU,
				d = R * (0.96 + 0.42 * r()),
				s = 0.35 + 1.5 * Math.pow(r(), 2.4);
			ROCKS.push({ k: 't5', x: x + Math.cos(a) * d, z: z + Math.sin(a) * d, a: r() * TAU, s, r: 3.2 * s });
		}
}
// tane degli animali: un poco discoste dal loro palazzo
const DENS = [
	{ k: 'scorpione', imp: 'morsa', x: -40, z: 452, s: 1.0, hp: 165 },
	{ k: 'scorpione', imp: 'dardo', x: 118, z: 330, s: 1.15, hp: 205 },
	{ k: 'serpente', imp: 'onda', x: 16, z: 170, s: 1.0, hp: 180 },
	{ k: 'serpente', imp: 'molla', x: 150, z: 112, s: 1.1, hp: 205 },
	{ k: 'aquila', imp: 'ali', x: -128, z: -36, s: 1.0, hp: 150 },
	{ k: 'aquila', imp: 'occhio', x: 122, z: -118, s: 1.1, hp: 175 },
	{ k: 'scorpione', imp: 'x1', x: 92, z: 474, s: 0.82, hp: 140 },
	{ k: 'serpente', imp: 'x2', x: -256, z: -232, s: 1.25, hp: 250 },
	{ k: 'scorpione', imp: 'x3', x: 344, z: -92, s: 1.45, hp: 360 }
];
const POOL = [ROCKS[0].x - 66, ROCKS[0].z + 96, 13]; // lo specchio d'acqua nella grotta grande
const FLAT = [
	...DENS.map(d => ({ x: d.x, z: d.z, r: 25, k: 0.82, i: 0.35 })),
	{ x: GATE[0], z: GATE[1], r: 80, k: 0.8, i: 0.35 },
	{ x: START[0], z: START[1], r: 15, k: 0.8, i: 0.35 },
	...BUILDS.map(b => ({ x: b.x, z: b.z, r: b.r * (b.long ? 1.25 : 1.75), k: 0.94, i: b.long ? 0.72 : 0.62 })),
	...ROCKS.slice(0, 2).map(r => ({ x: r.x, z: r.z, r: r.r * 1.5, k: 0.95, i: 0.62 })),
	...ROCKS.slice(2, 12).map(r => ({ x: r.x, z: r.z, r: r.r * 1.7, k: 0.7, i: 0.4 }))
];
function terrRaw(x, z) {
	const w = pn(x / 170 + 3, z / 170) * 1.1 + pn(x / 60, z / 60 + 9) * 0.26;
	let h = dune((x * 0.3 + z * 0.95) / 112 + w) * clamp(9 + 8 * pn(x / 240 + 7, z / 240 + 2), 4, 16);
	h += dune((x * -0.45 + z * 0.9) / 38 + pn(x / 50 + 30, z / 50) * 0.8) * 1.6 * clamp(0.6 + pn(x / 90, z / 90 + 40), 0, 1.4);
	h += pn(x / 400, z / 400 + 77) * 12 + 0.22 * pn(x / 8, z / 8 + 3);
	const d2 = ((x - START[0]) ** 2 + (z - START[1]) ** 2) / 2600;
	return h + 8.5 * Math.exp(-d2);
}
function mountain(x, z) {
	// catena rocciosa ai margini del deserto: [altezza, quanto e roccia]
	const ex = Math.max(Math.abs(x), Math.abs(z)) + 34 * pn(x / 150 + 5, z / 150);
	if (ex < EDGE - 24) return 0;
	let s = 0,
		a = 1,
		f = 1 / 190,
		w = 1;
	for (let i = 0; i < 6; i++) {
		let n = 1 - Math.abs(pn(x * f + i * 13.7, z * f + i * 7.1));
		n = n * n * w;
		s += n * a;
		w = clamp(n * 1.7, 0, 1);
		a *= 0.5;
		f *= 2.07;
	}
	const q = sst(EDGE - 24, EDGE + 86, ex) * (0.22 + 0.78 * sst(-0.35, 0.25, pn(x / 300 + 60, z / 300 + 50))),
		t = s * 74 * q;
	return t + 1.6 * Math.sin(t * 0.42 + pn(x / 40, z / 40) * 4) * sst(6, 20, t);
}
const sq = v => v * v;
for (const f of FLAT)
	f.h =
		(terrRaw(f.x, f.z) * 2 + terrRaw(f.x + 9, f.z) + terrRaw(f.x - 9, f.z) + terrRaw(f.x, f.z + 9) + terrRaw(f.x, f.z - 9)) / 6;
const HM = new Float32Array(HN * HN);
function groundAt(x, z) {
	let u = (x + HALF) / CELL,
		v = (z + HALF) / CELL;
	u = clamp(u, 0, HN - 1.001);
	v = clamp(v, 0, HN - 1.001);
	const i = u | 0,
		j = v | 0,
		f = u - i,
		g = v - j,
		k = j * HN + i;
	return lerp(lerp(HM[k], HM[k + 1], f), lerp(HM[k + HN], HM[k + HN + 1], f), g);
}
function groundN(x, z, e = 0.9) {
	return nrm([groundAt(x - e, z) - groundAt(x + e, z), 2 * e, groundAt(x, z - e) - groundAt(x, z + e)]);
}

// ---------------------------------------------------------------- tavolozza della tecnologia
const YEL = [0.93, 0.74, 0.04],
	PET = [0.05, 0.13, 0.17],
	INK = [0.03, 0.035, 0.05],
	WHI = [0.8, 0.78, 0.7],
	RED = [0.8, 0.09, 0.14],
	CONC = [0.3, 0.36, 0.42],
	MET = [0.1, 0.11, 0.17];
const PAN = [
	[0.1, 0.33, 0.36],
	[0.62, 0.6, 0.54],
	[0.62, 0.16, 0.16],
	[0.09, 0.13, 0.22],
	[0.8, 0.58, 0.06]
];
const CYA = [0.02, 0.75, 1],
	MAG = [1, 0.03, 0.42],
	GIA = [0.95, 0.85, 0.05],
	VIO = [0.38, 0.06, 1],
	ARA = [1, 0.28, 0.03];
const NEON = [CYA, MAG, GIA, VIO, CYA, MAG];
const em = (c, k) => [c[0], c[1], c[2], k];
const NOEM = [0, 0, 0, 0];

// ---------------------------------------------------------------- uniformi condivise
const V3 = (x = 0, y = 0, z = 0) => ({ value: new THREE.Vector3(x, y, z) });
const U = {
	uSun: { value: new THREE.Vector3(...SUN) },
	uCam: V3(),
	uT: { value: 0 },
	uFog: { value: 0.00085 },
	uP: V3(),
	uPx: { value: 1 / 900 },
	uSat: { value: 1 },
	uHM: { value: null },
	uNM: { value: null },
	uHZ: { value: null },
	uGA: { value: null },
	uNoise: { value: null },
	uTrail: { value: null },
	uRA: { value: null },
	uRN: { value: null },
	uDT: { value: null },
	uS0: { value: null },
	uS1: { value: null },
	uS2: { value: null },
	uS1b: { value: null },
	uS2b: { value: null },
	uM0: { value: new THREE.Matrix4() },
	uM1: { value: new THREE.Matrix4() },
	uM2: { value: new THREE.Matrix4() },
	uM1b: { value: new THREE.Matrix4() },
	uM2b: { value: new THREE.Matrix4() },
	uSF: { value: new THREE.Vector2(1, 1) },
	uScr: { value: 900 },
	uHA: { value: new THREE.Vector4(1, 0, 0, 0) },
	uHB: { value: 0 },
	uEl: { value: 0.23 },
	uNight: { value: 0 },
	uSunC: V3(2.15, 1.17, 0.62),
	uAmbA: V3(0.33, 0.37, 0.6),
	uAmbT: V3(1.05, 0.52, 0.32),
	uAmbS: V3(0.7, 0.72, 0.95),
	uFogA: V3(0.335, 0.175, 0.2),
	uFogT: V3(1.02, 0.345, 0.115),
	uLP: { value: [...Array(6)].map(() => new THREE.Vector4(0, -999, 0, 1)) },
	uLC: { value: [...Array(6)].map(() => new THREE.Vector3()) },
	uLamp: { value: new THREE.Vector4() },
	uLampD: V3(0, 0, 1)
};
const COMMON = `
precision highp float; precision highp sampler2D;
uniform vec3 uSun,uCam,uP,uSunC,uAmbA,uAmbT,uAmbS,uFogA,uFogT; uniform float uT,uFog,uPx,uSat,uNight,uEl,uHB; uniform vec4 uHA;
uniform sampler2D uNM,uHZ,uNoise,uS0,uS1,uS2,uS1b,uS2b; uniform mat4 uM0,uM1,uM2,uM1b,uM2b; uniform vec2 uSF; uniform float uScr;
uniform vec4 uLP[6]; uniform vec3 uLC[6]; uniform vec4 uLamp; uniform vec3 uLampD;
vec3 fogc(vec3 d){float a=acos(clamp(dot(d,uSun),-1.,1.));return mix(uFogA,uFogT,exp(-a*a/.42));}
float fogT(vec3 p){vec3 d=p-uCam;float L=length(d),hf=95.,dy=d.y;float k=exp(-max(uCam.y-10.,0.)/hf);float q=abs(dy)>.05?(1.-exp(-clamp(dy/hf,-30.,30.)))/(dy/hf):1.;return exp(-uFog*L*clamp(k*q,0.,6.));}
vec3 aces(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 grade(vec3 c){float l=dot(c,vec3(.333));c=clamp(c+(c-l)*.04,0.,1.);c=clamp(c-.055*sin(c*6.28318),0.,1.);l=dot(c,vec3(.333));return mix(vec3(l)*vec3(1.,.95,.92),c,uSat);}
vec3 outc(vec3 c){return grade(pow(aces(c*1.06),vec3(.4545)));}
vec2 wuv(vec3 p){return (p.xz+${HALF.toFixed(1)})/${SIZE.toFixed(1)}+${(0.5 / HN).toFixed(7)};}
float terrVis(vec3 p){vec2 u=wuv(p);float h=dot(texture2D(uHZ,u),uHA)+texture2D(uNM,u).a*uHB;return smoothstep(-.028,.034,uEl-h*1.0472);}
float pcf(sampler2D s,vec3 c,float b){c.z-=b;vec2 t=c.xy*2048.-.5,i=floor(t),f=t-i;vec3 wx=vec3(1.-f.x,1.,f.x),wy=vec3(1.-f.y,1.,f.y);float o=0.;
 for(int y=0;y<3;y++)for(int x=0;x<3;x++)o+=wx[x]*wy[y]*step(c.z,texture2D(s,(i+vec2(float(x)-.5,float(y)-.5)+.5)/2048.).x);return smoothstep(0.,1.,o*.25);}
// Ombre: le due carte lontane esistono sempre in doppio (vecchia e nuova) e sfumano l'una nell'altra,
// cosi quando il sole si sposta i colori dei palazzi non scattano piu.
float inw(vec3 c,float a,float b){vec2 e=min(c.xy,1.-c.xy);return c.z<1.&&c.z>0.?smoothstep(a,b,min(e.x,e.y)):0.;}
float shF(vec3 p){vec3 c=(uM2*vec4(p,1.)).xyz*.5+.5,d=(uM2b*vec4(p,1.)).xyz*.5+.5;float a=uSF.y<1.&&inw(c,.0,.002)>0.?pcf(uS2,c,.0012):1.,b=inw(d,.0,.002)>0.?pcf(uS2b,d,.0012):1.;return mix(a,b,uSF.y);}
float shM(vec3 p,vec3 n){vec3 q=p+n*.14,c=(uM1*vec4(q,1.)).xyz*.5+.5,d=(uM1b*vec4(q,1.)).xyz*.5+.5;float x=inw(c,.01,.06),y=inw(d,.01,.06),f=uSF.x<1.?min(x,y)<1.?1.:0.:y<1.?1.:0.,F=f>0.?shF(p+n*.8):1.;
 float a=uSF.x<1.&&x>0.?pcf(uS1,c,.0003):1.,b=y>0.?pcf(uS1b,d,.0003):1.;return mix(mix(F,a,x),mix(F,b,y),uSF.x);}
float shad(vec3 p,vec3 n){vec3 c=(uM0*vec4(p+n*.025,1.)).xyz*.5+.5;float w=inw(c,.01,.07);if(w>=1.)return pcf(uS0,c,.00006);float m=shM(p,n);return w>0.?mix(m,pcf(uS0,c,.00006),w):m;}
vec3 ambient(vec3 n){float w=dot(n,normalize(vec3(uSun.x,.15,uSun.z)))*.5+.5;w=w*w;return mix(uAmbA,uAmbT,w)*.62*(.70+.30*n.y)+uAmbS*.17*max(dot(n,normalize(vec3(-.3,.62,.72))),0.);}
vec3 lights(vec3 p,vec3 n){vec3 s=vec3(0.);for(int i=0;i<6;i++){vec3 d=uLP[i].xyz-p;float r=uLP[i].w,l2=dot(d,d);if(l2<r*r){float l=sqrt(l2)+.001,a=1.-l2/(r*r);s+=uLC[i]*a*a/(1.+l2*28./(r*r))*max(dot(n,d/l)*.75+.25,0.);}}
 if(uLamp.w>.001){vec3 d=uLamp.xyz-p;float l=length(d)+.001;d/=l;float k=smoothstep(.70,.97,dot(-d,uLampD))+.10;s+=vec3(1.,.84,.62)*uLamp.w*k*max(dot(n,d)*.8+.2,0.)/(1.+l*l*.012)*smoothstep(46.,20.,l);}return s;}
float n2(vec2 p){return texture2D(uNoise,p/256.).r;}
vec3 nal(vec3 a){return mix(a,dot(a,vec3(.25,.55,.20))*vec3(.60,.93,1.42),uNight*.62);}
`;
// roccia: arenaria stratificata. Fotografia vera per la grana, banchi di colore calcolati, polvere in piano
const ROCK_GL = `
uniform sampler2D uRA,uRN;
vec3 rockAlb(vec3 p,inout vec3 n,float dist,float dust){
 vec3 w=pow(abs(n),vec3(4.));w/=w.x+w.y+w.z;vec3 sg=sign(n+1e-5);float s1=1./8.5,s2=1./41.;
 vec2 ux=p.zy,uy=p.xz,uz=p.xy;ux.y+=.05*p.x;uz.y+=.05*p.x;
 vec3 t=texture2D(uRA,ux*s1).rgb*w.x+texture2D(uRA,uy*s1).rgb*w.y+texture2D(uRA,uz*s1).rgb*w.z;
 vec3 T=texture2D(uRA,ux*s2+.37).rgb*w.x+texture2D(uRA,uy*s2+.37).rgb*w.y+texture2D(uRA,uz*s2+.37).rgb*w.z;
 vec3 nx=texture2D(uRN,ux*s1).rgb,ny=texture2D(uRN,uy*s1).rgb,nz=texture2D(uRN,uz*s1).rgb;vec3 Nx=texture2D(uRN,ux*s2+.37).rgb,Nz=texture2D(uRN,uz*s2+.37).rgb;
 float nf=1.-smoothstep(60.,260.,dist);vec2 a=(nx.rg*2.-1.)*nf+(Nx.rg*2.-1.)*1.0,b=(ny.rg*2.-1.)*nf,c=(nz.rg*2.-1.)*nf+(Nz.rg*2.-1.)*1.0;
 float ht=nx.b*w.x+ny.b*w.y+nz.b*w.z;
 n=normalize(n+vec3(0.,a.y,a.x)*w.x*.85+vec3(b.x,0.,b.y)*w.y*.6+vec3(c.x,c.y,0.)*w.z*.85);
 float q=p.y+p.x*.05+p.z*.025+4.*n2(p.xz*.035);float b1=texture2D(uNoise,vec2(q*.62,3.5)/256.).r,b2=texture2D(uNoise,vec2(q*2.3,9.5)/256.).r,b3=texture2D(uNoise,vec2(q*.16,21.5)/256.).r;
 vec3 k=mix(vec3(.43,.165,.075),vec3(.70,.385,.205),b1);k=mix(k,vec3(.80,.60,.42),smoothstep(.62,.95,b3)*.75);k=mix(k,vec3(.31,.115,.07),smoothstep(.70,.95,b2)*.55);
 float st=smoothstep(.50,.82,n2(vec2(p.x*.9+p.z*.7,p.y*.035))*.65+n2(vec2(p.x*3.1-p.z*2.7,p.y*.06))*.35)*(1.-smoothstep(.2,.6,n.y));k*=1.-.46*st;
 float l=dot(t,vec3(.333))*1.85,L=dot(T,vec3(.333))*1.85;k*=mix(1.,l,.35+.65*nf)*mix(1.,L*L,.55);k*=.55+.75*smoothstep(.12,.55,ht);
 float du=smoothstep(.58,.86,n.y+.18*(ht-.5))*dust;return mix(k,vec3(.60,.345,.17)*(.85+.3*n2(p.xz*1.7)),du*.85);}
vec3 rockLit(vec3 p,vec3 alb,vec3 n,vec3 V,float ao,float vis){
 float nl=max(dot(n,uSun),0.);vec3 c=nal(alb)*(uSunC*1.15*nl*vis+ambient(n)*1.15*ao);
 float cv=ao*(1.-ao)*4.;c+=alb*vec3(1.,.50,.24)*dot(uSunC,vec3(.333))*.30*cv*(1.-uNight*.75)*(1.-vis*nl*.6);
 c+=alb*lights(p,n);float fr=pow(1.-max(dot(n,V),0.),4.);c+=(uSunC*.10*vis+uAmbS*.05*ao)*fr;return c;}
`;

// ---------------------------------------------------------------- forme disegnate (spigoli a inchiostro)
class Tech {
	constructor() {
		this.p = [];
		this.n = [];
		this.c = [];
		this.e = [];
		this.q = [];
		this.i = [];
	}
	quad(a, b, c, d, col, e, ctr) {
		let n = nrm(crs(sub(b, a), sub(d, a)));
		if (ctr) {
			const m = [(a[0] + c[0]) / 2 - ctr[0], (a[1] + c[1]) / 2 - ctr[1], (a[2] + c[2]) / 2 - ctr[2]];
			if (dot(n, m) < 0) {
				[b, d] = [d, b];
				n = mul(n, -1);
			}
		}
		const u = len(sub(b, a)),
			v = len(sub(d, a)),
			o = this.p.length / 3;
		this.p.push(...a, ...b, ...c, ...d);
		this.q.push(0, 0, u, v, u, 0, u, v, u, v, u, v, 0, v, u, v);
		for (let k = 0; k < 4; k++) {
			this.n.push(...n);
			this.c.push(...col);
			this.e.push(...(e || NOEM));
		}
		this.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
	}
	fan(P, col, e, ctr) {
		// faccia poligonale: inchiostro solo sul bordo esterno
		const k = P.length,
			m = mul(P.reduce(add, [0, 0, 0]), 1 / k);
		let n = nrm(crs(sub(P[1], P[0]), sub(P[2], P[0])));
		const fl = ctr && dot(n, sub(m, ctr)) < 0;
		if (fl) n = mul(n, -1);
		for (let j = 0; j < k; j++) {
			const a = P[j],
				b = P[(j + 1) % k],
				ab = nrm(sub(b, a)),
				h = len(sub(sub(m, a), mul(ab, dot(sub(m, a), ab)))),
				o = this.p.length / 3;
			this.p.push(...a, ...b, ...m);
			this.q.push(1e3, 0, 2e3, 1e3, 1e3, 0, 2e3, 1e3, 1e3, h, 2e3, 1e3);
			for (let t = 0; t < 3; t++) {
				this.n.push(...n);
				this.c.push(...col);
				this.e.push(...(e || NOEM));
			}
			fl ? this.i.push(o + 1, o, o + 2) : this.i.push(o, o + 1, o + 2);
		}
	}
	beam(a, b, w, h, col, e, caps = false) {
		h = h || w;
		const d = nrm(sub(b, a)),
			up = Math.abs(d[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0],
			s = mul(nrm(crs(d, up)), w / 2),
			t = mul(nrm(crs(s, d)), h / 2),
			c = mix3(a, b, 0.5);
		const R = q => [sub(sub(q, s), t), sub(add(q, s), t), add(add(q, s), t), add(sub(q, s), t)],
			A = R(a),
			B = R(b);
		for (let k = 0; k < 4; k++) this.quad(A[k], A[(k + 1) % 4], B[(k + 1) % 4], B[k], col, e, c);
		if (caps) {
			this.quad(A[0], A[1], A[2], A[3], col, e, c);
			this.quad(B[0], B[1], B[2], B[3], col, e, c);
		}
	}
	tube(a, b, r0, r1, m, col, e, rot = 0) {
		const d = nrm(sub(b, a)),
			up = Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0],
			S = nrm(crs(d, up)),
			T = crs(S, d),
			A = [],
			B = [],
			c = mix3(a, b, 0.5);
		for (let j = 0; j < m; j++) {
			const g = (j / m) * TAU + rot,
				o = add(mul(S, Math.cos(g)), mul(T, Math.sin(g)));
			A.push(mad(a, o, r0));
			B.push(mad(b, o, r1));
		}
		for (let j = 0; j < m; j++) {
			const k = (j + 1) % m;
			this.quad(A[j], A[k], B[k], B[j], col, e, c);
		}
		if (r0 > 0.002) this.fan(A, col, e, c);
		if (r1 > 0.002) this.fan(B, col, e, c);
	}
	slab(poly, o, ex, ey, ez, th, col, e, bev = 0) {
		const n = poly.length,
			cx = poly.reduce((s, p) => s + p[0], 0) / n,
			cy = poly.reduce((s, p) => s + p[1], 0) / n;
		const P = (z, k) => poly.map(p => add(mad(mad(o, ex, cx + (p[0] - cx) * k), ey, cy + (p[1] - cy) * k), mul(ez, z)));
		const L = bev
				? [P(-th / 2, 1 - bev), P(-th / 2 + bev * 0.5 * th, 1), P(th / 2 - bev * 0.5 * th, 1), P(th / 2, 1 - bev)]
				: [P(-th / 2, 1), P(th / 2, 1)],
			c = mad(mad(o, ex, cx), ey, cy);
		for (let i = 0; i < L.length - 1; i++)
			for (let j = 0; j < n; j++) {
				const k = (j + 1) % n;
				this.quad(L[i][j], L[i][k], L[i + 1][k], L[i + 1][j], col, e, c);
			}
		this.fan(L[0], col, e, c);
		this.fan(L[L.length - 1], col, e, c);
	}
	cable(P, r, col, n = 16, m = 5) {
		const Q = catmull(P, n);
		for (let i = 0; i < n - 1; i++) {
			const d = nrm(sub(Q[i + 1], Q[i]));
			this.tubeOpen(Q[i], mad(Q[i + 1], d, r * 0.4), r, m, col);
		}
	}
	tubeOpen(a, b, r, m, col) {
		const d = nrm(sub(b, a)),
			up = Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0],
			S = nrm(crs(d, up)),
			T = crs(S, d),
			c = mix3(a, b, 0.5);
		for (let j = 0; j < m; j++) {
			const g = (j / m) * TAU,
				h = ((j + 1) / m) * TAU,
				o = add(mul(S, Math.cos(g)), mul(T, Math.sin(g))),
				q = add(mul(S, Math.cos(h)), mul(T, Math.sin(h)));
			this.quad(mad(a, o, r), mad(a, q, r), mad(b, q, r), mad(b, o, r), col, NOEM, c);
		}
	}
	geometry() {
		const g = new THREE.BufferGeometry(),
			n = this.p.length / 3,
			E = new Uint8Array(n * 4),
			C = new Uint8Array(n * 4),
			N = new Int8Array(n * 4);
		for (let i = 0; i < n; i++)
			for (let k = 0; k < 3; k++) {
				C[i * 4 + k] = clamp(Math.sqrt(this.c[i * 3 + k]) * 255, 0, 255);
				N[i * 4 + k] = clamp(this.n[i * 3 + k] * 127, -127, 127);
				E[i * 4 + k] = clamp(this.e[i * 4 + k] * 255, 0, 255);
			}
		for (let i = 0; i < n; i++) E[i * 4 + 3] = clamp(this.e[i * 4 + 3] * 16, 0, 255);
		g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.p), 3));
		g.setAttribute('normal', new THREE.BufferAttribute(N, 4, true));
		g.setAttribute('aC', new THREE.BufferAttribute(C, 4, true));
		g.setAttribute('aE', new THREE.BufferAttribute(E, 4, true));
		g.setAttribute('aQ', new THREE.BufferAttribute(new Float32Array(this.q), 4));
		g.setIndex(
			n > 65535 ? new THREE.BufferAttribute(new Uint32Array(this.i), 1) : new THREE.BufferAttribute(new Uint16Array(this.i), 1)
		);
		return g;
	}
}
const rect = (x0, y0, x1, y1) => [
	[x0, y0],
	[x1, y0],
	[x1, y1],
	[x0, y1]
];

function catmull(P, n) {
	const k = P.length,
		out = [],
		q = [sub(mul(P[0], 2), P[1]), ...P, sub(mul(P[k - 1], 2), P[k - 2])];
	for (let i = 0; i < n; i++) {
		const t = (i / (n - 1)) * (k - 1),
			j = Math.min(t | 0, k - 2),
			f = t - j,
			a = q[j],
			b = q[j + 1],
			c = q[j + 2],
			d = q[j + 3],
			v = [0, 0, 0];
		for (let s = 0; s < 3; s++)
			v[s] =
				0.5 *
				(2 * b[s] +
					(c[s] - a[s]) * f +
					(2 * a[s] - 5 * b[s] + 4 * c[s] - d[s]) * f * f +
					(3 * b[s] - a[s] - 3 * c[s] + d[s]) * f * f * f);
		out.push(v);
	}
	return out;
}
const interp = (A, u) => {
	if (typeof A === 'number') return A;
	const t = u * (A.length - 1),
		i = Math.min(t | 0, A.length - 2);
	return lerp(A[i], A[i + 1], t - i);
};

// ---------------------------------------------------------------- forme naturali (superfici morbide)
class Nat {
	constructor() {
		this.p = [];
		this.c = [];
		this.u = [];
		this.i = [];
		this.sI = [];
		this.sW = [];
		this.nc = [];
	}
	// P: percorso, rx/ry raggi lungo il percorso, o: { up, n, m, shape(u,a), col, gl (lucido), w(u) => [osso, peso, osso, peso], cap }
	loft(P, rx, ry, o = {}) {
		const n = o.n || P.length,
			m = o.m || 14,
			Q = o.n ? catmull(P, n) : P,
			base = this.p.length / 3,
			up0 = o.up || [0, 1, 0],
			ctr = [];
		let S = null;
		for (let i = 0; i < n; i++) {
			const T = nrm(sub(Q[Math.min(i + 1, n - 1)], Q[Math.max(i - 1, 0)]));
			let s = crs(T, up0);
			if (len(s) < 0.08) s = S || crs(T, [1, 0, 0]);
			s = nrm(s);
			if (S && dot(s, S) < 0) s = mul(s, -1);
			S = s;
			const t = crs(s, T),
				u = i / (n - 1),
				a = interp(rx, u),
				b = interp(ry === undefined ? rx : ry, u);
			ctr.push(Q[i]);
			for (let j = 0; j < m; j++) {
				const g = (j / m) * TAU,
					r = o.shape ? o.shape(u, g) : 1,
					x = Math.cos(g) * a * r,
					y = Math.sin(g) * b * r;
				this.p.push(Q[i][0] + s[0] * x + t[0] * y, Q[i][1] + s[1] * x + t[1] * y, Q[i][2] + s[2] * x + t[2] * y);
				this.att(o, u, g);
			}
		}
		const f0 = this.i.length;
		for (let i = 0; i < n - 1; i++)
			for (let j = 0; j < m; j++) {
				const a = base + i * m + j,
					b = base + i * m + ((j + 1) % m),
					c = b + m,
					d = a + m;
				this.i.push(a, b, c, a, c, d);
			}
		if (o.cap !== false)
			for (const e of [0, n - 1]) {
				const o0 = this.p.length / 3;
				this.p.push(...Q[e]);
				this.att(o, e ? 1 : 0, 0);
				for (let j = 0; j < m; j++) {
					const a = base + e * m + j,
						b = base + e * m + ((j + 1) % m);
					e ? this.i.push(o0, a, b) : this.i.push(o0, b, a);
				}
			}
		this.fix(f0, base, m, ctr[n >> 1], n >> 1);
	}
	fix(f0, base, m, c, ring) {
		// orienta le facce verso l'esterno
		const a = base + ring * m,
			g = k => [this.p[k * 3], this.p[k * 3 + 1], this.p[k * 3 + 2]],
			q = Math.min(ring, 1) ? a - m : a,
			A = g(q),
			B = g(q + 1),
			D = g(q + m),
			n = crs(sub(B, A), sub(D, A));
		if (dot(n, sub(A, c)) < 0)
			for (let k = f0; k < this.i.length; k += 3) [this.i[k + 1], this.i[k + 2]] = [this.i[k + 2], this.i[k + 1]];
	}
	att(o, u, g) {
		const c = typeof o.col === 'function' ? o.col(u, g) : o.col || [0.5, 0.5, 0.5];
		this.nc.push(o.nc || null);
		this.c.push(c[0], c[1], c[2], o.gl || 0);
		this.u.push(o.sm ? 1 + o.sm : u, g / TAU);
		const w = o.w ? o.w(u) : [0, 1, 0, 0];
		this.sI.push(w[0], w[2], 0, 0);
		this.sW.push(w[1], w[3], 0, 0);
	}
	ball(c, r, o = {}) {
		if (typeof r === 'number') r = [r, r, r];
		const m = o.m || 12,
			n = (m >> 1) + 1,
			base = this.p.length / 3,
			f0 = this.i.length,
			R = o.R || (v => v);
		for (let i = 0; i < n; i++)
			for (let j = 0; j < m; j++) {
				const t = (i / (n - 1)) * Math.PI,
					g = (j / m) * TAU,
					v = R([Math.sin(t) * Math.cos(g) * r[0], Math.cos(t) * r[1], Math.sin(t) * Math.sin(g) * r[2]]);
				this.p.push(c[0] + v[0], c[1] + v[1], c[2] + v[2]);
				this.att(o, i / (n - 1), g);
			}
		for (let i = 0; i < n - 1; i++)
			for (let j = 0; j < m; j++) {
				const a = base + i * m + j,
					b = base + i * m + ((j + 1) % m);
				this.i.push(a, b, b + m, a, b + m, a + m);
			}
		this.fix(f0, base, m, c, n >> 1);
	}
	feather(P, w, o = {}) {
		// penna: striscia con rachide rialzata, due facce
		const n = P.length,
			base = this.p.length / 3,
			sd = o.side || [1, 0, 0],
			nr = o.nor || [0, 1, 0];
		for (let i = 0; i < n; i++) {
			const u = i / (n - 1),
				k = interp(w, u);
			for (const s of [-1, 0, 1]) {
				const q = mad(mad(P[i], sd, s * k), nr, s ? 0 : k * 0.22);
				this.p.push(...q);
				this.att(o, u, s ? (s < 0 ? 0 : TAU * 0.999) : Math.PI);
			}
		}
		for (let i = 0; i < n - 1; i++)
			for (let s = 0; s < 2; s++) {
				const a = base + i * 3 + s;
				this.i.push(a, a + 1, a + 4, a, a + 4, a + 3);
			}
	}
	geometry(skin) {
		const g = new THREE.BufferGeometry(),
			n = this.p.length / 3,
			C = new Uint8Array(n * 4);
		for (let i = 0; i < n * 4; i++) C[i] = clamp((i % 4 < 3 ? Math.sqrt(this.c[i]) : this.c[i]) * 255, 0, 255);
		g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.p), 3));
		g.setAttribute('aC', new THREE.BufferAttribute(C, 4, true));
		g.setAttribute('aU', new THREE.BufferAttribute(new Float32Array(this.u), 2));
		g.setIndex(
			n > 65535 ? new THREE.BufferAttribute(new Uint32Array(this.i), 1) : new THREE.BufferAttribute(new Uint16Array(this.i), 1)
		);
		g.computeVertexNormals();
		const N = g.attributes.normal.array;
		this.nc.forEach((c, i) => {
			if (!c) return;
			const v = nrm([this.p[i * 3] - c[0], this.p[i * 3 + 1] - c[1], this.p[i * 3 + 2] - c[2]]),
				q = nrm([N[i * 3] * 0.25 + v[0], N[i * 3 + 1] * 0.25 + v[1], N[i * 3 + 2] * 0.25 + v[2]]);
			N.set(q, i * 3);
		});
		if (skin) {
			g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint16Array(this.sI), 4));
			g.setAttribute('skinWeight', new THREE.BufferAttribute(new Float32Array(this.sW), 4));
		}
		return g;
	}
}

// ---------------------------------------------------------------- materiali
// Tecnologia: disegno a tinte piatte e inchiostro. Di giorno i colori sono i suoi; la luce della luna li
// ruota verso l'opposto e accende le linee d'inchiostro. Finche non e capita resta di un tono neutro.
const TOON_FS =
	COMMON +
	`
varying vec3 vW,vN,vC; varying vec4 vQ,vE; uniform float uCol,uBase,uTop,uGlow,uHit,uLine,uPow,uIn,uDet; uniform vec3 uGlowC; uniform sampler2D uDT;
vec3 lunar(vec3 c,float a){float l=dot(c,vec3(.34,.44,.22));vec3 d=c-l,k=vec3(.57735);float s=sin(a),q=cos(a);d=d*q+cross(k,d)*s+k*dot(k,d)*(1.-q);return max(l*vec3(.60,.84,1.60)+d*1.3,0.);}
// tratteggio e retino disegnati SULLA superficie: la grana resta grande uguale a ogni distanza, passando piano da una misura all'altra
float strp(vec2 u){return smoothstep(.34,.20,abs(fract(u.x+u.y)-.5)*2.);}
float dott(vec2 u){vec2 q=fract(mat2(.7071,-.7071,.7071,.7071)*u)-.5;return smoothstep(.36,.26,length(q));}
void main(){
 vec3 n=normalize(vN),V=normalize(uCam-vW);if(!gl_FrontFacing)n=-n;float dist=length(uCam-vW),px=dist*uPx;
 float T=fogT(vW),fT=pow(T,.62);vec3 fc=fogc(-V);
 float vis=dot(n,uSun)>-.05?shad(vW,n):0.;
 float sunK=clamp(dot(uSunC,vec3(.333))*.76,0.,1.),day=1.-uNight;
 float Lf=.20*max(dot(n,normalize(vec3(-.3,.62,.72))),0.)*(1.-uIn*.6)+.10,L=max(dot(n,uSun),0.)*sunK+Lf,vk=smoothstep(.12,.62,vis);
 float l1=mix(smoothstep(.16,.20,Lf),smoothstep(.16,.20,L),vk),l2=smoothstep(.70,.75,L)*vk;
 vec3 c=vC*vC;
 float dI=0.,dL=0.;vec2 su=gl_FragCoord.xy;if(uDet>0.){vec3 a=abs(n);vec2 tg=normalize(vec2(n.z,-n.x)+1e-5);su=a.y>.75?vW.xz:vec2(dot(vW.xz,tg),vW.y);vec2 uv=su/uDet;vec4 d=texture2D(uDT,uv);float fd=(1.-smoothstep(uDet*12.,uDet*34.,dist))*smoothstep(.45,.70,min(vQ.z,vQ.w))*smoothstep(.05,.30,abs(dot(n,V)));dI=d.r*fd;c*=mix(1.,.74+.52*d.g,.35+.65*fd);vec3 ac=dot(c,vec3(.333))>.16?vec3(.045,.05,.07):vec3(.62,.58,.48);c=mix(c,ac,d.b*fd*.85);dL=smoothstep(.80,.35,d.a)*fd;
  float gr=n2(vec2(uv.x*uDet*2.1,vW.y*.10+uv.x*3.))*.6+n2(vec2(uv.x*uDet*7.,vW.y*.22))*.4;c*=1.-.30*smoothstep(.55,.86,gr)*(1.-a.y)*smoothstep(.45,.70,min(vQ.z,vQ.w));}
 vec3 sh=c*vec3(.40,.46,.78)+vec3(.012,.016,.040),li=c*vec3(1.08,.92,.80)+vec3(.02,.01,0.),hi=min(c*vec3(1.45,1.05,.72)+vec3(.10,.05,.01),1.3);
 sh*=mix(1.,.55,uIn);
 vec3 cel=mix(mix(sh,li,l1),hi,l2);
 float iri=3.30+.75*dot(n,V)+.35*sin(vW.y*.11+vW.x*.05);vec3 lc=lunar(c,iri);
 vec3 nsh=lc*vec3(.10,.12,.24)+vec3(.006,.009,.026),nli=lc*.62+vec3(.012,.022,.05),nhi=lc*1.05+vec3(.05,.10,.16);nsh*=mix(1.,.6,uIn);
 cel=mix(cel,mix(mix(nsh,nli,l1),nhi,l2),uNight);
 float h=clamp((vW.y-uBase)/(uTop-uBase),0.,1.);float kn=uCol>=.999?1.:uCol<=.001?0.:1.-smoothstep(uCol*1.15-.10,uCol*1.15,h+.03*sin(vW.x*.9+vW.z*.7));
 float sg=max(7.,uScr*.0068),hatch,dots;
 if(uDet>0.){float lv=log2(px*sg*1.35),lf=smoothstep(.15,.85,fract(lv)),ls=exp2(floor(lv)),gz=smoothstep(.12,.42,abs(dot(n,V)));hatch=mix(strp(su/ls),strp(su/(ls*2.)),lf)*gz;dots=mix(dott(su/(ls*.8)),dott(su/(ls*1.6)),lf)*gz;}
 else{hatch=strp(su/sg);dots=dott(su/(sg*.8));}
 cel*=1.-dots*(1.-l1)*.20;
 float gm=dot(c,vec3(.333));vec3 paper=mix(vec3(.105,.100,.098),vec3(.375,.325,.255),smoothstep(.01,.40,gm));paper=mix(paper,c*(dot(paper,vec3(.4))+.05)/(gm+.06),.20);paper*=mix(vec3(.50,.54,.70),vec3(1.22,1.08,.90),l1)*mix(1.,1.20,l2)*(.90+.15*n.x+.12*n.y);float du=max(smoothstep(uBase+15.,uBase+1.,vW.y)*.55,smoothstep(.6,.95,n.y)*.5)*(1.-uIn*.4)*(.55+.7*n2(vW.xz*.8+vW.y*.5));paper=mix(paper,vec3(.50,.30,.165)*mix(.42,1.,l1),clamp(du,0.,.8));paper=mix(paper,vec3(.10,.095,.10),hatch*(1.-l1)*.40);paper*=mix(1.,.60,uIn*(1.-l1));
 vec3 pn_=mix(vec3(.030,.038,.062),vec3(.150,.195,.285),l1)*mix(.75,1.25,smoothstep(.02,.45,gm))+vec3(.05,.08,.12)*l2;pn_=mix(pn_,mix(nsh,lc*.40,l1),.42);paper=mix(paper,pn_,uNight);
 float edge=uCol>.001&&uCol<.999?smoothstep(.05,.0,abs(h-uCol*1.15+.05)):0.;
 cel=mix(paper,cel,kn);
 vec3 ll=lights(vW,n);float lm=max(ll.r,max(ll.g,ll.b)),lx=lm*3.5+.6;ll*=((floor(lx)+smoothstep(.62,1.,fract(lx)))/3.5*.6+lm*.4)/max(lm,.001);cel+=(mix(paper*1.1+.02,c,kn)+.03)*ll*.85;
 float d=min(min(vQ.x,vQ.z-vQ.x),min(vQ.y,vQ.w-vQ.y));float sz=min(vQ.z,vQ.w);
 float w=clamp(uLine/px,1.1,4.5)*.5;float ink=(1.-smoothstep(w-.5,w+.6,d/px))*clamp(sz/px*.28-.25,0.,1.);
 ink=max(ink,dI*.72);float far=1.-smoothstep(180.,1100.,dist)*.62;
 float mo=uNight*(.25+.75*l1*vis)*(1.-uIn*.5);vec3 inkc=mix(vec3(.012,.014,.032),mix(vec3(.24,.33,.46),mix(vec3(.10,.85,1.),vec3(1.,.22,.75),smoothstep(-.4,.6,sin(vW.y*.07+vW.x*.04+vW.z*.04))),kn),mo);
 cel=mix(cel,inkc,ink*mix(1.,far,kn)*mix(.95,.80,uNight));float ig=ink*mo*kn*.55*far;
 float e=vE.a*16.;vec3 en=vE.rgb;float on=smoothstep(.3,1.,e)*max(kn,uPow)*mix(.30,1.,smoothstep(.35,2.2,sz/px));if(dL>0.&&e<.3){on=dL*max(kn,uPow)*(.80+.20*sin(uT*.9+dot(floor(su/uDet*2.),vec2(2.3,1.7))));en=mix(vec3(.05,.8,1.),vec3(1.,.25,.55),step(.5,fract(sin(dot(floor(su/uDet*2.),vec2(12.99,78.23)))*437.58)));}
 vec3 ne=en*1.15+.16;
 cel=mix(cel,uGlowC*1.1+.15,uGlow*max(smoothstep(.3,1.,vE.a*16.),.22));
 float q=fT;vec3 o=cel*q+fc*(1.-q);
 o=mix(o,ne*(.45+.55*fT)+fc*(1.-fT)*.35,on);o+=vec3(.2,.9,1.)*edge*1.4*fT;
 vec3 g=mix(pow(clamp(o,0.,1.),vec3(.4545)),outc(o),clamp((1.-fT)*1.4,0.,1.));g=mix(g,vec3(1.)-step(.5,g.g)*.96,uHit);
 float l=dot(g,vec3(.333));g=clamp(g+(g-l)*mix(.05,.16,kn),0.,1.);gl_FragColor=vec4(mix(vec3(l),g,uSat),clamp(max(on*clamp(.35+vE.a,0.,1.),max(ig,edge+uGlow*.7))*fT*uSat,0.,1.));
}`;
const TOON_VS = `attribute vec4 aC,aE,aQ;varying vec3 vW,vN,vC;varying vec4 vQ,vE;
void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;vC=aC.rgb;vE=aE;float s=length(modelMatrix[0].xyz);vQ=aQ*s;gl_Position=projectionMatrix*viewMatrix*w;}`;
function toonMat(o = {}) {
	return new THREE.ShaderMaterial({
		vertexShader: TOON_VS,
		fragmentShader: TOON_FS,
		side: THREE.DoubleSide,
		uniforms: {
			...U,
			uCol: { value: o.col ?? 1 },
			uBase: { value: o.base ?? -1e4 },
			uTop: { value: o.top ?? 1e4 },
			uGlow: { value: 0 },
			uGlowC: { value: new THREE.Vector3(...(o.glow || MAG)) },
			uHit: { value: 0 },
			uLine: { value: o.line ?? 0.012 },
			uPow: { value: o.pow ?? 0 },
			uIn: { value: o.in ?? 0 },
			uDet: { value: o.det ?? 0 }
		}
	});
}

const NAT_VS = `attribute vec4 aC;attribute vec2 aU;varying vec3 vW,vN,vP;varying vec4 vC;varying vec2 vU;
#include <common>
#include <skinning_pars_vertex>
void main(){
#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
vec4 w=modelMatrix*vec4(transformed,1.);vW=w.xyz;vN=mat3(modelMatrix)*objectNormal;vP=position;vC=aC;vU=aU;gl_Position=projectionMatrix*viewMatrix*w;}`;
const NAT_FS =
	COMMON +
	`
varying vec3 vW,vN,vP;varying vec4 vC;varying vec2 vU;uniform float uHit,uBump,uFade,uKind;uniform sampler2D uGA;
float tri(vec3 p,vec3 n){n=abs(n);n/=n.x+n.y+n.z;return n2(p.yz)*n.x+n2(p.zx)*n.y+n2(p.xy)*n.z;}
void main(){
 vec3 n=normalize(vN),V=normalize(uCam-vW);if(!gl_FrontFacing)n=-n;float dist=length(uCam-vW);
 vec3 c=vC.rgb*vC.rgb;float gl=vC.a;
 #if KIND==1
 float a=vU.y,u=vU.x*30.;float s=abs(fract(u)-.5)*2.,b=abs(fract(a+.25)-.5)*2.;float dm=s*.60+b*1.30;
 vec3 tan_=vec3(.52,.36,.19),dk=vec3(.115,.062,.034),pale=vec3(.74,.60,.40);
 c=mix(dk,pale,smoothstep(.40,.47,dm));c=mix(c,tan_,smoothstep(.52,.60,dm));c=mix(c,vec3(.72,.60,.42),smoothstep(.60,.78,b));c*=.80+.4*n2(vec2(u*9.,a*90.));
 vec2 sc=vec2(vU.x*150.,a*30.);sc.x+=.5*mod(floor(sc.y),2.);vec2 f=fract(sc)-.5;float sca=1.-smoothstep(.22,.52,length(f*vec2(.9,1.)));c*=.62+.5*sca;gl=.35*sca;
 #endif
 float nf=clamp(1.-dist/45.,0.,1.);
 vec3 q=vP*uBump;float h0=tri(q,n);vec3 e=vec3(.7,0.,0.);
 vec3 gr=vec3(tri(q+e.xyy,n)-h0,tri(q+e.yxy,n)-h0,tri(q+e.yyx,n)-h0);float sm=1.-.82*step(1.5,vU.x);n=normalize(n-gr*.9*nf*sm);c*=mix(1.,.80+.42*h0,sm);
 float vis=min(terrVis(vW),shad(vW+n*.07*step(2.5,vU.x),n)),ao=max(texture2D(uGA,(vW.xz+${HALF.toFixed(1)})/${SIZE.toFixed(1)}).r,.30);
 float nl=dot(n,uSun);float wr=max((nl+.22)/1.22,0.);
 vec3 lit=nal(c)*(uSunC*wr*vis+ambient(n)*1.25*ao);
 vec3 H=normalize(uSun+V);float sp=pow(max(dot(n,H),0.),mix(14.,90.,gl))*(.04+.55*gl);lit+=uSunC*sp*vis*max(nl,0.)*2.;
 float fr=pow(1.-max(dot(n,V),0.),3.);lit+=(uSunC*.55*vis*pow(max(dot(-V,uSun),0.),1.5)+uAmbS*.14*ao)*fr*(.35+gl)*(1.-.72*step(2.5,vU.x));lit+=(c+gl*.06)*lights(vW,n);
 float T=fogT(vW);vec3 o=lit*T+fogc(-V)*(1.-T);vec3 g=outc(o);g=mix(g,vec3(1.),clamp(uHit-.35,0.,1.)*1.1);
 if(uFade<1.&&fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)>uFade)discard;
 gl_FragColor=vec4(g,0.);
}`;
function natMat(o = {}) {
	return new THREE.ShaderMaterial({
		vertexShader: NAT_VS,
		fragmentShader: NAT_FS,
		side: o.side ?? THREE.DoubleSide,
		skinning: !!o.skin,
		defines: { KIND: o.kind || 0 },
		uniforms: { ...U, uHit: { value: 0 }, uBump: { value: o.bump || 60 }, uFade: { value: 1 } },
		extensions: { derivatives: true }
	});
}

// ---------------------------------------------------------------- trama tecnica: pannelli, bulloni, grate, sigle. Disegnata al volo, una volta sola
// rosso = inchiostro, verde = tono del pannello, blu = vernice e sigle, trasparenza = spie
function detailTexture() {
	const S = 1024,
		r = rng(2077),
		mk = () => {
			const c = document.createElement('canvas');
			c.width = c.height = S;
			const g = c.getContext('2d');
			g.fillStyle = '#000';
			g.fillRect(0, 0, S, S);
			return g;
		},
		ink = mk(),
		tone = mk(),
		dec = mk(),
		led = mk();
	for (const g of [ink, dec, led]) {
		g.strokeStyle = g.fillStyle = '#fff';
		g.lineJoin = 'miter';
	}
	const L = (x0, y0, x1, y1, w = 3) => {
			ink.lineWidth = w;
			ink.beginPath();
			ink.moveTo(x0, y0);
			ink.lineTo(x1, y1);
			ink.stroke();
		},
		B = (x, y, w, h, t = 3) => {
			ink.lineWidth = t;
			ink.strokeRect(x, y, w, h);
		},
		bolt = (x, y) => {
			ink.beginPath();
			ink.arc(x, y, 4, 0, 7);
			ink.fill();
		};
	const glyph = (x, y, s, n) => {
		for (let i = 0; i < n; i++)
			for (let a = 0; a < 5; a++)
				for (let b = 0; b < 3; b++)
					if (r() < 0.5) {
						dec.fillRect(x + i * s * 4.4 + b * s, y + a * s, s, s);
						if (b < 2) dec.fillRect(x + i * s * 4.4 + (3 - b) * s, y + a * s, s, s);
					}
	};
	const leaf = (x, y, w, h) => {
		const v = (90 + r() * 130) | 0;
		tone.fillStyle = `rgb(${v},${v},${v})`;
		tone.fillRect(x, y, w, h);
		B(x, y, w, h, 3.5);
		const q = r(),
			m = Math.min(w, h);
		if (m > 60)
			for (const [a, b] of [
				[12, 12],
				[w - 12, 12],
				[12, h - 12],
				[w - 12, h - 12]
			])
				if (r() < 0.75) bolt(x + a, y + b);
		if (q < 0.16 && m > 50) {
			const n = (h / 13) | 0;
			for (let i = 1; i < n; i++) L(x + 22, y + i * 13, x + w - 22, y + i * 13, 4);
			tone.fillStyle = 'rgba(0,0,0,.45)';
			tone.fillRect(x + 20, y + 10, w - 40, h - 20);
		} else if (q < 0.3 && m > 70) {
			const k = 20 + r() * 14;
			B(x + k, y + k, w - 2 * k, h - 2 * k, 2.5);
			tone.fillStyle = 'rgba(255,255,255,.22)';
			tone.fillRect(x + k, y + k, w - 2 * k, h - 2 * k);
			if (r() < 0.5) L(x + k, y + k, x, y, 2);
		} else if (q < 0.38 && w > 90) {
			dec.save();
			dec.beginPath();
			const t = Math.min(34, h * 0.3),
				yy = y + h - t - 6;
			dec.rect(x + 6, yy, w - 12, t);
			dec.clip();
			for (let i = -t; i < w + t; i += 34) {
				dec.beginPath();
				dec.moveTo(x + i, yy + t);
				dec.lineTo(x + i + t, yy);
				dec.lineTo(x + i + t + 17, yy);
				dec.lineTo(x + i + 17, yy + t);
				dec.fill();
			}
			dec.restore();
			L(x + 6, yy, x + w - 6, yy, 2);
		} else if (q < 0.52 && w > 100 && h > 50) glyph(x + 22, y + h / 2 - 16, 5 + r() * 3, Math.min(5, ((w - 40) / 30) | 0));
		else if (q < 0.6 && m > 90) {
			ink.lineWidth = 3;
			for (const k of [0.32, 0.24]) {
				ink.beginPath();
				ink.arc(x + w / 2, y + h / 2, m * k, 0, 7);
				ink.stroke();
			}
			for (let i = 0; i < 6; i++) bolt(x + w / 2 + Math.cos(i * 1.047) * m * 0.28, y + h / 2 + Math.sin(i * 1.047) * m * 0.28);
		} else if (q < 0.7 && m > 60) {
			for (let i = 0; i < 3; i++) {
				const yy = y + 18 + i * 9;
				L(x + 14, yy, x + w * 0.55, yy, 2.5);
				L(x + w * 0.55, yy, x + w * 0.55 + 18, yy + 18, 2.5);
				L(x + w * 0.55 + 18, yy + 18, x + w - 8, yy + 18, 2.5);
			}
		} else if (q < 0.76) {
			dec.globalAlpha = 0.8;
			dec.fillRect(x + 3, y + h * 0.4, w - 6, Math.min(16, h * 0.16));
			dec.globalAlpha = 1;
		}
		if (r() < 0.3 && m > 50) {
			const n = (1 + r() * 4) | 0;
			for (let i = 0; i < n; i++) led.fillRect(x + w - 26 - i * 16, y + 20, 9, 6);
		}
	};
	const cut = (x, y, w, h, d) => {
		if (d === 0 || (d < 3 && r() < 0.18) || Math.max(w, h) < 90) return leaf(x, y, w, h);
		const k = 0.3 + 0.4 * r();
		if (w > h * (0.7 + 0.6 * r())) {
			const q = Math.round((w * k) / 8) * 8;
			cut(x, y, q, h, d - 1);
			cut(x + q, y, w - q, h, d - 1);
		} else {
			const q = Math.round((h * k) / 8) * 8;
			cut(x, y, w, q, d - 1);
			cut(x, y + q, w, h - q, d - 1);
		}
	};
	cut(0, 0, S, S, 6);
	const D = new Uint8Array(S * S * 4),
		a = [ink, tone, dec, led].map(g => g.getImageData(0, 0, S, S).data);
	for (let i = 0; i < S * S; i++) {
		D[i * 4] = a[0][i * 4];
		D[i * 4 + 1] = a[1][i * 4];
		D[i * 4 + 2] = a[2][i * 4];
		D[i * 4 + 3] = 255 - a[3][i * 4];
	}
	const t = new THREE.DataTexture(D, S, S, THREE.RGBAFormat);
	t.wrapS = t.wrapT = THREE.RepeatWrapping;
	t.minFilter = THREE.LinearMipmapLinearFilter;
	t.magFilter = THREE.LinearFilter;
	t.generateMipmaps = true;
	t.anisotropy = 8;
	t.needsUpdate = true;
	return t;
}
