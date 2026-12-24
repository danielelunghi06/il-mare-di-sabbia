'use strict';
// Lo specchio d'acqua nella grotta: riflette davvero roccia, cielo e ragazzo (una seconda ripresa da sotto il pelo dell'acqua,
// solo quando ci sei vicino), si increspa dove passi e manda riverberi sulle pareti.

const water = { u: null, m: null, cam: new THREE.PerspectiveCamera(), wade: 0, near: false, drop: 0 };
function buildWater() {
	const [px, pz, pr] = POOL,
		y = (world.poolY = groundAt(px, pz) + 0.95);
	U.uPool.value.set(px, y, pz, pr);
	// sabbia bagnata attorno alla riva
	for (let j = -14; j <= 14; j++)
		for (let i = -14; i <= 14; i++) {
			const x = px + i * 2,
				z = pz + j * 2;
			GA[gaAt(x, z) + 2] = 255 * (1 - sst(0.5, 1.7, groundAt(x, z) - y + 0.9));
		}
	// profondita levigata: la riva segue una curva morbida e non gli spigoli della griglia della sabbia
	const N = 192,
		C = (pr * 3.2) / N,
		q = new Uint8Array(N * N);
	for (let j = 0; j < N; j++)
		for (let i = 0; i < N; i++) {
			let h = 0;
			for (let b = -1; b < 2; b++)
				for (let a = -1; a < 2; a++)
					h +=
						((2 - Math.abs(a)) *
							(2 - Math.abs(b)) *
							groundAt(px + (i + 0.5 - N / 2) * C + a * 0.8, pz + (j + 0.5 - N / 2) * C + b * 0.8)) /
						16;
			q[j * N + i] = clamp((y - h + 0.5) / 1.5, 0, 1) * 255;
		}
	const tD = new THREE.DataTexture(q, N, N, THREE.RedFormat);
	tD.minFilter = tD.magFilter = THREE.LinearFilter;
	tD.needsUpdate = true;
	const w = (water.m = new THREE.Mesh(
		new THREE.CircleGeometry(pr * 1.6, 64),
		new THREE.ShaderMaterial({
			transparent: true,
			depthWrite: false,
			...KEEPA,
			uniforms: (water.u = {
				...U,
				tR: { value: null },
				tD: { value: tD },
				uTM: { value: new THREE.Matrix4() },
				uRK: { value: 0 },
				uWa: { value: 0 }
			}),
			vertexShader:
				'varying vec3 vW;varying vec4 vR;uniform mat4 uTM;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vR=uTM*w;gl_Position=projectionMatrix*viewMatrix*w;}',
			fragmentShader:
				COMMON +
				`varying vec3 vW;varying vec4 vR;uniform sampler2D tR,tD;uniform float uRK,uWa;
void main(){
 vec3 V=normalize(uCam-vW);vec2 p=vW.xz;float dp=texture2D(tD,(p-uPool.xz)/(uPool.w*3.2)+.5).r*1.5-.55+.04*(nS(p*1.9).r-.5);if(dp<=0.)discard;
 vec4 a=nS(p*.45+vec2(uT*.16,-uT*.10)),b=nS(p*1.25+vec2(-uT*.25,uT*.19)),c=nS(p*3.1+vec2(uT*.38,uT*.31));
 vec2 g=(a.rg-.5)*.55+(b.gb-.5)*.34+(c.br-.5)*.20,d=p-uP.xz;float r=length(d)+.01;g+=d/r*sin(r*8.-uT*7.5)*exp(-r*.75)*uWa*.8;
 vec3 n=normalize(vec3(g.x*.16,1.,g.y*.16));float F=.04+.96*pow(1.-max(dot(n,V),0.),5.);
 vec2 uv=vR.xy/vR.w+n.xz*vec2(.32,.55)*min(dp*1.5,1.);
 vec3 L=uSunC*.30+uAmbS*.55+uAmbA*.35,fake=outc(vec3(.30,.12,.05)*L*(.5+a.b));vec3 R=mix(fake,texture2D(tR,clamp(uv,.002,.998)).rgb,uRK);
 vec3 body=outc(vec3(.010,.066,.062)*L*2.2+lights(vW,n)*vec3(.03,.09,.09));
 float sp=pow(max(dot(reflect(-V,n),uSun),0.),240.)*shad(vW,vec3(0.,1.,0.));
 float k=(1.-exp(-dp*1.25))*.90,A=F+(1.-F)*k,rim=smoothstep(.0,.03,dp)*(1.-smoothstep(.03,.12,dp));
 vec3 o=(R*F+body*(1.-F)*k)/max(A,.001)+uSunC*sp*1.6;o=mix(o,vec3(.75,.80,.76)*(.35+.4*L),rim*.35);
 gl_FragColor=vec4(o,max(A,rim*.35)*smoothstep(0.,.025,dp));
}`
		})
	));
	w.rotation.x = -Math.PI / 2;
	w.position.set(px, y, pz);
	w.updateMatrixWorld();
	w.matrixAutoUpdate = false;
	w.renderOrder = 40;
	world.scene.add(w);
	sizeWater();
}
function sizeWater() {
	if (water.rt) water.rt.dispose();
	const k = gfx.alta ? 768 : 384;
	water.rt = new THREE.WebGLRenderTarget(k, k, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
	if (water.u) water.u.tR.value = water.rt.texture;
}
function stepWater(dt) {
	const [px, pz] = POOL,
		h = hero.pos,
		d = Math.hypot(h.x - px, h.z - pz),
		wet = d < POOL[2] * 1.6 && h.y < world.poolY - 0.02,
		sp = Math.hypot(hero.vel.x, hero.vel.z);
	water.near = d < 62;
	water.wade = damp(water.wade, wet ? clamp(0.25 + sp * 0.14, 0, 1) : 0, wet ? 6 : 1.2, dt);
	water.u.uWa.value = water.wade;
	U.uCau.value = water.near ? sst(62, 40, d) * (0.3 + 0.7 * clamp((SUN[1] - 0.25) / 0.4, 0, 1)) : 0;
	if (wet && sp > 1 && (water.drop -= dt * sp) < 0) {
		water.drop = 1.4;
		burst(h.x, world.poolY, h.z, 7, 2.2, 0.05, 0.45, 1, 9);
	}
}
const _wq = new THREE.Vector4(),
	_wt = new THREE.Vector3();
function drawWater(R) {
	const c = water.cam,
		Y = world.poolY,
		p = cam.position,
		u = water.u;
	if (casc.fresh && u.uRK.value > 0) return; // questo fotogramma rifa gia un'ombra lontana: vale il riflesso di prima
	u.uRK.value = 0;
	// la seconda ripresa costa: si fa solo se lo specchio e in campo e abbastanza vicino da distinguere che cosa riflette
	const far = Math.hypot(p.x - POOL[0], p.z - POOL[1]);
	if (!water.near || p.y < Y + 0.05 || far > 54) return;
	_fr.setFromProjectionMatrix(_pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
	if (!_fr.intersectsObject(water.m)) return;
	// telecamera specchiata sotto il pelo dell'acqua
	const e = cam.matrixWorld.elements;
	c.position.set(p.x, 2 * Y - p.y, p.z);
	_wt.set(p.x - e[8], 2 * Y - (p.y - e[9]), p.z - e[10]);
	c.up.set(e[4], -e[5], e[6]);
	c.lookAt(_wt);
	c.updateMatrixWorld();
	c.matrixWorldInverse.copy(c.matrixWorld).invert();
	c.projectionMatrix.copy(cam.projectionMatrix);
	c.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
	u.uTM.value
		.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
		.multiply(c.projectionMatrix)
		.multiply(c.matrixWorldInverse);
	const d = world.dome.material.uniforms,
		inv = _pm.copy(c.projectionMatrix).invert(),
		save = [d.uIP.value.clone(), d.uCW.value.clone()];
	d.uIP.value.copy(inv);
	d.uCW.value.copy(c.matrixWorld);
	// taglia via quello che sta sotto l'acqua
	const m = c.matrixWorldInverse.elements,
		P = c.projectionMatrix.elements,
		nx = m[4],
		ny = m[5],
		nz = m[6],
		k = -(nx * (m[4] * Y + m[12]) + ny * (m[5] * Y + m[13]) + nz * (m[6] * Y + m[14]));
	_wq.set((Math.sign(nx) + P[8]) / P[0], (Math.sign(ny) + P[9]) / P[5], -1, (1 + P[10]) / P[14]);
	const s = 2 / (nx * _wq.x + ny * _wq.y + nz * _wq.z + k * _wq.w);
	P[2] = nx * s;
	P[6] = ny * s;
	P[10] = nz * s + 1 - 0.003;
	P[14] = k * s;
	const sc = world.scene,
		vis = sc.children.map(o => o.visible);
	for (const o of sc.children)
		o.visible = o.visible && !!(o === world.dome || o.userData.cave || o === hero.obj || o === hero.skin || o === hero.coat.mesh);
	U.uCam.value.copy(c.position);
	R.setRenderTarget(water.rt);
	R.clear();
	[hero.skin.geometry, hero.lite] = [hero.lite, hero.skin.geometry];
	R.render(sc, c);
	[hero.skin.geometry, hero.lite] = [hero.lite, hero.skin.geometry];
	R.setRenderTarget(null);
	U.uCam.value.copy(p);
	sc.children.forEach((o, i) => (o.visible = vis[i]));
	d.uIP.value.copy(save[0]);
	d.uCW.value.copy(save[1]);
	u.uRK.value = sst(54, 44, far);
}
