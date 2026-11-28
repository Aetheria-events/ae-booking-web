import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from './Icons';

/**
 * A row of cards, side by side, that the reader scrolls.
 *
 * Round thirty-two. Rounds twenty-seven to thirty-one built this as a
 * "deck": one card in front with its neighbours stepped back and out of line,
 * positioned with `translate`, `scale` and `z-index`. The owner's screenshots
 * of the result show why that had to go — a card sitting alone in the middle of
 * the band with the next one sliding off the right edge, and a third card
 * half-hidden behind it. Their words: "make it a normal card, what it looks on
 * the laptop should also look like what's in the phone, just put these 3 cards
 * comfortably on the section occupying from left to right."
 *
 * So this is one scroll-snap track, the same at every width:
 *
 * - a desktop shows all three cards side by side, filling the section;
 * - a narrower screen shows one card and a half, which is the cue that the row
 *   moves, and it moves by touch, trackpad, shift-wheel, keyboard or the two
 *   arrows;
 * - the dots and the arrows are driven by the track's own scroll position, so
 *   they can never disagree with what is on screen, and the first or last
 *   arrow is disabled rather than looping somewhere the reader did not expect.
 *
 * Nothing is absolutely positioned any more, so the height bug that came with
 * it cannot come back: the track is as tall as the tallest card.
 */

const GAP = 18; // px, matches `--stack-gap` in section 64

export default function CardStack({ items, className = '', label = 'Cards' }) {
  const trackRef = useRef(null);
  const [index, setIndex] = useState(0);
  const [edges, setEdges] = useState({ start: true, end: false });
  // whether the row is actually shorter than its cards. On a desktop all three
  // fit, and a dot selector for a row that cannot move is a control that does
  // nothing — the owner's second screenshot had exactly that cluster.
  const [scrollable, setScrollable] = useState(false);
  const count = items.length;

  /** the card's own width including the gap, measured rather than assumed */
  const stride = useCallback(() => {
    const track = trackRef.current;
    const first = track?.querySelector('.stack__item');
    if (!track || !first) return 0;
    const gap = parseFloat(getComputedStyle(track).columnGap || `${GAP}`) || GAP;
    return first.getBoundingClientRect().width + gap;
  }, []);

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const step = stride();
    const maxScroll = track.scrollWidth - track.clientWidth;
    const next = step > 0 ? Math.round(track.scrollLeft / step) : 0;
    setIndex(Math.max(0, Math.min(count - 1, next)));
    setEdges({
      start: track.scrollLeft <= 2,
      // 2px of rounding is enough; some browsers report 0.5px short of the end
      end: maxScroll <= 2 || track.scrollLeft >= maxScroll - 2,
    });
    setScrollable(maxScroll > 2);
  }, [count, stride]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;
    measure();
    track.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    // a webfont landing or a scrollbar appearing changes the track's width
    // after mount; without this the dots can outlive the overflow they describe
    let observer;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(measure);
      observer.observe(track);
      if (track.firstElementChild) observer.observe(track.firstElementChild);
    }
    return () => {
      track.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
      observer?.disconnect();
    };
  }, [measure]);

  const goTo = (target) => {
    const track = trackRef.current;
    if (!track) return;
    const clamped = Math.max(0, Math.min(count - 1, target));
    track.scrollTo({ left: clamped * stride(), behavior: 'smooth' });
    // the scroll event will settle the dots; this keeps them responsive even
    // where `scrollTo` with behaviour is not implemented
    setIndex(clamped);
  };

  return (
    <div className={`stack ${className}`.trim()}>
      <ul className="stack__row" ref={trackRef} aria-label={label} tabIndex={0} role="group">
        {items.map((item) => (
          <li key={item.key ?? item.title} className="stack__item">
            <article className="stack-card">
              {/* the picture, its pill and its label share one box, so the label
                  sits on the picture's foot and not on the card's */}
              <div className="stack-card__media">
                <img
                  className="stack-card__photo"
                  src={item.image}
                  alt={item.alt ?? ''}
                  width={item.size?.width ?? 1100}
                  height={item.size?.height ?? 1100}
                  loading="lazy"
                  decoding="async"
                  style={item.objectPosition ? { objectPosition: item.objectPosition } : undefined}
                />

                {/* the number and the short name */}
                <span className="stack-card__tag" aria-hidden="true">
                  <span className="stack-card__num">{item.num}</span>
                  <span className="stack-card__tag-name">{item.tag ?? item.title}</span>
                </span>

                {/* the label, over the foot of the picture. It is a link, so it
                    cannot live inside a button: an anchor in a button is
                    invalid. The picture had a button wrapper until this round,
                    which existed only to bring a card to the front of the deck;
                    with no deck, the card needs no surface button at all. */}
                <a
                  className="stack-card__label"
                  href={item.href}
                  target={item.href?.startsWith('http') ? '_blank' : undefined}
                  rel={item.href?.startsWith('http') ? 'noopener noreferrer' : undefined}
                >
                  {item.label ?? item.meta}
                  <ArrowRight aria-hidden="true" />
                  {item.href?.startsWith('http') && (
                    <span className="sr-only"> (opens in a new tab)</span>
                  )}
                </a>
              </div>

              {/* the description, half on the picture and half off the card's
                  foot, as in the reference the owner sent in round twenty-seven */}
              <div className="stack-card__panel">
                <h3 className="stack-card__title">{item.title}</h3>
                <p className="stack-card__desc">{item.desc}</p>
                {(() => {
                  const external = item.href?.startsWith('http');
                  const Cta = external ? 'a' : Link;
                  const extra = external
                    ? { href: item.href, target: '_blank', rel: 'noopener noreferrer' }
                    : { to: item.href };
                  return (
                    <Cta className="stack-card__cta" {...extra}>
                      <span className="stack-card__cta-label">{item.cta ?? 'View the sample'}</span>
                      <ArrowRight />
                      {external && <span className="sr-only"> (opens in a new tab)</span>}
                    </Cta>
                  );
                })()}
              </div>
            </article>
          </li>
        ))}
      </ul>

      {scrollable && (
        <div className="stack__foot">
          <div className="stack__dots" role="tablist" aria-label={`${label}: choose one`}>
            {items.map((item, i) => (
              <button
                key={`dot-${item.key ?? item.title}`}
                type="button"
                role="tab"
                className={`stack__dot${i === index ? ' is-active' : ''}`}
                aria-selected={i === index}
                aria-label={item.title}
                onClick={() => goTo(i)}
              />
            ))}
          </div>

          <div className="stack__controls">
            <button
              type="button"
              className="stack__step"
              onClick={() => goTo(index - 1)}
              aria-label="Previous card"
              disabled={edges.start}
            >
              <ArrowRight />
            </button>
            <button
              type="button"
              className="stack__step"
              onClick={() => goTo(index + 1)}
              aria-label="Next card"
              disabled={edges.end}
            >
              <ArrowRight />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
