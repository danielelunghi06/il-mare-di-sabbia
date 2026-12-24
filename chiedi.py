"""chiedi.py CARTELLA "espressione js" : apre il gioco fermo e stampa il risultato"""
import sys, json, re, threading, http.server, functools
from playwright.sync_api import sync_playwright
src=open('/home/claude/strumenti/viste.py').read();PRE=re.search(r"PRE = '''(.*?)'''",src,re.S).group(1)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=sys.argv[1]));threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    g=b.new_context(viewport={'width':590,'height':410}).new_page();L=[];g.on('console',lambda m:L.append(m.text[:300]) if m.type=='error' else None);g.on('pageerror',lambda e:L.append(str(e)[:600]))
    g.add_init_script("window.__T=1");g.goto(f'http://127.0.0.1:{srv.server_address[1]}/');g.wait_for_function('window.ready===1',timeout=280000);g.set_default_timeout(600000);g.evaluate(PRE)
    r=g.evaluate(sys.argv[2]);print(r if isinstance(r,str) else json.dumps(r,ensure_ascii=False,indent=None));print(L[:4]) if L else None;b.close()
