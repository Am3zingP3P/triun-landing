"""Prepare every asset the scene needs into tools/video-production/.cache/.
usage: python3 prep/prep.py SRC_DIR      (SRC_DIR holds the three original reels)"""
import json, os, shutil, subprocess, sys
import numpy as np
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPO = os.path.dirname(os.path.dirname(HERE))
CACHE = os.path.join(HERE, ".cache")
cfg = json.load(open(os.path.join(HERE, "config", "shots.json")))
src_dir = sys.argv[1]
FPS = cfg["fps"]

def run(cmd, **kw):
    return subprocess.run(cmd, check=True, **kw)

for sub in ("frames", "thumbs", "peaks"):
    os.makedirs(os.path.join(CACHE, sub), exist_ok=True)

# 1. shot frames (1920x1080) and small thumbs (192x108) for filmstrips / clip panel
for s in cfg["shots"]:
    src = os.path.join(src_dir, cfg["sources"][s["src"]])
    d = os.path.join(CACHE, "frames", s["id"]); os.makedirs(d, exist_ok=True)
    run(["ffmpeg", "-loglevel", "error", "-y", "-ss", f"{s['in']}", "-i", src, "-frames:v", str(s["frames"]),
         "-vf", f"{s['vf']},scale=1920:1080:flags=lanczos", "-q:v", "2", "-start_number", "0", f"{d}/%04d.jpg"])
    t = os.path.join(CACHE, "thumbs", s["id"]); os.makedirs(t, exist_ok=True)
    run(["ffmpeg", "-loglevel", "error", "-y", "-start_number", "0", "-i", f"{d}/%04d.jpg",
         "-vf", "scale=192:108:flags=lanczos", "-q:v", "3", "-start_number", "0", f"{t}/%04d.jpg"])
    print(s["id"], len(os.listdir(d)), "frames")

def peaks(src, start, dur, px):
    pcm = subprocess.run(["ffmpeg", "-loglevel", "error", "-ss", f"{start}", "-t", f"{dur}", "-i", src,
                          "-ac", "1", "-ar", "6000", "-f", "s16le", "-"], check=True, capture_output=True).stdout
    return subprocess.run([sys.executable, "-I", os.path.join(HERE, "prep", "peaks.py"), "--px", str(px)],
                          input=pcm, check=True, capture_output=True).stdout.decode()

# 2. waveforms: A1 = the Z CUTS track (music bed) across the whole sequence (304 frames = 912 px);
#    A2 = each clip's own sound, clip by clip (3 px per frame)
z = os.path.join(src_dir, cfg["sources"]["zcuts"])
open(os.path.join(CACHE, "peaks", "A1.json"), "w").write(peaks(z, 0, 304 / FPS, 912))
for s in cfg["shots"]:
    src = os.path.join(src_dir, cfg["sources"][s["src"]])
    open(os.path.join(CACHE, "peaks", f"{s['id']}.json"), "w").write(peaks(src, s["in"], s["frames"] / FPS, s["frames"] * 3))

# 3. font, logo, brushed-metal noise
shutil.copy(os.path.join(REPO, "node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2"),
            os.path.join(CACHE, "archivo-wdth.woff2"))
shutil.copy(os.path.join(REPO, "public/brand/triun-logo-transparent.png"), os.path.join(CACHE, "logo.png"))
rng = np.random.default_rng(7)
n = (rng.random((512, 512)) * 255).astype(np.uint8)
im = Image.fromarray(n).filter(ImageFilter.BoxBlur(0)).resize((2048, 512)).filter(ImageFilter.GaussianBlur((14, 0.6)) if False else ImageFilter.BoxBlur(6))
im = im.resize((512, 512))
arr = np.asarray(im).astype(np.float32)
arr = (arr - arr.mean()) / (arr.std() + 1e-6) * 40 + 128
Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).save(os.path.join(CACHE, "noise.png"))
print("prep done")
