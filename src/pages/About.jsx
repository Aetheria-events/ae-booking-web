import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Shield, Star } from '../components/Icons';
import CardStack from '../components/CardStack';
import Reveal from '../components/Reveal';
import SectionHead from '../components/SectionHead';
import { brand } from '../data/site';
import { useToast } from '../lib/toast';
import { usePageMeta } from '../lib/hooks';
import teamBuild from '../assets/team-build.webp';
import teamCare from '../assets/team-care.webp';
import teamDesign from '../assets/team-design.webp';
import team1 from '../assets/team-1-digital-fulfillment.webp';
import team2 from '../assets/team-2-marketing.webp';
import team3 from '../assets/team-3-guest-care.webp';
import team4 from '../assets/team-4-strategic-partner.webp';
import team5 from '../assets/team-5-strategic-partner.webp';

const [emailUser, emailDomain] = brand.email.split('@');

const team = [
  {
    photo: team1,
    role: 'Digital Fulfillment',
    focus: 'Art direction and build',
    body: 'Composes the page: palette, type, layout and the small motion that makes a link feel like an invitation.',
  },
  {
    photo: team2,
    role: 'Marketing',
    focus: 'Wording and launch',
    body: 'Writes the copy you approve, then prepares the announcement assets that carry the page to your guests.',
  },
  {
    photo: team3,
    role: 'Guest Care',
    focus: 'RSVP and guest care',
    body: 'Builds the forms, watches the guest list and answers the replies that arrive before the day.',
  },
  {
    photo: team4,
    role: 'Strategic Partner',
    focus: 'Partnerships',
    body: 'Introduces the team to planners, venues and studios, and keeps those introductions useful rather than frequent.',
  },
  {
    photo: team5,
    role: 'Strategic Partner',
    focus: 'Venue and supplier network',
    body: 'Opens doors to the venues and suppliers the team already trusts, so a date can be matched to a room.',
  },
];

const disciplines = [
  {
    num: '01',
    tag: 'Design',
    label: 'See packages',
    title: 'Design & art direction',
    body: 'Palette, typography and layout are composed for one celebration. Nothing is lifted from a template gallery, and nothing is reused from the last client.',
    meta: 'Every page, drawn to order',
    image: teamDesign,
    alt: 'A designer at a wooden desk reviewing Aetheria Events colour swatches and printed page layouts',
    size: { width: 1100, height: 1100 },
    objectPosition: 'center 46%',
    href: '/packages',
    cta: 'See the packages',
    arrowOnly: true,
  },
  {
    num: '02',
    tag: 'Build',
    label: 'See a sample',
    title: 'Build & RSVP',
    body: 'The page is tested on real phones before it is handed over, every link, every form, every screen. RSVPs land in a guest list you can read at a glance.',
    meta: 'Tested on real devices',
    image: teamBuild,
    alt: 'A developer holding a phone showing an event RSVP page beside a laptop of code',
    size: { width: 1100, height: 1100 },
    objectPosition: 'center 42%',
    href: '/invitation',
    cta: 'See a sample page',
    arrowOnly: true,
  },
  {
    num: '03',
    tag: 'Care',
    label: 'Privacy notice',
    title: 'Privacy & client care',
    body: 'A plain-language notice for guests, consent on every form, and a hard deletion date on day 36. One inbox answers every message, so nothing waits on an absent person.',
    meta: 'One inbox, one week, no chasing',
    image: teamCare,
    alt: 'A team member in a light blue blazer working through documents at a laptop in the office',
    size: { width: 1100, height: 1100 },
    objectPosition: 'center 34%',
    href: '/privacy',
    cta: 'Read the privacy notice',
    arrowOnly: true,
  },
];

const principles = [
  {
    num: '01',
    title: 'A short chain, on purpose',
    body: 'The person who reads your booking is the person who art-directs the page. There is no account manager between you and the work.',
  },
  {
    num: '02',
    title: 'One event at a time',
    body: 'We take a limited number of dates each month so every page gets the attention the room deserves. If a date is full, we say so and suggest the nearest one.',
  },
  {
    num: '03',
    title: 'Handover, not dependency',
    body: 'When the page goes live you get the guest list, the files and a plain-English guide. Nothing is locked behind us, and nothing renews by itself.',
  },
];

export default function About() {
  const { notify } = useToast();
  usePageMeta(
    'About our team · Aetheria Events',
    'Aetheria Events is a digital fulfillment team in Bonifacio Global City building custom digital invitations, RSVP pages and private guest dashboards for celebrations across the Philippines.',
  );

  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span>About our Team</span>
          </nav>

          {/* round twenty-seven, image 4: the four-fact strip below this hero is
              gone, so the facts it held moved up here rather than being lost.
              The base and the hours are the two a visitor actually needs before
              writing to us; delivery and reply time are stated later in the
              booking flow, where they apply. */}
          <div className="page-hero__inner page-hero__inner--aligned">
            <div>
              <p className="eyebrow">About our Team</p>
              <h1>
                Digital fulfillment,{' '}
                <br />
                <span className="italic">done properly.</span>
              </h1>
            </div>
            <div>
              <p className="lede">
                Aetheria Events designs and builds one thing well: the page that carries your
                celebration from a link to a room full of people. We are a compact team in Bonifacio
                Global City, designers and builders who take few enough dates to give each one a
                proper look.
              </p>
              <p className="about-hero__facts">
                <span>{brand.serviceArea}</span>
                <span aria-hidden="true">·</span>
                <span>{brand.hours}</span>
                <span aria-hidden="true">·</span>
                <span>Replies within one working day</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <SectionHead eyebrow="Our team" title="The project coordination team." />

          <div className="team-grid">
            {team.map((member, index) => (
              <Reveal as="figure" className="team-card" key={`${member.role}-${member.focus}`} delay={index * 70}>
                <span className="team-card__frame">
                  <img
                    src={member.photo}
                    alt={`${member.role}, ${member.focus}`}
                    width="900"
                    height="900"
                    loading="lazy"
                    decoding="async"
                  />
                </span>
                <figcaption>
                  <p className="team-card__role">{member.role}</p>
                  <h3 className="team-card__focus">{member.focus}</h3>
                  <p className="team-card__body">{member.body}</p>
                </figcaption>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          {/* round thirty-one, their images 1 to 3: the heading and its line sit
              in the left column with the cards beside them, rather than above a
              centred deck, which is what left the big empty field */}
          <div className="about-stack-head">
            <div>
              <p className="eyebrow">Who does what</p>
              <h2>Three disciplines, one team.</h2>
            </div>
            <p className="lede">
              Between them the team covers every part of the work. Nobody hands your page to a
              department you never meet.
            </p>
          </div>

          <CardStack items={disciplines} label="Three disciplines" className="stack--disciplines" />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          {/* round thirty-one, their image 5: the three principle cards sit
              vertically centred on the heading beside them, not level with its
              top line, so the block reads as one composition */}
          <div className="split split--centred">
            <div className="split__sticky">
              <p className="eyebrow">How we work</p>
              <h2>
                Quiet standards,
                <br />
                kept every time.
              </h2>
              <p className="lede" style={{ marginTop: '1.2rem' }}>
                The team runs on three habits that are easy to promise and hard to keep. We keep
                them on every booking, from a ₱1,499 one-pager to a four-hundred-guest evening.
              </p>
            </div>

            <div className="diff-list">
              {principles.map((item, index) => (
                <Reveal as="div" className="diff" key={item.num} delay={index * 80}>
                  <span className="diff__num">{item.num}</span>
                  <div>
                    <h3 className="diff__title">{item.title}</h3>
                    <p className="diff__body">{item.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="about-contact">
            <div>
              <p className="eyebrow">Say hello</p>
              <h2>One inbox, answered by the people doing the work.</h2>
              <p className="lede" style={{ marginTop: '1rem', maxWidth: '48ch' }}>
                Questions about a date, a package or a page that already exists, write to us and a
                member of the digital fulfillment team will reply within one working day.
              </p>
            </div>

            <div className="about-contact__card">
              <div className="about-contact__row">
                <Clock aria-hidden="true" />
                <div>
                  <span>Office hours</span>
                  <strong>{brand.hours}</strong>
                </div>
              </div>
              <div className="about-contact__row">
                <Star aria-hidden="true" />
                <div>
                  <span>Office</span>
                  <strong>{brand.address}</strong>
                </div>
              </div>
              <div className="about-contact__row">
                <Shield aria-hidden="true" />
                <div>
                  <span>Data protection officer</span>
                  <strong>
                    <a href={`mailto:${brand.dpoEmail}`}>
                      {brand.dpoEmail.split('@')[0]}@<wbr />
                      {brand.dpoEmail.split('@')[1]}
                    </a>
                  </strong>
                </div>
              </div>

              <div className="about-contact__actions">
                <a
                  href={`mailto:${brand.email}`}
                  className="btn btn--gold"
                  onClick={() =>
                    notify('Email drafted', {
                      detail: 'Your mail app opens addressed to the digital fulfillment team.',
                    })
                  }
                >
                  <span className="about-contact__email">
                    {emailUser}@<wbr />
                    {emailDomain}
                  </span>
                  <ArrowRight />
                </a>
                <Link to="/booking" className="btn btn--ghost">
                  Reserve a date
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
