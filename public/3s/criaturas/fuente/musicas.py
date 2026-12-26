"""Canciones de las tablas 2, 3 y 4, de la pista (5) y del tablero (6), hechas con código: python musicas.py  (pide numpy y ffmpeg). La de la tabla 1 es musica.py.
Como aquella, son suaves y graves (nada pasa de La4, 440 Hz) y dan la vuelta sin corte. «techo» es la frecuencia donde se apagan los agudos: está puesto para que ninguna tenga más agudos que musica.mp3, la que ya gustó.
Cada una tiene su compás, su tempo y sus instrumentos.
Si cambias el tempo o los compases, cambia CANCION en index.html."""
import pathlib, subprocess, sys
import numpy as np
SR = 44100; BORDE = .5; _ = None; seno = lambda f, t: np.sin(2 * np.pi * f * t)
nota = lambda n: 440 * 2 ** ((n - 69) / 12)
def eje(d): return np.arange(int(d * SR)) / SR
def ataque(t, a): return np.minimum(1, t / a)
def cola(t, d, s=.05): return np.clip((d - t) / s, 0, 1)
# instrumentos
def pizz(n, d=.5): t = eje(d); f = nota(n); return sum(seno(f * k, t) / k ** 1.4 * np.exp(-t * (6 + 3 * k)) for k in range(1, 6)) * ataque(t, .004) * cola(t, d)          # cuerda pellizcada
def kalimba(n, d=.9): t = eje(d); f = nota(n); return (seno(f, t) * np.exp(-t * 4.5) + .22 * seno(f * 2.02, t) * np.exp(-t * 11)) * ataque(t, .005) * cola(t, d)
def cajita(n, d=1.7): t = eje(d); f = nota(n); return (seno(f, t) + .30 * seno(2 * f, t) * np.exp(-t * 2) + .10 * seno(3.01 * f, t) * np.exp(-t * 6)) * np.exp(-t * 2.3) * ataque(t, .004) * cola(t, d, .2)
def flauta(n, d): t = eje(d); f = nota(n); return (seno(f, t + .0006 * np.sin(2 * np.pi * 4.6 * t)) + .12 * seno(2 * f, t)) * ataque(t, .06) * cola(t, d, .09)
def fagot(n, d=.24): t = eje(d); f = nota(n); return sum(seno(f * k, t) * a for k, a in ((1, 1), (2, .55), (3, .45), (4, .2), (5, .12))) * ataque(t, .012) * cola(t, d, .06) * np.exp(-t * 3)
def clarinete(n, d=.26): t = eje(d); f = nota(n); return (seno(f, t) + .20 * seno(3 * f, t) + .04 * seno(5 * f, t)) * ataque(t, .018) * cola(t, d, .07)
def bajo(n, d=.8): t = eje(d); f = nota(n); return (seno(f, t) + .35 * seno(2 * f, t) + .1 * seno(3 * f, t)) * np.exp(-t * 3) * ataque(t, .012) * cola(t, d)
def madera(): t = eje(.14); return np.sin(2 * np.pi * (150 * t - 180 * t * t)) * np.exp(-t * 32) * ataque(t, .003)
def bombo(): t = eje(.25); return np.sin(2 * np.pi * (85 * t - 90 * t * t)) * np.exp(-t * 14) * ataque(t, .004)
def escobilla(r): t = eje(.10); x = np.convolve(r.normal(size=len(t)), np.ones(30) / 30, 'same'); return x * np.exp(-t * 35) * ataque(t, .008) * 3

def graba(nombre, bpm, tiempos, toca, eco=.2, techo=700):
    pulso = 60 / bpm; L = round(tiempos * pulso * SR); mezcla = np.zeros(L); azar = np.random.default_rng(5)
    def pon(onda, p, vol): np.add.at(mezcla, (round(p * pulso * SR) + np.arange(len(onda))) % L, onda * vol)
    toca(pon, azar, pulso)
    r = np.arange(int(1.2 * SR)); e = azar.normal(size=len(r)) * np.exp(-r / SR * 5); e /= np.sqrt((e ** 2).sum()); f = np.fft.rfftfreq(L, 1 / SR); X = np.fft.rfft(mezcla)
    s = np.fft.irfft(X * (1 + eco * np.fft.rfft(e, L)) / np.sqrt(1 + (f / techo) ** 4) * (f > 35), L); s *= .105 / np.sqrt((s ** 2).mean()); s = np.tanh(s * 1.1) / 1.1
    b = round(BORDE * SR); s = np.concatenate([s[-b:], s, s[:b]]); sal = pathlib.Path(__file__).resolve().parent.parent / nombre
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '80k', str(sal)], input=s.astype('<f4').tobytes(), check=True)
    E = np.abs(np.fft.rfft(s)) ** 2; fr = np.fft.rfftfreq(len(s), 1 / SR); print(f'{nombre}: {tiempos}*60/{bpm} = {L / SR:.3f} s, {sal.stat().st_size // 1024} KB, sobre 600 Hz {100 * E[fr > 600].sum() / E.sum():.1f} %, pico {np.abs(s).max():.2f}, medio {20 * np.log10(np.sqrt((s ** 2).mean())):.1f} dB')

def dos(pon, azar, pulso):                                       # tabla 2: traviesa, con swing, cuerdas pellizcadas
    Gm, C, Bb, F, D, Eb = (43, [55, 58, 62]), (36, [55, 60, 64]), (46, [53, 58, 62]), (41, [53, 57, 60]), (38, [54, 57, 62]), (39, [55, 58, 63])
    ac = [Gm, C, Gm, C, Bb, F, Gm, D, Gm, C, Gm, D, Eb, F, D, Gm]; sw = lambda k: k // 2 + (.64 if k % 2 else 0)
    mel = [[67, _, 65, 67, _, _, 62, _], [64, _, 67, _, 64, _, _, _], [67, _, 65, 67, _, _, 69, _], [67, _, 64, _, 60, _, _, _], [62, 65, _, 62, _, 65, _, _], [60, 65, _, 60, _, _, _, _], [58, 62, _, 58, 62, _, 67, _], [66, _, _, 62, 57, _, _, _],
           [67, _, 65, 67, _, _, 62, _], [64, _, 67, _, 69, _, 67, _], [65, _, 62, 65, _, _, 58, _], [57, _, 62, _, 66, _, _, _], [67, _, 63, _, 58, _, 63, _], [65, _, 60, _, 57, _, 60, _], [62, _, 66, _, 69, _, 66, _], [67, _, _, 62, 55, _, _, _]]
    for c, ((r, tres), m) in enumerate(zip(ac, mel)):
        p = c * 4
        for q, n in ((0, r), (1, r + 12 if r < 41 else r), (2, r + 7 if r < 43 else r - 5), (3, r + 12 if r < 41 else r)): pon(pizz(n, .45), p + q, .42 if q in (0, 2) else .22)
        for q in (1.64, 3.64): [pon(pizz(n, .3), p + q, .10) for n in tres]
        for q in (1, 3): pon(madera(), p + q, .24); pon(escobilla(azar), p + q + .64, .05)
        for k, n in enumerate(m):
            if n: pon(kalimba(n), p + sw(k), .36); pon(pizz(n, .35), p + sw(k), .10)
def tres(pon, azar, pulso):                                      # tabla 3: vals de cajita de música
    C, Am, F, G, Dm, Em = (48, [55, 60, 64]), (45, [57, 60, 64]), (41, [57, 60, 65]), (43, [55, 59, 62]), (38, [57, 62, 65]), (40, [55, 59, 64])
    ac = [C, Am, F, G, C, Am, Dm, G, F, G, Em, Am, F, G, C, C, Am, F, C, G, F, G, C, C]
    mel = [[64, _, 67, _, 64, _], [60, _, 64, _, _, _], [65, _, 69, _, 65, _], [62, _, 67, _, _, _], [64, _, 67, _, 69, _], [67, _, 64, _, 60, _], [62, _, 65, _, 69, _], [67, _, _, _, _, _], [69, _, 65, _, 60, _], [67, _, 62, _, 59, _], [64, _, 67, _, 64, _], [60, _, 57, _, _, _],
           [57, _, 60, _, 65, _], [67, 65, 62, _, 59, _], [60, _, 64, _, 67, _], [64, _, _, _, _, _], [69, _, 64, 60, 64, _], [69, _, 65, 60, 65, _], [67, _, 64, 60, 64, _], [62, _, 59, _, 55, _], [57, 60, 65, _, 69, _], [67, _, 65, _, 62, _], [60, _, 64, _, 60, _], [60, _, _, _, _, _]]
    for c, ((r, tr), m) in enumerate(zip(ac, mel)):
        p = c * 3; pon(bajo(r, 1), p, .34)
        for q in (1, 2): [pon(cajita(n, .8), p + q, .055) for n in tr]
        for n in tr[:2]: pon(flauta(n, 3 * pulso), p, .035)
        for k, n in enumerate(m):
            if n: pon(cajita(n), p + k / 2 + azar.uniform(0, .01), .30)
def cuatro(pon, azar, pulso):                                    # tabla 4: de puntillas, la ladrona anda suelta
    Am, E, F, C, Dm, G = (45, [57, 60, 64]), (40, [56, 59, 64]), (41, [57, 60, 65]), (36, [55, 60, 64]), (38, [57, 62, 65]), (43, [55, 59, 62])
    ac = [Am, E, Am, E, F, C, Dm, E, Am, G, F, E, Dm, Am, E, Am]
    mel = [[57, _, 60, _, 64, _, 63, 64], [_, _, 62, _, 59, _, _, _], [57, _, 60, _, 64, _, 67, 68], [69, _, 68, _, 64, _, _, _], [65, _, 64, 65, _, _, 60, _], [64, _, 63, 64, _, _, 60, _], [62, 65, _, 62, 65, _, 69, _], [68, _, 64, _, 59, _, _, _],
           [69, _, _, 64, 60, _, 64, _], [67, _, _, 62, 59, _, 62, _], [65, _, _, 60, 57, _, 60, _], [64, 63, 64, _, 56, _, _, _], [62, _, 65, _, 69, _, 65, _], [64, _, 60, _, 57, _, 60, _], [59, _, 62, _, 64, _, 68, _], [69, _, _, _, 57, _, _, _]]
    for c, ((r, tr), m) in enumerate(zip(ac, mel)):
        p = c * 4; anda = [r, r + 7 if r < 43 else r - 5, r + 12 if r < 41 else r, r + 7 if r < 43 else r - 5]
        for q, n in enumerate(anda): pon(fagot(n), p + q, .30 if q % 2 == 0 else .20)
        for q in (.5, 1.5, 2.5, 3.5): [pon(pizz(n, .22), p + q, .07) for n in tr]
        for q in (0, 2): pon(bombo(), p + q, .30)
        for q in (1, 3): pon(escobilla(azar), p + q, .10)
        if c % 4 == 3: pon(madera(), p + 3, .28); pon(madera(), p + 3.5, .28)
        for k, n in enumerate(m):
            if n: pon(clarinete(n, .5 if k + 1 < 8 and m[k + 1] is _ and k % 4 == 0 else .24), p + k / 2, .23)
def cinco(pon, azar, pulso):                                    # pista (race/): paseo cuesta abajo, trote alegre
    F, Bb, C, Dm, Gm, Am = (41, [57, 60, 65]), (46, [58, 62, 65]), (36, [55, 60, 64]), (38, [57, 62, 65]), (43, [55, 58, 62]), (45, [57, 60, 64])
    ac = [F, F, Bb, C, F, Dm, Gm, C, Bb, Bb, Am, Dm, Gm, C, F, F]
    mel = [[60, _, 65, _, 65, 67, 69, _], [69, _, 67, 65, 60, _, _, _], [62, _, 65, _, 65, 67, 69, _], [67, _, _, 64, 60, _, _, _], [60, _, 65, _, 65, 67, 69, _], [69, _, 65, _, 62, _, _, _], [58, _, 62, _, 67, _, 65, _], [64, _, 62, _, 60, _, _, _],
           [65, _, 62, 65, _, 62, 65, _], [67, _, 65, _, 62, _, _, _], [64, _, 60, 64, _, 60, 64, _], [65, _, 62, _, 57, _, _, _], [58, _, 62, 65, 67, _, 65, _], [64, _, 67, _, 60, _, 64, _], [65, _, 69, _, 65, _, 60, _], [65, _, _, _, _, _, _, _]]
    for c, ((r, tr), m) in enumerate(zip(ac, mel)):
        p = c * 4
        for q in (0, 2): pon(bajo(r if q == 0 else (r + 7 if r < 43 else r - 5), .6), p + q, .36); pon(bombo(), p + q, .22)
        for q in (.5, 1, 1.5, 2.5, 3, 3.5): [pon(pizz(n, .22), p + q, .06 if q % 1 else .09) for n in tr]
        for q in (1, 3): pon(madera(), p + q, .20)
        for k, n in enumerate(m):
            if n: pon(flauta(n, .42 if k + 1 < 8 and m[k + 1] is _ else .22), p + k / 2, .20); pon(kalimba(n, .5), p + k / 2, .16)
def seis(pon, azar, pulso):                                     # tablero (roll/): tranquila y curiosa, en 3/4, para pensar
    D, G, A, Bm, Em, Fs = (38, [54, 57, 62]), (43, [55, 59, 62]), (45, [57, 61, 64]), (47, [54, 59, 62]), (40, [55, 59, 64]), (42, [54, 57, 61])
    ac = [D, D, G, A, Bm, G, Em, A, D, Fs, G, D, Em, A, D, D]
    mel = [[62, _, _, 66, 69, _], [66, _, _, _, 62, _], [67, _, 66, _, 62, _], [64, _, _, _, _, _], [66, _, _, 62, 59, _], [62, _, 59, _, 55, _], [59, _, 64, _, 67, _], [64, _, 61, _, _, _],
           [69, _, _, 66, 62, _], [61, _, 66, _, 69, _], [67, _, 62, _, 59, _], [66, _, _, _, 57, _], [64, _, 67, _, 64, _], [61, _, 64, _, 57, _], [62, _, 57, _, 54, _], [62, _, _, _, _, _]]
    for c, ((r, tr), m) in enumerate(zip(ac, mel)):
        p = c * 3; pon(bajo(r, 1.2), p, .30)
        for q, n in zip((.5, 1, 1.5, 2, 2.5), (tr[0], tr[1], tr[2], tr[1], tr[0])): pon(kalimba(n, .7), p + q, .11)
        if c % 2: pon(madera(), p + 2, .16)
        for k, n in enumerate(m):
            if n: pon(clarinete(n, .55 if k + 1 < 6 and m[k + 1] is _ else .28), p + k / 2, .17); pon(kalimba(n, 1.1), p + k / 2, .20)
if __name__ == '__main__':
    if sys.argv[1:] == ['6']: graba('musica6.mp3', 84, 48, seis, .26, 430); sys.exit()      # solo la del tablero
    if sys.argv[1:] == ['5']: graba('musica5.mp3', 112, 64, cinco, .16, 430); sys.exit()      # solo la de la pista
    graba('musica2.mp3', 96, 64, dos, .16, 520); graba('musica3.mp3', 108, 72, tres, .32, 420); graba('musica4.mp3', 116, 64, cuatro, .12, 430)
