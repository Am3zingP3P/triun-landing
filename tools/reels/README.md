# Reel loops

The Social content, Motion design and Campaigns cards play the best part of
existing vertical reels, cut into silent seamless loops:

```bash
./make.sh social-flexrotor FlexRotor_Prodavnica_V6_2_4K_H265_master.mp4 "2160:3840:0:0" 360 640 "24.25 9.0"
./make.sh motion-zcuts ZCUTS_thumb_flight_v1_boombap_1080x1920.mp4 "1080:1440:0:240" 432 576 "16.75 3.85" "23.1 4.9 900:1200:90:190"
./make.sh campaign-natursense NS_Nagradna-igra_SR_IG_v05.mp4 "1080:1350:0:285" 480 600 "1.9 4.05" "7.75 3.0"
```

Arguments: output name, source file, crop (w:h:x:y in source pixels, matching
the card's aspect), output size, then one or more "start duration" segments in
seconds. Segments are joined with 0.4 s crossfades and the end fades back into
the start, so the loop point is invisible. Copy `out/*.mp4|jpg` to `public/work/`.

## Headline word loop

`strip.sh` builds the wide loop that plays inside the headline's last word
(`BUSINESS.`). Each segment names its own source, start, duration and crop
(extra ffmpeg filters may follow the crop after a comma):

```bash
S=/path/to/sources
./strip.sh word-paint 960 160 \
 "$S/FlexRotor_Prodavnica_V6_2_4K_H265_master.mp4 13.0 2.0 2160:360:0:2000,eq=gamma=1.2:saturation=1.2" \
 "$S/NS_Nagradna-igra_SR_IG_v05.mp4 8.2 2.2 1080:180:0:1120,eq=gamma=1.12:saturation=1.15" \
 "$S/ZCUTS_thumb_flight_v1_boombap_1080x1920.mp4 25.8 2.0 1080:180:0:830,eq=gamma=1.6:saturation=1.4:contrast=1.05" \
 "$S/FlexRotor_Prodavnica_V6_2_4K_H265_master.mp4 0.0 0.95 2160:360:0:1150,eq=gamma=1.12:saturation=1.15" \
 "$S/NS_Nagradna-igra_SR_IG_v05.mp4 41.05 0.9 1080:180:0:1180,eq=gamma=1.12:saturation=1.15"
```

It also writes `word-paint-still.jpg` (two shots side by side), which phones and
reduced motion show, drifting slowly, instead of the video.
