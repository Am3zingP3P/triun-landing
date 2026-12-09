"""Card-size previews: each frame downscaled to 216 / 300 / 380 px wide, rotated 3° like on the wall.
usage: python3 render/preview.py out/still 0,75,170,250 OUT.png"""
import os, sys
from PIL import Image
src, frames, out = sys.argv[1], [int(x) for x in sys.argv[2].split(",")], sys.argv[3]
widths = [216, 300, 380]
rows = []
for f in frames:
    im = Image.open(os.path.join(src, f"{f:04d}.png")).convert("RGB")
    tiles = []
    for w in widths:
        t = im.resize((w, round(w * 9 / 16)), Image.LANCZOS).rotate(-3, resample=Image.BICUBIC, expand=True, fillcolor=(0, 0, 0))
        tiles.append(t)
    rows.append(tiles)
W = sum(t.width for t in rows[0]) + 40 * len(widths) + 40
H = sum(max(t.height for t in r) + 30 for r in rows) + 30
sheet = Image.new("RGB", (W, H), (0, 0, 0))
y = 30
for r in rows:
    x = 40
    for t in r:
        sheet.paste(t, (x, y)); x += t.width + 40
    y += max(t.height for t in r) + 30
sheet.save(out)
print(out, sheet.size)
