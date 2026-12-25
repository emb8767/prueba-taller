"""Base de las pruebas: sirve public/ en un puerto libre, abre Chrome y simula un celular o un Quest."""
import asyncio, http.server, os, pathlib, sys, threading
from playwright.async_api import async_playwright
AQUI = pathlib.Path(__file__).resolve().parent; DEV = AQUI.parent; PUBLICO = DEV.parent / 'public'; SALIDA = DEV / 'salida'; SALIDA.mkdir(exist_ok=True)
leer = lambda r: (PUBLICO / r).read_text(encoding='utf-8')
foto = lambda n: str(SALIDA / n)                              # las capturas quedan en 3s-dev/salida
UA_CEL = 'Mozilla/5.0 (Linux; Android 16; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36'
UA_QUEST = 'Mozilla/5.0 (X11; Linux x86_64; Quest 3S) AppleWebKit/537.36 (KHTML, like Gecko) OculusBrowser/40.0 Chrome/138.0 VR Safari/537.36'
CALLAR = ('GL Driver', 'ERR_FAILED', 'deprecated', 'favicon', '404', 'XNNPACK')

class Sitio(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.wasm': 'application/wasm'}
    def __init__(s, *a, **k): super().__init__(*a, directory=str(PUBLICO), **k)
    def log_message(s, *a): pass

def correr(prueba, modo):
    async def main():
        sv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Sitio); threading.Thread(target=sv.serve_forever, daemon=True).start()
        args = ['--ignore-gpu-blocklist', '--enable-gpu', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream']
        if os.environ.get('SIN_GPU'): args = args[2:] + ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
        elif sys.platform == 'linux': args.append('--use-angle=vulkan')   # sin pantalla, Chrome solo llega a la gráfica por Vulkan
        rostro = SALIDA / 'rostro.y4m'
        if rostro.exists(): args.append(f'--use-file-for-fake-video-capture={rostro}')
        elif modo == 'cel': print('Aviso: falta salida/rostro.y4m; corre antes  python preparar.py')
        async with async_playwright() as p:
            exe = os.environ.get('CHROME'); b = await p.chromium.launch(**(dict(executable_path=exe) if exe else dict(channel='chrome')), args=args)
            vw, vh = (int(sys.argv[1]), int(sys.argv[2])) if len(sys.argv) > 2 else (412, 892)
            if modo == 'cel': c = await b.new_context(viewport={'width': vw, 'height': vh}, user_agent=UA_CEL, has_touch=True, is_mobile=True, permissions=['camera'])
            else:
                iwer = DEV / 'node_modules/iwer/build/iwer.min.js'
                if not iwer.exists(): sys.exit('Falta el visor simulado: corre  npm install  dentro de 3s-dev')
                c = await b.new_context(viewport={'width': 1000, 'height': 700}, user_agent=UA_QUEST)
                await c.add_init_script(iwer.read_text(encoding='utf-8') + ';window.xrd=new (IWER.XRDevice)(IWER.metaQuest3,{stereoEnabled:false});xrd.installRuntime({forceInstall:true});')
            g = await c.new_page()
            g.on('console', lambda m: m.type in ('error', 'warning') and not any(k in m.text for k in CALLAR) and print('CONSOLA', m.text[:300]))
            errores = []; g.on('pageerror', lambda e: (errores.append(e), print('ERROR DE LA PÁGINA', str(e)[:400])))
            await g.route('**/fonts.googleapis.com/**', lambda r: r.abort())
            if os.environ.get('VER_GPU'): print('Gráfica:', await g.evaluate("(()=>{const g=document.createElement('canvas').getContext('webgl');const e=g&&g.getExtension('WEBGL_debug_renderer_info');return g?g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER):'sin WebGL'})()"))
            bien = await prueba(g, c, sv.server_port, vw, vh); await b.close(); return bien and not errores
    sys.exit(0 if asyncio.run(main()) else 1)
