import sys, threading, http.server, functools
from playwright.sync_api import sync_playwright
G=sys.argv[1]
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=G));threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    g=b.new_context(viewport={'width':590,'height':410}).new_page();L=[];g.on('console',lambda m:L.append(m.text[:300]) if m.type in('error','warning') else None);g.on('pageerror',lambda e:L.append(str(e)[:400]))
    g.add_init_script("window.__T=1;window.__t0=performance.now()");g.goto(f'http://127.0.0.1:{srv.server_address[1]}/');g.wait_for_function('window.ready===1',timeout=280000)
    print('pronto in ms',g.evaluate('()=>Math.round(performance.now()-__t0)'))
    r=g.evaluate('''()=>{const gl=R.getContext(),o=[];for(const q of R.info.programs){const P=q.program,n=gl.getProgramParameter(P,gl.ACTIVE_UNIFORMS);let s=0,v=0;for(let i=0;i<n;i++){const u=gl.getActiveUniform(P,i);if([gl.SAMPLER_2D,gl.SAMPLER_2D_ARRAY,gl.SAMPLER_CUBE,gl.SAMPLER_3D].includes(u.type))s+=u.size;else v+=u.size*(u.type===gl.FLOAT_MAT4?4:1);}
      const src=gl.getShaderSource(gl.getAttachedShaders(P)[1]);o.push([s,v,q.usedTimes,src.length,(src.match(/void main\\(\\)\\{[^]{0,60}/)||[''])[0].replace(/\\s+/g,' ')]);}return {max:[gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS),gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS)],o:o.sort((a,b)=>b[0]-a[0]),mem:R.info.memory};}''')
    print(r['max'],r['mem'],len(r['o']));[print(x) for x in r['o']];print(L[:5]);b.close()
