# TRIUN MEDIA — launch page

Next.js 16 (App Router, static export) + Framer Motion 12 + Archivo variable font.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static site written to /out — upload that folder to any host
```

Set `NEXT_PUBLIC_SITE_URL=https://your-domain` before building so social preview images get absolute URLs.

## Swapping in real portfolio work

Every floating card plays real TRIUN MEDIA work (`public/work/*.mp4`): Natursense and
Flex-ROTOR website captures (`tools/web-loops`), cuts from the Flex-ROTOR, Z CUTS and
Natursense reels (`tools/reels`) and the Video production edit-timeline loop
(`tools/video-production`).
Open `content/portfolio.ts`:

- `works` — one entry per piece: caption, video `src`, `poster` (first frame as JPG), aspect ratio.
- `slots` — where each card sits (desktop `x/y/w`, tablet `t`, phone `m`; no `m` = hidden on phones).

Video recipe (keeps the page light): muted, 6–12 s seamless loop, 480–720 px long side, H.264, no audio track:

```bash
ffmpeg -i in.mov -an -vf "scale=640:-2,fps=24" -c:v libx264 -preset slow -crf 26 \
  -pix_fmt yuv420p -movflags +faststart out.mp4
ffmpeg -i out.mp4 -frames:v 1 -q:v 4 out.jpg
```

## Logo

`public/brand/triun-logo-transparent.png` — full-resolution mark with transparent background.
`public/brand/triun-mark.webp` — 480 px version used on the page.
