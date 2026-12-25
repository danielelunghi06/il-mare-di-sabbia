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
const WIND = [1.05, 0.2, 3.15]; // il vento che disegna le dune, metri al secondo: muove sabbia, polvere e cappotto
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
	uSR: { value: null }, // increspature della sabbia: pendenza (rg) e altezza (b)
	uCN: { value: null }, // trama della corazza: pendenza (rg) e quota (b)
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
	uSunK: { value: 1 }, // forza della luce per il disegno a tinte piatte, da 0 a 1
	uPool: { value: new THREE.Vector4(0, -999, 0, 1) }, // specchio d'acqua: centro, quota, raggio
	uCau: { value: 0 }, // forza dei riverberi
	uFill: V3(0.4, 0.4, 0.5), // luce di riempimento: solo per il ragazzo, perche non diventi mai una sagoma nera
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
uniform vec3 uSun,uCam,uP,uSunC,uAmbA,uAmbT,uAmbS,uFogA,uFogT; uniform float uT,uFog,uPx,uSat,uNight,uEl,uHB,uSunK; uniform vec4 uHA;
uniform sampler2D uNM,uHZ,uNoise,uHM,uS0,uS1,uS2,uS1b,uS2b; uniform mat4 uM0,uM1,uM2,uM1b,uM2b; uniform vec2 uSF; uniform float uScr;
uniform vec4 uLP[6]; uniform vec3 uLC[6]; uniform vec4 uLamp,uPool; uniform float uCau; uniform vec3 uLampD;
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
 // torcia: cono morbido davanti, e un lume diffuso alle spalle che rischiara il ragazzo e la sabbia attorno
 if(uLamp.w>.001){vec3 d=uLamp.xyz-p;float l=length(d)+.001;d/=l;float q=dot(-d,uLampD),k=smoothstep(.35,.99,q);k=k*k*.62+smoothstep(.88,.99,q)*.30;
  s+=vec3(1.,.83,.60)*uLamp.w*k*max(dot(n,d)*.7+.3,0.)/(1.+l*l*.011)*smoothstep(56.,18.,l);
  vec3 e=uLamp.xyz+vec3(0.,1.2,0.)-vec3(uLampD.x,0.,uLampD.z)*2.3-p;float m=dot(e,e);s+=vec3(1.,.80,.56)*uLamp.w*.52*max(dot(n,e)/sqrt(m)*.6+.4,0.)/(1.+m*.13);}return s;}
float n2(vec2 p){return texture2D(uNoise,p/256.).r;}
vec4 nS(vec2 p){vec2 i=floor(p-.5),f=fract(p-.5);f=f*f*(3.-2.*f);return textureLod(uNoise,(i+f+.5)/256.,0.);} // rumore morbido, quattro canali con una lettura sola
float gndH(vec2 p){ // quota della sabbia in un punto del mondo
 vec2 u=clamp((p+${HALF.toFixed(1)})/${CELL.toFixed(8)},0.,${(HN - 1.01).toFixed(2)}),f=floor(u);ivec2 i=ivec2(f);f=u-f;
 return mix(mix(texelFetch(uHM,i,0).r,texelFetch(uHM,i+ivec2(1,0),0).r,f.x),mix(texelFetch(uHM,i+ivec2(0,1),0).r,texelFetch(uHM,i+ivec2(1,1),0).r,f.x),f.y);}
float cau(vec2 p){vec4 a=nS(p+uT*vec2(.33,.21)),b=nS(p*1.6-uT*vec2(.27,.38));return pow(max(1.-abs(a.r+a.g*.4-b.g-b.b*.4)*2.6,0.),5.);} // riverberi dell'acqua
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
 vec3 k=mix(vec3(.43,.165,.075),vec3(.70,.385,.205),b1);k=mix(k,vec3(.68,.47,.30),smoothstep(.62,.95,b3)*.75);k=mix(k,vec3(.31,.115,.07),smoothstep(.70,.95,b2)*.55);
 float st=smoothstep(.50,.82,n2(vec2(p.x*.9+p.z*.7,p.y*.035))*.65+n2(vec2(p.x*3.1-p.z*2.7,p.y*.06))*.35)*(1.-smoothstep(.2,.6,n.y));k*=1.-.46*st;
 float l=dot(t,vec3(.333))*1.85,L=dot(T,vec3(.333))*1.85;k*=mix(1.,l,.35+.65*nf)*mix(1.,L*L,.55);k*=.55+.75*smoothstep(.12,.55,ht);
 if(dist<16.){vec3 e=texture2D(uRA,(w.x>w.y&&w.x>w.z?ux:w.y>w.z?uy:uz)*.61).rgb;k*=mix(1.,.30+dot(e,vec3(.333))*1.30,smoothstep(16.,3.,dist)*.8);} // da vicino serve una grana piu fine
 float du=smoothstep(.58,.86,n.y+.18*(ht-.5))*dust;return mix(k,vec3(.60,.345,.17)*(.85+.3*n2(p.xz*1.7)),du*.85);}
vec3 rockLit(vec3 p,vec3 alb,vec3 n,vec3 V,float ao,float vis){
 float nl=max(dot(n,uSun),0.);vec3 c=nal(alb)*(uSunC*1.06*nl*vis+ambient(n)*1.15*ao);
 float cv=ao*(1.-ao)*4.;c+=alb*vec3(1.,.50,.24)*dot(uSunC,vec3(.333))*.30*cv*(1.-uNight*.75)*(1.-vis*nl*.6);
 c+=alb*lights(p,n);float fr=pow(1.-max(dot(n,V),0.),4.);c+=(uSunC*.10*vis+uAmbS*.05*ao)*fr;
 if(uCau>.01){float d=distance(p.xz,uPool.xz),h=p.y-uPool.y;if(d<46.&&h>-.4)c+=alb*(uSunC*.55+uAmbS*.6)*cau(p.xz*.55+vec2(p.y*.42,p.y*.31))*uCau*1.5*smoothstep(46.,8.,d)*smoothstep(26.,1.,h)*(.55-.45*n.y);}
 return c;}
`;

// Stessi vertici, meno triangoli: quelli che cadono nella stessa casella si fondono.
function lite(g, cell) {
	const P = g.attributes.position.array,
		I = g.index.array,
		first = new Map(),
		ix = [],
		q = new THREE.BufferGeometry(),
		c = v => Math.round(v / cell) + 4096,
		at = i => {
			const k = c(P[i * 3]) * 2 ** 26 + c(P[i * 3 + 1]) * 2 ** 13 + c(P[i * 3 + 2]);
			if (!first.has(k)) first.set(k, i);
			return first.get(k);
		};
	for (let t = 0; t < I.length; t += 3) {
		const [a, b, c] = [at(I[t]), at(I[t + 1]), at(I[t + 2])];
		if (a !== b && b !== c && a !== c) ix.push(a, b, c);
	}
	for (const k in g.attributes) q.setAttribute(k, g.attributes[k]);
	q.setIndex(ix);
	q.boundingSphere = g.boundingSphere;
	return q;
}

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
		let n = nrm(crs(sub(c, a), sub(d, b))); // dalle diagonali: regge anche se due vertici coincidono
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
		let n = [0, 0, 0];
		for (let j = 0; j < k; j++) n = add(n, crs(sub(P[j], m), sub(P[(j + 1) % k], m)));
		n = nrm(n);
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
	geometry(open) {
		// open(x, y, z): quanta luce del giorno arriva in un punto, da 0 a 1 (serve agli interni)
		const g = new THREE.BufferGeometry(),
			n = this.p.length / 3,
			E = new Uint8Array(n * 4),
			C = new Uint8Array(n * 4),
			M = new Uint8Array(n * 4),
			N = new Int8Array(n * 4),
			r = rng(n);
		for (let i = 0, k = 0, h = 0; i < n; i++) {
			// una faccia comincia dove cambiano normale o colore: tutta la faccia ha la stessa variazione
			let same = i > 0;
			for (let q = 0; same && q < 3; q++)
				same = Math.abs(this.n[i * 3 + q] - this.n[i * 3 - 3 + q]) < 1e-4 && this.c[i * 3 + q] === this.c[i * 3 - 3 + q];
			if (!same || (i % 4 === 0 && this.q[i * 4] === 0 && this.q[i * 4 + 1] === 0)) {
				k = matOf(this.c[i * 3], this.c[i * 3 + 1], this.c[i * 3 + 2]);
				h = r() * 255;
			}
			M[i * 4] = k * 30;
			M[i * 4 + 1] = h;
			M[i * 4 + 2] = open ? 255 * clamp(open(this.p[i * 3], this.p[i * 3 + 1], this.p[i * 3 + 2]), 0, 1) : 255;
		}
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
		g.setAttribute('aM', new THREE.BufferAttribute(M, 4, true));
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

// ---------------------------------------------------------------- materiale della natura (quello della tecnologia sta in disegno.js)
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
varying vec3 vW,vN,vP;varying vec4 vC;varying vec2 vU;uniform float uHit,uBump,uFade;uniform vec3 uFill;uniform sampler2D uGA;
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
 #ifdef RAGAZZO
 const float K=.42;vec3 q=vP*uBump*1.6; // stoffa: trama fine, non cuoio
 #else
 const float K=1.;vec3 q=vP*uBump;
 #endif
 float h0=tri(q,n);vec3 e=vec3(.7,0.,0.);
 vec3 gr=vec3(tri(q+e.xyy,n)-h0,tri(q+e.yxy,n)-h0,tri(q+e.yyx,n)-h0);float sm=1.-.82*step(1.5,vU.x);n=normalize(n-gr*.9*K*nf*sm);c*=mix(1.,1.+(.42*h0-.20)*K,sm);
 float vis=min(terrVis(vW),shad(vW+n*.07*step(2.5,vU.x),n)),ao=max(texture2D(uGA,(vW.xz+${HALF.toFixed(1)})/${SIZE.toFixed(1)}).r,.30);
 float nl=dot(n,uSun);float wr=max((nl+.22)/1.22,0.);
 vec3 lit=nal(c)*(uSunC*wr*vis+ambient(n)*1.25*ao);
 {float sk=step(1.5,vU.x)*step(vU.x,2.5);lit+=sk*c*uSunC*vec3(.62,.16,.07)*smoothstep(-.35,.05,nl)*smoothstep(.55,.05,nl)*mix(.35,1.,vis);}
 vec3 H=normalize(uSun+V);float sp=pow(max(dot(n,H),0.),mix(14.,90.,gl))*(.04+.55*gl);lit+=uSunC*sp*vis*max(nl,0.)*2.;
 float fr=pow(1.-max(dot(n,V),0.),3.);lit+=(uSunC*.55*vis*pow(max(dot(-V,uSun),0.),1.5)+uAmbS*.14*ao)*fr*(.35+gl)*(1.-.72*step(2.5,vU.x));lit+=(c+gl*.06)*lights(vW,n);
 #ifdef RAGAZZO
 float nv=max(dot(n,V),0.);lit+=c*uFill*(.45+.75*nv)+uFill*vec3(.95,1.,1.15)*.060*pow(1.-nv,2.2)*(.5+.5*n.y)*(1.-.8*step(2.5,vU.x));
 #endif
 float T=fogT(vW);vec3 o=lit*T+fogc(-V)*(1.-T);vec3 g=outc(o);g=mix(g,vec3(1.),clamp(uHit-.35,0.,1.)*1.1);
#ifdef SFUMA
 if(uFade<1.&&fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)>uFade)discard;
#endif
 gl_FragColor=vec4(g,0.);
}`;
// La dissolvenza scarta punti a caso, e una scheda che puo scartare non salta piu quello che resta nascosto dietro:
// percio sta in un materiale gemello, usato solo mentre un animale svanisce.
const sfumato = m =>
	m.sfuma ||
	(m.sfuma = new THREE.ShaderMaterial({
		vertexShader: m.vertexShader,
		fragmentShader: m.fragmentShader,
		side: m.side,
		skinning: m.skinning,
		uniforms: m.uniforms,
		defines: { ...m.defines, SFUMA: 1 },
		extensions: m.extensions
	}));
function natMat(o = {}) {
	return new THREE.ShaderMaterial({
		vertexShader: NAT_VS,
		fragmentShader: NAT_FS,
		side: o.side ?? THREE.DoubleSide,
		skinning: !!o.skin,
		defines: { KIND: o.kind || 0, ...(o.hero ? { RAGAZZO: 1 } : {}) },
		uniforms: { ...U, uHit: { value: 0 }, uBump: { value: o.bump || 60 }, uFade: { value: 1 } },
		extensions: { derivatives: true }
	});
}
