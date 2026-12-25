'use strict';
// Il cielo e i muri secondo la storia: la luna spezzata si vede anche di giorno, i suoi resti sono polvere e sassi in un anello,
// e sui palazzi il labirinto del virus sale da terra come un lichene.

function sostituisci(m, coppie) {
	// cambia pezzi di un disegno gia scritto; se un pezzo non c'e piu lo dice, cosi non si rompe in silenzio
	for (const [a, b] of coppie) {
		if (!m.fragmentShader.includes(a)) console.warn('aspetto: manca ' + a.slice(0, 60));
		m.fragmentShader = m.fragmentShader.replace(a, b);
	}
	m.needsUpdate = true;
}
const lunaG = { value: 0 }; // quanto la luna e quella pallida del giorno
function aspettoCielo(renderer) {
	const m = world.dome.material;
	m.uniforms.uGi = lunaG;
	sostituisci(m, [
		['uniform float uMix,', 'uniform float uGi,uMix,'],
		['c+=vec3(.10,.17,.34)*(exp(', 'c+=(1.-uGi)*vec3(.10,.17,.34)*(exp('],
		[
			'c=mix(c,mix(c*.5+mc*vec3(1.,.72,.55)*.55,mc,hz),m.a*uMK*(1.-k.a*.55)*smoothstep(-.02,.03,el));em=max(em,m.a*uMK',
			'vec3 gi=c*vec3(.90,.94,.98)+mc*vec3(.60,.62,.62)*.62;c=mix(c,mix(mix(c*.5+mc*vec3(1.,.72,.55)*.55,mc,hz),gi,uGi),m.a*uMK*(1.-k.a*mix(.55,.85,uGi))*smoothstep(-.02,mix(.03,.16,uGi),el));em=max(em,(1.-uGi)*m.a*uMK'
		]
	]);
	// l'anello: polvere continua e sassi, non trattini
	const s = skyB.sc.children[0].material;
	sostituisci(s, [
		[
			'rg=max(rg,(1.-smoothstep(ww*.8,ww*1.05,abs(rq-o)))*smoothstep(.44,.50,texture2D(uNoise,vec2(ph*20.+50.,7.+o*300.)/256.).r)*al);}',
			'float gr=vn(vec2(ph*26.+o*900.,rq*260.),4),sa=smoothstep(.70,.86,texture2D(uNoise,vec2(ph*150.+o*70.,rq*900.)/256.).r);rg=max(rg,exp(-pow(abs(rq-o)/(ww*1.25),2.))*(.10+.62*smoothstep(.38,.72,gr)+.45*sa)*al);}'
		],
		['uSk[4]*.5,exp(-(ang/.8)*(ang/.8))),uDay)*.8;', 'uSk[4]*.5,exp(-(ang/.8)*(ang/.8))),uDay)*mix(.8,.46,uDay);']
	]);
	paintSky(renderer, true);
}
function stepLuna() {
	if (!world.dome || clock.t >= clock.day) {
		lunaG.value = 0;
		return;
	}
	const u = world.dome.material.uniforms,
		a = -0.62,
		e = 0.27;
	u.uMD.value.set(Math.cos(e) * (AZ[0] * Math.cos(a) + BZ[0] * Math.sin(a)), Math.sin(e), Math.cos(e) * (AZ[2] * Math.cos(a) + BZ[2] * Math.sin(a)));
	u.uMK.value = sst(-1, 7, clock.el) * U.uSto.value;
	lunaG.value = 1;
}

// ---------------------------------------------------------------- il virus sui muri
const MURO_GL = `
 if(uDet>1.&&uSto>.5){ // labirinto che sale da terra: rilievo scuro, orlo chiaro, di notte un filo di luce
  float hh=vW.y-uBase;vec2 vu=su/(uDet>8.?15.:9.);float gw=nS(su*.055+hs*0.).r*.55+nS(su*.16+7.).g*.30+nS(su*.5).b*.15,al2=gw*1.25-hh/(uDet>8.?120.:62.)-.30+.16*uIn;
  if(al2>.0){vec3 t=texture2D(uVI,vu).rgb;float aw=fwidth(t.r)*.8+.03,th=mix(.96,.47,smoothstep(0.,.42,al2)),Lx=smoothstep(th-aw,th+aw,t.r)*(1.-smoothstep(160.,420.,dist)),
    bo=smoothstep(.13,.02,abs(t.r-th))*(1.-smoothstep(50.,190.,dist))*smoothstep(0.,.12,al2);
   float rl=clamp(.5+dot(t.gb-.5,vec2(.9,1.6)),0.,1.);vec3 vc=mix(vec3(.050,.085,.060),vec3(.105,.140,.070),rl)*mix(1.,1.7,l1);vc=mix(vc,vc*vec3(.34,.50,.95),uNight);
   cel=mix(cel,vc,Lx*.86);cel=mix(cel,mix(vec3(.23,.27,.12)*mix(.5,1.5,l1),vec3(.03,.10,.13),uNight),bo*.42*(1.-Lx));vir=bo*uNight*(.35+.65*sin(uT*.9+t.r*9.-hh*.22)*.5+.32)*T;}
 }`;
function aspettoMuri() {
	for (const m of blds.flatMap(b => [b.extM, b.intM])) {
		m.uniforms.uVI = U.uVI;
		m.uniforms.uSto = U.uSto;
		sostituisci(m, [
			['uniform sampler2DArray uDT;', 'uniform sampler2DArray uDT;uniform sampler2D uVI;uniform float uSto;'],
			[' cel=mix(paper,cel,kn);\n', ' cel=mix(paper,cel,kn);float vir=0.;' + MURO_GL + '\n'],
			[' vec3 g=mix(pow(clamp(o,0.,1.),vec3(.4545))', ' o+=vec3(.05,.75,.55)*vir*.8;\n vec3 g=mix(pow(clamp(o,0.,1.),vec3(.4545))'],
			['float a=clamp(max(on*clamp(.35+vE.a,0.,1.)', 'float a=clamp(max(max(vir*.5,on)*clamp(.35+vE.a,0.,1.)']
		]);
	}
}

// ---------------------------------------------------------------- il virus sulla carne: quando l'animale e tranquillo sembra solo un animale,
// quando attacca il labirinto gli cresce addosso e si accende
const CARNE_GL = `
 vec3 lb=texture2D(uVI,p.zy*.34).rgb*w.x+texture2D(uVI,p.xz*.34+.3).rgb*w.y+texture2D(uVI,p.xy*.34+.6).rgb*w.z;
 float lm=smoothstep(.0,.24,nS(p.xz*.8+p.y*.6+3.).r+.26*no.y-mix(.74,.44,uAcc))*(1.-smoothstep(9.,34.,dist))*(1.-mem)*(1.-pas*.6),ls=smoothstep(.50,.60,lb.r)*lm,lo=smoothstep(.13,.01,abs(lb.r-.56))*lm;
 c*=1.-.50*ls;`;
function aspettoBestie() {
	const visti = new Set(),
		cambia = o => {
			const m = o.material;
			if (!m || visti.has(m) || !m.fragmentShader || !m.fragmentShader.includes('float ggx(') || m.fragmentShader.includes('lb=texture2D')) return;
			visti.add(m);
			m.uniforms.uVI = U.uVI;
			sostituisci(m, [
				['uniform sampler2D uGA,uCN;', 'uniform sampler2D uGA,uCN,uVI;'],
				[' // ---- luce\n', CARNE_GL + '\n // ---- luce\n'],
				[' float T=fogT(vW);vec3 o=lit*T', ' lit+=mix(uAccC,vec3(.05,.9,.7),.25)*uAcc*(lo*(.62+.38*sin(uT*5.+p.z*4.+p.x*3.))+ls*.10);\n float T=fogT(vW);vec3 o=lit*T'],
				['clamp(uAcc*mem*.05,0.,1.)', 'clamp(uAcc*(mem*.05+lo*.10),0.,1.)']
			]);
		};
	for (const b of [...beasts, vet.nuovo]) b && b.obj && b.obj.traverse(cambia);
	for (const o of storia.tutti) o.traverse(cambia);
}
