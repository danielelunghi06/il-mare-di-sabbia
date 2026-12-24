"""Rifare le carte delle ombre a telecamera ferma non deve cambiare l'immagine, in nessun fotogramma."""
import sys,base64,cv2,numpy as np,re,threading,http.server,functools
from playwright.sync_api import sync_playwright
src=open('/home/claude/strumenti/viste.py').read();ns={}
PRE=re.search(r"PRE = '''(.*?)'''",src,re.S).group(1);exec(src[src.index('VISTE = {'):src.index("PRE = '''")],ns);V={**ns['VISTE'],**ns['ALTRE']}
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=sys.argv[1]));threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    g=b.new_context(viewport={'width':590,'height':410}).new_page();L=[];g.on('console',lambda m:L.append(m.text[:300]) if m.type=='error' else None);g.on('pageerror',lambda e:L.append(str(e)[:400]))
    g.add_init_script('window.__T=1');g.goto(f'http://127.0.0.1:{srv.server_address[1]}/');g.wait_for_function('window.ready===1',timeout=280000);g.set_default_timeout(400000);g.evaluate(PRE)
    def foto():
        d=g.evaluate("()=>{U.uT.value+=1/60;for(const f of [post.fi,post.fa])f.fragmentShader.includes('*.012')&&(f.fragmentShader=f.fragmentShader.replace('*.012','*.0'),f.needsUpdate=true);draw();return $('c').toDataURL('image/png');}")
        return cv2.imdecode(np.frombuffer(base64.b64decode(d.split(',')[1]),np.uint8),1).astype(np.int16)
    for n in sys.argv[2:] or ['palazzo','cupola','arco','citta_notte']:
        g.evaluate('()=>{'+V[n]+';inp.my=0;shot();}')
        for _ in range(3): B=foto()
        r=[]
        for i,t in ((1,'casc[1].f=1;casc[1].at=[1e9,0,0]'),(2,'casc[2].f=1;casc[2].sun=[0,1,0]')):
            base=foto();rumore=np.abs(foto()-base).max(2);g.evaluate('()=>{'+t+'}');P=[];st=[]
            for k in range(16 if i==1 else 14):
                a=foto();P.append(float((np.abs(a-base).max(2)>24).mean()*100));st.append(g.evaluate('()=>casc[%d].part'%i))
            r.append((i,'rumore %.2f%%'%float((rumore>24).mean()*100),'massimo cambiato %.2f%%'%max(P),'fette',max(st)))
        print(n,r)
    print(L[:3]);b.close()
