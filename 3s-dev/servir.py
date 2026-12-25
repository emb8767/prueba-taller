"""Sirve public/ en http://localhost:8000 para probar sin publicar. Uso: python servir.py [puerto]"""
import http.server, pathlib, sys
R = pathlib.Path(__file__).resolve().parent.parent / 'public'
class S(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.wasm': 'application/wasm'}
    def __init__(s, *a, **k): super().__init__(*a, directory=str(R), **k)
    def end_headers(s): s.send_header('Cache-Control', 'no-store'); super().end_headers()
p = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
print(f'Juego:     http://localhost:{p}/3s/\nCriaturas: http://localhost:{p}/3s/criaturas/\nCtrl+C para parar')
http.server.ThreadingHTTPServer(('127.0.0.1', p), S).serve_forever()
