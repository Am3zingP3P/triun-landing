"""Render the Video production loop frame by frame.

usage:
  python3 render/render.py still --frames 0,75,170,250        # styleframes (PNG, motion blur on)
  python3 render/render.py animatic                           # 300 frames, DSF 1, no blur, frame number burnt in
  python3 render/render.py final                              # 300 frames, DSF 2, motion blur
Frames land in out/<mode>/NNNN.png (1280×720). The title card (frame 262 of the mark,
without the sweep) is baked first into .cache/title_card.png; the viewer shows it.
"""
import argparse, asyncio, functools, http.server, io, os, socketserver, sys, threading
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from playwright.async_api import async_playwright

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T = 300


def subframes(f):
    return 12 if 4 <= f < 16 else 8 if 200 <= f < 217 else 4


def offsets(n):  # 180° shutter, centred on the frame
    return [(-0.25 + (i + 0.5) * 0.5 / n) for i in range(n)]


def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=HERE)
    h.log_message = lambda *a, **k: None
    s = socketserver.ThreadingTCPServer(("127.0.0.1", 0), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s.server_address[1]


async def open_page(b, port, dsf, query=""):
    pg = await b.new_page(viewport={"width": 1280, "height": 720}, device_scale_factor=dsf)
    await pg.goto(f"http://127.0.0.1:{port}/scene/index.html{query}")
    await pg.wait_for_function("window.ready === true", timeout=120000)
    return pg


async def shot(pg):
    return np.asarray(Image.open(io.BytesIO(await pg.screenshot(type="png"))).convert("RGB"), np.float32) / 255


async def bake_title(b, port):
    pg = await open_page(b, port, 1.5, "?bake=title")
    await pg.evaluate("window.renderFrame(262, 0)")
    await pg.screenshot(path=os.path.join(HERE, ".cache", "title_card.png"))
    await pg.close()


async def worker(b, port, frames, dsf, blur, out, label):
    pg = await open_page(b, port, dsf)
    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf", 22)
    for f in frames:
        offs = offsets(subframes(f)) if blur else [0.0]
        acc = None
        for s in offs:
            await pg.evaluate("([f, s]) => window.renderFrame(f, s)", [f, s])
            lin = (await shot(pg)) ** 2.2          # average in linear light
            acc = lin if acc is None else acc + lin
        img = Image.fromarray(((acc / len(offs)) ** (1 / 2.2) * 255 + 0.5).astype(np.uint8))
        if img.size != (1280, 720):
            img = img.resize((1280, 720), Image.LANCZOS)
        if label:
            ImageDraw.Draw(img).text((14, 690), f"{f:03d}", fill=(255, 220, 0), font=font)
        img.save(os.path.join(out, f"{f:04d}.png"))
    await pg.close()


async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("mode", choices=["still", "animatic", "final"])
    ap.add_argument("--frames", default="")
    ap.add_argument("--workers", type=int, default=2)
    ap.add_argument("--dsf", type=float, default=0)
    a = ap.parse_args()
    dsf = a.dsf or (1 if a.mode == "animatic" else 2)
    blur = a.mode != "animatic"
    frames = [int(x) for x in a.frames.split(",")] if a.frames else list(range(T))
    out = os.path.join(HERE, "out", a.mode)
    os.makedirs(out, exist_ok=True)
    port = serve()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome",
                                    args=["--force-color-profile=srgb", "--hide-scrollbars"])
        await bake_title(b, port)
        n = max(1, min(a.workers, len(frames)))
        await asyncio.gather(*[worker(b, port, frames[i::n], dsf, blur, out, a.mode == "animatic") for i in range(n)])
        await b.close()
    print(f"{len(frames)} frames -> {out}")

asyncio.run(main())
