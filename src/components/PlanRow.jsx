import { Link } from 'react-router-dom';
import { ArrowRight } from './Icons';
import { useRail } from '../lib/mobile';
import PlanCard from './PlanCard';

/**
 * The three packages, side by side, scrollable when they do not fit.
 *
 * Round thirty-two. The home page and the packages page disagreed: /packages
 * showed the full card at every width, and the home page swapped in a cut-down
 * mobile rail below 760px, so the same ₱1,499 package arrived with four
 * features instead of a dozen and no guest cap.
 *
 * The owner asked for one thing seen twice — "make the pricing cards in home
 * page same with the pricing in packages page, so that it won't looks small in
 * phone, but make sure it's scrollable too, side by side" — so the card is now
 * `PlanCard` with no `compact` flag, and the row is the only thing that
 * changes with the screen: three columns on a desktop, a swipeable track on a
 * phone, where a card keeps enough width to be read rather than being squeezed
 * into a third of a phone.
 *
 * The rail is `useRail`, the same hook the sample rail used, so the dots report
 * the real scroll position instead of a guessed index.
 */
export default function PlanRow({ plans, label = 'Packages' }) {
  const rail = useRail(plans.length);

  return (
    <div className="plan-row">
      <ul className="plan-row__track" ref={rail.trackRef} aria-label={label}>
        {plans.map((plan) => (
          <li className="plan-row__item" key={plan.id}>
            <PlanCard plan={plan} ctaLabel="Book this plan" />
            {/* Round thirty-three: on a phone the full eleven-line inclusion
                list is a long scroll for a page that only needs to say what a
                package costs. The card is unchanged in design; below 1001px the
                list is cut after four items and this link carries the reader to
                the full comparison on /packages. */}
            <Link className="plan-row__more" to="/packages#compare">
              See all {plan.features.length} inclusions
              <ArrowRight aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>

      {/* The dots are hidden by CSS while the row is a grid — three cards that
          fit have nowhere to scroll to. Below the three-across breakpoint the
          row becomes a track and they come back. */}
      <div className="rail-dots plan-row__dots" role="group" aria-label={`${label}: choose one`}>
        {plans.map((plan, i) => (
          <button
            key={`plan-dot-${plan.id}`}
            type="button"
            className={`rail-dots__dot${i === rail.index ? ' is-active' : ''}`}
            aria-label={`Show ${plan.name}`}
            aria-current={i === rail.index ? 'true' : undefined}
            onClick={() => rail.goTo(i)}
          />
        ))}
      </div>
    </div>
  );
}
