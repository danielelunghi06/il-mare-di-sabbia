'use strict';
// I suoni della storia: il fuoco e gli specchi dell'accampamento, il respiro del nodo, il tamburo e il flauto d'osso dell'inizio.
// Usa lo stesso motore audio del gioco (SFX), cosi pausa e silenzio valgono anche qui.
const voce = { c: null, out: null, t: 0, cr: 0, ti: 0 };
{
	const init = SFX.init;
	SFX.init = () => {
		if (voce.c) return init();
		const nomi = ['AudioContext', 'webkitAudioContext'].filter(k => window[k]);
		if (!nomi.length) return init();
		const veri = nomi.map(k => window[k]);
		let mio = null;
		// il gioco crea il motore audio dentro init: lo si prende al volo, senza cambiare sound.js
		nomi.forEach((k, i) => (window[k] = function () { return (mio = new veri[i]()); }));
		try {
			init();
		} finally {
			nomi.forEach((k, i) => (window[k] = veri[i]));
		}
		if (mio) nasce(mio);
	};
	const nasce = c => {
		const o = (voce.c = c).createGain(),
			l = c.createDynamicsCompressor();
		o.gain.value = 0;
		o.connect(l);
		l.connect(c.destination);
		voce.out = o;
		const b = (voce.nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)),
			d = b.getChannelData(0);
		let v = 0;
		for (let i = 0; i < d.length; i++) d[i] = (v = v * 0.86 + (Math.random() * 2 - 1) * 0.14) * 3.2; // rumore scuro
		const giro = (tipo, f, q) => {
			const s = c.createBufferSource(),
				k = c.createBiquadFilter(),
				g = c.createGain();
			s.buffer = b;
			s.loop = true;
			k.type = tipo;
			k.frequency.value = f;
			k.Q.value = q;
			g.gain.value = 0;
			s.connect(k);
			k.connect(g);
			g.connect(o);
			s.start();
			return g.gain;
		};
		voce.brace = giro('lowpass', 260, 0.4);
		// il nodo: due note quasi uguali che battono, e una sopra che va e viene
		const g = c.createGain();
		g.gain.value = 0;
		g.connect(o);
		voce.nodo = g.gain;
		for (const [f, a, t] of [[55, 0.5, 'sine'], [55.6, 0.5, 'sine'], [110.4, 0.16, 'triangle'], [164.6, 0.07, 'sine']]) {
			const x = c.createOscillator(),
				k = c.createGain();
			x.type = t;
			x.frequency.value = f;
			k.gain.value = a;
			x.connect(k);
			k.connect(g);
			x.start();
		}
	};
	const colpo = (at, f0, f1, d, a, tipo = 'sine') => {
		const c = voce.c,
			n = c.currentTime + at,
			x = c.createOscillator(),
			g = c.createGain();
		x.type = tipo;
		x.frequency.setValueAtTime(f0, n);
		x.frequency.exponentialRampToValueAtTime(f1, n + d * 0.5);
		g.gain.setValueAtTime(0, n);
		g.gain.linearRampToValueAtTime(a, n + 0.006);
		g.gain.exponentialRampToValueAtTime(0.0006, n + d);
		x.connect(g);
		g.connect(voce.out);
		x.start(n);
		x.stop(n + d + 0.05);
	};
	const soffio = (at, f, d, a, tipo = 'bandpass', q = 1.2) => {
		const c = voce.c,
			n = c.currentTime + at,
			s = c.createBufferSource(),
			b = c.createBiquadFilter(),
			g = c.createGain();
		s.buffer = voce.nb;
		b.type = tipo;
		b.frequency.value = f;
		b.Q.value = q;
		g.gain.setValueAtTime(0, n);
		g.gain.linearRampToValueAtTime(a, n + Math.min(0.09, d * 0.3));
		g.gain.exponentialRampToValueAtTime(0.0006, n + d);
		s.connect(b);
		b.connect(g);
		g.connect(voce.out);
		s.start(n, Math.random() * 1.5);
		s.stop(n + d + 0.05);
	};
	// tamburo di pelle: un colpo basso e lo schiocco della mano
	voce.tamburo = (at = 0, a = 1) => {
		if (!voce.c) return;
		colpo(at, 118, 52, 0.7, 0.5 * a);
		colpo(at, 236, 128, 0.16, 0.12 * a, 'triangle');
		soffio(at, 900, 0.07, 0.2 * a, 'bandpass', 0.8);
	};
	// flauto d'osso: una nota con il fiato dentro e un tremito che arriva dopo
	voce.flauto = (at, f, d, a = 1) => {
		if (!voce.c) return;
		const c = voce.c,
			n = c.currentTime + at,
			g = c.createGain(),
			v = c.createOscillator(),
			vg = c.createGain();
		v.frequency.value = 5.1;
		vg.gain.setValueAtTime(0, n);
		vg.gain.linearRampToValueAtTime(f * 0.011, n + d * 0.7);
		v.connect(vg);
		for (const [m, k] of [[1, 0.13], [2, 0.022], [3, 0.012]]) {
			const x = c.createOscillator(),
				q = c.createGain();
			x.frequency.setValueAtTime(f * m * 0.982, n);
			x.frequency.exponentialRampToValueAtTime(f * m, n + 0.09);
			vg.connect(x.frequency);
			q.gain.value = k * a;
			x.connect(q);
			q.connect(g);
			x.start(n);
			x.stop(n + d + 0.1);
		}
		g.gain.setValueAtTime(0, n);
		g.gain.linearRampToValueAtTime(1, n + 0.07);
		g.gain.setValueAtTime(1, n + d * 0.55);
		g.gain.linearRampToValueAtTime(0, n + d);
		g.connect(voce.out);
		v.start(n);
		v.stop(n + d + 0.1);
		soffio(at, f * 2.1, d * 0.8, 0.05 * a, 'bandpass', 3);
	};
	voce.trovato = () => {
		voce.tamburo(0, 0.7);
		voce.flauto(0.12, 329.6, 0.5, 0.8);
		voce.flauto(0.5, 440, 1.1, 0.8);
	};
	voce.passo = dt => {
		const c = voce.c;
		if (!c) return;
		const n = c.currentTime,
			p = cam.position,
			vicino = (x, z, r) => Math.pow(clamp(1 - Math.hypot(p.x - x, p.z - z) / r, 0, 1), 1.6),
			f = storia.spenta ? 0 : Math.max(vicino(CAMPO.fuoco[0], CAMPO.fuoco[1], rac.on ? 60 : 24), ...AVA.A.map((A, i) => (A?.F.su ? vicino(...POSTI_A[i], 20) : 0)).filter(Boolean)),
			d = storia.spenta ? 0 : vicino(MUTA.x, MUTA.z, 34),
			s = storia.spenta ? 0 : vicino(0.2, 602.9, 14);
		voce.out.gain.setTargetAtTime(SFX.muted ? 0 : 0.8, n, 0.05);
		voce.brace.setTargetAtTime(f * (0.16 + 0.05 * Math.sin(game.t * 2.3)), n, 0.12);
		voce.nodo.setTargetAtTime(d * lerp(0.05, 0.11, U.uNight.value) * (0.75 + 0.25 * Math.sin(game.t * 0.9)), n, 0.2);
		// gli scoppi della legna, uno ogni tanto e mai uguali
		voce.cr -= dt;
		if (f > 0.02 && voce.cr < 0) {
			voce.cr = -Math.log(1 - Math.random()) * 0.16;
			soffio(0, 1400 + 3600 * Math.random(), 0.012 + 0.03 * Math.random(), f * (0.2 + 0.8 * Math.pow(Math.random(), 3)), 'bandpass', 2);
		}
		// gli specchi neri che si toccano nel vento
		voce.ti -= dt;
		if (s > 0.02 && voce.ti < 0) {
			voce.ti = 0.25 - Math.log(1 - Math.random()) * 1.3;
			const f0 = [1760, 1975, 2217, 2637, 2960][(Math.random() * 5) | 0];
			colpo(0, f0, f0 * 0.997, 0.9, s * 0.035, 'sine');
			colpo(0.004, f0 * 2.76, f0 * 2.75, 0.3, s * 0.012, 'sine');
		}
	};
}
