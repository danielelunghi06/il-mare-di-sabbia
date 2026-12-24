"""armi.py GIOCO OUT.jpg [notte]: le sei armi aperte, in mano e da vicino"""
import sys,re,base64,threading,http.server,functools,cv2,numpy as np
from playwright.sync_api import sync_playwright
PRE=re.search(r"PRE = '''(.*?)'''",open('/home/claude/strumenti/viste.py').read(),re.S).group(1)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=sys.argv[1])); threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    g=b.new_context(viewport={'width':620,'height':470}).new_page(); g.add_init_script('window.__T=1'); g.goto(f'http://127.0.0.1:{srv.server_address[1]}/'); g.wait_for_function('window.ready===1',timeout=280000); g.set_default_timeout(400000); g.evaluate(PRE)
    n='true' if len(sys.argv)>3 else 'false'
    ids=g.evaluate('()=>{ora(clock.day*.62);foot(0,600,3.14);sim(4);game.on=false;game.paused=true;armOpen("menu");arm.open=true;armHour(%s);return Object.keys(ARMI);}'%n); R=[]
    for i,k in enumerate(ids):
        r=[]
        for solo in ('false','true'):
            d=g.evaluate('()=>{arm.id="%s";forgia(arm.id,arm.an);armSolo(%s);arm.open=true;for(let i=0;i<110;i++)tick(1/60);game.force=true;draw();return $("c").toDataURL("image/jpeg",.92);}'%(k,solo)); m=cv2.imdecode(np.frombuffer(base64.b64decode(d.split(',')[1]),np.uint8),1); cv2.putText(m,k,(8,24),0,.7,(0,0,0),3); cv2.putText(m,k,(8,24),0,.7,(255,255,255),1); r.append(m)
        R.append(np.hstack(r))
    cv2.imwrite(sys.argv[2],np.vstack([np.hstack(R[i:i+2]) for i in range(0,len(R)//2*2,2)]),[1,88]); print(ids); b.close()
