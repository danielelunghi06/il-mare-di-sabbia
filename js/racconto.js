'use strict';
// La storia detta: l'inizio sulla parete dipinta, i testi, le cose che la tribu capisce a modo suo, le voci dell'accampamento, il giro guidato.
// TUTTI I TESTI SONO PROVVISORI, tranne quelli dell'inizio che vengono dalla lore di Daniele.

const rac = { on: false, t: 0, i: -1, giro: null, visto: false };

// ---------------------------------------------------------------- la mano della tribu sullo schermo
const PIGM = { r: [150, 42, 20], g: [30, 22, 18], b: [242, 232, 208] };
function tinta(p, o = {}) {
	// dai canali della pittura (ocra, carbone, gesso) ai colori veri, con il fondo trasparente
	const { width: w, height: h } = p.c,
		I = p.g.getImageData(0, 0, w, h),
		D = I.data,
		{ r, g, b } = { ...PIGM, ...o };
	for (let i = 0; i < D.length; i += 4) {
		const R = D[i] / 255,
			G = D[i + 1] / 255,
			B = D[i + 2] / 255,
			a = Math.max(R, G, B) * (D[i + 3] / 255);
		if (a <= 0) continue;
		const s = R + G * 1.4 + B;
		for (let k = 0; k < 3; k++) D[i + k] = (r[k] * R + g[k] * G * 1.4 + b[k] * B) / s;
		D[i + 3] = 255 * Math.min(1, a * 1.06);
	}
	const c = document.createElement('canvas');
	c.width = w;
	c.height = h;
	c.getContext('2d').putImageData(I, 0, 0);
	return c;
}
// lettere: quelle di carne sono pennellate, le A sono circuiti
const LETT = {
	I: [[[0.5, 0], [0.47, 0.5], [0.52, 1]]],
	L: [[[0.2, 0], [0.17, 0.5], [0.2, 0.97], [0.55, 0.94], [0.86, 0.98]]],
	M: [[[0.05, 1], [0.12, 0.45], [0.2, 0.02], [0.36, 0.42], [0.5, 0.72], [0.66, 0.4], [0.82, 0.02], [0.88, 0.5], [0.95, 1]]],
	R: [[[0.2, 1], [0.18, 0.5], [0.2, 0.03]], [[0.2, 0.04], [0.62, 0.05], [0.8, 0.24], [0.6, 0.46], [0.22, 0.5]], [[0.42, 0.5], [0.62, 0.74], [0.86, 1]]],
	E: [[[0.82, 0.03], [0.4, 0.02], [0.2, 0.06], [0.18, 0.5], [0.2, 0.95], [0.45, 0.98], [0.86, 0.95]], [[0.2, 0.48], [0.45, 0.47], [0.7, 0.48]]],
	D: [[[0.2, 0.02], [0.18, 0.5], [0.2, 0.98]], [[0.14, 0.03], [0.56, 0.06], [0.86, 0.32], [0.86, 0.68], [0.56, 0.94], [0.14, 0.98]]],
	S: [[[0.82, 0.14], [0.6, 0.02], [0.3, 0.05], [0.18, 0.25], [0.36, 0.44], [0.64, 0.55], [0.82, 0.76], [0.66, 0.96], [0.36, 0.98], [0.15, 0.86]]],
	B: [[[0.2, 0.02], [0.18, 0.5], [0.2, 0.98]], [[0.14, 0.03], [0.56, 0.05], [0.72, 0.24], [0.54, 0.44], [0.22, 0.48]], [[0.3, 0.48], [0.66, 0.54], [0.84, 0.74], [0.62, 0.95], [0.14, 0.98]]]
};
function insegnaTitolo() {
	const p = new Pittura(2360, 860, 12),
		{ OCRA, GESSO } = pitt,
		scrivi = (t, x, y, h, w) => {
			for (const c of t) {
				if (c === ' ') {
					x += h * 0.42;
					continue;
				}
				const l = c === 'I' ? 0.34 : c === 'M' ? 0.92 : 0.68,
					q = ([a, b]) => [x + (c === 'I' ? (a - 0.5) * 0.3 + 0.17 : a * l) * h, y + b * h];
				if (c === 'A') {
					// circuito: linee a 45 gradi, nodi alle estremita
					const S = [
						[[0.06, 1], [0.06, 0.42], [0.34, 0.06], [0.52, 0.06], [0.7, 0.3], [0.7, 1]],
						[[0.06, 0.64], [0.44, 0.64], [0.56, 0.76]]
					].map(P => P.map(([a, b]) => [x + a * h, y + b * h]));
					for (const P of S) p.segno(P, w * 0.72, OCRA, { dritto: true, punta: 0, a: 0.75, secco: 0.01 });
					for (const P of [S[0][0], S[0][5], S[1][2]]) for (let k = 0; k < 3; k++) p.tocco(P[0] * p.k, P[1] * p.k, w * 0.86 * p.k, OCRA, 0.95);
					x += 0.92 * h;
					continue;
				}
				for (const P of LETT[c]) p.segno(P.map(q), w, GESSO, { punta: 0.35, a: 0.8, secco: 0.02 });
				x += (l + 0.16) * h;
			}
			return x;
		};
	p.k = 1; // misure in punti, la tela e piu larga di una parete
	scrivi('IL MARE', 40, 60, 330, 56);
	scrivi('DI SABBIA', 40, 480, 330, 56);
	return tinta(p, { r: [206, 66, 30] });
}

// ---------------------------------------------------------------- aspetto delle schermate: pelle, ocra, carbone. Il ciano resta solo alle macchine
{
	const s = document.createElement('style');
	s.textContent = `
:root{--ink:#1b110b;--yel:#dd6a31;--pap:#e6d2ab;--pet:#3b2015;--mag:#b3301d;--rust:#5a2413}
.pan{border-radius:14px 18px 12px 20px/18px 12px 20px 14px;box-shadow:0 10px 34px rgba(10,6,3,.55),inset 0 0 46px rgba(120,72,34,.42);border-width:2px;outline:2px dashed rgba(92,52,26,.55);outline-offset:-10px}
.btn{border-width:2px;box-shadow:0 4px 0 #1b110b;border-radius:10px 14px 9px 15px/13px 9px 15px 10px;color:#fff6e4;text-shadow:0 1px 0 rgba(27,17,11,.55)}
.btn.w{color:var(--ink);text-shadow:none}
#imp span.on,.ab.y{color:#fff6e4}
button:focus-visible{outline-color:#f0a36c!important}
#title h1{font-size:0;line-height:0;text-shadow:none}
#title h1 canvas{width:min(460px,72vw);height:auto;display:block;filter:drop-shadow(0 2px 0 rgba(27,17,11,.9)) drop-shadow(0 0 14px rgba(27,17,11,.55))}
#title .how{display:none}
@media (max-aspect-ratio:9/10){#title .row{display:grid;grid-template-columns:auto auto;gap:10px;justify-content:start}#title .row .btn{min-height:46px;padding:0 14px;font-size:16px}#title .row[hidden]{display:none}#title p{margin:8px 0 12px;font-size:15px}#title h1 canvas{width:min(330px,72vw)}}
@media (max-height:460px){#title h1 canvas{width:min(290px,36vw)}}
#rac{position:fixed;inset:0;pointer-events:none;display:grid;align-items:end;justify-items:center;background:linear-gradient(rgba(10,6,4,.92),transparent 16%,transparent 58%,rgba(10,6,4,.94) 92%);opacity:0;transition:opacity .9s}
#rac.on{opacity:1}
#rac p{margin:0 0 max(9vh,54px);padding:0 24px;max-width:23em;text-align:center;font-weight:600;font-size:clamp(20px,3.1vw,31px);line-height:1.32;color:#f3e4c4;text-shadow:0 2px 10px #0a0604;opacity:0;transition:opacity .8s;text-wrap:balance}
#rac p.on{opacity:1}
#rac button{position:absolute;right:max(16px,env(safe-area-inset-right));top:max(14px,env(safe-area-inset-top));pointer-events:auto;min-height:44px;padding:0 18px;font-weight:700;font-size:16px;color:#f3e4c4;background:rgba(27,17,11,.6);border:2px solid rgba(243,228,196,.4);border-radius:10px}
#nero{position:fixed;inset:0;background:#0a0604;opacity:0;pointer-events:none;transition:opacity .6s}
#giro{position:fixed;inset:0;pointer-events:none}
#gtx{position:absolute;left:max(18px,env(safe-area-inset-left));top:max(16px,env(safe-area-inset-top));max-width:min(460px,calc(100vw - 36px));padding:14px 18px 15px;background:rgba(27,17,11,.74);border-left:5px solid var(--yel);color:#f3e4c4}
#gtx small{display:block;font-weight:700;font-size:14px;color:#f0a36c}
#gtx h2{margin:2px 0 0;font-size:clamp(23px,3.2vw,34px);line-height:1.06}
#gtx p{margin:8px 0 0;font-size:clamp(15px,1.9vw,17px);line-height:1.38}
#gbt{position:absolute;left:0;right:0;bottom:0;padding:26px 12px max(16px,env(safe-area-inset-bottom));display:flex;flex-wrap:wrap;gap:10px;justify-content:center;background:linear-gradient(transparent,rgba(10,6,4,.6))}
#gbt .btn{pointer-events:auto;min-height:46px;padding:0 17px;font-size:16px;white-space:nowrap}
@media (max-width:520px){#gbt{gap:8px}#gbt .btn{min-height:44px;padding:0 12px;font-size:15px}}
#rep{align-items:center;justify-items:center;background:rgba(10,6,4,.45)}
#rep .pan{width:min(580px,100%);padding:26px 28px 26px}
#rep .in{display:grid;grid-template-columns:minmax(0,180px) minmax(0,1fr);gap:8px 24px;align-items:center}
#rep canvas{width:100%;aspect-ratio:1;display:block}
#rep h2{margin:0;font-size:30px;line-height:1.05;color:#7c2412}
#rep p{margin:10px 0 0;font-size:18px;line-height:1.4}
#rep .btn{margin-top:18px}
@media (max-width:480px){#rep .in{grid-template-columns:minmax(0,1fr)}#rep canvas{width:140px}}
#card .in>div:first-child{position:relative}#velo{position:absolute;pointer-events:none;transition:opacity .9s;background:#d8bf92;border:3px solid var(--ink)}
.chi{color:#f0a36c}`;
	document.head.append(s);
	const h = document.createElement('div');
	h.innerHTML = `<div id="nero"></div>
<section id="rac" hidden aria-label="La storia"><p></p><button type="button">Salta</button></section>
<section id="giro" hidden aria-label="Il giro dei luoghi"><div id="gtx"><small></small><h2></h2><p></p></div><div id="gbt"><button id="gin" class="btn w">Indietro</button><button id="gav" class="btn">Avanti</button><button id="gpr" class="btn w">Com'era prima</button><button id="gor" class="btn w">Notte</button><button id="gx" class="btn w">Esci</button></div></section>
<section id="rep" class="scr" hidden><div class="pan" role="dialog" aria-labelledby="rt"><div class="in"><canvas width="360" height="360" aria-hidden="true"></canvas><div><h2 id="rt"></h2><p></p></div></div><button class="btn">Tieni a mente</button></div></section>`;
	document.body.append(...h.children);
}

const mostra = (id, v) => ($(id).hidden = !v);
function metticam(c, g, fov, roll = 0) {
	cam.position.set(...c);
	cam.fov = fov;
	cam.near = 0.12;
	cam.updateProjectionMatrix();
	cam.lookAt(...g);
	if (roll) cam.rotateZ(roll);
	cam.updateMatrixWorld();
	cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
	for (const m of [hero.obj, hero.skin, hero.coat.mesh]) m.visible = true;
	camS.hid = undefined;
	game.foe = null;
}
function camTitolo(dt) {
	// la parete, la luna rotta, il fuoco, il ragazzo e la citta: tutta la storia in un'inquadratura
	const t = game.t * 0.05,
		a = cam.aspect,
		o = 0.5 * Math.sin(t),
		c = a < 0.9 ? [6.2 + o, 0, 624.4] : [4.6 + o, 0, 625.5 + 0.3 * Math.cos(t * 1.3)],
		y = (a < 0.9 ? -36 : a > 1.7 ? -29 : -22.5) * (Math.PI / 180) + 0.02 * Math.sin(t * 0.8);
	c[1] = groundAt(CAMPO.x, CAMPO.z) + 2.5 + 0.12 * Math.sin(t * 1.7);
	metticam(c, [c[0] + 20 * Math.sin(y), c[1] + (a < 0.9 ? -1.7 : -0.95), c[2] - 20 * Math.cos(y)], a < 0.9 ? 68 : 57);
}

// ---------------------------------------------------------------- gli innesti: ogni bestia ha dato qualcosa
Object.assign(INN.morsa, { 1: 'Qui c\'era una chela. L\'ha data via, e al suo posto è cresciuta una pressa: due ganasce e un pistone, come quelle del palazzo in cui vive.' });
Object.assign(INN.dardo, { 1: "Qui c'era il veleno. Adesso c'è una canna cava che raccoglie luce, la stessa che teneva insieme le torri." });
Object.assign(INN.onda, { 1: 'Ogni anello è una pelle che ha lasciato. Ora sono di metallo, e quando vibrano trema la sabbia.' });
Object.assign(INN.molla, { 1: "Qui c'erano le vertebre. Le ha cambiate una alla volta. A ogni passo si caricano." });
Object.assign(INN.ali, { 1: "Qui c'erano le piume. Queste non si bagnano, non cadono, e non tengono caldo." });
Object.assign(INN.occhio, { 1: "Qui c'era un occhio. Questo trova da lontano tutto quello che è vivo, ma non si chiude mai." });
Object.assign(INN.x, { 1: 'Li riconosci al tatto. Un altro animale ha fatto lo stesso scambio.' });

// frasi del gioco rilette con la storia: a sinistra quella di prima
const DICE = {
	'La città è spenta. Ogni palazzo ha il suo animale: battilo e studia il suo innesto, e il palazzo riprende colore.':
		'Ogni bestia è cresciuta copiando il palazzo in cui vive. Capisci lei, e il palazzo riprende colore.',
	'Quando avrai capito tutti e sei gli innesti, la porta ad anello si accenderà.': "Quando avrai capito tutte e sei le bestie, l'anello si accende e la tribù può passare oltre.",
	'La porta è spenta. Si accende quando avrai capito tutti e sei gli innesti.': "L'anello è spento. Si accende quando avrai capito tutte e sei le bestie.",
	'La tribù ti ha ritrovato. Riprova.': 'La tribù ti ha ritrovato e riportato in vita. Riprova.',
	"Hai capito tutto quello che c'era. La porta si è accesa: attraversala.": "Hai capito tutte e sei le bestie. L'anello si è acceso: attraversalo.",
	'La porta ad anello è accesa: attraversala.': "L'anello è acceso: attraversalo.",
	'Il palazzo si riaccende.': 'Il palazzo si riaccende. Da lontano, qualcuno vede la luce.',
	"Il palazzo si riaccende. Adesso l'ascensore sale.": "Il palazzo si riaccende e l'ascensore sale. Da lontano, qualcuno vede la luce."
};

// ---------------------------------------------------------------- cose nostre, capite a modo loro
const REPERTI = {
	antenato: ["L'Antenato", 'Liscio, senza volto, senza fame. Ha dato un braccio, e da allora non invecchia.'],
	specchi: ['Lo specchio nero', 'Ne troviamo a migliaia, tutti grandi come una mano. Dicono che un tempo ci si guardasse dentro tutto il giorno.'],
	auto: ['Il guscio', 'Quattro zampe tonde e due occhi davanti. Chi ci viveva dentro è uscito, e non ha chiuso.'],
	semaforo: ['Il totem cieco', 'Tre occhi, uno sopra l\'altro. Per strada sono tutti spenti. Il nostro lo teniamo dove si dorme: forse fa la guardia.'],
	stop: ['Lo scudo rosso', 'Otto lati. Non ferma niente, ma chi lo porta si sente più sicuro.'],
	centro: ['La freccia', "Non sappiamo che cosa c'è scritto. Sappiamo solo che da ottomila anni dice di andare di là."],
	lampione: ['Le canne di pietra', 'Una fila di canne piegate, tutte alte uguali. Nessuna ha mai fatto un fiore.'],
	tram: ['Il verme di ferro', 'Lungo e vuoto, con le sedie in fila voltate dalla stessa parte. Aspettavano qualcosa.'],
	nido: ['Il nido', 'Sta in cima alla foresta di pietra. È fatto di rami, di cavi e di cartelli stradali. Chi ci abita li sa usare meglio di noi.'],
	nave: ['La balena di ferro', 'Ha le costole come un animale e dentro non c’è niente da mangiare. Nessuno sa spiegare come sia arrivata fin qui senza acqua.'],
	libri: ['I mattoni che si aprono', 'Migliaia, messi in ordine uno per uno, pieni di segni piccolissimi. I Ceduti ci appoggiano l’orecchio e restano lì per ore.'],
	altalena: ['Il sedile appeso', 'Non porta da nessuna parte: va avanti e torna indietro. L’abbiamo provato tutti. Dopo si sta meglio, e nessuno sa dire perché.'],
	cabina: ['La scatola che chiama', 'Suona da ottomila anni e nessuno aveva mai risposto. Hai risposto tu. Dall’altra parte c’era solo il rumore del mare.'],
	agave: ['Il fiore grande', 'Fiorisce una volta sola, poi muore. Ha rotto il tetto per vedere il cielo.'],
	nodo: ['Il nodo', 'Qui le bestie lasciano la parte che non serve più. La sabbia attorno è sempre calda.'],
	braccio: ['Un braccio bianco', "È quello dell'Antenato. Qualcuno lo ha portato qui e ha aspettato. Non è cresciuto niente."]
};
const DISEGNI = {
	antenato: (p, T) => {
		p.segno([[180, 60], [180, 62]], 60, T.GESSO, { punta: 0 });
		p.macchia([[140, 110], [220, 110], [206, 190], [220, 236], [140, 236], [154, 190]], T.GESSO, 0.6);
		p.segno([[142, 118], [116, 170], [112, 226]], 20, T.GESSO);
		p.segno([[160, 236], [156, 330]], 24, T.GESSO);
		p.segno([[200, 236], [204, 330]], 24, T.GESSO);
		p.segno([[222, 116], [250, 116]], 12, T.CARB, { punta: 0 });
		p.mano(292, 210, 40, 0.3, T.OCRA, {});
	},
	specchi: (p, T) => {
		for (let i = 0; i < 4; i++) {
			const x = 62 + i * 78,
				y = 130 + 40 * (i % 2);
			p.segno([[x, 40], [x, y]], 4, T.CARB, { punta: 0 });
			p.macchia([[x - 24, y], [x + 24, y], [x + 24, y + 96], [x - 24, y + 96]], T.CARB, 0.8, { dritto: true, orlo: 4 });
		}
		p.segno([[20, 42], [180, 60], [340, 40]], 7, T.OCRA);
	},
	auto: (p, T) => {
		p.macchia([[40, 230], [60, 180], [120, 172], [160, 110], [250, 112], [282, 174], [330, 190], [328, 236]], T.OCRA, 0.6);
		for (const x of [104, 262]) for (let i = 0; i < 9; i++) p.tocco((x + 30 * Math.cos(i * 0.7)) * p.k, (238 + 30 * Math.sin(i * 0.7)) * p.k, 11 * p.k, T.CARB, 0.9);
		p.tocco(318 * p.k, 200 * p.k, 12 * p.k, T.GESSO, 0.95);
		p.segno([[172, 166], [180, 124], [236, 126], [254, 168]], 6, T.CARB, { dritto: true, punta: 0 });
	},
	semaforo: (p, T) => {
		p.segno([[180, 330], [180, 210]], 14, T.CARB, { punta: 0 });
		p.segno([[138, 50], [222, 50], [222, 214], [138, 214], [138, 50]], 9, T.CARB, { dritto: true, punta: 0 });
		for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) p.tocco(180 * p.k, (80 + i * 52) * p.k, 19 * p.k, [T.OCRA, T.GESSO, T.OCRA][i], 0.8);
		for (const s of [-1, 1]) p.segno([[180 + s * 44, 52], [180 + s * 90, 40], [180 + s * 104, 2]], 13, T.OCRA);
	},
	stop: (p, T) => {
		const C = [...Array(9)].map((_, i) => [180 + 104 * Math.cos((i * TAU) / 8 + 0.39), 140 + 104 * Math.sin((i * TAU) / 8 + 0.39)]);
		p.macchia(C.slice(0, 8), T.OCRA, 0.7, { dritto: true });
		p.segno([[180, 244], [180, 340]], 11, T.CARB, { punta: 0 });
		p.segno([[128, 140], [232, 140]], 22, T.GESSO, { punta: 0 });
	},
	centro: (p, T) => {
		p.segno([[36, 70], [324, 70], [324, 220], [36, 220], [36, 70]], 9, T.CARB, { dritto: true, punta: 0 });
		p.segno([[70, 220], [70, 340]], 11, T.CARB, { punta: 0 });
		p.segno([[290, 220], [290, 340]], 11, T.CARB, { punta: 0 });
		p.segno([[96, 192], [96, 100]], 14, T.OCRA, { punta: 0 });
		p.segno([[64, 130], [96, 96], [128, 130]], 14, T.OCRA, { dritto: true, punta: 0 });
		for (let i = 0; i < 6; i++) p.segno([[158 + i * 25, 120 + 14 * (i % 2)], [160 + i * 25, 172 - 10 * (i % 3)]], 9, T.GESSO, { punta: 0 });
	},
	lampione: (p, T) => {
		for (let i = 0; i < 4; i++) p.segno([[60 + i * 76, 330], [58 + i * 78, 150 - i * 6], [80 + i * 76, 92], [118 + i * 72, 90]], 12 - i, i % 2 ? T.CARB : T.OCRA);
		p.segno([[20, 334], [180, 322], [340, 336]], 9, T.OCRA);
	},
	tram: (p, T) => {
		p.segno([[24, 230], [330, 150]], 9, T.OCRA, { punta: 0 });
		p.segno([[18, 150], [318, 70]], 11, T.OCRA, { punta: 0 });
		p.segno([[18, 150], [24, 230]], 9, T.OCRA, { punta: 0 });
		p.segno([[318, 70], [344, 104], [330, 150]], 9, T.OCRA);
		for (let i = 0; i < 7; i++) p.segno([[52 + i * 40, 142 - i * 10.6], [56 + i * 40, 186 - i * 10.6]], 6, T.CARB, { punta: 0 });
		for (let i = 0; i < 3; i++) p.segno([[10, 262 + i * 26], [120, 246 + i * 26], [230, 264 + i * 22], [350, 230 + i * 30]], 8, T.OCRA);
	},
	nido: (p, T) => {
		for (let i = 0; i < 7; i++) {
			const x = 40 + i * 47,
				h = [90, 120, 150, 200, 150, 120, 90][i];
			p.segno([[x - 10, 345], [x, 345 - h], [x + 10, 345]], 6, T.GESSO, { dritto: true, punta: 0 });
		}
		for (let i = 0; i < 11; i++) p.segno([[98 + i * 3, 118 + (i % 4) * 8], [180, 146 + (i % 3) * 5], [262 - i * 3, 112 + (i % 5) * 7]], 5, i % 3 ? T.CARB : T.OCRA);
		p.segno([[180, 96], [150, 52], [96, 40], [40, 62]], 11, T.OCRA);
		p.segno([[180, 96], [212, 50], [266, 38], [322, 60]], 11, T.OCRA);
		p.segno([[176, 70], [180, 112]], 20, T.OCRA);
		p.macchia([[250, 120], [282, 126], [276, 158], [244, 152]], T.OCRA, 0.8, { dritto: true, orlo: 4 });
	},
	nave: (p, T) => {
		p.segno([[22, 214], [120, 262], [240, 256], [338, 128]], 15, T.CARB);
		p.segno([[338, 128], [310, 206], [300, 250]], 10, T.CARB);
		for (let i = 0; i < 10; i++) p.segno([[62 + i * 25, 250 + 6 * Math.sin(i)], [52 + i * 26, 190 - i * 4], [66 + i * 26, 140 - i * 3 - 14 * Math.sin(i * 0.9)]], 8, i % 3 ? T.OCRA : T.CARB);
		p.segno([[36, 206], [34, 120], [92, 116], [92, 236]], 9, T.OCRA, { dritto: true, punta: 0 });
		for (let i = 0; i < 4; i++) p.segno([[10, 288 + i * 18], [110, 276 + i * 18], [230, 292 + i * 16], [350, 276 + i * 19]], 8, T.OCRA);
		p.omino(210, 262, 40, T.GESSO, { posa: 'fermo' });
	},
	libri: (p, T) => {
		for (let k = 0; k < 4; k++) {
			const y = 92 + k * 66;
			p.segno([[34, y], [180, y + 3], [326, y - 1]], 8, T.CARB, { punta: 0 });
			for (let i = 0; i < 15; i++) if ((i * 7 + k * 5) % 11) p.segno([[46 + i * 19, y - 6], [47 + i * 19 + (i % 5 === 3 ? 9 : 0), y - 40 - ((i * 13 + k) % 12)]], 13, [T.OCRA, T.CARB, T.OCRA, T.GESSO][(i + k) % 4], { punta: 0, dritto: true });
		}
		p.segno([[120, 346], [180, 322], [180, 344], [240, 322], [300, 344]], 7, T.GESSO, { dritto: true, punta: 0 });
	},
	altalena: (p, T) => {
		p.segno([[60, 320], [96, 60], [264, 60], [300, 320]], 11, T.CARB, { dritto: true, punta: 0 });
		p.segno([[96, 60], [126, 316]], 9, T.CARB, { dritto: true, punta: 0 });
		p.segno([[264, 60], [236, 316]], 9, T.CARB, { dritto: true, punta: 0 });
		p.segno([[160, 62], [122, 214]], 5, T.OCRA, { dritto: true, punta: 0 });
		p.segno([[196, 62], [158, 226]], 5, T.OCRA, { dritto: true, punta: 0 });
		p.segno([[112, 212], [168, 230]], 11, T.OCRA, { dritto: true, punta: 0 });
		p.omino(144, 214, 74, T.GESSO, { posa: 'fermo' });
		for (let i = 0; i < 3; i++) p.segno([[196 + i * 18, 236 - i * 4], [232 + i * 16, 210 - i * 12]], 4, T.OCRA);
	},
	cabina: (p, T) => {
		p.segno([[104, 330], [104, 62], [236, 62], [236, 330], [104, 330]], 11, T.CARB, { dritto: true, punta: 0 });
		p.macchia([[96, 44], [244, 44], [244, 70], [96, 70]], T.OCRA, 0.8, { dritto: true, orlo: 5 });
		p.macchia([[146, 128], [196, 128], [196, 196], [146, 196]], T.CARB, 0.8, { dritto: true, orlo: 4 });
		p.segno([[150, 196], [130, 232], [146, 262], [138, 288]], 5, T.CARB);
		p.segno([[122, 280], [140, 300], [158, 282]], 13, T.OCRA);
		for (let i = 0; i < 3; i++) for (const v of [-1, 1]) p.segno([[170 + v * (84 + i * 22), 120 - i * 8], [170 + v * (94 + i * 24), 150], [170 + v * (84 + i * 22), 182 + i * 8]], 7, T.OCRA);
	},
	agave: (p, T) => {
		p.segno([[180, 300], [184, 160], [178, 40]], 14, T.OCRA);
		for (let i = 0; i < 9; i++) {
			const y = 60 + i * 14,
				s = i % 2 ? 1 : -1;
			p.segno([[180, y + 16], [180 + s * (26 + i * 7), y]], 6, T.OCRA);
			p.tocco((180 + s * (30 + i * 7)) * p.k, (y - 5) * p.k, 10 * p.k, T.GESSO, 0.95);
		}
		for (let i = 0; i < 9; i++) p.segno([[180, 306], [180 + (i - 4) * 26, 262 - 12 * Math.cos((i - 4) * 0.5)], [180 + (i - 4) * 42, 300 + 6 * Math.abs(i - 4)]], 13, T.CARB, { punta: 1 });
	},
	nodo: (p, T) => {
		p.labirinto(180, 180, 150, T.CARB, 130, 8);
		for (let i = 0; i < 9; i++) p.segno([[180 + 158 * Math.cos(i * 0.7), 180 + 158 * Math.sin(i * 0.7)], [180 + 176 * Math.cos(i * 0.7 + 0.05), 180 + 176 * Math.sin(i * 0.7 + 0.05)]], 15, T.OCRA);
	},
	braccio: (p, T) => {
		p.segno([[168, 330], [172, 240], [186, 170]], 34, T.GESSO, { punta: 0.2 });
		p.mano(192, 110, 76, 0.12, T.GESSO, {});
		for (let i = 0; i < 3; i++) p.segno([[30, 300 + i * 16], [120, 288 + i * 16], [240, 304 + i * 14], [340, 290 + i * 16]], 8, T.OCRA);
	}
};
function mettiReperti() {
	const P = fossili.punti || {},
		q = {
			antenato: CAMPO.antenato && [CAMPO.antenato[0] + 0.75, groundAt(CAMPO.antenato[0], CAMPO.antenato[2]) + 1.5, CAMPO.antenato[2] + 0.75],
			specchi: [0.2, groundAt(0.2, 602.9) + 1.35, 603.4],
			...P,
			agave: (() => {
				const w = blds[3].W(9, 0, 50);
				return [w[0], groundAt(w[0], w[2]) + 1.3, w[2]];
			})(),
			nodo: [MUTA.x + 2.2, MUTA.y + 1.4, MUTA.z - 2.6],
			braccio: MUTA.braccio && [MUTA.braccio[0] + 0.5, MUTA.braccio[1] + 0.8, MUTA.braccio[2] + 0.2]
		};
	// il segno: una mano d'ocra che gira piano, si vede solo da vicino
	const p = new Pittura(256, 256, 4);
	p.k = 1;
	p.mano(128, 134, 80, 0, pitt.GESSO, {});
	const c = document.createElement('canvas'),
		g = c.getContext('2d');
	c.width = c.height = 256;
	const gesso = tinta(p),
		o = new Pittura(256, 256, 5);
	o.k = 1;
	o.mano(128, 134, 70, 0, pitt.OCRA, {});
	for (const [x, y] of [[-5, 0], [5, 0], [0, -5], [0, 5], [-4, -4], [4, 4], [4, -4], [-4, 4]]) g.drawImage(gesso, x, y);
	g.drawImage(tinta(o, { r: [198, 58, 26] }), 0, 0);
	const t = new THREE.CanvasTexture(c),
		geo = new THREE.PlaneGeometry(0.62, 0.62),
		mat = new THREE.ShaderMaterial({
			side: THREE.DoubleSide,
			uniforms: { uTx: { value: t }, uNight: U.uNight },
			vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
			fragmentShader: 'varying vec2 v;uniform sampler2D uTx;uniform float uNight;void main(){vec4 c=texture2D(uTx,v);if(c.a<.45)discard;gl_FragColor=vec4(c.rgb*mix(1.05,.82,uNight),.10+.12*uNight);}'
		});
	for (const id in REPERTI) {
		if (!q[id]) continue;
		const m = new THREE.Mesh(geo, mat);
		m.position.set(...q[id]);
		world.scene.add(m);
		items.push({ t: 'reperto', id, key: 'r_' + id, p: q[id], m, light: { p: q[id], c: [0, 0, 0], r: 1, on: 0 } });
	}
}
const maniReperti = v => {
	// nel giro si guardano i luoghi: i segni a mano spariscono
	for (const q of items) if (q.t === 'reperto') v ? world.scene.add(q.m) : world.scene.remove(q.m);
};
function apriReperto(id) {
	const [n, d] = REPERTI[id],
		c = $('rep').querySelector('canvas'),
		p = new Pittura(720, 720, 3);
	p.k = 2;
	DISEGNI[id](p, pitt);
	const g = c.getContext('2d');
	c.width = c.height = 720;
	g.clearRect(0, 0, 720, 720);
	g.drawImage(tinta(p), 0, 0);
	$('rt').textContent = n;
	$('rep').querySelector('p').textContent = d;
	mostra('rep', true);
	$('msg').classList.remove('on');
	game.on = false;
	letGo();
	if (document.pointerLockElement) document.exitPointerLock();
	setTimeout(() => $('rep').querySelector('button').focus({ preventScroll: true }), 60);
}

// ---------------------------------------------------------------- le voci dell'accampamento
const VOCI = [
	// una lista per persona, nell'ordine in cui stanno in tribu.js; [quando, frase]
	{
		chi: 'La Vecchia',
		f: () => {
			const n = SIX.filter(has).length,
				f = AVA.n, // palazzi riaccesi: la tribu li vede da qui come fuochi
				m = mani.fatte.length, // branchi a cui hai lasciato una mano
				M = m > 5 ? ['Adesso i ricordi li hai tutti. Raccontali piano: qui non li ha mai sentiti nessuno.'] : m > 2 ? ['Loro ricordano e non possono toccare. Noi tocchiamo e non ricordiamo. Una volta eravamo la stessa persona.'] : m > 0 ? ['Una gola di ferro ti ha parlato del mare? Allora è vero: quello che noi abbiamo dimenticato lo tengono loro.'] : [],
				L = f > 10 ? ['Sono andati tutti. Noi due restiamo: qualcuno deve ricordare la strada.'] : f > 0 ? [`Da qui conto ${['due', 'tre', 'quattro', 'cinque', 'sei', 'sette', 'otto', 'nove', 'dieci', 'undici'][f - 1]} fuochi. Per tutta la vita ne ho contato uno.`] : [];
			return M.concat(L).concat(n === 0
				? ['Ogni bestia ha dato qualcosa per diventare quello che è. Noi che cosa abbiamo dato?', 'Vai, guarda, riporta. Quello che non capiamo, prima o poi ci mangia.']
				: n < 6
					? ['Ne hai capita una. Guarda la parete: adesso è anche lì.', `Ne mancano ${6 - n}. Ogni volta che ne capisci una, torniamo un po' meno animali.`]
					: ["L'anello si è acceso. Smontiamo il campo: domani si dorme dall'altra parte."]);
		}
	},
	{ chi: 'Il cacciatore', f: () => ['I Ceduti non vedono. Se ne incontri uno fermati, e aspetta che si annoi.', "Le bestie non cacciano. Difendono il palazzo che le ha fatte così.", "L'Antenato ha dato un braccio, e da allora non ha più fame."] },
	{ chi: 'Il bambino con la faccia rossa', f: () => ["Sulla parete ci sono mani senza dita. La Vecchia dice che volevano diventare come le bestie."] },
	{ chi: 'La bambina', f: () => ['Di notte la sabbia si accende. Io dormo con gli occhi aperti.'] },
	{ chi: 'La guardia', f: () => ['Se di notte senti una sirena non correre. Cammina piano, o siediti.', 'Segui le vene. Dove passa il virus crescono i fiori, e dove crescono i fiori c\'è un palazzo.', 'Se ti perdi, cerca il fumo del fuoco. È la strada di casa.'] },
	{ chi: 'La donna della tenda', f: () => ['Riporta i pezzi che non riconosci. Sono quelli che servono.', 'Dove vedi guanti appesi a un filo comincia casa loro. È la cosa che gli manca di più.', 'Dove riaccendi un nucleo torna la luce. Un giorno sposteremo le tende lì sotto.'] },
	{ chi: "Il bambino con l'ala", f: () => ["È un'ala che si chiude. Non vola. Ho provato."] }
];
function stepVoci() {
	if (!game.on || game.cine || game.foe || msgT > 0) return;
	// parla il piu vicino tra chi non ha appena parlato; finito il giro delle sue frasi, tace per un po'
	const h = hero.pos;
	let v = null,
		q = 2.5;
	CAMPO.gente.forEach((g, i) => {
		const w = g.voce || VOCI[i],
			d = Math.hypot(h.x - g.x, h.z - g.z);
		if (w && d < q && Math.abs(h.y - g.y) < 2 && !(w.t && game.t - w.t < (w.fine ? 45 : 9))) [v, q] = [w, d];
	});
	if (!v) return;
	const F = v.f();
	if (v.prima !== F[0]) [v.prima, v.n] = [F[0], -1]; // sono cambiate le cose da dire: si riparte dalla prima
	v.n = (v.n + 1) % F.length;
	v.fine = v.n === F.length - 1;
	v.t = game.t;
	say(`${v.chi}: ${F[v.n]}`, 3 + F[v.n].length * 0.045);
}

// ---------------------------------------------------------------- il giro: dieci luoghi, che cosa devono far sentire
const GIRO = [
	{ n: "L'accampamento", t: 'Calore. È la terza mano del gioco: né natura né macchina, tutto cucito, legato, dipinto. La tribù usa quello che trova e non sa che cos\'è.', o: 0.88, a: [4.6, 1.6, 616.6], b: [-3.4, 1.15, 612.6], c: [3.1, 1.32, 615.3], f: 46 },
	{ n: 'La parete dipinta', t: 'La storia raccontata da chi l’ha dimenticata. Il virus è un labirinto, gli innesti sono righe dritte su corpi d’ocra. Ogni bestia che capisci si aggiunge in basso.', o: 0.3, a: [-1.2, 2.3, 617.4], b: [-11, 2.3, 613.3], c: [-3.4, 2.2, 614.6], f: 52 },
	{ n: "L'Antenato", t: 'Malinconia e ironia. Un manichino a cui manca un braccio: per la tribù è un dio che si è sacrificato come le bestie.', o: 0.86, a: [-2.9, 1.7, 609.4], b: [-5.1, 1.75, 606.6], c: [-3.6, 1.5, 608.9], f: 44 },
	{ n: 'Noi, ottomila anni dopo', t: 'Nostalgia. La nostra epoca è diventata pietra: bianca come osso, vera come la sabbia. La strada indica ancora un centro che non c’è.', o: 0.42, a: [2, 3.2, 506], b: [-20, 2.6, 480], c: [-3.4, 2.3, 500.4], f: 55 },
	{ n: 'La foresta di pietra', t: 'Come si chiamasse la città non lo ricorda nessuno, e nemmeno chi si pregava qui. Le guglie sono rimaste in piedi lo stesso. In cima qualcuno ha fatto il nido.', o: 0.87, a: [96, 3, 374], b: [60, 9.5, 330], c: [88, 2.2, 366], f: 52 },
	{ n: 'La nave', t: 'Qui c’era il mare, e la nave lo aspetta ancora. Da lontano è una balena. Dentro le sue costole vive un branco di Ceduti.', o: 0.9, nave: [[-36, 1.8, -1.6], [34, 5.4, 0], [-16, 1.9, 1.5]], f: 64 },
	{ n: 'La biblioteca', t: 'La tribù ha lasciato la memoria sulla porta, e i libri sono diventati pietra. I Ceduti ci appoggiano l’orecchio e restano lì per ore.', o: 0.36, a: [-166.5, 2.1, 292], b: [-177.5, 2.5, 307], c: [-168.6, 1.7, 295], f: 62 },
	{ n: 'I Ceduti', t: 'Paura, e poi pena. Hanno dato gli occhi, la voce e le mani, ma la memoria l’hanno tenuta. Appoggiano la bocca di ferro alla sabbia e ti sentono camminare.', o: -0.3, ced: true, f: 52 },
	{ n: 'Gli alberi innestati', t: 'La corteccia è vera, la macchina è disegnata, e il punto in cui una diventa l’altra si vede. Sotto il baobab si può bere: rimette in forze.', o: 0.3, albero: 'baobab', f: 56 },
	{ n: 'I giardini', t: 'Ebbrezza. La natura esplode: le nervature delle foglie sono diventate piste di rame, e qualcuna è una cella solare. Di notte ci corre dentro la luce.', o: 0.42, a: [-52, 5, 398], b: [-104, 10, 430], c: [-60, 3.4, 392], f: 60 },
	{ n: "L'agave", t: 'Meraviglia. È nata dentro la cupola e ha rotto il tetto. Fiorisce una volta sola, e poi muore.', o: 0.6, a: [-6, 4, 288], b: [-62, 48, 196], c: [-20, 3, 280], f: 64 },
	{ n: 'Il cerchio della muta', t: 'Sacro e orrore. Qui le bestie lasciano gli arti che hanno sostituito. Al centro il virus è più fitto. Il braccio bianco è quello dell\'Antenato.', o: -0.45, a: [-49, 2.6, 334], b: [-64, 1.8, 318], c: [-52, 2, 331], f: 58 },
	{ n: 'Le vene', t: 'Di notte il deserto mostra il suo sangue. Le vene uniscono i palazzi: seguirle è il modo di orientarsi senza mappa.', o: -0.42, a: [16, 26, 540], b: [-30, 0, 420], c: [2, 15, 520], f: 60 },
	{ n: 'La luna di giorno', t: 'Una nuova terra. La luna spezzata si vede sempre, anche a mezzogiorno: basta alzare gli occhi per sapere che qualcosa è successo.', o: 0.5, a: [-37.5, 3.2, 343.5], b: [-64, 7.2, 318], c: [-43, 2.1, 338.2], f: 52 },
	{ n: 'La città risponde', t: "Calore che torna. Riaccendi un palazzo e ai suoi piedi arriva qualcuno: prima un fuoco, poi un orto, poi l'acqua. All'accampamento resta sempre meno gente.", o: -0.4, ava: 3, a: [-6.6, 2.5, 8.8], b: [0.5, 1.25, -1.2], c: [-4.9, 1.75, 6.4], f: 50 },
	{ n: 'Il ragazzo', o: 0.62, veste: true, f: 42 }
];
// l'ultima tappa: lo stesso ragazzo, tre volte
const VESTI_G = [
	['Come partirebbe: uno della tribù. Lino rattoppato, piedi fasciati, chiavi al collo che nessuno sa che cosa aprivano, e la mano cucita sulla schiena.', []],
	['Dopo tre innesti: il braccio, i piedi, l\'occhio. Ogni animale capito gli lascia addosso un pezzo di macchina, e cambia lui.', ['morsa', 'molla', 'occhio']],
	["Com'era prima, con tutti e sei gli innesti. Nella storia questo è il punto di arrivo, non quello di partenza.", null]
];
function apriGiro() {
	SFX.init();
	SFX.ui();
	rac.giro = { i: 0, t: 0, notte: null, prima: false };
	mostra('title', false);
	mostra('giro', true);
	vaiGiro(0);
}
function vaiGiro(d) {
	const G = rac.giro;
	G.i = (G.i + d + GIRO.length) % GIRO.length;
	G.t = 0;
	const s = GIRO[G.i];
	provaAva(s.ava);
	cedutiGiro(s.ced);
	G.notte = s.o < 0;
	oraGiro();
	$('gtx').children[0].textContent = `${G.i + 1} di ${GIRO.length}`;
	$('gtx').children[1].textContent = s.n;
	G.v = 0;
	vesteGiro(s);
	$('gtx').children[2].textContent = s.veste ? VESTI_G[0][0] : s.t;
	prato.at[0] = 1e9;
	maniReperti(false);
}
function vesteGiro(s) {
	const v = VESTI_G[rac.giro.v];
	if (s.veste) abito(v[1] || SIX, true);
	else abito(game.done, stracci.on && !storia.spenta);
	$('gpr').textContent = s.veste ? 'Cambia vestito' : storia.spenta ? 'Con la storia' : "Com'era prima";
	if (s.veste) $('gtx').children[2].textContent = v[0];
}
function oraGiro() {
	const G = rac.giro,
		s = GIRO[G.i],
		o = G.notte === s.o < 0 ? s.o : G.notte ? -0.45 : 0.45;
	clock.t = o < 0 ? clock.day - o * clock.night : o * clock.day;
	skyState();
	game.repaint = game.force = true;
	$('gor').textContent = G.notte ? 'Giorno' : 'Notte';
	for (const q of [skyB]) q.mix = 1;
}
function camGiro(dt) {
	const G = rac.giro,
		s = GIRO[G.i],
		por = cam.aspect < 0.9;
	G.t += dt;
	if (s.veste) {
		// gira piano attorno a lui: si parte dalla schiena
		const h = hero.pos,
			a = 0.35 + G.t * 0.16,
			r = por ? 3.9 : 3.3,
			x = h.x + Math.sin(a) * r,
			z = h.z + Math.cos(a) * r;
		return metticam([x, Math.max(h.y + 1.45, groundAt(x, z) + 0.6), z], [h.x + (por ? 0 : 0.0), h.y + (por ? 1.18 : 0.98), h.z], s.f);
	}
	const k = 1 - Math.exp(-G.t * 0.16);
	if (s.nave) {
		const [a, q] = [rovine.W(mix3(s.nave[0], s.nave[2], k)), rovine.W(s.nave[1])];
		return metticam([a[0], groundAt(a[0], a[2]) + s.nave[0][1], a[2]], [q[0], groundAt(q[0], q[2]) + s.nave[1][1], q[2]], s.f + (por ? 12 : 0));
	}
	if (s.albero) {
		const [x, y, z, m] = esotiche.posti[s.albero][0],
			a = x * 0.7 + z + 0.25 + 0.5 * k,
			r = lerp(8.2, 6, k) * m * (por ? 1.25 : 1),
			X = x + Math.sin(a) * r,
			Z = z + Math.cos(a) * r;
		return metticam([X, groundAt(X, Z) + 1.7, Z], [x, y + 3.6 * m, z], s.f + (por ? 12 : 0));
	}
	if (s.ced) return camCeduti(dt, G, s.f + (por ? 12 : 0));
	const c = mix3(s.a, s.c, k),
		b = s.b;
	if (s.ava !== undefined) {
		// qui le misure sono dal fuoco: a destra, in alto, verso fuori
		const D = v => {
			const [x, z] = accanto(s.ava, [v[0], v[2]]);
			return [x, groundAt(x, z) + v[1], z];
		};
		return metticam(D(c), D(b), s.f + (por ? 18 : 0));
	}
	const y = (p, u) => groundAt(p[0], p[2]) + u,
		C = [c[0], Math.max(y(s.a, s.a[1]) * (1 - k) + y(s.c, s.c[1]) * k, groundAt(c[0], c[2]) + 1), c[2]];
	metticam(C, [b[0], y(b, b[1]), b[2]], s.f + (por ? 15 : 0));
}
function chiudiGiro() {
	if (storia.spenta) primaDopo(false);
	provaAva();
	cedutiGiro(false);
	maniReperti(true);
	rac.giro = null;
	vesti();
	mostra('giro', false);
	mostra('title', true);
	clock.t = clock.day * 0.905;
	game.repaint = game.force = true;
	SFX.ui();
}
// prima e dopo: toglie e rimette tutto quello che la storia ha aggiunto
function primaDopo(v) {
	U.uSto.value = v ? 0 : 1;
	for (const o of storia.tutti) v ? world.scene.remove(o) : world.scene.add(o);
	for (const o of storia.ombre.children) o.userData.via = v;
	if (rac.giro) maniReperti(false);
	storia.spenta = v;
	game.force = true;
	stracci.S && abito(game.done, !v && stracci.on);
	$('gpr').textContent = v ? 'Con la storia' : "Com'era prima";
}

// ---------------------------------------------------------------- la mappa: la tribu ci disegna sopra a dito quello che sa
function segniMappa(c) {
	const N = c.width,
		P = v => ((v + MM) / (2 * MM)) * N,
		p = new Pittura(N, N, 21),
		{ OCRA, CARB } = pitt;
	p.k = 1;
	for (const [, ...L] of VENE.via) p.segno(L.map(([x, z]) => [P(x), P(z)]), 3.2, OCRA, { punta: 0.4, a: 0.42, secco: 0.16 });
	// il fuoco di casa
	const [x, z] = [P(CAMPO.x), P(CAMPO.z)];
	for (let i = 0; i < 3; i++) p.segno([[x - 9 + i * 9, z + 8], [x - 5 + i * 6, z - 2], [x - 2 + i * 3, z - 13 - 4 * (i % 2)]], 5, OCRA, { punta: 0.8, a: 0.8 });
	p.segno([[x - 15, z + 10], [x, z + 13], [x + 15, z + 10]], 4, CARB, { a: 0.7 });
	// le guglie
	const [u, v] = [P(DUOMO.x), P(DUOMO.z)];
	for (let i = 0; i < 5; i++) p.segno([[u - 16 + i * 8 - 3, v + 8], [u - 16 + i * 8, v - [6, 10, 17, 10, 6][i]], [u - 16 + i * 8 + 3, v + 8]], 2.6, CARB, { dritto: true, punta: 0, a: 0.8 });
	// la nave e la biblioteca
	{
		const [n, m] = [P(NAVE.x), P(NAVE.z)];
		p.segno([[n - 24, m - 4], [n - 12, m + 7], [n + 10, m + 6], [n + 25, m - 9]], 4, CARB, { a: 0.85 });
		for (let i = 0; i < 6; i++) p.segno([[n - 15 + i * 6, m + 5 - (i > 4 ? 3 : 0)], [n - 16 + i * 6.2, m - 8 - (i % 2) * 2]], 2.4, CARB, { a: 0.8 });
		const [g, h] = [P(BIBLIO.x), P(BIBLIO.z)];
		p.segno([[g - 12, h - 7], [g, h - 3], [g + 12, h - 7]], 3, CARB, { dritto: true, punta: 0, a: 0.85 });
		p.segno([[g - 12, h - 7], [g - 12, h + 6], [g, h + 10], [g + 12, h + 6], [g + 12, h - 7]], 3, CARB, { dritto: true, punta: 0, a: 0.85 });
		p.segno([[g, h - 3], [g, h + 10]], 2.4, CARB, { dritto: true, punta: 0, a: 0.8 });
	}
	// dove vivono i Ceduti: una falce nera. La tribu ci passa al largo
	for (const d of BRANCHI) {
		const q = P(d.x) + 20,
			w = P(d.z) - 18;
		// tante falci quanti sono nel branco
		for (let i = 0; i < d.n; i++) {
			const e = q + (i - (d.n - 1) / 2) * 13,
				f = w + (i % 2) * 7;
			p.segno([[e + 6, f - 15], [e - 7, f - 6], [e - 7, f + 6], [e + 7, f + 16]], 5.4, CARB, { punta: 0.95, a: 0.95 });
			p.tocco(e + 7, f + 20, 2.4, OCRA, 0.9);
		}
	}
	// il cerchio della muta
	const [a, b] = [P(MUTA.x), P(MUTA.z)];
	for (let i = 0; i < 9; i++) for (let k = 0; k < 2; k++) p.tocco(a + 11 * Math.cos(i * 0.7), b + 11 * Math.sin(i * 0.7), 2.6, CARB, 0.9);
	p.tocco(a, b, 4, OCRA, 0.95);
	p.mano(N - 74, N - 78, 40, -0.15, OCRA, {});
	c.getContext('2d').drawImage(tinta(p), 0, 0);
	fuochiMappa(c, [...AVA.A.keys()].filter(i => AVA.A[i]?.F.su));
	maniMappa(c, mani.fatte);
}
// dove hai lasciato una mano, la mano resta
function maniMappa(c, L) {
	const P = v => ((v + MM) / (2 * MM)) * c.width;
	for (const id of L) {
		const d = BRANCHI.find(b => b.id === id),
			p = new Pittura(56, 56, 3);
		p.k = 1;
		p.mano(28, 30, 15, 0.1, pitt.OCRA, {});
		c.getContext('2d').drawImage(tinta(p), P(d.x) + 20 - 28, P(d.z) - 18 - 28);
	}
}
// un fuoco per ogni palazzo riacceso. Il fondo della mappa si disegna una volta sola: i fuochi nuovi si aggiungono sopra
function fuochiMappa(c, L) {
	const P = v => ((v + MM) / (2 * MM)) * c.width,
		{ OCRA, CARB } = pitt;
	for (const i of L) {
		const p = new Pittura(48, 48, 31 + i),
			[a, b] = [24, 28];
		p.k = 1;
		for (let k = 0; k < 2; k++) p.segno([[a - 5 + k * 6, b + 5], [a - 2 + k * 3, b - 2], [a + k * 2 - 1, b - 10 - 2 * k]], 4.6, OCRA, { punta: 0.8, a: 0.95 });
		p.segno([[a - 9, b + 7], [a, b + 9], [a + 9, b + 7]], 3, CARB, { a: 0.8 });
		c.getContext('2d').drawImage(tinta(p), P(POSTI_A[i][0]) - a, P(POSTI_A[i][1]) - b);
	}
}
// la legenda: chi non e un animale da studiare e i posti grandi
{
	const animali = testoMappa,
		segno = (d, t, x, c = '') => `<div class="st ${c}"><svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg><dt>${t}</dt><dd>${x}</dd></div>`;
	testoMappa = () => {
		animali();
		if (storia.spenta) return;
		const n = mani.fatte.length,
			m = BRANCHI.length;
		$('mleg').innerHTML +=
			segno('<path class="f" d="M16 2C6 5 4 14 15 22 9 15 9 8 16 2z"/><path class="f" d="M21 5c-5 2-6 7-1 13-2-5-2-9 1-13z"/>', 'Ceduti', n >= m ? 'tutti in pace' : n ? `${m - n} branchi, ${n} in pace` : `${m} branchi. Ti sentono`) +
			segno('<path d="M2 11c4 6 16 6 20-2M6 13V7M10 15V8M14 15V8M18 13V7"/>', 'La nave', 'aspetta il mare', 'gr') +
			segno('<path d="M3 6l9 3 9-3v11l-9 3-9-3zM12 9v11"/>', 'La biblioteca', 'libri che nessuno legge', 'gr');
	};
	const c = document.createElement('style');
	c.textContent = '@media (max-aspect-ratio:1/1){#mleg{grid-template-columns:repeat(4,minmax(0,1fr))}#mleg .gr{display:none}}@media (max-height:480px){#mleg .gr{display:none}}';
	document.head.append(c);
}
