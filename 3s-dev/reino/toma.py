import sys,pathlib,json,os;sys.path.insert(0,'/home/joel/Projects/prueba-taller/3s-dev/pruebas');A=pathlib.Path(__file__).parent
from comun import correr
F=json.loads((A/'tomas.json').read_text())
async def prueba(g,c,PORT,VW,VH):
    await g.route('**/reino.html',lambda r:r.fulfill(content_type='text/html',body=(A/'reino.html').read_text()))
    await g.goto(f'http://localhost:{PORT}/3s/criaturas/reino.html'); await g.evaluate('window.lista')
    for n,f in F.items():
        await g.set_viewport_size({'width':f['w'],'height':f['h']}); await g.evaluate('f=>toma(f.w,f.h,f)',f); await g.wait_for_timeout(500); await g.evaluate('f=>toma(f.w,f.h,f)',f); await g.screenshot(path=str(A/(n+'.png')))
    return True
correr(prueba,'quest')
