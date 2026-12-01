import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from './Icons';
import { useWide } from './useWide';

/**
 * Cards stacked in depth on a desktop, a plain swipeable row on a phone.
 *
 * Round thirty-five. The owner's reference (their image 133) is a three-card
 * stack: the front card holds the left of the group, fully lit and fully
 * readable, the second sits behind it and a step to the right, the third a step
 * further right and darker again. Their words: "the card should stacked like
 * this ... focus on how to position the cards."
 *
 * This is not the deck of rounds twenty-seven to thirty-one, which broke twice.
 * The difference is where the geometry comes from:
 *
 * - the front card is in normal flow, at the left of the row, so its width and
 *   position are the layout's, not a `translate`'s. Nothing can drift off
 *   centre, because nothing is being centred;
 * - the two back cards are placed from the front card's own right edge with
 *   `left: 100%`, so they can never cover it, and their step right and down is
 *   one number each (`--card-peek`, `--card-drop`), not a solved offset;
 * - a back card is a sliver: the front card's words are never behind it, which
 *   is the fault the owner marked in their own reference;
 * - clicking, tapping or focusing a back card brings it forward, so the group
 *   is readable on a phone and from the keyboard. The front card leads the
 *   reading order, so the order of the markup is always the visible order.
 *
 * Below 1001px the stack is off and the cards are the flat scroll-snap row from
 * round thirty-two, because three slivers on a 390px screen show nothing.
 */

const GAP = 18; // px, the row's gap below the desktop breakpoint

export default function CardStack({
  items,
  className = '',
  label = 'Cards',
  /* the samples band is a fan of full cards, one in front; the disciplines
     band is three flat cards that turn over. See sections 71 and 72. */
  fan = false,
  /* Round forty-one. On a phone the flat rows (the /about disciplines band, and
     any flat row) get the dots the samples band already had: the owner's image
     149 shows a second card cut off at the screen edge with nothing saying it
     can be swiped. `rail` is the same three dots for a scrolling row. */
  rail = false,
  /* Round thirty-nine. Round thirty-eight removed the whole strip under the
     cards: two arrow circles and three dots. The owner's answer was that the
     dots are useful and only the rest was furniture: "bro this is useful on the
     home page don't remove it only this part." So the dots are back on the
     samples fan, the arrow circles stay gone, and /about has no strip at all.
     `dots` rather than a boolean, because the disciplines band wants none. */
  dots = false,
}) {
  const trackRef = useRef(null);
  /* the fan and the row are different machinery: the row scrolls, the fan does
     not. The dots have to drive whichever one is on screen, so the component
     asks the same question the stylesheet does. */
  const wide = useWide();
  const [active, setActive] = useState(0);
  /* which card the phone row has scrolled to. The dots used to read this; since
     round thirty-eight it only decides whether a press on a card should scroll
     the row, so it is still needed. */
  const [index, setIndex] = useState(0);
  const count = items.length;

  /* ---------- the phone row ---------- */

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
    const next = step > 0 ? Math.round(track.scrollLeft / step) : 0;
    setIndex(Math.max(0, Math.min(count - 1, next)));
  }, [count, stride]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;
    measure();
    track.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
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
    if (typeof track.scrollTo === 'function') {
      track.scrollTo({ left: clamped * stride(), behavior: 'smooth' });
    } else {
      // an environment without smooth scrolling still gets the position
      track.scrollLeft = clamped * stride();
    }
    setIndex(clamped);
  };

  /* ---------- the desktop fan ---------- */

  const bring = (target) => {
    setActive(target);
    // the row's own position and the fan's front card agree
    setIndex(target);
  };

  return (
    <div
      className={`stack ${fan ? 'stack--fan' : ''} ${className}`.trim()}
      data-active={active}
    >
      <ul className="stack__row" ref={trackRef} aria-label={label} tabIndex={0} role="group">
        {items.map((item, i) => {
          // depth counts forward from the front card, so the front is 0, the
          // next one along is 1, and the last is 2
          const depth = (i - active + count) % count;
          const isFront = depth === 0;
          return (
            <li
              key={item.key ?? item.title}
              className={`stack__item${isFront ? ' is-front' : ''}${item.flip ? ' stack__item--flip' : ''}`}
              data-depth={depth}
              data-index={i}
              /* On the phone the row scrolls, so a card that is only partly in
                 view is brought into view by pressing it: the next card moves
                 forward. A press on the card's own link is left alone, because
                 that is the action the reader chose. */
              onClick={
                wide
                  ? undefined
                  : (event) => {
                      if (i === index) return;
                      if (event.target.closest('a, button')) return;
                      goTo(i);
                    }
              }
            >
              <article className="stack-card">
                {/* two faces, so a card can turn over: the front is the picture,
                    the back is the words. Both are in the markup, which is what
                    keeps the text readable to a screen reader and findable by
                    the browser; only the face is hidden by CSS. */}
                {/* Round forty-four, their image 155. The reference's card reads
                    top to bottom: the name, the one line under it, the picture,
                    and the price and action on one row at the foot. The name and
                    the line move out of the panel and above the picture here;
                    the panel below the picture keeps only what the reference puts
                    at its foot. The same elements, in the reference's order. */}
                <div className="stack-card__face stack-card__face--front">
                  <div className="stack-card__lead">
                    <h3 className="stack-card__title">{item.title}</h3>
                    <p className="stack-card__desc">{item.desc ?? item.body}</p>
                  </div>
                  <div className="stack-card__media">
                    <img
                      className="stack-card__photo"
                      src={item.image}
                      alt={item.alt ?? ''}
                      width={item.size?.width ?? 1100}
                      height={item.size?.height ?? 1100}
                      loading="lazy"
                      decoding="async"
                      style={
                        item.objectPosition ? { objectPosition: item.objectPosition } : undefined
                      }
                    />

                    {/* the number and the short name, as a label on the picture.
                      Decoration only: the card's one action is the link below,
                      so the pill never asks for a second click. */}
                    <span className="stack-card__tag" aria-hidden="true">
                      <span className="stack-card__num">{item.num}</span>
                      <span className="stack-card__tag-name">{item.tag ?? item.title}</span>
                    </span>

                    {/* The card's one action, and it is the pill on the photo.
                        In the fan the pill sits on the front card, which is
                        the card the reader is looking at, so it is the link
                        itself rather than decoration over a link below. On a
                        flat card (the disciplines band) the words below carry
                        the action instead, so there the pill is decoration. */}
                    {item.flip || item.pillLink === false ? (
                      <span className="stack-card__label" aria-hidden="true">
                        {item.label ?? item.tag}
                        <ArrowRight aria-hidden="true" />
                      </span>
                    ) : (
                      <a
                        className="stack-card__label"
                        href={item.href}
                        /* a keyboard reader tabbing into a card behind brings it
                           forward first, so the pill they are about to press is
                           the pill they can see */
                        onFocus={wide && !isFront && fan ? () => bring(i) : undefined}
                      >
                        {item.label ?? item.tag}
                        <ArrowRight aria-hidden="true" />
                        {item.href?.startsWith('http') && (
                          <span className="sr-only"> (opens in a new tab)</span>
                        )}
                      </a>
                    )}

                    {/* a card that turns over names itself on the picture, so a
                        card with no words showing still says what it is */}
                    {item.flip && <span className="stack-card__name">{item.title}</span>}
                  </div>
                </div>

                <div className="stack-card__face stack-card__face--back">
                  <div className="stack-card__panel">
                    {/* Round forty-eight. The lead above the picture is hidden
                        from screens below 761px, not from screen readers, so
                        the copy here must not be hidden as well or the card
                        loses its name and its one line for a whole class of
                        screen. It is clipped to one pixel instead: still read
                        aloud, still findable, invisible on the phone. */}
                    <h3 className="stack-card__title stack-card__title--foot">{item.title}</h3>
                    <p className="stack-card__desc stack-card__desc--foot">{item.desc ?? item.body}</p>
                    {/* In the fan the pill on the photo is the card's one
                        action, so the words under it are words and nothing
                        else: no second "view the sample" under a button that
                        already says the same thing. */}
                    {(() => {
                      const external = item.href?.startsWith('http');
                      const Cta = external ? 'a' : Link;
                      const extra = external
                        ? { href: item.href, target: '_blank', rel: 'noopener noreferrer' }
                        : { to: item.href };
                      return (
                        <Cta className="stack-card__cta" {...extra}>
                          <span className="stack-card__cta-label">
                            {item.cta ?? 'View the sample'}
                          </span>
                          <ArrowRight />
                          {external && <span className="sr-only"> (opens in a new tab)</span>}
                        </Cta>
                      );
                    })()}
                  </div>
                </div>

                {/* A back card is covered except for its sliver, so its own
                    button is not reachable; this is the control that brings it
                    forward. It carries the card's name, so a screen reader and a
                    phone user both know what it does. Hidden on the phone row,
                    where every card is already fully visible. */}
                {!isFront && !item.flip && (
                  <button
                    type="button"
                    className="stack-card__bring"
                    onClick={() => bring(i)}
                    onFocus={() => bring(i)}
                  >
                    <span className="sr-only">Bring {item.title} to the front</span>
                  </button>
                )}
              </article>
            </li>
          );
        })}
      </ul>

      {/* Round thirty-eight: the strip under the cards is gone. It was the
          reference's dots and arrows, copied faithfully and then removed twice by
          the owner: "image 1 and 2 can be found on home page and about our team
          page, REMOVE IT". Nothing is lost by it. On a laptop every card is on
          screen and a press on one brings it forward; on a phone the row is
          swiped, which is the gesture the row was built for. A hidden control
          that only repeats a gesture is furniture; the dots came back on the
          owner's word, the arrows did not. */}
      {(dots || rail) && count > 1 && (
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
                onClick={() => (wide ? bring(i) : goTo(i))}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
