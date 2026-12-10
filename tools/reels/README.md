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
