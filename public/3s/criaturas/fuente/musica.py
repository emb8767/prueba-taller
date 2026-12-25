"""Música del juego de las bellotas, hecha con código: python musica.py  (pide numpy y ffmpeg). Suave y grave: nada pasa de La4 (440 Hz).
Da la vuelta sin corte: lo que resuena al final cae al principio. El mp3 lleva BORDE segundos repetidos a cada lado y la página repite solo el centro."""
import pathlib, subprocess
import numpy as np
SR = 44100; PULSO = 60 / 88; COMPASES = 16; L = round(COMPASES * 4 * PULSO * SR); BORDE = .5
nota = lambda n: 440 * 2 ** ((n - 69) / 12)
mezcla = np.zeros(L); azar = np.random.default_rng(3)

def pon(onda, pulso, vol):                                       # suma en círculo
    i = (round(pulso * PULSO * SR) + np.arange(len(onda))) % L; np.add.at(mezcla, i, onda * vol)
def marimba(n, d=1.1):
    t = np.arange(int(d * SR)) / SR; f = nota(n); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 4.2) + .16 * np.sin(2 * np.pi * 3.93 * f * t) * np.exp(-t * 18)) * np.minimum(1, t / .006)
def bajo(n, d=.9):
    t = np.arange(int(d * SR)) / SR; f = nota(n); return (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t) + .12 * np.sin(6 * np.pi * f * t)) * np.exp(-t * 2.8) * np.minimum(1, t / .012)
def colchon(n, d):
    t = np.arange(int(d * SR)) / SR; f = nota(n); e = np.minimum(1, t / .7) * np.minimum(1, (d - t) / .7); return sum(np.sin(2 * np.pi * f * k * t + k) for k in (.998, 1.002)) * e
def paso():                                                      # golpecito de madera sordo
    t = np.arange(int(.14 * SR)) / SR; return np.sin(2 * np.pi * (150 * t - 180 * t * t)) * np.exp(-t * 32) * np.minimum(1, t / .003)

F, Dm, Bb, C, Am = (41, [53, 57, 60]), (38, [53, 57, 62]), (46, [53, 58, 62]), (36, [52, 55, 60]), (45, [52, 57, 60])
ACORDES = [F, Dm, Bb, C, F, Am, Bb, C, Dm, Bb, F, C, Bb, C, F, F]
_ = None; A1 = [60, _, 65, _, 69, _, 67, 65]; A2 = [62, _, 65, _, 62, _, _, _]; A3 = [58, _, 62, 65, _, 62, _, _]; A4 = [60, _, 64, _, 67, _, _, _]        # corcheas
A5 = [69, _, 67, _, 65, _, 60, _]; A6 = [64, _, 60, _, 64, _, _, _]; A7 = [62, 65, _, 62, 65, _, 69, _]; A8 = [67, _, _, 64, 60, _, _, _]
B1 = [65, _, _, 62, 65, _, 69, _]; B2 = [65, _, 62, _, 58, _, _, _]; B3 = [60, _, 65, _, 60, 65, _, _]; B4 = [64, _, 67, _, 64, _, _, _]
C1 = [62, _, 65, _, 69, _, 65, _]; C2 = [67, _, 64, _, 60, _, 64, _]; C3 = [65, _, _, _, 60, _, 57, _]; C4 = [65, _, _, _, _, _, _, _]
for c, ((raiz, tres), mel) in enumerate(zip(ACORDES, [A1, A2, A3, A4, A5, A6, A7, A8, B1, B2, B3, B4, C1, C2, C3, C4])):
    p = c * 4
    for q, n, v in ((0, raiz, .34), (1.5, raiz, .16), (2, raiz + 7 if raiz < 43 else raiz - 5, .26), (3.5, raiz, .12)): pon(bajo(n), p + q, v)
    for n in tres: pon(colchon(n, 4 * PULSO + .7), p, .028)
    for k in range(4): pon(marimba(tres[(k * 2 + c) % 3], .7), p + k + .5, .075)
    for k in (0, 2): pon(paso(), p + k, .20)
    for k, n in enumerate(mel):
        if n: pon(marimba(n), p + k / 2 + azar.uniform(0, .012), .30 * (1 if k % 4 == 0 else .82))
# eco de bosque y filtro, también en círculo
r = np.arange(int(1.2 * SR)); eco = azar.normal(size=len(r)) * np.exp(-r / SR * 5); eco /= np.sqrt((eco ** 2).sum()); f = np.fft.rfftfreq(L, 1 / SR)
X = np.fft.rfft(mezcla); X = X * (1 + .22 * np.fft.rfft(eco, L)) / np.sqrt(1 + (f / 1500) ** 4) * (f > 35); s = np.fft.irfft(X, L); s *= .5 / np.abs(s).max()
b = round(BORDE * SR); s = np.concatenate([s[-b:], s, s[:b]]); sal = pathlib.Path(__file__).resolve().parent.parent / 'musica.mp3'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '80k', str(sal)], input=s.astype('<f4').tobytes(), check=True)
E=np.abs(np.fft.rfft(s))**2; fr=np.fft.rfftfreq(len(s),1/SR); print(f'{sal.name}: {L / SR:.4f} s por vuelta, {sal.stat().st_size // 1024} KB, energía sobre 600 Hz {100*E[fr>600].sum()/E.sum():.1f} %, volumen medio {20*np.log10(np.sqrt((s**2).mean())):.1f} dB')
