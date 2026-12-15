export const INSTAGRAM_URL = "https://www.instagram.com/triun.media/";

function InstagramGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
      <rect x="3" y="3" width="18" height="18" rx="5.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="4.1" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="17.3" cy="6.7" r="1.15" fill="currentColor" />
    </svg>
  );
}

const LINES = ["The agency", "behind your", "favorite"];

/**
 * The page's one orchestrated moment: the mark spins open like the aperture
 * it is drawn from, the headline rises line by line from behind its masks,
 * and BUSINESS. warms once it has landed.
 *
 * Everything here is plain markup animated by CSS keyframes (globals.css), so
 * the movement runs on the compositor instead of the busy main thread. The
 * keyframes wait, paused, until Stage gives the go signal (fonts ready,
 * hydrated), which keeps the hero in step with the cards.
 */
export default function Hero({ go }: { go: boolean }) {
  return (
    <section className="hero" data-intro={go ? "run" : "wait"}>
      <div className="mark" data-anim>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/triun-mark.webp" alt="TRIUN MEDIA logo" width={480} height={406} fetchPriority="high" />
      </div>

      <p className="wordmark" data-anim>
        TRIUN MEDIA
      </p>

      <h1 className="headline">
        {LINES.map((text) => (
          <span className="line" key={text}>
            <span className="rise" data-anim>
              {text}
            </span>{" "}
          </span>
        ))}
        <span className="line">
          <span className="rise" data-anim>
            small{" "}
            <span className="paint" data-anim>
              business.
            </span>
          </span>
        </span>
      </h1>

      <p className="lede" data-anim>
        TRIUN MEDIA is preparing its next chapter. Watch it take shape on Instagram.
      </p>

      <a
        className="ig"
        data-anim
        href={INSTAGRAM_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="TRIUN MEDIA on Instagram, @triun.media (opens in a new tab)"
      >
        <InstagramGlyph />
        <span className="ig-roll" aria-hidden="true">
          <span className="ig-a">@triun.media</span>
          <span className="ig-b">Instagram</span>
        </span>
      </a>
    </section>
  );
}
