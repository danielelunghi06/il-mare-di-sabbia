"""schermi.py GIOCO CARTELLA: fotografa titolo, gioco e menu di pausa come li vede chi gioca, su iPad e telefono"""
import sys, os, threading, http.server, functools
from playwright.sync_api import sync_playwright
GIOCO, OUT = sys.argv[1], sys.argv[2]
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=GIOCO))
threading.Thread(target=srv.serve_forever, daemon=True).start(); os.makedirs(OUT, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    c = b.new_context(viewport={'width': 1180, 'height': 820}, has_touch=True, is_mobile=True, device_scale_factor=1); g = c.new_page(); g.set_default_timeout(300000)
    log = []; g.on('pageerror', lambda e: log.append(str(e)[:300])); g.on('console', lambda m: log.append(m.text[:200]) if m.type == 'error' else None)
    g.add_init_script('window.__T=1'); g.goto(f'http://127.0.0.1:{srv.server_address[1]}/'); g.wait_for_function('window.ready===1')
    for n, w, h in (('ipad', 1180, 820), ('ipad_verticale', 820, 1180), ('telefono', 844, 390), ('telefono_verticale', 390, 844)):
        g.set_viewport_size({'width': w, 'height': h})
        for s, js in (('titolo', "game.title=true;game.on=false;game.paused=false;$('title').hidden=false;$('menu').hidden=true;$('hud').classList.remove('on');setTouch(true);camS.init=false"),
                      ('gioco', "begin();game.done=['dardo','onda'];dress()"), ('pausa', "pause(true)")):
            g.evaluate("()=>{" + js + ";dpr=1;size();for(let i=0;i<4;i++)tick(1/60);draw();}")
            g.wait_for_timeout(700); g.screenshot(path=f'{OUT}/{n}_{s}.jpg', type='jpeg', quality=85)
            print(n, s, g.evaluate("""()=>{const o=[];for(const e of document.querySelectorAll('button,.box,#menu>*,#title>*,dl')){if(e.closest('[hidden]')||!e.offsetParent)continue;const r=e.getBoundingClientRect();if(r.width&&(r.left<-1||r.top<-1||r.right>innerWidth+1||r.bottom>innerHeight+1))o.push((e.id||e.className||e.tagName)+' '+[r.left,r.top,r.right,r.bottom].map(Math.round));}return o.slice(0,6);}"""))
        g.evaluate("()=>{game.done=[];pause(false);game.on=false;}")
    print('errori:', log[:5]); b.close()
