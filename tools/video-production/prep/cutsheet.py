"""Cut sheet: first / middle / last frame of every montage shot, cropped 16:9.
usage: python3 cutsheet.py SRC_DIR OUT.png"""
import json, os, subprocess, sys, tempfile
from PIL import Image, ImageDraw, ImageFont

here = os.path.dirname(os.path.abspath(__file__))
cfg = json.load(open(os.path.join(here, "..", "config", "shots.json")))
src_dir, out = sys.argv[1], sys.argv[2]
fps, TW, TH = cfg["fps"], 384, 216
try:
    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 14)
except OSError:
    font = ImageFont.load_default()
rows = []
with tempfile.TemporaryDirectory() as tmp:
    for s in cfg["shots"]:
        src = os.path.join(src_dir, cfg["sources"][s["src"]])
        n = s["frames"]
        picks = [0, n // 2, n - 1]
        tiles = []
        for k in picks:
            t = s["in"] + k / fps
            p = os.path.join(tmp, f"{s['id']}_{k}.png")
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-ss", f"{t:.4f}", "-i", src, "-frames:v", "1",
                            "-vf", f"{s['vf']},scale={TW}:{TH}:flags=lanczos", p], check=True)
            tiles.append((t, Image.open(p).convert("RGB")))
        rows.append((s, tiles))
W = 150 + 3 * (TW + 8)
sheet = Image.new("RGB", (W, len(rows) * (TH + 8) + 8), (40, 40, 40))
d = ImageDraw.Draw(sheet)
for r, (s, tiles) in enumerate(rows):
    y = 8 + r * (TH + 8)
    d.text((10, y + 6), s["id"], fill=(255, 255, 255), font=font)
    d.text((10, y + 28), f"{s['src']} @ {s['in']:.2f}s", fill=(200, 200, 200), font=font)
    d.text((10, y + 48), f"{s['frames']} frames", fill=(200, 200, 200), font=font)
    for c, (t, im) in enumerate(tiles):
        x = 150 + c * (TW + 8)
        sheet.paste(im, (x, y))
        d.text((x + 6, y + 4), f"{t:.2f}s", fill=(255, 230, 0), font=font)
sheet.save(out)
print("wrote", out, sheet.size)
