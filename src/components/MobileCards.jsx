import { Link } from 'react-router-dom';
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
function Rail({ rail, count, children, label }) {
  return (
    <>
      <ul className="rail" ref={rail.trackRef} aria-label={label}>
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

/** the packages: price, who it is for, and the one button that books it */
export function PlanRail({ plans, rail }) {
  return (
    <Rail rail={rail} count={plans.length} label="Packages">
      {plans.map((plan) => (
        <li className="rail__item" key={plan.id}>
          <article className={`m-plan${plan.featured ? ' m-plan--featured' : ''}`}>
            <p className="m-plan__name">
              {plan.name}
              {plan.badge && <span className="m-plan__badge">{plan.badge}</span>}
            </p>
            <p className="m-plan__price">
              {new Intl.NumberFormat('en-PH', {
                style: 'currency',
                currency: 'PHP',
                maximumFractionDigits: 0,
              }).format(plan.price)}
              <small>one-time</small>
            </p>
            {/* the card is shorter than the desktop table, so the capacity
                line carries the facts instead of the marketing sentence */}
            <p className="m-plan__for">{plan.short ?? plan.summary}</p>
            <Link to={`/booking?package=${plan.id}`} className="m-plan__cta">
              Book this plan
              <ArrowRight aria-hidden="true" />
            </Link>
          </article>
        </li>
      ))}
    </Rail>
  );
}

/** process: four numbered steps, one line each */
export function StepList({ steps }) {
  return (
    <ol className="m-steps">
      {steps.map((step) => (
        <li className="m-step" key={step.step}>
          <span className="m-step__num" aria-hidden="true">
            {step.step}
          </span>
          <span className="m-step__text">
            <strong>{step.title}</strong>
            <span>{step.body}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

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

/** the four numbers, two by two instead of a four-across strip */
export function StatGrid({ stats }) {
  return (
    <dl className="m-stats">
      {stats.map((stat) => (
        <div className="m-stat" key={stat.label}>
          <dt className="m-stat__label">{stat.label}</dt>
          <dd className="m-stat__value">{stat.value}</dd>
        </div>
      ))}
    </dl>
  );
}
