# Phone clear-zone check: prints the smallest gap between any card/caption and the hero
# (mark, wordmark, headline, text, button). Rule: >= 44 px on every phone size.
# usage: serve out/ on :4173, then python3 tools/qa-phone-gap.py [shots]
import asyncio, json, sys
from playwright.async_api import async_playwright
PHONES=[("SE",375,667),("small Android",360,740),("iPhone 14",390,844),("Pixel 7",412,915),("Pro Max",430,932)]
JS="""()=>{
 const R=e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]};
 const txt=fc=>{const rg=document.createRange(); rg.selectNodeContents(fc); return R(rg)};
 const gap=(a,b)=>{const dx=Math.max(0,b[0]-a[2],a[0]-b[2]),dy=Math.max(0,b[1]-a[3],a[1]-b[3]);return Math.hypot(dx,dy)};
 const hero=[...document.querySelectorAll('.mark,.wordmark,.headline .line>span,.lede,.ig')].map(R);
 const heroBox=[Math.min(...hero.map(h=>h[0])),Math.min(...hero.map(h=>h[1])),Math.max(...hero.map(h=>h[2])),Math.max(...hero.map(h=>h[3]))];
 const out=[];
 for(const s of document.querySelectorAll('.slot')){ if(getComputedStyle(s).display==='none') continue;
   const id=s.querySelector('video').getAttribute('src').split('/').pop().replace('.mp4','');
   const parts=[['card',R(s.querySelector('.frame'))]]; const fc=s.querySelector('figcaption');
   if(fc&&getComputedStyle(fc).display!=='none') parts.push(['caption',txt(fc)]);
   for(const [k,r] of parts){ const g=Math.min(...hero.map(h=>gap(r,h))); out.push([id,k,Math.round(g)]); } }
 return {vw:innerWidth, vh:innerHeight, heroTop:Math.round(heroBox[1]), heroBottom:Math.round(heroBox[3]), gaps:out}}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        for n,w,h in PHONES:
            ctx=await b.new_context(viewport={"width":w,"height":h},device_scale_factor=2,is_mobile=True,has_touch=True,reduced_motion="reduce")
            pg=await ctx.new_page(); await pg.goto("http://localhost:4173/"); await pg.wait_for_timeout(1500)
            r=await pg.evaluate(JS)
            mn=min(g[2] for g in r["gaps"])
            print(f"{n:14s} {w}x{h} min gap {mn:3d}px  hero {r['heroTop']}–{r['heroBottom']}  ", " ".join(f"{a}/{k}:{g}" for a,k,g in r["gaps"]))
            if len(sys.argv)>1: await pg.screenshot(path=f"/home/claude/qa/gap_{n.replace(' ','_')}.png")
            await ctx.close()
        await b.close()
asyncio.run(main())
