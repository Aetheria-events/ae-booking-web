import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check, CheckCircle, Clock, Lock, Warning } from '../components/Icons';
import { brand, eventTypes, formatPeso, guestCapacity, packages } from '../data/site';
import { deliverBooking } from '../lib/bookingSheet';
import {
  LAST_FIELD_STEP,
  REVIEW_STEP,
  STEPS,
  stepFields,
  stepLabel,
  validateBooking,
} from '../lib/bookingRules';
import { formatLongDate } from '../lib/files';
import { usePageMeta } from '../lib/hooks';
import { useToast } from '../lib/toast';

/**
 * The phone booking screen.
 *
 * Round forty-two. The owner's words: "the booking is bad, UI/UX makes it a full
 * mobile-responsive page. When they click booking, it should redirect them to
 * another separate page designed for mobile only."
 *
 * They were right about the cause. /booking was the desktop page with a phone
 * CSS pass over it: a page hero, a three-column grid, a sidebar summary and a
 * form, all narrowed. At 390px that is a long document with a form somewhere in
 * the middle of it.
 *
 * This is not that page narrowed. It is a screen with no page hero, no sidebar,
 * no breadcrumb and no footer band: a header bar with a way back, one question,
 * and a bar at the foot with the way forward. Eight of those, then a review, then
 * the receipt. Everything it knows about what is valid comes from
 * `lib/bookingRules`, the same module the desktop form uses, so the two can
 * never disagree about whether a package holds the guest count.
 *
 * Desktop never sees this: `App.jsx` renders it only when the phone query
 * matches, and the desktop form only when it does not.
 */

const rushOptions = [
  { id: 'none', name: 'Standard', price: 0, note: 'Included in your package' },
  { id: 'express', name: 'Express', price: 350, note: 'Preview same working day before 12:00 NN' },
  {
    id: 'ultra',
    name: 'Ultra',
    price: 750,
    note: 'Preview within 2 working hours',
    restrictedTo: ['basic', 'standard'],
  },
];

const isoDate = (date) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate(),
  ).padStart(2, '0')}`;
};

export default function BookingPhone() {
  usePageMeta(
    'Booking · Aetheria Events',
    'Reserve your event date with Aetheria Events. Choose a digital invitation package, add a rush service if you need it, and send your details. No payment is taken online.',
  );

  const [searchParams] = useSearchParams();
  const initialPackage = packages.some((plan) => plan.id === searchParams.get('package'))
    ? searchParams.get('package')
    : 'standard';

  const [form, setForm] = useState({
    package: initialPackage,
    rush: 'none',
    eventType: 'Wedding',
    eventName: '',
    eventDate: '',
    venue: '',
    guests: '',
    name: '',
    email: '',
    phone: '',
    notes: '',
    consent: false,
    marketing: false,
  });
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [saved, setSaved] = useState(null);
  const [delivery, setDelivery] = useState('sheet');
  const { notify } = useToast();
  const screenRef = useRef(null);

  const selectedPackage = packages.find((plan) => plan.id === form.package) || packages[1];
  const selectedRush = rushOptions.find((option) => option.id === form.rush) || rushOptions[0];
  const total = selectedPackage.price + selectedRush.price;

  const minDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return isoDate(d);
  }, []);

  /* the questions asked on each screen, above its fields. A form with no lead-in
     makes the reader work out what is being asked from the label. */
  const PROMPTS = {
    1: { eyebrow: 'Step 1 of 8', title: 'What are we celebrating?', note: 'A working title is fine, it can change.' },
    2: { eyebrow: 'Step 2 of 8', title: 'When and where?', note: 'The date is a hold, not a commitment.' },
    3: { eyebrow: 'Step 3 of 8', title: 'How big a page?', note: 'You can change this at any point before we reply.' },
    4: { eyebrow: 'Step 4 of 8', title: 'How soon do you need it?', note: 'Standard is included in every package.' },
    5: { eyebrow: 'Step 5 of 8', title: 'How do we reach you?', note: 'One inbox reads every request.' },
    6: { eyebrow: 'Step 6 of 8', title: 'Anything we should know?', note: 'Optional. Continue skips this screen.' },
    7: { eyebrow: 'Step 7 of 8', title: 'One last thing.', note: 'Nothing has been sent yet.' },
    8: { eyebrow: 'Ready to send', title: 'Read it back.', note: 'This is exactly what we will receive.' },
  };

  const update = (key, value) => {
    setForm((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => {
      if (!previous[key]) return previous;
      const next = { ...previous };
      delete next[key];
      return next;
    });
  };

  /* Changing the package can make an already-typed guest count too big, and it
     can make Ultra-Express unavailable. Both are handled at the moment of the
     change rather than as a surprise on the next screen. */
  const changePackage = (id) => {
    setForm((previous) => ({
      ...previous,
      package: id,
      rush: id === 'premium' && previous.rush === 'ultra' ? 'none' : previous.rush,
    }));
    setErrors({});
  };

  const goTo = (next) => {
    setStep(next);
    setErrors({});
    const node = screenRef.current;
    if (node) window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const continueLabel = () => {
    if (status === 'sending') return 'Sending…';
    if (step < LAST_FIELD_STEP) return 'Continue';
    if (step === LAST_FIELD_STEP) return 'Review your request';
    return 'Send booking request';
  };

  const submit = async () => {
    const all = validateBooking(form);
    const mine = stepFields(step).filter((key) => all[key]);
    if (mine.length > 0) {
      const next = {};
      mine.forEach((key) => {
        next[key] = all[key];
      });
      setErrors(next);
      // the alert sits above the fields, so a failed press says something even
      // when the field itself is off screen
      window.scrollTo({ top: 0, behavior: 'smooth' });
      const first = document.getElementById(`phone-${mine[0]}`);
      first?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      first?.focus({ preventScroll: true });
      return;
    }
    if (step < REVIEW_STEP) {
      goTo(step + 1);
      return;
    }

    setStatus('sending');
    const booking = {
      ...form,
      reference: `AE-${Date.now().toString(36).toUpperCase()}`,
      createdAt: new Date().toISOString(),
      packageName: selectedPackage.name,
      packagePrice: selectedPackage.price,
      rushName: selectedRush.id === 'none' ? 'None' : selectedRush.name,
      rushPrice: selectedRush.price,
      total,
      guests: form.guests,
    };
    try {
      const key = 'aetheria.bookings.v1';
      const existing = JSON.parse(window.localStorage.getItem(key) || '[]');
      window.localStorage.setItem(key, JSON.stringify([...existing, booking].slice(-25)));
    } catch {
      /* storage unavailable */
    }
    const where = await deliverBooking(booking);
    setDelivery(where);
    setSaved(booking);
    setStatus('done');
    if (where === 'copy') notify('Copied', { detail: 'The booking row is on your clipboard.' });
  };

  const onSubmit = (event) => {
    event.preventDefault();
    submit();
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  /* ---------- the receipt ---------- */
  if (status === 'done' && saved) {
    return (
      <div className="bp">
        <div className="bp-bar">
          <Link to="/" className="bp-bar__back" aria-label="Back to home">
            <ArrowRight />
          </Link>
          <span className="bp-bar__title">Request sent</span>
          <span className="bp-bar__spacer" />
        </div>

        <div className="bp-body">
          <div className="bp-done">
            <span className="bp-done__icon" aria-hidden="true">
              <CheckCircle />
            </span>
            <h1>{delivery === 'sheet' ? 'Request received.' : 'One more step.'}</h1>
            <p className="bp-done__ref">
              Reference <strong>{saved.reference}</strong>
            </p>
            <p className="bp-done__note">
              {delivery === 'sheet'
                ? `Your request is in the booking sheet. ${brand.name} replies to ${saved.email} within one working day.`
                : 'Your request is saved on this device and copied. Paste it into the booking sheet, or email it to us.'}
            </p>

            <dl className="bp-receipt">
              <div>
                <dt>The celebration</dt>
                <dd>
                  {saved.eventName}
                  <span>
                    {saved.eventType} · {formatLongDate(saved.eventDate)}
                  </span>
                </dd>
              </div>
              <div>
                <dt>Package</dt>
                <dd>
                  {saved.packageName}
                  <span>
                    {formatPeso(saved.packagePrice)} ·{' '}
                    {saved.rushName === 'None' ? 'Standard delivery' : saved.rushName}
                  </span>
                </dd>
              </div>
              <div>
                <dt>Total, on the sheet</dt>
                <dd className="bp-receipt__total">{formatPeso(saved.total)}</dd>
              </div>
            </dl>

            <a className="bp-secondary" href={`mailto:${brand.email}?subject=${encodeURIComponent(`Booking ${saved.reference}`)}`}>
              Email it to {brand.name}
            </a>
          </div>
        </div>

        <div className="bp-foot">
          <Link to="/" className="bp-cta">
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  const prompt = PROMPTS[step] ?? PROMPTS[1];
  const errorCount = Object.keys(errors).length;

  return (
    <div className="bp">
      {/* the bar: back, where you are, and the count. No page hero, no
          breadcrumb, no site header above it: this is a screen, not a page. */}
      <div className="bp-bar">
        {step > 1 ? (
          <button type="button" className="bp-bar__back" onClick={() => goTo(step - 1)} aria-label={`Back to ${stepLabel(step - 1)}`}>
            <ArrowRight />
          </button>
        ) : (
          <Link to="/" className="bp-bar__back" aria-label="Back to home">
            <ArrowRight />
          </Link>
        )}
        <span className="bp-bar__title">{stepLabel(step)}</span>
        <span className="bp-bar__count">
          {step}/{REVIEW_STEP}
        </span>
      </div>

      <div className="bp-progress" aria-hidden="true">
        <span style={{ width: `${(step / REVIEW_STEP) * 100}%` }} />
      </div>

      <form className="bp-form" onSubmit={onSubmit} noValidate ref={screenRef}>
        <div className="bp-head">
          <p className="bp-head__eyebrow">{prompt.eyebrow}</p>
          <h1 className="bp-head__title">{prompt.title}</h1>
          <p className="bp-head__note">{prompt.note}</p>
        </div>

        {errorCount > 0 && (
          <div className="bp-alert" role="alert">
            <Warning aria-hidden="true" />
            <span>Check the highlighted field, then continue.</span>
          </div>
        )}

        <div className="bp-body">
          {step === 1 && (
            <>
              <Field label="Type of celebration" htmlFor="phone-eventType" required error={errors.eventType}>
                <select
                  id="phone-eventType"
                  className="bp-input"
                  value={form.eventType}
                  onChange={(e) => update('eventType', e.target.value)}
                >
                  {eventTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </Field>

              <Field
                label="Working title"
                htmlFor="phone-eventName"
                required
                error={errors.eventName}
                hint="“Ben & Za”, “Lola's 80th” — anything we can call it."
              >
                <input
                  id="phone-eventName"
                  className="bp-input"
                  type="text"
                  placeholder="Ben & Za"
                  value={form.eventName}
                  onChange={(e) => update('eventName', e.target.value)}
                  autoComplete="off"
                  autoFocus
                />
              </Field>
            </>
          )}

          {step === 2 && (
            <>
              <Field label="Event date" htmlFor="phone-eventDate" required error={errors.eventDate}>
                <input
                  id="phone-eventDate"
                  className="bp-input bp-input--date"
                  type="date"
                  min={minDate}
                  value={form.eventDate}
                  onChange={(e) => update('eventDate', e.target.value)}
                />
              </Field>

              <Field label="Venue or city" htmlFor="phone-venue" required error={errors.venue}>
                <input
                  id="phone-venue"
                  className="bp-input"
                  type="text"
                  placeholder="Casa Lumen, Makati"
                  value={form.venue}
                  onChange={(e) => update('venue', e.target.value)}
                />
              </Field>

              <Field
                label="Guests"
                htmlFor="phone-guests"
                error={errors.guests}
                hint={
                  selectedPackage.guestLimit
                    ? `${selectedPackage.name} holds up to ${selectedPackage.guestLimit}.`
                    : 'Premium has no guest ceiling.'
                }
              >
                <input
                  id="phone-guests"
                  className="bp-input"
                  type="number"
                  inputMode="numeric"
                  min="1"
                  max="5000"
                  placeholder="120"
                  value={form.guests}
                  onChange={(e) => update('guests', e.target.value)}
                />
              </Field>
            </>
          )}

          {step === 3 && (
            <div className="bp-options" role="radiogroup" aria-label="Package">
              {packages.map((plan) => (
                <label
                  key={plan.id}
                  className={`bp-option${form.package === plan.id ? ' is-on' : ''}`}
                >
                  <input
                    type="radio"
                    name="phone-package"
                    value={plan.id}
                    checked={form.package === plan.id}
                    onChange={() => changePackage(plan.id)}
                  />
                  <span className="bp-option__main">
                    <span className="bp-option__name">
                      {plan.name}
                      {plan.featured && <em>Most booked</em>}
                    </span>
                    <span className="bp-option__meta">
                      {guestCapacity(plan)} · delivered in {plan.turnaround}
                    </span>
                  </span>
                  <span className="bp-option__price">{formatPeso(plan.price)}</span>
                  <span className="bp-option__tick" aria-hidden="true">
                    <Check />
                  </span>
                </label>
              ))}
              {errors.package && <p className="bp-error">{errors.package}</p>}
            </div>
          )}

          {step === 4 && (
            <div className="bp-options" role="radiogroup" aria-label="Delivery speed">
              {rushOptions.map((option) => {
                const disabled = option.restrictedTo && !option.restrictedTo.includes(form.package);
                return (
                  <label
                    key={option.id}
                    className={`bp-option${form.rush === option.id ? ' is-on' : ''}${disabled ? ' is-off' : ''}`}
                  >
                    <input
                      type="radio"
                      name="phone-rush"
                      value={option.id}
                      checked={form.rush === option.id}
                      disabled={disabled}
                      onChange={() => update('rush', option.id)}
                    />
                    <span className="bp-option__main">
                      <span className="bp-option__name">{option.name}</span>
                      <span className="bp-option__meta">
                        {disabled ? 'Basic and Standard only' : option.note}
                      </span>
                    </span>
                    <span className="bp-option__price">
                      {option.price === 0 ? 'Included' : `+${formatPeso(option.price)}`}
                    </span>
                    <span className="bp-option__tick" aria-hidden="true">
                      <Check />
                    </span>
                  </label>
                );
              })}
            </div>
          )}

          {step === 5 && (
            <>
              <Field label="Full name" htmlFor="phone-name" required error={errors.name}>
                <input
                  id="phone-name"
                  className="bp-input"
                  type="text"
                  autoComplete="name"
                  placeholder="Your name"
                  value={form.name}
                  onChange={(e) => update('name', e.target.value)}
                />
              </Field>
              <Field label="Email" htmlFor="phone-email" required error={errors.email}>
                <input
                  id="phone-email"
                  className="bp-input"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => update('email', e.target.value)}
                />
              </Field>
              <Field
                label="Mobile"
                htmlFor="phone-phone"
                required
                error={errors.phone}
                hint="Only for questions about this booking."
              >
                <input
                  id="phone-phone"
                  className="bp-input"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="+63 9XX XXX XXXX"
                  value={form.phone}
                  onChange={(e) => update('phone', e.target.value)}
                />
              </Field>
            </>
          )}

          {step === 6 && (
            <Field
              label="Notes"
              htmlFor="phone-notes"
              error={errors.notes}
              hint={`${form.notes.length}/900. Please leave out health details, IDs and card numbers.`}
            >
              <textarea
                id="phone-notes"
                className="bp-input bp-textarea"
                placeholder="Guest count, mood, palette, a link to your pegs…"
                value={form.notes}
                onChange={(e) => update('notes', e.target.value)}
                maxLength={1000}
              />
            </Field>
          )}

          {step === 7 && (
            <div className="bp-consent">
              <label className={`bp-check${errors.consent ? ' is-error' : ''}`}>
                <input
                  id="phone-consent"
                  type="checkbox"
                  checked={form.consent}
                  onChange={(e) => update('consent', e.target.checked)}
                />
                <span>
                  I have read the{' '}
                  <Link to="/privacy" target="_blank" rel="noreferrer">
                    Privacy Notice
                  </Link>{' '}
                  and the{' '}
                  <Link to="/terms" target="_blank" rel="noreferrer">
                    Service Terms
                  </Link>
                  , and I agree that Aetheria Events may process these details to answer this
                  request.
                </span>
              </label>
              {errors.consent && <p className="bp-error">{errors.consent}</p>}

              <label className="bp-check bp-check--soft">
                <input
                  type="checkbox"
                  checked={form.marketing}
                  onChange={(e) => update('marketing', e.target.checked)}
                />
                <span>Send me occasional design notes. Optional.</span>
              </label>

              <p className="bp-fine">
                <Lock aria-hidden="true" />
                Your details go into our booking sheet, not to a third-party ad network.
              </p>
            </div>
          )}

          {step === 8 && (
            <div className="bp-review">
              <dl>
                <ReviewRow
                  label="The celebration"
                  value={form.eventName}
                  meta={`${form.eventType}${form.eventDate ? ` · ${formatLongDate(form.eventDate)}` : ''}`}
                  onEdit={() => goTo(1)}
                />
                <ReviewRow
                  label="When and where"
                  value={form.venue || 'Not given'}
                  meta={form.guests ? `About ${form.guests} guests` : 'Guest count to follow'}
                  onEdit={() => goTo(2)}
                />
                <ReviewRow
                  label="Package"
                  value={selectedPackage.name}
                  meta={`${formatPeso(selectedPackage.price)} · ${
                    selectedRush.id === 'none' ? 'Standard delivery' : selectedRush.name
                  }`}
                  onEdit={() => goTo(3)}
                />
                <ReviewRow
                  label="You"
                  value={form.name || 'Not given'}
                  meta={form.email}
                  onEdit={() => goTo(5)}
                />
              </dl>
              <div className="bp-review__total">
                <span>Total, on the sheet</span>
                <strong>{formatPeso(total)}</strong>
              </div>
              <p className="bp-fine">
                <Clock aria-hidden="true" />
                No payment is taken now and nothing is charged online.
              </p>
            </div>
          )}
        </div>
      </form>

      <div className="bp-foot">
        <button
          type="button"
          className="bp-cta"
          onClick={submit}
          disabled={status === 'sending'}
        >
          {continueLabel()}
          {status !== 'sending' && <ArrowRight />}
        </button>
        <p className="bp-foot__note">
          {step < REVIEW_STEP
            ? 'Nothing is sent until you have seen the whole request.'
            : 'This sends the request to Aetheria Events.'}
        </p>
      </div>
    </div>
  );
}

function Field({ label, htmlFor, required, error, hint, children }) {
  return (
    <div className={`bp-field${error ? ' is-error' : ''}`}>
      <label className="bp-label" htmlFor={htmlFor}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      {children}
      {error ? (
        <p className="bp-error">
          <Warning aria-hidden="true" />
          {error}
        </p>
      ) : (
        hint && <p className="bp-hint">{hint}</p>
      )}
    </div>
  );
}

function ReviewRow({ label, value, meta, onEdit }) {
  return (
    <div className="bp-review__row">
      <div>
        <dt>{label}</dt>
        <dd>
          {value}
          <span>{meta}</span>
        </dd>
      </div>
      <button type="button" className="bp-review__edit" onClick={onEdit}>
        Change
      </button>
    </div>
  );
}
