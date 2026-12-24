'use strict';
// Il disegno della tecnologia: tinte piatte, inchiostro di spessore variabile, materiali diversi, usura.
// Di giorno i colori sono i suoi; la luce della luna li ruota verso l'opposto e accende le linee d'inchiostro.
// Finche non e capita resta di un tono neutro, ma cemento, lamiera, acciaio, rivestimento e vetro si distinguono lo stesso.

// ---------------------------------------------------------------- di che cosa e fatta una faccia, dedotto dal suo colore
const MAT = { pannello: 0, cemento: 1, acciaio: 2, rivestimento: 3, lamiera: 4, vetro: 5 };
function matOf(r, g, b) {
	const l = (r + g + b) / 3,
		x = r / (b + 1e-6),
		y = g / (b + 1e-6);
	if (l < 0.06) return MAT.acciaio;
	if (x > 0.33 && x < 0.43 && y > 0.74 && y < 0.83) return MAT.vetro;
	if (x > 0.68 && x < 0.76 && y > 0.82 && y < 0.89) return MAT.cemento;
	if (x > 0.55 && x < 0.66 && y > 0.68 && y < 0.78) return MAT.acciaio;
	if (x > 1 && x < 1.35 && l > 0.28) return MAT.rivestimento;
	if (r > g * 1.3) return MAT.lamiera;
	return MAT.pannello;
}

const TOON_FS =
	COMMON +
	`
precision highp sampler2DArray;
varying vec3 vW,vN,vC;varying vec4 vQ,vE,vM;uniform float uCol,uBase,uTop,uGlow,uHit,uLine,uPow,uIn,uDet;uniform vec3 uGlowC;uniform sampler2D uGA;uniform sampler2DArray uDT;
vec3 lunar(vec3 c,float a){float l=dot(c,vec3(.34,.44,.22));vec3 d=c-l,k=vec3(.57735);float s=sin(a),q=cos(a);d=d*q+cross(k,d)*s+k*dot(k,d)*(1.-q);return max(l*vec3(.60,.84,1.60)+d*1.3,0.);}
// tratteggio e retino disegnati SULLA superficie: la grana resta grande uguale a ogni distanza, passando piano da una misura all'altra
float strp(vec2 u){return smoothstep(.34,.20,abs(fract(u.x+u.y)-.5)*2.);}
float dott(vec2 u){vec2 q=fract(mat2(.7071,-.7071,.7071,.7071)*u)-.5;return smoothstep(.36,.26,length(q));}
void main(){
 vec3 n=normalize(vN),V=normalize(uCam-vW);if(!gl_FrontFacing)n=-n;
 float dist=length(uCam-vW),px=dist*uPx,sz=min(vQ.z,vQ.w),bld=step(.001,uDet);vec3 an=abs(n);
 float T=fogT(vW),fT=pow(T,.62);vec3 fc=fogc(-V);
 int M=int(vM.x*255./30.+.5);float hs=vM.y,opn=vM.z;
 vec2 su=gl_FragCoord.xy;if(uDet>0.){vec2 tg=normalize(vec2(n.z,-n.x)+1e-5);su=an.y>.75?vW.xz:vec2(dot(vW.xz,tg),vW.y);}
 // ---- luce: tre toni piatti. In ombra ogni faccia ha il suo, secondo dove guarda
 float vis=dot(n,uSun)>-.05?shad(vW,n):0.,vk=smoothstep(.22,.52,vis);
 float L=max(dot(n,uSun),0.)*uSunK,l1=smoothstep(.085,.125,L)*vk,l2=smoothstep(.60,.66,L)*vk;
 float lum=dot(uSunC,vec3(.333))+1e-3,al=dot(uAmbA+uAmbS,vec3(.333))+1e-3;
 vec3 sc=mix(vec3(1.),uSunC/lum,.42),ac=mix(vec3(1.),(uAmbA+uAmbS)/al,.55);
 float dir=.86+.30*smoothstep(-.25,.35,n.y)-.10*smoothstep(-.2,-.8,n.y)+.13*dot(n.xz,vec2(.8,-.6));
 float sk=mix(1.,mix(.30,.92,opn),uIn);
 // ---- colore e materia
 vec3 c=vC*vC;float gm=dot(c,vec3(.333));vec3 N;float dI=0.,dL=0.,wear=0.,wed=0.,shine=0.;
 if(M==1)N=vec3(.47,.435,.385)*(.42+1.62*gm);
 else if(M==2)N=vec3(.150,.150,.162)*(.62+2.2*gm);
 else if(M==3)N=vec3(.62,.585,.52)*(.55+.78*gm);
 else if(M==4)N=mix(vec3(.40,.335,.285),vec3(.46,.42,.35),smoothstep(.2,.35,gm));
 else if(M==5)N=vec3(.055,.078,.098);
 else N=mix(vec3(.235,.225,.215),vec3(.43,.40,.355),smoothstep(.06,.26,gm));
 N=mix(N,c*(dot(N,vec3(.4))+.05)/(gm+.06),M==5?.0:.24);
 if(uDet>0.){
  float tn=(.86+.28*hs);c*=tn;N*=tn;
  float ly=M==5?3.:float(M),sc_=M==1?.72:M==2?.5:M==3?.9:M==4?.42:1.;vec2 uv=su/(uDet*sc_)+hs*7.;
  float fd=(1.-smoothstep(uDet*14.,uDet*40.,dist))*smoothstep(.40,.65,sz)*smoothstep(.05,.30,abs(dot(n,V)))*(M==5?0.:1.);
  vec4 d=texture(uDT,vec3(uv,ly));dI=d.r*fd*(M==1?.55:M==4?.42:.62);float tv=mix(1.,.72+.56*d.g,fd);c*=tv;N*=tv;
  vec3 dk=gm>.14?vec3(.05,.055,.07):vec3(.60,.56,.47);c=mix(c,dk,d.b*fd*.85);N=mix(N,gm>.14?N*.45:N*2.2+.05,d.b*fd*.75);dL=smoothstep(.80,.35,d.a)*fd;
  // usura: macchie a bordo netto, piu fitte lungo gli spigoli, e colature
  float eg=min(min(vQ.x,vQ.z-vQ.x),min(vQ.y,vQ.w-vQ.y));vec4 w1=nS(su*.31+hs*40.),w2=nS(su*1.25+9.);
  float wf=w1.r*.46+w2.g*.34+nS(su*4.3).b*.20+.10*(1.-smoothstep(.0,.55,eg))*step(1.2,sz)+(nS(vec2(su.x*1.9,su.y*.16)).a-.5)*.20*(1.-an.y);
  float far=1.-smoothstep(120.,420.,dist),th=M==3?.690:M==1?.655:.640;wear=smoothstep(th,th+.012,wf)*far;wed=smoothstep(th-.030,th-.020,wf)*(1.-wear)*far;
  if(M==5)wear=wed=0.;
  vec3 rust=M==1?c*.62:M==3?vec3(.33,.30,.26):mix(vec3(.25,.095,.038),vec3(.36,.155,.06),w2.r);
  c=mix(c,rust,wear*(M==1?.7:.88)*mix(1.,.45,step(.5,uCol)));N=mix(N,M==1?N*.66:mix(rust,N*.62,.42),wear*.90);c*=1.-wed*.38;N*=1.-wed*.34;
 }
 shine=M==2?1.:M==3?.55:M==1?.0:M==5?.0:.75;shine*=1.-wear;
 // ---- giorno
 vec3 sh=c*vec3(.36,.41,.66)*ac*dir*sk+vec3(.010,.013,.030)*sk,li=c*vec3(1.07,1.0,.93)*sc+vec3(.014,.010,.004),hi=min(c*vec3(1.36,1.17,.95)*sc+vec3(.070,.050,.025),1.3);
 vec3 cel=mix(mix(sh,li,l1),hi,l2);
 vec3 ps=N*vec3(.345,.375,.505)*ac*dir*sk,pl=N*vec3(1.09,1.02,.93)*sc,ph=min(N*vec3(1.33,1.20,1.03)*sc+.02,1.2),paper=mix(mix(ps,pl,l1),ph,l2);
 // ---- notte: la luna ruota i colori
 float iri=3.30+.75*dot(n,V)+.35*sin(vW.y*.11+vW.x*.05);vec3 lc=lunar(c,iri);
 vec3 nsh=lc*vec3(.12,.15,.29)*dir*sk+vec3(.007,.010,.027)*sk,nli=lc*.62+vec3(.012,.022,.05),nhi=lc*1.05+vec3(.05,.10,.16);
 vec3 nc=mix(mix(nsh,nli,l1),nhi,l2);cel=mix(cel,nc,uNight);
 vec3 pn_=mix(N*vec3(.082,.122,.262)*dir*sk+vec3(.003,.006,.016),N*vec3(.42,.56,.88),l1)+vec3(.035,.06,.09)*l2;pn_=mix(pn_,mix(nsh*.8,lc*.42,l1),.26);paper=mix(paper,pn_,uNight);
 // ---- vetro: riflette il cielo a strisce, come lo si disegna
 if(M==5&&uDet>0.){vec3 R=reflect(-V,n);float az=atan(R.x,R.z),hz=.006+.050*nS(vec2(az*2.6+9.,1.5)).r+.016*nS(vec2(az*9.+40.,5.5)).g; // l'orizzonte riflesso e un profilo di dune
  vec3 sky=mix(fogc(R),uAmbS*.75+uAmbA*.4,smoothstep(.0,.45,R.y));sky=mix(sky,nal(vec3(.50,.335,.205))*(uSunC*max(uSun.y,0.)*.60+uAmbA*.55)+fogc(R)*.20,smoothstep(.003,-.003,R.y-hz));float fr=.20+.62*pow(1.-max(dot(n,V),0.),2.5);
  float dg=fract((su.x*.8+su.y*1.3)*.21+hs*7.),st=step(.52,dg)*step(dg,.70)+step(.78,dg)*step(dg,.82);vec3 gl=sky*(fr+st*.30)*mix(1.,.55,uIn);cel=mix(cel,cel*.55+gl,1.-uIn*.5);paper=mix(paper,paper*.8+gl*vec3(.92,.96,1.),1.-uIn*.5);}
 float h=clamp((vW.y-uBase)/(uTop-uBase),0.,1.);float kn=uCol>=.999?1.:uCol<=.001?0.:1.-smoothstep(uCol*1.15-.10,uCol*1.15,h+.03*sin(vW.x*.9+vW.z*.7));
 // ---- tratteggio in ombra
 float sg=max(7.,uScr*.0068),hatch,dots;
 if(uDet>0.){float lv=log2(px*sg*1.35),lf=smoothstep(.15,.85,fract(lv)),ls=exp2(floor(lv)),gz=smoothstep(.12,.42,abs(dot(n,V)));hatch=mix(strp(su/ls),strp(su/(ls*2.)),lf)*gz;dots=mix(dott(su/(ls*.8)),dott(su/(ls*1.6)),lf)*gz;}
 else{hatch=strp(su/sg);dots=dott(su/(sg*.8));}
 cel*=1.-dots*(1.-l1)*.18;paper*=1.-hatch*(1.-l1)*mix(.22,.13,uIn);
 // ---- polvere sui piani
 if(uDet>0.){float du=smoothstep(.6,.95,n.y)*(1.-uIn*.3)*smoothstep(.34,.52,nS(vW.xz*.7+vW.y).r*.6+nS(vW.xz*2.9).g*.4)*.75;vec3 dc=mix(vec3(.21,.155,.125)*ac*sk,vec3(.56,.36,.205)*sc,l1)*mix(vec3(1.),vec3(.22,.34,.62),uNight);paper=mix(paper,dc,du);cel=mix(cel,dc,du*.7);}
 float edge=uCol>.001&&uCol<.999?smoothstep(.05,.0,abs(h-uCol*1.15+.05)):0.;
 cel=mix(paper,cel,kn);
 vec3 ll=lights(vW,n);float lm=max(ll.r,max(ll.g,ll.b)),lx=lm*3.5+.6;ll*=((floor(lx)+smoothstep(.62,1.,fract(lx)))/3.5*.6+lm*.4)/max(lm,.001);cel+=(mix(N*1.25+.02,c,kn)+.03)*ll*.95;
 // ---- inchiostro: spesso sui bordi grandi, sottile sui piccoli, con la mano che trema un poco
 float d=min(min(vQ.x,vQ.z-vQ.x),min(vQ.y,vQ.w-vQ.y));
 float lw=uLine;if(uDet>0.)lw*=(.50+.95*smoothstep(.6,6.,sz))*(.66+.68*nS(su*.9+3.).r);
 float w=clamp(lw/px,1.05,5.5)*.5;float ink=(1.-smoothstep(w-.5,w+.6,d/px))*clamp(sz/px*.28-.25,0.,1.);
 float ed=d/px-w,hl=smoothstep(.2,1.,ed)*(1.-smoothstep(1.5,2.8,ed))*smoothstep(12.,26.,sz/px)*shine*(1.-uIn*.6);cel+=(cel*.55+.035)*hl*mix(.30,1.,l1); // filo di luce accanto all'inchiostro
 ink=max(ink,dI);float far=1.-smoothstep(180.,1100.,dist)*.62;
 float mo=uNight*(.25+.75*l1)*(1.-uIn*.5);vec3 inkc=mix(vec3(.012,.013,.026),mix(vec3(.24,.33,.46),mix(vec3(.10,.85,1.),vec3(1.,.22,.75),smoothstep(-.4,.6,sin(vW.y*.07+vW.x*.04+vW.z*.04))),kn),mo);
 cel=mix(cel,inkc,ink*mix(1.,far,kn)*mix(.95,.80,uNight));float ig=ink*mo*kn*.55*far;
 // ---- luci: accese quando il palazzo ha corrente o e stato capito; di notte ne resta qualcuna fioca, senza colore
 float e=vE.a*16.,al_=max(kn,uPow),re=bld*uNight*step(.45,fract(hs*17.3))*.55*(1.-al_);vec3 en=vE.rgb;float ew=smoothstep(.3,1.,e)*mix(.30,1.,smoothstep(.35,2.2,sz/px)),on=ew*max(al_,re);en=mix(vec3(.95,.72,.42),en,max(al_,1.-bld));
 if(dL>0.&&e<.3){on=dL*al_*(.80+.20*sin(uT*.9+dot(floor(su*.4),vec2(2.3,1.7))));en=mix(vec3(.05,.8,1.),vec3(1.,.25,.55),step(.5,fract(sin(dot(floor(su*.4),vec2(12.99,78.23)))*437.58)));}
 vec3 ne=en*1.15+.16;
 cel=mix(cel,uGlowC*1.1+.15,uGlow*max(smoothstep(.3,1.,vE.a*16.),.22));
 vec3 o=cel*fT+fc*(1.-fT);
 o=mix(o,ne*(.45+.55*fT)+fc*(1.-fT)*.35,on);o+=vec3(.2,.9,1.)*edge*1.4*fT;
 vec3 g=mix(pow(clamp(o,0.,1.),vec3(.4545)),outc(o),clamp((1.-fT)*1.4,0.,1.));
 float a=clamp(max(on*clamp(.35+vE.a,0.,1.),max(ig,edge+uGlow*.7))*fT*uSat,0.,1.);
 // ---- la sabbia si accumula contro i muri: vera, non disegnata, con un bordo irregolare
 if(uDet>0.&&vW.y<uBase+16.){float gh=vW.y-gndH(vW.xz),nz=nS(su.xx*vec2(.23,.31)+hs*3.).r*.62+nS(vec2(su.x*.9,3.)).g*.28+nS(su*3.7).b*.10,top=.10+1.15*nz*nz,s=smoothstep(.05,-.03,gh-top)*(1.-smoothstep(.45,.9,-n.y));
  vec3 sc2=mix(vec3(.43,.25,.135),vec3(.62,.375,.205),nS(su*1.7).r)*(.90+.20*nS(su*31.).g);vec3 up=normalize(n*.25+vec3(0.,1.,0.));
  vec3 sl=nal(sc2)*(uSunC*1.18*max(dot(up,uSun),0.)*vis+ambient(up)*1.05*max(texture2D(uGA,(vW.xz+${HALF.toFixed(1)})/${SIZE.toFixed(1)}).r,.10)*(.8+.2*smoothstep(-.2,.5,gh)))+sc2*lights(vW,up);
  float dust=smoothstep(top+2.6,top,gh)*.55*smoothstep(.30,.62,nS(su*vec2(.8,.35)+5.).r+.25*(1.-smoothstep(top,top+1.,gh)))*(1.-an.y*.5);vec3 sg2=outc(sl*T+fc*(1.-T));g=mix(g,sg2,max(s,dust));a*=1.-s;}
 g=mix(g,vec3(1.)-step(.5,g.g)*.96,uHit);
 float l=dot(g,vec3(.333));g=clamp(g+(g-l)*mix(.05,.16,kn),0.,1.);gl_FragColor=vec4(mix(vec3(l),g,uSat),a);
}`;
const TOON_VS = `attribute vec4 aC,aE,aQ,aM;varying vec3 vW,vN,vC;varying vec4 vQ,vE,vM;
void main(){mat4 M=modelMatrix;
#ifdef USE_INSTANCING
 M=instanceMatrix;
#endif
 vec4 w=M*vec4(position,1.);vW=w.xyz;vN=mat3(M)*normal;vC=aC.rgb;vE=aE;vM=aM;float s=length(M[0].xyz);vN/=s;vQ=aQ*s;gl_Position=projectionMatrix*viewMatrix*w;}`;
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

// ---------------------------------------------------------------- trame dei materiali, disegnate al volo una volta sola
// cinque fogli: pannelli, cemento, acciaio, rivestimento, lamiera. In ognuno
// rosso = inchiostro, verde = tono, blu = vernice e sigle, trasparenza = spie
function detailTexture() {
	const S = 1024,
		K = 5,
		D = new Uint8Array(S * S * 4 * K),
		r = rng(2077);
	let ink, tone, dec, led;
	const mk = v => {
			const c = document.createElement('canvas');
			c.width = c.height = S;
			const g = c.getContext('2d', { willReadFrequently: true });
			g.fillStyle = v;
			g.fillRect(0, 0, S, S);
			g.strokeStyle = g.fillStyle = '#fff';
			g.lineJoin = 'miter';
			return g;
		},
		foglio = (k, f) => {
			ink = mk('#000');
			tone = mk('#808080');
			dec = mk('#000');
			led = mk('#000');
			f();
			const a = [ink, tone, dec, led].map(g => g.getImageData(0, 0, S, S).data),
				o = k * S * S * 4;
			for (let i = 0; i < S * S * 4; i += 4) {
				D[o + i] = a[0][i];
				D[o + i + 1] = a[1][i];
				D[o + i + 2] = a[2][i];
				D[o + i + 3] = 255 - a[3][i];
			}
		},
		grey = v => `rgb(${v | 0},${v | 0},${v | 0})`,
		L = (x0, y0, x1, y1, w = 3) => {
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
		bolt = (x, y, q = 4) => {
			ink.beginPath();
			ink.arc(x, y, q, 0, 7);
			ink.fill();
		},
		glyph = (x, y, s, n) => {
			for (let i = 0; i < n; i++)
				for (let a = 0; a < 5; a++)
					for (let b = 0; b < 3; b++)
						if (r() < 0.5) {
							dec.fillRect(x + i * s * 4.4 + b * s, y + a * s, s, s);
							if (b < 2) dec.fillRect(x + i * s * 4.4 + (3 - b) * s, y + a * s, s, s);
						}
		},
		crack = (x, y, a, n) => {
			// crepa: una linea spezzata che si assottiglia, disegnata anche oltre i bordi perche la trama si ripete
			for (const [ox, oy] of [
				[0, 0],
				[S, 0],
				[-S, 0],
				[0, S],
				[0, -S]
			]) {
				const q = rng((x * 7 + y * 13) | 0);
				let px = x + ox,
					py = y + oy,
					g = a;
				for (let i = 0; i < n; i++) {
					const l = 12 + 26 * q(),
						nx = px + Math.cos(g) * l,
						ny = py + Math.sin(g) * l;
					L(px, py, nx, ny, 3.2 * (1 - i / n) + 0.8);
					if (q() < 0.18) L(nx, ny, nx + Math.cos(g + 1.1) * l * 1.4, ny + Math.sin(g + 1.1) * l * 1.4, 1.2);
					px = nx;
					py = ny;
					g += (q() - 0.5) * 1.3;
				}
			}
		},
		drip = (x, y, w, h, v) => {
			const g = tone.createLinearGradient(0, y, 0, y + h);
			g.addColorStop(0, `rgba(${v},${v},${v},.55)`);
			g.addColorStop(1, `rgba(${v},${v},${v},0)`);
			tone.fillStyle = g;
			tone.fillRect(x, y, w, h);
		};
	const leaf = (x, y, w, h) => {
		tone.fillStyle = grey(90 + r() * 130);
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
		if (q < 0.14 && m > 50) {
			const n = (h / 13) | 0;
			for (let i = 1; i < n; i++) L(x + 22, y + i * 13, x + w - 22, y + i * 13, 4);
			tone.fillStyle = 'rgba(0,0,0,.45)';
			tone.fillRect(x + 20, y + 10, w - 40, h - 20);
		} else if (q < 0.26 && m > 70) {
			const k = 20 + r() * 14;
			B(x + k, y + k, w - 2 * k, h - 2 * k, 2.5);
			tone.fillStyle = 'rgba(255,255,255,.22)';
			tone.fillRect(x + k, y + k, w - 2 * k, h - 2 * k);
		} else if (q < 0.33 && w > 90) {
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
		} else if (q < 0.45 && w > 100 && h > 50) glyph(x + 22, y + h / 2 - 16, 5 + r() * 3, Math.min(5, ((w - 40) / 30) | 0));
		else if (q < 0.5 && m > 90) {
			ink.lineWidth = 3;
			for (const k of [0.32, 0.24]) {
				ink.beginPath();
				ink.arc(x + w / 2, y + h / 2, m * k, 0, 7);
				ink.stroke();
			}
			for (let i = 0; i < 6; i++) bolt(x + w / 2 + Math.cos(i * 1.047) * m * 0.28, y + h / 2 + Math.sin(i * 1.047) * m * 0.28);
		} else if (q < 0.58 && m > 60) {
			for (let i = 0; i < 3; i++) {
				const yy = y + 18 + i * 9;
				L(x + 14, yy, x + w * 0.55, yy, 2.5);
				L(x + w * 0.55, yy, x + w * 0.55 + 18, yy + 18, 2.5);
				L(x + w * 0.55 + 18, yy + 18, x + w - 8, yy + 18, 2.5);
			}
		} else if (q < 0.64) {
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
		if (d === 0 || (d < 4 && r() < 0.24) || Math.max(w, h) < 90) return leaf(x, y, w, h);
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
	foglio(MAT.pannello, () => cut(0, 0, S, S, 6));
	foglio(MAT.cemento, () => {
		// casseforme: lastre larghe, fori dei tiranti, crepe, colature d'acqua
		for (let j = 0; j < 4; j++)
			for (let i = 0; i < 2; i++) {
				const x = i * 512 + (j % 2) * 256,
					y = j * 256;
				for (const o of [0, -S]) {
					tone.fillStyle = grey(104 + r() * 52);
					tone.fillRect(x + o, y, 512, 256);
					B(x + o, y, 512, 256, 2.6);
					for (const [a, b] of [
						[84, 60],
						[428, 60],
						[84, 196],
						[428, 196]
					])
						bolt(x + o + a, y + b, 5.5);
				}
			}
		for (let i = 0; i < 46; i++) drip(r() * S, ((r() * 4) | 0) * 256, 8 + r() * 46, 90 + r() * 200, r() < 0.7 ? 20 : 235);
		for (let i = 0; i < 9; i++) crack(r() * S, r() * S, r() * 7, 7 + ((r() * 9) | 0));
		for (let i = 0; i < 500; i++) bolt(r() * S, r() * S, 0.8 + r() * 1.3);
	});
	foglio(MAT.acciaio, () => {
		// travi: chiodi in fila, fazzoletti, cordoni di saldatura
		for (let i = 0; i < 4; i++) {
			tone.fillStyle = grey(96 + 64 * (i % 2));
			tone.fillRect(i * 256, 0, 256, S);
			L(i * 256, 0, i * 256, S, 4);
			L(i * 256 + 26, 0, i * 256 + 26, S, 1.8);
			for (let k = 0; k < 16; k++) {
				bolt(i * 256 + 13, k * 64 + 32, 5);
				if (i % 2) bolt(i * 256 + 242, k * 64 + 32, 5);
			}
		}
		for (const y of [0, 340, 700]) {
			L(0, y, S, y, 5);
			for (let x = 6; x < S; x += 12) L(x, y - 6, x + 5, y + 6, 1.6);
		}
		for (let i = 0; i < 26; i++) drip(r() * S, r() * S * 0.7, 6 + r() * 20, 80 + r() * 160, 20);
	});
	foglio(MAT.rivestimento, () => {
		// lastre lisce e grandi, giunti sottili, poche sigle
		const X = [0, 300, 560, S],
			Y = [0, 210, 520, 740, S];
		for (let j = 0; j < 4; j++)
			for (let i = 0; i < 3; i++) {
				const x = X[i],
					y = Y[j],
					w = X[i + 1] - x,
					h = Y[j + 1] - y;
				tone.fillStyle = grey(116 + r() * 34);
				tone.fillRect(x, y, w, h);
				B(x, y, w, h, 2.4);
				for (const a of [16, w - 16]) for (const b of [16, h - 16]) bolt(x + a, y + b, 3);
				const q = r();
				if (q < 0.25) glyph(x + 40, y + h - 70, 8, 3);
				else if (q < 0.4) for (let k = 0; k < 6; k++) L(x + w * 0.55, y + 40 + k * 12, x + w - 40, y + 40 + k * 12, 4);
				else if (q < 0.5) dec.fillRect(x + 3, y + h * 0.62, w - 6, 22);
			}
		for (let i = 0; i < 20; i++) drip(r() * S, Y[(r() * 4) | 0], 5 + r() * 24, 60 + r() * 130, 30);
	});
	foglio(MAT.lamiera, () => {
		// lamiera grecata: coste verticali, sormonti, toppe avvitate
		for (let i = 0; i < 32; i++) {
			tone.fillStyle = grey(i % 2 ? 98 : 158);
			tone.fillRect(i * 32, 0, 32, S);
			L(i * 32, 0, i * 32, S, i % 2 ? 2.6 : 1.3);
		}
		for (const y of [0, 420]) {
			tone.fillStyle = 'rgba(0,0,0,.35)';
			tone.fillRect(0, y, S, 14);
			L(0, y, S, y, 5);
			for (let i = 0; i < 16; i++) bolt(i * 64 + 16, y + 26, 4);
		}
		for (let i = 0; i < 5; i++) {
			const x = ((r() * 26) | 0) * 32,
				y = 60 + r() * 820,
				w = 96 + ((r() * 3) | 0) * 32,
				h = 70 + r() * 70;
			ink.fillStyle = '#000';
			ink.fillRect(x, y, w, h);
			ink.fillStyle = '#fff';
			tone.fillStyle = grey(90 + r() * 100);
			tone.fillRect(x, y, w, h);
			B(x, y, w, h, 4);
			for (const a of [10, w - 10]) for (const b of [10, h - 10]) bolt(x + a, y + b, 4);
		}
		for (let i = 0; i < 30; i++) drip(r() * S, r() < 0.5 ? 14 : 434, 6 + r() * 22, 100 + r() * 260, 14);
	});
	const t = new THREE.DataTexture2DArray(D, S, S, K);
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
