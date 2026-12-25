'use strict';
// La tribu: seminomade, vive di quello che trova e non sa a che cosa serviva. Terza mano del gioco: tutto e fatto, cucito o dipinto a mano.
// L'accampamento sta su un terrazzo di sabbia che guarda la citta. La parete dipinta racconta la storia e si riempie con quello che il ragazzo capisce.

const CAMPO = { x: -1, z: 613, fuoco: [-0.6, 614], parete: [-11.2, 613.4], n: [0.93, 0.37], gente: [], M: [], luce: null };
START[0] = 3;
START[1] = 609.5;
{
	const f = { x: CAMPO.x, z: CAMPO.z, r: 42, k: 0.95, i: 0.5 };
	f.h = (terrRaw(f.x, f.z) * 2 + terrRaw(f.x + 9, f.z) + terrRaw(f.x - 9, f.z) + terrRaw(f.x, f.z + 9) + terrRaw(f.x, f.z - 9)) / 6 + 0.6;
	FLAT.push(f, { x: 62, z: 330, r: 64, k: 0.9, i: 0.5, h: (terrRaw(62, 330) + terrRaw(80, 320) + terrRaw(44, 340) + terrRaw(62, 345) + terrRaw(62, 315)) / 5 });
}
storia.vuoti.push([CAMPO.x, CAMPO.z, 21]);

const TERRA_ = [0.34, 0.085, 0.042], // ocra rossa
	TERRA2 = [0.21, 0.05, 0.03],
	GREZZO = [0.52, 0.43, 0.3],
	GREZZO2 = [0.36, 0.28, 0.19],
	INDACO = [0.05, 0.065, 0.13],
	INDACO2 = [0.09, 0.115, 0.2],
	CUOIO = [0.17, 0.085, 0.045],
	CORDA = [0.4, 0.3, 0.18],
	OSSEO = [0.68, 0.6, 0.46],
	CARN = [
		[0.27, 0.13, 0.075],
		[0.4, 0.215, 0.13],
		[0.19, 0.09, 0.055],
		[0.33, 0.17, 0.1]
	],
	GESSO_ = [0.74, 0.68, 0.57];

// ---------------------------------------------------------------- stoffa: trama, controluce, vento, segni dipinti
const STOFFA_VS = `attribute vec4 aC;attribute vec2 aU;varying vec3 vW,vN,vC;varying vec2 vU;uniform float uT;
void main(){vec3 p=position;float b=aC.a;if(b>0.){vec3 w0=(modelMatrix*vec4(position,1.)).xyz;float g=sin(uT*3.3+w0.x*1.9+w0.y*1.3)*.55+sin(uT*5.9+w0.z*2.6-w0.y*2.)*.3+.35;p+=normal*b*g*.34;p.y+=b*b*.05*g;}
 vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;vC=aC.rgb;vU=aU;gl_Position=projectionMatrix*viewMatrix*w;}`;
const STOFFA_FS =
	COMMON +
	`varying vec3 vW,vN,vC;varying vec2 vU;uniform sampler2D uGA,uTx;
void main(){
 vec3 n=normalize(vN),V=normalize(uCam-vW);if(!gl_FrontFacing)n=-n;float dist=length(uCam-vW),nf=1.-smoothstep(6.,26.,dist);
 vec3 t=texture2D(uTx,vU).rgb;t=mix(t,mix(vec3(dot(t,vec3(.36,.5,.14))),vec3(.95,.91,.82),.5),step(4.,vU.x)*.88);vec3 a=t*t*vC*vC*1.55; // da u = 4 in su la stoffa e scolorita: quella degli altri popoli

 a.b=min(a.b,(a.r+a.g)*.78);
 vec2 q=vU*vec2(620.);float tr=(sin(q.x)*sin(q.y*1.03))*.5+.5;a*=mix(1.,.80+.36*tr,nf);a*=.82+.36*nS(vU*vec2(34.,30.)).r;
 n=normalize(n+(vec3(nS(vU*vec2(46.,14.)).rg,nS(vU*vec2(18.,50.)).b)-.5)*.42);
 float gh=vW.y-gndH(vW.xz);a=mix(a,vec3(.50,.32,.18),smoothstep(.55,.0,gh)*.5);
 float sky=max(texture2D(uGA,(vW.xz+${HALF.toFixed(1)})/${SIZE.toFixed(1)}).r,.2),nl=dot(n,uSun),vis=min(terrVis(vW),shad(vW+uSun*.12+n*.05,n));
 vec3 c=nal(a)*(uSunC*(max(nl,0.)*1.08+max(-nl,0.)*.40)*vis+ambient(n)*1.15*sky*mix(.55,1.,smoothstep(0.,.8,gh)));c+=a*(lights(vW,n)+lights(vW,-n)*.45);
 c+=a*uSunC*pow(max(dot(-V,uSun),0.),3.)*.35*vis;c+=nal(a)*ambient(-n)*.75*sky;
 float T=fogT(vW);gl_FragColor=vec4(outc(c*T+fogc(-V)*(1.-T)),0.);
}`;
// il telo: pezze diverse cucite insieme, con segni d'ocra. Sta tutto in un'immagine disegnata al volo
function teloCanvas() {
	const S = 1024,
		c = document.createElement('canvas'),
		g = c.getContext('2d'),
		r = rng(404),
		T = ['#b89a72', '#a5885f', '#8f4a2c', '#c2ab86', '#4a5270', '#9a7a52', '#7c3a22', '#ad9068', '#5d5a58'];
	c.width = c.height = S;
	g.fillStyle = T[0];
	g.fillRect(0, 0, S, S);
	const pezze = (x, y, w, h, d) => {
		if (d === 0 || (d < 3 && r() < 0.3)) {
			g.fillStyle = T[(r() * T.length) | 0];
			g.fillRect(x, y, w, h);
			g.globalAlpha = 0.22;
			for (let i = 0; i < 5; i++) {
				g.fillStyle = r() < 0.5 ? '#2a1a10' : '#f0dcb8';
				if (r() < 0.55) g.fillRect(x, y + h * r(), w, 3 + 16 * r());
				else g.fillRect(x + w * r(), y, 3 + 16 * r(), h);
			}
			g.globalAlpha = 1;
			g.strokeStyle = 'rgba(30,18,10,.65)';
			g.lineWidth = 3;
			g.strokeRect(x + 1, y + 1, w - 2, h - 2);
			g.strokeStyle = 'rgba(240,226,196,.85)';
			g.lineWidth = 2.6;
			for (let i = x + 9; i < x + w - 6; i += 15) {
				g.beginPath();
				g.moveTo(i, y - 5);
				g.lineTo(i + 6, y + 7);
				g.stroke();
			}
			for (let i = y + 9; i < y + h - 6; i += 15) {
				g.beginPath();
				g.moveTo(x - 5, i);
				g.lineTo(x + 7, i + 6);
				g.stroke();
			}
			return;
		}
		const k = 0.34 + 0.32 * r();
		w > h ? (pezze(x, y, w * k, h, d - 1), pezze(x + w * k, y, w * (1 - k), h, d - 1)) : (pezze(x, y, w, h * k, d - 1), pezze(x, y + h * k, w, h * (1 - k), d - 1));
	};
	pezze(0, 0, S, S, 5);
	// i segni: mani, onde, il labirinto
	const p = new Pittura(S, S, 9);
	p.k = 1;
	for (const m of [
		[170, 190, 62, -0.2],
		[330, 150, 54, 0.15],
		[700, 230, 70, 0.1],
		[860, 330, 48, -0.25],
		[240, 700, 66, 0.2],
		[560, 640, 58, -0.1],
		[820, 780, 72, 0.12],
		[90, 480, 44, 0.3]
	])
		p.mano(...m, pitt.OCRA, { sinistra: r() < 0.5 });
	p.labirinto(480, 380, 120, pitt.CARB, 70, 9);
	BESTIE_P.manta(p, 660, 900, 90);
	BESTIE_P.onda(p, 330, 930, 90);
	for (let j = 0; j < 3; j++) {
		const P = [];
		for (let i = 0; i < 13; i++) P.push([i * 86, 520 + j * 26 + (i % 2 ? 16 : -16)]);
		p.segno(P, 12, j % 2 ? pitt.GESSO : pitt.OCRA, { punta: 0, dritto: true });
	}
	const A = g.getImageData(0, 0, S, S),
		B = p.g.getImageData(0, 0, S, S).data,
		D = A.data;
	for (let i = 0; i < D.length; i += 4)
		for (const [k, C] of [
			[0, [122, 34, 18]],
			[1, [26, 21, 20]],
			[2, [232, 220, 196]]
		]) {
			const q = (B[i + k] / 255) * 0.9;
			for (let j = 0; j < 3; j++) D[i + j] += (C[j] - D[i + j]) * q;
		}
	g.putImageData(A, 0, 0);
	return c;
}
class Telo {
	constructor() {
		for (const k of ['p', 'c', 'u', 'i']) this[k] = [];
	}
	// superficie (s, t) da 0 a 1, na x nb quadretti; f restituisce il punto, o.uv il pezzo di stoffa, o.v quanto sventola
	falda(f, na, nb, o = {}) {
		const b = this.p.length / 3,
			[u0, v0, u1, v1] = o.uv || [0, 0, 1, 1];
		for (let j = 0; j <= nb; j++)
			for (let i = 0; i <= na; i++) {
				const s = i / na,
					t = j / nb,
					q = f(s, t),
					k = (typeof o.col === 'function' ? o.col(s, t) : o.col || [1, 1, 1]).map(v => Math.sqrt(v) * 255);
				this.p.push(...q);
				this.c.push(...k, clamp(o.v ? o.v(s, t) : 0, 0, 1) * 255);
				this.u.push(lerp(u0, u1, s), lerp(v0, v1, t));
			}
		for (let j = 0; j < nb; j++)
			for (let i = 0; i < na; i++) {
				const a = b + j * (na + 1) + i;
				this.i.push(a, a + 1, a + na + 2, a, a + na + 2, a + na + 1);
			}
	}
	geo() {
		const g = new THREE.BufferGeometry();
		g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.p), 3));
		g.setAttribute('aC', new THREE.BufferAttribute(new Uint8Array(this.c), 4, true));
		g.setAttribute('aU', new THREE.BufferAttribute(new Float32Array(this.u), 2));
		g.setIndex(this.i);
		g.computeVertexNormals();
		return g;
	}
}
function piazza(g, mat, o = {}) {
	const m = new THREE.Mesh(g, mat);
	if (o.at) m.position.set(...o.at);
	if (o.giro) m.rotation.y = o.giro;
	m.updateMatrixWorld();
	m.matrixAutoUpdate = !!o.viva;
	world.scene.add(m);
	if (o.viva) m.userData.cast = true;
	else if (o.ombra !== false) {
		g.computeBoundingSphere();
		ombraLieve(m, o.cella || [0.08, 0.3]);
		if (o.lod !== 0) daLontano(m, o.lod || [0.2, 0.5], o.dist || [90, 260]);
	}
	CAMPO.M.push(m);
	return m;
}

// ---------------------------------------------------------------- le persone
function testaDi(o) {
	// stessa testa scolpita del ragazzo, a maglia piu larga, con i segni della tribu
	const b = new Nat(),
		n = 32,
		m = 32,
		H = [0, 0.115, 0.022],
		C = [0, -0.022, 0.022],
		sk = o.pelle,
		segni = (p, c) => {
			const x = Math.abs(p[0]),
				y = p[1],
				z = p[2],
				v = 0.82 + 0.3 * pn(p[0] * 90, y * 90 + z * 40);
			if (z < 0.02) return c;
			if (o.segni === 'banda') c = mix3(c, mul(GESSO_, v), sst(0.021, 0.017, Math.abs(y - 0.008)) * 0.88);
			if (o.segni === 'banda' || o.segni === 'righe')
				for (const q of [0, 0.021, 0.04]) c = mix3(c, mul(TERRA_, v), sst(0.0055, 0.0038, Math.abs(x - q)) * sst(-0.022, -0.028, y) * sst(-0.105, -0.095, y) * 0.92);
			if (o.segni === 'mezza') c = mix3(c, mul(TERRA_, v), sst(-0.004, 0.004, p[0] + 0.006 * pn(y * 70, 3)) * 0.85);
			if (o.segni === 'punti') for (let i = 0; i < 5; i++) c = mix3(c, mul(GESSO_, v), sst(0.0058, 0.004, Math.hypot(x - (0.014 + i * 0.011), y - (0.034 - i * 0.006))) * 0.95);
			return c;
		},
		f0 = b.i.length;
	for (let i = 0; i < n; i++)
		for (let j = 0; j < m; j++) {
			const t = Math.PI * Math.pow(i / (n - 1), 1.3),
				g = (j / m) * TAU,
				d = [Math.sin(t) * Math.cos(g), Math.sin(t) * Math.sin(g), Math.cos(t)];
			let r = 0.16;
			for (let k = 0; k < 22; k++) {
				const e = skull(mad(C, d, r));
				r -= e * 0.85;
				if (Math.abs(e) < 4e-5) break;
			}
			const p = mad(C, d, r),
				x = Math.abs(p[0]),
				y = p[1],
				z = p[2];
			let c = mul(sk, 1 + 0.12 * pn(p[0] * 60, y * 60 + z * 40));
			const lip = sst(0.0068, 0.0035, Math.abs(y + 0.0645)) * sst(0.0225, 0.017, x) * sst(0.078, 0.084, z);
			c = mix3(c, mul(sk, 0.6), lip * 0.8);
			c = mul(c, 1 - 0.5 * sst(0.022, 0.008, Math.hypot(x - 0.031, (y - 0.011) * 1.3, z - 0.088)));
			if (o.vecchia) c = mul(c, 1 - 0.22 * sst(0.2, 0.8, Math.abs(Math.sin(y * 330 + x * 60))) * sst(0.02, 0.05, z));
			c = segni(p, c);
			b.p.push(H[0] + p[0], H[1] + y, H[2] + z);
			b.att({ sm: 1, gl: 0.14 + 0.3 * lip, col: c }, 0, 0);
		}
	for (let i = 0; i < n - 1; i++)
		for (let j = 0; j < m; j++) {
			const a = i * m + j,
				q = i * m + ((j + 1) % m);
			b.i.push(a, a + m, q + m, a, q + m, q);
		}
	b.fix(f0, 0, m, add(H, C), n >> 1);
	const e = q => add(H, q);
	for (const s of [-1, 1]) {
		b.ball(e([s * 0.031, 0.0095, 0.0855]), [0.0122, 0.0108, 0.0105], { m: 10, col: [0.62, 0.56, 0.48], gl: 0.7 });
		b.ball(e([s * 0.0305, 0.0095, 0.0935]), [0.0062, 0.0066, 0.0034], { m: 8, col: o.occhi || [0.03, 0.018, 0.012], gl: 1 });
		b.loft([[s * 0.046, 0.0115, 0.0795], [s * 0.031, 0.0195, 0.0945], [s * 0.017, 0.0105, 0.0905]].map(e), 0.0034, undefined, { n: 7, m: 5, up: [0, 1, 0], col: mul(sk, 0.62), sm: 1 });
		b.ball(e([s * 0.0755, -0.006, -0.004]), [0.009, 0.026, 0.018], { m: 8, col: mul(sk, 0.85), sm: 1 });
	}
	// collo
	b.loft([[0, -0.06, -0.012], [0, 0.0, -0.004], [0, 0.07, 0.006]], [0.052, 0.046, 0.05], undefined, { up: [0, 0, 1], n: 6, m: 12, col: sk, sm: 1 });
	const C0 = add(H, [0, 0.012, -0.012]),
		tela = o.tela || GREZZO,
		tela2 = o.tela2 || GREZZO2,
		cl = (u, a) => mix3(tela, tela2, 0.5 + 0.5 * Math.sin(a * 3 + u * 26));
	if (o.capo === 'turbante' || o.capo === 'velo') {
		for (let i = 0; i < 6; i++) {
			// giri di stoffa, ognuno un po' storto
			const P = [],
				y = 0.036 + i * 0.0155,
				t = (i % 2 ? 1 : -1) * 0.16,
				q = 1 - 0.1 * Math.max(0, i - 3);
			for (let k = 0; k <= 14; k++) {
				const a = (k / 14) * TAU + i;
				P.push(add(C0, [Math.cos(a) * 0.089 * q, y + Math.sin(a + i) * t * 0.09, Math.sin(a) * 0.106 * q]));
			}
			b.loft(P, 0.0175, 0.017, { m: 6, col: cl, cap: false, shape: (u, a) => 1 + 0.12 * Math.sin(u * 60 + a * 2) });
		}
		b.ball(add(C0, [0, 0.086, 0]), [0.07, 0.042, 0.082], { m: 14, col: tela });
		if (o.capo === 'velo')
			for (let i = 0; i < 4; i++) {
				const P = [],
					y = -0.036 - i * 0.026;
				for (let k = 0; k <= 18; k++) {
					const a = (k / 18) * TAU + 1.5;
					P.push(add(C0, [Math.cos(a) * (0.08 - 0.004 * i), y + 0.012 * Math.sin(a * 2 + i), 0.012 + Math.sin(a) * (0.1 - 0.012 * i)]));
				}
				b.loft(P, 0.013, 0.019, { m: 7, col: cl, cap: false });
			}
		b.loft([add(C0, [0.05, 0.03, -0.085]), add(C0, [0.075, -0.05, -0.12]), add(C0, [0.07, -0.17, -0.13]), add(C0, [0.08, -0.29, -0.12])], [0.03, 0.036, 0.042, 0.05], [0.01, 0.009, 0.008, 0.006], { n: 12, m: 8, col: cl, up: [0, 0, 1] });
	} else if (o.capo === 'trecce') {
		b.ball(C0, [0.081, 0.103, 0.097], { m: 20, sm: 2, col: (u, a) => mul(o.capelli, 0.75 + 0.35 * Math.abs(Math.sin(a * 13))), nc: H, R: v => (v[2] > 0.038 && v[1] < 0.066 ? [v[0] * 0.93, v[1], v[2] * 0.6] : v) });
		for (const s of [-1, 1]) {
			const P = [[0.07, 0.0, -0.01], [0.092, -0.06, 0.0], [0.1, -0.15, 0.03], [0.092, -0.26, 0.07], [0.09, -0.36, 0.085]].map(q => add(C0, [q[0] * s, q[1], q[2]]));
			b.loft(P, [0.021, 0.022, 0.02, 0.017, 0.009], undefined, { n: 34, m: 8, sm: 2, col: (u, a) => (Math.abs(u - 0.9) < 0.025 ? TERRA_ : mul(o.capelli, 0.7 + 0.4 * Math.abs(Math.sin(u * 48 + a)))), shape: (u, a) => 1 + 0.26 * Math.sin(u * 48 + a * 1) * (1 - u * 0.4) });
		}
	} else {
		const r = rng(o.sd || 5);
		b.ball(C0, [0.08, 0.103, 0.096], { m: 20, sm: 2, col: mul(o.capelli, 0.8), nc: H, R: v => (v[2] > 0.04 && v[1] < 0.062 ? [v[0] * 0.93, v[1], v[2] * 0.6] : v) });
		for (let i = 0; i < 90; i++) {
			const d = nrm([(r() - 0.5) * 2, r() * 1.2 - 0.2, (r() - 0.5) * 2]);
			if (d[2] > 0.5 && d[1] < 0.55) continue;
			if (d[1] < -0.1 + 0.3 * d[2]) continue;
			const p = add(C0, [d[0] * 0.078, d[1] * 0.101, d[2] * 0.094]),
				l = 0.034 + 0.034 * r(),
				t = nrm(add(d, [(r() - 0.5) * 0.9, (r() - 0.5) * 0.5, (r() - 0.5) * 0.9 - 0.3]));
			b.loft([p, mad(p, t, l * 0.6), add(mad(p, t, l), [0, -0.012, 0])], [0.015, 0.012, 0.001], undefined, { m: 3, sm: 2, cap: false, col: u => mul(o.capelli, 0.7 + 0.6 * u), nc: H });
		}
	}
	return b.geometry();
}
function manoDi(b, W, d, up, sk, s = 1) {
	// palmo e quattro dita, morbide, nella direzione d
	const e = nrm(crs(d, up)),
		q = (a, c, z) => add(W, add(add(mul(d, a * s), mul(e, c * s)), mul(up, z * s)));
	b.loft([q(-0.02, 0, 0), q(0.04, 0, 0), q(0.088, 0, -0.004)], [0.024 * s, 0.04 * s, 0.036 * s], [0.02 * s, 0.016 * s, 0.013 * s], { n: 6, m: 10, up, col: sk, sm: 1 });
	for (let i = 0; i < 4; i++) b.loft([q(0.082, (i - 1.5) * 0.019, -0.002), q(0.118, (i - 1.5) * 0.021, -0.008), q(0.15 - 0.008 * Math.abs(i - 1.2), (i - 1.5) * 0.022, -0.024)], [0.0095 * s, 0.0088 * s, 0.006 * s], undefined, { n: 6, m: 6, up, col: sk, sm: 1 });
	b.loft([q(0.02, 0.036, -0.004), q(0.055, 0.058, -0.012), q(0.082, 0.056, -0.022)], [0.012 * s, 0.0105 * s, 0.007 * s], undefined, { n: 5, m: 6, up, col: sk, sm: 1 });
}
function corpoDi(o) {
	const b = new Nat(),
		{ posa: P, c1, c2, c3 = GREZZO, pelle } = o,
		r = rng(o.sd || 3),
		f1 = r() * 6,
		bande = (u, a) => {
			// tessuto a fasce, piu consumato in basso
			const v = 0.78 + 0.34 * pn(u * 14 + f1, a * 3) + 0.14 * Math.sin(a * 17 + u * 9);
			let c = c1;
			for (const [x, w, k] of o.fasce || [
				[0.12, 0.035, c2],
				[0.2, 0.012, c3],
				[0.62, 0.02, c2]
			])
				if (Math.abs(u - x + 0.008 * Math.sin(a * 5 + f1)) < w) c = k;
			return mul(mix3(c, GREZZO2, 0.35 * sst(0.16, 0, u) + 0.1), v);
		},
		pieghe = (k, n) => (u, a) => 1 + k * (1 - u * 0.6) * Math.sin(a * n + u * 6 + f1 + 1.3 * Math.sin(u * 7 + a * 2)) + 0.022 * Math.sin(a * 17 + u * 12);
	if (P === 'seduta') {
		b.loft(
			[[0, 0, 0.02], [0, 0.07, 0.04], [0, 0.2, 0.05], [0, 0.36, 0.0], [0, 0.54, -0.05], [0, 0.7, -0.06], [0, 0.79, -0.055], [0, 0.85, -0.045]],
			[0.4, 0.42, 0.37, 0.26, 0.205, 0.192, 0.135, 0.06],
			[0.36, 0.39, 0.36, 0.24, 0.16, 0.13, 0.095, 0.058],
			{ n: 24, m: 32, up: [0, 0, 1], col: bande, gl: 0.02, shape: (u, a) => pieghe(0.045, 9)(u, a) * (1 + 0.17 * sst(0.52, 0.12, u) * (Math.exp(-sq((a - 0.95) / 0.42)) + Math.exp(-sq((a - 2.19) / 0.42)))) }
		);
		// lo scialle, sopra
		b.loft([[0, 0.44, -0.05], [0, 0.58, -0.055], [0, 0.72, -0.06], [0, 0.82, -0.05], [0, 0.88, -0.04]], [0.265, 0.24, 0.212, 0.14, 0.072], [0.21, 0.185, 0.152, 0.11, 0.072], {
			n: 12, m: 30, up: [0, 0, 1], cap: false, gl: 0.02, col: (u, a) => mul(u < 0.1 ? c3 : c2, 0.8 + 0.3 * pn(u * 9, a * 4) + 0.12 * Math.sin(a * 19)), shape: (u, a) => (1 + 0.05 * Math.sin(a * 7 + u * 4)) * (1 + 0.07 * (1 - u) * Math.sin(a * 14 + 1)) });
		for (const s of [-1, 1]) {
			const A = o.scalda ? [s * 0.13, 0.5, 0.42] : [s * 0.17, 0.3, 0.33];
			b.loft([[s * 0.205, 0.64, 0], [s * 0.245, 0.46, 0.12], mix3([s * 0.245, 0.46, 0.12], A, 0.6)], [0.062, 0.064, 0.056], undefined, { n: 10, m: 12, up: [0, 0, 1], col: (u, a) => mul(c1, 0.8 + 0.2 * Math.sin(u * 30 + a)), shape: (u, a) => 1 + 0.08 * Math.sin(u * 24 + a * 3) });
			b.loft([mix3([s * 0.245, 0.46, 0.12], A, 0.55), A], [0.034, 0.024], undefined, { n: 4, m: 9, up: [0, 0, 1], col: pelle, sm: 1 });
			manoDi(b, A, nrm(o.scalda ? [-s * 0.12, 0.02, 1] : [-s * 0.35, -0.55, 0.7]), nrm(o.scalda ? [s * 0.1, 1, 0.15] : [0, 0.7, 0.55]), pelle);
		}
	} else if (P === 'accucciata') {
		b.loft([[0, 0, 0], [0, 0.08, 0.02], [0, 0.24, 0.05], [0, 0.4, 0.02], [0, 0.55, -0.02], [0, 0.68, 0], [0, 0.75, 0.02]], [0.24, 0.28, 0.27, 0.22, 0.2, 0.16, 0.055], [0.26, 0.31, 0.3, 0.22, 0.16, 0.12, 0.055], {
			n: 20, m: 26, up: [0, 0, 1], col: bande, gl: 0.02, shape: (u, a) => pieghe(0.05, 8)(u, a) * (1 + 0.16 * sst(0.7, 0.3, u) * (Math.exp(-sq((a - 1.05) / 0.35)) + Math.exp(-sq((a - 2.09) / 0.35)))) });
		for (const s of [-1, 1]) {
			const A = s > 0 ? [0.16, 0.13, 0.52] : [-0.18, 0.36, 0.33];
			b.loft([[s * 0.17, 0.62, 0.02], [s * 0.23, 0.42, 0.16], A], [0.046, 0.034, 0.022], undefined, { n: 10, m: 9, up: [0, 0, 1], col: u => (u < 0.4 ? c1 : pelle), sm: 1 });
			manoDi(b, A, nrm(s > 0 ? [0, -0.75, 0.6] : [0.3, -0.5, 0.7]), [0, 0.6, 0.75], pelle, 0.86);
			b.ball([s * 0.1, 0.035, 0.27], [0.05, 0.036, 0.1], { m: 10, col: pelle, sm: 1 });
		}
	} else {
		const H = 1.42;
		b.loft([[0, 0.1, 0], [0, 0.16, 0], [0, 0.45, 0.01], [0, 0.82, 0], [0, 1.08, 0], [0, 1.27, -0.005], [0, 1.36, -0.01], [0, H, -0.01]], [0.29, 0.3, 0.255, 0.21, 0.205, 0.215, 0.14, 0.06], [0.235, 0.245, 0.205, 0.165, 0.145, 0.135, 0.1, 0.058], {
			n: 26, m: 28, up: [0, 0, 1], col: bande, gl: 0.02, shape: pieghe(0.07, 8) });
		b.loft([[0, 0.86, 0], [0, 1.02, 0], [0, 1.2, 0], [0, 1.33, -0.01], [0, 1.44, -0.01]], [0.285, 0.265, 0.25, 0.17, 0.08], [0.215, 0.195, 0.175, 0.125, 0.082], {
			n: 13, m: 30, up: [0, 0, 1], cap: false, gl: 0.02, col: (u, a) => mul(u < 0.09 ? c3 : c2, 0.8 + 0.3 * pn(u * 9 + 3, a * 4) + 0.1 * Math.sin(a * 21)), shape: (u, a) => (1 + 0.045 * Math.sin(a * 6 + u * 4)) * (1 + 0.09 * (1 - u) * Math.sin(a * 11)) });
		for (const s of [-1, 1]) {
			b.ball([s * 0.095, 0.05, 0.05], [0.055, 0.05, 0.125], { m: 10, col: CUOIO });
			b.loft([[s * 0.09, 0.28, 0], [s * 0.095, 0.08, 0.01]], [0.055, 0.044], undefined, { n: 5, m: 10, up: [0, 0, 1], col: GREZZO2, shape: (u, a) => 1 + 0.06 * Math.sin(u * 40) });
			const A = o.regge === s ? [s * 0.33, 1.1, 0.24] : [s * 0.27, 0.8, 0.09],
				E = o.regge === s ? [s * 0.33, 1.02, 0.02] : [s * 0.285, 1.03, -0.01];
			b.loft([[s * 0.2, 1.3, 0], E, A], [0.062, 0.05, 0.03], undefined, { n: 12, m: 11, up: [0, 0, 1], col: u => (u < 0.62 ? mul(c1, 0.9) : pelle), sm: 1 });
			manoDi(b, A, nrm(o.regge === s ? [0, 0.1, 1] : [0, -1, 0.25]), nrm(o.regge === s ? [-s, 0, 0.1] : [0, 0.2, 1]), pelle);
		}
	}
	return b;
}
function persona(o) {
	const s = o.s || 1,
		[x, z] = o.at,
		y = groundAt(x, z) - 0.03,
		b = corpoDi(o),
		alt = { seduta: 0.86, accucciata: 0.75, 'in piedi': 1.42 }[o.posa],
		av = { seduta: -0.045, accucciata: 0.02, 'in piedi': -0.01 }[o.posa];
	if (o.extra) o.extra(b);
	const m = piazza(b.geometry(), (CAMPO.pelle ??= natMat({ bump: 260 })), { at: [x, y, z], giro: o.yaw, viva: true }),
		t = piazza(testaDi(o.testa), CAMPO.pelle, { at: [0, 0, 0], viva: true });
	m.scale.setScalar(s);
	t.scale.setScalar(s * (o.capoS || 1));
	for (const k of [m, t]) {
		k.geometry.computeBoundingSphere();
		k.userData.G = [k.geometry, lite(k.geometry, 0.058), lite(k.geometry, 0.1)];
	}
	const cil = [x, z, o.posa === 'seduta' ? 0.42 * s : 0.3 * s, y - 1, y + alt * s],
		g = { m, t, x, y, z, s, alt: alt * s, av: av * s, yaw: o.yaw, giro: 0, su: 0, f: x * 3.1 + z, guarda: o.guarda, cil };
	g.casa = [x, z, o.yaw, o.guarda];
	CAMPO.gente.push(g);
	storia.cil.push(cil);
	return g;
}
// la tribu si sposta: una persona cambia posto (null = non e piu qui)
function sposta(g, p) {
	const [x, z, yaw, guarda] = p || [1e6, 1e6, 0, null];
	if (g.x === x && g.z === z) return;
	const y = p ? groundAt(x, z) - 0.03 : 0;
	g.cil[3] += y - g.y;
	g.cil[4] += y - g.y;
	Object.assign(g, { x, y, z, yaw, guarda, giro: 0, su: 0 });
	[g.cil[0], g.cil[1]] = [x, z];
	g.m.position.set(x, y, z);
	g.m.rotation.y = yaw;
}
function stepGente(dt, t) {
	const h = hero.pos;
	for (const g of CAMPO.gente) {
		const d = Math.hypot(h.x - g.x, h.z - g.z),
			q = Math.hypot(cam.position.x - g.x, cam.position.z - g.z),
			l = q < 7 ? 0 : q < 19 ? 1 : 2; // da lontano bastano meno facce, anche per l'ombra
		for (const k of [g.m, g.t]) k.geometry = k.userData.G[l];
		g.m.visible = g.t.visible = Math.min(d, q) < 160;
		if (!g.m.visible) continue;
		// respirano, e quando passi alzano la testa verso di te
		const k = Math.sin(t * 1.5 + g.f);
		g.m.scale.set(g.s * (1 + 0.004 * k), g.s * (1 + 0.006 * k), g.s);
		let ty = 0.1 * Math.sin(t * 0.31 + g.f) + 0.07 * Math.sin(t * 0.83 + g.f * 2),
			tx = 0.05 * Math.sin(t * 0.47 + g.f);
		const v = d < 7 && !game.title ? [h.x, h.y + 1.55, h.z] : g.guarda;
		if (v) {
			ty = clamp(angDiff(g.yaw, Math.atan2(v[0] - g.x, v[2] - g.z)), -1.15, 1.15) + ty * 0.4;
			tx = clamp(-Math.atan2(v[1] - g.y - g.alt - 0.12, Math.hypot(v[0] - g.x, v[2] - g.z)), -0.6, 0.6) + tx;
		}
		g.giro = damp(g.giro, ty, 2.2, dt);
		g.su = damp(g.su, tx, 2.2, dt);
		const c = Math.cos(g.yaw),
			s = Math.sin(g.yaw);
		g.t.position.set(g.x + s * g.av, g.y + g.alt * (1 + 0.006 * k) + 0.012, g.z + c * g.av);
		g.t.rotation.set(g.su, g.yaw + g.giro, 0, 'YXZ');
	}
}

// ---------------------------------------------------------------- la parete dipinta
const PARETE_FS =
	COMMON +
	ROCK_GL +
	`varying vec3 vW,vN;varying vec2 vU;uniform sampler2D uGA,uPi;uniform float uLume;
void main(){
 vec3 n=normalize(vN),V=normalize(uCam-vW);if(!gl_FrontFacing)n=-n;vec3 g0=n;float dist=length(uCam-vW),vis=min(terrVis(vW),shad(vW,n));
 vec3 a=rockAlb(vW,n,dist,1.);a=mix(a,vec3(dot(a,vec3(.34)))*vec3(1.55,1.12,.80),.55)*.80;
 if(vU.x>0.&&vU.x<1.&&vU.y>0.&&vU.y<1.){vec3 p=texture2D(uPi,vU).rgb;
  // il pigmento sta sui rilievi e si consuma nelle crepe
  float gr=dot(texture2D(uRA,vW.zy/2.3).rgb,vec3(.333))*1.8,k=smoothstep(.28,.62,gr+.22)*(.72+.28*nS(vU*90.).r);
  a=mix(a,vec3(.33,.052,.018)*(.75+.5*gr),p.r*k*.94);a=mix(a,vec3(.72,.65,.53)*(.75+.4*gr),p.b*k*.90);a=mix(a,vec3(.026,.021,.020),p.g*k*.93);}
 float sky=max(texture2D(uGA,(vW.xz+${HALF.toFixed(1)})/${SIZE.toFixed(1)}).r,.2),gh=vW.y-gndH(vW.xz),sb=smoothstep(.5,.0,gh-.5*nS(vW.xz*.9+vW.y*.4).r);
 a=mix(a,mix(vec3(.46,.28,.155),vec3(.66,.43,.25),nS(vW.xz*2.).r),sb);n=normalize(mix(n,g0+vec3(0.,.5,0.),sb*.7));
 vec3 c=rockLit(vW,a,n,V,sky*mix(.5,1.,smoothstep(0.,1.2,gh)),vis);c+=a*lights(vW,n)*uLume;
 float T=fogT(vW);gl_FragColor=vec4(outc(c*T+fogc(-V)*(1.-T)),0.);
}`;
function buildParete() {
	const [px, pz] = CAMPO.parete,
		n = nrm([CAMPO.n[0], 0, CAMPO.n[1]]),
		s = [n[2], 0, -n[0]], // da sinistra a destra per chi guarda la parete
		y0 = groundAt(px, pz) - 0.7,
		W = 5.3,
		Hh = 5.6,
		b = new Nat();
	// un masso con la faccia davanti quasi piana
	b.ball([0, 0, 0], 1, {
		m: 60,
		R: v => {
			const k = Math.pow(Math.pow(Math.abs(v[0]), 3.4) + Math.pow(Math.abs(v[1]), 3.4) + Math.pow(Math.abs(v[2]), 3.4), -1 / 3.4),
				q = mul(v, k);
			let z = q[2] * 2.1;
			if (z > 0.95) z = 0.95 + (z - 0.95) * 0.14;
			const w = 1 + 0.07 * pn(q[0] * 2.1 + 3, q[1] * 2.1) + 0.05 * pn(q[0] * 5, q[1] * 5 + q[2] * 3);
			const x = q[0] * W * w * (1 - 0.1 * q[1]),
				y = (q[1] * 0.5 + 0.5) * Hh * (1 + 0.1 * pn(q[0] * 1.7 + 9, 2)) - 0.2;
			z += 0.16 * pn(x * 0.7, y * 0.7 + 4) + 0.07 * pn(x * 2.2 + 5, y * 2.2);
			return [px + s[0] * x + n[0] * z, y0 + y, pz + s[2] * x + n[2] * z];
		},
		col: [0.5, 0.3, 0.2]
	});
	const g = b.geometry(),
		P = g.attributes.position.array,
		U2 = new Float32Array((P.length / 3) * 2),
		LX = 9.4,
		LY = 4.7;
	for (let i = 0; i < P.length / 3; i++) {
		const d = [P[i * 3] - px, 0, P[i * 3 + 2] - pz],
			x = dot(d, s),
			z = dot(d, n);
		U2[i * 2] = z > 0.3 ? x / LX + 0.5 : -5;
		U2[i * 2 + 1] = (P[i * 3 + 1] - y0 - 0.62) / LY;
	}
	g.setAttribute('uv', new THREE.BufferAttribute(U2, 2));
	CAMPO.pi = new Pittura(2560, 1280, 7);
	dipingiParete(CAMPO.pi, []);
	const t = (CAMPO.pt = new THREE.CanvasTexture(CAMPO.pi.c));
	t.anisotropy = 8;
	const m = new THREE.ShaderMaterial({
		vertexShader: 'varying vec3 vW,vN;varying vec2 vU;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normal;vU=uv;gl_Position=projectionMatrix*viewMatrix*w;}',
		fragmentShader: PARETE_FS,
		side: THREE.DoubleSide,
		uniforms: { ...U, uPi: { value: t }, uLume: { value: 0.9 } }
	});
	piazza(g, m, { lod: 0 }); // le coordinate del dipinto non sopportano punti uniti
	// punto della parete e dove mettersi per guardarlo: li usa il racconto
	CAMPO.sullaParete = (u, v, d) => {
		const x = (u - 0.5) * LX,
			y = y0 + 0.62 + (1 - v) * LY;
		return [px + s[0] * x + n[0] * (0.95 + d), y, pz + s[2] * x + n[2] * (0.95 + d)];
	};
	storia.seg.push([px - s[0] * 4.2, pz - s[2] * 4.2, px + s[0] * 4.2, pz + s[2] * 4.2, y0 - 2, y0 + 5, 1.15]);
}
function dipingiCapiti() {
	// una bestia capita, una bestia in piu sulla parete
	for (const k of SIX)
		if (has(k) && !CAMPO.fatti?.includes(k)) {
			(CAMPO.fatti ??= []).push(k);
			dipingiBestia(CAMPO.pi, k);
			CAMPO.pt.needsUpdate = true;
		}
}

// ---------------------------------------------------------------- tende, fuoco, cose trovate
function tenda_(T, B, at, giro, L, W, Hh, uv, col) {
	// galleria di costole di bestia con i teli tirati sopra; aperta sul davanti (+z locale)
	const y = groundAt(...at) - 0.12,
		c = Math.cos(giro),
		s = Math.sin(giro),
		Q = (x, u, z) => [at[0] + x * c + z * s, y + u, at[1] - x * s + z * c],
		arcoT = (v, k) => {
			const a = Math.PI * v;
			return [Math.cos(a) * W * k * (1 + 0.1 * Math.sin(a)), Math.pow(Math.sin(a), 0.75) * Hh * k];
		},
		n = 5;
	for (let i = 0; i < n; i++) {
		const z = lerp(L / 2, -L / 2, i / (n - 1)),
			k = 1 - 0.16 * Math.pow(i / (n - 1), 2),
			P = [];
		for (let j = 0; j <= 12; j++) {
			const [x, u] = arcoT(j / 12, k * 1.015);
			P.push(Q(x, u, z + 0.25 * Math.sin((j / 12) * Math.PI)));
		}
		B.loft(P, 0.065, 0.045, { n: 26, m: 8, up: [0, 0, 1], col: OSSEO, gl: 0.25, shape: (u, a) => 1 + 0.18 * Math.sin(u * Math.PI) + 0.1 * pn(u * 12, a + i) });
		// punte che escono in alto, incrociate
		const top = P[6];
		B.loft([top, add(top, [0.1, 0.35, 0.05]), add(top, [0.28, 0.62, 0.02])], [0.05, 0.035, 0.006], undefined, { n: 6, m: 7, col: OSSEO });
	}
	T.falda(
		(u, v) => {
			const k = 1 - 0.16 * v * v,
				[x, h] = arcoT(0.02 + 0.96 * u, k),
				af = 0.13 * Math.abs(Math.sin(v * Math.PI * (n - 1))) * Math.sin(u * Math.PI),
				m = 0.03 * Math.sin(u * 40 + v * 9);
			return Q(x * (1 - 0.05 * af), h - af + m * 0.6, lerp(L / 2 + 0.35 * Math.sin(u * Math.PI), -L / 2, v) + m);
		},
		40,
		26,
		{ uv, col, v: (u, v) => 0.05 * Math.sin(u * Math.PI) + (v < 0.06 ? 0.14 : 0) }
	);
	// fondo chiuso e due falde raccolte davanti
	T.falda((u, v) => { const [x, h] = arcoT(u, 0.84 * (1 - v)); return Q(x, h, -L / 2 - 0.25 * Math.sin(v * 1.5)); }, 24, 6, { uv: [uv[0], uv[1], uv[0] + 0.3, uv[1] + 0.2], col });
	for (const v of [-1, 1])
		T.falda(
			(u, w) => {
				const h = Hh * 0.86 * (1 - w),
					a = 0.3 + 0.5 * w;
				return Q(v * (W * (0.93 - 0.42 * u * (1 - 0.7 * w)) - 0.05 + 0.08 * Math.sin(w * 8 + u * 5)), h * (1 - 0.12 * u), L / 2 + 0.18 + 0.16 * Math.sin(u * 9) * a);
			},
			10,
			14,
			{ uv: [0.55, 0.1, 0.8, 0.5], col, v: (u, w) => 0.2 * u * w }
		);
	for (const v of [-1, 1]) {
		const a = Q(v * W * 0.98, 0, L / 2),
			e = Q(v * W * 0.98, 0, -L / 2);
		storia.seg.push([a[0], a[2], e[0], e[2], y - 1, y + 2, 0.12]);
	}
	{
		const a = Q(-W * 0.8, 0, -L / 2),
			e = Q(W * 0.8, 0, -L / 2);
		storia.seg.push([a[0], a[2], e[0], e[2], y - 1, y + 2, 0.12]);
	}
	return Q;
}
function corda(B, a, c, giu, r = 0.012) {
	const P = [];
	for (let i = 0; i <= 8; i++) P.push(add(mix3(a, c, i / 8), [0, -giu * Math.sin((i / 8) * Math.PI), 0]));
	B.loft(P, r, undefined, { n: 18, m: 5, col: CORDA });
	return P;
}
function buildFuoco() {
	const [x, z] = CAMPO.fuoco,
		y = groundAt(x, z),
		B = new Fos(),
		r = rng(61);
	for (let i = 0; i < 13; i++) {
		const a = (i / 13) * TAU + r() * 0.2,
			d = 0.62 + 0.07 * r();
		B.blocco([x + Math.cos(a) * d, y + 0.06, z + Math.sin(a) * d], [0.13 + 0.05 * r(), 0.1 + 0.05 * r(), 0.1], [0.24, 0.17, 0.12], { r: 0.07, d: 0.3, amp: 0.05, sd: i });
	}
	for (let i = 0; i < 7; i++) {
		const a = i * 2.3,
			q = [Math.cos(a), 0, Math.sin(a)];
		B.palo([[x + q[0] * 0.42, y + 0.05, z + q[2] * 0.42], [x + q[0] * 0.05, y + 0.42, z + q[2] * 0.05]], [0.05, 0.03], [0.06, 0.04, 0.03], { n: 6, m: 7, ru: 0 });
	}
	posaFossile(B);
	const g = new THREE.PlaneGeometry(1, 1);
	g.translate(0, 0.5, 0);
	const m = new THREE.ShaderMaterial({
		transparent: true,
		depthWrite: false,
		side: THREE.DoubleSide,
		...ADDB,
		uniforms: { ...U, uS: { value: 0 } },
		vertexShader: `varying vec2 vU;varying vec3 vW;uniform float uS;void main(){vU=uv;vec3 c=modelMatrix[3].xyz;vec2 d=normalize(cameraPosition.xz-c.xz+1e-4);vec3 r=vec3(d.y,0.,-d.x);vec2 s=vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz));vW=c+r*position.x*s.x+vec3(0.,position.y*s.y,0.);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
		fragmentShader:
			COMMON +
			`varying vec2 vU;varying vec3 vW;uniform float uS;void main(){float t=uT*1.7+uS;vec2 q=vec2((vU.x-.5)*2.,vU.y);float n=nS(vec2(q.x*2.6+uS,q.y*3.2-t*1.9)).r*.6+nS(vec2(q.x*6.+uS*3.,q.y*6.5-t*3.4)).g*.4;
 float w=(1.-q.y)*(.52+.35*q.y)*1.25,f=smoothstep(w,w*.12,abs(q.x+(n-.5)*.75*q.y))*smoothstep(1.02,.42,q.y+(n-.5)*.95)*smoothstep(0.,.06,q.y);
 vec3 c=mix(vec3(.95,.16,.02),vec3(1.,.62,.13),smoothstep(.15,.7,f));c=mix(c,vec3(1.,.93,.62),smoothstep(.62,1.,f*(1.15-q.y*.8)));float T=fogT(vW);gl_FragColor=vec4(c*f*T*mix(.62,1.05,uNight),f*T*mix(.10,.42,uNight));}`
	});
	CAMPO.fiamme = [];
	for (let i = 0; i < 3; i++) {
		const f = new THREE.Mesh(g, m.clone());
		f.material.uniforms = { ...m.uniforms, uS: { value: i * 7.3 } };
		f.position.set(x + Math.cos(i * 2.1) * 0.13, y + 0.04, z + Math.sin(i * 2.1) * 0.13);
		f.scale.set(0.95 - i * 0.14, 1.35 - i * 0.25, 1);
		f.updateMatrixWorld();
		f.matrixAutoUpdate = false;
		f.renderOrder = 62;
		f.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.6, 0), 2);
		world.scene.add(f);
		CAMPO.fiamme.push(f);
	}
	// un filo di fumo che si vede da lontano: e la strada di casa
	const sg = new THREE.PlaneGeometry(1, 1, 2, 48);
	sg.translate(0, 0.5, 0);
	const fu = new THREE.Mesh(
		sg,
		new THREE.ShaderMaterial({
			transparent: true,
			depthWrite: false,
			side: THREE.DoubleSide,
			...KEEPA,
			uniforms: U,
			// da lontano il fumo si fa piu denso e piu scuro, altrimenti si perde nella foschia: e la strada di casa
			vertexShader: `varying vec2 vU;varying vec3 vW;varying float vL;uniform float uT;void main(){vU=uv;float h=uv.y;vec3 c=modelMatrix[3].xyz;vec2 d=cameraPosition.xz-c.xz+1e-4;vL=smoothstep(18.,120.,length(d));d=normalize(d);vec3 r=vec3(d.y,0.,-d.x);float w=(.22+4.2*pow(h,1.15))*(1.+vL*1.3)+vL*.9;
 c+=vec3(.30,0.,.95)*(h*h*30.)+r*(sin(h*13.-uT*.55)*1.9*sqrt(h)*smoothstep(0.,.12,h)+sin(h*31.-uT*.9)*.55*smoothstep(.02,.2,h)+sin(h*67.-uT*1.5)*.14*smoothstep(.02,.1,h));vW=c+r*position.x*w+vec3(0.,h*46.+.7,0.);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
			fragmentShader:
				COMMON +
				`varying vec2 vU;varying vec3 vW;varying float vL;void main(){float x=(vU.x-.5)*2.,n=nS(vec2(vU.x*2.2+3.,vU.y*13.-uT*.34)).r*.6+nS(vec2(vU.x*5.,vU.y*31.-uT*.7)).g*.4,f=nS(vec2(vU.x*1.6+9.,vU.y*22.-uT*.42)).b;x+=(nS(vec2(4.,vU.y*17.-uT*.4)).r-.5)*.9*smoothstep(.05,.5,vU.y);float a=smoothstep(.95,.05,abs(x)+(n-.5)*1.5)*smoothstep(.95,.25,vU.y)*smoothstep(0.,.05,vU.y)*mix(.50,mix(.13,.30,vL),smoothstep(0.,.6,vU.y))*(.35+1.1*smoothstep(.3,.75,f));a=min(a*(1.+3.2*vL),.80);
 vec3 V=normalize(uCam-vW);vec3 c=mix(vec3(.34,.325,.325),vec3(.085,.082,.095),vL)*(uSunC*(.35+.8*pow(max(dot(-V,uSun),0.),3.))+uAmbA*.7+uAmbS*.45);c=mix(c,vec3(1.,.42,.12)*.5,smoothstep(.06,.0,vU.y)*uNight);float T=mix(fogT(vW),1.,.45*vL);gl_FragColor=vec4(outc(c*T+fogc(-V)*(1.-T)),a);}`
		})
	);
	fu.position.set(x, y, z);
	fu.updateMatrixWorld();
	fu.matrixAutoUpdate = false;
	fu.frustumCulled = false;
	fu.renderOrder = 46;
	CAMPO.fumo = fu;
	world.scene.add(fu);
	// braci: punti che salgono e si spengono
	{
		const n = 34,
			q = new THREE.BufferGeometry(),
			P = new Float32Array(n * 3),
			r = rng(3);
		for (let i = 0; i < n * 3; i++) P[i] = r();
		q.setAttribute('position', new THREE.BufferAttribute(P, 3));
		const m = (CAMPO.braci = new THREE.Points(
			q,
			new THREE.ShaderMaterial({
				transparent: true,
				depthWrite: false,
				...ADDB,
				uniforms: { ...U, uO: { value: new THREE.Vector3(x, y, z) } },
				vertexShader: `uniform float uT,uScr;uniform vec3 uO;varying float vA;void main(){float k=fract(position.x+uT*(.16+.2*position.y)),a=position.z*6.28;vec3 p=uO+vec3(cos(a)*.22+sin(uT*1.7+position.x*30.)*.35*k+k*k*.5,.35+k*(1.8+2.4*position.y),sin(a)*.22+cos(uT*1.3+position.y*30.)*.35*k+k*k*1.4);vA=smoothstep(0.,.08,k)*pow(1.-k,1.4)*(.6+.4*sin(uT*17.+position.x*60.));vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=max(uScr*.012/-v.z,1.2);}`,
				fragmentShader: 'precision highp float;uniform float uNight;varying float vA;void main(){float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.2,r)*vA*mix(.55,1.,uNight);gl_FragColor=vec4(vec3(1.,.45,.10)*a,a*.7);}'
			})
		));
		m.frustumCulled = false;
		m.renderOrder = 63;
		world.scene.add(m);
	}
	CAMPO.luce = { p: [x, y + 0.85, z], c: [1.9, 0.8, 0.24], r: 17, on: 1 };
	world.lights.push(CAMPO.luce);
	storia.cil.push([x, z, 0.7, y - 1, y + 0.8]);
}
function manichino(b, col) {
	// un corpo perfetto e senza volto: per la tribu e l'Antenato
	const G = 0.72;
	for (const s of [-1, 1]) {
		b.loft([[s * 0.09, 0.93, 0], [s * 0.095, 0.7, 0.01], [s * 0.1, 0.5, 0.02], [s * 0.1, 0.3, 0], [s * 0.1, 0.08, -0.01]], [0.092, 0.08, 0.055, 0.056, 0.034], undefined, { n: 18, m: 14, up: [0, 0, 1], col, gl: G });
		b.ball([s * 0.105, 0.045, 0.045], [0.042, 0.042, 0.11], { m: 10, col, gl: G });
	}
	b.loft([[0, 0.86, 0], [0, 0.98, 0], [0, 1.12, 0.005], [0, 1.27, 0.01], [0, 1.38, 0], [0, 1.45, -0.01], [0, 1.53, 0]], [0.13, 0.165, 0.122, 0.165, 0.185, 0.07, 0.05], [0.1, 0.118, 0.085, 0.118, 0.1, 0.06, 0.05], { n: 26, m: 22, up: [0, 0, 1], col, gl: G });
	b.ball([0, 1.66, 0.012], [0.078, 0.118, 0.098], { m: 20, col, gl: G });
	b.ball([-0.195, 1.37, 0], 0.062, { m: 14, col, gl: G });
	b.loft([[-0.2, 1.36, 0], [-0.265, 1.12, 0.02], [-0.3, 0.92, 0.12]], [0.052, 0.042, 0.028], undefined, { n: 14, m: 12, up: [0, 0, 1], col, gl: G });
	manoDi(b, [-0.302, 0.91, 0.125], nrm([-0.1, -0.7, 0.6]), nrm([-1, 0, 0.1]), col, 0.95);
	// dove manca il braccio: il perno di metallo
	b.loft([[0.17, 1.37, 0], [0.215, 1.37, 0]], [0.055, 0.05], undefined, { n: 3, m: 14, up: [0, 1, 0], col: [0.09, 0.085, 0.08], gl: 0.8 });
	b.loft([[0.21, 1.37, 0], [0.245, 1.37, 0]], 0.014, undefined, { n: 3, m: 8, up: [0, 1, 0], col: [0.3, 0.28, 0.25], gl: 0.9 });
}
function buildCampo() {
	const T = new Telo(),
		B = new Nat(),
		F = new Fos(),
		K = new Tech(),
		r = rng(8000),
		Y = (x, z, u = 0) => [x, groundAt(x, z) + u, z];
	CAMPO.tela = new THREE.CanvasTexture(teloCanvas());
	CAMPO.tela.wrapS = CAMPO.tela.wrapT = THREE.RepeatWrapping;
	CAMPO.tela.anisotropy = 8;
	const stoffa = new THREE.ShaderMaterial({ vertexShader: STOFFA_VS, fragmentShader: STOFFA_FS, side: THREE.DoubleSide, uniforms: { ...U, uTx: { value: CAMPO.tela } } });
	tenda_(T, B, [11.6, 609.4], -1.25, 6.4, 2.7, 2.65, [0, 0, 1, 0.75], [0.95, 0.9, 0.84]);
	tenda_(T, B, [-6.2, 623.5], 2.75, 5.6, 2.4, 2.35, [0.2, 0.3, 1.1, 1], [0.92, 0.8, 0.7]);
	tenda_(T, B, [9.6, 624], -2.3, 5, 2.2, 2.2, [0.5, 0.5, 1.4, 1.2], [0.86, 0.88, 0.95]);

	// ---- il totem: un semaforo che nessuno sa leggere, con le corna e le strisce
	const tx = 4.6,
		tz = 602.6,
		ty = groundAt(tx, tz);
	{
		const o = F.ora;
		for (let i = 0; i < 9; i++) F.blocco([Math.cos(i * 2.4) * 0.42, 0.1 + 0.07 * (i % 3), Math.sin(i * 2.4) * 0.42], [0.2, 0.15, 0.17], [0.34, 0.24, 0.17], { r: 0.1, d: 0.3, amp: 0.07, sd: i * 3 });
		semaforo(F, { H: 2.9 });
		F.metti(o, [tx, ty - 0.1, tz], -0.28, [0.03, -0.05]);
	}
	for (const s of [-1, 1]) {
		const a = [tx + s * 0.12, ty + 4, tz];
		B.loft([a, add(a, [s * 0.42, 0.12, 0]), add(a, [s * 0.72, 0.5, 0.05]), add(a, [s * 0.66, 0.98, 0.1])], [0.075, 0.062, 0.04, 0.008], undefined, { n: 18, m: 9, up: [0, 0, 1], col: u => mix3([0.2, 0.15, 0.11], OSSEO, sst(0.1, 0.7, u)), gl: 0.45, shape: (u, g) => 1 + 0.07 * Math.sin(u * 60) });
	}
	for (let i = 0; i < 9; i++) {
		const a = i * 0.7 + 0.2,
			o = [tx + Math.cos(a) * 0.12, ty + 2.62 - 0.07 * i, tz + Math.sin(a) * 0.12],
			l = 0.7 + 0.8 * r();
		T.falda((s, t) => add(o, [Math.cos(a) * 0.1 * t + (s - 0.5) * 0.09, -l * t * 0.82, Math.sin(a) * 0.1 * t + 0.3 * t * t * l]), 1, 9, { uv: [r(), 0.1, r(), 0.3], col: [TERRA_, INDACO2, GREZZO][i % 3].map(v => v * 2.1), v: (s, t) => 0.55 * t * t });
	}
	storia.cil.push([tx, tz, 0.55, ty - 1, ty + 4]);
	// i tre occhi del totem: si accendono uno alla volta con i nuclei
	CAMPO.occhi = [0, 1, 2].map(i => {
		const g = new THREE.CircleGeometry(0.112, 20),
			c = [[1, 0.1, 0.06], [1, 0.62, 0.08], [0.1, 1, 0.42]][i],
			m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uK: { value: 0 }, uC: { value: new THREE.Vector3(...c) } }, vertexShader: 'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform float uK;uniform vec3 uC;void main(){if(uK<.01)discard;float r=length(v)*2.;gl_FragColor=vec4(mix(uC,vec3(1.),smoothstep(.7,.0,r)*.75)*uK,uK*.9);}' }));
		const q = new THREE.Vector3(0, 2.9 + 0.77 - i * 0.35, 0.222).applyEuler(new THREE.Euler(0.03, -0.28, -0.05, 'YXZ'));
		m.position.set(tx + q.x, ty - 0.1 + q.y, tz + q.z);
		m.rotation.set(0.03, -0.28, -0.05, 'YXZ');
		m.updateMatrixWorld();
		m.matrixAutoUpdate = false;
		m.visible = false;
		world.scene.add(m);
		return m;
	});

	// ---- l'Antenato
	const ax = -5.1,
		az = 606.6,
		ay = groundAt(ax, az),
		ag = 0.5;
	{
		const o = F.ora;
		F.blocco([0, 0.16, 0], [0.62, 0.22, 0.5], [0.42, 0.3, 0.2], { r: 0.12, d: 0.4, amp: 0.06 });
		F.blocco([0.03, 0.5, 0], [0.42, 0.16, 0.36], [0.5, 0.38, 0.27], { r: 0.1, d: 0.35, amp: 0.05 });
		F.metti(o, [ax, ay, az], ag);
	}
	const M = new Nat();
	manichino(M, (u, a) => [0.64, 0.6, 0.53]);
	// collana di chiavi e gonnellino
	for (let i = 0; i < 15; i++) {
		const a = -0.2 + (i / 14) * (Math.PI + 0.4),
			p = [Math.cos(a) * 0.115, 1.4 - 0.13 * Math.sin(a), 0.03 + Math.sin(a) * 0.1];
		M.loft([p, add(p, [0.004 * (i - 7), -0.075, 0.012])], [0.007, 0.0045], undefined, { n: 4, m: 5, up: [0, 0, 1], col: [0.42, 0.34, 0.16], gl: 0.9 });
		M.ball(add(p, [0, 0.006, 0]), [0.017, 0.017, 0.005], { m: 8, col: [0.45, 0.36, 0.17], gl: 0.9 });
	}
	M.loft([[0, 0.62, 0], [0, 0.8, 0], [0, 1.0, 0]], [0.235, 0.205, 0.172], [0.17, 0.15, 0.13], { n: 14, m: 34, up: [0, 0, 1], cap: false, col: (u, a) => mul(Math.sin(u * 40) > 0.5 ? GREZZO : TERRA_, 0.75 + 0.3 * Math.abs(Math.sin(a * 11))), shape: (u, a) => 1 + 0.07 * (1 - u) * Math.sin(a * 11) });
	piazza(M.geometry(), natMat({ bump: 420 }), { at: [ax, ay + 0.62, az], giro: ag });
	storia.cil.push([ax, az, 0.6, ay - 1, ay + 2.4]);
	CAMPO.antenato = [ax, ay + 2, az];

	// ---- il carrello su due sci: la tribu si sposta cosi
	{
		const o = B.p.length / 3,
			g = [0.36, 0.33, 0.29],
			tb = (a, c, q = 0.011) => B.loft([a, mix3(a, c, 0.5), c], q, undefined, { m: 5, col: g, gl: 0.7 });
		const x0 = 0.28,
			z0 = 0.45,
			y0 = 0.55,
			y1 = 1.02;
		for (const y of [y0, y1]) {
			tb([-x0, y, -z0], [x0, y, -z0], 0.014);
			tb([-x0, y, z0], [x0, y, z0], 0.014);
			tb([-x0, y, -z0], [-x0, y, z0], 0.014);
			tb([x0, y, -z0], [x0, y, z0], 0.014);
		}
		for (let i = 0; i <= 8; i++) {
			const z = lerp(-z0, z0, i / 8);
			tb([-x0, y0, z], [-x0, y1, z], 0.006);
			tb([x0, y0, z], [x0, y1, z], 0.006);
			tb([-x0, y0, z], [x0, y0, z], 0.006);
		}
		for (let i = 1; i < 6; i++) {
			const x = lerp(-x0, x0, i / 6);
			tb([x, y0, z0], [x, y1, z0], 0.006);
			tb([x, y0, -z0], [x, y1, -z0], 0.006);
		}
		tb([-x0, y1, -z0], [-x0, 1.12, -0.68], 0.014);
		tb([x0, y1, -z0], [x0, 1.12, -0.68], 0.014);
		tb([-x0, 1.12, -0.68], [x0, 1.12, -0.68], 0.018);
		for (const s of [-1, 1]) {
			tb([s * x0, y0, z0 * 0.8], [s * 0.34, 0.1, z0 * 0.9], 0.016);
			tb([s * x0, y0, -z0 * 0.8], [s * 0.34, 0.1, -z0 * 0.9], 0.016);
			B.loft([[s * 0.34, 0.06, -0.85], [s * 0.34, 0.05, 0], [s * 0.34, 0.06, 0.75], [s * 0.34, 0.15, 1.05], [s * 0.34, 0.34, 1.22]], 0.055, 0.016, { n: 20, m: 8, up: [0, 1, 0], col: OSSEO, gl: 0.3 });
		}
		// carico: otri, coperte arrotolate, un casco per ciotola
		B.ball([-0.1, 0.74, 0.2], [0.17, 0.2, 0.18], { m: 14, col: CUOIO, gl: 0.3, R: v => [v[0], v[1] + 0.03 * Math.sin(v[0] * 20), v[2]] });
		B.ball([0.12, 0.73, -0.02], [0.14, 0.18, 0.15], { m: 14, col: mul(CUOIO, 1.5), gl: 0.3 });
		for (let i = 0; i < 3; i++) B.loft([[-0.27, 1.06 + 0.05 * i, -0.28 + 0.13 * i], [0.27, 1.06 + 0.05 * i, -0.28 + 0.13 * i]], 0.085, undefined, { n: 10, m: 14, up: [0, 1, 0], col: (u, a) => mul([TERRA_, INDACO2, GREZZO][i], 0.7 + 0.4 * Math.abs(Math.sin(a * 3 + u * 30))), shape: (u, a) => 1 + 0.06 * Math.sin(a * 3) });
		const at = Y(6.9, 615.4),
			m = new THREE.Matrix4().makeRotationY(0.9).setPosition(...at),
			v = new THREE.Vector3();
		for (let i = o * 3; i < B.p.length; i += 3) {
			v.set(B.p[i], B.p[i + 1], B.p[i + 2]).applyMatrix4(m);
			B.p[i] = v.x;
			B.p[i + 1] = v.y;
			B.p[i + 2] = v.z;
		}
		storia.cil.push([at[0], at[2], 0.62, at[1] - 1, at[1] + 1.2]);
	}

	// ---- il filo degli specchi neri: suonano piano quando tira vento
	{
		const a = Y(-1.6, 603.2, 2.5),
			c = Y(1.7, 602.2, 2.45);
		for (const p of [a, c]) B.loft([[p[0], p[1] - 2.7, p[2]], [p[0] + 0.05, p[1] - 1.2, p[2]], [p[0], p[1] + 0.2, p[2]]], [0.045, 0.04, 0.03], undefined, { n: 10, m: 7, col: [0.3, 0.2, 0.12], shape: (u, g) => 1 + 0.12 * pn(u * 9, g) });
		const P = corda(B, a, c, 0.24);
		CAMPO.specchi = [];
		const g = new THREE.BoxGeometry(0.078, 0.158, 0.009),
			n = g.attributes.position.count,
			C = new Uint8Array(n * 4);
		for (let i = 0; i < n; i++) C.set([38, 40, 46, 255], i * 4);
		g.setAttribute('aC', new THREE.BufferAttribute(C, 4, true));
		g.setAttribute('aU', new THREE.BufferAttribute(new Float32Array(n * 2).fill(2.9), 2));
		for (let i = 0; i < 9; i++) {
			const p = interp3(P, (i + 0.6) / 9.2),
				l = 0.22 + 0.42 * r(),
				m = new THREE.Mesh(g, (CAMPO.vetroN ??= specchioMat()));
			B.loft([p, [p[0], p[1] - l, p[2]]], 0.0035, undefined, { n: 3, m: 4, col: CORDA });
			m.position.set(p[0], p[1] - l - 0.08, p[2]);
			m.userData = { f: i * 1.7, cast: true };
			world.scene.add(m);
			CAMPO.specchi.push(m);
		}
		storia.cil.push([a[0], a[2], 0.12, a[1] - 3, a[1]], [c[0], c[2], 0.12, c[1] - 3, c[1]]);
	}

	// ---- stendipanni: pelli e teli ad asciugare, tra la tenda e la parete
	{
		const a = Y(-9.5, 619.6, 1.9),
			c = Y(-3.4, 618.6, 1.95);
		for (const p of [a, c]) B.loft([[p[0], p[1] - 2.2, p[2]], [p[0], p[1] + 0.1, p[2]]], [0.05, 0.035], undefined, { n: 8, m: 7, col: [0.28, 0.18, 0.11] });
		const P = corda(B, a, c, 0.2);
		for (let i = 0; i < 4; i++) {
			const u0 = 0.06 + i * 0.235,
				w = 0.18,
				l = 0.95 + 0.4 * r();
			T.falda((s, t) => add(interp3(P, u0 + s * w), [0, -l * t, 0.05 * Math.sin(s * 9 + i) * t + 0.1 * t]), 9, 12, { uv: [[0.27, 0.14, 0.47, 0.44], [0.01, 0.2, 0.19, 0.37], [0.82, 0.05, 0.99, 0.37], [0.01, 0.68, 0.22, 0.98]][i], col: [1, 0.97, 0.9], v: (s, t) => 0.5 * t * t });
		}
	}
	// ---- un pannello di un'altra epoca usato come tavolo, cerchioni per piatti
	{
		const [x, y, z] = Y(8.3, 604.9);
		K.slab(rect(-0.95, -0.55, 0.95, 0.55), [x, y + 0.46, z], nrm([0.9, 0.02, 0.4]), nrm([-0.4, 0, 0.9]), [0, 1, 0], 0.09, [0.05, 0.13, 0.2], NOEM, 0.05);
		for (const [a, c] of [[-0.75, -0.4], [0.75, -0.4], [0.75, 0.4], [-0.75, 0.4]]) F.blocco([x + a * 0.9 - c * 0.4, y + 0.18, z + a * 0.4 + c * 0.9], [0.15, 0.24, 0.13], [0.4, 0.3, 0.2], { r: 0.08, d: 0.3, amp: 0.05, sd: a * 9 + c });
		for (let i = 0; i < 4; i++) {
			const q = [x - 0.55 + i * 0.37, y + 0.52, z + 0.16 * (i % 2 ? 1 : -1) + (i - 1.5) * 0.16];
			B.loft([q, add(q, [0, 0.035, 0]), add(q, [0, 0.05, 0])], [0.12, 0.16, 0.17], undefined, { n: 5, m: 18, up: [0, 0, 1], cap: false, col: [0.42, 0.4, 0.37], gl: 0.85 });
			B.ball(add(q, [0, 0.03, 0]), [0.11, 0.035, 0.11], { m: 12, col: [[0.3, 0.14, 0.05], [0.42, 0.3, 0.12], [0.2, 0.22, 0.08], [0.36, 0.08, 0.05]][i], gl: 0.1 });
		}
		storia.cil.push([x, z, 0.85, y - 1, y + 0.6]);
	}
	// ---- giare, ceste, una ruota, il cranio di una bestia
	for (const [x, z, s, c] of [
		[2.9, 618.2, 0.26, [0.36, 0.16, 0.08]],
		[3.5, 618.7, 0.2, [0.42, 0.21, 0.11]],
		[-7.4, 617.2, 0.24, [0.3, 0.14, 0.08]],
		[8.6, 607.6, 0.22, [0.38, 0.18, 0.09]]
	]) {
		const p = Y(x, z);
		B.loft([p, add(p, [0, s * 0.5, 0]), add(p, [0, s * 1.4, 0]), add(p, [0, s * 2, 0]), add(p, [0, s * 2.3, 0])], [s * 0.6, s, s * 1.02, s * 0.5, s * 0.58], undefined, { n: 18, m: 20, up: [0, 0, 1], col: (u, a) => (Math.abs(u - 0.55 + 0.025 * Math.sin(a * 8)) < 0.035 ? GESSO_ : mul(c, 0.85 + 0.25 * pn(u * 6, a))), gl: 0.18, cap: false });
		storia.cil.push([x, z, s, p[1] - 1, p[1] + s * 2]);
	}

	// ---- le persone
	const [fx, fz] = CAMPO.fuoco,
		verso = (x, z) => Math.atan2(fx - x, fz - z),
		gfy = groundAt(fx, fz) + 0.6;
	persona({ posa: 'seduta', at: [-2.5, 612.7], yaw: verso(-2.5, 612.7) + 0.12, c1: TERRA2, c2: INDACO, c3: GESSO_, pelle: CARN[0], scalda: true, sd: 4, testa: { pelle: CARN[0], segni: 'banda', capo: 'trecce', capelli: [0.62, 0.58, 0.52], vecchia: true }, guarda: [0.6, gfy + 0.2, 616] });
	persona({ posa: 'seduta', at: [0.5, 612.1], yaw: verso(0.5, 612.1), c1: GREZZO2, c2: TERRA_, pelle: CARN[2], sd: 9, testa: { pelle: CARN[2], segni: 'righe', capo: 'velo', tela: INDACO2, tela2: INDACO }, guarda: [-2.5, gfy + 0.4, 612.7] });
	persona({ posa: 'accucciata', s: 0.74, capoS: 1.18, at: [-1.9, 615.7], yaw: verso(-1.9, 615.7) + 0.2, c1: GREZZO, c2: TERRA_, pelle: CARN[1], sd: 12, testa: { pelle: CARN[1], segni: 'mezza', capo: 'corti', capelli: [0.045, 0.028, 0.02], sd: 4 }, guarda: [-2.5, gfy + 0.4, 612.7] });
	persona({ posa: 'accucciata', s: 0.66, capoS: 1.22, at: [1.0, 615.1], yaw: verso(1.0, 615.1), c1: INDACO2, c2: GREZZO, pelle: CARN[3], sd: 21, testa: { pelle: CARN[3], segni: 'punti', capo: 'corti', capelli: [0.12, 0.055, 0.03], sd: 8 }, guarda: [-2.5, gfy + 0.4, 612.7] });
	persona({
		posa: 'in piedi', at: [-1.7, 599.6], yaw: Math.PI + 0.25, c1: INDACO, c2: TERRA_, pelle: CARN[2], regge: -1, sd: 31,
		testa: { pelle: CARN[2], segni: 'banda', capo: 'velo', tela: TERRA_, tela2: TERRA2 },
		extra: b => {
			// lancia: un'asta con una scheggia di bestia, e per scudo un cartello
			b.loft([[-0.33, 0, 0.27], [-0.33, 1.1, 0.27], [-0.335, 2.25, 0.27]], 0.017, undefined, { n: 12, m: 7, up: [0, 0, 1], col: [0.26, 0.16, 0.09] });
			b.loft([[-0.335, 2.2, 0.27], [-0.335, 2.36, 0.27], [-0.335, 2.62, 0.27]], [0.02, 0.045, 0.002], [0.012, 0.012, 0.002], { n: 8, m: 8, up: [0, 0, 1], col: [0.16, 0.13, 0.12], gl: 0.9 });
			b.loft([[0, 1.02, -0.235], [0, 1.02, -0.25]], 0.33, undefined, { n: 2, m: 8, up: [0, 1, 0], col: [0.33, 0.06, 0.045], gl: 0.4 });
			b.loft([[0, 1.02, -0.25], [0, 1.02, -0.256]], 0.29, undefined, { n: 2, m: 8, up: [0, 1, 0], col: [0.4, 0.075, 0.055], gl: 0.4 });
		}
	});
	persona({ posa: 'in piedi', s: 0.96, at: [7.6, 611.2], yaw: -1.9, c1: TERRA_, c2: GREZZO, c3: INDACO2, pelle: CARN[0], sd: 41, testa: { pelle: CARN[0], segni: 'righe', capo: 'turbante', tela: GREZZO, tela2: GREZZO2 }, guarda: [fx, gfy + 0.4, fz] });
	persona({
		posa: 'in piedi', s: 0.62, capoS: 1.3, at: [5.2, 616.6], yaw: 2.5, c1: GREZZO, c2: INDACO2, pelle: CARN[1], regge: 1, sd: 51,
		testa: { pelle: CARN[1], segni: 'punti', capo: 'corti', capelli: [0.05, 0.03, 0.022], sd: 15 },
		extra: b => {
			// un'ala che si chiude: un ombrello con mezza stoffa
			const c = [0.33, 0, 0.27];
			b.loft([add(c, [0, 0.75, 0]), add(c, [0, 2.1, 0])], 0.014, undefined, { n: 6, m: 6, up: [0, 0, 1], col: [0.14, 0.13, 0.13], gl: 0.8 });
			for (let i = 0; i < 8; i++) {
				const a = (i / 8) * TAU,
					e = add(c, [Math.cos(a) * 0.78, 1.78, Math.sin(a) * 0.78]),
					t = add(c, [0, 2.06, 0]),
					h = add(mix3(t, e, 0.5), [0, 0.1, 0]);
				b.loft([t, h, e], 0.007, undefined, { n: 8, m: 5, col: [0.2, 0.19, 0.18], gl: 0.8 });
			}
		}
	});
	{
		const p = CAMPO.gente[CAMPO.gente.length - 1],
			c = [0.33 * 0.62, 0, 0.27 * 0.62],
			q = Math.cos(p.yaw),
			s_ = Math.sin(p.yaw),
			W = v => [p.x + (v[0] * q + v[2] * s_), p.y + v[1], p.z + (-v[0] * s_ + v[2] * q)];
		for (let i = 0; i < 8; i++) {
			if (i === 2 || i === 5) continue; // due spicchi li ha presi il vento
			const a0 = (i / 8) * TAU,
				a1 = ((i + 1) / 8) * TAU;
			T.falda((u, t) => {
				const a = lerp(a0, a1, u),
					k = 0.78 * t * (1 - 0.08 * Math.sin(u * Math.PI) * t);
				return W([c[0] + Math.cos(a) * k * 0.62, (2.06 - 0.28 * t * t + 0.05 * Math.sin(t * 3)) * 0.62, c[2] + Math.sin(a) * k * 0.62]);
			}, 4, 5, { uv: [0.6, 0.1, 0.7, 0.2], col: [0.6, 0.12, 0.1], v: (u, t) => 0.06 * t });
		}
	}

	CAMPO.stoffa = stoffa;
	piazza(T.geo(), stoffa);
	piazza(B.geometry(), (CAMPO.legno = natMat({ bump: 140 })));
	piazza(K.geometry(), toonMat({ col: 0, line: 0.012, det: 1.2 }));
	posaFossile(F);
}
const specchioMat = () =>
	new THREE.ShaderMaterial({
		uniforms: U,
		vertexShader: 'varying vec3 vW,vN;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}',
		fragmentShader:
			COMMON +
			`varying vec3 vW,vN;void main(){vec3 n=normalize(vN),V=normalize(uCam-vW),R=reflect(-V,n);vec3 s=mix(fogc(R),uAmbS*.8+uAmbA*.5,smoothstep(0.,.5,R.y));s=mix(vec3(.30,.19,.11)*uSunC*.5,s,smoothstep(-.06,.06,R.y));vec3 c=vec3(.012,.013,.017)+s*(.22+.6*pow(1.-max(dot(n,V),0.),3.))+uSunC*pow(max(dot(R,uSun),0.),220.)*14.;gl_FragColor=vec4(outc(c),clamp(pow(max(dot(R,uSun),0.),220.),0.,1.)*.5);}`
	});
function stepCampo(dt, t) {
	const f = CAMPO.luce,
		n = U.uNight.value,
		buio = Math.max(n, sst(8, -2, clock.el)),
		d = Math.hypot(hero.pos.x - CAMPO.x, hero.pos.z - CAMPO.z);
	// il fuoco: di giorno e poca cosa, di notte tiene insieme il campo
	f.on = lerp(0.34, 1, buio) * (0.86 + 0.1 * Math.sin(t * 9.1) + 0.07 * Math.sin(t * 14.7 + 1) + 0.05 * Math.sin(t * 23.3));
	f.p[0] = CAMPO.fuoco[0] + 0.05 * Math.sin(t * 7.3);
	f.p[2] = CAMPO.fuoco[1] + 0.05 * Math.cos(t * 6.1);
	if (d < 160) {
		for (const m of CAMPO.specchi) {
			m.rotation.y = m.userData.f + 1.4 * Math.sin(t * 0.7 + m.userData.f) + 0.5 * Math.sin(t * 1.9 + m.userData.f * 2);
			m.rotation.z = 0.08 * Math.sin(t * 1.3 + m.userData.f);
		}
CAMPO.braci.visible = d < 90;
	}
	stepGente(dt, t);
	const nu = items.filter(i => i.t === 'nucleo' && i.got).length;
	CAMPO.occhi.forEach((m, i) => {
		const g = nu >= [1, 5, 11][2 - i] ? 1 : 0, // prima il verde, in basso
			u = m.material.uniforms.uK;
		u.value = damp(u.value, g * (0.85 + 0.15 * Math.sin(t * 2 + i)), 2, dt);
		m.visible = u.value > 0.01;
	});
	if (SIX.some(k => has(k) && !CAMPO.fatti?.includes(k))) dipingiCapiti();
}
storia.prima.push(buildParete, buildFuoco, buildCampo);
storia.passo.push(stepCampo);
