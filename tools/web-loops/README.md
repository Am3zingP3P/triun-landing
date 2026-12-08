# Web design loops

The two "Web design" cards play real sites, captured frame by frame:
`web-natursense` (large card) and `web-flexrotor` (silent repeat).

Each frame sets the scroll position from an easeInOutSine curve and takes a
screenshot, so the motion is perfectly even. Cookie banners, the custom
cursor and scrollbars are hidden; Natursense is shown in dark mode.

## Re-shoot

1. Run the site locally (its repo: `npx vite dev --port 5301` for Natursense,
   `--port 5302` for Flex-ROTOR), or edit the URLs in the JSON files to point
   at the live sites.
2. Fonts: `npm i @fontsource-variable/fraunces @fontsource-variable/inter
   @fontsource-variable/manrope @fontsource-variable/jetbrains-mono` in
   `tools/web-loops/fonts`, then generate `fonts.css` (Google Fonts requests
   are answered from these local files): `python3 make_fonts.py`. Skip this when recording the live
   sites on a normal connection.
3. `pip install playwright && python -m playwright install chromium`
4. `python3 capture.py natursense.json frames` (and `flexrotor.json`)
5. `./build.sh web-natursense n1 n2 n3 2.0 4.0 6.9 768 480`
   `./build.sh web-flexrotor  f1 f2 f3 2.0 4.0 6.4 640 400`
6. Copy `out/*.mp4` and `out/*.jpg` to `public/work/`.

Shots (y = scroll position in CSS px at a 1280×800 viewport) live in the JSON
files; change them if a site's layout changes.
