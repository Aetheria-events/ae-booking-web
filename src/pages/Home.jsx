import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Accordion from '../components/Accordion';
import { ArrowRight, Calendar, Clock, Shield, Sparkle, Star, Users } from '../components/Icons';
import heroPoster from '../assets/hero-loop-poster.webp';
import heroLoopSmall from '../assets/hero-loop-854.mp4';
import heroLoopLarge from '../assets/hero-loop-1280.mp4';
import sampleWedding from '../assets/sample-wedding.webp';
import sampleBirthday from '../assets/sample-birthday.webp';
import samplePortrait from '../assets/sample-portrait.webp';
import Marquee from '../components/Marquee';
import PlanRow from '../components/PlanRow';
import { AssuranceList, DiffList } from '../components/MobileCards';
import ProcessFlow from '../components/ProcessFlow';
import CardStack from '../components/CardStack';
import DeskScene from '../components/DeskScene';
import Reveal from '../components/Reveal';
import SectionHead from '../components/SectionHead';
import { brand, event, homeFaqs, packages, processSteps } from '../data/site';
import { downloadCalendar } from '../lib/files';
import { usePageMeta } from '../lib/hooks';
import { useIsPhone } from '../lib/mobile';
import { useToast } from '../lib/toast';

const styles = [
  {
    num: '01',
    tag: 'Ivory Suite',
    label: 'View sample',
    meta: 'Weddings · Standard',
    title: 'The Ivory Suite',
    desc: 'Candlelight, garden aisles and a page that reads like letterpress.',
    image: sampleWedding,
    alt: 'A bride and groom beneath a rose and pampas arch, soft mountains behind them',
    objectPosition: 'center 28%',
    size: { width: 1440, height: 1836 },
    href: 'https://sites.google.com/view/aetheriaevents/home?authuser=1',
  },
  {
    num: '02',
    tag: 'Blush Hour',
    label: 'View sample',
    meta: 'Milestones · Premium',
    title: 'The Blush Hour',
    desc: 'Debuts, birthdays and anniversaries, as personal as the toast.',
    image: sampleBirthday,
    alt: 'A debut celebrant in a pink tulle dress and a birthday sash, in front of a pink eighteen balloon',
    objectPosition: 'center 18%',
    size: { width: 1440, height: 1800 },
    href: 'https://aetheriaevents-lilyquinzel-18.pages.dev/',
  },
  {
    num: '03',
    tag: 'Garden Year',
    label: 'View sample',
    meta: 'Family · Basic',
    title: 'The Garden Year',
    desc: 'Christenings, reunions and the small days worth framing.',
    image: samplePortrait,
    alt: 'A smiling child standing against a tree in a sunlit garden',
    objectPosition: 'center 34%',
    href: 'https://sites.google.com/view/baptismofhana/home',
  },
];

// The stack wants a short name for its pill and its own CTA label alongside
// the full sample entry, so the list is mapped once here.
const styleCards = styles.map((style) => ({
  ...style,
  key: style.title,
  cta: 'View the sample',
  // on a phone the caption plate gives way to a thin arrow, so the label is
  // still there for a screen reader but not crowding the picture
  arrowOnly: true,
}));

const assurances = [
  {
    icon: Shield,
    title: 'Privacy by design',
    body: 'A privacy notice, consent capture and automatic deletion on day 36 after your event.',
  },
  {
    icon: Clock,
    title: 'A delivery date you can hold',
    body: '2–4 working days for Basic and Standard, 4–6 for Premium, counted from payment and Asset Freeze.',
  },
  {
    icon: Users,
    title: 'An RSVP that actually works',
    body: 'Standard and Premium include a private dashboard to accept guests, assign seating and track replies.',
  },
  {
    icon: Star,
    title: 'Art-directed, not templated',
    body: 'Palette, typography and layout composed around your celebration, never a stock theme.',
  },
];

/**
 * The hero backdrop is a looping film. Two guards decide whether it loads at
 * all: the visitor's motion preference and the connection quality. If either
 * says no, the poster frame stays and the page costs the same as a still photo.
 */
const SMALL_LOOP_MAX_WIDTH = 900;

function useHeroVideo() {
  const [enabled, setEnabled] = useState(false);
  const [src, setSrc] = useState(heroLoopLarge);

  useEffect(() => {
    if (!window.matchMedia) return undefined;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const narrow = window.matchMedia(`(max-width: ${SMALL_LOOP_MAX_WIDTH}px)`);
    const connection = navigator.connection || {};
    const saveData = connection.saveData === true;
    const slowNetwork = /(^|-)2g$/.test(connection.effectiveType || '');

    const settle = () => {
      setEnabled(!reduced.matches && !saveData && !slowNetwork);
      setSrc(narrow.matches ? heroLoopSmall : heroLoopLarge);
    };

    settle();
    // a visitor who turns reduced motion on mid-visit loses the film at once
    reduced.addEventListener('change', settle);
    narrow.addEventListener('change', settle);
    return () => {
      reduced.removeEventListener('change', settle);
      narrow.removeEventListener('change', settle);
    };
  }, []);

  return { showHeroVideo: enabled, heroSrc: src };
}

export default function Home() {
  usePageMeta(
    'Aetheria Events · Digital invitations for unforgettable celebrations',
    'Aetheria Events designs custom digital event pages with online RSVP for weddings, debuts, corporate gatherings and milestones. Live in 2–6 working days. Based in Bonifacio Global City, Taguig.',
  );

  const { notify } = useToast();

  /* The phone pass. `isPhone` is false during the first render, so the markup
     a crawler or a desktop sees is the full page and the compact cards are an
     enhancement that replaces it once the screen is known to be a phone. */
  const isPhone = useIsPhone();
  const { showHeroVideo, heroSrc } = useHeroVideo();

  const saveSampleDate = () => {
    downloadCalendar({
      filename: 'ben-and-za.ics',
      title: `${event.bride} & ${event.groom} · ${event.type}`,
      description: 'A sample invitation by Aetheria Events. RSVP online.',
      location: `${event.venueAddress}`,
      start: event.isoDate,
    });
    notify('Sample date saved', {
      detail: 'ben-and-za.ics is in your downloads. Open it to add 14 February 2027.',
    });
  };

  return (
    <>
      {/* ---------------- hero ---------------- */}
      <section className="aq-hero">
        {/* Round thirty, second ask: the film stays on every screen. The owner
            meant the *words* were unreadable over it on a phone, not that the
            hero should go: what is left at the top of a phone page is the film
            and the two calls to action. */}
        <div className="aq-hero__backdrop" aria-hidden="true">
          {showHeroVideo ? (
            <video
              className="aq-hero__video"
              src={heroSrc}
              poster={heroPoster}
              autoPlay
              muted
              loop
              playsInline
              disablePictureInPicture
              preload="auto"
              tabIndex={-1}
            />
          ) : (
            <img
              src={heroPoster}
              alt=""
              width="1280"
              height="720"
              fetchPriority="high"
              decoding="async"
            />
          )}
        </div>
        {/* the veil sits behind the copy only, so the film stays clean elsewhere */}
        <div className="aq-hero__wash" aria-hidden="true" />

        <div className="wrap aq-hero__inner">
          <div className="aq-hero__copy">
            {/* Round thirty: on a phone the words were unreadable over the film,
                so the headline and the subhead are removed there and the film
                is left whole behind the two buttons. `aq-hero__words` is the
                hook; the buttons are its siblings so they survive the removal.
                On a tablet and a desktop nothing changes. */}
            <div className="aq-hero__words">
              <h1 className="aq-hero__title">
                Make your
                <br />
                first impression
                <br />
                <span className="aq-hero__soft">unforgettable.</span>
              </h1>
              <p className="aq-hero__lede">
                Replace static paper invites with interactive event pages, live RSVP management, and
                instant digital confirmations.
              </p>
            </div>

            <div className="aq-hero__actions">
              <Link to="/booking" className="aq-btn aq-btn--primary">
                Reserve your date
                <span className="aq-btn__arrow" aria-hidden="true">
                  <ArrowRight />
                </span>
              </Link>
              <Link to="/packages" className="aq-btn aq-btn--ghost">
                View packages
              </Link>
            </div>
          </div>

          {/* round twenty-eight, image 2: on a phone the three tiles covered the
              film they sit over, so they step aside there and the two buttons
              above carry the calls to action. The tiles stay in the document,
              hidden visually and from the pointer, so nothing is lost to a
              screen reader and the desktop layout is untouched. */}
          <div className={`aq-hero__stack${isPhone ? ' aq-hero__stack--hidden' : ''}`}>
            <Link to="/invitation" className="aq-card">
              <span className="aq-card__top">
                <span className="aq-card__icon" aria-hidden="true">
                  <Sparkle />
                </span>
                <span className="aq-card__go" aria-hidden="true">
                  <ArrowRight />
                </span>
              </span>
              <span className="aq-card__body">
                <span className="aq-card__tag">Live RSVP</span>
                <span className="aq-card__stat">
                  142<em>replies</em>
                </span>
                <span className="aq-card__meta">
                  Guest list updates the moment someone replies.
                </span>
              </span>
            </Link>

            <Link to="/invitation" className="aq-card aq-card--feature">
              <span className="aq-card__top">
                <span className="aq-card__icon" aria-hidden="true">
                  <Star />
                </span>
                <span className="aq-card__go" aria-hidden="true">
                  <ArrowRight />
                </span>
              </span>
              <span className="aq-card__body">
                <span className="aq-card__tag">Sample invitation</span>
                <span className="aq-card__names">
                  Ben <em>&amp;</em> Za
                </span>
                <span className="aq-card__meta">14 · 02 · 2027 · Casa Lumen, Makati</span>
              </span>
            </Link>

            <button type="button" className="aq-card aq-card--solid" onClick={saveSampleDate}>
              <span className="aq-card__top">
                <span className="aq-card__icon" aria-hidden="true">
                  <Calendar />
                </span>
                <span className="aq-card__go" aria-hidden="true">
                  <ArrowRight />
                </span>
              </span>
              <span className="aq-card__body">
                <span className="aq-card__tag">Save the date</span>
                <span className="aq-card__stat">
                  6<em>days live</em>
                </span>
                <span className="aq-card__meta">Drop the sample date into your calendar.</span>
              </span>
            </button>
          </div>
        </div>
      </section>

      <Marquee />

      {/* ---------------- difference ---------------- */}
      <section className="section">
        <div className="wrap split">
          <div className="split__sticky">
            <p className="eyebrow">The Aetheria difference</p>
            <h2>A quiet kind of luxury, built to be shared.</h2>
            <p className="lede" style={{ marginTop: '1.2rem' }}>
              We are not a template shop. Every page is composed for one event, tested on every
              screen, and handed over with the guest data already accounted for.
            </p>
            <Link to="/site-map" className="text-link" style={{ marginTop: '1.6rem' }}>
              Read the full Site Map
              <ArrowRight />
            </Link>
          </div>

          {isPhone ? (
            <DiffList
              items={[
                {
                  icon: Sparkle,
                  title: 'Designed around your event',
                  body: 'Your palette, your venue, your story, art-directed and tested on every screen.',
                },
                {
                  icon: Users,
                  title: 'An RSVP you can manage',
                  body: 'Guests reply online; you accept, decline or seat them from a dashboard.',
                },
                {
                  icon: Shield,
                  title: 'Privacy already handled',
                  body: 'A plain notice, consent on every form, and a hard deletion on day 36.',
                },
              ]}
            />
          ) : (
            <div className="diff-list">
              <Reveal as="div" className="diff">
                <span className="diff__num">01</span>
                <div>
                  <h3 className="diff__title">Designed around your event</h3>
                  <p className="diff__body">
                    Your palette, your venue, your story. We art-direct the page to match the room
                    it is inviting people into, then test every link, form and screen before you
                    ever see it.
                  </p>
                </div>
              </Reveal>
              <Reveal as="div" className="diff" delay={80}>
                <span className="diff__num">02</span>
                <div>
                  <h3 className="diff__title">An RSVP you can actually manage</h3>
                  <p className="diff__body">
                    Guests reply online; you accept, decline or seat them from a private dashboard.
                    Confirmations send automatically in Standard and Premium, and the guest list is
                    always exportable while the page is live.
                  </p>
                </div>
              </Reveal>
              <Reveal as="div" className="diff" delay={160}>
                <span className="diff__num">03</span>
                <div>
                  <h3 className="diff__title">Privacy that is already handled</h3>
                  <p className="diff__body">
                    A plain-language notice for guests, consent on every form, restricted access and
                    a hard deletion date. You host the celebration; we look after the data behind
                    it.
                  </p>
                </div>
              </Reveal>
            </div>
          )}
        </div>
      </section>

      {/* ---------------- selected expressions ---------------- */}
      <section className="section">
        <div className="wrap">
          {/* round twenty-seven, images 5 and 6: the heading holds the left
              column with the sample link directly under it, and the stack of
              cards takes the rest of the width so it can be showcased */}
          <div className="styles-layout">
            <div className="styles-head">
              {/* Round thirty-four: "Open a full sample page" stood here and went
                  to the same address as the three cards' own links, so the band
                  offered four buttons for three destinations. The heading column
                  is text now, as the owner asked, and each card carries its own
                  one link. */}
              <div className="styles-head__copy">
                <p className="eyebrow">Selected expressions</p>
                <h2>
                  Three atmospheres,
                  <br />
                  one signature.
                </h2>
              </div>

            </div>

            <CardStack
              items={styleCards}
              label="Three sample pages"
              className="stack--samples"
              fan
              dots
            />
          </div>
        </div>
      </section>

      {/* ---------------- packages ---------------- */}
      <section className="section theme-light leads-light" id="packages">
        <div className="wrap">
          <div className="pricing__head">
            <div>
              <p className="eyebrow">Packages</p>
              <h2>
                A clear price,
                <br />a beautiful deadline.
              </h2>
            </div>
            <div>
              {/* round twenty-six: the limits live on the package cards
                  themselves now, so this line only says what the pricing
                  model is */}
              <p className="lede" style={{ maxWidth: '46ch' }}>
                One-time fees. No retainers, no surprise charges, and two rounds of minor revisions
                in every package.
              </p>
              <Link to="/packages" className="text-link" style={{ marginTop: '1.2rem' }}>
                Compare every inclusion
                <ArrowRight />
              </Link>
            </div>
          </div>

          {/* Round thirty-two: the home page used to give a phone a cut-down
              rail (`PlanRail`, four features, no limits), so the same package
              looked like a smaller product here than on /packages. It is the
              same card at every width now: a row of three on a desktop, and the
              same cards side by side in a scroll-snap track on a phone, so the
              band keeps its height and nothing is dropped. */}
          {/* Round forty-one, their image 150: on a phone the pricing cards sat
              bare on the band's wash, with nothing holding them and the rush
              note loose underneath. The panel is that holder: one card around
              the row, its dots and the note, so the pricing reads as one object
              on a phone. On a desktop the panel is not drawn at all. */}
          <div className="pricing-panel">
            <PlanRow plans={packages} />

            <p className="plan-note">
              Optional rush services: Express Rush ₱350 · Ultra-Express Same-Day ₱750 (Basic and
              Standard only) · Re-Layout ₱500. All optional services are subject to availability
              and approval by Aetheria Events.
            </p>
          </div>
        </div>
      </section>

      {/* ---------------- process ---------------- */}
      <section className="section">
        <div className="wrap">
          <SectionHead eyebrow="How it works" title="From the booking form to the first RSVP.">
            <p>
              A short, well-lit path. The delivery clock starts the next working day after we
              receive both your payment and your Asset Freeze, the moment every photo, colour and
              venue detail is final.
            </p>
          </SectionHead>

          {/* round twenty-six: four cards of prose became one drawn flow, at
              every width, so the order is seen rather than read */}
          <ProcessFlow steps={processSteps} />
        </div>
      </section>

      {/* ---------------- the desk ---------------- */}
      {/* round twenty-nine, image 5: the letterpress band gave way to a drawn
          desk whose objects open cards about the work, and whose lamp is the
          site's theme switch */}
      <DeskScene />

      {/* ---------------- assurance + faq ---------------- */}
      <section className="section section--flush-top">
        <div className="wrap">
          {isPhone ? (
            <AssuranceList items={assurances} />
          ) : (
            <div className="assurance-grid">
              {assurances.map(({ icon: Icon, title, body }) => (
                <div className="assurance" key={title}>
                  <span className="assurance__icon" aria-hidden="true">
                    <Icon />
                  </span>
                  <span className="assurance__title">{title}</span>
                  <p className="assurance__body">{body}</p>
                </div>
              ))}
            </div>
          )}

          <div className="split" style={{ marginTop: 'clamp(3rem, 6vw, 5rem)' }}>
            <div className="split__sticky">
              <p className="eyebrow">Before you book</p>
              <h2>Everything you might ask.</h2>
              <p className="lede" style={{ marginTop: '1.2rem' }}>
                Straight answers, taken from the same Service Level Agreement your booking is held
                to.
              </p>
              <Link to="/terms" className="text-link" style={{ marginTop: '1.6rem' }}>
                Read the service terms
                <ArrowRight />
              </Link>
            </div>
            <Accordion items={homeFaqs} />
          </div>
        </div>
      </section>

      {/* ---------------- cta ---------------- */}
      <section className="section section--flush-top">
        <div className="wrap">
          <div className="cta-band">
            <div className="cta-band__grid">
              <div>
                <p className="eyebrow">Reserve a date</p>
                <h2>Let&rsquo;s put your event in the sky.</h2>
                <p className="lede" style={{ marginTop: '1rem', maxWidth: '46ch' }}>
                  Tell us the date and the feeling. We&rsquo;ll reply within one working day with an
                  invoice, the intake link and a timeline.
                </p>
              </div>
              <div className="cta-band__actions">
                <Link to="/booking" className="btn btn--gold">
                  Start your booking
                  <ArrowRight />
                </Link>
                <a href={`mailto:${brand.email}`} className="btn btn--ghost">
                  Email the team
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
