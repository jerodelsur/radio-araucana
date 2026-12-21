"""Carrusel V2 del comunicado de Radio La Frontera (7 piezas 1080×1350 + historia 9:16).

Sólo fotos y video reales de la emisora y frases del comunicado. A las fotos se
les ajusta levemente la exposición y se les pone un velo oscuro bajo el texto.
La lámina 4 es un tramo sin cortes del video original, con su sonido ambiente.
Salida: comunicado/carrusel-v2/

    ~/.venvs/podcast/bin/python scripts/comunicado-carrusel-v2.py
"""
from fractions import Fraction
from pathlib import Path
import zipfile
from PIL import Image, ImageDraw, ImageFont

RAIZ = Path(__file__).resolve().parent.parent
FOTOS = RAIZ / "public" / "comunicado"
VIDEO = RAIZ / "comunicado" / "registro-original.mp4"
SALIDA = RAIZ / "comunicado" / "carrusel-v2"
W, H, M = 1080, 1350, 76
PAPEL, TINTA, PIE_CLARO, ROJO, ROJO_VIVO = "#F7F3EC", "#141211", "#E6DFD4", "#8E1B16", "#F0584C"
TOTAL = 7
# Tramo del video (s) y fila superior del recorte 392×490 dentro del cuadro 392×848.
V_DESDE, V_HASTA, V_FILA = 8.5, 19.7, 110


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


def lineas(d, y, textos, fuente, color, interlinea, x=M):
    for t in textos:
        assert d.textlength(t, font=fuente) <= W - x - M, f"no cabe: {t}"
        d.text((x, y), t, font=fuente, fill=color)
        y += interlinea
    return y


def alto_parrafo(texto, fuente, ancho, interlinea):
    d = ImageDraw.Draw(Image.new("RGB", (10, 10)))
    return len(partir(d, texto, fuente, ancho)) * interlinea


def rotulo(d, y, texto, color=ROJO_VIVO, x=M):
    d.rectangle([x, y + 12, x + 58, y + 17], fill=color)
    d.text((x + 78, y), texto, font=f("Arial Bold", 28), fill=color)


def pie(d, n, color=PIE_CLARO, linea="#6B645D", alto=H):
    d.line([M, alto - 108, W - M, alto - 108], fill=linea, width=2)
    d.text((M, alto - 84), "Comunicado completo en radioaraucana.cl", font=f("Arial Bold", 27), fill=color)
    t = f"{n}/{TOTAL}"
    d.text((W - M - d.textlength(t, font=f("Arial Bold", 27)), alto - 84), t, font=f("Arial Bold", 27), fill=color)


def foto(nombre, caja, ancho=W, alto=H, gamma=1.0):
    im = Image.open(FOTOS / nombre).convert("RGB").crop(caja).resize((ancho, alto), Image.LANCZOS)
    if gamma != 1.0:  # ajuste leve de exposición, parejo en toda la foto
        im = im.point([round(255 * (v / 255) ** gamma) for v in range(256)] * 3)
    return im


def velo(im, desde, hasta, fuerza=235, arriba=False):
    capa = Image.new("L", (1, im.height), 0)
    for y in range(im.height):
        t = (desde - y) / max(1, desde - hasta) if arriba else (y - desde) / max(1, hasta - desde)
        capa.putpixel((0, y), round(fuerza * max(0, min(1, t)) ** 0.85))
    return Image.composite(Image.new("RGB", im.size, "#0B0A09"), im, capa.resize(im.size))


def portada():
    im = velo(foto("gabinetes.jpg", (0, 150, 899, 1274), gamma=0.72), 600, 960, 248)
    d = ImageDraw.Draw(im)
    rotulo(d, 722, "COMUNICADO OFICIAL")
    y = lineas(d, 784, ["Radio La Frontera", "queda fuera", "del aire"], f("Georgia Bold", 98), PAPEL, 106)
    lineas(d, y + 24, ["Tras el robo y la destrucción de su planta", "transmisora en La Araucanía."], f("Arial", 37), PAPEL, 48)
    pie(d, 1)
    return im


def hechos():
    im = Image.new("RGB", (W, H), TINTA)
    d = ImageDraw.Draw(im)
    fuente, inter, hueco = f("Georgia Bold", 74), 88, 64
    frases = [(["Desconocidos", "ingresaron a nuestra", "planta transmisora."], PAPEL),
              (["Robaron equipos,", "el transformador y", "cortaron los cables."], PAPEL),
              (["También destruyeron", "los equipos que", "permanecieron", "en el lugar."], ROJO_VIVO)]
    alto = sum(len(l) for l, _ in frases) * inter + hueco * 2
    y = 190 + (H - 108 - 190 - alto) // 2
    rotulo(d, 110, "QUÉ OCURRIÓ")
    for textos, color in frases:
        y = lineas(d, y, textos, fuente, color, inter) + hueco
    pie(d, 2)
    return im


def cita(arriba=True):
    base = foto("gabinetes.jpg", (0, 475, 899, 1599), gamma=0.7)
    if arriba:  # cita arriba: abajo quedan a la vista los gabinetes y el piso
        im = velo(velo(base, 640, 150, 250, arriba=True), 1130, 1350, 235)
        d = ImageDraw.Draw(im)
        d.text((M - 6, 60), "«", font=f("Georgia Bold", 150), fill=ROJO_VIVO)
        lineas(d, 204, ["Lo que no se", "llevaron, lo", "destruyeron»."], f("Georgia Bold Italic", 104), PAPEL, 114)
    else:
        im = velo(base, 560, 980, 250)
        d = ImageDraw.Draw(im)
        d.text((M - 6, 668), "«", font=f("Georgia Bold", 150), fill=ROJO_VIVO)
        lineas(d, 812, ["Lo que no se", "llevaron, lo", "destruyeron»."], f("Georgia Bold Italic", 104), PAPEL, 114)
    pie(d, 3)
    return im


def capa_video():
    """Gráfica que va sobre el video: rótulo arriba y pie abajo, cada uno con su velo."""
    capa = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    alfa = Image.new("L", (1, H), 0)
    for y in range(H):
        a = max(0, 1 - y / 300) ** 1.3 * 215 + max(0, (y - 1040) / 310) ** 1.1 * 240
        alfa.putpixel((0, y), round(min(255, a)))
    capa.paste(Image.new("RGBA", (W, H), (11, 10, 9, 255)), (0, 0), alfa.resize((W, H)))
    d = ImageDraw.Draw(capa)
    rotulo(d, 104, "ASÍ QUEDÓ LA PLANTA")
    d.text((M, 1190), "Registro en video de la emisora.", font=f("Arial", 26), fill=PIE_CLARO)
    pie(d, 4)
    return capa


def registro_video(destino):
    import av
    capa = capa_video()
    ent = av.open(str(VIDEO))
    ve, ae = ent.streams.video[0], ent.streams.audio[0]
    sal = av.open(str(destino), "w", options={"movflags": "+faststart"})
    vs = sal.add_stream("libx264", rate=30)
    vs.width, vs.height, vs.pix_fmt = W, H, "yuv420p"
    vs.options = {"crf": "19", "preset": "slow", "profile": "high"}
    vs.codec_context.time_base = Fraction(1, 30)
    asal = sal.add_stream("aac", rate=48000)
    asal.layout = "stereo"
    asal.bit_rate = 160000
    remuestreo = av.AudioResampler(format="fltp", layout="stereo", rate=48000)
    # Video: cada cuadro original se repite lo necesario para salir a 30 fps constantes.
    n, primero = 0, None
    for cuadro in ent.decode(ve):
        if cuadro.time < V_DESDE:
            continue
        if cuadro.time >= V_HASTA:
            break
        im = cuadro.to_image().crop((0, V_FILA, 392, V_FILA + 490)).resize((W, H), Image.LANCZOS)
        im.paste(capa, (0, 0), capa)
        if primero is None:
            primero = im.copy()
        while n / 30 <= cuadro.time - V_DESDE:
            fr = av.VideoFrame.from_image(im)
            fr.pts = n
            fr.time_base = Fraction(1, 30)
            for p in vs.encode(fr):
                sal.mux(p)
            n += 1
    for p in vs.encode():
        sal.mux(p)
    # Audio: el sonido ambiente original del mismo tramo, sin música ni efectos.
    ent.seek(0)
    muestras = 0
    for cuadro in ent.decode(ae):
        if cuadro.time + cuadro.samples / cuadro.sample_rate <= V_DESDE:
            continue
        if cuadro.time >= V_HASTA:
            break
        cuadro.pts = None
        for r in remuestreo.resample(cuadro):
            r.pts = muestras
            muestras += r.samples
            for p in asal.encode(r):
                sal.mux(p)
    for p in asal.encode():
        sal.mux(p)
    sal.close()
    ent.close()
    return primero


def historia_radio():
    im = velo(foto("torre.jpg", (0, 180, 899, 1304)), 620, 30, 240, arriba=True)
    im = velo(im, 900, 1300, 238)
    d = ImageDraw.Draw(im)
    rotulo(d, 104, "DESDE 1939")
    d.text((M, 168), "Más de", font=f("Georgia Bold", 84), fill="#FFFFFF")
    d.text((M, 258), "87 años", font=f("Georgia Bold", 150), fill="#FFFFFF")
    lineas(d, 1030, ["acompañando a generaciones", "de familias de La Araucanía."], f("Georgia Bold", 54), PAPEL, 66)
    pie(d, 5)
    return im


def acciones():
    im = Image.new("RGB", (W, H), PAPEL)
    d = ImageDraw.Draw(im)
    rotulo(d, 110, "ACCIONES Y GESTIONES", ROJO)
    fuente, inter, ancho = f("Georgia Bold", 56), 68, W - 2 * M - 104
    items = ["Presentamos la denuncia ante Carabineros de Chile.",
             "Estamos gestionando el apoyo de las autoridades para esclarecer lo ocurrido.",
             "Evaluamos las acciones legales que correspondan."]
    cierre_t = "Agradecemos especialmente el respaldo de la Asociación de Radiodifusores de Chile (ARCHI)."
    alto = sum(alto_parrafo(t, fuente, ancho, inter) + 84 for t in items) + alto_parrafo(cierre_t, f("Georgia Italic", 40), W - 2 * M, 54)
    y = 190 + (H - 108 - 190 - alto) // 2
    for i, texto in enumerate(items, 1):
        d.text((M, y + 8), f"0{i}", font=f("Arial Bold", 42), fill=ROJO)
        y = parrafo(d, (M + 104, y), texto, fuente, "#1C1A19", ancho, inter) + 36
        d.line([M, y, W - M, y], fill="#CFC7BA", width=2)
        y += 48
    parrafo(d, (M, y), cierre_t, f("Georgia Italic", 40), "#3B3632", W - 2 * M, 54)
    pie(d, 6, color="#4A4541", linea="#CFC7BA")
    return im


def cierre():
    im = Image.new("RGB", (W, H), ROJO)
    d = ImageDraw.Draw(im)
    rosa = "#F6D9D5"
    rotulo(d, 104, "NUESTRO COMPROMISO", PAPEL)
    y = lineas(d, 176, ["Volver a", "acompañarlos", "es nuestro", "compromiso."], f("Georgia Bold", 108), PAPEL, 114)
    y = lineas(d, y + 26, ["Estamos trabajando para recuperar", "nuestra señal."], f("Georgia Italic", 44), rosa, 56)
    y += 44
    d.rectangle([M, y, M + 58, y + 5], fill=PAPEL)
    y = lineas(d, y + 30, ["Ayúdanos a visibilizar lo ocurrido.", "Comparte esta publicación."], f("Arial Bold", 48), "#FFFFFF", 62)
    y += 34
    d.line([M, y, W - M, y], fill="#C4625C", width=2)
    y = lineas(d, y + 30, ["Lee el comunicado completo en el enlace", "de nuestra biografía."], f("Arial", 34), rosa, 46)
    d.text((M, y + 8), "radioaraucana.cl", font=f("Georgia Bold", 46), fill=PAPEL)
    d.text((M, H - 124), "Dirección de Radio La Frontera", font=f("Georgia Bold", 32), fill=PAPEL)
    d.text((M, H - 80), "Temuco, Región de La Araucanía.", font=f("Georgia", 28), fill=rosa)
    t = f"7/{TOTAL}"
    d.text((W - M - d.textlength(t, font=f("Arial Bold", 27)), H - 84), t, font=f("Arial Bold", 27), fill=rosa)
    return im


def historia_ig():
    """Historia 9:16. Libres: 250 px arriba, 340 px abajo y la franja del sticker."""
    alto = 1920
    im = velo(foto("gabinetes.jpg", (0, 0, 899, 1599), W, alto, gamma=0.72), 1060, 260, 245, arriba=True)
    im = velo(im, 1080, 1420, 250)
    d = ImageDraw.Draw(im)
    rotulo(d, 270, "COMUNICADO OFICIAL")
    y = lineas(d, 336, ["Radio La Frontera", "queda fuera", "del aire"], f("Georgia Bold", 94), PAPEL, 102)
    lineas(d, y + 24, ["Tras el robo y la destrucción", "de su planta transmisora."], f("Arial", 42), PAPEL, 54)
    d.text((M, 1268), "Lee el comunicado completo", font=f("Georgia Bold", 60), fill=PAPEL)
    d.text((M, 1350), "Toca el enlace", font=f("Arial Bold", 36), fill=ROJO_VIVO)
    return im


def previa(piezas):
    hoja = Image.new("RGB", (4 * 442 + 10, 2 * 550 + 10), "#6E6E6E")
    for i, im in enumerate(piezas[:7]):
        hoja.paste(im.resize((432, 540), Image.LANCZOS), (10 + (i % 4) * 442, 10 + (i // 4) * 550))
    hoja.paste(piezas[7].resize((304, 540), Image.LANCZOS), (10 + 3 * 442, 560))
    return hoja


def main():
    SALIDA.mkdir(parents=True, exist_ok=True)
    fijas = {"01-portada": portada(), "02-que-ocurrio": hechos(), "03-cita": cita(), "05-87-anos": historia_radio(),
             "06-acciones": acciones(), "07-cierre": cierre(), "historia-9x16": historia_ig()}
    for nombre, im in fijas.items():
        im.save(SALIDA / f"{nombre}.jpg", quality=96, subsampling=0, optimize=True)
    primero = registro_video(SALIDA / "04-registro.mp4")
    orden = [fijas["01-portada"], fijas["02-que-ocurrio"], fijas["03-cita"], primero, fijas["05-87-anos"],
             fijas["06-acciones"], fijas["07-cierre"], fijas["historia-9x16"]]
    previa(orden).save(SALIDA / "previsualizacion.jpg", quality=90)
    print("listo:", sorted(p.name for p in SALIDA.iterdir()))


if __name__ == "__main__":
    main()
