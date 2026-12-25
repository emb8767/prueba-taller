"""Dibuja cuadros de la escena. Uso:  python render.py ANCHO ALTO MUESTRAS CARPETA cuadros...   (cuadros: 0-119 o números)
MUESTRAS suaviza el movimiento: 1 para probar; mira README.md para el video final. Sin gráfica: SIN_GPU=1. Chrome en otra ruta: CHROME=..."""
import sys,os,base64,threading,time,http.server,functools,pathlib
RAIZ=pathlib.Path(__file__).resolve().parents[2]
from playwright.sync_api import sync_playwright
W,H,NS,out=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4];F=[]
for a in sys.argv[5:]:
    if '-' in a: x,y=a.split('-');F+=range(int(x),int(y)+1)
    else: F.append(int(a))
os.makedirs(out,exist_ok=True)
class Hn(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Hn,directory=str(RAIZ)));threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(**(dict(executable_path=os.environ['CHROME']) if os.environ.get('CHROME') else dict(channel='chrome')),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'] if os.environ.get('SIN_GPU') else ['--ignore-gpu-blocklist','--enable-gpu']+(['--use-angle=vulkan'] if sys.platform=='linux' else []))
    g=b.new_page(viewport={'width':800,'height':600});g.on('console',lambda m:print('C',m.text[:1500]) if m.type in('error','warning') and 'ReadPixels' not in m.text else None);g.on('pageerror',lambda e:print('E',e))
    g.goto(f'http://127.0.0.1:{s.server_port}/3s-dev/video/index.html?w={W}&h={H}&ns={NS}');g.wait_for_function('window.LISTO||window.ERR',timeout=120000)
    print(g.evaluate('({e:window.ERR,n:window.nArb,b:window.pon0,cruza:window.cruza,tri:(()=>{draw(0,1);const i=R.info.render;return [i.triangles,i.calls]})()})'),flush=True)
    t0=time.time()
    for f in F:
        t=time.time();d=g.evaluate(f'grab({f})');fn=f'{out}/{f:03d}.jpg';open(fn+'.tmp','wb').write(base64.b64decode(d.split(',')[1]));os.replace(fn+'.tmp',fn);print(f,round(time.time()-t,2),end=' | ',flush=True)
    print('\ntotal',round(time.time()-t0,1));b.close()
