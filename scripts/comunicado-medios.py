"""Medios del comunicado de Radio La Frontera (/comunicado-radio-la-frontera).

Saca del video real (comunicado/registro-original.mp4) los cuadros más nítidos,
el póster, la miniatura de la portada y la imagen social 1200×630. No retoca
nada: sólo elige cuadros, recorta y escala. Correr con el entorno del podcast:

    ~/.venvs/podcast/bin/python scripts/comunicado-medios.py
"""
import shutil
from pathlib import Path

import av
import numpy as np
from PIL import Image, ImageDraw, ImageFont

RAIZ = Path(__file__).resolve().parent.parent
ORIGEN = RAIZ / "comunicado" / "registro-original.mp4"
SALIDA = RAIZ / "public" / "comunicado"

# (nombre, desde s, hasta s): en cada ventana se queda el cuadro más nítido.
VENTANAS = [
    ("cuadro-01", 10.0, 12.6),   # gabinetes abiertos
    ("cuadro-02", 3.4, 4.6),     # gabinete azul y cajas
    ("cuadro-03", 17.6, 19.0),   # gabinetes, vista lateral
    ("cuadro-04", 19.2, 20.4),   # piso con restos
    ("cuadro-05", 1.9, 3.2),     # entrada
    ("cuadro-06", 29.0, 31.6),   # puerta exterior
]


def nitidez(img):
    g = np.asarray(img.convert("L"), dtype=np.float32)
    lap = g[1:-1, 1:-1] * 4 - g[:-2, 1:-1] - g[2:, 1:-1] - g[1:-1, :-2] - g[1:-1, 2:]
    return float(lap.var())


def mejores_cuadros():
    mejores = {n: (-1.0, None, 0.0) for n, _, _ in VENTANAS}
    with av.open(str(ORIGEN)) as c:
        for f in c.decode(video=0):
            for n, a, b in VENTANAS:
                if a <= f.time <= b:
                    img = f.to_image()
                    s = nitidez(img)
                    if s > mejores[n][0]:
                        mejores[n] = (s, img, f.time)
    return mejores


def fuente(nombre, tam):
    return ImageFont.truetype(f"/System/Library/Fonts/Supplemental/{nombre}.ttf", tam)


def imagen_social(cuadro):
    """1200×630: el cuadro real, sin deformar, junto al titular."""
    lienzo = Image.new("RGB", (1200, 630), "#1C1A19")
    ancho, alto = 440, 630
    tramo = round(cuadro.width * alto / ancho)          # alto del recorte en el cuadro
    arriba = round((cuadro.height - tramo) * 0.12)
    recorte = cuadro.crop((0, arriba, cuadro.width, arriba + tramo))
    lienzo.paste(recorte.resize((ancho, alto), Image.LANCZOS), (1200 - ancho, 0))
    d = ImageDraw.Draw(lienzo)
    x = 64
    d.rectangle([x, 84, x + 56, 88], fill="#C8372D")
    d.text((x, 108), "COMUNICADO OFICIAL", font=fuente("Arial Bold", 25), fill="#E0584E")
    y = 168
    for linea in ["Radio La Frontera", "queda fuera del aire", "tras el robo y", "destrucción de su", "planta transmisora"]:
        d.text((x, y), linea, font=fuente("Georgia Bold", 59), fill="#F7F3EC")
        y += 70
    d.text((x, 560), "Radio La Frontera 1110 AM · Temuco, La Araucanía", font=fuente("Arial", 23), fill="#B9B2A8")
    return lienzo


def main():
    SALIDA.mkdir(parents=True, exist_ok=True)
    cuadros = mejores_cuadros()
    for n, (s, img, t) in cuadros.items():
        img.save(SALIDA / f"{n}.jpg", quality=90, optimize=True, progressive=True)
        print(f"{n}: t={t:.2f}s nitidez={s:.0f} {img.size}")
    principal = cuadros["cuadro-01"][1]
    principal.save(SALIDA / "poster.jpg", quality=90, optimize=True, progressive=True)
    # Miniatura de la portada: franja central del cuadro, 4:5.
    w, h = principal.size
    alto = round(w * 5 / 4)
    arriba = round((h - alto) * 0.42)
    principal.crop((0, arriba, w, arriba + alto)).save(SALIDA / "portada.jpg", quality=90, optimize=True)
    imagen_social(principal).save(SALIDA / "og.jpg", quality=88, optimize=True)
    shutil.copyfile(ORIGEN, SALIDA / "registro-planta.mp4")
    print("listo:", sorted(p.name for p in SALIDA.iterdir()))


if __name__ == "__main__":
    main()
