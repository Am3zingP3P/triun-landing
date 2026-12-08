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

/**
 * Static by design: the intro iris is the page's one reveal, so nothing here
 * fades in. The content is fully painted under the overlay from the first frame.
 */
export default function Hero() {
  return (
    <section className="hero">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="mark"
        src="/brand/triun-mark.webp"
        alt="TRIUN MEDIA logo"
        width={480}
        height={406}
        fetchPriority="high"
      />

      <p className="wordmark">TRIUN MEDIA</p>

      <h1 className="headline">
        <span>Something</span> <span>new is</span> <span>coming.</span>
      </h1>

      <p className="lede">TRIUN MEDIA is preparing its next chapter. Watch it take shape on Instagram.</p>

      <a
        className="ig"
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
