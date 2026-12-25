"""Crea el video de una cara (foto de dominio público de la NASA que trae scikit-image) para la cámara simulada."""
import subprocess, imageio.v3 as iio, imageio_ffmpeg, skimage.data
from comun import SALIDA
iio.imwrite(SALIDA / 'rostro.png', skimage.data.astronaut())
subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-loglevel', 'error', '-y', '-loop', '1', '-i', str(SALIDA / 'rostro.png'), '-t', '6', '-r', '15', '-vf', 'crop=300:400:60:0,scale=480:640', '-pix_fmt', 'yuv420p', str(SALIDA / 'rostro.y4m')], check=True)
print('Listo:', SALIDA / 'rostro.y4m')
