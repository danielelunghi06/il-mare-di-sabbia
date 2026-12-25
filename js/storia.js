'use strict';
// I ganci della storia: attacca al gioco quello che nasce negli altri file nuovi (viva, aspetto, crescita, pittura, epoche, tribu, muta, racconto).
// Si carica per ultimo. I file del gioco non sono toccati: togliendo questi script il gioco torna quello di prima.
{
	const dopo = (nome, f) => {
			// esegue f subito dopo la funzione originale
			const v = globalThis[nome];
			globalThis[nome] = (...a) => {
				const o = v(...a);
				f(...a);
				return o;
			};
		},
		mio = f => {
			// segna quello che la storia aggiunge alla scena, per poterlo togliere (Com'era prima)
			const n = world.scene.children.length;
			f();
			storia.tutti.push(...world.scene.children.slice(n));
		};

	// ---- il mondo nasce
	dopo('accumula', () => {
		vene();
		for (const f of storia.prima) mio(f); // quello che pesa sulla sabbia nasce prima delle piante
	});
	dopo('buildSand', crosta);
	dopo('buildSky', aspettoCielo);
	dopo('buildTowers', aspettoMuri);
	dopo('buildBeasts', aspettoBestie);
	dopo('buildBeasts', nasciCeduti);
	dopo('vetApri', aspettoBestie);
	dopo('buildItems', () => mio(mettiReperti));
	// niente sassi e niente piante dove c'e gia qualcosa della storia
	const libero = propFree;
	propFree = (x, y, z) => !storia.vuoti.some(f => Math.hypot(f[0] - x, f[1] - z) < f[2]) && libero(x, y, z);
	dopo('buildProps', () => {
		for (const f of storia.dopo) mio(f);
		mio(mettiGuanti);
		mio(buildPrato);
		for (const n of viva.near)
			if (!n.lv) {
				const s = new THREE.InstancedMesh(n.q.geometry, depthViva({ INST: 1 }), n.max);
				s.instanceMatrix = n.q.instanceMatrix;
				s.frustumCulled = false;
				s.matrixAutoUpdate = false;
				storia.ombre.add((n.s = s));
			}
	});

	// ---- urti: cilindri [x, z, r, y0, y1] e muri [x0, z0, x1, z1, y0, y1, mezza larghezza]
	const vicino = (x, z, a, b, r) => Math.abs(a - x) < r && Math.abs(b - z) < r;
	dopo('bldPush', (p, h, R, hit) => {
		if (storia.spenta) return;
		const spinta = (dx, dz, d, r) => {
			if (d >= r || d < 1e-4) return;
			const a = r - d;
			p[0] += (dx / d) * a;
			p[2] += (dz / d) * a;
			if (hit) hit.push([dx / d, 0, dz / d]);
		};
		for (const [x, z, r, y0, y1] of storia.cil) {
			if (!vicino(p[0], p[2], x, z, r + R + 1) || p[1] + h < y0 || p[1] + 0.45 > y1) continue;
			spinta(p[0] - x, p[2] - z, Math.hypot(p[0] - x, p[2] - z), r + R);
		}
		for (const [x0, z0, x1, z1, y0, y1, w] of storia.seg) {
			if (p[1] + h < y0 || p[1] + 0.45 > y1) continue;
			const ex = x1 - x0,
				ez = z1 - z0,
				t = clamp(((p[0] - x0) * ex + (p[2] - z0) * ez) / (ex * ex + ez * ez), 0, 1),
				dx = p[0] - x0 - ex * t,
				dz = p[2] - z0 - ez * t;
			spinta(dx, dz, Math.hypot(dx, dz), w + R);
		}
	});

	// ---- ogni fotogramma
	dopo('stepProps', () => {
		const dt = clamp(game.t - storia.t, 0, 0.1);
		storia.t = game.t;
		viva.u.uApre.value = sst(0.05, 0.75, U.uNight.value);
		viva.u.uGl.value = sst(0.1, 0.9, U.uNight.value);
		stepPrato();
		stepLontani();
		stepCeduti(dt);
		for (const f of storia.passo) f(dt, game.t);
		stepVoci();
		voce.passo(dt);
	});
	dopo('paintSky', stepLuna);
	dopo('castShadow', (R, c, i, rt) => {
		if (i || storia.spenta) return;
		if (ceduti.l.length) ombraCeduti(R, c, rt);
		for (const n of viva.near) if (n.s) n.s.visible = (n.s.count = n.q.userData.ombra || 0) > 0;
		R.autoClear = false;
		R.setRenderTarget(rt);
		R.render(storia.ombre, c.cam);
		R.setRenderTarget(null);
		R.autoClear = true;
	});
	const camera = stepCam;
	stepCam = dt => {
		if (rac.giro) camGiro(dt);
		else if (rac.on) camRacconto(dt);
		else if (game.title && !arm.on && !vet.on) camTitolo(dt);
		else camera(dt);
	};

	// ---- parole
	const dici = say;
	say = (s, d) => {
		if (ceduti.ric && !s.includes('mano')) return; // mentre qualcuno ricorda, nessuno da consigli
		// davanti a un Ceduto non c'e niente da studiare
		if (s.startsWith('Avvicinati e tieni premuto') && beasts.some(b => b.dead && b.uomo && !b.studied && Math.hypot(b.pos.x - hero.pos.x, b.pos.z - hero.pos.z) < 30)) {
			game.hints.study = 0; // vale ancora per il primo animale
			if (game.hints.mano) return;
			game.hints.mano = 1;
			return dici(s.includes(' E ') ? 'Non c’è niente da studiare. Tieni premuto E per lasciargli una mano.' : 'Non c’è niente da studiare. Tieni premuto il pulsante per lasciargli una mano.', d);
		}
		dici(DICE[s] || s, d);
	};
	const consigli = hints;
	hints = () => {
		if (game.t > (rac.zitto || 0)) consigli();
	};
	const prendi = take;
	take = q => {
		if (q.t !== 'reperto') return prendi(q);
		q.got = true;
		q.k = 1;
		inp.studyH = false;
		count();
		save();
		voce.trovato();
		apriReperto(q.id);
	};
	dopo('dress', vesti);
	dopo('legaMappa', vesti);
	dopo('count', () => {
		const a = items.filter(i => i.t === 'reperto'),
			n = a.filter(i => i.got).length;
		if (n) $('cnt').innerHTML += `<br>Cose guardate ${n} di ${a.length}`;
		$('cnt2').textContent += ` Cose guardate: ${n} di ${a.length}.`;
	});
	dopo('count', () => {
		const n = mani.fatte.length;
		if (n) $('cnt').innerHTML += `<br>Mani lasciate ${n} di ${BRANCHI.length}`;
		$('cnt2').textContent += ` Mani lasciate: ${n} di ${BRANCHI.length}.`;
	});
	dopo('openCard', k => {
		// prima il graffito della bestia, poi l'innesto disegnato
		$('velo')?.remove();
		if (!BESTIE_P[k]) return;
		const p = new Pittura(720, 720, 6);
		p.k = 2;
		BESTIE_P[k](p, 176, 214, 132, 1);
		const c = tinta(p),
			s = $('sk');
		c.id = 'velo';
		s.after(c);
		c.style.left = s.offsetLeft + 'px';
		c.style.top = s.offsetTop + 'px';
		c.style.width = s.offsetWidth + 'px';
		c.style.height = s.offsetHeight + 'px';
		setTimeout(() => (c.style.opacity = 0), 1500);
	});
	const fondo = fondoMappa;
	fondoMappa = () => {
		const c = fondo();
		segniMappa(c);
		return c;
	};

	// ---- si comincia: chi parte da zero sente prima la storia
	const comincia = begin;
	begin = () => {
		const nuova = !game.done.length && game.play < 1 && !items.some(i => i.got);
		if (!nuova || rac.visto || window.__T === 1) return comincia(); // __T: prove automatiche
		SFX.init();
		SFX.ui();
		game.title = true;
		game.on = false;
		$('hud').classList.remove('on');
		$('title').hidden = true;
		iniziaRacconto(() => {
			clock.t = clock.day * 0.055; // si parte all'alba, col sole alle spalle
			skyState();
			game.repaint = game.force = true;
			comincia();
			rac.zitto = game.t + 7.5;
			say('La Vecchia: vai, guarda, riporta. Quello che non capiamo, prima o poi ci mangia.', 7);
		});
	};
	const dacapo = restart;
	restart = () => {
		rac.visto = false;
		storia.scorda();
		if (CAMPO.fatti?.length) {
			CAMPO.fatti = [];
			CAMPO.pi.g.clearRect(0, 0, CAMPO.pi.c.width, CAMPO.pi.c.height);
			dipingiParete(CAMPO.pi, []);
			CAMPO.pt.needsUpdate = true;
		}
		dacapo();
	};

	// ---- schermate
	const h1 = document.querySelector('#title h1');
	h1.setAttribute('aria-label', 'Il mare di sabbia');
	h1.textContent = '';
	h1.append(insegnaTitolo());
	const b = document.createElement('button');
	b.id = 'togiro';
	b.className = 'btn w';
	b.textContent = 'Il giro dei luoghi';
	b.onclick = apriGiro;
	$('play').after(b);
	const v = document.createElement('button');
	v.id = 'toint';
	v.className = 'btn w';
	v.textContent = 'Introduzione';
	v.onclick = () => {
		SFX.init();
		SFX.ui();
		game.title = true;
		mostra('title', false);
		const p = game.play,
			q = hero.pos.clone();
		iniziaRacconto(() => {
			game.play = p;
			hero.pos.copy(q);
			game.on = false;
			game.title = true;
			clock.t = clock.day * 0.905;
			game.repaint = game.force = true;
			mostra('title', true);
		});
	};
	b.after(v);
	$('gin').onclick = () => vaiGiro(-1);
	$('gav').onclick = () => vaiGiro(1);
	$('gor').onclick = () => {
		rac.giro.notte = !rac.giro.notte;
		oraGiro();
	};
	$('gpr').onclick = () => {
		const s = GIRO[rac.giro.i];
		if (!s.veste) return primaDopo(!storia.spenta);
		rac.giro.v = (rac.giro.v + 1) % VESTI_G.length;
		vesteGiro(s);
		SFX.ui();
	};
	{
		const v = document.createElement('button');
		v.id = 'veste';
		v.className = 'btn w';
		v.onclick = cambiaRagazzo;
		$('gra').after(v);
		scriviRagazzo();
	}
	$('gx').onclick = chiudiGiro;
	$('rac').querySelector('button').onclick = finisciRacconto;
	$('rep').querySelector('button').onclick = () => {
		mostra('rep', false);
		SFX.ui();
		game.on = true;
		lock();
	};
	{
		const e = $('end').querySelectorAll('p');
		$('et').textContent = "L'anello è aperto";
		e[1].textContent = "La tribù smonta il campo e passa di là. L'altra città è ancora da costruire.";
	}
	addEventListener('keydown', e => {
		if (rac.on && (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ')) {
			e.preventDefault();
			e.stopImmediatePropagation();
			finisciRacconto();
		} else if (rac.giro && ['ArrowRight', 'ArrowLeft', 'Escape'].includes(e.key)) {
			e.preventDefault();
			e.stopImmediatePropagation();
			e.key === 'Escape' ? chiudiGiro() : vaiGiro(e.key === 'ArrowRight' ? 1 : -1);
		} else if (!$('rep').hidden && (e.key === 'Escape' || e.key === 'Enter' || e.key === 'e')) {
			e.preventDefault();
			e.stopImmediatePropagation();
			$('rep').querySelector('button').click();
		}
	}, true);
	scalda.ombre.push(storia.ombre, ombreCeduti);
	storia.via();
}
