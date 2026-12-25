'use strict';
// La natura evoluta: piante mezze vere e mezze macchina. Di giorno bevono il sole, di notte lo restituiscono.
// Il virus scorre sotto la sabbia da un palazzo all'altro (le vene): dove passa, il deserto fiorisce.

const storia = { prima: [], dopo: [], passo: [], ombre: new THREE.Scene(), t: 0, cil: [], seg: [], vuoti: [], tutti: [], spenta: false }; // quello che la storia aggiunge al mondo
storia.pronta = new Promise(r => (storia.via = r)); // il mondo aspetta che tutti i ganci (storia.js) siano al loro posto
{
	const terra = buildGround,
		carta = f => new Promise((ok, no) => new THREE.TextureLoader().load('data/' + f + '.webp', ok, undefined, no)),
		foglie = Promise.all([carta('foglie'), carta('foglie_segni'), carta('scorze')]);
	buildGround = async (tick, rocks) => {
		const [t] = await Promise.all([new Promise((ok, no) => new THREE.TextureLoader().load('data/virus.jpg', ok, undefined, no)), storia.pronta]);
		t.flipY = false;
		t.wrapS = t.wrapT = THREE.RepeatWrapping;
		t.anisotropy = 8;
		U.uVI.value = t;
		const [fo, fd, sz] = await foglie;
		for (const c of [fo, fd]) {
			c.flipY = false;
			c.anisotropy = 4;
			c.needsUpdate = true;
		}
		U.uFo.value = fo;
		U.uFd.value = fd;
		U.uSz.value = strati(sz.image, 512, 3, 2);
		await terra(tick, rocks);
	};
}
U.uSto = { value: 1 }; // 1 con la storia, 0 com'era prima
U.uVI = { value: null }; // il segno del virus: altezza (r) e pendenza (g, b) del labirinto
U.uFo = { value: null }; // foglie dipinte: colore e contorno
U.uFd = { value: null }; // e i loro segni: piste di rame, celle solari, luce che attraversa
U.uSz = { value: null }; // sei cortecce: altezza, chiaro e scuro, tinta
// una carta divisa in riquadri diventa una pila di strati, ognuno si ripete per conto suo
function strati(img, S, nx, ny) {
	const c = document.createElement('canvas'),
		D = new Uint8Array(S * S * 4 * nx * ny);
	c.width = S * nx;
	c.height = S * ny;
	const g = c.getContext('2d', { willReadFrequently: true });
	g.drawImage(img, 0, 0);
	for (let k = 0; k < nx * ny; k++) D.set(g.getImageData((k % nx) * S, ((k / nx) | 0) * S, S, S).data, k * S * S * 4);
	const t = new THREE.DataTexture2DArray(D, S, S, nx * ny);
	t.format = THREE.RGBAFormat;
	t.type = THREE.UnsignedByteType;
	t.wrapS = t.wrapT = THREE.RepeatWrapping;
	t.minFilter = THREE.LinearMipmapLinearFilter;
	t.magFilter = THREE.LinearFilter;
	t.generateMipmaps = true;
	t.anisotropy = 8;
	t.needsUpdate = true;
	return t;
}
U.uVM = { value: null }; // le vene: quanto il virus affiora in ogni punto del deserto

// ---------------------------------------------------------------- forme ibride
// tipo di ogni vertice: 0 natura, 1 tecnologia a facce, 2 cella solare, 3 petalo col labirinto, 4 cavo, 5 fiore ritagliato, 6 foglia vera ritagliata, 7 fronda (un ramo dipinto, scelto a caso), 8 carta: un ramo preciso delle sedici caselle di data/foglie.webp
class Ibr {
	constructor() {
		for (const k of ['p', 'n', 'c', 'q', 'e', 'a', 'i']) this[k] = [];
	}
	get m() {
		return this.p.length / 3;
	}
	v(p, n, col, k, q, e, a, sw = 0) {
		this.p.push(p[0], p[1], p[2]);
		this.n.push(n[0], n[1], n[2], sw);
		this.c.push(col[0], col[1], col[2], k);
		this.q.push(...(q || [0, 0, 1, 1]));
		this.e.push(...(e || NOEM));
		this.a.push(...(a || [0, 0, 0, 0]));
	}
	// tubo liscio lungo un percorso. r e col possono dipendere da u (0 alla base, 1 in punta)
	stelo(P, r, m, col, o = {}) {
		// o.sc: scorza (1 crepe, 2 scaglie di palma, 3 baobab, 4 pelle grassa, 5 anelli, 6 legno contorto); o.inf quanto rame riempie le crepe (0..1), o.sng se e sangue
		const n = P.length,
			b = this.m,
			M = o.sc ? m + 1 : m,
			f = (g, u) => (typeof g === 'function' ? g(u) : Array.isArray(g) && typeof g[0] === 'number' && g.length !== 3 ? interp(g, u) : g),
			R = u => (typeof r === 'function' ? r(u) : Array.isArray(r) ? interp(r, u) : r),
			giri = o.sc ? Math.max(1, Math.round((TAU * R(0.3)) / (o.tl || [0, 1, 1.05, 2.2, 0.62, 1.25, 1.15][o.sc]))) : 0; // quante volte la corteccia sta nel giro
		let S = null,
			l = 0;
		for (let i = 0; i < n; i++) {
			const T = nrm(sub(P[Math.min(i + 1, n - 1)], P[Math.max(i - 1, 0)]));
			S = S ? nrm(mad(S, T, -dot(S, T))) : nrm(crs(T, Math.abs(T[1]) > 0.94 ? [1, 0, 0] : [0, 1, 0]));
			const t = crs(S, T),
				u = i / (n - 1),
				q = R(u),
				sw = o.sw ? o.sw(u) : 0;
			if (i) l += len(sub(P[i], P[i - 1])) * (giri ? giri / (TAU * (q + R((i - 1) / (n - 1))) * 0.5) : 1);
			for (let j = 0; j < M; j++) {
				const g = (j / m) * TAU,
					d = add(mul(S, Math.cos(g)), mul(t, Math.sin(g))),
					k = o.forma ? o.forma(u, g) : 1;
				this.v(mad(P[i], d, q * k), d, o.tinta ? o.tinta(u, g) : f(col, u), o.k || 0, [l * (o.giri || 1) + (o.sc ? o.da || 0 : 0), (j / m) * (giri || 1), o.sc ? q * k : u, o.sc || 0], o.inf ? [clamp(o.inf(u, g, P[i], d), 0, 1), o.sng ? 1 : 0, 0, 0] : o.e ? o.e(u) : null, null, sw);
			}
		}
		for (let i = 0; i < n - 1; i++)
			for (let j = 0; j < m; j++) {
				const a = b + i * M + j,
					c = b + i * M + ((j + 1) % M);
				this.i.push(a, c, c + M, a, c + M, a + M);
			}
		if (!o.sc) return;
		// le cortecce hanno gobbe e solchi: la luce deve seguirli
		const V = (i, j) => {
			const k = (b + i * M + ((j + m) % m)) * 3;
			return [this.p[k], this.p[k + 1], this.p[k + 2]];
		};
		for (let i = 0; i < n; i++)
			for (let j = 0; j < M; j++) {
				const t = sub(V(i, j + 1), V(i, j - 1 + m)),
					y = sub(V(Math.min(i + 1, n - 1), j), V(Math.max(i - 1, 0), j)),
					N = crs(t, y),
					k = (b + i * M + j) * 4,
					q = [this.n[k], this.n[k + 1], this.n[k + 2]],
					h = len(N);
				if (h < 1e-9) continue;
				const z = nrm(add(mul(N, (dot(N, q) < 0 ? -1 : 1) / h), mul(q, 0.25)));
				for (let e = 0; e < 3; e++) this.n[k + e] = z[e];
			}
	}
	// pezzi di macchina gia costruiti con Ferro o Tech: stesse facce, stesso inchiostro
	ferro(t, sw = 0) {
		const o = this.m,
			n = t.p.length / 3;
		for (let i = 0; i < n; i++)
			this.v(t.p.slice(i * 3, i * 3 + 3), t.n.slice(i * 3, i * 3 + 3), t.c.slice(i * 3, i * 3 + 3), 1, t.q.slice(i * 4, i * 4 + 4), t.e.slice(i * 4, i * 4 + 4), null, sw);
		for (const k of t.i) this.i.push(o + k);
	}
	// un ramo dipinto: c centro, x e y mezzi lati (y verso la punta), casella della carta
	ramo(c, x, y, casella, col = [1, 1, 1], sw = 0, N) {
		const o = this.m,
			n = N || nrm(crs(x, y)),
			w = 2 * len(x),
			h = 2 * len(y),
			e = [(casella * 12) / 255, 0, 0, 0];
		for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) this.v(add(c, add(mul(x, i), mul(y, j))), n, col, 8, [((i + 1) * w) / 2, ((j + 1) * h) / 2, w, h], e, null, typeof sw === 'function' ? sw(j) : sw);
		this.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
	}
	// foglia lunga su due caselle (8 palma, 10 viaggiatore), piegata lungo il percorso P; s direzione del fianco
	lunga(P, s, h, casella, col = [1, 1, 1], sw = () => 0, o = {}) {
		const n = P.length,
			b = this.m,
			e = [(casella * 12) / 255, 0, 0, 0],
			W = 2 * h * 2;
		for (let i = 0; i < n; i++) {
			const T = nrm(sub(P[Math.min(i + 1, n - 1)], P[Math.max(i - 1, 0)])),
				S = nrm(mad(s, T, -dot(s, T))),
				N = nrm(crs(S, T)),
				u = i / (n - 1);
			for (const k of [-1, 0, 1]) this.v(mad(mad(P[i], S, k * h), N, k ? -h * (o.cavo ?? 0.18) : 0), nrm(mad(N, S, k * 0.35)), col, 8, [u * W, (k + 1) * h, W, 2 * h], e, null, sw(u));
		}
		for (let i = 0; i < n - 1; i++)
			for (let k = 0; k < 2; k++) {
				const a = b + i * 3 + k;
				this.i.push(a, a + 1, a + 4, a, a + 4, a + 3);
			}
	}
	// lama: foglia vera, piegata al centro. P percorso, w mezza larghezza, up normale
	lama(P, w, col, o = {}) {
		const n = P.length,
			b = this.m;
		for (let i = 0; i < n; i++) {
			const T = nrm(sub(P[Math.min(i + 1, n - 1)], P[Math.max(i - 1, 0)])),
				s = nrm(crs(T, o.up || [0, 1, 0])),
				N = crs(s, T),
				u = i / (n - 1),
				h = typeof w === 'function' ? w(u) : interp(w, u);
			for (const k of [-1, 0, 1])
				this.v(
					mad(mad(P[i], s, k * h), N, k ? 0 : -h * (o.cavo ?? 0.35)),
					nrm(mad(N, s, -k * 0.5)),
					typeof col === 'function' ? col(u, k) : col,
					0,
					[u, k, 0, 0],
					null,
					null,
					o.sw ? o.sw(u) : 0
				);
		}
		for (let i = 0; i < n - 1; i++)
			for (let k = 0; k < 2; k++) {
				const a = b + i * 3 + k;
				this.i.push(a, a + 1, a + 4, a, a + 4, a + 3);
			}
	}
	// faccia piana di quattro punti, con inchiostro sui bordi
	quad(a, b, c, d, col, k = 1, e, sw = 0) {
		const n = nrm(crs(sub(c, a), sub(d, b))),
			u = len(sub(b, a)),
			w = len(sub(d, a)),
			o = this.m;
		[
			[a, 0, 0],
			[b, u, 0],
			[c, u, w],
			[d, 0, w]
		].forEach(([p, x, y]) => this.v(p, n, col, k, [x, y, u, w], e, null, sw));
		this.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
	}
	// pannello che segue la luce: centro c, mezzi lati w e h
	pan(c, w, h, col, k = 2, e, sw = 0) {
		const o = this.m;
		for (const [x, y] of [
			[-w, -h],
			[w, -h],
			[w, h],
			[-w, h]
		])
			this.v([x, y, 0], [0, 0, 1], col, k, [x + w, y + h, 2 * w, 2 * h], e, [...c, 1], sw);
		this.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
	}
	// corolla di petali che si apre di notte (quando = 2) o di giorno (3). c centro, n petali, L lunghezza, W mezza larghezza, alza inclinazione da aperta
	corolla(c, n, L, W, col, e, o = {}) {
		for (let i = 0; i < n; i++) {
			const g = (i / n) * TAU + (o.giro || 0),
				d = [Math.cos(g), 0, Math.sin(g)],
				s = [-d[2], 0, d[0]],
				b = this.m,
				al = o.alza ?? 0.35;
			for (let j = 0; j < 4; j++) {
				const u = j / 3,
					r = L * (0.06 + 0.94 * u),
					a = al + (o.arco ?? -0.5) * u,
					h = W * Math.sin(Math.PI * Math.min(0.97, 0.16 + 0.8 * u)),
					p = [d[0] * r * Math.cos(a), r * Math.sin(a), d[2] * r * Math.cos(a)],
					N = nrm([-d[0] * Math.sin(a), Math.cos(a), -d[2] * Math.sin(a)]);
				for (const k of [-1, 1]) this.v(mad(p, s, k * h), N, col, 3, [h * (k + 1), u * L, 2 * h, L], e, [...c, o.quando || 2], o.sw || 0);
				if (j < 3) this.i.push(b + j * 2, b + j * 2 + 1, b + j * 2 + 3, b + j * 2, b + j * 2 + 3, b + j * 2 + 2);
			}
		}
	}
	// macchia tonda a poche facce, per le piante lontane
	bolla(c, r, m, n, col, k = 0, e, sw = 0) {
		const b = this.m;
		for (let i = 0; i <= n; i++)
			for (let j = 0; j < m; j++) {
				const t = (i / n) * Math.PI * 0.94,
					g = ((j + (i % 2) * 0.5) / m) * TAU,
					d = [Math.sin(t) * Math.cos(g), Math.cos(t), Math.sin(t) * Math.sin(g)];
				this.v([c[0] + d[0] * r[0], c[1] + d[1] * r[1], c[2] + d[2] * r[2]], d, col, k, null, e, null, sw);
			}
		for (let i = 0; i < n; i++)
			for (let j = 0; j < m; j++) {
				const a = b + i * m + j,
					q = b + i * m + ((j + 1) % m);
				this.i.push(a, q + m, q, a, a + m, q + m);
			}
	}
	geo() {
		const g = new THREE.BufferGeometry(),
			n = this.m,
			N = new Int8Array(n * 4),
			C = new Uint8Array(n * 4),
			E = new Uint8Array(n * 4);
		for (let i = 0; i < n; i++) {
			for (let k = 0; k < 4; k++) N[i * 4 + k] = clamp(this.n[i * 4 + k] * 127, -127, 127);
			for (let k = 0; k < 3; k++) {
				C[i * 4 + k] = clamp(Math.sqrt(this.c[i * 4 + k]) * 255, 0, 255);
				E[i * 4 + k] = clamp(this.e[i * 4 + k] * 255, 0, 255);
			}
			C[i * 4 + 3] = Math.min(255, this.c[i * 4 + 3] * 32);
			E[i * 4 + 3] = clamp(this.e[i * 4 + 3] * 16, 0, 255);
		}
		g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.p), 3));
		g.setAttribute('aN', new THREE.BufferAttribute(N, 4, true));
		g.setAttribute('aC', new THREE.BufferAttribute(C, 4, true));
		g.setAttribute('aE', new THREE.BufferAttribute(E, 4, true));
		g.setAttribute('aQ', new THREE.BufferAttribute(new Float32Array(this.q), 4));
		g.setAttribute('aP', new THREE.BufferAttribute(new Float32Array(this.a), 4));
		g.setIndex(n > 65535 ? new THREE.BufferAttribute(new Uint32Array(this.i), 1) : new THREE.BufferAttribute(new Uint16Array(this.i), 1));
		return g;
	}
}

// ---------------------------------------------------------------- il materiale: natura vera, macchina disegnata, nella stessa pianta
const VIVA_POS = `attribute vec4 aN,aC,aE,aQ,aP;uniform vec3 uSun,uP;uniform float uT,uNight,uSw,uR0,uR1,uApre;
#ifdef INST
attribute vec4 aI;
#endif
vec3 vN_;vec4 posa(){
 mat4 M=modelMatrix;float k=1.;
 #ifdef INST
 M=instanceMatrix;
 float di=distance(M[3].xyz,cameraPosition);
 #ifdef LONTANO
 k=smoothstep(uR0-7.,uR0,di)*(1.+max(di-90.,0.)*.0022);
 #else
 k=smoothstep(uR1,uR1-7.,di)*(uR0>0.?smoothstep(uR0-5.,uR0,di):1.);
 #endif
 #endif
 vec3 o=M[3].xyz,p=position,n=aN.xyz;float sc=length(M[1].xyz);vec4 w;
 if(aP.w<.5){w=M*vec4(p*k,1.);n=mat3(M)*n;}
 else if(aP.w<1.5){ // foglia che guarda la luce: il sole di giorno, la luna di notte
  vec4 c=M*vec4(aP.xyz*k,1.);float h=fract(sin(dot(c.xyz,vec3(12.98,78.23,37.71)))*43758.5),h2=fract(h*57.31);
  vec3 Z=normalize(normalize(vec3(uSun.x,max(uSun.y,.34),uSun.z))+vec3(h-.5,(h2-.5)*.5,fract(h2*31.7)-.5)*.62),X=normalize(cross(vec3(0.,1.,0.),Z)),Y=cross(Z,X);
  w=vec4(c.xyz+(X*p.x+Y*p.y+Z*p.z)*sc*k,1.);n=X*n.x+Y*n.y+Z*n.z;}
 else{ // petali incernierati al centro
  float op=aP.w<2.5?uApre:1.-uApre;op=op*op*(3.-2.*op);
  float r=length(p.xz)+1e-5,L=length(p),al=atan(p.y,r),am=mix(1.38,al,op),da=am-al;vec2 d=p.xz/r;
  vec3 q=vec3(d.x*cos(am)*L,sin(am)*L,d.y*cos(am)*L),R=vec3(d.x,0.,d.y);float nr=dot(n,R),ny=n.y;
  n=n-R*nr-vec3(0.,ny,0.)+R*(nr*cos(da)-ny*sin(da))+vec3(0.,nr*sin(da)+ny*cos(da),0.);
  w=M*vec4((aP.xyz+q)*k,1.);n=mat3(M)*n;}
 float b=max(aN.w,0.)*uSw;
 if(b>0.){float g=sin(uT*1.25+o.x*.13+o.z*.10+w.y*.3)+.45*sin(uT*2.9+o.z*.33+o.x*.2);w.xz+=vec2(.32,.95)*b*(g+.7)*sc;w.y-=abs(b*g)*.12*sc;
  #ifdef INST
  vec2 dp=w.xz-uP.xz;float l=length(dp);w.xz+=dp/(l+.05)*smoothstep(1.7,.2,l)*b*7.*step(abs(w.y-uP.y-.8),2.2); // le piante si scostano al passaggio
  #endif
 }
 vN_=normalize(n);return w;}
`;
const VIVA_VS =
	VIVA_POS +
	`varying vec3 vW,vN;varying vec4 vC,vQ,vE;varying float vH;
void main(){vec4 w=posa();vW=w.xyz;vN=vN_;vC=aC;vQ=aQ;vE=aE;vH=1.;
 #ifdef INST
 float t=fract(sin(dot(floor(instanceMatrix[3].xz*4.),vec2(12.9898,78.233)))*43758.5);vH=w.y-instanceMatrix[3].y;
 if(aE.a>.001){vC.rgb*=mix(vec3(1.),aI.rgb*1.18,aI.a);vE.rgb=mix(vE.rgb,aI.rgb,aI.a);}else vC.rgb*=.82+.30*t;
 #endif
 gl_Position=projectionMatrix*viewMatrix*w;}`;
const VIVA_FS =
	COMMON +
	`varying vec3 vW,vN;varying vec4 vC,vQ,vE;varying float vH;uniform sampler2D uGA,uVI,uFo,uFd;uniform float uInk,uGl,uBat;uniform vec4 uSpec;
// cortecce dipinte: rosso altezza, verde chiaro e scuro, blu tinta. Il rilievo si misura nella carta, non sullo schermo: da vicino resta liscio
uniform highp sampler2DArray uSz;
vec3 scorza(inout vec3 n,float ly,vec2 u,vec2 ux,vec2 uy,float k){
 vec3 t=textureGrad(uSz,vec3(u,ly),ux,uy).rgb;float s=max(1./512.,.5*(length(ux)+length(uy)));
 vec2 g=vec2(textureGrad(uSz,vec3(u+vec2(s,0.),ly),ux,uy).r-t.r,textureGrad(uSz,vec3(u+vec2(0.,s),ly),ux,uy).r-t.r)/s;
 vec3 X=dFdx(vW),Y=dFdy(vW),A=cross(Y,n),B=cross(n,X);float d=dot(X,A),m=sqrt((dot(X,X)+dot(Y,Y))/max(dot(ux,ux)+dot(uy,uy),1e-12));
 n=normalize(abs(d)*n-k*m*sign(d)*(dot(g,ux)*A+dot(g,uy)*B));return t;}
void main(){
 vec3 n=normalize(vN),V=normalize(uCam-vW);bool retro=!gl_FrontFacing;if(retro)n=-n;float dist=length(uCam-vW),px=dist*uPx;vec2 ux=dFdx(vQ.yx),uy=dFdy(vQ.yx);
 vec3 a=vC.rgb*vC.rgb;int K=int(vC.a*255./32.+.5);bool leg=K==0&&vQ.w>.5;float T=fogT(vW);vec3 fc=fogc(-V);
 if(K==5){vec2 u=vQ.xy/vQ.zw*2.-1.;float r=length(u),g=atan(u.y,u.x),b=.70+.27*cos(g*5.);if(r>b)discard;a=mix(a,a*vec3(1.05,.55,.25),smoothstep(.36,.22,r));a*=.80+.20*smoothstep(.0,.5,r);a=mix(a,vec3(.02),smoothstep(b-min(.30,px/vQ.z*3.2),b,r)*.75*step(px*9.,vQ.z));}
 float sky=texture2D(uGA,(vW.xz+${HALF.toFixed(1)})/${SIZE.toFixed(1)}).r,ao=max(sky,.16),vis=min(terrVis(vW),leg?shad(vW+uSun*.34+n*.05,n):shad(vW,n)); // un tronco non si fa ombra da solo: ci pensa la luce radente
 float cel_=0.,pis=0.,tras=.42,dip=0.;
 if(K>=6){ // foglie dipinte: la nervatura diventa pista, qualche foglia e una cella solare
  vec2 qz=floor(vQ.zw*32.+.5),u=vQ.xy/vQ.zw;u.y=1.-u.y;float ce;
  if(K==8)ce=floor(vE.r*255./12.+.5);
  else{float h=fract(sin(dot(qz,vec2(12.98,78.23)))*43758.5);ce=h<.36?uSpec.x:h<.64?uSpec.y:h<.90?uSpec.z:uSpec.w;}
  float due=ce>7.5&&ce<11.5?2.:1.;u=clamp(u,.004,.996);vec2 t=(vec2(mod(ce,4.),floor(ce*.25))+vec2(u.x*due,u.y))*.25,fw=fwidth(t)*2048.;float lod=max(0.,log2(max(fw.x,fw.y)+1e-4));
  vec4 f=texture2D(uFo,t,-.7);if(f.a*(1.+lod*.17)<.46)discard;vec3 g=texture2D(uFd,t,-.5).rgb;
  vec3 ti=a/max(dot(a,vec3(.35,.55,.10)),.02);a=f.rgb*f.rgb*mix(vec3(1.),ti,K==8?.22:.30)*1.12;pis=smoothstep(.25,.75,g.r);cel_=step(.5,g.g);tras=.25+.9*g.b;dip=1.;
  if(retro)a*=vec3(.86,.92,.74);K=0;}
 if(K==0){
  // natura: fibra, controluce che attraversa la foglia, polvere in basso
  int sc=int(vQ.w+.5);float occ=1.;
  float rm=0.,rl=0.;
  if(dip<.5){if(sc>0){
    vec3 n0=n,t=scorza(n,float(sc-1),vQ.yx,ux,uy,(sc==1?.060:sc==2?.085:sc==3?.045:sc==4?.014:sc==5?.034:.055)*smoothstep(90.,30.,dist));
    float gr=nS(vec2(vW.x*.37+vW.z*.29,vW.y*.31)).r;a*=mix(1.,t.g*2.,.92)*(.76+.48*gr);
    a*=mix(vec3(1.),vec3(1.30,.78,.54),clamp(1.-t.b*2.,0.,1.)*.75);a=mix(a,t.g*vec3(.34,.37,.23),clamp(t.b*2.-1.,0.,1.)*.62);
    occ=mix(1.,.26+.86*smoothstep(.02,.62,t.r),sc==4?.35:.85);
    // dove la macchina tocca il legno, il rame riempie le crepe
    if(vE.r>.004){float lv=mix(.02,sc==3?.44:sc==5?.40:.38,vE.r)+.05*(gr-.5);rm=smoothstep(lv+.022,lv-.022,t.r)*smoothstep(.0,.10,vE.r);rl=smoothstep(.05,.0,abs(t.r-lv))*rm;n=normalize(mix(n,n0,rm*.8));occ=mix(occ,1.,rm);a=mix(a,vec3(.40,.155,.048)*(.75+.5*t.g),rm);}}
   else{float f=nS(vec2(vW.x*7.+vW.z*5.,vW.y*2.2)).r*.6+n2(vec2(vQ.y*40.+vQ.x*3.,vQ.x*22.))*.4;a*=.70+.60*f;}}
  float nl=dot(n,uSun),wr=sc>0?max((nl+.14)/1.14,0.):max((nl+.32)/1.32,0.),pie=mix(.45,1.,smoothstep(0.,.40,vH));a=mix(a,vec3(.56,.37,.21),smoothstep(.34,.0,vH)*.45);
  vec3 am=ambient(n)*1.16;if(dip>.5){wr=max((nl+.55)/1.55,0.);am=mix(ambient(n),ambient(normalize(n+vec3(0.,1.4,0.))),.7)*1.62;}
  vec3 c=nal(a)*(uSunC*1.14*wr*vis*mix(1.,occ,.45)+am*ao*pie*mix(1.,occ,.8)+(dip>.5?uSunC*tras*vec3(1.05,1.,.45)*max(-nl,0.)*.55*mix(.35,1.,vis):vec3(0.)))+a*uSunC*pow(max(dot(-V,uSun),0.),2.5)*(dip>.5?tras*1.35:.42)*vis+a*lights(vW,n);
  if(sc==4){vec3 H=normalize(uSun+V);c+=uSunC*pow(max(dot(n,H),0.),28.)*.10*vis;}
  float fr=pow(1.-max(dot(n,V),0.),4.);c+=(uSunC*.10*vis+uAmbS*.05*ao)*fr*pie;
  if(cel_>.5){vec3 R=reflect(-V,n);c+=mix(fogc(R),uAmbS*.75+uAmbA*.4,smoothstep(0.,.45,R.y))*.22*ao+uSunC*pow(max(dot(R,uSun),0.),40.)*1.2*vis;c+=vec3(.05,.9,.8)*.16*uGl;}
  float bat=0.;
  if(rm>.01){vec3 R=reflect(-V,n);float o=fract(vQ.x*.16+vQ.y*.05-uT*.17);c+=rm*vec3(1.,.55,.22)*(uSunC*(.05+pow(max(dot(R,uSun),0.),18.)*1.1)*vis+mix(fogc(R),uAmbS*.6,smoothstep(0.,.45,R.y))*.22*ao);
   bat=rm*uGl*(.22+.95*smoothstep(.58,.95,o)*smoothstep(1.,.97,o)+.25*rl)*exp2(-dist*.014);c=mix(c,mix(vec3(.05,.95,.78),vec3(1.,.07,.03),vE.g)*1.2,clamp(bat,0.,1.)*.92);}
  if(pis>.01){ // il rame: di giorno brilla, di notte ci corre dentro la luce
   vec3 R=reflect(-V,n);c+=pis*vec3(1.,.60,.24)*(uSunC*(.05+pow(max(dot(R,uSun),0.),14.)*.55)*vis+mix(fogc(R),uAmbS*.6,smoothstep(0.,.45,R.y))*.12*ao);
   float o=fract(vW.y*.42+vW.x*.09+vW.z*.07-uT*.30);bat=pis*uGl*(.30+.95*smoothstep(.62,.96,o)*smoothstep(1.,.97,o))*exp2(-dist*.012);c=mix(c,vec3(.05,.95,.78)*1.25,clamp(bat,0.,1.)*.92);}
  gl_FragColor=vec4(outc(c*T+fc*(1.-T)),clamp(cel_*uGl*.06+bat*.55,0.,1.)*T);return;}
 // macchina: tinte piatte, inchiostro, luce propria di notte
 float fT=pow(T,.62),L=max(dot(n,uSun),0.)*uSunK,vk=smoothstep(.22,.52,vis),l1=smoothstep(.09,.13,L)*vk,l2=smoothstep(.62,.68,L)*vk;
 float lum=dot(uSunC,vec3(.333))+1e-3,al=dot(uAmbA+uAmbS,vec3(.333))+1e-3;vec3 sc=mix(vec3(1.),uSunC/lum,.42),ac=mix(vec3(1.),(uAmbA+uAmbS)/al,.55);
 float dir=.86+.30*smoothstep(-.25,.35,n.y)-.10*smoothstep(-.2,-.8,n.y);float gia=uGl*(.80+.20*sin(uT*1.3+vW.x*.21+vW.z*.17)),lin=0.;
 float d=min(min(vQ.x,vQ.z-vQ.x),min(vQ.y,vQ.w-vQ.y)),sz=min(vQ.z,vQ.w);vec3 add_=vec3(0.);
 if(K==2){ // cella solare: griglia chiara, cielo riflesso, lampo quando prende il sole
  vec2 nn=max(floor(vQ.zw/sz*3.+.5),1.),u=vQ.xy/vQ.zw*nn,g=abs(fract(u)-.5),w=fwidth(u)*.8+.022;vec2 q=smoothstep(.5-w,.5-w*.35,g);lin=max(q.x,q.y)*smoothstep(3.,9.,sz/px);
  float bb=smoothstep(.40,.46,abs(fract(u.x*3.)-.5))*.35*smoothstep(10.,24.,sz/px);
  vec3 R=reflect(-V,n);vec3 cielo=mix(fogc(R),uAmbS*.75+uAmbA*.4,smoothstep(0.,.45,R.y));
  if(retro){a=vec3(.34,.33,.31);lin*=.5;}else{add_=cielo*(.10+.62*pow(1.-max(dot(n,V),0.),3.))+uSunC*pow(max(dot(R,uSun),0.),90.)*2.6*vis*(1.-uNight*.6);a=mix(a,a*1.9+.02,bb);}
  a=mix(a,vec3(.60,.62,.60),lin*.62);}
 float seg=0.;
 if(K==3){vec3 t=texture2D(uVI,vQ.xy*uBat+vC.rg*3.).rgb;float aa=fwidth(t.r)*.8+.02;seg=smoothstep(.56-aa,.56+aa,t.r)*smoothstep(.02,.10,d/sz);a=mix(a,a*.28,seg*.85);}
 if(K==4){float g=fract(vQ.x*3.),w=fwidth(vQ.x*3.);lin=(1.-smoothstep(.06,.06+w*1.5,min(g,1.-g)))*(1.-smoothstep(.35,.8,w));}
 vec3 sh=a*vec3(.36,.41,.66)*ac*dir+vec3(.010,.013,.030),li=a*vec3(1.07,1.,.93)*sc+vec3(.014,.010,.004),hi=min(a*vec3(1.36,1.17,.95)*sc+vec3(.070,.050,.025),1.3);
 vec3 cel=mix(mix(sh,li,l1),hi,l2);
 vec3 nt=mix(a*vec3(.10,.14,.30)*dir+vec3(.004,.008,.020),a*vec3(.45,.60,.95)+vec3(.01,.02,.05),l1);cel=mix(cel,nt,uNight);cel+=add_*mix(1.,.55,uNight);cel+=a*lights(vW,n)*.9;
 float w=clamp(uInk/px,1.,5.)*.5,ink=(1.-smoothstep(w-.5,w+.6,d/px))*clamp(sz/px*.28-.25,0.,1.);
 if(K==4){float nv=abs(dot(n,V));ink=max(smoothstep(.42,.24,nv)*smoothstep(1.2,3.,.12/px),lin*.8);}if(K==5||K==3)ink*=K==5?0.:1.;
 cel=mix(cel,vec3(.012,.013,.026),ink*.92);
 // la luce che restituiscono
 float e=vE.a*16.,on=smoothstep(.2,1.,e)*gia;
 if(K==2)on*=lin*.85*(retro?.25:1.);else if(K==3)on*=mix(.34,1.,seg);else if(K==4){float s=fract(vQ.x*.09-uT*.22);on*=.16+.84*smoothstep(.80,.97,s)*smoothstep(1.,.985,s);}
 vec3 o=cel*fT+fc*(1.-fT);o=mix(o,(vE.rgb*1.12+.10)*(.5+.5*fT)+fc*(1.-fT)*.3,clamp(on,0.,1.)*(1.-ink*.6));
 vec3 g=mix(pow(clamp(o,0.,1.),vec3(.4545)),outc(o),clamp((1.-fT)*1.4,0.,1.));float l=dot(g,vec3(.333));g=clamp(g+(g-l)*.12,0.,1.);
 gl_FragColor=vec4(mix(vec3(l),g,uSat),clamp(on*(.30+vE.a)*fT*uSat,0.,1.));
}`;
const viva = { u: { uApre: { value: 0 }, uGl: { value: 0 } }, near: [], far: [], mesh: [] };
function vivaMat(o = {}) {
	return new THREE.ShaderMaterial({
		vertexShader: VIVA_VS,
		fragmentShader: VIVA_FS,
		side: THREE.DoubleSide,
		defines: { ...(o.inst ? { INST: 1 } : {}), ...(o.lontano ? { LONTANO: 1 } : {}) },
		uniforms: {
			...U,
			...viva.u,
			uSw: { value: o.sw ?? 0 },
			uR0: { value: o.r0 ?? 0 },
			uR1: { value: o.r1 ?? 0 },
			uInk: { value: o.ink ?? 0.008 },
			uBat: { value: o.trama ?? 0.35 },
			uSpec: { value: new THREE.Vector4(...(o.specie || [0, 1, 3, 2])) }
		},
		extensions: { derivatives: true }
	});
}
const depthViva = d =>
	new THREE.ShaderMaterial({
		// i rami dipinti fanno ombra foglia per foglia, non a riquadri
		vertexShader: VIVA_POS + 'varying vec4 vQ;varying vec2 vK;void main(){vQ=aQ;vK=vec2(aC.a,aE.r);gl_Position=projectionMatrix*viewMatrix*posa();}',
		fragmentShader: `uniform sampler2D uFo;varying vec4 vQ;varying vec2 vK;void main(){
 if(int(vK.x*255./32.+.5)==8){float ce=floor(vK.y*255./12.+.5),due=ce>7.5&&ce<11.5?2.:1.;vec2 u=clamp(vQ.xy/vQ.zw,.004,.996);u.y=1.-u.y;if(texture2D(uFo,(vec2(mod(ce,4.),floor(ce*.25))+vec2(u.x*due,u.y))*.25,-1.).a<.36)discard;}
 gl_FragColor=vec4(1.);}`,
		side: THREE.DoubleSide,
		defines: d,
		uniforms: { ...U, ...viva.u, uSw: { value: 0 }, uR0: { value: 0 }, uR1: { value: 1e4 } }
	});

// ombra affidata a una copia con meno triangoli, che non si disegna mai nella scena
const ombreL = [];
function ombraLieve(m, cella, near = true) {
	// cella puo essere [vicino, lontano]: l'ombra di una cosa lontana dal ragazzo si fa con poche facce
	const C = [].concat(cella),
		G = C.map(c => lite(m.geometry, c)),
		o = new THREE.Mesh(G[0], depthMat);
	o.matrix.copy(m.matrix);
	o.matrixAutoUpdate = false;
	o.matrixWorldNeedsUpdate = true;
	o.visible = false;
	o.userData = { st: true, near };
	for (const g of G) g.boundingSphere = m.geometry.boundingSphere;
	delete m.userData.st;
	world.scene.add(o);
	if (G[1]) ombreL.push({ o, G, c: m.geometry.boundingSphere.center.clone().applyMatrix4(m.matrix), r: m.geometry.boundingSphere.radius });
	return o;
}
// un pannello (o una foglia piatta) ogni k, ingrandito s volte: per chi si vede da lontano. I fili sottili spariscono
function sfoltisci(g, k, s) {
	const I = g.index.array,
		P = g.attributes.position.array,
		R = g.attributes.aP.array,
		V = [];
	for (let t = 0, j = 0; t + 5 < I.length; t += 3) {
		const o = I[t];
		if (I[t + 1] !== o + 1 || I[t + 2] !== o + 2 || I[t + 3] !== o || I[t + 4] !== o + 2 || I[t + 5] !== o + 3) continue;
		if (j++ % k === 0) V.push(o);
		t += 3;
	}
	const q = new THREE.BufferGeometry(),
		ix = [];
	for (const n in g.attributes) {
		const a = g.attributes[n],
			z = a.itemSize,
			A = new a.array.constructor(V.length * 4 * z);
		V.forEach((o, i) => {
			A.set(a.array.subarray(o * z, (o + 4) * z), i * 4 * z);
			const at = i * 4 * z;
			if (n === 'position') {
				const libero = R[o * 4 + 3] > 0.5; // pannello che gira: i punti sono gia misurati dal suo centro
				for (let c = 0; c < 3; c++) {
					const m = libero ? 0 : (P[o * 3 + c] + P[o * 3 + 6 + c]) / 2;
					for (let v = 0; v < 4; v++) A[at + v * 3 + c] = m + (A[at + v * 3 + c] - m) * s;
				}
			} else if (n === 'aQ')
				for (let v = 0; v < 4; v++)
					for (let c = 0; c < 2; c++) {
						const w = A[at + v * 4 + 2 + c],
							W = Math.max(1, Math.round(w * s * 32)) / 32; // misura tonda, come in fronda()
						A[at + v * 4 + c] *= W / w;
						A[at + v * 4 + 2 + c] = W;
					}
		});
		q.setAttribute(n, new THREE.BufferAttribute(A, z, a.normalized));
	}
	V.forEach((o, i) => ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3));
	q.setIndex(ix);
	q.boundingSphere = g.boundingSphere;
	return q;
}
// da lontano basta una copia piu semplice
const lontani = [];
// celle e distanze possono essere elenchi: una copia sempre piu semplice per ogni soglia. Al posto di una cella va bene anche una forma gia pronta
function daLontano(m, celle, dist) {
	const C = [].concat(celle),
		D = [].concat(dist),
		O = C.map(c => {
			const o = new THREE.Mesh(c.isBufferGeometry ? c : lite(m.geometry, c), m.material);
			o.matrix.copy(m.matrix);
			o.matrixAutoUpdate = false;
			o.matrixWorldNeedsUpdate = true;
			o.geometry.boundingSphere = m.geometry.boundingSphere;
			o.visible = false;
			world.scene.add(o);
			return o;
		});
	lontani.push({ m, O, D, v: 0, c: m.geometry.boundingSphere.center.clone().applyMatrix4(m.matrix) });
	return O[0];
}
function stepLontani() {
	const p = cam.position;
	for (const l of ombreL) l.o.geometry = l.G[Math.hypot(l.c.x - hero.pos.x, l.c.z - hero.pos.z) - l.r > 26 ? 1 : 0];
	for (const l of lontani) {
		const d = l.c.distanceTo(p) - l.m.geometry.boundingSphere.radius;
		let k = 0;
		while (k < l.D.length && d > l.D[k]) k++;
		if (k === l.v && l.m.visible === !k) continue;
		l.v = k;
		l.m.visible = !k;
		l.O.forEach((o, i) => (o.visible = i + 1 === k));
	}
}

// ---------------------------------------------------------------- le specie
const VERDE = [0.13, 0.2, 0.045],
	VERDE2 = [0.3, 0.37, 0.1],
	SALVIA = [0.17, 0.27, 0.2],
	SALVIA2 = [0.36, 0.46, 0.36],
	GIN = [0.98, 0.8, 0.03],
	LUCE = [1, 0.74, 0.12],
	FUX = [0.78, 0.05, 0.34],
	LFUX = [1, 0.1, 0.55],
	ACQ = [0.05, 0.9, 0.85],
	CELLA = [0.022, 0.05, 0.17];
// rami dipinti messi a raggiera: h altezza, w mezza larghezza
function raggiera(b, r, n, casella, h, w, o = {}) {
	for (let i = 0; i < n; i++) {
		const g = (i / n) * Math.PI + r() * 0.5,
			x = [Math.cos(g) * w, 0, Math.sin(g) * w],
			t = (o.apri || 0) * (0.6 + 0.8 * r()) * (i % 2 ? 1 : -1),
			y = nrm([-Math.sin(g) * t, 1, Math.cos(g) * t]),
			k = (h / 2) * (0.85 + 0.3 * r());
		b.ramo(add(mul(y, k * 0.96), [(r() - 0.5) * 0.08, (o.giu || 0) - 0.03, (r() - 0.5) * 0.08]), x, mul(y, k), casella, o.col, j => (j > 0 ? o.sw ?? 0.075 : 0), nrm([-Math.sin(g) * 0.35, 1, Math.cos(g) * 0.35]));
	}
}
// ginestra: getti sottili a fontana, fiori gialli piccoli e fitti
function ginestra(lv) {
	const b = new Ibr(),
		r = rng(11);
	raggiera(b, r, lv ? 2 : 5, 13, 1.24, 0.62, { apri: 0.34 });
	for (let i = 0; i < (lv ? 0 : 9); i++) {
		// qualche getto vero in mezzo, e uno che e diventato filo
		const g = i * 2.399 + r(),
			t = 0.1 + 0.4 * r(),
			h = 0.7 + 0.45 * r(),
			d = [Math.cos(g), 0, Math.sin(g)],
			filo = i % 4 === 1;
		b.stelo([mul(d, 0.03), add(mul(d, t * 0.45), [0, h * 0.55, 0]), add(mul(d, t), [0, h, 0])], [0.0085, 0.006, 0.0025], 3, filo ? [0.5, 0.22, 0.07] : u => mix3(VERDE, VERDE2, u), { sw: u => u * u * 0.075 });
		if (filo) b.pan(add(mul(d, t), [0, h + 0.01, 0]), 0.022, 0.03, CELLA, 2, em(ACQ, 5), 0.075);
	}
	return b.geo();
}
const interp3 = (P, u) => {
	const t = clamp(u, 0, 0.9999) * (P.length - 1),
		i = t | 0;
	return mix3(P[i], P[i + 1], t - i);
};
// fiore della notte: foglie grasse con fiori rosa in basso, uno stelo, sei petali chiusi di giorno e accesi dopo il tramonto
function notturno(lv) {
	const b = new Ibr(),
		r = rng(23),
		n = lv ? 2 : 4;
	for (let i = 0; i < n; i++) {
		const g = i * 2.399,
			d = [Math.cos(g), 0, Math.sin(g)],
			x = [-d[2] * 0.3, 0, d[0] * 0.3],
			y = nrm([d[0], 0.55 + 0.35 * r(), d[2]]);
		b.ramo(add(mul(y, 0.2), [0, 0.02, 0]), x, mul(y, 0.3), 15, [1, 1, 1], j => (j > 0 ? 0.012 : 0), nrm([d[0] * 0.2, 1, d[2] * 0.2]));
	}
	const H = 0.62;
	b.stelo(
		[
			[0, 0, 0],
			[0.02, H * 0.5, 0.01],
			[0, H, 0]
		],
		[0.022, 0.017, 0.02],
		lv ? 3 : 5,
		u => mix3([0.12, 0.17, 0.08], [0.3, 0.1, 0.14], u),
		{ sw: u => u * u * 0.03 }
	);
	b.corolla([0, H - 0.05, 0], lv ? 4 : 6, 0.3, 0.085, FUX, em(LFUX, 5), { sw: 0.03, alza: 0.5, arco: -0.45 });
	if (!lv) b.corolla([0, H - 0.04, 0], 5, 0.19, 0.055, mul(FUX, 1.25), em([1, 0.45, 0.75], 6), { sw: 0.03, alza: 0.95, arco: -0.3, giro: 0.5 });
	return b.geo();
}
// soffione: la testa e fatta di semi con l'elica
function soffione(lv) {
	const b = new Ibr(),
		H = 0.95,
		n = lv ? 12 : 34;
	b.stelo(
		[
			[0, -0.05, 0],
			[0.03, H * 0.45, 0.02],
			[0, H, 0]
		],
		[0.013, 0.01, 0.008],
		3,
		u => mix3(VERDE, [0.36, 0.34, 0.16], u),
		{ sw: u => u * u * 0.06 }
	);
	raggiera(b, rng(9), lv ? 1 : 3, 12, 0.5, 0.3, { apri: 0.7, sw: 0.02 });
	for (let i = 0; i < n; i++) {
		const y = 1 - (2 * (i + 0.5)) / n,
			q = Math.sqrt(1 - y * y),
			g = i * 2.399,
			d = [Math.cos(g) * q, y, Math.sin(g) * q],
			c = [0, H + 0.02, 0],
			t = mad(c, d, 0.2),
			s = nrm(crs(d, [0.3, 1, 0.2])),
			v = crs(s, d),
			w = lv ? 0.085 : 0.058,
			z = 0.011;
		if (!lv) b.quad(mad(c, s, 0.0025), mad(t, s, 0.0025), mad(t, s, -0.0025), mad(c, s, -0.0025), [0.5, 0.47, 0.4], 1, null, 0.06);
		for (const [x, k] of [
			[s, v],
			[v, s]
		])
			b.quad(mad(mad(t, x, -w), k, -z), mad(mad(t, x, w), k, -z), mad(mad(t, x, w), k, z), mad(mad(t, x, -w), k, z), [0.86, 0.85, 0.78], 1, em(ACQ, i % 3 ? 1 : 6), 0.06);
	}
	return b.geo();
}
// erba secca, con qualche filo di rame dentro
function erbaR(lv) {
	const b = new Ibr();
	raggiera(b, rng(31), lv ? 2 : 4, 14, 0.72, 0.4, { apri: 0.3, sw: 0.06 });
	return b.geo();
}
// welwitschia: vive mille anni con due foglie sole. Qui le foglie, a meta, sono diventate piattine di fili
const FILI = [[0.5, 0.03, 0.02], [0.75, 0.33, 0.02], [0.8, 0.66, 0.05], [0.08, 0.3, 0.1], [0.04, 0.14, 0.42], [0.55, 0.53, 0.48]];
function welwitschia(lv) {
	const b = new Ibr(),
		r = rng(47),
		n = lv ? 4 : 7;
	if (!lv) b.stelo([[0, -0.1, 0], [0, 0.07, 0], [0, 0.13, 0], [0, 0.1, 0]], [0.17, 0.2, 0.13, 0.02], 9, [0.2, 0.12, 0.07], { sc: 1, forma: (u, a) => 1 + 0.14 * Math.sin(a * 2) });
	for (let i = 0; i < n; i++) {
		const g = i * 2.399 + r() * 0.5,
			l = 0.95 + 0.75 * r(),
			w = 0.075 + 0.04 * r(),
			m = lv ? 5 : 11,
			P = [];
		let a = g,
			p = [Math.cos(g) * 0.12, 0.09, Math.sin(g) * 0.12];
		for (let j = 0; j < m; j++) {
			const u = j / (m - 1);
			P.push(p);
			a += (r() - 0.5) * 0.5 + 0.12 * (i % 2 ? 1 : -1);
			p = add(p, [(Math.cos(a) * l) / (m - 1), 0, (Math.sin(a) * l) / (m - 1)]);
			p[1] = Math.max(0.022, 0.09 + 0.17 * Math.sin(Math.min(1, u * 2.2) * Math.PI) * (1 - u * 0.6) + 0.07 * Math.sin(u * 13 + i));
		}
		const q = Math.ceil(m * 0.5),
			F = P.slice(0, q + 1);
		b.lama(F, u => w * (0.8 + 0.2 * u), (u, k) => mix3([0.1, 0.135, 0.06], [0.33, 0.28, 0.13], clamp(u * 0.8 + (k ? 0.1 : 0) + 0.2 * Math.sin(u * 17 + i), 0, 1)), { cavo: 0.12 });
		const T = P.slice(q - 1),
			c = lv ? 2 : 6;
		for (let j = 0; j < T.length - 1; j++) {
			const L = e => {
					const A = T[Math.max(e - 1, 0)],
						B = T[Math.min(e + 1, T.length - 1)];
					return nrm(crs(sub(B, A), [0, 1, 0]));
				},
				s0 = L(j),
				s1 = L(j + 1);
			for (let k = 0; k < c; k++) {
				const x0 = lerp(-w, w, k / c),
					x1 = lerp(-w, w, (k + 1) / c),
					y = lv ? 0 : 0.006 * (k % 2);
				b.quad(add(mad(T[j], s0, x0), [0, y, 0]), add(mad(T[j], s0, x1), [0, y, 0]), add(mad(T[j + 1], s1, x1), [0, y, 0]), add(mad(T[j + 1], s1, x0), [0, y, 0]), FILI[(k + i) % 6], 1, em(FILI[(k + i) % 6], k === (i % c) ? 5 : 0));
			}
		}
		if (!lv) {
			// il connettore in fondo
			const e = T[T.length - 1],
				d = nrm(sub(e, T[T.length - 2])),
				t = new Tech();
			t.slab(rect(-w * 1.15, -0.03, w * 1.15, 0.05), e, nrm(crs(d, [0, 1, 0])), d, [0, 1, 0], 0.03, [0.55, 0.52, 0.44], NOEM, 0.1);
			for (let k = 0; k < 6; k++) t.beam(add(mad(mad(e, nrm(crs(d, [0, 1, 0])), lerp(-w, w, (k + 0.5) / 6)), d, 0.05), [0, 0, 0]), mad(mad(e, nrm(crs(d, [0, 1, 0])), lerp(-w, w, (k + 0.5) / 6)), d, 0.075), 0.01, 0.01, [0.7, 0.45, 0.1]);
			b.ferro(t);
		}
	}
	return b.geo();
}
function lontana() {
	// da lontano basta una macchia: verde sotto, colore sopra
	const b = new Ibr(),
		r = rng(5);
	b.bolla([0, 0.3, 0], [0.5, 0.52, 0.5], 4, 2, VERDE);
	for (let i = 0; i < 5; i++) {
		const g = i * 2.399,
			q = 0.16 + 0.34 * Math.sqrt(i / 5);
		b.pan([Math.cos(g) * q, 0.95 - q * 0.5 + 0.12 * r(), Math.sin(g) * q], 0.17, 0.17, [0.9, 0.9, 0.9], 1, em([1, 1, 1], 5));
	}
	return b.geo();
}
const SPECIE = [
	{ f: ginestra, col: [0.99, 0.89, 0.18], s: [0.75, 1.35] },
	{ f: notturno, col: [0.88, 0.22, 0.58], s: [0.85, 1.45] },
	{ f: soffione, col: [0.55, 0.96, 0.92], s: [0.8, 1.3] },
	{ f: erbaR, col: [0.86, 0.66, 0.34], s: [0.7, 1.5] },
	{ f: welwitschia, col: [0.72, 0.45, 0.2], s: [0.9, 1.7] }
];

// ---------------------------------------------------------------- le vene: da dove passa il virus
const VENE = {
	n: 900,
	via: [
		// percorsi da un palazzo all'altro, larghezza in metri
		[7, [6, 566], [-6, 520], [14, 488], [-8, 446], [-30, 392], [4, 350], [-20, 296], [-56, 244]],
		[6, [14, 488], [44, 480], [96, 446], [132, 410], [164, 396]],
		[6, [-8, 446], [-44, 414], [-86, 400], [-118, 384]],
		[7, [-20, 296], [40, 262], [98, 226], [150, 190], [196, 156]],
		[6, [164, 396], [150, 330], [104, 282], [98, 226]],
		[7, [-84, 160], [-110, 92], [-128, 20], [-164, -28]],
		[6, [-198, -92], [-240, -140], [-262, -190], [-306, -232]],
		[7, [-40, 150], [12, 92], [54, 28], [110, -48], [160, -130]],
		[6, [196, -166], [262, -150], [330, -150], [374, -138]],
		[7, [110, -48], [66, -140], [20, -236], [-6, -330], [6, -420]],
		[5, [-198, -92], [-150, -200], [-60, -290], [-6, -330]],
		[5, [-164, 330], [-230, 322], [-282, 296]],
		[5, [286, 164], [350, 216], [404, 268]]
	]
};
function vene() {
	const n = VENE.n,
		D = new Float32Array(n * n),
		c = SIZE / n,
		segna = (x, z, w, k) => {
			const R = w * 2.4;
			for (let j = Math.max(0, ((z - R + HALF) / c) | 0); j <= Math.min(n - 1, ((z + R + HALF) / c) | 0); j++)
				for (let i = Math.max(0, ((x - R + HALF) / c) | 0); i <= Math.min(n - 1, ((x + R + HALF) / c) | 0); i++) {
					const d = Math.hypot((i + 0.5) * c - HALF - x, (j + 0.5) * c - HALF - z) / w,
						v = k * Math.exp(-d * d * 0.9);
					if (v > D[j * n + i]) D[j * n + i] = v;
				}
		};
	for (const [w, ...P] of VENE.via) {
		const Q = catmull(
			P.map(p => [p[0], 0, p[1]]),
			P.length * 22
		);
		Q.forEach((q, i) => {
			// il letto della vena serpeggia e si sfilaccia
			const s = i * 0.13,
				x = q[0] + 5 * pn(s, w * 3.1) + 2 * pn(s * 3, w * 7),
				z = q[2] + 5 * pn(s + 40, w * 5.3) + 2 * pn(s * 3 + 9, w);
			segna(x, z, w * (0.75 + 0.6 * Math.abs(pn(s * 0.7, 8.8))), 0.92);
			if (i % 9 === 4) {
				// rami che si perdono nella sabbia
				const g = pn(s * 5, 2) * 9;
				for (let k = 1; k < 9; k++) segna(x + Math.cos(g + k * 0.12) * k * 3.4, z + Math.sin(g + k * 0.12) * k * 3.4, 2.6 * (1 - k / 11), 0.75 * (1 - k / 10));
			}
		});
	}
	for (const b of BUILDS) {
		const R = b.r * (b.long ? 0.75 : 1.12);
		for (let i = 0; i < 40; i++) {
			const g = (i / 40) * TAU,
				q = 1 + 0.25 * pn(i * 0.35, b.x * 0.01);
			segna(b.x + Math.cos(g) * R * q, b.z + Math.sin(g) * R * q, 5 + 3 * Math.abs(pn(i * 0.5, b.z * 0.01 + 3)), 0.8);
		}
	}
	for (const [x, z, R, k] of VENE.macchie || []) segna(x, z, R, k);
	VENE.D = D;
	const B = new Uint8Array(n * n);
	for (let i = 0; i < B.length; i++) B[i] = clamp(D[i], 0, 1) * 255;
	const t = new THREE.DataTexture(B, n, n, THREE.RedFormat, THREE.UnsignedByteType);
	t.minFilter = t.magFilter = THREE.LinearFilter;
	t.needsUpdate = true;
	U.uVM.value = t;
}
const venaAt = (x, z) => {
	const n = VENE.n,
		i = clamp((((x + HALF) / SIZE) * n) | 0, 0, n - 1),
		j = clamp((((z + HALF) / SIZE) * n) | 0, 0, n - 1);
	return VENE.D[j * n + i];
};
// la sabbia sopra le vene fa la crosta: il labirinto in rilievo, piu scuro, e di notte un filo di luce
const VENA_GL = `
  float vm=texture2D(uVM,(p+${HALF.toFixed(1)})/${SIZE.toFixed(1)}).r*smoothstep(.70,.88,n.y)*uSto;
  if(vm>.015){
   vec3 t1=texture2D(uVI,p/8.5).rgb,t2=texture2D(uVI,p/64.+.13).rgb;float nn=1.-smoothstep(18.,60.,dist),nf=1.-smoothstep(260.,620.,dist);
   // da lontano meandri netti, da vicino la crosta nasce dalla sabbia: ai bordi restano solo le creste piu alte del labirinto fine
   float th=mix(1.02,.44,smoothstep(.05,.75,vm+(B.g-.5)*.35)),d2=t2.r-th,a2=fwidth(t2.r)*.9+.03,L2=mix(smoothstep(-a2,a2,d2),smoothstep(-.02,.30,d2),nn),
    t0=mix(.80,.47,smoothstep(.0,.26,d2+(C.r-.5)*.14)),a1=fwidth(t1.r)*.9+.05,L1=smoothstep(t0-a1,t0+a1,t1.r)*smoothstep(-.05,.01,d2)*nn;
   m=normalize(m-vec3((t2.g-.5)*L2*mix(1.5,.55,nn)+(t1.g-.5)*L1*2.,0.,(t2.b-.5)*L2*mix(1.5,.55,nn)+(t1.b-.5)*L1*2.)*nf);
   vec3 cr=mix(vec3(.205,.12,.065),vec3(.165,.18,.095),smoothstep(.35,.7,A.b*.5+B.a*.5))*(.8+.5*C.r);alb=mix(alb,cr,max(L2*mix(.72,.26,nn),L1*.86)*nf);alb*=1.-.24*L2*(1.-L1)*nn;
   // di notte: da lontano il contorno dei meandri, da vicino un filo di luce sulle creste
   float bo=smoothstep(.13,.0,abs(d2)-.02)*step(.05,vm)*nf*smoothstep(4.,17.,dist),cre=smoothstep(t0+.10,t0+.34,t1.r)*L1,pu=.68+.32*sin(uT*.8-dot(p,vec2(.05,.07))+t2.r*3.);
   vena=(bo*.72+cre*.55+L1*.07)*uNight*pu*smoothstep(.10,.5,vm);
  }`;
function crosta() {
	const m = world.chunks[0].material;
	m.fragmentShader = m.fragmentShader
		.replace('uniform sampler2D uTrail,uGA,uSR;', 'uniform float uSto;uniform sampler2D uTrail,uGA,uSR,uVI,uVM;')
		.replace('float tr=0.;vec2 dp=', 'float vena=0.;float tr=0.;vec2 dp=')
		.replace('alb*=1.+run*.15;', VENA_GL + '\n  alb*=1.+run*.15;')
		.replace('c+=alb*lights(vW,m);', 'c+=alb*lights(vW,m);c+=vec3(.06,.85,.62)*vena*.9;');
	m.needsUpdate = true;
}

// ---------------------------------------------------------------- il prato: tutte le piante del deserto, tre misure di dettaglio
const prato = { L: [], cells: new Map(), B: 32, at: [1e9, 0, 0] };
const _im = new THREE.Matrix4(),
	_iq = new THREE.Quaternion(),
	_iq2 = new THREE.Quaternion(),
	_is = new THREE.Vector3(),
	_ip = new THREE.Vector3();
function mettiPianta(k, x, z, s, a) {
	const y = groundAt(x, z),
		n = groundN(x, z);
	if (n[1] < 0.72 || Math.max(Math.abs(x), Math.abs(z)) > EDGE - 40) return false;
	for (const f of storia.vuoti) if (Math.hypot(f[0] - x, f[1] - z) < f[2]) return false;
	if (!propFree(x, y, z)) return false;
	const o = { k, x, y: y - 0.02, z, s, a, n };
	prato.L.push(o);
	const key = Math.floor(x / prato.B) * 1000 + Math.floor(z / prato.B);
	if (!prato.cells.has(key)) prato.cells.set(key, []);
	prato.cells.get(key).push(o);
	return true;
}
const matPianta = o => {
	_iq.setFromUnitVectors(UP, _ip.set(o.n[0] * 0.5, 1, o.n[2] * 0.5).normalize());
	_iq2.setFromAxisAngle(UP, o.a);
	return _im.compose(_ip.set(o.x, o.y, o.z), _iq.multiply(_iq2), _is.setScalar(o.s));
};
function buildPrato() {
	const r = rng(1848),
		c = SIZE / VENE.n;
	// si semina cella per cella dove la vena affiora; ogni specie sta in macchie sue
	for (let j = 0; j < VENE.n; j++)
		for (let i = 0; i < VENE.n; i++) {
			const v = VENE.D[j * VENE.n + i];
			if (v < 0.16) continue;
			const x0 = i * c - HALF,
				z0 = j * c - HALF,
				mk = pn(x0 / 17 + 3, z0 / 17) * 0.5 + 0.5,
				q = v * v * (0.25 + 1.1 * mk) * 0.42;
			if (r() > q) continue;
			const x = x0 + r() * c,
				z = z0 + r() * c,
				sp = pn(x / 26 + 70, z / 26) * 0.75 + (r() - 0.5) * 0.45,
				caso = r(),
				k = caso < 0.055 ? 4 : caso < 0.24 ? 3 : sp > 0.27 ? 1 : sp < -0.33 ? 2 : 0,
				S = SPECIE[k].s;
			mettiPianta(k, x, z, lerp(S[0], S[1], r()) * (0.8 + 0.35 * v), r() * TAU);
		}
	const inst = (g, m, max, col) => {
		const q = new THREE.InstancedMesh(g, m, max),
			I = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4);
		q.geometry = g.clone();
		q.geometry.setAttribute('aI', I);
		if (col) for (let i = 0; i < max; i++) I.setXYZW(i, ...col, 0);
		q.frustumCulled = false;
		q.matrixAutoUpdate = false;
		world.scene.add(q);
		return q;
	};
	SPECIE.forEach((S, k) => {
		for (const [lv, r0, r1, max] of [
			[0, 0, 19, 90],
			[1, 19, 70, 560]
		]) {
			const q = inst(S.f(lv), vivaMat({ inst: true, sw: 1, r0, r1, ink: 0.006, trama: 2.2 }), max, S.col);
			q.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
			q.count = 0;
			viva.near.push({ q, k, r0, r1, max, lv });
		}
	});
	// lontane: ferme, un gruppo ogni 150 metri, cosi si disegnano solo quelle che si guardano
	const G = new Map(),
		g = lontana(),
		m = vivaMat({ inst: true, lontano: true, r0: 70, ink: 0 });
	for (const o of prato.L) {
		const key = Math.floor((o.x + HALF) / 150) * 100 + Math.floor((o.z + HALF) / 150);
		if (!G.has(key)) G.set(key, []);
		G.get(key).push(o);
	}
	for (const L of G.values()) {
		const q = inst(g, m, L.length);
		const b = new THREE.Box3();
		L.forEach((o, i) => {
			q.setMatrixAt(i, matPianta(o));
			q.geometry.attributes.aI.setXYZW(i, ...SPECIE[o.k].col, 1);
			b.expandByPoint(_ip.set(o.x, o.y + 1, o.z));
		});
		q.userData.s = b.expandByScalar(3).getBoundingSphere(new THREE.Sphere());
		viva.far.push(q);
	}
}
const _vf = new THREE.Frustum(),
	_vm = new THREE.Matrix4();
function stepPrato() {
	const { cells, at, B } = prato,
		p = cam.position;
	_vf.setFromProjectionMatrix(_vm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
	for (const q of viva.far) q.visible = _vf.intersectsSphere(q.userData.s) && q.userData.s.center.distanceTo(p) - q.userData.s.radius < 900;
	if (Math.hypot(p.x - at[0], p.y - at[1], p.z - at[2]) < 3) return;
	prato.at = [p.x, p.y, p.z];
	const R = 74,
		L = [];
	for (let i = Math.floor((p.x - R) / B); i <= Math.floor((p.x + R) / B); i++)
		for (let j = Math.floor((p.z - R) / B); j <= Math.floor((p.z + R) / B); j++)
			for (const o of cells.get(i * 1000 + j) || []) {
				const d = Math.hypot(o.x - p.x, o.y - p.y, o.z - p.z);
				if (d < R && !(prato.salta && prato.salta(o))) L.push([d, o]); // salta: l'introduzione tiene libera la strada della tavola
			}
	L.sort((a, b) => a[0] - b[0]);
	for (const n of viva.near) n.q.count = n.q.userData.ombra = 0;
	for (const [d, o] of L)
		for (const n of viva.near)
			if (n.k === o.k && d > n.r0 - 8 && d < n.r1 + 3 && n.q.count < n.max) {
				n.q.setMatrixAt(n.q.count++, matPianta(o));
				if (d < 17) n.q.userData.ombra = n.q.count;
			}
	for (const n of viva.near) {
		n.q.visible = n.q.count > 0;
		n.q.instanceMatrix.needsUpdate = true;
	}
}
