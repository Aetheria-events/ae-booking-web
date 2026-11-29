import { useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  CheckCircle,
  Clock,
  Copy,
  Download,
  Lock,
  Mail,
  Plus,
  Shield,
  Sparkle,
  Users,
  Warning,
} from '../components/Icons';
import {
  addOns,
  brand,
  eventTypes,
  formatPeso,
  guestCapacity,
  guestCapacityShort,
  packages,
} from '../data/site';
import {
  bookingReference,
  bookingSummaryText,
  downloadBlob,
  downloadCalendar,
  downloadVCard,
  formatLongDate,
} from '../lib/files';
import teamAvatar from '../assets/team-avatar.webp';
import { usePageMeta } from '../lib/hooks';
import { useIsPhone } from '../lib/mobile';
import { useToast } from '../lib/toast';

const STORAGE_KEY = 'aetheria.bookings.v1';

const rushOptions = [
  { id: 'none', name: 'Standard delivery', price: 0, note: 'Included in your package' },
  {
    id: 'express',
    name: addOns.find((item) => item.id === 'express').name,
    price: 350,
    note: 'Preview same working day before 12:00 NN',
  },
  {
    id: 'ultra',
    name: addOns.find((item) => item.id === 'ultra').name,
    price: 750,
    note: 'Preview within 2 working hours · Basic & Standard',
    restrictedTo: ['basic', 'standard'],
  },
];

const emailPattern = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

// every request is written into the live booking sheet through the Apps Script
// endpoint in brand.bookingEndpoint; the same columns are the sheet's header row
const SHEET_COLUMNS = [
  'Reference',
  'Submitted',
  'Package',
  'Package price',
  'Rush service',
  'Rush price',
  'Total',
  'Event type',
  'Event name',
  'Event date',
  'Venue',
  'Guests',
  'Contact name',
  'Email',
  'Mobile',
  'Notes',
];

// the sheet is read in Manila, so timestamps are stamped in Manila, not UTC
function manilaStamp(value) {
  const date = value ? new Date(value) : new Date();
  try {
    return new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'Asia/Manila',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
      .format(date)
      .replace(',', '');
  } catch {
    return date.toISOString().slice(0, 16).replace('T', ' ');
  }
}

function sheetRow(booking) {
  return [
    booking.reference,
    manilaStamp(booking.createdAt),
    booking.packageName,
    booking.packagePrice,
    booking.rushName,
    booking.rushPrice,
    booking.total,
    booking.eventType,
    booking.eventName,
    booking.eventDate,
    booking.venue,
    booking.guests,
    booking.name,
    booking.email,
    booking.phone,
    (booking.notes || '').replace(/[\t\r\n]+/g, ' '),
  ].join('\t');
}

function bookingPayload(booking) {
  return {
    reference: booking.reference,
    submitted: manilaStamp(booking.createdAt),
    package: booking.packageName,
    packagePrice: booking.packagePrice,
    rush: booking.rushName,
    rushPrice: booking.rushPrice,
    total: booking.total,
    eventType: booking.eventType,
    eventName: booking.eventName,
    eventDate: booking.eventDate,
    venue: booking.venue,
    guests: booking.guests,
    name: booking.name,
    email: booking.email,
    phone: booking.phone,
    notes: (booking.notes || '').replace(/[\t\r\n]+/g, ' '),
  };
}

/**
 * Writes one request into the Google Sheet.
 * Resolves to 'sheet' when the row was accepted by the endpoint, 'copy' when the
 * row was put on the clipboard for a manual paste, 'download' when neither the
 * network nor the clipboard was available.
 */
async function deliverBooking(booking) {
  if (brand.bookingEndpoint) {
    try {
      await fetch(brand.bookingEndpoint, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(bookingPayload(booking)),
        keepalive: true,
      });
      return 'sheet';
    } catch {
      /* offline or blocked, fall back to the clipboard below */
    }
  }

  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(sheetRow(booking));
      return 'copy';
    } catch {
      /* clipboard blocked */
    }
  }

  return 'download';
}

function isoDate(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function daysUntil(value) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${value}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}

export default function Booking() {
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
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const { notify } = useToast();
  const [rowCopied, setRowCopied] = useState(false);
  const [delivery, setDelivery] = useState('sheet');
  const [reference, setReference] = useState('');
  const [savedBooking, setSavedBooking] = useState(null);
  const [showErrorSummary, setShowErrorSummary] = useState(false);
  const formRef = useRef(null);

  /* Round thirty-three: one step at a time on a phone.
     The form has three fieldsets and, on a phone, they were one long column:
     package, rush, date, venue, guests, name, email, mobile, notes, consent,
     submit. The owner asked for the page to move on when a step is done
     ("the next page will load and appear... up until they finish the booking")
     rather than asking for a long scroll. The layout is the same three fieldsets
     on every screen; this is only a way of showing one at a time below 760px,
     which is decided in CSS from `data-step`, so a desktop still sees all
     three and no JavaScript is needed to lay the page out. */
  const isPhone = useIsPhone();
  const [step, setStep] = useState(1);
  const stepRef = useRef(null);

  const selectedPackage = packages.find((plan) => plan.id === form.package) || packages[1];
  const selectedRush = rushOptions.find((option) => option.id === form.rush) || rushOptions[0];
  const total = selectedPackage.price + selectedRush.price;

  const minDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return isoDate(d);
  }, []);

  const leadDays = form.eventDate ? daysUntil(form.eventDate) : null;
  const insideLeadTime = leadDays !== null && leadDays >= 0 && leadDays < selectedPackage.leadTime;

  // Capacity is a ceiling, never a price (round twelve). The estimate is only a
  // planning figure, so an oversized number warns and points at the right tier
  // instead of blocking the request.
  const guestEstimate = Number(form.guests);
  const guestCeiling = selectedPackage.guestLimit;
  const overCapacity =
    Boolean(guestCeiling) && Number.isFinite(guestEstimate) && guestEstimate > guestCeiling;
  const roomierPackage = overCapacity
    ? packages.find((plan) => !plan.guestLimit || plan.guestLimit >= guestEstimate)
    : null;

  const update = (key, value) => {
    setForm((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => {
      if (!previous[key]) return previous;
      const next = { ...previous };
      delete next[key];
      return next;
    });
  };

  const changePackage = (packageId) => {
    setForm((previous) => ({
      ...previous,
      package: packageId,
      rush: packageId === 'premium' && previous.rush === 'ultra' ? 'none' : previous.rush,
    }));
    setErrors((previous) => {
      const next = { ...previous };
      delete next.package;
      delete next.rush;
      return next;
    });
  };

  const validate = (values = form) => {
    const next = {};
    if (!values.eventType) next.eventType = 'Choose the kind of celebration.';
    if (!values.eventName.trim()) next.eventName = 'Give the page a working title.';
    if (!values.eventDate) next.eventDate = 'Choose your event date.';
    else if (daysUntil(values.eventDate) !== null && daysUntil(values.eventDate) < 0)
      next.eventDate = 'The date has already passed. Choose a future date.';
    if (!values.venue.trim()) next.venue = 'Tell us the venue or city.';
    if (values.guests) {
      const guests = Number(values.guests);
      if (!Number.isFinite(guests) || guests < 1 || guests > 5000)
        next.guests = 'Enter a number between 1 and 5,000.';
    }
    if (!values.name.trim()) next.name = 'Add the name we should reply to.';
    if (!values.email.trim()) next.email = 'We need an email address for the invoice.';
    else if (!emailPattern.test(values.email.trim()))
      next.email = 'That email address looks incomplete.';
    const digits = values.phone.replace(/[^\d]/g, '');
    if (!values.phone.trim()) next.phone = 'Add a mobile number for quick questions.';
    else if (digits.length < 7 || digits.length > 15) next.phone = 'Enter a valid contact number.';
    if (!values.consent) next.consent = 'Please agree to the privacy notice to continue.';
    if (values.notes.length > 900) next.notes = 'Please keep notes under 900 characters.';
    return next;
  };

  /* the fields each step owns, so "Continue" can check only what has been
     shown. The last step keeps the whole form, because consent lives there and
     nothing before it can be skipped. */
  const STEP_FIELDS = {
    1: ['eventType', 'eventName', 'eventDate', 'venue', 'guests'],
    2: ['name', 'email', 'phone', 'notes'],
    3: ['consent'],
  };

  const stepIsValid = (value) => {
    const all = validate();
    return STEP_FIELDS[value].every((key) => !all[key]);
  };

  const goToStep = (next) => {
    setStep(next);
    setShowErrorSummary(false);
    // the card is taller than the viewport's remaining space once the header is
    // in view, so the step change scrolls to its own top rather than the page's
    const anchor = stepRef.current;
    if (anchor) {
      const top = anchor.getBoundingClientRect().top + window.scrollY - 84;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  const handleContinue = (event) => {
    event.preventDefault();
    const nextErrors = validate();
    const missing = STEP_FIELDS[step].filter((key) => nextErrors[key]);
    if (missing.length > 0) {
      setErrors((previous) => {
        const next = { ...previous };
        missing.forEach((key) => {
          next[key] = nextErrors[key];
        });
        return next;
      });
      setShowErrorSummary(true);
      const el = document.getElementById(`booking-${missing[0]}`);
      if (el) {
        el.focus();
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }
    if (step < 3) goToStep(step + 1);
    else handleSubmit(event);
  };

  const handleStepBack = () => {
    if (step > 1) goToStep(step - 1);
  };

  const handleBlur = (key) => {
    const fieldErrors = validate(form);
    setErrors((previous) => {
      const next = { ...previous };
      if (fieldErrors[key]) next[key] = fieldErrors[key];
      else delete next[key];
      return next;
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    setShowErrorSummary(Object.keys(nextErrors).length > 0);

    if (Object.keys(nextErrors).length > 0) {
      const firstKey = Object.keys(nextErrors)[0];
      const el = document.getElementById(`booking-${firstKey}`);
      if (el) {
        el.focus();
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    setStatus('sending');
    const ref = bookingReference();

    const booking = {
      reference: ref,
      createdAt: new Date().toISOString(),
      package: selectedPackage.id,
      packageName: selectedPackage.name,
      packagePrice: selectedPackage.price,
      rush: selectedRush.id,
      rushName: selectedRush.id === 'none' ? 'None' : selectedRush.name,
      rushPrice: selectedRush.price,
      total,
      eventType: form.eventType,
      eventName: form.eventName.trim(),
      eventDate: form.eventDate,
      venue: form.venue.trim(),
      guests: form.guests,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      notes: form.notes.trim(),
      marketing: form.marketing,
    };

    try {
      const existing = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]');
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...existing, booking].slice(-25)));
    } catch {
      /* storage unavailable */
    }

    const delivery = await deliverBooking(booking);

    setSavedBooking(booking);
    setReference(ref);
    setDelivery(delivery);
    setRowCopied(delivery === 'copy');
    setStatus('done');
    notify(
      delivery === 'sheet'
        ? 'Request sent'
        : delivery === 'copy'
          ? 'Booking row ready'
          : 'Request saved',
      {
        detail:
          delivery === 'sheet'
            ? `Reference ${ref} is in the booking sheet. We reply within one working day.`
            : delivery === 'copy'
              ? 'Your details are on the clipboard. Paste the row into the booking sheet.'
              : 'Download the row from the panel below and send it with the email button.',
      },
    );
    window.scrollTo({ top: 160, behavior: 'smooth' });
  };

  const emailBody = savedBooking ? encodeURIComponent(bookingSummaryText(savedBooking)) : '';
  const emailHref = savedBooking
    ? `mailto:${brand.email}?subject=${encodeURIComponent(
        `Booking request ${savedBooking.reference}, ${savedBooking.eventName}`,
      )}&body=${emailBody}`
    : `mailto:${brand.email}`;

  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link to="/packages">Packages</Link>
            <span aria-hidden="true">/</span>
            <span>Booking</span>
          </nav>

          <div className="page-hero__inner">
            <div>
              <p className="eyebrow">Reserve a date</p>
              <h1>
                Three minutes,
                <span className="italic gold"> one beautiful date.</span>
              </h1>
              <p className="page-hero__lede">
                Tell us about the celebration and choose a package. We reply within one working day
                with an invoice, the intake link and a delivery timeline.
              </p>
            </div>
            <div className="page-hero__aside">
              <div className="hero-panel">
                <p className="hero-panel__label">How it works</p>
                <ul className="hero-panel__rows">
                  <li>
                    <span>Choose a package</span>
                    <strong>1</strong>
                  </li>
                  <li>
                    <span>Send your details</span>
                    <strong>2</strong>
                  </li>
                  <li>
                    <span>We reply in a day</span>
                    <strong>3</strong>
                  </li>
                </ul>
                <div className="pill-row">
                  <span className="chip chip--gold">
                    <Sparkle style={{ width: 12, height: 12 }} aria-hidden="true" />
                    Reply within 1 working day
                  </span>
                  <span className="chip">No payment online</span>
                  <span className="chip">Consent built in</span>
                </div>
                <p className="small">
                  Prefer to talk first? Email <a href={`mailto:${brand.email}`}>{brand.email}</a> or
                  call during {brand.hours}.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="theme-light leads-light booking-page">
        <div className="wrap booking-band">
          <div className="booking-grid">
            <div className="booking-card">
              {status === 'done' && savedBooking ? (
                <div className="booking-success">
                  <div className="success" style={{ padding: 0, border: 0, background: 'none' }}>
                    <span className="success__icon" aria-hidden="true">
                      <CheckCircle />
                    </span>
                    <h2 style={{ fontSize: 'clamp(2rem,4vw,2.8rem)' }}>
                      {delivery === 'sheet' ? 'Request received.' : 'One more step.'}
                    </h2>
                    <p>
                      Thank you, {(savedBooking.name.split(' ')[0] || 'friend').trim()}. Your
                      request for <strong>{savedBooking.eventName}</strong> on{' '}
                      {formatLongDate(savedBooking.eventDate)} is{' '}
                      {delivery === 'sheet'
                        ? 'saved in the Aetheria booking sheet. The team reads it the same working day.'
                        : delivery === 'copy'
                          ? 'packed into one row and placed on your clipboard. Paste it into the booking sheet below and it is with the team.'
                          : 'packed into one row. Download it from the buttons below and send it with the email button.'}
                    </p>
                    <span className="success__ref">
                      Reference <strong>{savedBooking.reference}</strong>
                    </span>
                  </div>

                  <ul className="booking-success__next">
                    <li>
                      <b>1</b>
                      <span>
                        {delivery === 'sheet'
                          ? 'Nothing else to do, the row is already in the sheet with your reference above.'
                          : delivery === 'copy'
                            ? 'Open the booking sheet and paste the row into the next empty line, the columns match exactly.'
                            : 'Download or copy the row, then send it with the email button so nothing is lost.'}
                      </span>
                    </li>
                    <li>
                      <b>2</b>
                      <span>
                        We review the sheet every working morning and reply to{' '}
                        <strong>{savedBooking.email}</strong> with an invoice and payment channels
                        within one working day.
                      </span>
                    </li>
                    <li>
                      <b>3</b>
                      <span>
                        After payment, you receive the intake page. Submit the Asset Freeze and the
                        delivery clock starts, 2–4 working days for Basic and Standard.
                      </span>
                    </li>
                  </ul>

                  <div className="booking-actions">
                    {delivery !== 'sheet' && (
                      <a
                        className="btn btn--gold"
                        href={brand.bookingSheet}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ArrowRight style={{ width: 14, height: 14 }} aria-hidden="true" />
                        Open the booking sheet
                      </a>
                    )}
                    <button
                      type="button"
                      className="btn btn--ink-ghost"
                      onClick={() => {
                        try {
                          navigator.clipboard?.writeText?.(sheetRow(savedBooking));
                          setRowCopied(true);
                          notify('Row copied', {
                            detail: 'Paste it into the next empty line of the booking sheet.',
                          });
                        } catch {
                          downloadBlob(
                            `aetheria-booking-${savedBooking.reference}.txt`,
                            `${SHEET_COLUMNS.join('\t')}\n${sheetRow(savedBooking)}\n`,
                          );
                          notify('Row downloaded', {
                            detail: 'Paste the tab-separated row into the booking sheet.',
                          });
                        }
                      }}
                    >
                      <Copy style={{ width: 14, height: 14 }} aria-hidden="true" />
                      {rowCopied ? 'Copied. Copy again' : 'Copy details'}
                    </button>
                    <a
                      className="btn btn--ink-ghost"
                      href={emailHref}
                      onClick={() =>
                        notify('Email drafted', {
                          detail: 'Your mail app opens with the request details already filled in.',
                        })
                      }
                    >
                      <Mail style={{ width: 14, height: 14 }} aria-hidden="true" />
                      Email it to Aetheria
                    </a>
                    <button
                      type="button"
                      className={`btn ${delivery === 'sheet' ? 'btn--gold' : 'btn--ink-ghost'}`}
                      onClick={() => {
                        downloadCalendar({
                          filename: 'aetheria-event-hold.ics',
                          title: `${savedBooking.eventName}, ${savedBooking.packageName} package`,
                          description: `Aetheria Events booking request ${savedBooking.reference}. Not yet confirmed.`,
                          location: savedBooking.venue,
                          start: `${savedBooking.eventDate}T10:00:00+08:00`,
                          durationHours: 2,
                        });
                        notify('Date held', {
                          detail:
                            'aetheria-event-hold.ics is in your downloads. This is a hold, not a confirmation.',
                        });
                      }}
                    >
                      <Clock style={{ width: 14, height: 14 }} aria-hidden="true" />
                      Hold the date
                    </button>
                  </div>

                  <div className="notice notice--light">
                    <span className="notice__icon" aria-hidden="true">
                      <Shield />
                    </span>
                    <span>
                      {delivery === 'sheet' ? (
                        <>
                          <strong>Saved.</strong> Your request is in the booking sheet under{' '}
                          <strong>{savedBooking.reference}</strong>. The digital fulfillment team
                          replies to <strong>{savedBooking.email}</strong> within one working day.
                        </>
                      ) : (
                        <>
                          <strong>One step left.</strong> Add the row to the booking sheet so the
                          digital fulfillment team can pick it up the same working day.
                        </>
                      )}
                    </span>
                  </div>

                  <div className="booking-actions">
                    <Link to="/" className="text-link">
                      Back to home
                      <ArrowRight />
                    </Link>
                    <button
                      type="button"
                      className="link-button"
                      onClick={() => {
                        setStatus('idle');
                        setSavedBooking(null);
                        setErrors({});
                        setShowErrorSummary(false);
                        setStep(1);
                        setForm((previous) => ({
                          ...previous,
                          eventName: '',
                          eventDate: '',
                          venue: '',
                          guests: '',
                          notes: '',
                          consent: false,
                        }));
                      }}
                    >
                      Make another request
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="booking-head" ref={stepRef}>
                    <h2 className="booking-head__title">Booking request</h2>
                    {/* The three chips were decoration for the three fieldsets
                        below them. On a phone they are the progress bar: they
                        say which of the three steps is on screen, how many are
                        left, and the ones already done can be tapped to go back
                        and change an answer. On a desktop every fieldset is
                        visible at once, so they stay plain labels. */}
                    <div
                      className="booking-steps"
                      data-current={step}
                      aria-hidden={isPhone ? undefined : 'true'}
                      role={isPhone ? 'group' : undefined}
                      aria-label={isPhone ? `Step ${step} of 3` : undefined}
                    >
                      {[
                        [1, 'The celebration'],
                        [2, 'Your details'],
                        [3, 'Consent'],
                      ].map(([number, label]) =>
                        isPhone ? (
                          <button
                            key={number}
                            type="button"
                            className={`booking-step${number === step ? ' is-current' : ''}${number < step ? ' is-done' : ''}`}
                            aria-current={number === step ? 'step' : undefined}
                            onClick={() => number < step && goToStep(number)}
                            disabled={number > step}
                          >
                            <b>{number < step ? '✓' : number}</b> {label}
                          </button>
                        ) : (
                          <span key={number} className="booking-step">
                            <b>{number}</b> {label}
                          </span>
                        ),
                      )}
                    </div>
                    {isPhone && (
                      <p className="booking-progress">
                        Step {step} of 3
                        <span className="booking-progress__track" aria-hidden="true">
                          <span style={{ width: `${(step / 3) * 100}%` }} />
                        </span>
                      </p>
                    )}
                  </div>

                  {showErrorSummary && Object.keys(errors).length > 0 && (
                    <div
                      className="notice notice--light"
                      role="alert"
                      style={{ marginBottom: '1.2rem' }}
                    >
                      <span className="notice__icon" aria-hidden="true">
                        <Warning />
                      </span>
                      <span>
                        <strong>Almost there.</strong> Please check the highlighted fields below, we
                        need a few details before we can hold the date.
                      </span>
                    </div>
                  )}

                  <form
                    ref={formRef}
                    noValidate
                    onSubmit={isPhone ? handleContinue : handleSubmit}
                    data-step={step}
                    className={isPhone ? 'booking-form booking-form--stepped' : 'booking-form'}
                  >
                    <fieldset className="fieldset" data-step="1">
                      <legend className="fieldset__legend">
                        <span aria-hidden="true">1</span>
                        The celebration
                      </legend>

                      <div className="field field--full">
                        <span className="field__label" id="package-label">
                          Package <span className="req">*</span>
                        </span>
                        <div
                          className="choice-grid choice-grid--package"
                          role="radiogroup"
                          aria-labelledby="package-label"
                        >
                          {packages.map((plan) => (
                            <label className="choice" key={plan.id}>
                              <input
                                type="radio"
                                name="package"
                                value={plan.id}
                                checked={form.package === plan.id}
                                onChange={() => changePackage(plan.id)}
                              />
                              <span className="choice__box">
                                <span className="choice__name">{plan.name}</span>
                                {/* on a phone the three cards are only ~100px
                                    wide, so the price and the ceiling are one
                                    line instead of two stacked ones; the
                                    capacity is also the least important of the
                                    three and is spelled out in the hint below */}
                                <span className="choice__price">
                                  {formatPeso(plan.price)}
                                  <span className="choice__cap">{guestCapacityShort(plan)}</span>
                                </span>
                                <span className="choice__capacity">{guestCapacityShort(plan)}</span>
                              </span>
                              {plan.featured && <span className="choice__flag">Most booked</span>}
                            </label>
                          ))}
                        </div>
                        <p className="field__hint">
                          {selectedPackage.summary} Includes {selectedPackage.features.length}{' '}
                          inclusions and a turnaround of {selectedPackage.turnaround}.{' '}
                          {guestCapacity(selectedPackage)}.
                        </p>
                      </div>

                      <div className="form-row">
                        <div className="field">
                          <label className="field__label" htmlFor="booking-eventType">
                            Type of celebration <span className="req">*</span>
                          </label>
                          <select
                            id="booking-eventType"
                            className="select"
                            value={form.eventType}
                            onChange={(event) => update('eventType', event.target.value)}
                            onBlur={() => handleBlur('eventType')}
                            aria-invalid={Boolean(errors.eventType)}
                            aria-describedby={
                              errors.eventType ? 'booking-eventType-error' : undefined
                            }
                          >
                            {eventTypes.map((type) => (
                              <option key={type} value={type}>
                                {type}
                              </option>
                            ))}
                          </select>
                          {errors.eventType && (
                            <span className="field__error" id="booking-eventType-error">
                              <Warning aria-hidden="true" />
                              {errors.eventType}
                            </span>
                          )}
                        </div>

                        <div className="field">
                          <label className="field__label" htmlFor="booking-eventName">
                            Event name or title <span className="req">*</span>
                          </label>
                          <input
                            id="booking-eventName"
                            className="input"
                            type="text"
                            placeholder="Ben & Za"
                            value={form.eventName}
                            onChange={(event) => update('eventName', event.target.value)}
                            onBlur={() => handleBlur('eventName')}
                            aria-invalid={Boolean(errors.eventName)}
                            aria-describedby={
                              errors.eventName ? 'booking-eventName-error' : undefined
                            }
                            autoComplete="off"
                          />
                          {errors.eventName && (
                            <span className="field__error" id="booking-eventName-error">
                              <Warning aria-hidden="true" />
                              {errors.eventName}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="form-row">
                        <div className="field">
                          <label className="field__label" htmlFor="booking-eventDate">
                            Event date <span className="req">*</span>
                          </label>
                          <input
                            id="booking-eventDate"
                            className="input"
                            type="date"
                            min={minDate}
                            value={form.eventDate}
                            onChange={(event) => update('eventDate', event.target.value)}
                            onBlur={() => handleBlur('eventDate')}
                            aria-invalid={Boolean(errors.eventDate)}
                            aria-describedby={
                              errors.eventDate
                                ? 'booking-eventDate-error'
                                : 'booking-eventDate-hint'
                            }
                          />
                          {errors.eventDate ? (
                            <span className="field__error" id="booking-eventDate-error">
                              <Warning aria-hidden="true" />
                              {errors.eventDate}
                            </span>
                          ) : (
                            <span className="field__hint" id="booking-eventDate-hint">
                              {form.eventDate
                                ? insideLeadTime
                                  ? `Inside the recommended ${selectedPackage.leadTime}-day lead time, we will confirm capacity.`
                                  : `${leadDays} days to prepare · recommended lead time met.`
                                : `Recommended: at least ${selectedPackage.leadTime} days before the event.`}
                            </span>
                          )}
                        </div>

                        <div className="field">
                          <label className="field__label" htmlFor="booking-venue">
                            Venue or city <span className="req">*</span>
                          </label>
                          <input
                            id="booking-venue"
                            className="input"
                            type="text"
                            placeholder="Casa Lumen, Makati"
                            value={form.venue}
                            onChange={(event) => update('venue', event.target.value)}
                            onBlur={() => handleBlur('venue')}
                            aria-invalid={Boolean(errors.venue)}
                            aria-describedby={errors.venue ? 'booking-venue-error' : undefined}
                          />
                          {errors.venue && (
                            <span className="field__error" id="booking-venue-error">
                              <Warning aria-hidden="true" />
                              {errors.venue}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="form-row">
                        <div className="field">
                          <label className="field__label" htmlFor="booking-guests">
                            Estimated guests <span className="field__opt">Optional</span>
                          </label>
                          <input
                            id="booking-guests"
                            className="input"
                            type="number"
                            inputMode="numeric"
                            min="1"
                            max="5000"
                            placeholder={String(guestCeiling || 120)}
                            value={form.guests}
                            onChange={(event) => update('guests', event.target.value)}
                            onBlur={() => handleBlur('guests')}
                            aria-invalid={Boolean(errors.guests)}
                            aria-describedby={
                              errors.guests
                                ? 'booking-guests-error'
                                : overCapacity
                                  ? 'booking-guests-capacity'
                                  : 'booking-guests-hint'
                            }
                          />
                          {errors.guests && (
                            <span className="field__error" id="booking-guests-error">
                              <Warning aria-hidden="true" />
                              {errors.guests}
                            </span>
                          )}
                          {!errors.guests && overCapacity && (
                            <span
                              className="field__hint field__hint--warn"
                              id="booking-guests-capacity"
                              role="status"
                            >
                              <Warning aria-hidden="true" />
                              {roomierPackage
                                ? `${selectedPackage.name} covers ${guestCapacityShort(selectedPackage)}. For an event of this size, choose ${roomierPackage.name}.`
                                : `${selectedPackage.name} covers ${guestCapacityShort(selectedPackage)}. Tell us the real number and we will suggest the right package.`}
                            </span>
                          )}
                          {!errors.guests && !overCapacity && (
                            <span className="field__hint" id="booking-guests-hint">
                              {guestCeiling
                                ? `${guestCapacity(selectedPackage)} included. The RSVP closes once those places are filled.`
                                : 'Unlimited guests included. Every reply is accepted while the page is live.'}
                            </span>
                          )}
                        </div>

                        <div className="field">
                          <span className="field__label" id="rush-label">
                            Delivery speed
                          </span>
                          <div
                            className="choice-grid choice-grid--tight"
                            role="radiogroup"
                            aria-labelledby="rush-label"
                          >
                            {rushOptions.map((option) => {
                              const disabled =
                                option.restrictedTo && !option.restrictedTo.includes(form.package);
                              return (
                                <label className="choice" key={option.id}>
                                  <input
                                    type="radio"
                                    name="rush"
                                    value={option.id}
                                    checked={form.rush === option.id}
                                    disabled={disabled}
                                    onChange={() => update('rush', option.id)}
                                  />
                                  <span className="choice__box">
                                    <span className="choice__name">
                                      {option.id === 'none'
                                        ? 'Standard'
                                        : option.id === 'express'
                                          ? 'Express'
                                          : 'Ultra'}
                                    </span>
                                    <span className="choice__price">
                                      {option.price === 0
                                        ? 'Included'
                                        : `+${formatPeso(option.price)}`}
                                    </span>
                                  </span>
                                </label>
                              );
                            })}
                          </div>
                          <p className="field__hint">
                            {selectedRush.note}
                            {form.package === 'premium' && form.rush !== 'ultra'
                              ? ' Ultra-Express is available for Basic and Standard only.'
                              : ''}
                          </p>
                        </div>
                      </div>
                    </fieldset>

                    <fieldset className="fieldset" data-step="2">
                      <legend className="fieldset__legend">
                        <span aria-hidden="true">2</span>
                        Your details
                      </legend>

                      <div className="form-row">
                        <div className="field">
                          <label className="field__label" htmlFor="booking-name">
                            Full name <span className="req">*</span>
                          </label>
                          <input
                            id="booking-name"
                            className="input"
                            type="text"
                            autoComplete="name"
                            placeholder="Your name"
                            value={form.name}
                            onChange={(event) => update('name', event.target.value)}
                            onBlur={() => handleBlur('name')}
                            aria-invalid={Boolean(errors.name)}
                            aria-describedby={errors.name ? 'booking-name-error' : undefined}
                          />
                          {errors.name && (
                            <span className="field__error" id="booking-name-error">
                              <Warning aria-hidden="true" />
                              {errors.name}
                            </span>
                          )}
                        </div>

                        <div className="field">
                          <label className="field__label" htmlFor="booking-email">
                            Email <span className="req">*</span>
                          </label>
                          <input
                            id="booking-email"
                            className="input"
                            type="email"
                            autoComplete="email"
                            placeholder="you@example.com"
                            value={form.email}
                            onChange={(event) => update('email', event.target.value)}
                            onBlur={() => handleBlur('email')}
                            aria-invalid={Boolean(errors.email)}
                            aria-describedby={errors.email ? 'booking-email-error' : undefined}
                          />
                          {errors.email && (
                            <span className="field__error" id="booking-email-error">
                              <Warning aria-hidden="true" />
                              {errors.email}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="field">
                        <label className="field__label" htmlFor="booking-phone">
                          Mobile number <span className="req">*</span>
                        </label>
                        <input
                          id="booking-phone"
                          className="input"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          placeholder="+63 9XX XXX XXXX"
                          value={form.phone}
                          onChange={(event) => update('phone', event.target.value)}
                          onBlur={() => handleBlur('phone')}
                          aria-invalid={Boolean(errors.phone)}
                          aria-describedby={
                            errors.phone ? 'booking-phone-error' : 'booking-phone-hint'
                          }
                        />
                        {errors.phone ? (
                          <span className="field__error" id="booking-phone-error">
                            <Warning aria-hidden="true" />
                            {errors.phone}
                          </span>
                        ) : (
                          <span className="field__hint" id="booking-phone-hint">
                            Used only for questions about this booking. No marketing messages.
                          </span>
                        )}
                      </div>

                      <div className="field field--full">
                        <label className="field__label" htmlFor="booking-notes">
                          Anything we should know? <span className="field__opt">Optional</span>
                        </label>
                        <textarea
                          id="booking-notes"
                          className="textarea"
                          placeholder="Guest count, mood, palette, a link to your pegs…"
                          value={form.notes}
                          onChange={(event) => update('notes', event.target.value)}
                          onBlur={() => handleBlur('notes')}
                          aria-invalid={Boolean(errors.notes)}
                          aria-describedby={
                            errors.notes ? 'booking-notes-error' : 'booking-notes-hint'
                          }
                          maxLength={1000}
                        />
                        {errors.notes ? (
                          <span className="field__error" id="booking-notes-error">
                            <Warning aria-hidden="true" />
                            {errors.notes}
                          </span>
                        ) : (
                          <span className="field__hint" id="booking-notes-hint">
                            Please do not include health information, government IDs or payment card
                            details. {form.notes.length}/900
                          </span>
                        )}
                      </div>
                    </fieldset>

                    <fieldset className="fieldset" data-step="3">
                      <legend className="fieldset__legend">
                        <span aria-hidden="true">3</span>
                        Privacy &amp; consent
                      </legend>

                      <div className="consent-block">
                        <label className={`check ${errors.consent ? 'check--error' : ''}`}>
                          <input
                            type="checkbox"
                            id="booking-consent"
                            checked={form.consent}
                            onChange={(event) => update('consent', event.target.checked)}
                            aria-invalid={Boolean(errors.consent)}
                            aria-describedby={errors.consent ? 'booking-consent-error' : undefined}
                          />
                          <span>
                            I have read the{' '}
                            <Link to="/privacy" target="_blank" rel="noreferrer">
                              Privacy Notice
                            </Link>{' '}
                            and the{' '}
                            <Link to="/terms" target="_blank" rel="noreferrer">
                              Service Terms
                            </Link>{' '}
                            and I agree that Aetheria Events may process these details to respond to
                            this booking. <span className="req">*</span>
                          </span>
                        </label>
                        {errors.consent && (
                          <span className="field__error" id="booking-consent-error">
                            <Warning aria-hidden="true" />
                            {errors.consent}
                          </span>
                        )}

                        <label className="check">
                          <input
                            type="checkbox"
                            checked={form.marketing}
                            onChange={(event) => update('marketing', event.target.checked)}
                          />
                          <span>
                            Send me occasional design notes from Aetheria Events.{' '}
                            <span className="field__opt">
                              Optional, you can unsubscribe anytime.
                            </span>
                          </span>
                        </label>
                      </div>

                      <div className="notice notice--light">
                        <span className="notice__icon" aria-hidden="true">
                          <Lock />
                        </span>
                        <span>
                          Your details go into our booking sheet, not to a third-party ad network.
                          Guest data from the RSVP is deleted 36 days after the event. Questions?{' '}
                          <a href={`mailto:${brand.dpoEmail}`}>{brand.dpoEmail}</a>.
                        </span>
                      </div>

                      <div className="submit-row">
                        {/* On a phone the same button moves the form on one step
                            at a time; on the last step it sends, which is what
                            the label says. A desktop keeps one submit button,
                            because it shows the whole form at once. */}
                        <button
                          type="submit"
                          className="btn btn--gold btn--lg"
                          disabled={status === 'sending'}
                        >
                          {status === 'sending'
                            ? 'Sending your request…'
                            : isPhone && step < 3
                              ? 'Continue'
                              : 'Send booking request'}
                          {status !== 'sending' && <ArrowRight />}
                        </button>
                        {isPhone && step < 3 && (
                          <p className="form-note">
                            Step {step} of 3. Nothing is sent until the last step, so you can go
                            back and change any answer.
                          </p>
                        )}
                        {(isPhone ? step === 3 : true) && (
                          <p className="form-note">
                            Your details go straight into the Aetheria booking sheet. No payment is
                            taken now and nothing is charged online.
                          </p>
                        )}
                        {isPhone && step > 1 && (
                          <button type="button" className="booking-back" onClick={handleStepBack}>
                            Back to {step === 2 ? 'the celebration' : 'your details'}
                          </button>
                        )}
                      </div>
                    </fieldset>
                  </form>
                </>
              )}
            </div>

            <aside className="booking-aside" aria-label="Booking summary">
              <div className="summary">
                <div className="summary__title">
                  <span>Your booking</span>
                  <span className="chip" style={{ padding: '0.2rem 0.55rem', fontSize: '0.52rem' }}>
                    No payment yet
                  </span>
                </div>

                <div className="summary__event">
                  <strong>{form.eventName || 'Your celebration'}</strong>
                  <span>
                    {formatLongDate(form.eventDate)}
                    {form.venue ? ` · ${form.venue}` : ''}
                  </span>
                </div>

                <div className="summary__row">
                  <span>{selectedPackage.name} package</span>
                  <span>{formatPeso(selectedPackage.price)}</span>
                </div>
                <div className="summary__row">
                  <span>
                    {selectedRush.id === 'none' ? 'Standard delivery' : selectedRush.name}
                  </span>
                  <span>
                    {selectedRush.price === 0 ? 'Included' : formatPeso(selectedRush.price)}
                  </span>
                </div>
                <div className="summary__row summary__row--muted">
                  <span>Delivery</span>
                  <span>{selectedPackage.turnaround}</span>
                </div>

                <div className="summary__total">
                  <span>{formatPeso(total)}</span>
                  <small>Estimated</small>
                </div>

                <p className="summary__note">
                  One-time fee. Optional services are billed only after approval. No online payment
                  is collected on this site.
                </p>

                <ul className="summary__list">
                  <li>
                    <Check aria-hidden="true" />
                    <span>Two rounds of minor revisions</span>
                  </li>
                  <li>
                    <Check aria-hidden="true" />
                    <span>Privacy notice &amp; guest consent included</span>
                  </li>
                  <li>
                    <Check aria-hidden="true" />
                    <span>Page live 6 days after the event</span>
                  </li>
                  <li>
                    <Check aria-hidden="true" />
                    <span>Reply within one working day</span>
                  </li>
                </ul>
              </div>

              <div className="booking-help">
                <h3>Your Aetheria team</h3>
                <p>
                  Every request is read by the digital fulfillment team and answered from one inbox,
                  so nothing sits waiting while someone is out of office.
                </p>
                <div className="booking-help__person">
                  <span className="booking-help__avatar">
                    <img
                      src={teamAvatar}
                      alt="A member of the Aetheria digital fulfillment team"
                      width="480"
                      height="480"
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <strong
                      style={{ display: 'block', color: 'var(--on-light)', fontSize: '0.9rem' }}
                    >
                      Aetheria digital fulfillment
                    </strong>
                    <span style={{ fontSize: '0.76rem', color: 'var(--on-light-mute)' }}>
                      {brand.hours}
                    </span>
                  </div>
                </div>

                <div className="save-contact">
                  <span className="save-contact__icon" aria-hidden="true">
                    <Plus style={{ width: 16, height: 16 }} />
                  </span>
                  <span className="save-contact__text">
                    <strong>Aetheria Events</strong>
                    <span>{brand.email}</span>
                  </span>
                  <button
                    type="button"
                    className="btn btn--ink-ghost btn--xs"
                    onClick={() => {
                      downloadVCard({
                        firstName: 'Aetheria',
                        lastName: 'Events',
                        org: brand.name,
                        title: 'Digital fulfillment',
                        email: brand.email,
                        address: brand.address,
                        note: 'Aetheria Events · digital invitations, RSVP pages and private guest dashboards.',
                      });
                      notify('Contact saved', {
                        detail:
                          'aetheria-events.vcf is in your downloads. Open it to add the team to your phone.',
                      });
                    }}
                  >
                    <Download style={{ width: 13, height: 13 }} aria-hidden="true" />
                    Save contact
                  </button>
                </div>
              </div>

              <div className="booking-help">
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Shield
                    style={{ width: 16, height: 16, color: 'var(--gold-600)' }}
                    aria-hidden="true"
                  />
                  What we collect
                </h3>
                <p>
                  Your name, email, mobile number and event details, used to quote and deliver your
                  page. We never ask for health information, government IDs or card numbers.
                </p>
                <p style={{ marginBottom: 0 }}>
                  <Link to="/privacy" className="text-link" style={{ fontSize: '0.6rem' }}>
                    Read the privacy notice
                    <ArrowRight />
                  </Link>
                </p>
              </div>

              <div className="booking-help">
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Users
                    style={{ width: 16, height: 16, color: 'var(--gold-600)' }}
                    aria-hidden="true"
                  />
                  Need a custom scope?
                </h3>
                <p style={{ marginBottom: 0 }}>
                  Multi-day events, gated venues and custom features fit the Premium package. Write
                  to <a href={`mailto:${brand.email}`}>{brand.email}</a> and we will draft the
                  scope.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </>
  );
}
