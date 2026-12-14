import Image from 'next/image';
import type { Postcard } from '@/lib/types';
import { SITE } from '@/lib/site';
import { SPECIALTIES, WALL, PLACES, FAQ } from './content';
import HomeContact from './HomeContact';
import HomeMotion from './HomeMotion';
import './home.css';

// Booking link comes from env (see lib/site.ts); this is the same public scheduling page as a fallback.
const BOOK =
  SITE.bookingUrl ||
  'https://calendar.google.com/calendar/appointments/schedules/AcZssZ3ecaE6x5KLj8a-TO4RE1esq7sntgDHN6293GE9zaqQxcy9SUczfGgGkHkxiQsgH_l5LSEsrkB_?gv=true';

const INTRO =
  "A boutique travel service for the trips you've been meaning to take, planned start to finish so all you have to do is show up.";

const NAV: [string, string][] = [
  ['#about', 'About Mary'],
  ['#spec', 'Specialties'],
  ['#wall', 'Postcards'],
  ['/blog', 'Journal'],
  ['#faq', 'FAQ'],
  ['#contact', 'Contact'],
];

function Img({ k, alt, sizes, priority }: { k: string; alt: string; sizes: string; priority?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/img/home/${k}.webp`}
      srcSet={`/img/home/${k}-s.webp 900w, /img/home/${k}.webp 1800w`}
      sizes={sizes}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
    />
  );
}

const Line = ({ children }: { children: React.ReactNode }) => (
  <span className="line">
    <span>{children}</span>
  </span>
);

export default function Home({ postcards }: { postcards: Postcard[] }) {
  return (
    <div className="sff">
      <div id="loader" aria-hidden="true">
        <div className="sun" />
        <div className="who">Sunshine &amp; Flip Flops. Curated travel by Mary Augustine.</div>
        <div className="count">0</div>
      </div>

      <nav aria-label="Primary">
        <a className="brand" href="#hero">
          Sunshine <i>&amp;</i> Flip Flops
        </a>
        <div className="links">
          {NAV.map(([h, l]) => (
            <a key={h} href={h}>{l}</a>
          ))}
        </div>
        <button id="menuBtn" type="button" aria-expanded="false" aria-controls="menu">
          Menu
        </button>
      </nav>
      <div id="menu">
        {NAV.map(([h, l]) => (
          <a key={h} href={h}>{l}</a>
        ))}
      </div>
      <a className="book" href={BOOK} target="_blank" rel="noopener noreferrer">
        <span className="dot" />
        Book a free call
      </a>

      <header id="hero">
        <div className="media">
          <Img k="sunset" alt="Sunset over a quiet Caribbean beach" sizes="100vw" priority />
        </div>
        <div className="copy">
          <h1>
            <Line>Don&apos;t just travel,</Line>
            <Line><span className="serif">live it.</span></Line>
          </h1>
        </div>
        <div className="meta">
          <span>Curated travel by Mary Augustine</span>
          <span>Caribbean, Disney, cruises, wellness</span>
          <span style={{ textAlign: 'right' }}>Scroll to begin</span>
        </div>
      </header>

      <main>
        <section id="intro">
          <div className="label">Care meets luxury</div>
          <p className="big">
            {INTRO.split(' ').map((w, i) => (
              <span className="w" key={i}>{w}{' '}</span>
            ))}
          </p>
          <div className="row">
            <p>
              From your first inquiry until you return home, every detail of your adventure is crafted with attention. Using a travel advisor costs you nothing extra on most leisure trips.
            </p>
            <a className="pill" href="#spec">
              See specialties <span aria-hidden="true">&rarr;</span>
            </a>
          </div>
        </section>

        <section id="about">
          <div className="ph">
            <Img k="mary" alt="Mary Augustine on a Caribbean evening" sizes="(max-width:899px) 100vw, 50vw" />
          </div>
          <div className="txt">
            <div className="label">Meet your planner</div>
            <h2 className="split">
              <Line>A career in care,</Line>
              <Line>a calling to <span className="serif">adventure.</span></Line>
            </h2>
            <blockquote className="fade">Life&apos;s most precious luxury is not a possession, it is time.</blockquote>
            <p className="fade">
              A bucket list isn&apos;t for someday; it&apos;s a calling to embrace happiness and adventure now. After many years in healthcare I learned that the moments that matter most are the ones we don&apos;t get back.
            </p>
            <p className="fade">
              The journeys I design turn those fleeting moments into vibrant, lasting memories, where impeccable hospitality meets thoughtful, personal care.
            </p>
            <div className="sig fade">Mary</div>
          </div>
        </section>

        <section id="spec">
          <div className="head">
            <h2 className="split">
              <Line>Five ways</Line>
              <Line><span className="serif">to go.</span></Line>
            </h2>
            <p>Every itinerary is custom, but most of what I plan falls into one of these worlds.</p>
          </div>
          <div className="ride">
            <div className="track" id="track">
              {SPECIALTIES.map((s, i) => (
                <article className="card" key={s.title}>
                  <div className="pic">
                    <Img k={s.img} alt={s.title} sizes="(max-width:899px) 100vw, 45vw" />
                  </div>
                  <div className="txt">
                    <div className="idx">
                      <span>Specialty {i + 1} of 5</span>
                      <span>{s.tag}</span>
                    </div>
                    <h3>{s.title}</h3>
                    <div className="tag">{s.tag}</div>
                    <p className="d">{s.text}</p>
                    <ul>
                      {s.list.map(([a, b]) => (
                        <li key={a}>
                          <span>{a}</span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="wall" aria-label="Postcards from recent journeys">
          <div className="stage">
            <div className="intro">
              <h2>Postcards from recent journeys.</h2>
            </div>
            <div className="grid" id="grid">
              {WALL.map((k, i) => (
                <figure key={k} className={i === 7 ? 'c' : undefined}>
                  <Img k={k} alt="" sizes={i === 7 ? '100vw' : '22vw'} />
                </figure>
              ))}
            </div>
            <div className="over">
              <div>
                <h2>Every place I send you, I&apos;ve been.</h2>
                <p>Or my trusted partners have.</p>
              </div>
            </div>
          </div>
        </section>

        <section id="cards">
          <div className="top wrap">
            <h2>Real moments, lived firsthand.</h2>
            <div className="ctl">
              <button id="prev" type="button" aria-label="Previous postcard">&larr;</button>
              <button id="next" type="button" aria-label="Next postcard">&rarr;</button>
            </div>
          </div>
          {/* Postcards are managed by Mary in the Studio */}
          <div id="strip" tabIndex={0} aria-label="Postcards">
            {postcards.map((p) => (
              <figure key={p.id}>
                <div className="im">
                  <Image src={p.image} alt={`${p.destination}, ${p.title}`} width={760} height={950} sizes="(max-width:899px) 70vw, 26vw" />
                </div>
                <figcaption>
                  <b>{p.destination}</b>
                  <span>{p.title}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <div id="marq" aria-hidden="true">
          <div className="in" id="marqIn">
            {[0, 1].map((r) =>
              PLACES.map(([p, it]) => <span key={`${r}${p}`}>{it ? <i>{p}</i> : p}</span>),
            )}
          </div>
        </div>

        <section id="how">
          <div className="label">How it works</div>
          <h2 className="split" style={{ marginTop: 20 }}>
            <Line>One call.</Line>
            <Line><span className="serif">Then I take it</span></Line>
            <Line><span className="serif">from here.</span></Line>
          </h2>
          <div className="steps">
            <div className="step fade">
              <b>20</b>
              <h3>A friendly, no-pressure call</h3>
              <p>We spend 20 to 30 minutes so I can learn what you love, and what you don&apos;t.</p>
            </div>
            <div className="step fade">
              <b>2&ndash;3</b>
              <h3>Thoughtful options, within days</h3>
              <p>Rooms, perks and pricing laid out side by side, so the choice is easy.</p>
            </div>
            <div className="step fade">
              <b>1</b>
              <h3>You pick one. I handle the rest.</h3>
              <p>And if something goes wrong on the trip, you have my number. I work the problem while you stay on vacation.</p>
            </div>
          </div>
          <div className="free fade">
            <h3>
              Costs you <span className="serif">nothing extra.</span>
            </h3>
            <p>
              For most leisure trips my services are complimentary: I&apos;m compensated directly by the resorts and cruise lines I book through, at no added cost to you. Complex custom itineraries carry a flat planning fee, quoted upfront.
            </p>
          </div>
        </section>

        <section id="faq">
          <div className="intro">
            <h2 className="split">
              <Line>Before</Line>
              <Line><span className="serif">you book.</span></Line>
            </h2>
            <p>Don&apos;t see your question? Send a quick note, I&apos;m easy to reach.</p>
          </div>
          <div>
            {FAQ.map(([q, a], i) => (
              <details key={q} open={i === 0}>
                <summary>
                  {q}
                  <i aria-hidden="true" />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section id="contact">
          <div className="side">
            <div className="label">Get in touch</div>
            <h2 style={{ marginTop: 18 }}>
              Tell me about <span className="serif">your trip.</span>
            </h2>
            <p>Prefer to write it out? Send me the details and I&apos;ll follow up personally. No bots, no call center.</p>
            <a href={SITE.phoneHref}>{SITE.phone}</a>
            <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
          </div>
          <HomeContact />
        </section>

        <section id="go">
          <Img k="pitons" alt="Sailing past the Pitons, Saint Lucia" sizes="100vw" />
          <div className="in">
            <h2 className="split">
              <Line>Let&apos;s</Line>
              <Line><span className="serif">go.</span></Line>
            </h2>
            <div className="row">
              <p>Your next trip begins with a conversation. Tell me who&apos;s traveling and what you&apos;re dreaming of, I&apos;ll take it from there.</p>
              <a className="pill solid" href={BOOK} target="_blank" rel="noopener noreferrer">
                Book a free call <span aria-hidden="true">&rarr;</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="g">
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="logo" src="/img/home/logo.webp" alt="Sunshine & Flip Flops" loading="lazy" />
            <p style={{ maxWidth: '32ch' }}>A boutique travel concierge designing journeys where care meets luxury.</p>
          </div>
          <div>
            <h4>Explore</h4>
            {NAV.map(([h, l]) => (
              <a key={h} href={h}>{l}</a>
            ))}
          </div>
          <div>
            <h4>Reach Mary</h4>
            <a href={SITE.phoneHref}>{SITE.phone}</a>
            <a href={`mailto:${SITE.email}`}>Email Mary</a>
            <a href={BOOK} target="_blank" rel="noopener noreferrer">Book a call</a>
          </div>
          <div>
            <h4>Follow</h4>
            <a href="#">Instagram</a>
            <a href="#">Facebook</a>
            <a href="#">Pinterest</a>
          </div>
        </div>
        <div className="legal">
          <span>&copy; {new Date().getFullYear()} Sunshine &amp; Flip Flops. Travel by Mary Augustine.</span>
          <span>{SITE.legal.californiaSot} &middot; {SITE.legal.floridaSot}</span>
          <span className="aff">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/home/affiliate.webp" alt="" loading="lazy" />
            {SITE.legal.affiliate}
          </span>
        </div>
      </footer>

      <HomeMotion />
    </div>
  );
}
