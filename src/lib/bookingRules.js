import { packages } from '../data/site';

/**
 * The booking form's rules, in one place.
 *
 * Round forty-two. The phone booking screen is its own component now (a full
 * screen with its own chrome, because the owner asked for it to stop feeling
 * like the responsive page squeezed into a phone). Two forms that each carry
 * their own copy of "what counts as valid" is how a package that holds 100
 * guests gets a request for 250 through one of them. So the steps, the field
 * list and the validation live here, and both screens import them.
 */

export const emailPattern = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

export const phoneDigits = (value) => String(value ?? '').replace(/[^\d]/g, '');

/* One decision per screen, in the order a person decides. `fields` is what the
   screen's Continue checks, so nobody is stopped for a box they have not been
   shown; `optional` screens can be passed with the button. */
export const STEPS = [
  { n: 1, label: 'The celebration', fields: ['eventType', 'eventName'] },
  { n: 2, label: 'When and where', fields: ['eventDate', 'venue', 'guests'] },
  { n: 3, label: 'Your package', fields: ['package'] },
  { n: 4, label: 'How soon', fields: ['rush'] },
  { n: 5, label: 'Your details', fields: ['name', 'email', 'phone'] },
  { n: 6, label: 'Anything else', fields: ['notes'], optional: true },
  { n: 7, label: 'Consent', fields: ['consent'] },
  { n: 8, label: 'Review', fields: [], review: true },
];

export const LAST_FIELD_STEP = 7;
export const REVIEW_STEP = 8;
export const stepLabel = (n) => STEPS.find((item) => item.n === n)?.label ?? '';
export const stepFields = (n) => STEPS.find((item) => item.n === n)?.fields ?? [];

/* A capacity ceiling is a rule, not a warning (round forty-two). The owner tried
   Basic with 250 guests and the form let it through; a ceiling a warning can
   talk its way past is not a ceiling. */
export function capacityError(values) {
  const plan = packages.find((item) => item.id === values.package) || packages[0];
  const count = Number(values.guests);
  if (!plan?.guestLimit) return null;
  if (!values.guests || !Number.isFinite(count)) return null;
  if (count <= plan.guestLimit) return null;
  const roomier = packages.find((item) => !item.guestLimit || item.guestLimit >= count);
  return roomier
    ? `${plan.name} holds up to ${plan.guestLimit} guests. For ${count}, choose ${roomier.name}.`
    : `${plan.name} holds up to ${plan.guestLimit} guests. Tell us how you would like to handle ${count}.`;
}

/* `daysUntil` as the page has always computed it: whole days from today. */
export function daysUntil(iso) {
  if (!iso) return null;
  const target = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((target - today) / 86400000);
}

export function validateBooking(values) {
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
    else {
      const capacity = capacityError(values);
      if (capacity) next.guests = capacity;
    }
  }
  if (!values.name.trim()) next.name = 'Add the name we should reply to.';
  if (!values.email.trim()) next.email = 'We need an email address for the invoice.';
  else if (!emailPattern.test(values.email.trim()))
    next.email = 'That email address looks incomplete.';
  const digits = phoneDigits(values.phone);
  if (!values.phone.trim()) next.phone = 'Add a mobile number for quick questions.';
  else if (digits.length < 7 || digits.length > 15) next.phone = 'Enter a valid contact number.';
  if (!values.consent) next.consent = 'Please agree to the privacy notice to continue.';
  if (values.notes.length > 900) next.notes = 'Please keep notes under 900 characters.';
  return next;
}
