"""Overlay a labelled coordinate grid on an image (for placing highlight boxes).
usage: grid.py <src> <out> <width> <height> [step]"""
import sys
from PIL import Image, ImageDraw, ImageFont

src, out, w, h = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
step = int(sys.argv[5]) if len(sys.argv) > 5 else 100
im = Image.open(src).convert('RGB').resize((w, h))
d = ImageDraw.Draw(im)
try:
    f = ImageFont.truetype('arial.ttf', 22)
except OSError:
    f = None
for x in range(0, w, step):
    d.line([(x, 0), (x, h)], fill=(255, 0, 255), width=2)
    d.text((x + 3, 3), str(x), fill=(255, 0, 255), font=f)
for y in range(0, h, step):
    d.line([(0, y), (w, y)], fill=(0, 200, 255), width=2)
    d.text((3, y + 3), str(y), fill=(0, 200, 255), font=f)
im.save(out, quality=88)
print('ok', out)
