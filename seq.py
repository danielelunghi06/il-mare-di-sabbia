"""seq.py CARTELLA USCITA.jpg "js iniziale" "js a ogni passo (i)" passi salto [larghezza altezza colonne]: una striscia di fotogrammi in movimento"""
import sys, base64, cv2, numpy as np, re
src = open('/home/claude/strumenti/viste.py').read()
PRE = re.search(r"PRE = '''(.*?)'''", src, re.S).group(1)
import threading, http.server, functools
from playwright.sync_api import sync_playwright
G, O, A, B, N, K = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], int(sys.argv[5]), int(sys.argv[6])
W, H, C = (int(v) for v in (sys.argv[7:10] if len(sys.argv) > 9 else (560, 390, 4)))
class Hh(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Hh, directory=G)); threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    g = b.new_context(viewport={'width': W, 'height': H}).new_page(); log = []
    g.on('console', lambda m: log.append(m.text[:300]) if m.type == 'error' else None); g.on('pageerror', lambda e: log.append(str(e)[:400]))
    g.add_init_script('window.__T=1'); g.goto(f'http://127.0.0.1:{srv.server_address[1]}/'); g.wait_for_function('window.ready===1', timeout=280000); g.set_default_timeout(400000)
    g.evaluate(PRE); g.evaluate('()=>{' + A + '}'); F = []
    for i in range(N):
        g.evaluate(f'()=>{{for(let j=0;j<{K};j++){{const i={i}*{K}+j;{B};sim(1);}}}}')
        d = g.evaluate("()=>{draw();return $('c').toDataURL('image/jpeg',.9);}")
        F.append(cv2.imdecode(np.frombuffer(base64.b64decode(d.split(',')[1]), np.uint8), 1))
    while len(F) % C: F.append(np.zeros_like(F[0]))
    cv2.imwrite(O, np.vstack([np.hstack(F[k:k + C]) for k in range(0, len(F), C)]), [cv2.IMWRITE_JPEG_QUALITY, 88]); print(log[:3]); b.close()
