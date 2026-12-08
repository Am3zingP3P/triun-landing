"""Frame-by-frame website capture for the TRIUN 'Web design' loops.

usage: python3 capture.py shots.json OUTDIR [--scout]

Each shot: {"name", "url", "y0", "y1", "hold_in", "move", "hold_out"}
y0/y1 are scroll positions in CSS px. Every frame sets the scroll position
from an easeInOutSine curve, waits two animation frames and takes a
screenshot, so motion is perfectly even regardless of machine speed.
"""
import asyncio, json, math, os, shutil, sys
from playwright.async_api import async_playwright

W, H, DSF, FPS = 1280, 800, 1.5, 30
_fc = os.path.join(os.path.dirname(os.path.abspath(__file__)), "fonts.css")
FONT_CSS = open(_fc).read() if os.path.exists(_fc) else None  # see make_fonts.py
FONT_DIR = os.environ.get("FONT_DIR", os.path.join(os.path.dirname(__file__), "fonts/node_modules/@fontsource-variable"))

INIT = """try{
localStorage.setItem('natursense-theme','dark');
localStorage.setItem('natursense-consent',JSON.stringify({necessary:true,analytics:false,marketing:false,preferences:false,version:1,timestamp:new Date().toISOString()}));
localStorage.setItem('flex-rotor-theme','dark');
localStorage.setItem('flex-rotor-cookie-choice','necessary');
}catch(e){}"""

# cookie badge/banner (z-115/120), custom cursor (z-200), scrollbar, caret
HIDE = """
[class*="z-[115]"],[class*="z-[120]"],[class*="z-[200]"]{display:none!important}
html{scrollbar-width:none!important;scroll-behavior:auto!important}
::-webkit-scrollbar{display:none!important}
*{caret-color:transparent!important;cursor:none!important}
"""

ease = lambda t: 0.5 - 0.5 * math.cos(math.pi * t)


def path(s):
    seq = [s["y0"]] * round(s["hold_in"] * FPS)
    n = round(s["move"] * FPS)
    seq += [round(s["y0"] + (s["y1"] - s["y0"]) * ease(i / n)) for i in range(n)]
    return seq + [s["y1"]] * round(s["hold_out"] * FPS)


async def fonts(route):
    url = route.request.url
    if "fonts.googleapis.com" in url:
        return await route.fulfill(status=200, content_type="text/css", body=FONT_CSS)
    rel = url.split("fontlocal.test/", 1)[1]
    pkg, rest = rel.split("/", 1)
    return await route.fulfill(path=f"{FONT_DIR}/{pkg}/{rest}", content_type="font/woff2")


async def block(route):
    await route.abort()


async def prepare(b, url, rm="reduce", extra=""):
    ctx = await b.new_context(viewport={"width": W, "height": H}, device_scale_factor=DSF,
                              reduced_motion=rm, color_scheme="dark")
    await ctx.add_init_script(INIT)
    if extra:
        await ctx.add_init_script(extra)
    if FONT_CSS:  # offline: answer Google Fonts from local files
        await ctx.route("**/fonts.googleapis.com/**", fonts)
        await ctx.route("https://fontlocal.test/**", fonts)
    await ctx.route("**/www.google.com/maps**", block)
    pg = await ctx.new_page()
    await pg.goto(url, wait_until="networkidle", timeout=180000)
    await pg.add_style_tag(content=HIDE)
    await pg.evaluate("document.fonts.ready.then(()=>1)")
    await pg.wait_for_timeout(2500)
    # pre-scroll so lazy images load and scroll reveals settle, then back to top
    await pg.evaluate("""async()=>{document.querySelectorAll('img[loading=lazy]').forEach(i=>i.loading='eager');
      const H=document.documentElement.scrollHeight;
      for(let y=0;y<H;y+=innerHeight/2){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,120))}
      window.scrollTo(0,0)}""")
    await pg.evaluate("()=>Promise.all([...document.images].map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r;setTimeout(r,8000)})))")
    await pg.wait_for_timeout(1500)
    return ctx, pg


async def settle(pg, y):
    await pg.evaluate(f"window.scrollTo(0,{y})")
    await pg.evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
    got = await pg.evaluate("Math.round(scrollY)")
    return got


async def main():
    shots, out = json.load(open(sys.argv[1])), sys.argv[2]
    scout = "--scout" in sys.argv
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        for s in shots:
            ctx, pg = await prepare(b, s["url"], s.get("rm", "reduce"), s.get("init", ""))
            d = f"{out}/{s['name']}"
            os.makedirs(d, exist_ok=True)
            if "--offsets" in sys.argv:
                r = await pg.evaluate("""()=>[...document.querySelectorAll('h1,h2')].map(e=>[(e.textContent||'').trim().slice(0,40),Math.round(e.getBoundingClientRect().top+scrollY)])""")
                print(s["name"], "H", await pg.evaluate("document.documentElement.scrollHeight"))
                for x in r: print("   ", x)
            elif scout:
                for y in (s["y0"], s["y1"]):
                    got = await settle(pg, y)
                    await pg.wait_for_timeout(800)
                    await pg.screenshot(path=f"{d}/scout_{y}.png", animations="disabled")
                    print(s["name"], "want", y, "got", got)
            else:
                # first frame twice with a pause so anything late has painted
                await settle(pg, s["y0"]); await pg.wait_for_timeout(1200)
                last_y, last_f, drift = None, None, 0
                for i, y in enumerate(path(s)):
                    f = f"{d}/{i:05d}.png"
                    if y == last_y:
                        shutil.copy(last_f, f); continue
                    got = await settle(pg, y)
                    drift = max(drift, abs(got - y))
                    await pg.screenshot(path=f, animations="disabled", caret="hide")
                    last_y, last_f = y, f
                print(s["name"], "frames", i + 1, "max scroll drift px", drift)
            await ctx.close()
        await b.close()

asyncio.run(main())
