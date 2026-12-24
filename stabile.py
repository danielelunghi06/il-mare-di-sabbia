"""stabile.py CARTELLA: quanto cambia l'immagine tra fotogrammi consecutivi a telecamera ferma (grana tolta). Cerca sfarfallii."""
import sys, base64, cv2, numpy as np, re, threading, http.server, functools
from playwright.sync_api import sync_playwright
src = open('/home/claude/strumenti/viste.py').read(); ns = {}
PRE = re.search(r"PRE = '''(.*?)'''", src, re.S).group(1)
exec(src[src.index('VISTE = {'):src.index("PRE = '''")], ns); V = {**ns['VISTE'], **ns['ALTRE']}
G, N = sys.argv[1], sys.argv[2:] or ['piedi', 'interno', 'cupola', 'grotta', 'luna']
class Hh(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Hh, directory=G)); threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    g = b.new_context(viewport={'width': 590, 'height': 410}).new_page(); g.add_init_script('window.__T=1'); g.goto(f'http://127.0.0.1:{srv.server_address[1]}/'); g.wait_for_function('window.ready===1', timeout=280000); g.set_default_timeout(400000)
    g.evaluate(PRE); R = []
    for n in N:
        g.evaluate('()=>{' + V[n] + ';inp.my=0;shot();}'); F = []
        for i in range(7):
            d = g.evaluate("()=>{if(i=>0){tick(1/60);drawTrail(R,hero.pos);}for(const f of [post.fi,post.fa])f.fragmentShader.includes('*.012')&&(f.fragmentShader=f.fragmentShader.replace('*.012','*.0'),f.needsUpdate=true);draw();return $('c').toDataURL('image/png');}")
            F.append(cv2.imdecode(np.frombuffer(base64.b64decode(d.split(',')[1]), np.uint8), 1).astype(np.int16))
        D = np.max([np.abs(F[i + 1] - F[i]).max(2) for i in range(len(F) - 1)], 0)
        print(n, 'media', round(float(D.mean()), 2), 'oltre 16:', f'{(D > 16).mean() * 100:.2f}%', 'oltre 48:', f'{(D > 48).mean() * 100:.2f}%')
        R.append(np.hstack([F[-1].astype(np.uint8), cv2.applyColorMap(np.clip(D * 4, 0, 255).astype(np.uint8), cv2.COLORMAP_INFERNO)]))
    cv2.imwrite('/tmp/stabile.jpg', np.vstack(R)); b.close()
