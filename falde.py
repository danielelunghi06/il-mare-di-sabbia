"""falde.py GIOCO OUT.jpg: il cappotto da vicino, fermo e dopo una corsa, da tre lati"""
import sys,re,base64,threading,http.server,functools,cv2,numpy as np
from playwright.sync_api import sync_playwright
PRE=re.search(r"PRE = '''(.*?)'''",open('/home/claude/strumenti/viste.py').read(),re.S).group(1)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=sys.argv[1])); threading.Thread(target=srv.serve_forever,daemon=True).start()
CAM="window.camera=()=>{const y=hero.yaw+A,r=2.3;cam.position.set(hero.pos.x+Math.sin(y)*r,hero.pos.y+.95,hero.pos.z+Math.cos(y)*r);cam.fov=44;cam.near=.05;cam.updateProjectionMatrix();cam.lookAt(hero.pos.x,hero.pos.y+.75,hero.pos.z);cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();for(const m of [hero.obj,hero.skin,hero.coat.mesh])m.visible=true;}"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    g=b.new_context(viewport={'width':420,'height':520}).new_page(); g.add_init_script('window.__T=1'); g.goto(f'http://127.0.0.1:{srv.server_address[1]}/'); g.wait_for_function('window.ready===1',timeout=280000); g.set_default_timeout(400000); g.evaluate(PRE)
    R=[]
    for nome,js in (('fermo 5 s',"foot(20,560,3.14);sim(300)"),('fermo 12 s',"sim(420)"),('corsa',"inp.my=1;sim(90)"),('appena fermo',"inp.my=0;sim(30)"),('dopo 2 s',"sim(120)")):
        g.evaluate('()=>{ora(clock.day*.62);'+js+'}'); r=[]
        for a in (3.14,2.2,1.57,0.6):
            d=g.evaluate('()=>{'+CAM.replace('A,r',f'{a},r')+';return shot();}'); i=cv2.imdecode(np.frombuffer(base64.b64decode(d.split(',')[1]),np.uint8),1); r.append(i[90:500])
        cv2.putText(r[0],nome,(8,22),0,.6,(0,0,0),3); cv2.putText(r[0],nome,(8,22),0,.6,(255,255,255),1); R.append(np.hstack(r))
    cv2.imwrite(sys.argv[2],np.vstack(R),[1,88]); b.close()
