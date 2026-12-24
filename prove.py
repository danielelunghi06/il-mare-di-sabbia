"""Prove automatiche del gioco. Uso: python3 prove.py CARTELLA_DEL_GIOCO [nomi delle prove]
Ogni prova apre una pagina pulita, controlla errori di console e di WebGL, e fallisce con un messaggio chiaro."""
import sys, json, time, threading, http.server, functools, traceback
from playwright.sync_api import sync_playwright

GIOCO, NOMI = sys.argv[1], sys.argv[2:]


class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=GIOCO))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_address[1]}/'
ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required']

PRE = '''()=>{window.go=()=>{begin();game.calm=true;if(game.poi)game.poi.length=0;};
 window.foot=(x,z,d,y)=>{setBoard(false);hero.pos.set(x,y??groundAt(x,z),z);hero.vel.set(0,0,0);hero.yaw=hero.dir=d;camS.yaw=d;camS.pitch=.12;camS.init=false;hero.ground=true;hero.hp=100;hero.dead=0;inp.mx=0;inp.my=0;};
 window.sim=n=>{for(let i=0;i<n;i++){tick(1/60);drawTrail(R,hero.pos);}};
 window.sano=()=>{const h=hero,p=h.pos,o=[];
  if(![p.x,p.y,p.z,h.vel.x,h.vel.y,h.vel.z,h.yaw,h.dir??0,h.hp,cam.position.x,cam.position.y,cam.position.z].every(Number.isFinite))o.push('numeri non validi '+[p.x,p.y,p.z,h.hp]);
  if(h.hp<0||h.hp>h.max)o.push('salute '+h.hp);
  if(p.y<groundAt(p.x,p.z)-1.2)o.push('sotto terra '+[p.x,p.y,p.z].map(v=>v.toFixed(1))+' terra '+groundAt(p.x,p.z).toFixed(1));
  if(Math.abs(p.x)>EDGE+1||Math.abs(p.z)>EDGE+1)o.push('fuori mappa '+[p.x,p.z]);
  const c=cam.position;if(c.y<groundAt(c.x,c.z)-.3)o.push('telecamera sotto terra '+(groundAt(c.x,c.z)-c.y).toFixed(2));
  return o;};
 window.glerr=()=>{const e=R.getContext().getError();return e;};}'''


class Pagina:
    def __init__(self, br, w=590, h=410, ferma=True, touch=False, ctx=None, url=URL, prima=None):
        self.ctx = ctx or br.new_context(viewport={'width': w, 'height': h}, has_touch=touch)
        self.p = self.ctx.new_page()
        self.log = []
        self.p.on('console', lambda m: self.log.append(m.type + ': ' + m.text[:300]) if m.type in ('error', 'warning') and 'GPU stall' not in m.text and 'ReadPixels' not in m.text else None)
        self.p.on('pageerror', lambda e: self.log.append('ERRORE ' + str(e)[:600]))
        if ferma: self.p.add_init_script('window.__T=1')
        if prima: self.p.add_init_script(prima)
        self.p.goto(url)
        self.p.wait_for_function('window.ready===1', timeout=280000)
        self.p.set_default_timeout(900000)
        self.p.evaluate(PRE)

    def js(self, s): return self.p.evaluate(s)

    def pulito(self):
        e = self.js('()=>glerr()')
        assert e == 0, f'errore WebGL {e}'
        assert not self.log, 'console: ' + ' | '.join(self.log[:4])

    def chiudi(self): self.ctx.close()


def avvio(br):
    g = Pagina(br, ferma=False)
    g.p.wait_for_timeout(2500)
    t0 = g.js('()=>game.t')
    g.p.wait_for_timeout(1500)
    assert g.js('()=>game.t') > t0, 'il ciclo del gioco non avanza'
    g.js("()=>$('play').click()")
    g.p.wait_for_timeout(2500)
    assert g.js('()=>game.on') is True, 'la partita non parte'
    g.pulito(); g.chiudi()


CASO = '''(o)=>{const r=rng(o.seed);let guai=[],m={};const luoghi=[...BUILDS.map(b=>[b.x,b.z]),...DENS.map(d=>[d.x+6,d.z+6]),[POOL[0]+16,POOL[1]+2],[ROCKS[1].x,ROCKS[1].z],[790,300],[-300,300]];
 let mx=0,my=1,lx=0,ly=0;const giu={};
 for(let i=0;i<o.n;i++){
  const T=i+o.i0;
  if(T%45===0){const a=r()*TAU,k=r()<.15?0:r()<.8?1:.5;mx=Math.cos(a)*k*.7;my=Math.abs(Math.sin(a))*k;const l=Math.hypot(mx,my)||1;if(l>1){mx/=l;my/=l;}lx=(r()-.5)*.05;ly=(r()-.5)*.01;}
  if(T%1500===1499){const q=luoghi[(r()*luoghi.length)|0];hero.pos.set(q[0]+(r()-.5)*8,groundAt(q[0],q[1])+1,q[1]+(r()-.5)*8);hero.vel.set(0,0,0);hero.ground=false;camS.init=false;}
  inp.mx=mx;inp.my=my;inp.look[0]+=lx;inp.look[1]+=ly;
  if(T%7===0){const k=['attacco','salto','schiva','tavola','dardo','onda','studia'][(r()*7)|0];if(giu[k]){press[k](false);giu[k]=0;}else if(k!=='tavola'||r()<.12){press[k](true);giu[k]=k==='tavola'?0:1;}}
  if(!game.on&&!game.end&&!$('card').hidden)closeCard();
  if(T===o.dai)for(const k of o.done||[])if(!game.done.includes(k)){game.done.push(k);dress();}
  tick(1/60);drawTrail(R,hero.pos);
  if(T%30===0){const s=sano();for(const e of s)if(guai.length<12)guai.push('t='+(T/60).toFixed(1)+' '+e+(hero.board?' tavola':' piedi')+(hero.indoor?' dentro '+hero.indoor.d.f:''));}
  const f=hero.board?'tavola':hero.ground?'piedi':'aria';m[f]=(m[f]||0)+1;
 }
 return {guai,m,hp:hero.hp,done:game.done.length};}'''


def partita(br, seed=7, minuti=6):
    g = Pagina(br)
    g.js('()=>{go();game.calm=false;}')
    n, tot, m = 1200, int(minuti * 3600), {}
    for i0 in range(0, tot, n):
        o = g.p.evaluate(CASO, {'seed': seed * 1000 + i0, 'n': n, 'i0': i0, 'dai': 7200, 'done': ['morsa', 'dardo', 'onda', 'molla', 'ali']})
        for k, v in o['m'].items(): m[k] = m.get(k, 0) + v
        g.js('()=>{draw();}')
        assert not o['guai'], ' ; '.join(o['guai'][:5])
        g.pulito()
    g.chiudi()
    return {k: round(v / 60) for k, v in m.items()}


def salvataggio(br):
    g = Pagina(br)
    g.js('''()=>{go();game.done.push('morsa','onda');items.find(i=>i.key==='n1').got=true;items.find(i=>i.key==='lama').got=true;foot(30,500,1);game.play=321;clock.t=700;sim(3);save();}''')
    a = g.js('()=>localStorage.getItem(KEY)')
    ctx = g.ctx; g.pulito(); g.p.close()
    q = Pagina(br, ctx=ctx)
    s = q.js('''()=>({done:game.done,it:items.filter(i=>i.got).map(i=>i.key),x:hero.pos.x,z:hero.pos.z,play:Math.round(game.play),t:Math.round(clock.t),b:beasts.length,cont:$('play').textContent,anew:$('anew').hidden,pow:blds[1].tw.pow,col:world.towers.find(t=>t.id==='onda').mesh.material.uniforms.uCol.value})''')
    assert sorted(s['done']) == ['morsa', 'onda'], s
    assert sorted(s['it']) == ['lama', 'n1'], s
    assert abs(s['x'] - 30) < 2 and abs(s['z'] - 500) < 2, s
    assert 321 <= s['play'] <= 323 and abs(s['t'] - 700) < 3, s
    assert s['b'] == 7 and s['cont'] == 'Continua' and s['anew'] is False and s['pow'] == 1 and s['col'] == 1, s
    # un salvataggio della quarta beta deve continuare a funzionare
    q.js('''()=>localStorage.setItem('mare-di-sabbia-2','{"done":["dardo"],"play":44,"won":false,"x":12.5,"z":590.25,"it":["n0","disco"],"t":489}')''')
    q.p.close()
    z = Pagina(br, ctx=ctx)
    s = z.js('()=>({done:game.done,it:items.filter(i=>i.got).map(i=>i.key),x:hero.pos.x})')
    assert s['done'] == ['dardo'] and sorted(s['it']) == ['disco', 'n0'] and abs(s['x'] - 12.5) < 1, s
    z.pulito(); z.chiudi()


def tavola(br):
    g = Pagina(br)
    s = g.js('''()=>{go();foot(0,560,Math.PI);sim(5);setBoard(true);const o={v:0,volo:0,salto:0,acro:0};let h0=0;
      for(let i=0;i<60*24;i++){inp.my=1;inp.mx=i%240>200?.7:0;const j=i%200;if(j===20)press.salto(true);if(j===56)press.salto(false);if(j===62)press.schiva(true);if(j===80)press.schiva(false);
       const g0=hero.ground;tick(1/60);drawTrail(R,hero.pos);const v=Math.hypot(hero.vel.x,hero.vel.z);o.v=Math.max(o.v,v);if(!hero.ground)o.volo++;o.salto=Math.max(o.salto,hero.pos.y-groundAt(hero.pos.x,hero.pos.z));if(ride.tk)o.acro++;const e=sano();if(e.length)return {e};}
      setBoard(false);sim(60);o.fine=hero.board;return o;}''')
    assert not s.get('e'), s
    assert 18 < s['v'] <= 54.5 and s['volo'] > 60 and s['salto'] > 2 and s['acro'] > 5 and s['fine'] is False, s
    g.js('()=>draw()'); g.pulito(); g.chiudi()
    return {k: round(v, 1) if not isinstance(v, bool) else v for k, v in s.items()}


def piedi(br):
    g = Pagina(br)
    s = g.js('''()=>{go();foot(0,600,Math.PI);sim(20);const a=hero.pos.clone();inp.my=1;sim(180);const d=Math.hypot(hero.pos.x-a.x,hero.pos.z-a.z),e=sano();inp.my=0;sim(40);const f=Math.hypot(hero.vel.x,hero.vel.z);
      press.salto(true);tick(1/60);press.salto(false);let hi=0;for(let i=0;i<70;i++){tick(1/60);hi=Math.max(hi,hero.pos.y-groundAt(hero.pos.x,hero.pos.z));}
      const b=hero.pos.clone();inp.my=1;press.schiva(true);tick(1/60);press.schiva(false);sim(22);return {d,e,f,hi,terra:hero.ground,sch:Math.hypot(hero.pos.x-b.x,hero.pos.z-b.z)};}''')
    assert not s['e'] and 14 < s['d'] < 21 and s['f'] < .3 and 1 < s['hi'] < 2.4 and s['terra'] and s['sch'] > 2, s
    g.js('()=>draw()'); g.pulito(); g.chiudi()
    return {k: round(v, 2) for k, v in s.items() if isinstance(v, (int, float))}


FINALE = r'''()=>{const o={guai:[],msg:[]};let M='';const T=n=>{for(let i=0;i<n;i++){tick(1/60);drawTrail(R,hero.pos);const m=$('msg').textContent;if(m!==M){M=m;o.msg.push(Math.round(game.play)+': '+m);}}};
 begin();T(60*32);
 const studia=q=>{inp.studyH=true;for(let i=0;i<240&&!q();i++)T(1);inp.studyH=false;T(5);return q();};
 const posa=(p,y)=>{hero.pos.set(p[0],y??groundAt(p[0],p[1]),p[1]);hero.vel.set(0,0,0);hero.ground=true;libera(hero.pos);camS.init=false;};
 // prima i nuclei e i pezzi, poi gli animali, uno per uno, con i comandi veri
 for(const it of items){for(let k=0;k<24;k++){const q=1.2+(k%3)*.4;posa([it.p[0]+Math.cos(k*2.4)*q,it.p[2]+Math.sin(k*2.4)*q],it.p[1]-1.1);T(3);if($('stu').style.display==='flex')break;}if(!studia(()=>it.got))o.guai.push('non raccolto '+it.t+' '+it.id+' '+(it.b?it.b.d.f:'grotta')+' '+hero.pos.toArray().map(v=>v.toFixed(1)));}
 o.conta=$('cnt').textContent;
 for(const b of beasts.slice()){if(b.gone)continue;let colpi=0;for(let i=0;i<60*150&&!b.dead;i++){hero.hp=100;if(b.high&&i%200===0&&has('dardo'))press.dardo(true);
    const a=Math.atan2(b.pos.x-hero.pos.x,b.pos.z-hero.pos.z),d=gapTo(b,hero.pos.x,hero.pos.z);if(d>30||hero.indoor){posa([b.pos.x-Math.sin(a)*9,b.pos.z-Math.cos(a)*9]);}
    camS.yaw=a;inp.lookT=game.t;inp.mx=0;inp.my=d>1?1:0;if(i%14===0&&d<2.4){press.attacco(true);press.attacco(false);colpi++;}T(1);}
   inp.my=0;if(!b.dead){o.guai.push('non battuto '+b.kind+' '+b.imp);continue;}T(80);const c=b.core();posa([c[0]+1.4,c[2]]);hero.yaw=Math.atan2(c[0]-hero.pos.x,c[2]-hero.pos.z);T(10);
   if(!studia(()=>b.studied)){o.guai.push('non studiato '+b.kind+' '+b.imp+' dista '+Math.hypot(c[0]-hero.pos.x,c[2]-hero.pos.z).toFixed(1));continue;}
   for(let i=0;i<400&&$('card').hidden;i++)T(1);if($('card').hidden)o.guai.push('niente scheda per '+b.imp);else closeCard();for(let i=0;i<900&&(game.cine||game.poi.length);i++)T(1);T(60*6);}
 o.fatti=game.done.slice();o.porta=world.gate.goal;const m=world.gate.mesh.matrixWorld.elements,n=[m[8],m[10]],l=Math.hypot(...n);T(60*12);o.velo=world.veil.visible;
 posa([GATE[0]+n[0]/l*9,GATE[1]+n[1]/l*9]);camS.yaw=Math.atan2(-n[0],-n[1]);inp.my=1;for(let i=0;i<600&&!game.won;i++){inp.lookT=game.t;T(1);}inp.my=0;o.vinto=game.won;T(100);o.fine=!$('end').hidden;o.testo=$('es').textContent;$('stay').click();T(30);o.dopo=game.on;save();return o;}'''


def finale(br):
    "dall'inizio alla fine: tutti i nuclei, i pezzi, gli animali, la porta, poi si ricarica"
    g = Pagina(br); o = g.js(FINALE)
    assert not o['guai'], o['guai'][:6]
    assert o['porta'] and o['velo'] and o['vinto'] and o['fine'] and o['dopo'], {k: o[k] for k in ('porta', 'velo', 'vinto', 'fine', 'dopo')}
    assert '11 di 11' in o['conta'] and '13 di 13' in o['conta'] and len(o['fatti']) == 9, (o['conta'], o['fatti'])
    ctx = g.ctx; g.pulito(); g.p.close(); q = Pagina(br, ctx=ctx)
    s = q.js("()=>{begin();tick(1/60);return {n:game.done.length,it:items.filter(i=>i.got).length,won:game.won,porta:world.gate.goal,b:beasts.length};}")
    assert s == {'n': 9, 'it': 24, 'won': True, 'porta': 1, 'b': 0}, s
    q.pulito(); q.chiudi(); open('/tmp/messaggi.txt', 'w').write('\n'.join(o['msg'])); return o['testo'][:90]


PROVE = dict(finale=finale, avvio=avvio, piedi=piedi, tavola=tavola, salvataggio=salvataggio, partita=partita)

if __name__ == '__main__':
    ok = True
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=ARGS)
        for n in NOMI or PROVE:
            t = time.time()
            try:
                r = PROVE[n](b)
                print(f'{n}: BENE ({time.time() - t:.0f} s)', r if r else '')
            except Exception as e:
                ok = False
                print(f'{n}: MALE ({time.time() - t:.0f} s)', str(e)[:900] or traceback.format_exc()[-600:])
            sys.stdout.flush()
        b.close()
    print('TUTTE BENE' if ok else 'QUALCOSA NON VA')
    sys.exit(0 if ok else 1)
