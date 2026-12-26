"""Corre todas las pruebas y resume. Uso: python todo.py [juego|criaturas|bosque|bellotas]"""
import os, pathlib, subprocess, sys, time
A = pathlib.Path(__file__).resolve().parent
JUEGO = [['cel_cubos'], ['cel_cubos', '1280', '720'], ['cel_cubos', '360', '640'], ['cel_cubos', '892', '412'], ['cel_toques_camara'], ['cel_ronda'], ['quest_cubos'], ['quest_ronda']]
CRIAT = [['cel_criaturas'], ['cel_criaturas', '360', '640'], ['cel_criaturas', '892', '412'], ['cel_criaturas', '1280', '720'], ['quest_criaturas']]
BOSQUE = [['cel_bosque'], ['cel_bosque', '360', '640'], ['cel_bosque', '892', '412'], ['cel_bosque', '1280', '720'], ['quest_bosque']]
BELLO = [['cel_bellotas'], ['cel_bellotas', '360', '640'], ['cel_bellotas', '892', '412'], ['quest_bellotas'], ['cel_tabla2'], ['cel_tabla2', '360', '640'], ['cel_tabla2', '892', '412'], ['quest_tabla2'], ['quest_controles'], ['quest_reino'], ['quest_reino4'], ['quest_menus'], ['quest_sonidos'], ['quest_inicio'], ['cel_inicio'], ['cel_inicio', '360', '640'], ['cel_inicio', '892', '412'], ['cel_reino'], ['cel_reino', '892', '412'], ['quest_roll'], ['cel_roll'], ['cel_roll', '360', '640'], ['cel_roll', '892', '412'], ['quest_race'], ['cel_race'], ['cel_race', '360', '640'], ['cel_race', '892', '412']]
lista = {'juego': JUEGO, 'criaturas': CRIAT, 'bosque': BOSQUE, 'bellotas': BELLO}.get(sys.argv[1] if len(sys.argv) > 1 else '', JUEGO + CRIAT + BOSQUE + BELLO); mal = []
for i, (n, *a) in enumerate(lista):
    t = time.time(); r = subprocess.run([sys.executable, str(A / (n + '.py')), *a], capture_output=True, text=True, encoding='utf-8', env={**os.environ, 'PYTHONIOENCODING': 'utf-8', **({'VER_GPU': '1'} if i == 0 else {})})
    ls = r.stdout.splitlines(); tot = next((l for l in ls if l.startswith('TOTAL')), 'no terminó'); print(('BIEN ' if r.returncode == 0 else 'MAL  ') + ' '.join([n, *a]), '|', tot, f'| {time.time() - t:.0f} s', flush=True)
    for l in ls:
        if l.startswith(('FALLA', 'ERROR', 'Gráfica', 'Aviso')): print('     ', l[:300], flush=True)
    if r.returncode: mal.append(n); print('      ' + '\n      '.join(r.stderr.strip().splitlines()[-3:]))
print('\nTodo pasó' if not mal else '\nFallaron: ' + ', '.join(mal)); sys.exit(bool(mal))
