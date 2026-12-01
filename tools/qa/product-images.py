"""Rebuild the product images (jars on the flat grey #E0E0E0 background) from the transparent jar photos in
source-images/jars/. Writes assets/product-square-*.webp (1200x1200, used by product cards) and
assets/product-beige-*.webp (1200x1500, used as the main product-page image; the name is historical, the background is grey).
Run: python3 tools/qa/product-images.py   (needs Pillow: pip install pillow)"""
import os
from PIL import Image, ImageDraw, ImageFilter
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
A = os.path.join(ROOT, 'assets')
BG = (224, 224, 224, 255)       # flat grey; change here to recolour every product image
SHADOW = (60, 60, 60, 255)
J = {}
for key, name in [('uv', 'uv-shield'), ('sk', 'skinbiotic'), ('db', 'dermaboost')]:
    j = Image.open(os.path.join(ROOT, 'source-images', 'jars', name + '.png')).convert('RGBA')
    J[key] = j.crop(j.getbbox())

def make(W, H, prefix, single, duo, trio):
    def bg():
        return Image.new('RGBA', (W, H), BG)
    def place(c, jar, cx, base, width):
        j = jar.resize((width, int(jar.height * width / jar.width)), Image.LANCZOS)
        x = int(cx - width / 2)
        sh = Image.new('L', (W, H), 0)
        ImageDraw.Draw(sh).ellipse((x + width * 0.02, base - width * 0.07, x + width * 1.02, base + width * 0.07), fill=150)
        sh = sh.filter(ImageFilter.GaussianBlur(width * 0.06))
        dark = Image.new('RGBA', (W, H), SHADOW)
        dark.putalpha(sh.point(lambda v: int(v * 0.55)))
        c.alpha_composite(dark)
        c.alpha_composite(j, (x, int(base - j.height)))
    def save(c, name):
        c.convert('RGB').save(os.path.join(A, f'{prefix}-{name}.webp'), quality=88)
        print(f'{prefix}-{name}.webp')
    for key, name in [('uv', 'uv-shield'), ('sk', 'skinbiotic'), ('db', 'dermaboost')]:
        c = bg(); place(c, J[key], W / 2, *single); save(c, name)
    for (a, b), name in [(('uv', 'sk'), 'sun-safe'), (('sk', 'db'), 'skin-recovery'), (('uv', 'db'), 'sun-resilience')]:
        c = bg(); place(c, J[b], W * 0.70, duo[0], 470); place(c, J[a], W * 0.33, duo[1], 480); save(c, name)
    base, w = trio
    c = bg(); place(c, J['db'], W * 0.31, base, w); place(c, J['uv'], W * 0.69, base, w)
    place(c, J['sk'], W * 0.5, base - int(J['uv'].height * w / J['uv'].width) + 8, w); save(c, 'trio')

make(1200, 1200, 'product-square', (960, 640), (880, 930), (1040, 400))
make(1200, 1500, 'product-beige', (1060, 700), (1020, 1070), (1120, 430))
