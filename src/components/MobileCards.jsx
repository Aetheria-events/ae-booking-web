import { ArrowRight } from './Icons';

/**
 * The phone pass, round twenty-three.
 *
 * The desktop page reads as a long document, and on a phone that meant
 * scrolling past the same furniture three and four times: three tall photo
 * cards, three full price tables, four paragraphs of process, four reassurance
 * blurbs. The owner's brief was blunt, "they will not gonna scroll longer just
 * to see multiple cards full of word", and the references they sent show the
 * answer: one card at a time, a sliver of the next one, dots underneath.
 *
 * So these are hand-written compact views, not the desktop cards squeezed.
 * Each keeps the same content, in the same order, and each link goes to the
 * same place, so nothing is lost by being shorter: the picture stays, the
 * title stays, and the sentence becomes one line that can be read at a glance.
 * The full wording is still on the page it links to, and still in the desktop
 * layout for anyone who wants it.
 */

/** the dots: a control, not decoration, so they are buttons with a real label */
function Dots({ count, index, onPick, label }) {
  if (count < 2) return null;
  return (
    <div className="rail-dots" role="group" aria-label={`${label}: choose a card`}>
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          type="button"
          className={`rail-dots__dot${i === index ? ' is-active' : ''}`}
          aria-label={`Show ${label} ${i + 1} of ${count}`}
          aria-current={i === index ? 'true' : undefined}
          onClick={() => onPick(i)}
        />
      ))}
    </div>
  );
}

/** swipeable rail shell: the track, the peek, the dots */
function Rail({ rail, count, children, label, className = '' }) {
  return (
    <>
      <ul className={`rail ${className}`.trim()} ref={rail.trackRef} aria-label={label}>
        {children}
      </ul>
      <Dots count={count} index={rail.index} onPick={rail.goTo} label={label} />
    </>
  );
}

/** the three atmospheres: a photo rail with the words on the picture */
export function StyleRail({ styles, rail }) {
  return (
    <Rail rail={rail} count={styles.length} label="Sample atmospheres">
      {styles.map((style, index) => (
        <li className="rail__item" key={style.title}>
          <a
            className="m-style"
            href={style.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${style.title}, ${style.meta}. View the sample in a new tab.`}
          >
            <img
              className="m-style__photo"
              src={style.image}
              alt={style.alt}
              width={style.size?.width ?? 1100}
              height={style.size?.height ?? 614}
              loading={index === 0 ? 'eager' : 'lazy'}
              decoding="async"
              style={{ objectPosition: style.objectPosition }}
            />
            <span className="m-style__pill">{style.title}</span>
            <span className="m-style__foot">
              <span className="m-style__num">{String(index + 1).padStart(2, '0')}</span>
              <span className="m-style__text">
                <strong>{style.desc}</strong>
                <span>{style.meta}</span>
              </span>
              <span className="m-style__go" aria-hidden="true">
                <ArrowRight />
              </span>
            </span>
          </a>
        </li>
      ))}
    </Rail>
  );
}

/* Round thirty-two: `PlanRail` stood here — a cut-down price card for a phone
   (four features, no guest limits) so three full cards would not take three
   screens. The owner saw it as the same package looking smaller on the home
   page than on /packages, and asked for one card in both places. It is
   `PlanRow` now, the full `PlanCard` in a scroll-snap track, so there is no
   second, smaller price card left to drift back. */

/** the three reasons, as tinted rows with an icon tile */
export function DiffList({ items }) {
  return (
    <ul className="m-rows">
      {items.map(({ icon: Icon, title, body }, index) => (
        <li className="m-row" key={title}>
          <span className="m-row__icon" aria-hidden="true">
            <Icon />
          </span>
          <span className="m-row__text">
            <strong>
              <span className="m-row__num">{String(index + 1).padStart(2, '0')}</span>
              {title}
            </strong>
            <span>{body}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/** reassurance: the same rows, without the numbering */
export function AssuranceList({ items }) {
  return (
    <ul className="m-rows m-rows--plain">
      {items.map(({ icon: Icon, title, body }) => (
        <li className="m-row" key={title}>
          <span className="m-row__icon" aria-hidden="true">
            <Icon />
          </span>
          <span className="m-row__text">
            <strong>{title}</strong>
            <span>{body}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

