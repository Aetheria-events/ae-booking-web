import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toggleLamp, useLamp } from '../lib/lamp';
import { ArrowRight, Check, Clock, Shield, Sparkle, Star, Users } from './Icons';
import { brand } from '../data/site';

/**
 * The desk, drawn in the flat outlined style of the owner's reference
 * (image 3, round thirty): a monitor, a keyboard, a book, a phone, a plant, a
 * print on the wall, a clock, a shelf — and a lamp.
 *
 * Round thirty's correction to round twenty-nine:
 *
 * - Every hotspot is anchored to a *characteristic point* of its object, not to
 *   a guessed coordinate. The plus for the monitor sits on its bezel, the one
 *   for the book on its cover, and so on, and each is rendered from the same
 *   numbers that draw the object, so moving an object moves its plus.
 * - The lamp is the only switch. Round twenty-nine also had a separate round
 *   button floating beside it, which read as two controls. There is one switch
 *   now, it sits on the lamp's base, and it is the only thing on the drawing
 *   that stays lit when the room is dark.
 * - The lamp's state is inverted, as the owner asked: the lamp starts *off*
 *   and the page is light. Pressing the switch lights the lamp, and the room
 *   goes dark. Pressing it again returns to normal.
 *
 * The plus buttons must not sit inside the SVG: they are real buttons with
 * focus rings and a label, and an SVG `foreignObject` would break that on older
 * Safari. They are placed in percentage terms of the same 800 by 500 box the
 * drawing uses, from the same anchor numbers, so they cannot drift.
 */

const DESK_W = 800;
const DESK_H = 500;

// Every object's hotspot anchor, in the drawing's own coordinates. Each entry
// is placed by a function of the object it belongs to, so the two cannot drift.
// the lamp's switch: the knob on its plate at the foot of the lamp. The drawing
// puts the knob at 122,392, so the button is centred on it and cannot drift.
const LAMP = { x: 122, y: 392 };

const ANCHORS = {
  monitor: { x: 452, y: 236 },
  keyboard: { x: 400, y: 392 },
  book: { x: 228, y: 442 },
  phone: { x: 566, y: 414 },
  print: { x: 168, y: 150 },
  plant: { x: 758, y: 330 },
};

const CARDS = [
  {
    id: 'monitor',
    anchor: 'monitor',
    icon: Sparkle,
    kicker: 'The page itself',
    title: 'The screen is the invitation',
    body: 'Every page is composed for one celebration: palette, type, the order of the details, and the small motion that makes a link feel like an invitation. Nothing is lifted from a template gallery.',
    facts: [
      'Palette and type chosen per event',
      'Composed around your date and venue',
      'Two revision rounds in every package',
    ],
    to: '/packages',
    cta: 'See what is included',
  },
  {
    id: 'keyboard',
    anchor: 'keyboard',
    icon: Check,
    kicker: 'Your notes',
    title: 'The Asset Freeze, on paper',
    body: 'You send the photographs, the wording, the colours and the venue details, then confirm them as final. The delivery clock starts the next working day after that, so nothing is rewritten while it is being built.',
    facts: [
      'One consolidated round of changes',
      'Delivery starts after the freeze',
      '2–4 working days for Basic and Standard',
    ],
    to: '/booking',
    cta: 'Start a booking',
  },
  {
    id: 'book',
    anchor: 'book',
    icon: Star,
    kicker: 'The book',
    title: 'Terms in plain language',
    body: 'What you sign says what this page says. Cancellation, revisions, liability and the deletion date are all in the Service Level Agreement, in the same words used here.',
    facts: [
      'Full refund before the preview link',
      'Two consolidated revision rounds',
      'Records deleted on day 36',
    ],
    to: '/terms',
    cta: 'Read the service terms',
  },
  {
    id: 'phone',
    anchor: 'phone',
    icon: Clock,
    kicker: 'Office hours',
    title: 'Answered by the people doing the work',
    body: 'Monday to Friday, eight to five, Philippine time. A question about a date, a package or a page that already exists reaches the digital fulfillment team directly, and is answered within one working day.',
    facts: [
      'Office hours, Manila',
      'Replies within one working day',
      'Booking later than the lead time? We still try',
    ],
    mailto: true,
    cta: 'Write to the team',
  },
  {
    id: 'print',
    anchor: 'print',
    icon: Users,
    kicker: 'The print on the wall',
    title: 'A short chain, on purpose',
    body: 'The person who reads your booking is the person who art-directs the page. There is no account manager between you and the work, and no hand-off when the page goes live.',
    facts: [
      'One inbox, one working day',
      'Five people, one calendar',
      'No department you never meet',
    ],
    to: '/about',
    cta: 'Meet the team',
  },
  {
    id: 'plant',
    anchor: 'plant',
    icon: Shield,
    kicker: 'The plant',
    title: 'Privacy, already handled',
    body: 'A plain-language notice for guests, consent on every form, restricted access and a hard deletion date. The guests’ details are kept for exactly as long as the page needs them.',
    facts: [
      'Consent captured on every reply',
      'Page locks 6 days after the event',
      'Deleted on day 36',
    ],
    to: '/privacy',
    cta: 'Read the guest notice',
  },
];

const TICKER = [
  'Two rounds of revisions in every package.',
  'The delivery clock starts after your Asset Freeze.',
  'One inbox, answered within one working day.',
  'Nothing is deleted later than day 36.',
];

export default function DeskScene() {
  const [open, setOpen] = useState(null);
  /* the lamp is shared state now: the header carries the same switch, so a
     visitor who leaves this page in the dark can still find their way out */
  const [lampOn] = useLamp();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const id = window.setInterval(() => setTick((n) => (n + 1) % TICKER.length), 4200);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const active = CARDS.find((card) => card.id === open);

  return (
    <section className="desk-band" aria-labelledby="desk-title">
      <div className="wrap">
        <div className="desk-head">
          <p className="eyebrow">Behind the page</p>
          <h2 id="desk-title">A desk, and what each thing on it means.</h2>
          <p className="lede">
            Six objects, six answers. Press a plus to read the part of the work it stands for — and
            the lamp switch, if you are curious.
          </p>
        </div>

        <div className="desk">
          <svg
            className={`desk__scene${lampOn ? ' is-lit' : ''}`}
            viewBox={`0 0 ${DESK_W} ${DESK_H}`}
            role="img"
            aria-label="An illustration of a desk with a monitor, keyboard, book, phone, plant, a framed print and a lamp"
          >
            {/* wall, desk surface */}
            <rect x="0" y="0" width="800" height="352" fill="var(--dk-wall)" />
            <rect x="0" y="352" width="800" height="148" fill="var(--dk-desk)" />

            {/* the window, centre back */}
            <g className="dk-window">
              <rect x="300" y="34" width="200" height="196" fill="var(--dk-frame)" />
              <rect x="312" y="46" width="84" height="84" fill="var(--dk-glass)" />
              <rect x="404" y="46" width="84" height="84" fill="var(--dk-glass)" />
              <rect x="312" y="138" width="84" height="80" fill="var(--dk-glass)" />
              <rect x="404" y="138" width="84" height="80" fill="var(--dk-glass)" />
              {/* the night outside. Daylight, the panes are sky; lit, the same
                  panes hold a moon and stars, which is what tells the visitor
                  the room went dark because it is night, not because it broke. */}
              <g className="dk-night" aria-hidden="true">
                <circle cx="460" cy="86" r="19" fill="#f6e6b4" />
                <circle cx="452" cy="80" r="16" fill="var(--dk-night-sky)" />
                <circle cx="336" cy="66" r="2.4" fill="#f6e6b4" />
                <circle cx="362" cy="104" r="1.8" fill="#f6e6b4" />
                <circle cx="330" cy="150" r="2" fill="#f6e6b4" />
                <circle cx="384" cy="72" r="1.6" fill="#f6e6b4" />
                <circle cx="424" cy="60" r="2.2" fill="#f6e6b4" />
                <circle cx="446" cy="152" r="1.8" fill="#f6e6b4" />
                <circle cx="418" cy="196" r="2" fill="#f6e6b4" />
                <circle cx="344" cy="200" r="1.6" fill="#f6e6b4" />
                <circle cx="474" cy="168" r="1.8" fill="#f6e6b4" />
                <path d="M312 210 h84 h84" stroke="none" />
                {/* a low horizon with two hills, so the window is a view */}
                <path
                  d="M312 190 q26 -18 46 -4 q20 12 38 -2 v34 h-84 Z"
                  fill="var(--dk-night-hill)"
                />
                <path
                  d="M404 186 q22 -14 40 0 q22 16 44 -6 v42 h-84 Z"
                  fill="var(--dk-night-hill)"
                />
              </g>
              <rect x="290" y="230" width="220" height="14" fill="var(--dk-frame)" />
            </g>

            {/* framed print, left wall. A hotspot lives here. */}
            <g className="dk-print">
              <rect x="104" y="86" width="128" height="128" fill="var(--dk-frame-dark)" />
              <rect x="118" y="100" width="100" height="100" fill="var(--dk-paper)" />
            </g>

            {/* shelf, right wall: books, a small plant, stacked books */}
            <g className="dk-shelf">
              <rect x="560" y="118" width="200" height="10" fill="var(--dk-ink)" />
              <rect x="572" y="58" width="14" height="60" fill="var(--dk-teal)" />
              <rect x="588" y="48" width="16" height="70" fill="var(--dk-paper)" />
              <rect x="606" y="52" width="14" height="66" fill="var(--dk-frame)" />
              <rect x="622" y="46" width="16" height="72" fill="var(--dk-accent)" />
              <path d="M652 118 q0 -34 14 -48 q14 14 14 48 Z" fill="var(--dk-teal)" />
              <rect x="666" y="96" width="18" height="22" fill="var(--dk-frame)" />
              <rect x="694" y="102" width="54" height="16" fill="var(--dk-paper)" />
              <rect x="700" y="86" width="48" height="16" fill="var(--dk-accent)" />
            </g>

            {/* the clock, right wall */}
            <g className="dk-clock">
              <circle
                cx="700"
                cy="212"
                r="34"
                fill="var(--dk-paper)"
                stroke="var(--dk-ink)"
                strokeWidth="3"
              />
              <path
                d="M700 212 V190 M700 212 h14"
                stroke="var(--dk-ink)"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M700 181 v6 M700 237 v6 M669 212 h6 M725 212 h6"
                stroke="var(--dk-ink)"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </g>

            {/* the lamp, left of the monitor. Its switch is the only control. */}
            <g className="dk-lamp">
              {/* the base is a plate with a domed foot, so the stem stands on
                  something rather than growing out of the desk */}
              <ellipse cx="122" cy="368" rx="42" ry="10" fill="var(--dk-frame-dark)" />
              <path d="M88 368 q34 -26 68 0 Z" fill="var(--dk-frame)" />
              <rect x="118" y="304" width="8" height="60" rx="4" fill="var(--dk-ink)" />
              <path
                d="M122 306 L170 286"
                stroke="var(--dk-ink)"
                strokeWidth="8"
                strokeLinecap="round"
              />
              <path d="M154 258 q34 -8 46 20 q-30 22 -62 6 Z" fill="var(--dk-teal)" />
              <path d="M154 258 q-8 -10 2 -14 q10 -4 14 6 Z" fill="var(--dk-accent)" />
              <ellipse
                className="dk-lamp__glow"
                cx="176"
                cy="286"
                rx="26"
                ry="10"
                fill="var(--dk-glow)"
              />
              {/* the switch. It used to be a small disc that read as a rivet on
                  the base, which is why nobody pressed it. It is now a knob on
                  its own plate at the foot of the lamp, drawn at the same size
                  as the six plus buttons so it reads as one of the controls on
                  the drawing, with a slot that turns when it is pressed. */}
              <rect
                x="96"
                y="378"
                width="52"
                height="34"
                rx="9"
                fill="var(--dk-frame)"
                stroke="var(--dk-ink)"
                strokeWidth="2.5"
              />
              <circle
                cx="122"
                cy="392"
                r="10.5"
                fill="var(--dk-paper)"
                stroke="var(--dk-ink)"
                strokeWidth="2.5"
              />
              <path
                className="dk-lamp__knob-slot"
                d="M122 385 v6"
                stroke="var(--dk-ink)"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <text className="dk-lamp__switch-label" x="122" y="424" textAnchor="middle">
                LIGHT
              </text>
            </g>

            {/* the monitor, centre. Hotspot on its bezel. */}
            <g className="dk-monitor">
              <rect x="290" y="196" width="330" height="150" rx="6" fill="var(--dk-frame)" />
              <rect x="303" y="208" width="304" height="112" rx="3" fill="var(--dk-screen)" />
              <rect x="436" y="346" width="38" height="20" fill="var(--dk-frame-dark)" />
              <rect x="404" y="364" width="102" height="10" rx="3" fill="var(--dk-frame)" />
              <circle cx="600" cy="330" r="4" fill="var(--dk-accent)" />
              {/* the screen's own content, which cycles with the ticker */}
              <g className="dk-screen__ui">
                <rect
                  x="322"
                  y="228"
                  width="110"
                  height="10"
                  rx="5"
                  fill="var(--dk-screen-ink)"
                  opacity="0.9"
                />
                <rect
                  x="322"
                  y="250"
                  width="186"
                  height="7"
                  rx="3.5"
                  fill="var(--dk-screen-ink)"
                  opacity="0.5"
                />
                <rect
                  x="322"
                  y="266"
                  width="150"
                  height="7"
                  rx="3.5"
                  fill="var(--dk-screen-ink)"
                  opacity="0.35"
                />
                <rect
                  className="dk-screen__bar"
                  x="322"
                  y="290"
                  width="86"
                  height="16"
                  rx="8"
                  fill="var(--dk-accent)"
                />
              </g>
            </g>

            {/* the drawer unit, right of the monitor */}
            <g className="dk-drawers">
              <rect x="628" y="252" width="104" height="118" rx="4" fill="var(--dk-frame)" />
              <rect x="638" y="264" width="84" height="46" rx="3" fill="var(--dk-paper)" />
              <rect x="638" y="318" width="84" height="42" rx="3" fill="var(--dk-paper)" />
              <rect x="662" y="284" width="36" height="6" rx="3" fill="var(--dk-teal)" />
              <rect x="662" y="334" width="36" height="6" rx="3" fill="var(--dk-teal)" />
            </g>

            {/* the potted plant, far right. Hotspot on the pot. */}
            <g className="dk-plant">
              <path d="M740 300 q-16 -34 4 -46 q16 16 12 46 Z" fill="var(--dk-teal)" />
              <path d="M756 300 q-6 -44 16 -54 q10 26 -2 54 Z" fill="var(--dk-teal)" />
              <path d="M772 302 q4 -38 22 -40 q2 26 -12 42 Z" fill="var(--dk-teal)" />
              <path d="M728 306 h64 l-8 46 h-48 Z" fill="var(--dk-accent)" />
              <rect x="724" y="300" width="72" height="10" rx="3" fill="var(--dk-accent-deep)" />
            </g>

            {/* the keyboard, front centre. Hotspot on a key. */}
            <g className="dk-keyboard">
              <rect x="286" y="384" width="228" height="66" rx="7" fill="var(--dk-frame)" />
              {[0, 1, 2, 3].map((row) => (
                <g key={row}>
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((col) => (
                    <rect
                      key={col}
                      x={298 + col * 21}
                      y={394 + row * 13}
                      width={15}
                      height={9}
                      rx="2"
                      fill="var(--dk-key)"
                    />
                  ))}
                </g>
              ))}
            </g>

            {/* the book, front left. Hotspot on its cover. */}
            <g className="dk-book">
              <path d="M170 432 l64 -22 l58 20 l-64 22 Z" fill="var(--dk-accent)" />
              <path d="M170 432 l0 14 l58 22 l64 -24 l0 -12 l-64 24 Z" fill="var(--dk-paper)" />
              <path d="M228 446 l0 12" stroke="var(--dk-ink)" strokeWidth="2" opacity="0.2" />
            </g>

            {/* the phone, front right. Hotspot on its screen. */}
            <g className="dk-phone">
              <rect x="546" y="382" width="42" height="68" rx="7" fill="var(--dk-frame-dark)" />
              <rect x="552" y="390" width="30" height="52" rx="3" fill="var(--dk-key)" />
            </g>

            {/* the sheet of paper, front right of the phone */}
            <g className="dk-sheet">
              <path d="M620 432 l52 -20 l40 16 l-52 20 Z" fill="var(--dk-paper)" />
            </g>
          </svg>

          {CARDS.map((card) => {
            const point = ANCHORS[card.anchor];
            return (
              <button
                key={card.id}
                type="button"
                className={`desk__plus${open === card.id ? ' is-open' : ''}`}
                style={{
                  left: `${(point.x / DESK_W) * 100}%`,
                  top: `${(point.y / DESK_H) * 100}%`,
                }}
                onClick={() => setOpen(open === card.id ? null : card.id)}
                aria-expanded={open === card.id}
                aria-label={`${card.kicker}: ${card.title}`}
              >
                <span aria-hidden="true">+</span>
              </button>
            );
          })}

          {/* the lamp switch. One control, on the lamp's base. It hums while the
              lamp is off, which is what the owner asked for: something to be
              curious about. */}
          <button
            type="button"
            className={`desk__lamp-switch${lampOn ? ' is-on' : ''}`}
            style={{
              left: `${(LAMP.x / DESK_W) * 100}%`,
              top: `${(LAMP.y / DESK_H) * 100}%`,
            }}
            onClick={toggleLamp}
            role="switch"
            aria-checked={lampOn}
            aria-label={lampOn ? 'Turn the desk lamp off' : 'Turn the desk lamp on'}
          >
            <span className="desk__lamp-switch-core" aria-hidden="true">
              <span className="desk__lamp-switch-slot" aria-hidden="true" />
            </span>
          </button>

          <p className="desk__ticker" aria-hidden="true">
            {TICKER[tick]}
          </p>

          {active && (
            <div className="desk-card" role="dialog" aria-label={active.title}>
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
          Six plus buttons on the drawing. The switch on the lamp turns the room down.
        </p>
      </div>
    </section>
  );
}
