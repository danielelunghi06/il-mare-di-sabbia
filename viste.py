import sys, os, json, base64, threading, http.server, functools
from playwright.sync_api import sync_playwright

GIOCO, FOTO, NOMI = sys.argv[1], sys.argv[2], sys.argv[3:]
VISTE = {
    'piedi': "ora(clock.day*.35);foot(0,600,3.14);inp.my=1;sim(50)",
    'eroe': "ora(clock.day*.62);foot(20,560,3.14);sim(20);camS.yaw=.5;camS.pitch=.05;camS.d=2.2;sim(3)",
    'palazzo': "ora(clock.day*.55);foot(-60,380,-0.9);sim(20)",
    'scorpione': "ora(clock.day*.6);const b=beasts[0];foot(b.pos.x+4.5,b.pos.z+4.5,Math.atan2(-1,-1));sim(4)",
    'serpente': "ora(clock.day*.6);const b=beasts[2];foot(b.pos.x+4,b.pos.z+4,Math.atan2(-1,-1));sim(4)",
    'gola': "ora(clock.day*.6);foot(-300,300,-1.9);sim(20)",
    'grotta': "ora(clock.day*.6);const x=POOL[0]+16,z=POOL[1]+2,s=surfAt(x,groundAt(x,z)+2,z,2);foot(x,z,-1.7,s.y);sim(12)",
    'interno': "ora(clock.day*.55);const b=BUILDS[1];foot(b.x+14,b.z+14,-2.4);sim(20)",
    'notte': "ora(clock.day+clock.night*.5);foot(40,560,3.3);inp.my=1;sim(40)",
    'orizzonte': "ora(clock.day*.5);foot(300,-300,.8);sim(10)",
}
ALTRE = {
    'tramonto': "ora(clock.day*.905);foot(0,600,3.14);sim(20)",
    'sole': "ora(clock.day*.86);foot(60,300,3.0);sim(20)",
    'alba': "ora(clock.day*.07);foot(-150,250,-0.4);sim(20)",
    'luna': "ora(clock.day+clock.night*.45);foot(0,600,Math.atan2(clock.moon[0],clock.moon[2]));sim(20)",
    'citta_notte': "ora(clock.day+clock.night*.4);foot(-20,300,3.0);sim(20)",
    'citta_accesa': "ora(clock.day+clock.night*.4);for(const t of world.towers){t.pow=t.powG=1;t.goal=1;t.mesh.material.uniforms.uPow.value=1;t.mesh.material.uniforms.uCol.value=1;}foot(-20,300,3.0);sim(20);window.spegni=1",
    'accesa_giorno': "ora(clock.day*.6);for(const t of world.towers){t.pow=t.powG=1;t.goal=1;t.mesh.material.uniforms.uPow.value=1;t.mesh.material.uniforms.uCol.value=1;}foot(-60,380,-0.9);sim(20);window.spegni=1",
    'base': "ora(clock.day*.62);const b=blds[1],w=b.W(20,0,45);foot(w[0],w[2],b.d.yaw+Math.PI-.5);sim(20)",
    'volto': "ora(clock.day*.62);foot(20,560,3.14);sim(40);window.camera=()=>{const y=hero.yaw+.55,r=.62;cam.position.set(hero.pos.x+Math.sin(y)*r,hero.pos.y+1.58,hero.pos.z+Math.cos(y)*r);cam.fov=36;cam.near=.05;cam.updateProjectionMatrix();cam.lookAt(hero.pos.x,hero.pos.y+1.56,hero.pos.z);cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();for(const m of [hero.obj,hero.skin,hero.coat.mesh])m.visible=true;}",
    'profilo': "ora(clock.day*.62);foot(20,560,3.14);sim(40);window.camera=()=>{const y=hero.yaw+1.5,r=.62;cam.position.set(hero.pos.x+Math.sin(y)*r,hero.pos.y+1.58,hero.pos.z+Math.cos(y)*r);cam.fov=36;cam.near=.05;cam.updateProjectionMatrix();cam.lookAt(hero.pos.x,hero.pos.y+1.56,hero.pos.z);cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();for(const m of [hero.obj,hero.skin,hero.coat.mesh])m.visible=true;}",
    'volto_notte': "ora(clock.day+clock.night*.45);foot(20,560,3.14);sim(40);window.camera=()=>{const y=hero.yaw+.55,r=1.5;cam.position.set(hero.pos.x+Math.sin(y)*r,hero.pos.y+1.45,hero.pos.z+Math.cos(y)*r);cam.fov=40;cam.near=.05;cam.updateProjectionMatrix();cam.lookAt(hero.pos.x,hero.pos.y+1.3,hero.pos.z);cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();for(const m of [hero.obj,hero.skin,hero.coat.mesh])m.visible=true;}",
    'tavola': "ora(clock.day*.62);foot(0,560,3.14);sim(5);setBoard(true);for(let i=0;i<150;i++){inp.my=1;inp.mx=i>110?.8:0;inp.dodgeH=i>112;sim(1);}",
    'cupola': "ora(clock.day*.55);const b=blds[3],w=b.W(24,0,-6);foot(w[0],w[2],b.d.yaw-1.2);sim(20)",
    'caduto': "ora(clock.day*.5);const b=blds[4],w=b.W(-60,0,0);foot(w[0],w[2],b.d.yaw+Math.PI/2);sim(20)",
    'curva': "ora(clock.day*.62);foot(0,560,3.14);sim(5);setBoard(true);for(let i=0;i<210;i++){inp.my=1;inp.mx=i>150?.9:0;inp.dodgeH=i>152;sim(1);}",
    'tavola_notte': "ora(clock.day+clock.night*.5);foot(0,560,3.14);sim(5);setBoard(true);for(let i=0;i<200;i++){inp.my=1;inp.mx=i>150?.9:0;inp.dodgeH=i>152;sim(1);}",
    'spruzzo': "ora(clock.day*.9);foot(0,600,3.14);sim(5);setBoard(true);sim(60);for(let i=0;i<96;i++){inp.my=1;inp.mx=i>60?.7:0;inp.dodgeH=i>62&&i<110;sim(1);}",
    'interno_mattina': "ora(clock.day*.16);const b=BUILDS[1];foot(b.x+14,b.z+14,1.2);sim(20)",
    'interno_sera': "ora(clock.day*.86);const b=blds[2],w=b.W(9,60,3);foot(w[0],w[2],Math.PI,w[1]+.3);sim(20)",
    'hangar_sera': "ora(clock.day*.84);const b=blds[7],w=b.W(30,0,2);foot(w[0],w[2],b.d.yaw-1.6);sim(20)",
    'i5_sera': "ora(clock.day*.86);const b=blds[5],w=b.W(8,0,-3);foot(w[0],w[2],Math.PI);sim(20)",
    'creste': "ora(clock.day*.88);foot(60,300,3.0);sim(420)",
    'creste_giorno': "ora(clock.day*.5);foot(120,560,2.6);sim(420)",
    'prova': "ora(clock.day*.5);foot(120,560,2.6);sim(420);let n=0,q=0;for(let i=0;i<DUST;i++)if(dust.l[i]>0){n++;if(dust.a[i*4+2]===4){q++;dust.a[i*4+1]=1;dust.a[i*4]*=2;}}dust.geo.attributes.aA.needsUpdate=true;console.error('vivi '+n+' creste '+q);",
    'interno_notte': "ora(clock.day+clock.night*.5);const b=BUILDS[1];foot(b.x+14,b.z+14,-2.4);sim(20)",
    'cupola_notte': "ora(clock.day+clock.night*.35);const b=blds[3],w=b.W(24,0,-6);foot(w[0],w[2],b.d.yaw-1.2);sim(20)",
    'grotta_notte': "ora(clock.day+clock.night*.5);const x=POOL[0]+16,z=POOL[1]+2,s=surfAt(x,groundAt(x,z)+2,z,2);foot(x,z,-1.7,s.y);sim(12)",
    'crepuscolo': "ora(clock.day+clock.night*.07);foot(0,600,3.14);sim(20)",
    'aquila': "ora(clock.day*.6);const b=beasts[4];foot(b.home.x+9,b.home.z+9,Math.atan2(-1,-1));camS.pitch=-.1;sim(40);camS.pitch=-.15;sim(1)",
    'scorpione_vicino': "ora(clock.day*.6);const b=beasts[0];foot(b.pos.x+2.6,b.pos.z+2.6,Math.atan2(-1,-1));sim(4);window.camera=()=>{const c=b.core();cam.position.set(c[0]+2.2,c[1]+1.1,c[2]+2.6);cam.fov=48;cam.updateProjectionMatrix();cam.lookAt(c[0],c[1]+.1,c[2]);cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();for(const m of [hero.obj,hero.skin,hero.coat.mesh])m.visible=false;}",
    'armeria': "ora(clock.day*.62);foot(0,600,3.14);sim(4);game.on=false;game.paused=true;armOpen('menu');arm.open=true;for(let i=0;i<120;i++)tick(1/60)",
    'armeria_notte': "armHour(true);for(let i=0;i<60;i++)tick(1/60)",
    'armeria_vicino': "armHour(false);armSolo(true);arm.save.ok=0;arm.d=0;arm.ex=0;for(let i=0;i<60;i++)tick(1/60)",
    'tromba': "ora(clock.day*.6);foot(150,560,2.4);sim(4);Object.assign(whirl[0],{t:20,L:60,x:hero.pos.x+Math.sin(2.55)*150,z:hero.pos.z+Math.cos(2.55)*150,h:80,r:10,ok:true});sim(20)",
    'titolo': "game.on=false;game.title=true;ora(clock.day*.905);hero.pos.set(START[0],groundAt(...START),START[1]);hero.yaw=Math.PI;camS.init=false;setBoard(false);sim(60)",
    'porta': "game.title=false;game.on=true;ora(clock.day*.8);const t=world.gate;t.goal=1;t.mesh.material.uniforms.uCol.value=1;foot(40,-390,Math.PI+.35);sim(60)",
    'porta_notte': "ora(clock.day+clock.night*.5);foot(40,-390,Math.PI+.35);sim(20);world.gate.goal=0;world.gate.mesh.material.uniforms.uCol.value=0;world.veil.visible=false",
    'i0': "ora(clock.day*.5);const b=blds[0],w=b.W(3.6,0,3.6);foot(w[0],w[2],b.d.yaw-2.3);sim(20)",
    'i2': "ora(clock.day*.5);const b=blds[2],w=b.W(11,0,3);foot(w[0],w[2],b.d.yaw-1.9);sim(20)",
    'i2su': "ora(clock.day*.3);const b=blds[2],w=b.W(9,60,3);foot(w[0],w[2],b.d.yaw-1.9,w[1]+.3);sim(20)",
    'i4': "ora(clock.day*.5);const b=blds[4],w=b.W(-28,0,2);foot(w[0],w[2],b.d.yaw+Math.PI/2);sim(20)",
    'i5': "ora(clock.day*.5);const b=blds[5],w=b.W(18,0,-3);foot(w[0],w[2],b.d.yaw-1.4);sim(20)",
    'i6su': "ora(clock.day*.6);const b=blds[6],w=b.W(-8,58,14);foot(w[0],w[2],b.d.yaw+2.2,w[1]+.3);sim(20)",
    'i7': "ora(clock.day*.5);const b=blds[7],w=b.W(30,0,2);foot(w[0],w[2],b.d.yaw-1.6);sim(20)",
    'i8': "ora(clock.day*.5);const b=blds[8],w=b.W(12,0,9);foot(w[0],w[2],b.d.yaw-2.3);sim(20)",
    'i8n': "ora(clock.day+clock.night*.4);const b=blds[8];b.tw.pow=1;b.tw.mesh.material.uniforms.uPow.value=1;const w=b.W(12,0,9);foot(w[0],w[2],b.d.yaw-2.3);sim(20);window.spegni=1",
    'arco': "ora(clock.day*.6);foot(400,330,1.6);sim(20)",
    'sala': "ora(clock.day*.6);foot(ROCKS[0].x+40,ROCKS[0].z+10,-1.6);sim(20)",
    'dune': "ora(clock.day*.5);foot(120,560,2.6);sim(10);camS.pitch=.3;sim(1)",
    'piccolo': "ora(clock.day*.6);foot(60,140,2.2);sim(20);camS.pitch=.35;sim(1)",
}
for _i in range(24):
    ALTRE['caso%d' % _i] = "const r=rng(%d);let x,z;do{x=(r()-.5)*1440;z=(r()-.5)*1440;}while(!propFree(x,groundAt(x,z),z)||(window.rockIn||(()=>0))(x,groundAt(x,z)+1,z));ora((clock.day+clock.night)*r());foot(x,z,r()*TAU);sim(20)" % (900 + _i * 17)
PRE = '''()=>{ game.title=false;game.on=true;$('title').hidden=true;game.calm=true;clock.run=false;
 window.sim=n=>{for(let i=0;i<n;i++){tick(1/60);drawTrail(R,hero.pos);}};
 window.foot=(x,z,d,y)=>{if(arm.on){armClose();game.paused=false;game.title=false;game.on=true;}setBoard(false);hero.pos.set(x,y??groundAt(x,z),z);hero.vel.set(0,0,0);hero.yaw=hero.dir=d;camS.yaw=d;camS.pitch=.12;camS.init=false;hero.ground=true;hero.hp=100;hero.coat.fresh=true;inp.mx=0;inp.my=0;inp.lookT=game.t+99;};
 window.ora=t=>{clock.t=t;skyState();game.repaint=true;};
 window.shot=()=>{if(window.stepAir||typeof stepAir==='function')for(let i=0;i<4;i++){stepAir(9);stepLights(9,hero.board?hero.dir:camS.yaw);stepMotes(9);}if(window.camera)window.camera();else{const h=camS.near<1;for(const m of [hero.obj,hero.skin,hero.coat.mesh])m.visible=!h;}game.force=true;draw();draw();window.camera=null;camS.hid=undefined;return $('c').toDataURL('image/jpeg',.92);};
 // autoReset va riacceso: senza, lo scheletro del protagonista non si aggiorna e il corpo sparisce dalle foto
 window.peso=()=>{R.info.autoReset=false;R.info.reset();draw();const o=[R.info.render.calls,R.info.render.triangles];R.info.autoReset=true;return o;};
 dpr=1;size();}'''


class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=GIOCO))
threading.Thread(target=srv.serve_forever, daemon=True).start()
os.makedirs(FOTO, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    g = b.new_context(viewport={'width': 1180, 'height': 820}).new_page()
    log = []
    g.on('console', lambda m: log.append(m.type + ': ' + m.text[:400]) if m.type in ('error', 'warning') and 'GPU stall' not in m.text else None)
    g.on('pageerror', lambda e: log.append('ERRORE ' + str(e)[:600]))
    g.add_init_script('window.__T=1')  # con __T il ciclo del gioco non parte: si avanza con tick() e si disegna con draw()
    g.goto(f'http://127.0.0.1:{srv.server_address[1]}/')
    g.wait_for_function('window.ready===1', timeout=280000)
    g.set_default_timeout(400000)
    g.evaluate(PRE)
    if os.environ.get('DPR'): g.evaluate('()=>{dpr=%s;size();}' % os.environ['DPR'])
    if os.environ.get('RISERVA'): g.evaluate('()=>{air.ok=false;size();}')
    if os.environ.get('MEDIA'): g.evaluate('()=>{setGfx(false);dpr=1;size();}')
    if NOMI == ['altre']: NOMI = [k for k in ALTRE if not k.startswith('caso')]
    if NOMI == ['tutte']: NOMI = list(VISTE) + [k for k in ALTRE if not k.startswith('caso')]
    for n in NOMI or VISTE:
        z = os.environ.get('ZOOM')  # ZOOM=x,y,campo : inquadra da vicino il punto x,y della foto intera (per esempio 220,190,14)
        z = 'window.camera=()=>{const [x,y,f]=[%s],v=new THREE.Vector3(x/590-1,1-y/410,.5).unproject(cam);cam.fov=f;cam.updateProjectionMatrix();cam.lookAt(v);cam.updateMatrixWorld();};' % z if z else ''
        d = g.evaluate('()=>{' + {**VISTE, **ALTRE}[n] + ';' + z + 'return shot();}')
        open(os.path.join(FOTO, n + '.jpg'), 'wb').write(base64.b64decode(d.split(',')[1]))
        print(n, *g.evaluate('()=>peso()'), *([g.evaluate('()=>{const gl=R.getContext(),b=new Uint8Array(4),t=()=>{draw();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,b);};t();const a=performance.now();t();t();return Math.round((performance.now()-a)/2);}'), 'ms'] if os.environ.get('TEMPI') else []))
        if g.evaluate('()=>{const s=window.spegni;window.spegni=0;return !!s;}'): g.evaluate('()=>{for(const t of world.towers){t.pow=t.powG=0;t.goal=0;t.mesh.material.uniforms.uPow.value=0;t.mesh.material.uniforms.uCol.value=0;}}')
    print('messaggi della console:', log[:6])
    b.close()
