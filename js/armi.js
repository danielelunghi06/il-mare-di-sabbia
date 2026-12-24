'use strict';
// Le armi e l'armeria. Un'arma nasce da due pezzi: il telaio (che cosa e) e l'anima (come si comporta).
// Ogni telaio ha due forme e passa dall'una all'altra: k va da 0 (chiusa) a 1 (aperta).
// Spazio dell'arma: y lungo l'arma, x di taglio, z di fianco, impugnatura nell'origine.

const LAM = [0.56, 0.62, 0.73],
	TEA = [0.07, 0.3, 0.34],
	CRE = [0.55, 0.07, 0.24],
	LIL = [0.33, 0.19, 0.5],
	AX = [1, 0, 0],
	AY = [0, 1, 0],
	AZ_ = [0, 0, 1];
const ANIME = {
	// testi provvisori: nome, effetto, colore della luce
	nessuna: ['Nessuna', "Il telaio da solo, com'è.", CYA],
	frusta: ['Cavo vivo', 'Aggancia e tira.', MAG],
	molla: ['Spira carica', 'Ogni colpo carica il prossimo.', [0.95, 0.8, 0.05]],
	lente: ['Lente fredda', 'Rallenta chi colpisci.', [0.42, 0.86, 1]],
	pistone: ['Pistone', 'Un colpo solo, ma sposta tutto.', [0.16, 1, 0.34]],
	punte: ['Punte retrattili', 'Le ferite continuano a fare male.', [1, 0.05, 0.1]],
	luna: ['Scheggia di luna', 'Dà il meglio di notte.', [0.62, 0.5, 1]],
	sole: ['Pietra calda', 'Trasforma la sabbia in vetro.', [1, 0.38, 0.04]]
};
const ARMI = {
	lama: {
		nome: 'Vertebra',
		tipo: 'Spada a segmenti',
		forme: ['Spada', 'Frusta'],
		testo: 'Sette tasselli tenuti insieme da un filo di luce. Chiusa taglia da vicino, aperta arriva dove la spada non arriva.',
		uso: 'Colpi rapidi in serie. Tieni premuto e la lama si apre.',
		tav: 'In corsa si apre di lato e taglia chi sfiori.',
		mix: {
			frusta: 'La frusta si avvolge al nemico e te lo porta davanti.',
			molla: 'Ogni tassello che va a segno si carica. Al settimo scattano tutti insieme.',
			lente: "La punta lascia scie ferme nell'aria: chi ci passa dentro rallenta.",
			pistone: "L'ultimo tassello parte come un proiettile e poi rientra.",
			punte: 'I tasselli restano piantati nel nemico e li richiami quando vuoi.',
			luna: 'Una seconda lama fatta di luce ripete ogni colpo un attimo dopo.',
			sole: 'Dove la frusta tocca terra resta una riga di vetro rovente.'
		}
	},
	arco: {
		nome: 'Filo teso',
		tipo: 'Arco senza corda',
		forme: ['Ripiegato', 'Teso'],
		testo: 'Ripiegato sta nel palmo. Quando lo tendi le braccia scattano fuori e la corda compare, fatta di luce.',
		uso: 'Più a lungo tendi, più la freccia pesa: tre livelli di carica.',
		tav: 'In salto, mentre miri, il tempo rallenta.',
		mix: {
			frusta: 'La freccia ti tira fino al punto dove si pianta.',
			molla: 'Le frecce rimbalzano e a ogni rimbalzo fanno più male.',
			lente: 'Chi viene colpito resta quasi fermo per qualche secondo.',
			pistone: 'Una freccia sola, enorme, che ti spinge indietro quando parte.',
			punte: 'La freccia si apre in volo e diventa una rosa di spine.',
			luna: 'Di notte la freccia si divide in tre e cerca il bersaglio da sola.',
			sole: 'Dove cade la freccia la sabbia esplode in schegge di vetro.'
		}
	},
	maglio: {
		nome: 'Gravità',
		tipo: 'Mazza chiodata',
		forme: ['Innestata', 'Sospesa'],
		testo: 'La testa non tocca il manico: la tiene un campo magnetico. La lanci e torna.',
		uso: 'Lenta e pesante. Tieni premuto per staccare la testa e farla girare attorno a te.',
		tav: 'La testa ti segue a strascico e schianta quello che incroci.',
		mix: {
			frusta: 'La testa resta legata a te e la fai girare come una fionda.',
			molla: 'Più la tieni sospesa, più colpisce forte quando torna.',
			lente: "L'impatto apre una bolla in cui tutto si muove piano.",
			pistone: 'Doppio colpo: quello che senti e quello che arriva un attimo dopo.',
			punte: 'Le punte si piantano a terra tutto intorno e bloccano chi le calpesta.',
			luna: 'Di notte la testa attira i nemici verso di sé, come una piccola luna.',
			sole: 'Lo schianto lascia un cratere di vetro che brucia chi ci cammina.'
		}
	},
	asta: {
		nome: 'Meridiana',
		tipo: 'Lancia telescopica',
		forme: ['Corta', 'Lunga'],
		testo: 'Si allunga di tre volte in un istante. Il contrappeso in fondo è un piccolo propulsore.',
		uso: 'Affondi a distanza. Puntala a terra per saltare più in alto.',
		tav: "Più vai veloce, più l'affondo fa male. È l'arma della tavola.",
		mix: {
			frusta: 'La punta si stacca, si aggancia e ti fa volare verso il bersaglio.',
			molla: 'La pianti a terra, la pieghi e salti il doppio.',
			lente: "Chi è infilzato resta fermo finché non ritiri l'asta.",
			pistone: "L'affondo parte due volte senza che tu muova il braccio.",
			punte: "I petali si aprono dentro: l'uscita fa più male dell'entrata.",
			luna: 'Di notte la lunghezza raddoppia e la punta è fatta di luce.',
			sole: 'Trascinala dietro la tavola e alzi un muro di vetro.'
		}
	},
	disco: {
		nome: 'Orbita',
		tipo: 'Disco da lancio',
		forme: ['Chiuso', 'Aperto'],
		testo: "Sei lame attorno a un'impugnatura. Si apre, gira e cerca la strada per tornare.",
		uso: "Rimbalza da un nemico all'altro. Se lo riprendi al momento giusto, il lancio dopo è più forte.",
		tav: 'Lancialo in derapata e ti gira attorno.',
		mix: {
			frusta: 'Lo guidi con il pollice mentre vola.',
			molla: 'Ogni rimbalzo lo rende più veloce invece di fermarlo.',
			lente: "Si ferma a mezz'aria e rallenta tutto quello che ha sotto.",
			pistone: 'Al primo colpo si spacca in sei e ogni lama va per conto suo.',
			punte: 'Resta incastrato nel nemico e continua a girare.',
			luna: 'Di notte ne lanci due: quello vero e il suo riflesso.',
			sole: 'Quando torna lascia un cerchio di fuoco attorno a te.'
		}
	},
	falce: {
		nome: 'Mezzaluna',
		tipo: 'Falce a scatto',
		forme: ['Chiusa', 'Aperta'],
		testo: 'Chiusa sembra un ferro qualunque. Si apre con uno scatto, spinta da un ugello dietro la lama.',
		uso: 'Colpi larghi che prendono tutti. Aggancia un nemico e tiralo sotto.',
		tav: "In derapata la lama si carica e quando esci dalla curva parte un'onda.",
		mix: {
			frusta: 'Aggancia da lontano e trascina tutti nello stesso punto.',
			molla: 'Ogni giro completo è più largo del precedente.',
			lente: "Il taglio resta sospeso nell'aria e colpisce chi arriva dopo.",
			pistone: "L'ugello spara e tu giri su te stesso come una trottola.",
			punte: 'Dal filo escono denti che strappano gli innesti agli animali.',
			luna: 'Di notte ogni derapata disegna una mezzaluna di luce che taglia.',
			sole: "Taglia la duna e alza un'onda di vetro."
		}
	}
};
const ICO_A = {
	lama: '<path d="M4 20l3-3M5 15l4 4M9 15l2-2M12.5 11.5l2-2M16 8l4-4 0 3-2.5 2.5"/>',
	arco: '<path d="M6 3c9 2 12 6 12 9s-3 7-12 9M6 3v18M3 12h15"/>',
	maglio:
		'<path d="M4 20l8-8"/><circle cx="15.5" cy="8.5" r="3.6"/><path d="M15.5 2v2M22 8.5h-2M20 4l-1.400 1.400M11 4l1.400 1.400M20 13l-1.400-1.400"/>',
	asta: '<path d="M3 21 15 9M13 7l7-4-4 7z"/>',
	disco:
		'<circle cx="12" cy="12" r="4.5"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.200 2.200M16.200 16.200l2.200 2.200M18.400 5.6l-2.200 2.200M7.800 16.200l-2.200 2.200"/>',
	falce: '<path d="M6 21 13 5M13 5c5-2 8 1 8 6-2-3-5-4-9-3"/>'
};

// ---------------------------------------------------------------- costruttori
const arm = {
	mat: null,
	w: null,
	id: 'lama',
	an: 'nessuna',
	k: 0,
	open: false,
	solo: false,
	on: false,
	yaw: -0.62,
	pitch: 0.06,
	zoom: 1,
	drag: -9
};
const nodeA = (p, x = 0, y = 0, z = 0) => {
	const n = new THREE.Object3D();
	n.position.set(x, y, z);
	p.add(n);
	return n;
};
const meshA = (p, f) => {
	const b = new Tech();
	f(b);
	const m = new THREE.Mesh(b.geometry(), arm.mat);
	m.frustumCulled = false;
	p.add(m);
	return m;
};
const plA = (b, P, th, col, e, bev = 0, z = 0) => b.slab(P, [0, 0, z], AX, AY, AZ_, th, col, e, bev);
const wrapA = (b, y0, y1, r, col, x = 0) => {
	b.tube([x, y0, 0], [x, y1, 0], r, r, 8, INK);
	const n = Math.round((y1 - y0) / 0.026);
	for (let i = 0; i < n; i++) {
		const y = lerp(y0, y1, (i + 0.28) / n);
		b.tube([x, y, 0], [x, y + 0.012, 0], r * 1.17, r * 1.17, 8, col);
	}
};
const stretch = (m, a, b) => {
	_v.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
	const l = _v.length() || 1e-5;
	m.position.set(...a);
	m.quaternion.setFromUnitVectors(UP, _v.multiplyScalar(1 / l));
	m.scale.set(1, l, 1);
};
const beamA = (p, c, r) => meshA(p, b => b.tube([0, 0, 0], [0, 1, 0], r, r, 6, INK, em(c, 9)));
const out3 = u => {
	const c = 1.9,
		v = u - 1;
	return 1 + (c + 1) * v * v * v + c * v * v;
}; // arrivo con un piccolo scatto oltre
const ANG = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

function animaGeo(b, id, c, s) {
	// il castone con l'anima, montato di fianco: s = +1 o -1
	const z = v => s * v,
		T = (x, y, z0, z1, r0, r1, m, col, e) => b.tube([x, y, z(z0)], [x, y, z(z1)], r0, r1, m, col, e);
	T(0, 0, 0, 0.01, 0.032, 0.032, 8, INK);
	if (id === 'nessuna') {
		T(0, 0, 0.01, 0.018, 0.024, 0.02, 6, WHI);
		T(0, 0, 0.018, 0.021, 0.01, 0.01, 6, INK, em(c, 6));
	}
	if (id === 'frusta') {
		for (let j = 0; j < 3; j++)
			for (let i = 0; i < 9; i++) {
				const a = (i / 9) * TAU,
					d = ((i + 1.05) / 9) * TAU,
					r = 0.027 - j * 0.003;
				b.beam(
					[Math.cos(a) * r, Math.sin(a) * r, z(0.015 + j * 0.009)],
					[Math.cos(d) * r, Math.sin(d) * r, z(0.015 + j * 0.009)],
					0.009,
					0.008,
					j === 1 ? INK : CRE,
					j === 1 ? em(c, 6) : NOEM
				);
			}
		b.cable(
			[
				[0.026, 0.006, z(0.022)],
				[0.052, -0.03, z(0.03)],
				[0.034, -0.085, z(0.02)]
			],
			0.0045,
			CRE,
			9,
			5
		);
	}
	if (id === 'molla')
		for (let j = 0; j < 4; j++) {
			T(0, 0, 0.01 + j * 0.01, 0.016 + j * 0.01, 0.029 - j * 0.004, 0.029 - j * 0.004, 8, YEL);
			T(0, 0, 0.016 + j * 0.01, 0.02 + j * 0.01, 0.018 - j * 0.003, 0.018 - j * 0.003, 8, INK, em(c, 6));
		}
	if (id === 'lente') {
		T(0, 0, 0.01, 0.024, 0.036, 0.033, 10, WHI);
		T(0, 0, 0.024, 0.029, 0.026, 0.02, 10, [0.05, 0.12, 0.16], em(c, 5));
		b.beam([-0.036, 0, z(0.026)], [0.036, 0, z(0.026)], 0.004, 0.004, INK);
		b.beam([0, -0.036, z(0.026)], [0, 0.036, z(0.026)], 0.004, 0.004, INK);
	}
	if (id === 'pistone')
		for (const x of [-0.017, 0.017]) {
			b.tube([x, -0.036, z(0.02)], [x, 0.016, z(0.02)], 0.013, 0.013, 8, LAM);
			b.tube([x, 0.016, z(0.02)], [x, 0.04, z(0.02)], 0.007, 0.007, 6, INK, em(c, 6));
			b.tube([x, 0.04, z(0.02)], [x, 0.05, z(0.02)], 0.012, 0.012, 8, YEL);
		}
	if (id === 'punte') {
		T(0, 0, 0.01, 0.02, 0.02, 0.016, 6, INK, em(c, 6));
		for (let i = 0; i < 6; i++) {
			const a = (i / 6) * TAU,
				d = nrm([Math.cos(a), Math.sin(a), z(0.55)]);
			b.tube(mad([0, 0, z(0.012)], d, 0.014), mad([0, 0, z(0.012)], d, 0.058), 0.009, 0.0012, 5, LAM);
		}
	}
	if (id === 'luna')
		for (const [x, y, q, a] of [
			[-0.01, 0.012, 1, 0.2],
			[0.016, 0.002, 0.8, 1.5],
			[-0.004, -0.02, 0.7, 2.9]
		]) {
			b.slab(
				[
					[-0.018, -0.012],
					[0.006, -0.02],
					[0.02, 0.002],
					[0.004, 0.02],
					[-0.014, 0.012]
				]
					.map(p => ANG(p[0] * q, p[1] * q, a))
					.map(p => [p[0] + x, p[1] + y]),
				[0, 0, z(0.024)],
				AX,
				AY,
				AZ_,
				0.016,
				[0.74, 0.73, 0.7],
				NOEM,
				0.3
			);
			T(x * 0.4, y * 0.4, 0.01, 0.016, 0.012, 0.01, 6, INK, em(c, 7));
		}
	if (id === 'sole') {
		T(0, 0, 0.01, 0.034, 0.03, 0.02, 7, [0.1, 0.045, 0.03]);
		for (let i = 0; i < 5; i++) {
			const a = (i / 5) * TAU + 0.3;
			b.beam([0, 0, z(0.0345)], [Math.cos(a) * 0.021, Math.sin(a) * 0.021, z(0.033)], 0.006, 0.005, INK, em(c, 8));
		}
		T(0, 0, 0.034, 0.037, 0.007, 0.007, 6, INK, em(c, 9));
	}
}

const FAB = {
	lama(R, c) {
		meshA(R, b => {
			wrapA(b, -0.135, 0.08, 0.0155, CRE);
			b.tube([0, -0.176, 0], [0, -0.135, 0], 0.01, 0.024, 6, WHI);
			b.tube([0, -0.15, 0], [0, -0.142, 0], 0.0265, 0.0265, 6, INK, em(c, 5));
			plA(
				b,
				[
					[-0.095, 0.084],
					[0.06, 0.08],
					[0.09, 0.112],
					[0.044, 0.152],
					[-0.05, 0.154],
					[-0.12, 0.128]
				],
				0.04,
				PET,
				NOEM,
				0.12
			);
			plA(
				b,
				[
					[-0.082, 0.098],
					[0.048, 0.094],
					[0.066, 0.114],
					[0.03, 0.138],
					[-0.046, 0.14],
					[-0.1, 0.124]
				],
				0.052,
				WHI,
				NOEM,
				0.1
			);
			plA(
				b,
				[
					[-0.112, 0.12],
					[-0.056, 0.15],
					[-0.092, 0.232],
					[-0.158, 0.214]
				],
				0.014,
				RED,
				NOEM,
				0.12
			);
			plA(
				b,
				[
					[0.06, 0.084],
					[0.092, 0.112],
					[0.128, 0.07],
					[0.108, 0.052]
				],
				0.014,
				RED,
				NOEM,
				0.12
			);
		});
		const S = [],
			N = 7;
		for (let i = 0; i < N; i++) {
			const n = nodeA(R),
				w = lerp(0.092, 0.062, i / 6);
			meshA(n, b => {
				plA(
					b,
					i < 6
						? [
								[-0.42 * w, 0.016],
								[0, -0.006],
								[0.6 * w, -0.018],
								[0.6 * w, 0.084],
								[0, 0.106],
								[-0.42 * w, 0.096]
							]
						: [
								[-0.42 * w, 0.016],
								[0, -0.006],
								[0.6 * w, -0.018],
								[0.6 * w, 0.095],
								[0.16 * w, 0.245],
								[-0.34 * w, 0.125]
							],
					0.017,
					LAM,
					NOEM,
					0.2
				);
				if (i < 6)
					plA(
						b,
						[
							[-0.4 * w, 0.024],
							[-0.4 * w - 0.024, 0.046],
							[-0.4 * w - 0.013, 0.074],
							[-0.4 * w, 0.09]
						],
						0.012,
						i % 2 ? INK : RED
					);
				plA(
					b,
					[
						[-0.24 * w, 0.022],
						[0.12 * w, 0.012],
						[0.12 * w, 0.08],
						[-0.24 * w, 0.092]
					],
					0.023,
					PET
				);
				b.beam([-0.06 * w, 0.022, 0], [-0.06 * w, i < 6 ? 0.084 : 0.13, 0], 0.0275, 0.007, INK, em(c, 7));
			});
			S.push(n);
		}
		const L = S.map(() => beamA(R, c, 0.0055));
		return {
			socket: [0, 0.117, 0.027],
			cen: [0.0, 0.45],
			ext: 0.62,
			cen2: [0.02, 0.74],
			ext2: 0.98,
			roll: 1.25,
			anim(k, t) {
				let p = [0, 0.168],
					a = 0;
				const q = out3(k),
					s = lerp(0.11, 0.208, q);
				let last = [0, 0.15, 0];
				for (let i = 0; i < N; i++) {
					S[i].position.set(p[0], p[1], 0);
					S[i].rotation.z = a;
					const m = ANG(0, 0.02, a);
					stretch(L[i], last, [p[0] + m[0], p[1] + m[1], 0]);
					const e = ANG(0, 0.09, a);
					last = [p[0] + e[0], p[1] + e[1], 0];
					const da = k * (0.1 + 0.3 * Math.sin(t * 2.1 - i * 0.85));
					a += da;
					const d = ANG(0, s, a - da * 0.5);
					p = [p[0] + d[0], p[1] + d[1]];
				}
			}
		};
	},
	arco(R, c) {
		meshA(R, b => {
			plA(
				b,
				[
					[-0.03, -0.158],
					[0.018, -0.162],
					[0.032, -0.095],
					[0.016, -0.056],
					[0.016, 0.056],
					[0.032, 0.095],
					[0.018, 0.162],
					[-0.03, 0.158],
					[-0.054, 0.088],
					[-0.03, 0.044],
					[-0.03, -0.044],
					[-0.054, -0.088]
				],
				0.032,
				PET,
				NOEM,
				0.08
			);
			wrapA(b, -0.05, 0.05, 0.0195, INK, -0.007);
			for (const s of [-1, 1]) {
				plA(
					b,
					[
						[-0.066, s * 0.066],
						[-0.04, s * 0.054],
						[-0.034, s * 0.14],
						[-0.06, s * 0.13]
					],
					0.04,
					YEL,
					NOEM,
					0.1
				);
				plA(
					b,
					[
						[-0.018, s * 0.068],
						[0.014, s * 0.074],
						[0.01, s * 0.14],
						[-0.016, s * 0.136]
					],
					0.038,
					WHI,
					NOEM,
					0.1
				);
				b.beam([-0.05, s * 0.07, 0], [-0.047, s * 0.126, 0], 0.043, 0.006, INK, em(c, 6));
			}
		});
		const J = [];
		for (const s of [1, -1]) {
			const f = P => P.map(p => [p[0], p[1] * s]),
				hub = (b, r, z) => {
					b.tube([0, 0, -z], [0, 0, z], r, r, 8, INK);
					b.tube([0, 0, -z - 0.004], [0, 0, z + 0.004], r * 0.55, r * 0.55, 6, YEL);
				},
				A = nodeA(R, -0.006, s * 0.152),
				B = nodeA(A, 0, s * 0.262),
				C = nodeA(B, 0, s * 0.238),
				P = nodeA(C, 0.046, s * 0.15);
			meshA(A, b => {
				hub(b, 0.027, 0.023);
				plA(
					b,
					f([
						[-0.026, 0.01],
						[0.022, 0.01],
						[0.014, 0.25],
						[-0.012, 0.27]
					]),
					0.02,
					WHI,
					NOEM,
					0.08
				);
				plA(
					b,
					f([
						[-0.044, 0.04],
						[-0.02, 0.022],
						[-0.006, 0.215],
						[-0.026, 0.24]
					]),
					0.028,
					YEL,
					NOEM,
					0.1
				);
				b.beam([0.004, s * 0.045, 0], [0.002, s * 0.225, 0], 0.033, 0.006, INK, em(c, 6));
			});
			meshA(B, b => {
				hub(b, 0.02, 0.018);
				plA(
					b,
					f([
						[-0.019, 0.006],
						[0.016, 0.006],
						[0.01, 0.22],
						[-0.007, 0.248]
					]),
					0.014,
					PET,
					NOEM,
					0.08
				);
				plA(
					b,
					f([
						[-0.032, 0.036],
						[-0.014, 0.02],
						[-0.004, 0.18],
						[-0.018, 0.204]
					]),
					0.02,
					WHI,
					NOEM,
					0.1
				);
				b.beam([0.002, s * 0.035, 0], [0.001, s * 0.19, 0], 0.024, 0.005, INK, em(c, 6));
			});
			meshA(C, b => {
				hub(b, 0.014, 0.013);
				plA(
					b,
					f([
						[-0.013, 0.004],
						[0.012, 0.004],
						[0.028, 0.092],
						[0.056, 0.16],
						[0.012, 0.118]
					]),
					0.011,
					RED,
					NOEM,
					0.1
				);
			});
			J.push({ s, A, B, C, P });
		}
		const S = [beamA(R, c, 0.0032), beamA(R, c, 0.0032)],
			F = nodeA(R);
		meshA(F, b => {
			b.tube([0, 0, 0], [-0.66, 0, 0], 0.0055, 0.0055, 6, INK, em(c, 9));
			b.slab(
				[
					[-0.6, -0.022],
					[-0.74, 0],
					[-0.6, 0.022],
					[-0.635, 0]
				],
				[0, 0, 0],
				AX,
				AY,
				AZ_,
				0.008,
				WHI,
				em(c, 5)
			);
			b.slab(
				[
					[-0.6, -0.022],
					[-0.74, 0],
					[-0.6, 0.022],
					[-0.635, 0]
				],
				[0, 0, 0],
				AX,
				AZ_,
				AY,
				0.008,
				WHI,
				em(c, 5)
			);
			for (const q of [-1, 1])
				b.slab(
					[
						[0, 0],
						[0.04, q * 0.026],
						[-0.04, q * 0.026],
						[-0.08, 0]
					],
					[0, 0, 0],
					AX,
					AY,
					AZ_,
					0.003,
					INK,
					em(c, 6)
				);
		});
		const pt = (o, l) => {
			let p = l;
			for (const n of [o.C, o.B, o.A]) {
				const a = ANG(p[0], p[1], n.rotation.z);
				p = [a[0] + n.position.x, a[1] + n.position.y];
			}
			return [p[0], p[1], 0];
		};
		return {
			socket: [0, 0.108, 0.017],
			cen: [0.05, 0],
			ext: 0.78,
			left: true,
			anim(k, t) {
				const u = q => out3(clamp(k * 1.9 - q * 0.45, 0, 1));
				for (const o of J) {
					o.A.rotation.z = o.s * lerp(-2.62, -0.36, u(0));
					o.B.rotation.z = o.s * lerp(2.86, -0.3, u(1));
					o.C.rotation.z = o.s * lerp(-2.4, 0.5, u(2));
				}
				const on = k > 0.97,
					y = (t % 3.6) / 3.6,
					pull = on ? sst(0.1, 0.55, y) * (y < 0.78 ? 1 : Math.max(0, 1 - (y - 0.78) * 60)) : 0,
					fly = on && y > 0.78 ? (y - 0.78) * 3.6 * 9 : 0,
					a = pt(J[0], [0.046, 0.15]),
					b = pt(J[1], [0.046, -0.15]),
					x = lerp((a[0] + b[0]) / 2, 0.52, pull);
				arm.pull = pull;
				for (const m of S) m.visible = on;
				stretch(S[0], a, [x, 0, 0]);
				stretch(S[1], b, [x, 0, 0]);
				F.visible = on && y > 0.1 && fly < 2.2;
				F.position.set(x - fly, 0, 0);
			}
		};
	},
	maglio(R, c) {
		meshA(R, b => {
			b.tube([0, -0.29, 0], [0, 0.4, 0], 0.0165, 0.0165, 8, PET);
			wrapA(
				b,
				-0.27,
				-0.03,
				0.0185,
				ARA.map(v => v * 0.55)
			);
			for (const y of [0.06, 0.19, 0.32]) {
				b.tube([0, y, 0], [0, y + 0.024, 0], 0.026, 0.026, 8, YEL);
				b.tube([0, y + 0.024, 0], [0, y + 0.034, 0], 0.022, 0.022, 8, INK);
			}
			for (const s of [-1, 1])
				for (const y of [0.1, 0.235]) b.beam([0, y, s * 0.0175], [0, y + 0.075, s * 0.0175], 0.008, 0.005, INK, em(c, 6));
			b.tube([0, -0.345, 0], [0, -0.29, 0], 0.034, 0.02, 6, YEL);
			b.tube([0, -0.356, 0], [0, -0.345, 0], 0.018, 0.018, 6, INK, em(c, 6));
			b.tube([0, 0.37, 0], [0, 0.415, 0], 0.028, 0.05, 8, WHI);
			for (let i = 0; i < 3; i++) {
				const a = (i / 3) * TAU + 0.5,
					d = [Math.cos(a), 0, Math.sin(a)];
				b.beam(add(mul(d, 0.034), [0, 0.405, 0]), add(mul(d, 0.1), [0, 0.458, 0]), 0.026, 0.018, WHI, NOEM, true);
				b.beam(add(mul(d, 0.1), [0, 0.452, 0]), add(mul(d, 0.116), [0, 0.54, 0]), 0.022, 0.014, YEL, NOEM, true);
				b.beam(add(mul(d, 0.092), [0, 0.465, 0]), add(mul(d, 0.107), [0, 0.53, 0]), 0.01, 0.006, INK, em(c, 7));
			}
		});
		const H = nodeA(R, 0, 0.56, 0),
			D = [];
		meshA(H, b => {
			b.tube([0, -0.1, 0], [0, -0.052, 0], 0.052, 0.104, 8, WHI, NOEM, 0.39);
			b.tube([0, -0.052, 0], [0, -0.036, 0], 0.1, 0.1, 8, INK, em(c, 6), 0.39);
			b.tube([0, -0.036, 0], [0, 0.036, 0], 0.112, 0.112, 8, PET, NOEM, 0.39);
			b.tube([0, 0.036, 0], [0, 0.052, 0], 0.1, 0.1, 8, INK, em(c, 6), 0.39);
			b.tube([0, 0.052, 0], [0, 0.1, 0], 0.104, 0.052, 8, WHI, NOEM, 0.39);
			b.tube([0, 0.1, 0], [0, 0.112, 0], 0.04, 0.034, 6, YEL);
		});
		const sp = (d, L) => {
			const n = nodeA(H);
			n.quaternion.setFromUnitVectors(UP, _v.set(...nrm(d)));
			const m = nodeA(n);
			meshA(m, b => {
				b.tube([0, -0.04, 0], [0, 0.01, 0], 0.023, 0.023, 6, YEL);
				b.tube([0, 0.01, 0], [0, L * 0.45, 0], 0.019, 0.015, 6, LAM);
				b.tube([0, L * 0.45, 0], [0, L, 0], 0.015, 0.001, 6, LAM);
			});
			D.push(m);
		};
		for (let i = 0; i < 8; i++) {
			const a = (i / 8) * TAU;
			sp([Math.cos(a), 0, Math.sin(a)], 0.105);
		}
		for (let i = 0; i < 4; i++) {
			const a = (i / 4) * TAU + 0.39;
			sp([Math.cos(a), 1.05, Math.sin(a)], 0.092);
			sp([Math.cos(a + 0.785), -1.05, Math.sin(a + 0.785)], 0.07);
		}
		sp([0, 1, 0], 0.12);
		const L = [0, 1, 2].map(() => beamA(R, c, 0.0045)),
			O = nodeA(R, 0, 0.5, 0);
		for (let i = 0; i < 3; i++) {
			const a = (i / 3) * TAU;
			meshA(O, b =>
				b.slab(
					[
						[-0.02, -0.012],
						[0.02, -0.012],
						[0.026, 0.01],
						[0, 0.02],
						[-0.026, 0.01]
					],
					[Math.cos(a) * 0.15, 0, Math.sin(a) * 0.15],
					[-Math.sin(a), 0, Math.cos(a)],
					AY,
					[Math.cos(a), 0, Math.sin(a)],
					0.012,
					YEL,
					NOEM,
					0.14
				)
			);
		}
		return {
			socket: [0, 0.268, 0.016],
			cen: [0, 0.2],
			ext: 0.62,
			cen2: [0, 0.27],
			ext2: 0.72,
			anim(k, t) {
				const q = out3(k);
				H.position.y = 0.56 + q * (0.155 + 0.012 * Math.sin(t * 2.3));
				H.rotation.y = arm.spin = (arm.spin || 0) + k * 0.022;
				D.forEach((m, i) => {
					m.position.y = lerp(i > 7 ? 0.045 : 0.058, i > 7 ? 0.084 : 0.1, q);
				});
				O.scale.setScalar(Math.max(0.01, q));
				O.rotation.y = -t * 2.4;
				O.position.y = 0.5 + 0.06 * q;
				L.forEach((m, i) => {
					const a = (i / 3) * TAU + 0.5;
					m.visible = k > 0.03;
					stretch(
						m,
						[Math.cos(a) * 0.114, 0.54, Math.sin(a) * 0.114],
						[Math.cos(a + H.rotation.y * 0) * 0.06, H.position.y - 0.098, Math.sin(a) * 0.06]
					);
				});
			}
		};
	},
	asta(R, c) {
		meshA(R, b => {
			wrapA(b, -0.15, 0.15, 0.0185, TEA);
			for (const s of [-1, 1]) {
				b.tube([0, s * 0.15, 0], [0, s * 0.185, 0], 0.03, 0.03, 8, YEL);
				b.tube([0, s * 0.185, 0], [0, s * 0.2, 0], 0.026, 0.026, 8, INK, em(c, 5));
			}
		});
		const lim = (s, r, col, L) => b => {
			b.tube([0, 0, 0], [0, s * L, 0], r, r, 6, col);
			b.tube([0, s * (L - 0.03), 0], [0, s * L, 0], r * 1.22, r * 1.22, 6, INK);
			b.tube([0, s * 0.01, 0], [0, s * 0.034, 0], r * 1.14, r * 1.14, 6, TEA);
			for (const z of [-1, 1])
				b.beam([0, s * 0.06, z * r * 0.92], [0, s * (L - 0.06), z * r * 0.92], 0.008, 0.004, INK, em(c, 6));
		};
		const U1 = nodeA(R),
			U2 = nodeA(U1),
			HD = nodeA(U2),
			D1 = nodeA(R),
			D2 = nodeA(D1),
			TH = nodeA(D2);
		meshA(U1, lim(1, 0.0245, WHI, 0.32));
		meshA(U2, lim(1, 0.0185, PET, 0.3));
		meshA(D1, lim(-1, 0.0245, WHI, 0.32));
		meshA(D2, lim(-1, 0.0185, PET, 0.3));
		const fin = (b, k, col) => {
			plA(
				b,
				[
					[0, -0.02],
					[0.044 * k, 0.055 * k],
					[0.03 * k, 0.2 * k],
					[0, 0.37 * k],
					[-0.03 * k, 0.2 * k],
					[-0.044 * k, 0.055 * k]
				],
				0.015,
				col,
				NOEM,
				0.24
			);
		};
		meshA(HD, b => {
			b.tube([0, -0.03, 0], [0, 0.02, 0], 0.03, 0.036, 6, YEL);
			fin(b, 1, LAM);
			plA(
				b,
				[
					[0, 0.03],
					[0.012, 0.07],
					[0.007, 0.2],
					[0, 0.26],
					[-0.007, 0.2],
					[-0.012, 0.07]
				],
				0.021,
				INK,
				em(c, 7)
			);
		});
		const PT = [0, 1, 2, 3].map(i => {
			const h = nodeA(HD, 0, 0.01, 0);
			h.rotation.y = (i * Math.PI) / 2 + Math.PI / 4;
			const n = nodeA(h, 0.022, 0, 0);
			meshA(n, b => {
				b.slab(
					[
						[0, -0.01],
						[0.022, 0.03],
						[0.014, 0.15],
						[-0.004, 0.215],
						[-0.012, 0.05]
					],
					[0, 0, 0],
					AX,
					AY,
					AZ_,
					0.01,
					i % 2 ? WHI : TEA,
					NOEM,
					0.14
				);
				b.beam([0.002, 0.03, 0], [0.002, 0.15, 0], 0.014, 0.004, INK, em(c, 5));
			});
			return n;
		});
		meshA(TH, b => {
			b.tube([0, 0.02, 0], [0, -0.045, 0], 0.022, 0.034, 8, YEL);
			b.tube([0, -0.045, 0], [0, -0.09, 0], 0.034, 0.044, 8, WHI);
			b.tube([0, -0.088, 0], [0, -0.094, 0], 0.034, 0.034, 8, INK, em(c, 8));
			for (let i = 0; i < 3; i++) {
				const a = (i / 3) * TAU,
					d = [Math.cos(a), 0, Math.sin(a)];
				b.slab(
					[
						[0.026, 0.03],
						[0.08, -0.04],
						[0.086, -0.1],
						[0.038, -0.075]
					],
					[0, 0, 0],
					d,
					AY,
					crs(d, AY),
					0.008,
					TEA,
					NOEM,
					0.1
				);
			}
		});
		const FL = nodeA(TH, 0, -0.094, 0);
		meshA(FL, b => b.tube([0, 0, 0], [0, -0.26, 0], 0.026, 0.002, 7, INK, em(c, 7)));
		return {
			socket: [0, 0.228, 0.012],
			cen: [0, 0.05],
			ext: 1.12,
			anim(k, t) {
				const u = q => out3(clamp(k * 1.7 - q * 0.35, 0, 1));
				U1.position.y = lerp(-0.13, 0.19, u(0));
				U2.position.y = lerp(0.015, 0.315, u(1));
				HD.position.y = lerp(0.32, 0.315, u(1));
				D1.position.y = -lerp(-0.13, 0.19, u(0));
				D2.position.y = -lerp(0.015, 0.315, u(1));
				TH.position.y = -0.325;
				for (const p of PT) p.rotation.z = -lerp(0.0, 0.62, u(2));
				FL.scale.set(1, Math.max(0.01, k * (0.72 + 0.2 * Math.sin(t * 23) + 0.12 * Math.sin(t * 37))), 1);
				FL.visible = k > 0.05;
			}
		};
	},
	disco(R, c) {
		meshA(R, b => {
			wrapA(b, -0.068, 0.068, 0.0155, CRE);
			for (const s of [-1, 1]) {
				plA(
					b,
					[
						[-0.03, s * 0.066],
						[0.03, s * 0.066],
						[0.038, s * 0.096],
						[-0.038, s * 0.096]
					],
					0.034,
					PET,
					NOEM,
					0.1
				);
				b.beam([-0.016, s * 0.08, 0], [0.016, s * 0.08, 0], 0.038, 0.008, INK, em(c, 6));
			}
			for (let i = 0; i < 18; i++) {
				const a = (i / 18) * TAU,
					d = ((i + 1) / 18) * TAU,
					p = (q, r) => [Math.cos(q) * r, Math.sin(q) * r, 0];
				b.beam(p(a, 0.106), p(d, 0.106), 0.03, 0.02, i % 3 ? WHI : YEL);
				b.beam(p(a, 0.089), p(d, 0.089), 0.012, 0.01, INK, em(c, 7));
			}
		});
		const G = nodeA(R),
			S = [];
		for (let i = 0; i < 6; i++) {
			const h = nodeA(G);
			h.rotation.z = (i / 6) * TAU;
			const n = nodeA(h),
				p = (g, r) => [Math.cos((g * Math.PI) / 180) * r, Math.sin((g * Math.PI) / 180) * r];
			meshA(n, b => {
				plA(
					b,
					[p(-28, 0.128), p(-26, 0.158), p(-6, 0.182), p(16, 0.19), p(30, 0.226), p(27, 0.15), p(24, 0.124), p(0, 0.12)],
					0.013,
					LAM,
					NOEM,
					0.12
				);
				plA(
					b,
					[p(-24, 0.124), p(-20, 0.146), p(4, 0.154), p(18, 0.15), p(18, 0.122), p(0, 0.118)],
					0.02,
					i % 2 ? CRE : PET,
					NOEM,
					0.1
				);
				for (const [g0, g1] of [
					[-20, -4],
					[-4, 14]
				])
					b.beam([...p(g0, 0.137), 0], [...p(g1, 0.139), 0], 0.022, 0.006, INK, em(c, 6));
				b.beam([...p(0, 0.09), 0], [...p(0, 0.125), 0], 0.01, 0.01, INK, em(c, 8));
			});
			S.push(n);
		}
		return {
			socket: [0, 0.0, 0.018],
			side: [-0.0, 0],
			cen: [0, 0],
			ext: 0.34,
			roll: 1.15,
			anim(k, t) {
				const q = out3(k);
				S.forEach((n, i) => {
					n.position.x = lerp(-0.014, 0.052, q);
					n.rotation.z = lerp(0, -0.1, q);
				});
				arm.ds = (arm.ds || 0) + k * 0.11;
				G.rotation.z = -arm.ds;
			}
		};
	},
	falce(R, c) {
		meshA(R, b => {
			b.tube([0, -0.62, 0], [0, 0.6, 0], 0.0165, 0.0165, 8, PET);
			wrapA(b, -0.13, 0.13, 0.0185, LIL);
			wrapA(b, -0.5, -0.34, 0.0185, LIL);
			for (const y of [-0.56, -0.27, 0.2, 0.36, 0.5]) {
				b.tube([0, y, 0], [0, y + 0.026, 0], 0.026, 0.026, 8, WHI);
				b.tube([0, y + 0.026, 0], [0, y + 0.036, 0], 0.021, 0.021, 8, INK, em(c, 4));
			}
			for (const s of [-1, 1])
				for (const [y, l] of [
					[-0.225, 0.08],
					[0.245, 0.1],
					[0.405, 0.085]
				])
					b.beam([0, y, s * 0.0175], [0, y + l, s * 0.0175], 0.008, 0.005, INK, em(c, 6));
			b.tube([0, -0.76, 0], [0, -0.62, 0], 0.001, 0.021, 6, LAM);
			b.tube([0, -0.625, 0], [0, -0.6, 0], 0.027, 0.027, 6, YEL);
			b.tube([0, 0.62, -0.034], [0, 0.62, 0.034], 0.046, 0.046, 8, INK);
			b.tube([0, 0.62, -0.04], [0, 0.62, 0.04], 0.028, 0.028, 6, YEL);
		});
		const B = nodeA(R, 0, 0.62, 0);
		meshA(B, b => {
			const N = 7,
				C = [];
			let p = [0.03, 0.012],
				a = 0.4;
			for (let i = 0; i <= N; i++) {
				C.push([p[0], p[1], a]);
				p = add([...p, 0], [Math.cos(a) * 0.118, Math.sin(a) * 0.118, 0]).slice(0, 2);
				a -= 0.245;
			}
			const W = i => 0.105 * Math.pow(1 - i / N, 0.62) + 0.006,
				up = i => {
					const q = C[i];
					return [q[0] - Math.sin(q[2]) * W(i) * 0.45, q[1] + Math.cos(q[2]) * W(i) * 0.45];
				},
				dn = i => {
					const q = C[i];
					return [q[0] + Math.sin(q[2]) * W(i) * 0.55, q[1] - Math.cos(q[2]) * W(i) * 0.55];
				},
				L2 = (u, v, k) => [lerp(u[0], v[0], k), lerp(u[1], v[1], k)];
			for (let i = 0; i < N; i++) {
				const A = L2(up(i), up(i + 1), 0.03),
					D = L2(up(i), up(i + 1), 0.97),
					E = L2(dn(i), dn(i + 1), 0.97),
					F = L2(dn(i), dn(i + 1), 0.03);
				plA(b, [A, D, E, F], 0.015, LAM, NOEM, 0.1);
				plA(b, [L2(A, F, -0.1), L2(D, E, -0.1), L2(D, E, 0.34), L2(A, F, 0.34)], 0.024, i % 2 ? LIL : PET, NOEM, 0.08);
				b.beam([...L2(A, F, 0.9), 0], [...L2(D, E, 0.9), 0], 0.02, 0.008, INK, em(c, 7));
				if (i < N - 2) {
					const q = L2(A, D, 0.5),
						r = C[i];
					plA(
						b,
						[L2(A, D, 0.15), L2(A, D, 0.85), [q[0] - Math.sin(r[2]) * 0.04 + 0.03, q[1] + Math.cos(r[2]) * 0.04]],
						0.01,
						i % 2 ? PET : LIL
					);
				}
			}
			plA(
				b,
				[
					[-0.05, -0.04],
					[0.06, -0.05],
					[0.075, 0.07],
					[-0.03, 0.062]
				],
				0.05,
				WHI,
				NOEM,
				0.1
			);
			plA(
				b,
				[
					[-0.05, -0.026],
					[-0.05, 0.05],
					[-0.17, 0.04],
					[-0.25, -0.03],
					[-0.14, -0.02]
				],
				0.013,
				LAM,
				NOEM,
				0.12
			);
			b.tube([-0.04, 0.066, 0], [-0.105, 0.084, 0], 0.024, 0.03, 8, YEL);
			b.tube([-0.105, 0.084, 0], [-0.112, 0.086, 0], 0.023, 0.023, 8, INK, em(c, 8));
		});
		const FL = nodeA(B, -0.112, 0.086, 0);
		FL.rotation.z = 1.3;
		meshA(FL, b => b.tube([0, 0, 0], [0, 0.3, 0], 0.022, 0.002, 7, INK, em(c, 7)));
		return {
			socket: [0, 0.165, 0.012],
			cen: [0.16, 0.22],
			ext: 0.92,
			roll: -1.75,
			anim(k, t) {
				const q = k <= 0 ? 0 : k >= 1 ? 1 : out3(k);
				B.rotation.z = lerp(-2.03, 0, q);
				const f = Math.sin(clamp(k, 0, 1) * Math.PI);
				FL.visible = f > 0.02;
				FL.scale.set(1, 0.2 + f * (1 + 0.2 * Math.sin(t * 40)), 1);
			}
		};
	}
};
function forgia(id, an) {
	// costruisce l'arma completa: telaio piu anima
	if (!arm.mat) arm.mat = toonMat({ line: 0.0042 });
	if (arm.w) {
		arm.w.R.traverse(o => o.geometry && o.geometry.dispose());
		arm.w.R.parent && arm.w.R.parent.remove(arm.w.R);
	}
	const R = new THREE.Object3D(),
		c = ANIME[an][2],
		w = FAB[id](R, c);
	w.R = R;
	w.id = id;
	const s = w.socket;
	meshA(nodeA(R, s[0], s[1], s[2]), b => animaGeo(b, an, c, 1));
	meshA(nodeA(R, s[0], s[1], -s[2]), b => animaGeo(b, an, c, -1));
	w.anim(arm.k, game.t);
	arm.w = w;
	arm.id = id;
	arm.an = an;
	posa();
	return w;
}
const _mb = new THREE.Matrix4();
function posa() {
	// in mano al ragazzo oppure sospesa da sola
	const w = arm.w;
	if (!w) return;
	if (arm.solo) {
		arm.stage.add(w.R);
		w.R.position.set(0, 0, 0);
		w.R.quaternion.identity();
	} else {
		const L = !!w.left,
			D = [0, -0.3, 0.954],
			E = [0, 0.954, 0.3];
		hero.bones[L ? 'Lw' : 'Rw'].add(w.R);
		w.R.position.set(L ? -0.024 : 0.024, -0.103, 0.018);
		_mb.makeBasis(new THREE.Vector3(...E), new THREE.Vector3(...D), new THREE.Vector3(1, 0, 0));
		w.R.quaternion.setFromRotationMatrix(_mb).multiply(_q.setFromAxisAngle(UP, w.roll || 0));
	}
}
const ALTO = {
	lama: [2.36, 2.8],
	arco: [1.95, 1.95],
	maglio: [2.1, 2.26],
	asta: [2.0, 2.66],
	disco: [1.95, 2.0],
	falce: [2.24, 2.3]
}; // punto piu alto dell'inquadratura
const POSE = {
	// come la tiene, chiusa (k = 0) e aperta (k = 1)
	lama(k, t) {
		const D = mix3([-0.66, -0.72, 0.22], [-0.86, -0.4, 0.45], k);
		setD('Ra', D);
		setE('Rf', lerp(-1.05, -0.72, k));
		setE('Rw', 0, lerp(-0.78, -0.4, k), 0);
		setD('La', [0.34, -0.92, -0.05]);
		setE('Lf', -0.25);
		setE('che', 0.05, lerp(0.1, -0.12, k), 0);
	},
	arco(k, t) {
		setD('La', mix3([0.38, -0.88, 0.3], [0.86, -0.02, 0.5], k));
		setE('Lf', lerp(-1.05, -0.06, k));
		if (k > 0.5) {
			const p = arm.pull || 0;
			setD('Ra', mix3([-0.15, -0.42, 0.9], [-0.9, -0.08, -0.1], p));
			setE('Rf', lerp(-1.0, -2.25, p));
		} else {
			setD('Ra', [-0.3, -0.95, 0.05]);
			setE('Rf', -0.25);
		}
		setE('che', 0.02, lerp(0, 0.72, k), 0);
		setE('nec', 0, lerp(0, -0.1, k), 0);
	},
	maglio(k, t) {
		setD('Ra', mix3([-0.42, -0.8, 0.42], [-0.66, -0.7, 0.32], k));
		setE('Rf', lerp(-1.95, -1.25, k));
		setE('Rw', 0, lerp(-0.25, -0.55, k), 0);
		setD('La', [0.3, -0.94, 0.05]);
		setE('Lf', -0.3);
		setE('che', 0.02, lerp(0.12, -0.05, k), 0);
	},
	asta(k, t) {
		setD('Ra', mix3([-0.4, -0.88, 0.25], [-0.72, -0.62, 0.34], k));
		setE('Rf', lerp(-1.0, -1.18, k));
		setE('Rw', 0, -0.6, 0);
		setD('La', [0.32, -0.93, 0.02]);
		setE('Lf', -0.28);
	},
	disco(k, t) {
		setD('Ra', mix3([-0.52, -0.8, 0.3], [-0.88, -0.18, 0.44], k));
		setE('Rf', lerp(-1.25, -0.95, k));
		setD('La', [0.32, -0.93, 0.1]);
		setE('Lf', -0.35);
		setE('che', 0.04, lerp(0.08, -0.22, k), 0);
	},
	falce(k, t) {
		setD('Ra', mix3([-0.55, -0.78, 0.3], [-0.74, -0.58, 0.36], k));
		setE('Rf', lerp(-1.15, -1.18, k));
		setE('Rw', 0, -0.62, 0);
		setD('La', [0.32, -0.93, 0.02]);
		setE('Lf', -0.28);
	}
};
function armPose(t) {
	if (!arm.on || arm.solo) return false;
	setE('Lt', -0.1, 0.16, 0.1);
	setE('Ls', 0.16);
	setE('Lo', -0.05, 0.1);
	setE('Rt', 0.06, -0.22, -0.1);
	setE('Rs', 0.1);
	setE('Ro', -0.1);
	setE('pel', 0);
	setE('hea', -0.04, 0.06, 0);
	POSE[arm.id](sst(0, 1, arm.k), t);
	return true;
}

// ---------------------------------------------------------------- la schermata
function armOpen(from) {
	const h = hero;
	arm.on = true;
	arm.from = from;
	arm.save = {
		p: h.pos.toArray(),
		yaw: h.yaw,
		board: h.board,
		boardK: h.boardK,
		ground: h.ground,
		vel: h.vel.toArray(),
		dead: h.dead,
		t: clock.t,
		title: game.title,
		fight: h.fight,
		cam: { ...camS, pos: camS.pos.clone(), tgt: camS.tgt.clone() }
	};
	game.title = false;
	game.paused = false;
	clock.run = false;
	$('hud').hidden = $('title').hidden = $('menu').hidden = true;
	$('arm').hidden = false;
	h.pos.set(START[0], groundAt(START[0], START[1]), START[1]);
	h.vel.set(0, 0, 0);
	Object.assign(h, {
		yaw: -0.24,
		board: false,
		boardK: 0,
		ground: true,
		dead: 0,
		hurt: 0,
		atk: null,
		fight: 0,
		study: 0,
		look: 0
	});
	h.coat.fresh = true;
	h.slope.identity();
	h.surf = h.indoor = null;
	rideReset();
	lens.clear();
	SFX.init();
	SFX.quiet(false);
	if (!arm.stage) {
		arm.stage = new THREE.Object3D();
		arm.stage.userData.cast = true;
		world.scene.add(arm.stage);
		arm.luce = { p: [0, 0, 0], c: [1.5, 1.35, 1.15], r: 9, on: 0 };
		world.lights.push(arm.luce);
	}
	hero.blades.forEach(m => (m.visible = false));
	arm.k = arm.open ? 1 : 0;
	armHour(U.uNight.value > 0.5);
	forgia(arm.id, arm.an);
	armSolo(arm.solo);
	armText();
	arm.yaw = arm.solo ? 0.0 : -0.62;
	arm.pitch = 0.06;
	arm.zoom = 1;
}
function armHour(n) {
	arm.night = n;
	clock.t = n ? clock.day + clock.night * 0.33 : clock.day * 0.66;
	skyState();
	game.repaint = game.force = true;
	$('aora').textContent = n ? 'Giorno' : 'Notte';
}
function armSolo(v) {
	arm.solo = v;
	for (const m of [hero.obj, hero.skin, hero.coat.mesh]) m.visible = !v;
	posa();
	$('avis').textContent = v ? 'In mano' : 'Da vicino';
}
function armClose() {
	const h = hero,
		s = arm.save;
	arm.on = false;
	armSolo(false);
	arm.w.R.parent.remove(arm.w.R);
	arm.luce.on = 0;
	$('arm').hidden = true;
	$('hud').hidden = false;
	h.pos.fromArray(s.p);
	h.vel.fromArray(s.vel);
	Object.assign(h, { yaw: s.yaw, board: s.board, boardK: s.boardK, ground: s.ground, dead: s.dead, fight: s.fight });
	h.coat.fresh = true;
	clock.t = s.t;
	clock.run = true;
	skyState();
	game.repaint = game.force = true;
	Object.assign(camS, s.cam);
	camS.init = false;
	camS.hid = undefined;
	cam.clearViewOffset();
	dress();
	if (s.board) rideReset();
	if (s.title) {
		game.title = true;
		$('title').hidden = false;
	} else {
		game.paused = true;
		$('menu').hidden = false;
		SFX.quiet(true);
	}
	tick(0.016);
	draw();
}
function armText() {
	const a = ARMI[arm.id],
		n = ANIME[arm.an],
		got = k => items.some(i => i.id === k && i.got);
	$('an').textContent = a.nome;
	$('at').textContent = `${a.tipo}, forma ${a.forme[arm.open ? 1 : 0].toLowerCase()}`;
	$('ad').textContent = a.testo;
	$('aform').textContent = arm.open ? 'Chiudi' : 'Apri';
	$('au').innerHTML =
		arm.an === 'nessuna'
			? `<b>Come si usa</b>${a.uso}<b>In tavola</b>${a.tav}`
			: `<b>${n[0]}: ${n[1].toLowerCase().replace(/\.$/, '')}</b>${a.mix[arm.an]}`;
	$('au').style.setProperty('--c', arm.an === 'nessuna' ? '#19c8ff' : armCol(arm.an));
	$('ag').textContent =
		`Telaio ${got(arm.id) ? 'trovato' : 'da trovare'}${arm.an === 'nessuna' ? '' : `, anima ${got(arm.an) ? 'trovata' : 'da trovare'}`}`;
	for (const e of document.querySelectorAll('#arm [data-t]')) e.setAttribute('aria-pressed', e.dataset.t === arm.id);
	for (const e of document.querySelectorAll('#arm [data-n]')) e.setAttribute('aria-pressed', e.dataset.n === arm.an);
}
const armCol = k =>
	'#' +
	ANIME[k][2]
		.map(v =>
			Math.round(Math.pow(clamp(v * 1.15 + 0.16, 0, 1), 0.4545) * 255)
				.toString(16)
				.padStart(2, '0')
		)
		.join('');
function armStep(dt) {
	// un fotogramma di armeria: apre o chiude, anima, sposta la telecamera
	arm.k = clamp(arm.k + ((arm.open ? 1 : -1) * dt) / 0.62, 0, 1);
	arm.w.anim(arm.k, game.t);
	const h = hero.pos,
		top = lerp(...ALTO[arm.id], arm.k),
		w = innerWidth,
		H = innerHeight,
		por = w < H * 0.9,
		e = arm.w;
	if (game.t - arm.drag > 4 && arm.solo) arm.yaw += dt * 0.35;
	const ex = arm.solo
		? lerp(e.ext * (e.id === 'asta' ? 0.55 : e.id === 'arco' ? 0.42 : e.id === 'falce' ? 0.86 : 1), e.ext2 || e.ext, arm.k)
		: 0;
	arm.ex = damp(arm.ex || ex, ex, 6, dt);
	if (arm.solo) {
		arm.stage.position.set(h.x, h.y + 1.45, h.z);
		arm.stage.rotation.set(0, 0, por ? 0.22 : -0.62);
		arm.stage.updateMatrixWorld();
	}
	const c = arm.solo
		? (() => {
				const v = _v.set(...mix3([...e.cen, 0], [...(e.cen2 || e.cen), 0], arm.k)).applyMatrix4(arm.stage.matrixWorld);
				return [v.x, v.y, v.z];
			})()
		: [h.x - 0.1, h.y + top / 2 - 0.02, h.z];
	const r1 = $('abot').getBoundingClientRect(),
		r2 = $('atxt').getBoundingClientRect(),
		tn = Math.tan(17 * RAD),
		fv = (por ? r1.top - r2.bottom : r1.top) / H,
		fh = por ? 1 : (w - r2.right) / w,
		big = top / 2 + 0.1,
		V = arm.solo ? arm.ex * (por ? 0.98 : 0.86) : big,
		Q = arm.solo ? arm.ex * (por ? 0.42 : 0.74) : 0.85,
		d = 1.12 * Math.max(V / (tn * Math.max(fv, 0.3)), Q / (tn * cam.aspect * fh)) * arm.zoom;
	arm.d = damp(arm.d || d, d, 7, dt);
	arm.c = arm.c && arm.save.ok ? mix3(arm.c, c, 1 - Math.exp(-7 * dt)) : c;
	arm.save.ok = 1;
	const cp = Math.cos(arm.pitch);
	let x = arm.c[0] + Math.sin(arm.yaw) * cp * arm.d,
		y = arm.c[1] + Math.sin(arm.pitch) * arm.d,
		z = arm.c[2] + Math.cos(arm.yaw) * cp * arm.d;
	y = Math.max(y, groundAt(x, z) + 0.25);
	cam.position.set(x, y, z);
	cam.fov = 34;
	cam.near = 0.08;
	const ox = por ? 0 : -r2.right / 2,
		oy = por ? (H - r1.top - r2.bottom) / 2 : (H - r1.top) / 2;
	cam.setViewOffset(w, H, ox, oy, w, H);
	cam.lookAt(...arm.c);
	cam.updateMatrixWorld();
	cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
	const lx = Math.sin(arm.yaw - 0.6),
		lz = Math.cos(arm.yaw - 0.6);
	arm.luce.p = [arm.c[0] + lx * 2.6, arm.c[1] + 1.5, arm.c[2] + lz * 2.6];
	arm.luce.on = arm.night ? 1.25 : 0.55;
	game.foe = null;
}
function armBind() {
	$('ate').innerHTML =
		'<b>Telaio</b>' +
		Object.keys(ARMI)
			.map(
				k =>
					`<button data-t="${k}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true">${ICO_A[k]}</svg><span>${ARMI[k].tipo}</span></button>`
			)
			.join('');
	$('aan').innerHTML =
		'<b>Anima</b>' +
		Object.keys(ANIME)
			.map(
				k =>
					`<button data-n="${k}" aria-pressed="false"><i style="background:${armCol(k)}"></i><span>${ANIME[k][0]}</span></button>`
			)
			.join('');
	$('arm').addEventListener('click', e => {
		const b = e.target.closest('button');
		if (!b) return;
		if (b.dataset.t && b.dataset.t !== arm.id) {
			arm.open = false;
			arm.k = 0;
			arm.pull = 0;
			forgia(b.dataset.t, arm.an);
			arm.save.ok = 0;
			SFX.board(true);
			b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
		} else if (b.dataset.n && b.dataset.n !== arm.an) {
			forgia(arm.id, b.dataset.n);
			SFX.tick(0.6);
			b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
		} else if (b.id === 'aform') {
			arm.open = !arm.open;
			arm.open ? SFX.swing(true) : SFX.board(false);
		} else if (b.id === 'avis') {
			armSolo(!arm.solo);
			arm.yaw = arm.solo ? 0 : -0.62;
			arm.pitch = 0.06;
			arm.save.ok = 0;
			arm.d = 0;
			arm.ex = 0;
			SFX.ui();
		} else if (b.id === 'aora') {
			armHour(!arm.night);
			SFX.ui();
		} else if (b.id === 'ax') {
			SFX.ui();
			armClose();
			return;
		}
		armText();
	});
	const P = {},
		cv = $('c');
	let q0 = 0;
	cv.addEventListener('pointerdown', e => {
		if (!arm.on) return;
		P[e.pointerId] = [e.clientX, e.clientY];
		q0 = 0;
		try {
			cv.setPointerCapture(e.pointerId);
		} catch (x) {}
	});
	addEventListener('pointermove', e => {
		const p = P[e.pointerId];
		if (!arm.on || !p) return;
		const ids = Object.keys(P),
			dx = e.clientX - p[0],
			dy = e.clientY - p[1];
		P[e.pointerId] = [e.clientX, e.clientY];
		arm.drag = game.t;
		if (ids.length > 1) {
			const [a, b] = ids.map(i => P[i]),
				l = Math.hypot(a[0] - b[0], a[1] - b[1]);
			if (q0) arm.zoom = clamp((arm.zoom * q0) / l, 0.45, 1.6);
			q0 = l;
		} else {
			arm.yaw -= dx * 0.0085;
			arm.pitch = clamp(arm.pitch + dy * 0.006, -0.45, 1.1);
		}
	});
	for (const n of ['pointerup', 'pointercancel'])
		addEventListener(n, e => {
			delete P[e.pointerId];
			q0 = 0;
		});
	cv.addEventListener(
		'wheel',
		e => {
			if (!arm.on) return;
			e.preventDefault();
			arm.zoom = clamp(arm.zoom * (1 + e.deltaY * 0.001), 0.45, 1.6);
		},
		{ passive: false }
	);
	addEventListener(
		'keydown',
		e => {
			if (arm.on && e.code === 'Escape') {
				e.stopImmediatePropagation();
				inp.escT = performance.now();
				armClose();
			}
		},
		true
	);
	for (const [id, f] of [
		['toarm', 'title'],
		['toarm2', 'menu']
	])
		$(id).onclick = () => armOpen(f);
}
