# Video production loop

A 10 s / 300-frame silent loop for the "Video production" card: a stylised editor in 3D,
the camera pushes into its viewer, ten fast cuts of real TRIUN work, the six-blade aperture
closes and resolves into the TRIUN mark, then the camera pulls back to frame 0.

All timing lives in `config/timeline.js` and `config/shots.json`.

```bash
python3 prep/prep.py SRC_DIR            # frames, thumbs, waveforms, font, logo -> .cache/
python3 prep/cutsheet.py SRC_DIR cut.png
python3 render/render.py still --frames 0,75,170,250
python3 render/render.py animatic       # DSF 1, no blur, frame numbers
python3 render/render.py final          # DSF 2, motion blur (4–12 sub-frames, linear light)
python3 render/preview.py out/still 0,75,170,250 cards.png
```

SRC_DIR must contain the three original reels named as in `config/shots.json`.
The scene is plain HTML/CSS 3D (`scene/`), driven frame by frame through
`window.renderFrame(f, sub)` by Playwright.
