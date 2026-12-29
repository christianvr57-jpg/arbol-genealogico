"""Junta toda la web en un solo archivo para llevarla en el móvil.
Uso: python codigo/crear-version-movil.py"""
import base64, io, mimetypes, re
from pathlib import Path

raiz = Path(__file__).resolve().parent.parent
salida = raiz / "para-el-movil" / "arbol-familia-varela-rodriguez.html"
lee = lambda ruta: (raiz / ruta).read_text(encoding="utf-8")

def incrusta(ruta):
    f = raiz / ruta
    datos, tipo = f.read_bytes(), mimetypes.guess_type(f.name)[0] or "application/octet-stream"
    if tipo.startswith("image/"):
        try:  # copia más ligera para el móvil; la original no se toca
            from PIL import Image, ImageOps
            im = ImageOps.exif_transpose(Image.open(f)).convert("RGB")
            im.thumbnail((1400, 1400))
            b = io.BytesIO()
            im.save(b, "JPEG", quality=78, optimize=True, progressive=True)
            if b.tell() < len(datos):
                datos, tipo = b.getvalue(), "image/jpeg"
        except ImportError:
            pass
    return f"data:{tipo};base64,{base64.b64encode(datos).decode()}"

def guion(m):
    js = lee(m[1])
    if m[1].startswith("datos/"):
        js = re.sub(r'"((?:fotos|documentos)/[^"]+)"', lambda x: f'"{incrusta(x[1])}"' if (raiz / x[1]).is_file() else x[0], js)
    return "<script>\n" + js.replace("</script", "<\\/script") + "\n</script>"

html = lee("index.html")
html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', lambda m: "<style>\n" + lee(m[1]) + "\n</style>", html)
html = re.sub(r'<script src="([^"]+)"></script>', guion, html)
salida.parent.mkdir(exist_ok=True)
salida.write_text(html, encoding="utf-8")
print(f"{salida.name}: {salida.stat().st_size / 1e6:.1f} MB")
