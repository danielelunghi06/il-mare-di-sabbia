'use strict';
// Suoni sintetizzati sul momento: vento, passi, lama, animali, accordi quando qualcosa prende colore.
const SFX = (() => {
	let c,
		out,
		nb,
		wind,
		slide,
		eng,
		engG,
		engF,
		pad,
		padG,
		v8,
		v8G,
		v8F,
		cat,
		catG,
		mute = false,
		zitto = false;
	const later = {},
		rom = { k: 0, g: 0, s: 0 }; // il motore piu forte che si sente in questo momento
	const init = () => {
		if (c) return void c.resume().catch(() => {});
		const A = window.AudioContext || window.webkitAudioContext;
		if (!A) return;
		try {
			c = new A();
		} catch (e) {
			return; // niente audio: il gioco va avanti in silenzio
		}
		out = c.createGain();
		out.gain.value = mute ? 0 : 0.8;
		const lim = c.createDynamicsCompressor();
		out.connect(lim);
		lim.connect(c.destination);
		nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
		const d = nb.getChannelData(0);
		for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
		const loop = (f, q, g) => {
			const s = c.createBufferSource(),
				b = c.createBiquadFilter(),
				k = c.createGain();
			s.buffer = nb;
			s.loop = true;
			b.type = 'bandpass';
			b.frequency.value = f;
			b.Q.value = q;
			k.gain.value = g;
			s.connect(b);
			b.connect(k);
			k.connect(out);
			s.start();
			return { f: b.frequency, g: k.gain };
		};
		wind = loop(420, 0.6, 0.05);
		slide = loop(1800, 0.5, 0);
		engG = c.createGain();
		engG.gain.value = 0;
		engF = c.createBiquadFilter();
		engF.type = 'lowpass';
		engF.frequency.value = 400;
		engF.Q.value = 4;
		engF.connect(engG);
		engG.connect(out);
		eng = [1, 1.503, 2.01].map((f, i) => {
			const o = c.createOscillator();
			o.type = i === 1 ? 'square' : 'sawtooth';
			o.frequency.value = 60 * f;
			o.connect(engF);
			o.start();
			return [o, f];
		});
		// otto cilindri: tre onde quasi intonate che battono tra loro, spinte dentro una curva che le sporca
		v8G = c.createGain();
		v8G.gain.value = 0;
		v8F = c.createBiquadFilter();
		v8F.type = 'lowpass';
		v8F.frequency.value = 240;
		v8F.Q.value = 3;
		const sp = c.createWaveShaper(),
			cu = new Float32Array(257);
		for (let i = 0; i < 257; i++) cu[i] = Math.tanh((i / 128 - 1) * 2.6);
		sp.curve = cu;
		sp.connect(v8F);
		v8F.connect(v8G);
		v8G.connect(out);
		v8 = [1, 0.5, 1.52].map((f, i) => {
			const o = c.createOscillator(),
				g = c.createGain();
			o.type = i === 1 ? 'square' : 'sawtooth';
			o.frequency.value = 42 * f;
			g.gain.value = [0.5, 0.42, 0.25][i];
			o.connect(g);
			g.connect(sp);
			o.start();
			return [o, f];
		});
		catG = c.createGain();
		catG.gain.value = 0;
		const cf = c.createBiquadFilter();
		cf.type = 'bandpass';
		cf.frequency.value = 1500;
		cf.Q.value = 0.8;
		cat = c.createOscillator();
		cat.type = 'sawtooth';
		cat.frequency.value = 150;
		cat.connect(cf);
		cf.connect(catG);
		catG.connect(out);
		cat.start();
		padG = c.createGain();
		padG.gain.value = 0.05;
		const lp = c.createBiquadFilter();
		lp.type = 'lowpass';
		lp.frequency.value = 520;
		padG.connect(lp);
		lp.connect(out);
		pad = [110, 164.8, 220, 277.2].map((f, i) => {
			const o = c.createOscillator(),
				g = c.createGain();
			o.type = i % 2 ? 'sawtooth' : 'triangle';
			o.frequency.value = f;
			o.detune.value = i * 4 - 6;
			g.gain.value = 0.25;
			o.connect(g);
			g.connect(padG);
			o.start();
			return o;
		});
	};
	const noise = (t, f0, f1, q, g, type = 'bandpass', at = 0) => {
		if (!c) return;
		const s = c.createBufferSource(),
			b = c.createBiquadFilter(),
			k = c.createGain(),
			n = c.currentTime + at;
		s.buffer = nb;
		b.type = type;
		b.Q.value = q;
		b.frequency.setValueAtTime(f0, n);
		b.frequency.exponentialRampToValueAtTime(Math.max(f1, 20), n + t);
		k.gain.setValueAtTime(0, n);
		k.gain.linearRampToValueAtTime(g, n + Math.min(0.02, t * 0.2));
		k.gain.exponentialRampToValueAtTime(0.0008, n + t);
		s.connect(b);
		b.connect(k);
		k.connect(out);
		s.start(n, Math.random());
		s.stop(n + t + 0.05);
	};
	const tone = (t, f0, f1, g, type = 'sine', at = 0) => {
		if (!c) return;
		const o = c.createOscillator(),
			k = c.createGain(),
			n = c.currentTime + at;
		o.type = type;
		o.frequency.setValueAtTime(f0, n);
		o.frequency.exponentialRampToValueAtTime(Math.max(f1, 20), n + t);
		k.gain.setValueAtTime(0, n);
		k.gain.linearRampToValueAtTime(g, n + 0.012);
		k.gain.exponentialRampToValueAtTime(0.0008, n + t);
		o.connect(k);
		k.connect(out);
		o.start(n);
		o.stop(n + t + 0.05);
	};
	const lim = (k, ms) => {
		const n = performance.now();
		if (n - (later[k] || 0) < ms) return true;
		later[k] = n;
		return false;
	};
	return {
		init,
		toggle() {
			mute = !mute;
			if (out) out.gain.value = mute ? 0 : 0.8;
			return mute;
		},
		get muted() {
			return mute;
		},
		quiet(q) {
			zitto = q;
			if (c) (q ? c.suspend() : c.resume()).catch(() => {});
		},
		wake() {
			if (c && !zitto && c.state !== 'running') c.resume().catch(() => {});
		},
		// k: quanto e vicino e acceso, g: quanto sta spingendo, s: ha la sega
		rombo(k, g, s) {
			if (k > rom.k) Object.assign(rom, { k, g, s });
		},
		amb(t, sp, board, air, fight, drift = 0, boost = false) {
			if (!c) return;
			const n = c.currentTime;
			{
				const { k, g, s } = rom,
					f = 34 + 62 * g + 3 * Math.sin(t * 5.3) * (1 - g);
				v8G.gain.setTargetAtTime(k * (0.05 + 0.075 * g), n, 0.08);
				v8F.frequency.setTargetAtTime(230 + 900 * g, n, 0.07);
				for (const [o, m] of v8) o.frequency.setTargetAtTime(f * m, n, 0.06);
				catG.gain.setTargetAtTime(k * s * (0.012 + 0.075 * g * g), n, 0.05);
				cat.frequency.setTargetAtTime(110 + 300 * g + 14 * Math.sin(t * 23), n, 0.05);
				rom.k = rom.g = rom.s = 0;
			}
			wind.g.setTargetAtTime(0.045 + 0.02 * Math.sin(t * 0.5) + sp * 0.002 + (air ? 0.05 : 0), n, 0.3);
			wind.f.setTargetAtTime(360 + 140 * Math.sin(t * 0.23) + sp * 14, n, 0.3);
			slide.g.setTargetAtTime(board && !air ? Math.min(0.3, sp * 0.0055 + drift * 0.16) : 0, n, 0.06);
			slide.f.setTargetAtTime(900 + sp * 60 - drift * 500, n, 0.08);
			engG.gain.setTargetAtTime(board ? 0.012 + sp * 0.0006 + (boost ? 0.035 : 0) : 0, n, 0.1);
			engF.frequency.setTargetAtTime(260 + sp * 26 + (boost ? 1100 : 0), n, 0.1);
			for (const [o, f] of eng) o.frequency.setTargetAtTime((46 + sp * 2.1 + (air ? 14 : 0) + (boost ? 26 : 0)) * f, n, 0.09);
			padG.gain.setTargetAtTime(fight ? 0.085 : 0.045, n, 1.2);
			const ch = fight
				? [98, 146.8, 196, 233.1]
				: [
						[110, 164.8, 220, 277.2],
						[98, 146.8, 220, 246.9],
						[87.3, 164.8, 207.7, 261.6]
					][((t / 14) | 0) % 3];
			pad.forEach((o, i) => o.frequency.setTargetAtTime(ch[i], n, 1.4));
		},
		step(run) {
			noise(0.13, 900 + 400 * run, 300, 0.8, 0.05 + 0.04 * run);
		},
		swing(h) {
			noise(h ? 0.34 : 0.2, h ? 500 : 900, h ? 2200 : 3600, 1.2, h ? 0.22 : 0.15);
		},
		hit(b) {
			noise(0.16, 2600, 300, 0.7, 0.32);
			tone(0.18, b ? 150 : 210, 50, 0.34, 'square');
			tone(0.3, 1900, 1300, 0.05, 'triangle');
		},
		hurt() {
			tone(0.28, 170, 60, 0.34, 'sawtooth');
			noise(0.2, 700, 200, 0.8, 0.25);
		},
		jump() {
			noise(0.18, 500, 1400, 0.9, 0.1);
		},
		land(k) {
			noise(0.26, 420, 120, 0.7, 0.12 + 0.14 * k, 'lowpass');
		},
		dodge() {
			noise(0.26, 700, 2400, 0.8, 0.14);
		},
		wind() {
			tone(0.55, 180, 520, 0.1, 'sawtooth');
		},
		slam() {
			tone(0.45, 95, 34, 0.55);
			noise(0.5, 500, 80, 0.6, 0.34, 'lowpass');
		},
		hiss() {
			noise(0.7, 3800, 5200, 0.9, 0.12);
		},
		rattle(d) {
			if (!c || lim('r', 260)) return;
			for (let i = 0; i < d * 24; i++) noise(0.03, 5200, 4200, 3, 0.1, 'bandpass', i / 24 + Math.random() * 0.008);
		},
		cry() {
			if (lim('c', 500)) return;
			tone(0.6, 2300, 1300, 0.1, 'sawtooth');
			tone(0.5, 2500, 1500, 0.06, 'triangle', 0.1);
		},
		dive() {
			noise(0.55, 500, 3400, 0.8, 0.24);
		},
		wing() {
			noise(0.22, 300, 160, 0.8, 0.24, 'lowpass');
		},
		fall() {
			tone(0.7, 220, 40, 0.26, 'sawtooth');
			noise(0.6, 900, 100, 0.6, 0.24);
		},
		wave() {
			tone(0.7, 90, 330, 0.22, 'triangle');
			for (let i = 0; i < 12; i++) noise(0.04, 4800, 3800, 3, 0.08, 'bandpass', i * 0.03);
		},
		dart() {
			tone(0.2, 1500, 380, 0.13, 'sawtooth');
			noise(0.12, 5000, 2500, 1, 0.1);
		},
		carica(t) {
			// le bobine del cannone che salgono di tono
			tone(t, 90, 1500, 0.075, 'sawtooth');
			tone(t, 180, 3000, 0.04, 'square');
			noise(t, 600, 6500, 2.2, 0.09);
		},
		sparo() {
			tone(0.6, 150, 30, 0.62);
			tone(0.24, 2400, 160, 0.15, 'sawtooth');
			noise(0.16, 6500, 900, 0.6, 0.42);
			noise(1.2, 900, 70, 0.6, 0.3, 'lowpass', 0.03);
		},
		tick(u) {
			tone(0.08, 420 + 700 * u, 440 + 720 * u, 0.07, 'triangle');
		},
		drift() {
			noise(0.35, 900, 300, 0.7, 0.22);
		},
		level(l) {
			tone(0.16, 330 * l, 495 * l, 0.1, 'square');
			tone(0.22, 660 * l, 990 * l, 0.05, 'triangle', 0.04);
		},
		boost(l) {
			noise(0.5 + l * 0.15, 400, 3800, 0.7, 0.14 + 0.06 * l);
			tone(0.45 + l * 0.12, 90, 260 + l * 90, 0.12 + 0.04 * l, 'sawtooth');
		},
		trick(n) {
			noise(0.22, 700, 2600, 1, 0.1);
			if (n)
				[0, 4, 7].forEach((s, i) =>
					tone(
						0.22,
						392 * Math.pow(2, (s + (n - 1) * 5) / 12),
						392 * Math.pow(2, (s + (n - 1) * 5) / 12),
						0.07,
						'triangle',
						i * 0.05
					)
				);
		},
		crash() {
			noise(0.7, 700, 90, 0.6, 0.42, 'lowpass');
			tone(0.4, 190, 45, 0.3, 'square');
			noise(0.9, 2400, 500, 0.6, 0.14, 'bandpass', 0.12);
		},
		board(on) {
			tone(0.22, on ? 200 : 420, on ? 460 : 180, 0.1, 'sawtooth');
		},
		bloom(big) {
			[220, 277.2, 329.6, 440, 554.4, 659.3, big ? 880 : 740].forEach((f, i) =>
				tone(2.6 + i * 0.15, f, f, 0.085, 'triangle', i * 0.11)
			);
			noise(2.2, 900, 6000, 0.5, 0.05);
		},
		lift() {
			tone(1.6, 70, 150, 0.16, 'sawtooth');
			tone(1.6, 140, 300, 0.06, 'triangle');
		},
		power() {
			[55, 110, 165, 220].forEach((f, i) => tone(2.2, f * 0.5, f, 0.16, 'sawtooth', i * 0.16));
			noise(1.6, 200, 3000, 0.6, 0.1);
		},
		ui() {
			tone(0.07, 660, 760, 0.07, 'square');
		},
		die() {
			[220, 196, 164.8, 110].forEach((f, i) => tone(0.9, f, f * 0.98, 0.13, 'triangle', i * 0.22));
		}
	};
})();
