"""QA for the encoded loop: format, size, loop seam, flash count, poster match, contact sheet."""
import json, subprocess, sys, os
import numpy as np
from PIL import Image
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
MP4, JPG = "out/video-production.mp4", "out/video-production.jpg"
probe = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", MP4],
                                  capture_output=True, check=True).stdout)
v = [s for s in probe["streams"] if s["codec_type"] == "video"][0]
audio = [s for s in probe["streams"] if s["codec_type"] == "audio"]
W, H = v["width"], v["height"]
raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", MP4, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                     capture_output=True, check=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).astype(np.float32)
n = len(fr)
lin = (fr / 255) ** 2.2
lum = (0.2126 * lin[..., 0] + 0.7152 * lin[..., 1] + 0.0722 * lin[..., 2]).mean(axis=(1, 2))
diff = np.array([np.abs(fr[(i + 1) % n] - fr[i]).mean() for i in range(n)])
seam = diff[n - 1]
# WCAG 2.3.1 general flash: a pair of opposing changes in relative luminance of >= 0.1 (of the
# maximum, 1.0) where the darker state is below 0.8; at most 3 such pairs in any 1 s window.
# Measured on the whole frame, which is stricter than needed for a <=380 px card.
d = np.diff(np.concatenate([lum, lum[:1]]))
ev = [(i, np.sign(x)) for i, x in enumerate(d) if abs(x) >= 0.1 and min(lum[i], lum[(i + 1) % n]) < 0.8]
flashes = 0
for k in range(len(ev) - 1):
    if ev[k + 1][1] != ev[k][1] and ev[k + 1][0] - ev[k][0] <= 30:
        flashes += 1
worst = max((sum(1 for k in range(len(ev) - 1) if ev[k + 1][1] != ev[k][1] and s <= ev[k][0] < s + 30)
             for s in range(n)), default=0)
poster = np.asarray(Image.open(JPG).convert("RGB").resize((W, H)), np.float32)
mse = ((poster - fr[0]) ** 2).mean()
psnr = 99 if mse == 0 else 10 * np.log10(255 ** 2 / mse)
print(json.dumps({
    "codec": v["codec_name"], "profile": v.get("profile"), "size": f"{W}x{H}", "fps": v["r_frame_rate"],
    "frames": n, "audio_streams": len(audio), "bytes": os.path.getsize(MP4), "poster_bytes": os.path.getsize(JPG),
    "seam_diff_299_to_0": round(float(seam), 2), "median_frame_diff": round(float(np.median(diff)), 2),
    "p90_frame_diff": round(float(np.percentile(diff, 90)), 2),
    "flash_pairs_max_per_second": worst, "poster_vs_frame0_psnr_db": round(float(psnr), 1),
}, indent=1))
