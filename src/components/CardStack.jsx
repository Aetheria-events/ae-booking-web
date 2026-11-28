import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from './Icons';

/**
 * A row of cards that holds one card forward at a time.
 *
 * Round twenty-seven. The owner sent a reference (image-94) of a carousel where
 * one card stands forward and its neighbours are stacked back at either side,
 * each with a pill holding a number and a name, and dots underneath. They asked
 * for two things on top of that shape:
 *
 * - a hover should bring a card forward and lift its description up over the
 *   picture, half on and half off the card, so the words are readable without
 *   the picture disappearing (image-93 is the card treatment they pointed at);
 * - on a phone, where there is no cursor, a tap should do the same, so the
 *   reader chooses which card to look at.
 *
 * So this is a controlled stack rather than a scroll rail. One index is active;
 * the active card sits front and centre, the ones before and after step back
 * and out to the sides. Hover on a pointer, tap on a touch screen, and the dots
 * underneath always say where you are. The arrows inside each card still do the
 * real navigation, so nothing depends on the stack being understood.
 *
 * Cards are buttons only for the purpose of bringing themselves forward, which
 * is why the stack wrapper is not one giant link: a link inside a button is
 * invalid, and every card here already ends in one.
 */
export default function CardStack({ items, className = '', label = 'Cards' }) {
  const [active, setActive] = useState(0);
  const count = items.length;

  // Where a card sits relative to the front one, wrapped so the row always has
  // a neighbour on both sides, however many cards there are.
  const offsetOf = (index) => {
    const raw = index - active;
    if (raw > count / 2) return raw - count;
    if (raw < -count / 2) return raw + count;
    return raw;
  };

  const step = (delta) => setActive((current) => (current + delta + count) % count);

  return (
    <div className={`stack ${className}`.trim()}>
      <ul className="stack__row" aria-label={label}>
        {items.map((item, index) => {
          const offset = offsetOf(index);
          const depth = Math.abs(offset);
          const isActive = offset === 0;
          return (
            <li
              key={item.key ?? item.title}
              className={`stack__item${isActive ? ' is-active' : ''}${depth > 2 ? ' is-far' : ''}`}
              data-depth={depth}
              data-offset={offset}
              style={{ '--stack-offset': offset, '--stack-depth': depth }}
            >
              <article className="stack-card">
                {/* the picture, its pill and its label share one box. The label
                    used to sit against the whole card, whose flow also holds the
                    hidden description panel, so it was measured to the card's
                    foot and hung in the empty band below the picture. */}
                <div className="stack-card__media">
                  <button
                    type="button"
                    className="stack-card__surface"
                    onClick={() => (isActive ? undefined : setActive(index))}
                    aria-current={isActive ? 'true' : undefined}
                    aria-label={isActive ? item.title : `Bring ${item.title} to the front`}
                  >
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

                    {/* the number and the short name, in the pill from the
                      reference. It sits high on the card so the description
                      has the foot of the picture to itself. */}
                    <span className="stack-card__tag" aria-hidden="true">
                      <span className="stack-card__num">{item.num}</span>
                      <span className="stack-card__tag-name">{item.tag ?? item.title}</span>
                    </span>
                  </button>

                  {/* the label, over the foot of the picture. It is a link, so it
                    sits *beside* the button rather than inside it: an anchor in
                    a button is invalid, and every card here ends in a link. */}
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
                    foot, as in image-93 */}
                <div className="stack-card__panel">
                  <h3 className="stack-card__title">{item.title}</h3>
                  <p className="stack-card__desc">{item.desc}</p>
                  {/* an address inside this site is a router link: a plain
                      <a> would reload the whole app and lose the stack */}
                  {(() => {
                    const external = item.href?.startsWith('http');
                    const Cta = external ? 'a' : Link;
                    const extra = external
                      ? { href: item.href, target: '_blank', rel: 'noopener noreferrer' }
                      : { to: item.href };
                    return (
                      <Cta
                        className={`stack-card__cta${item.arrowOnly ? ' stack-card__cta--arrow' : ''}`}
                        {...extra}
                        aria-label={item.arrowOnly ? (item.cta ?? 'View the sample') : undefined}
                      >
                        <span className="stack-card__cta-label">
                          {item.cta ?? 'View the sample'}
                        </span>
                        <ArrowRight />
                        {external && <span className="sr-only"> (opens in a new tab)</span>}
                      </Cta>
                    );
                  })()}
                </div>
              </article>
            </li>
          );
        })}
      </ul>

      <div className="stack__dots" role="tablist" aria-label={`${label}: choose one`}>
        {items.map((item, index) => (
          <button
            key={`dot-${item.key ?? item.title}`}
            type="button"
            role="tab"
            className={`stack__dot${index === active ? ' is-active' : ''}`}
            aria-selected={index === active}
            aria-label={item.title}
            onClick={() => setActive(index)}
          />
        ))}
      </div>

      {/* a keyboard cannot hover, so give it the same two moves the pointer has */}
      <div className="stack__controls">
        <button
          type="button"
          className="stack__step"
          onClick={() => step(-1)}
          aria-label="Previous card"
        >
          <ArrowRight />
        </button>
        <button
          type="button"
          className="stack__step"
          onClick={() => step(1)}
          aria-label="Next card"
        >
          <ArrowRight />
        </button>
      </div>
    </div>
  );
}
