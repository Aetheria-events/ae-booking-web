import { Link } from 'react-router-dom';
import Accordion from '../components/Accordion';
import Disclose from '../components/Disclose';
import { ArrowRight, Check, Clock } from '../components/Icons';
import PlanCard from '../components/PlanCard';
import Reveal from '../components/Reveal';
import SectionHead from '../components/SectionHead';
import {
  addOns,
  brand,
  comparisonRows,
  formatPeso,
  homeFaqs,
  packageNotes,
  packages,
} from '../data/site';
import { usePageMeta } from '../lib/hooks';

export default function Packages() {
  usePageMeta(
    'Packages & pricing · Aetheria Events',
    'Digital invitation packages from ₱1,499: Basic, Standard and Premium. Online RSVP, private dashboard, automated guest confirmations and a custom website name. Delivered in 2–6 working days.',
  );

  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span>Packages</span>
          </nav>

          <div className="page-hero__inner page-hero__inner--stacked">
            <div>
              <p className="eyebrow">Packages &amp; pricing</p>
              <h1>
                A page as considered
                <span className="italic gold"> as the room.</span>
              </h1>
              <p className="page-hero__lede">
                Three packages, one standard of care. Basic covers up to 100 guests, Standard up to
                300, and Premium has no ceiling. Choose the inclusions you need; we will tell you
                honestly if a different tier suits your event better.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="theme-light leads-light pricing">
        <div className="wrap">
          <div className="plan-grid">
            {/* Round forty-eight: each plan carries an anchor, because the
                home page's "View more" now points at the one package the reader
                chose rather than at the top of the comparison. */}
            {packages.map((plan, index) => (
              <Reveal
                className="plan-grid__cell"
                id={`pkg-${plan.id}`}
                key={plan.id}
                delay={index * 80}
              >
                <PlanCard plan={plan} />
              </Reveal>
            ))}
          </div>

          <div className="pricing__note">
            <span>
              <Check aria-hidden="true" />
              Turnaround starts after payment and Asset Freeze
            </span>
            <span>
              <Check aria-hidden="true" />
              Two minor revisions included
            </span>
            <span>
              <Check aria-hidden="true" />
              Page and dashboard live for 6 days after the event
            </span>
            <span>
              <Check aria-hidden="true" />
              “Powered by Aetheria” footer on every package
            </span>
          </div>
        </div>
      </section>

      <section className="theme-light section section--flush-top" id="add-ons">
        <div className="wrap">
          <SectionHead
            eyebrow="Optional services"
            title="A little faster, a little more room."
          >
            <p>
              Add these at booking or later. Rush services are subject to availability and approval
              by the digital fulfillment team, and are paid only once approved.
            </p>
          </SectionHead>

          <div className="addon-grid">
            {addOns.map((addOn, index) => (
              <Reveal className="addon" key={addOn.id} delay={index * 70}>
                <div className="addon__head">
                  <h3 className="addon__name">{addOn.name}</h3>
                  <span className="addon__price">{formatPeso(addOn.price)}</span>
                </div>
                <p className="addon__body">{addOn.summary}</p>
                <p className="addon__note">{addOn.note}</p>
              </Reveal>
            ))}
          </div>

          <p className="plan-note">
            Ultra-Express Same-Day is available for Basic and Standard packages only. If a rush
            deadline is missed by Aetheria Events, the rush fee is refunded. A Re-Layout applies when
            a change after the Asset Freeze alters the core palette, theme or page structure.
          </p>
        </div>
      </section>

      <section className="theme-light section section--flush-top" id="compare">
        <div className="wrap">
          <SectionHead eyebrow="Side by side" title="Every inclusion, compared.">
            <p>
              The same table appears in the Service Level Agreement. If it is not listed here, it is
              not part of the package.
            </p>
          </SectionHead>

          <div className="table-wrap">
            <table className="compare">
              <caption className="sr-only">
                Comparison of Aetheria Events Basic, Standard and Premium packages
              </caption>
              <thead>
                <tr>
                  <th scope="col">Feature</th>
                  <th scope="col">Basic</th>
                  <th scope="col">Standard</th>
                  <th scope="col">Premium</th>
                </tr>
              </thead>
              <tbody>
                {comparisonRows.map((row) => (
                  <tr key={row.label}>
                    <th scope="row">{row.label}</th>
                    {row.values.map((value, index) => (
                      <td key={`${row.label}-${index}`} data-label={['Basic', 'Standard', 'Premium'][index]}>
                        {value === true && (
                          <>
                            <Check className="cell-yes" aria-hidden="true" />
                            <span className="sr-only">Included</span>
                          </>
                        )}
                        {value === false && (
                          <>
                            <span className="cell-no" aria-hidden="true">
                              &ndash;
                            </span>
                            <span className="sr-only">Not included</span>
                          </>
                        )}
                        {typeof value === 'string' && <span className="cell-text">{value}</span>}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {/* Round forty-three. A 640px table in a 320px screen is a swipe
                with no way of knowing there is a swipe; the labels behind the
                cells are already in the markup, so a phone gets the same table
                as three labelled cards with nothing hidden. */}
            <p className="table-wrap__cue" aria-hidden="true">
              Swipe the table, or read it one package at a time below.
            </p>
          </div>

          <div className="compare-cards">
            {['Basic', 'Standard', 'Premium'].map((name, index) => (
              <section className="compare-card" key={name}>
                <h3 className="compare-card__name">{name}</h3>
                <dl className="compare-card__list">
                  {comparisonRows.map((row) => (
                    <div className="compare-card__row" key={`${name}-${row.label}`}>
                      <dt>{row.label}</dt>
                      <dd>
                        {row.values[index] === true && (
                          <>
                            <Check className="cell-yes" aria-hidden="true" />
                            <span className="sr-only">Included</span>
                          </>
                        )}
                        {row.values[index] === false && (
                          <>
                            <span className="cell-no" aria-hidden="true">
                              &ndash;
                            </span>
                            <span className="sr-only">Not included</span>
                          </>
                        )}
                        {typeof row.values[index] === 'string' && row.values[index]}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
          </div>

          {/* round twenty-six: three cards became one dropdown, so the table
              is the only object in this section */}
          <Disclose label="How each tier handles RSVPs" className="compare__notes">
            <dl className="notes-list">
              {packageNotes.map((note) => (
                <div className="notes-list__row" key={note.id}>
                  <dt>{note.title}</dt>
                  <dd>{note.body}</dd>
                </div>
              ))}
            </dl>
          </Disclose>
        </div>
      </section>

      <section className="section">
        <div className="wrap split">
          <div className="split__sticky">
            <p className="eyebrow">Good to know</p>
            <h2>Terms in plain language.</h2>
            <p className="lede" style={{ marginTop: '1.2rem' }}>
              The short version of the agreement you sign. The full Service Level Agreement governs
              if anything here is read differently.
            </p>
            <Link to="/terms" className="text-link" style={{ marginTop: '1.6rem' }}>
              Read the service terms
              <ArrowRight />
            </Link>
          </div>

          <div>
            <div className="terms-strip" style={{ marginTop: 0 }}>
              <div className="terms-strip__item">
                <strong>Cancellation</strong>
                <span>
                  Full package refund if you cancel before the preview link is sent. After that, fees
                  are non-refundable except where we fail to deliver.
                </span>
              </div>
              <div className="terms-strip__item">
                <strong>Revisions</strong>
                <span>
                  Two consolidated rounds, submitted within 48 hours of the preview link. Referred
                  clients get a third round on their first order.
                </span>
              </div>
              <div className="terms-strip__item">
                <strong>Liability</strong>
                <span>
                  Our total liability is limited to the fees you paid. We are not responsible for your
                  event arrangements.
                </span>
              </div>
              <div className="terms-strip__item">
                <strong>Data retention</strong>
                <span>
                  Page locks 6 days after the event; records archive for 30 days; permanent deletion
                  on day 36. Late retrieval is ₱500.
                </span>
              </div>
            </div>

            <div className="notice" style={{ marginTop: '1.6rem' }}>
              <span className="notice__icon" aria-hidden="true">
                <Clock />
              </span>
              <span>
                <strong>Booking later than the recommended lead time?</strong> We will still try. The
                team confirms capacity and may recommend a rush service, but delivery before
                the event date is not guaranteed.
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--flush-top">
        <div className="wrap split">
          <div className="split__sticky">
            <p className="eyebrow">Questions</p>
            <h2>Before you choose.</h2>
            <p className="lede" style={{ marginTop: '1.2rem' }}>
              Still deciding between Standard and Premium? Write to us with the date and guest
              count, and we will recommend the honest option.
            </p>
            <a href={`mailto:${brand.email}`} className="text-link" style={{ marginTop: '1.6rem' }}>
              {brand.email}
              <ArrowRight />
            </a>
          </div>
          <Accordion items={homeFaqs} defaultOpen={-1} />
        </div>
      </section>

      <section className="section section--flush-top">
        <div className="wrap">
          <div className="cta-band">
            <div className="cta-band__grid">
              <div>
                <p className="eyebrow">Reserve a date</p>
                <h2>Ready when your date is.</h2>
                <p className="lede" style={{ marginTop: '1rem', maxWidth: '46ch' }}>
                  Choose a package in the booking form. No payment is taken online; we confirm
                  capacity first.
                </p>
              </div>
              <div className="cta-band__actions">
                <Link to="/booking" className="btn btn--gold">
                  Start your booking
                  <ArrowRight />
                </Link>
                <Link to="/invitation" className="btn btn--ghost">
                  See a sample page
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
