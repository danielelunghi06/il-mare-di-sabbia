"""rosso.py GIOCO [nomi]: prove da avversario. Ogni prova stampa BENE o MALE e non ferma le altre."""
import sys, time, json, traceback
A = sys.argv[1:]; sys.argv = ['prove.py', A[0], 'nessuna']
src = open('/home/claude/strumenti/prove.py').read(); exec(src[:src.index('\nPROVE = dict')])
import base64, numpy as np, cv2
NOMI = A[1:]
def foto(g):
    d = g.js("()=>{game.force=true;draw();draw();return $('c').toDataURL('image/jpeg',.9);}")
    return cv2.imdecode(np.frombuffer(base64.b64decode(d.split(',')[1]), np.uint8), 1).astype(int)
def contesto(br):
    "il dispositivo toglie la scheda grafica al gioco e poi la ridà"
    g = Pagina(br); g.js('()=>{go();foot(60,560,2.6);sim(30);}'); a = foto(g)
    g.js("()=>{window.L=R.getContext().getExtension('WEBGL_lose_context');L.loseContext();}"); g.p.wait_for_timeout(600)
    p = g.js('()=>({paused:!!game.paused,menu:!$("menu").hidden,save:!!localStorage.getItem(KEY)})')
    g.js('()=>L.restoreContext()'); g.p.wait_for_timeout(2500); g.js('()=>{if(game.paused)pause(false);}')
    b = foto(g); d = abs(a - b).mean(); e = [x for x in g.log if 'ontext' not in x]; g.log.clear()
    assert d < 6, f'immagine diversa dopo il ritorno: scarto {d:.1f}'
    assert p['paused'] and p['save'], f'non va in pausa e non salva: {p}'
    assert not e, e[:2]
    g.chiudi(); return f'scarto {d:.2f}'
def contesto_mai(br):
    "la scheda grafica non torna più: serve una via d'uscita"
    g = Pagina(br); g.js('()=>{go();foot(60,560,2.6);sim(30);R.getContext().getExtension("WEBGL_lose_context").loseContext();}')
    n0 = g.p.evaluate('()=>performance.timeOrigin'); t = time.time(); ok = False
    while time.time() - t < 45:
        g.p.wait_for_timeout(1000)
        try:
            if g.p.evaluate('()=>performance.timeOrigin') != n0 or g.p.evaluate("()=>{const e=document.getElementById('perso');return !!e&&!e.hidden;}"): ok = True; break
        except Exception: pass
    assert ok, 'resta lo schermo vuoto per sempre'; g.chiudi()
SALV = ['null', '{', '[]', '5', '{"done":"x"}', '{"done":null,"t":null,"it":null}', '{"done":["morsa"],"it":5,"t":600}', '{"done":["morsa"],"x":1e9,"z":0,"t":-5}', '{"done":["morsa"],"x":null,"z":null,"t":99999}', '{"done":["ciao",3,null,"morsa","morsa"],"it":["n0",7,"boh"],"play":"x","t":"9"}', '{"done":["morsa"],"x":16,"z":412,"t":300}', '{"done":["morsa"],"x":-104,"z":436,"t":100}']
def salvataggi(br):
    "salvataggi rovinati, vecchi o strani"
    guai = []
    ctx = br.new_context(viewport={'width': 400, 'height': 300}); q = ctx.new_page(); q.goto(URL + 'README.md')
    for s in SALV:
        q.evaluate("s=>localStorage.setItem('mare-di-sabbia-2',s)", s); g = None
        p = ctx.new_page(); log = []; p.on('pageerror', lambda e: log.append(str(e)[:120])); p.add_init_script('window.__T=1'); p.goto(URL)
        try:
            p.wait_for_function('window.ready===1', timeout=60000); p.set_default_timeout(100000); p.evaluate(PRE)
            r = p.evaluate("""()=>{go();sim(20);const o=sano();if(!Number.isFinite(clock.t)||clock.t<0||clock.t>clock.day+clock.night)o.push('ora '+clock.t);
              if(new Set(game.done).size!==game.done.length)o.push('doppioni '+game.done);if(!Number.isFinite(game.play))o.push('tempo '+game.play);
              let best=0;const P=hero.pos.clone();for(let a=0;a<8&&best<3;a++){hero.pos.copy(P);hero.vel.set(0,0,0);camS.yaw=a*TAU/8;inp.my=1;for(let i=0;i<60;i++){inp.lookT=game.t;tick(1/60);}best=Math.max(best,Math.hypot(hero.pos.x-P.x,hero.pos.z-P.z));}
              if(best<3)o.push('incastrato: si muove di '+best.toFixed(1)+' m');return o;}""")
        except Exception as e: r = [('non parte: ' + (log[0] if log else str(e)[:80]))]
        r += [x for x in log if x not in str(r)]
        if r: guai.append(s[:48] + ' -> ' + '; '.join(r[:2]))
        p.close()
    ctx.close(); assert not guai, ' || '.join(guai)
def memoria_bloccata(br):
    "il browser vieta il salvataggio"
    g = Pagina(br, prima="Storage.prototype.getItem=Storage.prototype.setItem=Storage.prototype.removeItem=()=>{throw new Error('vietato')}"); g.js('()=>{go();sim(30);save();restart();sim(10);}'); g.pulito(); g.chiudi()
def morte(br):
    "morte durante una caduta, in tavola e a piedi"
    g = Pagina(br); r = g.js('''()=>{go();const o=[];for(const b of [false,true]){foot(150,560,1);setBoard(b);hero.pos.y+=60;hero.ground=false;hero.hp=1;hero.inv=0;hero.dodge=0;game.hurtHero(50,1);sim(60*5);if(hero.dead||hero.hp!==hero.max)o.push('non rinasce '+hero.dead+' '+hero.hp);if(hero.board)o.push('rinasce in tavola');if(Math.abs(hero.pos.y-groundAt(hero.pos.x,hero.pos.z))>.5)o.push('non a terra');o.push(...sano());}return o;}''')
    assert not r, r; g.pulito(); g.chiudi()
def riavvio(br):
    "ricomincia a metà acrobazia, molte volte: niente resti e niente memoria persa"
    g = Pagina(br); r = g.js('''()=>{go();const o=[];const M=[];for(let k=0;k<8;k++){foot(0,560,3.14);setBoard(true);inp.my=1;sim(90);hero.pos.y+=20;hero.ground=false;ride.t0=game.t-1;ride.from=[hero.pos.x,hero.pos.z];press.schiva(true);sim(20);
        const b=beasts[0];b.hurt(1e4,0);game.dart([hero.pos.x,hero.pos.y+30,hero.pos.z],null,beasts[1]);game.wave(0,500,null,8);sim(5);restart();game.calm=true;draw();sim(2);draw();
        if(hero.board||ride.tk||inp.dodgeH||hero.dodge>0)o.push('resti: '+JSON.stringify([hero.board,!!ride.tk,inp.dodgeH,hero.dodge]));M.push([R.info.memory.geometries,R.info.memory.textures,R.info.programs.length,world.scene.children.length]);}
      const a=M[1],z=M[7];if(z[0]>a[0]+2||z[1]>a[1]+2||z[3]>a[3]+1)o.push('memoria cresce: '+JSON.stringify([a,z]));o.push(...sano());return o;}''')
    assert not r, r[:3]; g.pulito(); g.chiudi()
def timer(br):
    "timer vecchi che scattano dopo un riavvio, e scheda persa se metti in pausa"
    g = Pagina(br, ferma=False); g.js("()=>$('play').click()"); g.p.wait_for_timeout(500)
    g.js("()=>{const b=beasts[0];b.dead=1;b.hp=0;learn(b);restart();}"); g.p.wait_for_timeout(3500)
    a = g.js("()=>({carta:!$('card').hidden,on:game.on})"); 
    g.js("()=>{if(!$('card').hidden)closeCard();const b=beasts[0];b.dead=1;b.hp=0;learn(b);pause(true);}"); g.p.wait_for_timeout(2500); g.js('()=>{pause(false);sim(90);}'); t = time.time(); b = {}
    while time.time() - t < 25:
        g.p.wait_for_timeout(500); b = g.js("()=>({carta:!$('card').hidden,on:game.on,dir:document.getElementById('ct').textContent})")
        if b['carta']: break
    assert not a['carta'] and a['on'], f'dopo il riavvio si apre la scheda della partita vecchia {a}'
    assert b['carta'], 'se metti in pausa subito dopo aver studiato, la scheda non arriva più'
    g.chiudi()
TOCCHI = '''()=>{window.T5=(tipo,id,x,y,el)=>{const e=el||$('c');e.dispatchEvent(new PointerEvent(tipo,{pointerId:id,pointerType:'touch',clientX:x,clientY:y,bubbles:true,cancelable:true,isPrimary:id===1}));};}'''
def dita(br):
    "cinque dita insieme, tocchi interrotti, pausa con il dito giù"
    g = Pagina(br, touch=True); g.js(TOCCHI)
    r = g.js('''()=>{go();const o=[],W=innerWidth,H=innerHeight,B=a=>document.querySelector('#pad [data-a="'+a+'"]');const st=()=>[inp.mx,inp.my,inp.atkH,inp.jump,inp.dodgeH,inp.studyH,$('stick').style.display];
      T5('pointerdown',1,100,200);T5('pointermove',1,100,150);T5('pointerdown',2,120,220);T5('pointermove',2,160,220);T5('pointerdown',3,W-100,100);T5('pointerdown',4,1,1,B('attacco'));T5('pointerdown',5,1,1,B('salto'));sim(5);
      if(!(inp.my>.5))o.push('il primo pollice non comanda piu: '+st());T5('pointerup',2,160,220);sim(1);if(!(inp.my>.5))o.push('alzare il secondo dito ferma il primo: '+st());
      for(const [i,e] of [[4,B('attacco')],[1,null],[5,B('salto')],[3,null]])T5('pointerup',i,100,200,e);sim(2);if(inp.mx||inp.my||inp.atkH||inp.jump)o.push('comandi rimasti giu: '+st());
      T5('pointerdown',7,100,200);T5('pointermove',7,100,150);T5('pointerdown',8,1,1,B('schiva'));T5('pointerdown',9,1,1,B('salto'));sim(2);pause(true);pause(false);T5('pointermove',7,100,140);sim(2);if(inp.mx||inp.my||inp.dodgeH||inp.jump)o.push('dopo la pausa cammina da solo: '+st());
      T5('pointerdown',11,100,200);T5('pointermove',11,100,150);sim(1);if(!(inp.my>.5))o.push('dopo la pausa il pollice non comanda: '+st());T5('pointercancel',11,100,150);if(inp.mx||inp.my)o.push('tocco interrotto non lasciato');return o;}''')
    assert not r, r; g.pulito(); g.chiudi()
def confini(br):
    "uscita dalla mappa, in tavola e di corsa"
    g = Pagina(br); r = g.js('''()=>{go();const o=[];for(const [x,z,d] of [[700,100,Math.PI/2],[-700,-300,-Math.PI/2],[100,700,0],[-200,-700,Math.PI],[740,740,Math.PI/4]])for(const b of [true,false]){foot(x,z,d);setBoard(b);inp.my=1;for(let i=0;i<900;i++){inp.lookT=game.t;tick(1/60);if(i%30===0){const s=sano();if(s.length&&o.length<6)o.push(b+' '+s[0]);}}}return o;}''')
    assert not r, r; g.pulito(); g.chiudi()
def incastri(br):
    "posti in cui si resta bloccati dentro o attorno a palazzi e rocce"
    g = Pagina(br); r = g.js('''()=>{go();const o=[],q=rng(5);let n=0,nel=0;const luoghi=[...BUILDS.map(b=>({n:b.f,x:b.x,z:b.z,r:b.r*1.2})),...ROCKS.slice(0,17).map(b=>({n:'roccia '+b.k,x:b.x,z:b.z,r:b.r*1.15}))];
      for(const L of luoghi)for(let i=0;i<14;i++){const a=q()*TAU,d=L.r*Math.sqrt(q()),x=L.x+Math.cos(a)*d,z=L.z+Math.sin(a)*d;foot(x,z,0);if(typeof libera==='function')libera(hero.pos);else hero.pos.y=surfAt(x,groundAt(x,z)+1,z,1).y;sim(4);n++;
        const P=hero.pos.clone();let best=0;for(let k=0;k<8&&best<2.5;k++){hero.pos.copy(P);hero.vel.set(0,0,0);hero.ground=true;camS.yaw=k*TAU/8;inp.my=1;for(let j=0;j<50;j++){inp.lookT=game.t;tick(1/60);}best=Math.max(best,Math.hypot(hero.pos.x-P.x,hero.pos.z-P.z));}inp.my=0;
        if(best<2.5)o.push(L.n+' '+[x,z].map(v=>v.toFixed(1))+' '+best.toFixed(1));
        const c=hero.pos;if(typeof bldCeil==='function'&&bldCeil(P.x,P.y+.75,P.y+1.5,P.z))nel++;}
      return [n,nel,o.length,o.slice(0,10)];}''')
    assert r[2] == 0 and r[1] == 0, f'{r[2]} blocchi e {r[1]} corpi dentro i piani su {r[0]} prove: {r[3]}'; g.pulito(); g.chiudi()
def rampe(br):
    "il corpo attraversa la parte bassa delle rampe?"
    g = Pagina(br); r = g.js('''()=>{go();let n=0,o=[];for(const b of blds)for(const s of b.pl){if(Math.abs(s.a)+Math.abs(s.b)<.15)continue;const c=s.P.reduce((a,p)=>[a[0]+p[0]/s.P.length,a[1]+p[1]/s.P.length],[0,0]);
       if(b.pl.indexOf(s)%3)continue;for(const e of s.P){const x=lerp(c[0],e[0],1.25),z=lerp(c[1],e[1],1.25);const w=b.W(x,0,z),v=b.W(c[0],0,c[1]);const y=surfAt(w[0],groundAt(w[0],w[2])+.4,w[2],.5).y;foot(w[0],w[2],0,y);libera?.(hero.pos);camS.yaw=Math.atan2(v[0]-w[0],v[2]-w[2]);inp.my=1;for(let j=0;j<90;j++){inp.lookT=game.t;tick(1/60);n++;if(hero.ground&&bldCeil(hero.pos.x,hero.pos.y+.8,hero.pos.y+1.3,hero.pos.z)){o.push(b.d.f);break;}}}}
      const m={};for(const f of o)m[f]=(m[f]||0)+1;return [n,o.length,m];}'''.replace('libera?.(hero.pos)', "if(typeof libera==='function')libera(hero.pos)"))
    assert r[1] == 0, f'corpo dentro una rampa {r[1]} volte: {r[2]}'; g.pulito(); g.chiudi()
def lenti(br):
    "fotogrammi lentissimi e tempi assurdi"
    g = Pagina(br); o = []
    for d in (0.05, 0.05, 0.001):
        o += g.p.evaluate(CASO.replace('tick(1/60)', 'tick(%s)' % d), {'seed': int(d * 1e4) + len(o), 'n': 3000, 'i0': 0, 'dai': 100, 'done': ['molla', 'ali', 'dardo', 'onda']})['guai'][:3]
    assert not o, o; g.pulito(); g.chiudi()
def file(br):
    "file che non si caricano: messaggio chiaro e modo di riprovare"
    guai = []
    for f in ('data/rock_a.json', 'data/luna.png', 'data/sabbia.jpg', 'js/aria.js', 'js/game.js', 'lib/three.min.js'):
        c = br.new_context(viewport={'width': 500, 'height': 400}); p = c.new_page(); p.add_init_script('window.__T=1'); p.route('**/' + f + '*', lambda r: r.abort()); p.goto(URL); p.wait_for_timeout(14000 if 'data' in f else 2500)
        s = p.evaluate("()=>({sub:document.getElementById('sub').textContent,barra:!document.getElementById('load').hidden,riprova:[...document.querySelectorAll('button')].some(b=>/iprova/.test(b.textContent)&&b.offsetParent)})")
        if s['barra'] or 'Prima zona' in s['sub'] or not s['riprova']: guai.append(f + ' ' + json.dumps(s, ensure_ascii=False))
        c.close()
    assert not guai, ' || '.join(guai)
def audio(br):
    "audio vietato, assente o interrotto"
    for s in ("window.AudioContext=window.webkitAudioContext=undefined", "window.AudioContext=window.webkitAudioContext=function(){throw new Error('vietato')}"):
        g = Pagina(br, prima=s); g.js("()=>{go();sim(20);toggleSnd();pause(true);pause(false);SFX.hit(1);sim(5);}"); g.pulito(); g.chiudi()
    g = Pagina(br, ferma=False, prima="{const A=window.AudioContext;window.ac=[];window.AudioContext=class extends A{constructor(){super();ac.push(this);}}}")
    g.js("()=>$('play').click()"); g.p.wait_for_timeout(400); g.js('()=>ac[0].suspend()'); g.p.wait_for_timeout(300); g.p.mouse.click(300, 200); g.p.wait_for_timeout(600)
    s = g.js('()=>ac[0].state'); assert s == 'running', 'audio interrotto dal sistema e mai ripreso: ' + s; g.chiudi()
def rotazione(br):
    "rotazione dello schermo in partita, in pausa e in caricamento"
    g = Pagina(br, 820, 600, ferma=False); g.js("()=>$('play').click()"); o = []
    for w, h, p in ((600, 820, 0), (820, 600, 1), (390, 700, 1), (820, 600, 0)):
        g.js('()=>pause(%s)' % ('true' if p else 'false')) if g.js('()=>!!game.paused') != bool(p) else None
        g.p.set_viewport_size({'width': w, 'height': h}); g.p.wait_for_timeout(2500)
        s = g.js("()=>[cam.aspect,$('c').width/$('c').height,innerWidth/innerHeight]")
        if abs(s[0] - w / h) > .01 or abs(s[1] - w / h) > .02: o.append(f'{w}x{h} {s}')
    assert not o, o; g.pulito(); g.chiudi()
def aquila(br):
    "un'aquila uccisa sopra una roccia o un palazzo si deve poter studiare"
    g = Pagina(br); r = g.js('''()=>{go();const o=[],b=beasts.find(q=>q.kind==='aquila');for(const [n,x,z] of [['roccia',84,24],['lama',-186,-62],['disco',176,-156]]){b.dead=0;b.hp=1;b.studied=false;b.st='chase';b.alt=9;b.gy=undefined;b.pos.set(x+1,60,z+1);foot(x+40,z,0);b.high=false;b.hurt(99,0);sim(120);
        let ok=false;const c=b.core();for(let k=0;k<16&&!ok;k++){const a=k*TAU/16,q=[c[0]+Math.cos(a)*2.4,0,c[2]+Math.sin(a)*2.4];foot(q[0],q[2],0);if(typeof libera==='function')libera(hero.pos);sim(8);if(game.stu===b)ok=true;}if(!ok)o.push(n+' '+[b.pos.x,b.pos.y,b.pos.z].map(v=>v.toFixed(1)));}return o;}''')
    assert not r, 'innesto irraggiungibile: ' + str(r); g.chiudi()
def uscita(br):
    "si esce dall'app e si rientra: in partita, in volo, con la scheda aperta, nell'armeria"
    g = Pagina(br); g.js(TOCCHI); r = g.js('''()=>{const o=[],H=v=>{Object.defineProperty(document,'hidden',{value:v,configurable:true});document.dispatchEvent(new Event('visibilitychange'));};go();
      foot(0,560,3);setBoard(true);inp.my=1;sim(60);hero.pos.y+=15;hero.ground=false;const y=hero.pos.y;H(true);if(!game.paused||game.on)o.push('non va in pausa');if(!localStorage.getItem(KEY))o.push('non salva');H(false);if(!game.paused)o.push('riparte da solo');pause(false);if(Math.abs(hero.pos.y-y)>.01)o.push('si muove in pausa');sim(200);o.push(...sano());
      setBoard(false);sim(30);const b=beasts[0];b.dead=1;b.hp=0;learn(b);sim(100);if($('card').hidden)o.push('niente scheda');H(true);H(false);if($('card').hidden)o.push('scheda persa');closeCard();sim(400);if(!game.on)o.push('bloccato dopo la scheda');
      hero.pos.y+=20;hero.ground=false;sim(5);pause(true);armOpen('menu');sim(60);H(true);H(false);sim(10);armClose();pause(false);sim(200);o.push(...sano());if(!game.on)o.push('bloccato dopo l armeria');return o;}''')
    assert not r, r; g.pulito(); g.chiudi()
def lunga(br):
    "mezz'ora di gioco continuo"
    r = partita(br, seed=31, minuti=30); return r
SALITE = r'''(tav)=>{begin();game.calm=true;if(game.poi)game.poi.length=0;const out=[];let n=0;
      for(const b of blds){const R=b.pl.filter(s=>Math.hypot(s.a,s.b)>.15).map(s=>{const l=Math.hypot(s.a,s.b),d=[s.a/l,s.b/l],c=s.P.reduce((a,p)=>[a[0]+p[0]/s.P.length,a[1]+p[1]/s.P.length],[0,0]);let hi=-1e9,lo=1e9;for(const p of s.P){const t=(p[0]-c[0])*d[0]+(p[1]-c[1])*d[1];hi=Math.max(hi,t);lo=Math.min(lo,t);}const at=t=>[c[0]+d[0]*t,c[1]+d[1]*t],y=q=>s.a*q[0]+s.b*q[1]+s.c;return {c,d,A:at(lo),B:at(hi),ya:y(at(lo)),yb:y(at(hi)),d0:d};});
       const cat=[];for(const r of R){const q=cat[cat.length-1],l=q&&q[q.length-1];if(l&&Math.hypot(l.B[0]-r.A[0],l.B[1]-r.A[1])<1.6&&Math.abs(l.yb-r.ya)<.7)q.push(r);else cat.push([r]);}
       cat.forEach((C,i)=>{const f=C[0],e=C[C.length-1];if(e.yb-f.ya<1.2)return;n++;const st=[f.A[0]+f.d[0]*.5,f.A[1]+f.d[1]*.5];const T=C.length>1?[...C.map(r=>r.c),[e.B[0]+e.d[0]*.9,e.B[1]+e.d[1]*.9]]:[f.c,[f.B[0]+f.d[0]*.9,f.B[1]+f.d[1]*.9]];
         const w=b.W(st[0],f.ya+.4,st[1]);foot(w[0],w[2],0,w[1]);hero.pos.y=surfAt(w[0],w[1]+.3,w[2],.6).y;if(tav)setBoard(true);let k=0,m=-9,cad=0;for(let j=0;j<120+C.length*40+240&&k<T.length;j++){const g=b.W(T[k][0],hero.pos.y-b.y,T[k][1]);camS.yaw=Math.atan2(g[0]-hero.pos.x,g[2]-hero.pos.z);inp.lookT=game.t;inp.mx=0;inp.my=1;tick(1/60);if(ride.wipe>0)cad=1;const L=b.L(hero.pos.x,hero.pos.y,hero.pos.z);m=Math.max(m,L[1]);if(Math.hypot(L[0]-T[k][0],L[2]-T[k][1])<.9)k++;}
         setBoard(false);if(m<e.yb-.45||cad)out.push(b.d.f+' '+i+(C.length>1?' chiocciola di '+C.length:'')+' arriva a '+m.toFixed(1)+' su '+e.yb.toFixed(1)+(cad?' cade':''));});}
      return [n,out];}'''
def salite(br):
    "tutte le rampe si salgono a piedi fino in cima"
    g = Pagina(br); n, o = g.p.evaluate(SALITE, False); assert not o, f'{len(o)} su {n}: ' + '; '.join(o[:12]); g.chiudi(); return f'{n} rampe'
def salite_tavola(br):
    "le rampe in tavola: si contano le cadute, da confrontare con la versione vecchia"
    g = Pagina(br); n, o = g.p.evaluate(SALITE, True); g.chiudi(); return f'{len(o)} difficili su {n}: ' + '; '.join(o[:6])
def armeria_morto(br):
    "morte, pausa, armeria e ritorno; armeria con l'ascensore in corsa"
    g = Pagina(br); r = g.js('''()=>{go();const o=[];foot(60,560,2);hero.hp=1;hero.inv=0;game.hurtHero(50,1);sim(30);pause(true);armOpen('menu');sim(300);armClose();pause(false);sim(300);if(hero.dead||hero.hp!==hero.max)o.push('resta morto '+hero.dead);const P=hero.pos.clone();inp.my=1;sim(60);inp.my=0;if(hero.pos.distanceTo(P)<2)o.push('non si muove');
      const b=blds.find(q=>q.li.length),l=b.li[0];b.tw.pow=b.tw.powG=1;const w=b.W(l.x,l.y0,l.z);foot(w[0],w[2],0,w[1]+.05);for(let i=0;i<400&&!(l.go&&l.y>l.y0+6);i++)tick(1/60);const y=l.y,h=hero.pos.y;if(!l.go)o.push('ascensore fermo');pause(true);armOpen('menu');sim(200);armClose();if(Math.abs(l.y-y)>.6)o.push('l ascensore va da solo di '+(l.y-y).toFixed(1));pause(false);sim(5);if(hero.pos.y<h-1)o.push('cade nel pozzo');return o;}''')
    assert not r, r; g.pulito(); g.chiudi()
def contesto_carico(br):
    "la scheda grafica sparisce mentre il gioco carica"
    c = br.new_context(viewport={'width': 500, 'height': 400}); p = c.new_page(); log = []; p.on('pageerror', lambda e: log.append(str(e)[:200]))
    p.add_init_script('''window.__T=1;const G=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){const g=G.call(this,t,...a);if(/webgl/.test(t)&&this.id==='c'&&!window.gl0){window.gl0=g;if(!sessionStorage.getItem('gia')){sessionStorage.setItem('gia',1);const E=g.getExtension('WEBGL_lose_context');const b=setInterval(()=>{const l=document.querySelector('#load i');if(l&&+l.style.transform.slice(7,-1)>.45){clearInterval(b);E.loseContext();setTimeout(()=>E.restoreContext(),300);}},5);}}return g;};''')
    p.goto(URL); t = time.time(); ok = None
    while time.time() - t < 60:
        p.wait_for_timeout(1000)
        try: ok = p.evaluate("()=>window.ready===1?{cielo:world.dome.visible,nascosti:world.scene.children.filter(o=>!o.visible).length,prove:sessionStorage.getItem('gia')}:null")
        except Exception: ok = None
        if ok: break
    assert ok and ok['cielo'], f'cielo spento o avvio bloccato: {ok} {log[:2]}'; c.close(); return json.dumps(ok)
def conferma(br):
    "ricomincia da capo chiede conferma"
    g = Pagina(br); r = g.js('''()=>{go();game.done.push('dardo');save();pause(true);const o=[];$('rst').click();if(!localStorage.getItem(KEY))o.push('cancella al primo tocco');if(!/Sicuro/.test($('rst').textContent))o.push('non chiede');$('rst').click();if(game.done.length)o.push('non ricomincia');if(/Sicuro/.test($('rst').textContent))o.push('testo rimasto');return o;}'''); assert not r, r; g.chiudi()
def matita(br):
    "la Apple Pencil vale come un dito"
    g = Pagina(br, touch=True); r = g.js('''()=>{go();setTouch(true);const c=$('c'),P=(t,x,y)=>c.dispatchEvent(new PointerEvent(t,{pointerId:21,pointerType:'pen',clientX:x,clientY:y,bubbles:true,cancelable:true}));P('pointerdown',100,200);P('pointermove',100,150);const o=[];if(!inp.touch)o.push('i pulsanti spariscono');if(!(inp.my>.5))o.push('non cammina');P('pointerup',100,150);if(inp.my)o.push('resta premuto');return o;}'''); assert not r, r; g.chiudi()
def trenta(br):
    "risparmio energetico: 30 fotogrammi fissi non devono rovinare la nitidezza; un dispositivo davvero lento invece deve scendere"
    g = Pagina(br); r = g.js('''()=>{const vai=(ms,n)=>{dpr=1.5;fit.want=0;fit.cap=9;fit.from=null;fit.lock=0;game.slow=false;game.q=1;const s=[];for(let i=0;i<n;i++){game.t+=2;adapt(ms(dpr));if(fit.want){dpr=fit.want;fit.want=0;}s.push(+dpr.toFixed(2));}return [dpr,!!game.slow,s];};const a=vai(()=>33.3,30),b=vai(d=>8+16*d*d,30),c=vai(d=>12*d*d,40);return {fermo30:a,lento:b,veloce:c};}''')
    assert r['fermo30'][0] == 1.5 and not r['fermo30'][1], 'a 30 fissi: ' + str(r['fermo30']); assert r['lento'][0] < 1.1, 'lento: ' + str(r['lento']); g.chiudi(); return str(r['fermo30'][2][:6]) + ' ' + str(r['lento'][2][:6])
TUTTE = {k: v for k, v in list(globals().items()) if callable(v) and getattr(v, '__doc__', None) and k in ('contesto', 'contesto_mai', 'salvataggi', 'memoria_bloccata', 'morte', 'riavvio', 'timer', 'dita', 'confini', 'incastri', 'rampe', 'lenti', 'file', 'audio', 'rotazione', 'aquila', 'uscita', 'lunga', 'salite', 'salite_tavola', 'armeria_morto', 'contesto_carico', 'conferma', 'matita', 'trenta')}
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=ARGS); male = 0
    for n in NOMI or TUTTE:
        t = time.time()
        try: r = TUTTE[n](br); print(f'{n}: BENE ({time.time()-t:.0f} s) {r or ""}', flush=True)
        except Exception as e: male += 1; print(f'{n}: MALE ({time.time()-t:.0f} s) {str(e)[:1500]}', flush=True)
        for c in br.contexts: c.close()
    print('TUTTE BENE' if not male else f'{male} MALE'); br.close()
