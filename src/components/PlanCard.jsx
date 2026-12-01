import { Link } from 'react-router-dom';
import { formatPeso, guestCapacity } from '../data/site';
import { ArrowRight, Check, Minus, Users } from './Icons';

export default function PlanCard({ plan, compact = false, ctaLabel = 'Choose this plan' }) {
  const features = compact ? plan.features.slice(0, 4) : plan.features;
  const excluded = compact ? [] : plan.notIncluded;

  return (
    <article className={`plan ${plan.featured ? 'plan--featured' : ''}`}>
      {plan.badge && <span className="plan__badge badge">{plan.badge}</span>}

      <div className="plan__head">
        <h3 className="plan__name">{plan.name}</h3>
        <span className="plan__for">{plan.featured ? 'For the full experience' : 'Digital invitation'}</span>
      </div>

      <p className="plan__price">
        {formatPeso(plan.price)}
        <small>one-time</small>
      </p>

      <p className="plan__summary">{plan.summary}</p>

      {/* round twenty-six: the guest ceiling used to sit in a second pill above
          this list; it now closes the card, under the delivery line it pairs
          with, so a reader compares price, time and room in one pass */}
      <ul className="plan__list">
        {features.map((feature) => (
          <li key={feature}>
            <Check className="plan__tick" aria-hidden="true" />
            <span>{feature}</span>
          </li>
        ))}
        {excluded.map((feature) => (
          <li className="is-muted" key={feature}>
            <Minus className="plan__cross" aria-hidden="true" />
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      {/* Round forty-nine. The owner's image 171: the "View more" link was
          rendered as a white band *under* each pricing card rather than inside
          it, because it was a sibling of the card in the row, not a child. It
          moves in here, where it can sit in the card's own space and share the
          card's fill — and where it can be styled as part of the card instead of
          as a strip below it. Hidden on a desktop by the existing rule; on a
          phone it is the second way into the package. */}
      {ctaLabel === 'Book this plan' && (
        <Link
          className="plan__more"
          to={`/packages#pkg-${plan.id}`}
          aria-label={`View more about the ${plan.name} package`}
        >
          <span className="plan__more-label">View more</span>
          <ArrowRight aria-hidden="true" />
        </Link>
      )}

      <div className="plan__foot">
        <Link
          to={`/booking?package=${plan.id}`}
          className={`btn ${plan.featured ? 'btn--gold' : 'btn--dark'} btn--block`}
        >
          {ctaLabel}
        </Link>
        <div className="plan__turnaround">
          <span>Delivered in</span>
          <strong>{plan.turnaround}</strong>
        </div>
        {/* caps only, per the owner: the guest ceiling from the old
            "100 / 300 / ∞" strip, said once, on the card it applies to */}
        <p className="plan__limits">
          <span className="plan__limit">
            <Users aria-hidden="true" />
            <span>{guestCapacity(plan)}</span>
          </span>
        </p>
      </div>
    </article>
  );
}
