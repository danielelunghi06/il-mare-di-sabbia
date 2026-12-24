"""raggiungi.py GIOCO [indici]: esplora ogni palazzo e la grotta come farebbe chi gioca (cammina, salta, cade, sale con gli ascensori)
e dice quali nuclei e pezzi si raggiungono e se ci sono posti da cui non si esce piu"""
import sys, os, re, json, threading, http.server, functools, time
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=sys.argv[1])); threading.Thread(target=srv.serve_forever, daemon=True).start()
JS = r'''(o)=>{
 const b=o.i<0?null:blds[o.i],C=b?[b.d.x,b.d.z]:o.c,Rm=b?(b.far||b.d.r)*1.5+12:o.r,S=o.s,N=new Map(),Q=[],out=[];const key=(i,j,y)=>i+','+j+','+Math.round(y/.8);
 const lw=(x,y,z)=>typeof bldLow==='function'?bldLow(x,y,z,1.6):bldCeil(x,y+.4,y+1.6,z);
 const libero=(x,y,z)=>{const p=[x,y,z];for(const k of [.62,1.35]){const q=[p[0],y+k,p[2]];rockPush(q,.4);if(Math.hypot(q[0]-x,q[2]-z)>.22)return false;}bldPush(p,1.7,.36);return Math.hypot(p[0]-x,p[2]-z)<.22&&!lw(x,y,z);};
 const nodo=(i,j,y,da)=>{const k=key(i,j,y);let n=N.get(k);if(!n){n={i,j,y,da:[],k};N.set(k,n);Q.push(n);}if(da)n.da.push(da);return n;};
 const px=i=>C[0]+i*S,pz=j=>C[1]+j*S;
 for(let a=0;a<48;a++){const i=Math.round(Math.cos(a*TAU/48)*(Rm-3)/S),j=Math.round(Math.sin(a*TAU/48)*(Rm-3)/S),x=px(i),z=pz(j);if(Math.max(Math.abs(x),Math.abs(z))>EDGE-14)continue;const y=surfAt(x,groundAt(x,z),z,.7).y;if(libero(x,y,z))nodo(i,j,y).fuori=1;}
 const lifts=b&&!o.senza?b.li.map(l=>({l,P:l.P})):[];const L0=lifts.map(({l})=>l.y);let c=0;
 while(Q.length&&c<o.max){const n=Q.pop();c++;const x=px(n.i),z=pz(n.j),y=n.y;if(Math.hypot(n.i*S,n.j*S)>Rm)continue;
  for(let a=-1;a<=1;a++)for(let e=-1;e<=1;e++){if(!a&&!e)continue;const X=x+a*S,Z=z+e*S;
    let s=surfAt(X,y,Z,.65);if(libero(X,s.y>y-.1?s.y:y,Z)){nodo(n.i+a,n.j+e,s.y,n);continue;}
    }
  for(let a=0;a<12;a++)for(const d of [1.2,2.2,3.4]){const e=[Math.cos(a*TAU/12)*d,Math.sin(a*TAU/12)*d],i=n.i+Math.round(e[0]/S),j=n.j+Math.round(e[1]/S),X=px(i),Z=pz(j);const s=surfAt(X,y+1.15,Z,.1);if(s.y<y-6||(s.y<y+.6&&d<2))continue;const h=Math.max(y,s.y)+1.25;
    if(N.has(key(i,j,s.y)))continue;if(bldRay([x,y+1.4,z],[X,h,Z])<1||rockRay([x,y+1.4,z],[X,h,Z])<1||bldCeil(x,y+1,y+2.6,z)||!libero(X,s.y,Z))continue;nodo(i,j,s.y,n);}
  for(const {l} of lifts){const p=b.L(x,y,z);if(inPoly(l.P,p[0],p[2])&&Math.abs(p[1]-l.y0)<1){const w=b.W(l.x,l.y1,l.z);const m=nodo(Math.round((w[0]-C[0])/S),Math.round((w[2]-C[1])/S),w[1]+.05,n);n.da.push(m);}}
 }
 const it=items.filter(q=>b?q.b===b:!q.b).map(q=>{let m=1e9;for(const n of N.values()){const d=Math.hypot(q.p[0]-px(n.i),q.p[1]-n.y-1,q.p[2]-pz(n.j));if(d<m)m=d;}return [q.t+' '+(q.id||''),+m.toFixed(2),+(q.p[1]-(b?b.y:groundAt(q.p[0],q.p[2]))).toFixed(1)];});
 const T=[...N.values()].filter(n=>n.fuori||Math.hypot(n.i*S,n.j*S)>Rm-5),ok=new Set(T);while(T.length){const n=T.pop();for(const d of n.da)if(!ok.has(d)){ok.add(d);T.push(d);}}
 const tr=[...N.values()].filter(n=>!ok.has(n));const ys=[...N.values()].map(n=>n.y);let my=-1e9;for(const v of ys)if(v>my)my=v;
 return {nome:b?b.d.f+' '+b.d.id:'grotta',nodi:N.size,visti:c,alto:+(my-(b?b.y:0)).toFixed(1),cose:it,trappole:tr.length,es:tr.filter((_,i)=>i%Math.ceil(tr.length/6)===0).map(n=>{const x=px(n.i),z=pz(n.j);const p=b?b.L(x,n.y,z):[x,n.y,z];return p.map(v=>+v.toFixed(1));})};}'''
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    g = b.new_page(); g.add_init_script('window.__T=1'); g.goto(f'http://127.0.0.1:{srv.server_address[1]}/'); g.wait_for_function('window.ready===1', timeout=280000); g.set_default_timeout(900000)
    male = 0
    for i in [int(v) for v in sys.argv[2:]] or [*range(11), -1]:
        t = time.time(); a = {'i': i, 's': .5, 'max': 400000, 'senza': bool(os.environ.get('SENZA'))}
        if i < 0: a.update(c=g.evaluate('()=>[ROCKS[0].x,ROCKS[0].z]'), r=225, s=1, max=300000)
        r = g.evaluate(JS, a); giu = [c for c in r['cose'] if c[1] > 2.4 and (not a['senza'] or 'nucleo' in c[0])]; male += len(giu)
        print(('BENE ' if not giu else 'MALE ') + json.dumps(r, ensure_ascii=False) + f' {time.time()-t:.0f} s', flush=True)
    print('oggetti irraggiungibili:', male); b.close()
