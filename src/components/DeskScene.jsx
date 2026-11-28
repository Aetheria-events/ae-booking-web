import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Clock, Sparkle, Star, Users, Warning } from './Icons';
import { brand } from '../data/site';

/**
 * The desk, drawn rather than photographed.
 *
 * Round twenty-nine. The owner's brief: replace the letterpress band with an
 * illustrated desk — a laptop on a table, sticky notes, a sheet of paper, a pen,
 * a photograph and a lamp — where each object carries a plus button, and
 * clicking one opens a card about that part of the work. The lamp is the site's
 * theme switch: on, the page is light; off, the whole page goes dark.
 *
 * Why it is drawn in SVG and not made of photographs:
 *
 * - There is no photograph of a desk with a laptop, notes, a sheet, a pen, a
 *   print and a lamp in this repository, and generating one would mean a bitmap
 *   with six invisible hotspots guessed at coordinates that break at every
 *   width. A drawing keeps its hotspots attached to the objects they belong to,
 *   at any size, and costs 4 KB instead of 400.
 * - The objects are the same shapes at 320px and at 1400px, so the plus buttons
 *   stay on the things they label.
 *
 * The drawing animates on its own: the lamp pools light, the steam off the mug
 * drifts, the sticky notes breathe, and the laptop screen cycles. Everything
 * stops under `prefers-reduced-motion`.
 *
 * The lamp is the only thing that changes state the whole page can see, so it
 * sets `data-theme="dark"` on `<html>` and remembers the choice. The rest is
 * component state.
 */

const NOTES = [
  {
    id: 'screen',
    plus: { x: 34, y: 30 },
    card: { x: 6, y: 4 },
    icon: Sparkle,
    kicker: 'The page itself',
    title: 'The screen is the invitation',
    body: 'Every page is composed for one celebration: palette, type, the order of the details, and the small motion that makes a link feel like an invitation. Nothing is lifted from a template gallery.',
    facts: ['Palette and type chosen per event', 'Composed around your date and venue', 'Two revision rounds in every package'],
    to: '/packages',
    cta: 'See what is included',
  },
  {
    id: 'notes',
    plus: { x: 69, y: 34 },
    card: { x: 46, y: 6 },
    icon: Check,
    kicker: 'Your notes',
    title: 'The Asset Freeze, on paper',
    body: 'You send the photographs, the wording, the colours and the venue details, then confirm them as final. The delivery clock starts the next working day after that, so nothing is being rewritten while it is being built.',
    facts: ['One consolidated round of changes', 'Delivery starts after the freeze', '2–4 working days for Basic and Standard'],
    to: '/booking',
    cta: 'Start a booking',
  },
  {
    id: 'sheet',
    plus: { x: 22, y: 72 },
    card: { x: 2, y: 34 },
    icon: Warning,
    kicker: 'The sheet',
    title: 'Terms in plain language',
    body: 'What you sign says what this page says. Cancellation, revisions, liability and the deletion date are all in the Service Level Agreement, in the same words used here.',
    facts: ['Full refund before the preview link', 'Two consolidated revision rounds', 'Records deleted on day 36'],
    to: '/terms',
    cta: 'Read the service terms',
  },
  {
    id: 'pen',
    plus: { x: 44, y: 78 },
    card: { x: 30, y: 40 },
    icon: Star,
    kicker: 'The pen',
    title: 'A short chain, on purpose',
    body: 'The person who reads your booking is the person who art-directs the page. There is no account manager between you and the work, and no hand-off when the page goes live.',
    facts: ['One inbox, one working day', 'Five people, one calendar', 'No department you never meet'],
    to: '/about',
    cta: 'Meet the team',
  },
  {
    id: 'mug',
    plus: { x: 15, y: 44 },
    card: { x: 2, y: 44 },
    icon: Clock,
    kicker: 'Office hours',
    title: 'Answered by the people doing the work',
    body: 'Monday to Friday, eight to five, Philippine time. A question about a date, a package or a page that already exists reaches the digital fulfillment team directly and is answered within one working day.',
    facts: ['Office hours, Manila', 'Replies within one working day', 'Booking later than the lead time? We still try'],
    mailto: true,
    cta: 'Write to the team',
  },
  {
    id: 'photo',
    plus: { x: 77, y: 68 },
    card: { x: 48, y: 36 },
    icon: Users,
    kicker: 'The print',
    title: 'Privacy, already handled',
    body: 'A plain-language notice for guests, consent on every form, restricted access and a hard deletion date. The guests’ details are kept for exactly as long as the page needs them.',
    facts: ['Consent captured on every reply', 'Page locks 6 days after the event', 'Deleted on day 36'],
    to: '/privacy',
    cta: 'Read the guest notice',
  },
];

const MESSAGES = [
  'Two rounds of revisions in every package.',
  'The delivery clock starts after your Asset Freeze.',
  'One inbox, answered within one working day.',
  'Nothing is deleted later than day 36.',
];

export default function DeskScene() {
  const [open, setOpen] = useState(null);
  const [lampOn, setLampOn] = useState(true);
  const [note, setNote] = useState(0);
  const wrapRef = useRef(null);

  // The lamp owns the page's theme. Reading it back on mount keeps the choice
  // across a visit; the attribute is on <html> so every surface can answer to
  // it without a context or a prop drilled through forty components.
  useEffect(() => {
    const stored = window.localStorage?.getItem('ae-theme');
    const startDark = stored === 'dark';
    setLampOn(!startDark);
    document.documentElement.dataset.theme = startDark ? 'dark' : 'light';
  }, []);

  const toggleLamp = () => {
    const next = !lampOn;
    setLampOn(next);
    document.documentElement.dataset.theme = next ? 'light' : 'dark';
    try {
      window.localStorage?.setItem('ae-theme', next ? 'light' : 'dark');
    } catch {
      // a private window refusing storage is not a reason to fail a theme
    }
  };

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const id = window.setInterval(() => setNote((n) => (n + 1) % MESSAGES.length), 4200);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const active = NOTES.find((item) => item.id === open);

  return (
    <section className={`desk-band${lampOn ? '' : ' is-dim'}`} aria-labelledby="desk-title">
      <div className="wrap">
        <div className="desk-head">
          <p className="eyebrow">Behind the page</p>
          <h2 id="desk-title">A desk, and what each thing on it means.</h2>
          <p className="lede">
            Six objects, six answers. Tap a plus to read the part of the work it stands for, and
            the lamp to turn the room down.
          </p>
        </div>

        <div className="desk" ref={wrapRef}>
          <svg
            className={`desk__scene${lampOn ? ' is-lit' : ''}`}
            viewBox="0 0 800 480"
            role="img"
            aria-label="An illustration of a desk with a laptop, sticky notes, a sheet of paper, a pen, a mug, a photograph and a lamp"
          >
            <defs>
              <linearGradient id="desk-wall" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="var(--desk-wall-a)" />
                <stop offset="1" stopColor="var(--desk-wall-b)" />
              </linearGradient>
              <linearGradient id="desk-top" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="var(--desk-wood-a)" />
                <stop offset="1" stopColor="var(--desk-wood-b)" />
              </linearGradient>
              <radialGradient id="desk-lamp-pool" cx="50%" cy="0%" r="80%">
                <stop offset="0" stopColor="var(--desk-glow)" stopOpacity="0.85" />
                <stop offset="1" stopColor="var(--desk-glow)" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="desk-screen" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="var(--desk-screen-a)" />
                <stop offset="1" stopColor="var(--desk-screen-b)" />
              </linearGradient>
            </defs>

            <rect x="0" y="0" width="800" height="286" fill="url(#desk-wall)" />
            <rect x="0" y="286" width="800" height="194" fill="url(#desk-top)" />
            <rect x="0" y="286" width="800" height="5" fill="var(--desk-edge)" />

            {/* the lamp's pool of light, drawn under the objects */}
            <ellipse className="desk__pool" cx="612" cy="360" rx="210" ry="120" fill="url(#desk-lamp-pool)" />

            {/* the lamp, back right */}
            <g className="desk__lamp">
              <rect x="600" y="352" width="76" height="9" rx="4" fill="var(--desk-metal)" />
              <rect x="634" y="234" width="7" height="120" rx="3" fill="var(--desk-metal)" />
              <path d="M637 234 L700 172" stroke="var(--desk-metal)" strokeWidth="7" strokeLinecap="round" />
              <path d="M688 156 L723 182 L703 198 L672 170 Z" fill="var(--desk-metal-dark)" />
              <ellipse className="desk__bulb" cx="698" cy="190" rx="13" ry="5" fill="var(--desk-glow)" />
            </g>

            {/* the laptop, centre */}
            <g className="desk__laptop">
              <path d="M268 286 L288 166 Q290 156 300 156 L468 156 Q478 156 480 166 L500 286 Z" fill="var(--desk-laptop)" />
              <path d="M281 278 L299 168 Q300 164 305 164 L463 164 Q468 164 469 168 L487 278 Z" fill="url(#desk-screen)" />
              <rect x="252" y="286" width="264" height="13" rx="6" fill="var(--desk-laptop)" />
              <rect x="286" y="269" width="196" height="12" rx="3" fill="var(--desk-laptop-light)" />
              {/* three rows of type on the screen, one of them cycling */}
              <rect x="308" y="188" width="86" height="9" rx="4" fill="var(--desk-type)" opacity="0.85" />
              <rect x="308" y="208" width="140" height="6" rx="3" fill="var(--desk-type)" opacity="0.55" />
              <rect x="308" y="222" width="120" height="6" rx="3" fill="var(--desk-type)" opacity="0.4" />
              <rect className="desk__screen-bar" x="308" y="248" width="74" height="14" rx="7" fill="var(--desk-accent)" />
            </g>

            {/* sticky notes, up right of the laptop */}
            <g className="desk__notes">
              <rect x="520" y="238" width="58" height="58" rx="4" fill="var(--desk-note-a)" transform="rotate(-6 549 267)" />
              <rect x="560" y="262" width="54" height="54" rx="4" fill="var(--desk-note-b)" transform="rotate(5 587 289)" />
              <rect x="543" y="252" width="30" height="3" rx="1.5" fill="var(--desk-ink)" opacity="0.25" transform="rotate(-6 549 267)" />
              <rect x="543" y="262" width="22" height="3" rx="1.5" fill="var(--desk-ink)" opacity="0.18" transform="rotate(-6 549 267)" />
            </g>

            {/* the sheet of paper, front left */}
            <g className="desk__sheet">
              <path d="M150 400 L196 372 L262 404 L216 432 Z" fill="var(--desk-paper)" />
              <path d="M164 398 L196 380 L232 398" stroke="var(--desk-ink)" strokeWidth="2" opacity="0.2" fill="none" />
              <path d="M172 406 L204 388 L244 408" stroke="var(--desk-ink)" strokeWidth="2" opacity="0.14" fill="none" />
            </g>

            {/* the pen, across the sheet */}
            <g className="desk__pen">
              <rect x="228" y="408" width="86" height="7" rx="3.5" fill="var(--desk-pen)" transform="rotate(-16 271 411)" />
              <rect x="300" y="404" width="18" height="7" rx="3.5" fill="var(--desk-accent)" transform="rotate(-16 309 408)" />
            </g>

            {/* the mug, back left, with a drifting thread of steam */}
            <g className="desk__mug">
              <path d="M96 256 h48 v52 a10 10 0 0 1 -10 10 h-28 a10 10 0 0 1 -10 -10 Z" fill="var(--desk-mug)" />
              <path d="M144 266 a16 16 0 0 1 0 30" stroke="var(--desk-mug)" strokeWidth="7" fill="none" />
              <ellipse cx="120" cy="256" rx="24" ry="6" fill="var(--desk-mug-top)" />
              <path className="desk__steam" d="M112 248 q6 -14 0 -26" stroke="var(--desk-steam)" strokeWidth="3" fill="none" strokeLinecap="round" />
              <path className="desk__steam desk__steam--b" d="M128 248 q-6 -16 0 -30" stroke="var(--desk-steam)" strokeWidth="3" fill="none" strokeLinecap="round" />
            </g>

            {/* the print, right of the desk */}
            <g className="desk__photo">
              <rect x="628" y="300" width="96" height="72" rx="4" fill="var(--desk-paper)" transform="rotate(4 676 322)" />
              <rect x="636" y="308" width="80" height="48" rx="2" fill="var(--desk-print)" transform="rotate(4 676 318)" />
              <circle cx="656" cy="324" r="7" fill="var(--desk-paper)" opacity="0.7" />
              <path d="M640 350 l18 -16 l14 12 l12 -9 l14 13 Z" fill="var(--desk-paper)" opacity="0.75" />
            </g>

          </svg>

          {/* one plus per object, positioned in the same coordinate space as the
              drawing, so it stays on its object at every width */}
          {NOTES.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`desk__plus${open === item.id ? ' is-open' : ''}`}
              style={{ left: `${(item.plus.x / 800) * 100}%`, top: `${(item.plus.y / 480) * 100}%` }}
              onClick={() => setOpen(open === item.id ? null : item.id)}
              aria-expanded={open === item.id}
              aria-label={`${item.kicker}: ${item.title}`}
            >
              <span aria-hidden="true">+</span>
            </button>
          ))}

          {/* the lamp switch. It is a real toggle, so it says so. */}
          <button
            type="button"
            className={`desk__switch${lampOn ? ' is-on' : ''}`}
            onClick={toggleLamp}
            role="switch"
            aria-checked={lampOn}
            aria-label="Desk lamp: turn the room dark"
            style={{ left: '85%', top: '40%' }}
          >
            <span aria-hidden="true">{lampOn ? '☀' : '☾'}</span>
          </button>

          <p className="desk__ticker" aria-hidden="true">
            {MESSAGES[note]}
          </p>

          {active && (
            <div
              className="desk-card"
              style={{
                '--card-x': `${(active.card.x / 800) * 100}%`,
                '--card-y': `${(active.card.y / 480) * 100}%`,
              }}
              role="dialog"
              aria-label={active.title}
            >
              <button
                type="button"
                className="desk-card__close"
                onClick={() => setOpen(null)}
                aria-label="Close"
              >
                ×
              </button>
              <p className="desk-card__kicker">
                <active.icon aria-hidden="true" />
                {active.kicker}
              </p>
              <h3 className="desk-card__title">{active.title}</h3>
              <p className="desk-card__body">{active.body}</p>
              <ul className="desk-card__facts">
                {active.facts.map((fact) => (
                  <li key={fact}>{fact}</li>
                ))}
              </ul>
              {/* an address inside this site is a router link, or the whole app
                  reloads and the desk closes behind the reader */}
              {active.mailto ? (
                <a className="desk-card__cta" href={`mailto:${brand.email}`}>
                  {active.cta}
                  <ArrowRight aria-hidden="true" />
                </a>
              ) : (
                <Link className="desk-card__cta" to={active.to}>
                  {active.cta}
                  <ArrowRight aria-hidden="true" />
                </Link>
              )}
            </div>
          )}
        </div>

        <p className="desk__hint">
          <span aria-hidden="true">←</span> Six plus buttons on the drawing. The lamp is the theme
          switch.
        </p>
      </div>
    </section>
  );
}
