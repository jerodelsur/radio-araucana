"""Carrusel 4:5 (1080×1350) del comunicado de Radio La Frontera.

Usa sólo las fotos y cuadros reales de public/comunicado/ y frases textuales del
comunicado. Salida: comunicado/carrusel/0N-*.jpg

    python3 scripts/comunicado-carrusel.py
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

RAIZ = Path(__file__).resolve().parent.parent
FOTOS = RAIZ / "public" / "comunicado"
SALIDA = RAIZ / "comunicado" / "carrusel"
W, H, M = 1080, 1350, 84
PAPEL, TINTA, TINTA2, GRIS, ROJO, ROJO_CLARO = "#F7F3EC", "#1C1A19", "#4A4541", "#6F6861", "#8E1B16", "#E0584E"
TOTAL = 6


def f(nombre, tam):
    return ImageFont.truetype(f"/System/Library/Fonts/Supplemental/{nombre}.ttf", tam)


def partir(d, texto, fuente, ancho):
    lineas, actual = [], ""
    for palabra in texto.split():
        prueba = f"{actual} {palabra}".strip()
        if d.textlength(prueba, font=fuente) <= ancho:
            actual = prueba
        else:
            lineas.append(actual)
            actual = palabra
    return lineas + [actual]


def parrafo(d, xy, texto, fuente, color, ancho, interlinea):
    x, y = xy
    for linea in partir(d, texto, fuente, ancho):
        d.text((x, y), linea, font=fuente, fill=color)
        y += interlinea
    return y


def rotulo(d, y, texto, color, x=M):
    d.rectangle([x, y + 11, x + 52, y + 14], fill=color)
    d.text((x + 70, y), texto, font=f("Arial Bold", 25), fill=color)


def espaciado(d, xy, texto, fuente, color, tracking):
    x, y = xy
    for c in texto:
        d.text((x, y), c, font=fuente, fill=color)
        x += d.textlength(c, font=fuente) + tracking


def pie(d, n, claro=True):
    color = GRIS if claro else "#B9B2A8"
    linea = (28, 26, 25, 40) if claro else "#3A3634"
    d.line([M, H - 112, W - M, H - 112], fill="#D9D2C6" if claro else linea, width=2)
    d.text((M, H - 86), "Radio La Frontera 1110 AM", font=f("Arial Bold", 24), fill=color)
    t = f"{n} / {TOTAL}"
    d.text((W - M - d.textlength(t, font=f("Arial", 24)), H - 86), t, font=f("Arial", 24), fill=color)


def cuadro(n, ancho, alto, foco=0.3):
    """Cuadro real escalado al ancho y recortado en alto (sin deformar)."""
    im = Image.open(FOTOS / f"cuadro-0{n}.jpg").convert("RGB")
    h = round(im.height * ancho / im.width)
    im = im.resize((ancho, h), Image.LANCZOS)
    arriba = round(max(0, h - alto) * foco)
    return im.crop((0, arriba, ancho, arriba + min(alto, h)))


def recorte(nombre, caja, ancho, alto):
    """Recorte de una foto real (caja = izq, arriba, der, abajo) llevado a ancho×alto."""
    return Image.open(FOTOS / nombre).convert("RGB").crop(caja).resize((ancho, alto), Image.LANCZOS)


def lamina(fondo):
    im = Image.new("RGB", (W, H), fondo)
    return im, ImageDraw.Draw(im)


def portada():
    im, d = lamina(TINTA)
    alto = 700
    # Foto de la sala: 1600×1200 → franja 1600×1037 (misma proporción que 1080×700).
    im.paste(recorte("sala-1600.jpg", (0, 60, 1600, 1097), W, alto), (0, 0))
    y = alto + 62
    rotulo(d, y, "COMUNICADO OFICIAL", ROJO_CLARO)
    y += 62
    for linea in ["Radio La Frontera", "queda fuera del aire"]:
        d.text((M, y), linea, font=f("Georgia Bold", 82), fill=PAPEL)
        y += 94
    y += 14
    parrafo(d, (M, y), "Tras el robo y destrucción de su planta transmisora.", f("Georgia", 40), "#D8D1C6", W - 2 * M, 54)
    pie(d, 1, claro=False)
    return im


def texto(n, etiqueta, titulo, parrafos, tam_titulo=66):
    def dibujar(d, y):
        rotulo(d, y, etiqueta, ROJO)
        y += 78
        y = parrafo(d, (M, y), titulo, f("Georgia Bold", tam_titulo), TINTA, W - 2 * M, round(tam_titulo * 1.14)) + 40
        for p in parrafos:
            y = parrafo(d, (M, y), p, f("Georgia", 41), TINTA2, W - 2 * M, 61) + 34
        return y - 34

    # Primera pasada para medir; la segunda centra el bloque en el alto útil.
    alto = dibujar(ImageDraw.Draw(Image.new("RGB", (W, H))), 0)
    im, d = lamina(PAPEL)
    dibujar(d, max(110, round((H - 112 - alto) / 2)))
    pie(d, n)
    return im


def cita():
    im, d = lamina(PAPEL)
    d.rectangle([M, 118, W - M, 123], fill=TINTA)
    y = parrafo(d, (M, 164), "«Lo que no se llevaron, lo destruyeron».", f("Georgia Bold Italic", 84), TINTA, W - 2 * M, 98)
    ancho, alto, hueco = 450, 640, 12
    top = H - 112 - 44 - alto
    # Gabinetes (foto 899×1599) y detalle del gabinete de la sala (foto 1600×1200).
    im.paste(recorte("gabinetes.jpg", (60, 330, 899, 1523), ancho, alto), (M, top))
    im.paste(recorte("sala-1600.jpg", (560, 150, 1150, 989), ancho, alto), (M + ancho + hueco, top))
    pie(d, 3)
    return im


def cierre():
    im, d = lamina(TINTA)
    y = 150
    rotulo(d, y, "NUESTRO COMPROMISO", ROJO_CLARO)
    y += 86
    y = parrafo(d, (M, y), "Nuestra voluntad es volver al aire.", f("Georgia Bold", 88), PAPEL, W - 2 * M, 102) + 40
    y = parrafo(d, (M, y), "Y seguir acompañando a La Araucanía, como lo hemos hecho durante más de ocho décadas.", f("Georgia", 42), "#D8D1C6", W - 2 * M, 62) + 70
    d.line([M, y, W - M, y], fill="#3A3634", width=2)
    y += 44
    d.text((M, y), "Lee el comunicado completo", font=f("Arial Bold", 30), fill=ROJO_CLARO)
    y += 52
    d.text((M, y), "radioaraucana.cl/", font=f("Georgia Bold", 46), fill=PAPEL)
    d.text((M, y + 58), "comunicado-radio-la-frontera", font=f("Georgia Bold", 46), fill=PAPEL)
    y += 170
    d.text((M, y), "Dirección de Radio La Frontera", font=f("Georgia Bold", 34), fill=PAPEL)
    d.text((M, y + 48), "Temuco, Región de La Araucanía.", font=f("Georgia", 30), fill="#B9B2A8")
    pie(d, 6, claro=False)
    return im


def main():
    SALIDA.mkdir(parents=True, exist_ok=True)
    laminas = {
        "01-portada": portada(),
        "02-que-paso": texto(2, "QUÉ OCURRIÓ", "Un grave hecho delictual interrumpió nuestras transmisiones en AM", [
            "Desconocidos ingresaron a nuestra planta transmisora, sustrajeron la totalidad de nuestros transmisores, cortaron el cableado y provocaron graves daños en las instalaciones y en los equipos que permanecieron en el lugar.",
        ], tam_titulo=62),
        "03-cita": cita(),
        "04-historia": texto(4, "MÁS DE 87 AÑOS", "Una radio que forma parte de la historia de La Araucanía", [
            "Radio La Frontera ha acompañado a generaciones de familias, informado sobre los acontecimientos de nuestra región y ofrecido un espacio de encuentro y expresión para nuestra comunidad.",
            "Esta pérdida trasciende los daños materiales.",
        ]),
        "05-acciones": texto(5, "ACCIONES Y GESTIONES", "Presentamos la denuncia ante Carabineros de Chile", [
            "Estamos realizando gestiones con las autoridades para que estos hechos sean investigados con la máxima diligencia, y evaluando las acciones legales que correspondan.",
            "Agradecemos especialmente el respaldo de la Asociación de Radiodifusores de Chile (ARCHI).",
        ], tam_titulo=64),
        "06-cierre": cierre(),
    }
    for nombre, im in laminas.items():
        im.save(SALIDA / f"{nombre}.jpg", quality=93, optimize=True)
    print("listo:", sorted(p.name for p in SALIDA.glob("*.jpg")))


if __name__ == "__main__":
    main()
