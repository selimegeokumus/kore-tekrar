# Uygulama simgesi: lacivert zemin, 원고지 kareleri ve kırmızı mühür halkası. Yazı yok.
import sys
from PIL import Image, ImageDraw
def ciz(n, pay):
    S = 1024; im = Image.new('RGB', (S, S), '#232953'); d = ImageDraw.Draw(im)
    a = int(S * pay); w = S - 2 * a; k = w // 2; c = 22
    d.rectangle([a, a, a + w, a + w], outline='#e8ebf6', width=c)
    d.rectangle([a + k - c // 2, a, a + k + c // 2, a + w], fill='#e8ebf6')
    d.rectangle([a, a + k - c // 2, a + w, a + k + c // 2], fill='#e8ebf6')
    r = int(w * 0.24); cx, cy = a + w - r // 2, a + w - r // 2
    d.ellipse([cx - r, cy - r, cx + r, cy + r], outline='#c93029', width=int(c * 1.6))
    return im.resize((n, n), Image.LANCZOS)
out = sys.argv[1]
for n in (180, 192, 512): ciz(n, 0.2).save(f'{out}/ikon-{n}.png', optimize=True)
ciz(512, 0.28).save(f'{out}/ikon-maskable-512.png', optimize=True)
