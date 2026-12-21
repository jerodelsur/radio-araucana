"""Medios del comunicado de Radio La Frontera (/comunicado-radio-la-frontera).

Prepara las fotos reales (comunicado/originales/) y saca del video real
(comunicado/registro-original.mp4) los cuadros más nítidos, el póster, la
miniatura de la portada y la imagen social 1200×630. No retoca nada: sólo
elige, recorta y escala. Correr con el entorno del podcast:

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
    ("cuadro-01", 11.2, 11.4),   # gabinetes abiertos, de frente (póster, portada e imagen social)
    ("cuadro-02", 11.9, 12.2),   # tres gabinetes abiertos
    ("cuadro-03", 18.8, 18.9),   # gabinetes y restos en el piso
    ("cuadro-04", 18.3, 18.5),   # interior de los gabinetes, de cerca
    ("cuadro-05", 19.3, 19.45),  # gabinete y restos en el piso
    ("cuadro-06", 13.4, 13.7),   # conducto desprendido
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


FOTOS = RAIZ / "comunicado" / "originales"


def foto(nombre):
    """Foto real tal como llegó (WhatsApp ya le quita los metadatos); se
    vuelve a guardar sin EXIF por si alguna trae ubicación."""
    return Image.open(FOTOS / nombre).convert("RGB")


def imagen_social(sala):
    """1200×630: la foto real de la sala, sin deformar, junto al titular."""
    lienzo = Image.new("RGB", (1200, 630), "#1C1A19")
    ancho, alto = 520, 630
    esc = sala.resize((round(sala.width * alto / sala.height), alto), Image.LANCZOS)
    x0 = round(esc.width * 0.535 - ancho / 2)          # centrado en el gabinete
    lienzo.paste(esc.crop((x0, 0, x0 + ancho, alto)), (1200 - ancho, 0))
    d = ImageDraw.Draw(lienzo)
    x = 56
    d.rectangle([x, 84, x + 56, 88], fill="#C8372D")
    d.text((x, 108), "COMUNICADO OFICIAL", font=fuente("Arial Bold", 25), fill="#E0584E")
    y = 168
    for linea in ["Radio La Frontera", "queda fuera del aire", "tras el robo y", "destrucción de su", "planta transmisora"]:
        d.text((x, y), linea, font=fuente("Georgia Bold", 57), fill="#F7F3EC")
        y += 70
    d.text((x, 560), "Radio La Frontera 1110 AM · Temuco, La Araucanía", font=fuente("Arial", 23), fill="#B9B2A8")
    return lienzo


def main():
    SALIDA.mkdir(parents=True, exist_ok=True)
    cuadros = mejores_cuadros()
    for n, (s, img, t) in cuadros.items():
        img.save(SALIDA / f"{n}.jpg", quality=90, optimize=True, progressive=True)
        print(f"{n}: t={t:.2f}s nitidez={s:.0f} {img.size}")
    cuadros["cuadro-01"][1].save(SALIDA / "poster.jpg", quality=90, optimize=True, progressive=True)

    sala = foto("interior-sala.jpeg")
    sala.save(SALIDA / "sala-1600.jpg", quality=84, optimize=True, progressive=True)
    sala.resize((900, round(sala.height * 900 / sala.width)), Image.LANCZOS).save(SALIDA / "sala-900.jpg", quality=82, optimize=True, progressive=True)
    foto("interior-gabinetes.jpeg").save(SALIDA / "gabinetes.jpg", quality=84, optimize=True, progressive=True)
    # Recorte apaisado (4:3) de la misma foto: los tres gabinetes de frente y el piso.
    foto("interior-gabinetes.jpeg").crop((0, 400, 899, 1074)).save(SALIDA / "gabinetes-ancha.jpg", quality=86, optimize=True, progressive=True)
    foto("torre.jpeg").save(SALIDA / "torre.jpg", quality=84, optimize=True, progressive=True)
    # Miniatura de la portada del sitio: recorte 4:5 en torno al gabinete.
    sala.crop((500, 150, 1220, 1050)).resize((480, 600), Image.LANCZOS).save(SALIDA / "portada.jpg", quality=86, optimize=True)
    imagen_social(sala).save(SALIDA / "og.jpg", quality=88, optimize=True)
    shutil.copyfile(ORIGEN, SALIDA / "registro-planta.mp4")
    print("listo:", sorted(p.name for p in SALIDA.iterdir()))


if __name__ == "__main__":
    main()
