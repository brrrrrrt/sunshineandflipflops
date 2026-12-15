import { SITE } from '@/lib/site';
import { SOCIAL } from '@/lib/tracking';
import NavBehavior from './NavBehavior';
import './home.css';

// Booking link comes from env (see lib/site.ts); this is the same public scheduling page as a fallback.
export const BOOK =
  SITE.bookingUrl ||
  'https://calendar.google.com/calendar/appointments/schedules/AcZssZ3ecaE6x5KLj8a-TO4RE1esq7sntgDHN6293GE9zaqQxcy9SUczfGgGkHkxiQsgH_l5LSEsrkB_?gv=true';

const NAV: [string, string][] = [
  ['#about', 'About Mary'],
  ['#spec', 'Specialties'],
  ['#wall', 'Postcards'],
  ['/blog', 'Journal'],
  ['#faq', 'FAQ'],
  ['#contact', 'Contact'],
];

// On the homepage the section links are in-page anchors; everywhere else they point back to the homepage.
const links = (home: boolean) => NAV.map(([h, l]) => [h.startsWith('#') && !home ? `/${h}` : h, l] as const);

/** Top bar, full-screen menu and the Book pill. Shared by the homepage and the Journal so they match. */
export function SiteNav({ home }: { home: boolean }) {
  const items = links(home);
  return (
    <>
      <nav aria-label="Primary" className={home ? undefined : 'solid'} data-static={home ? undefined : ''}>
        <a className="brand" href={home ? '#hero' : '/'}>
          Sunshine <i>&amp;</i> Flip Flops
        </a>
        <div className="links">
          {items.map(([h, l]) => (
            <a key={h} href={h}>{l}</a>
          ))}
        </div>
        <button id="menuBtn" type="button" aria-expanded="false" aria-controls="menu">
          Menu
        </button>
      </nav>
      <div id="menu">
        {items.map(([h, l]) => (
          <a key={h} href={h}>{l}</a>
        ))}
      </div>
      <a className="book" href={BOOK} target="_blank" rel="noopener noreferrer">
        <span className="dot" />
        Book a free call
      </a>
      <NavBehavior />
    </>
  );
}

export function SiteFooter({ home }: { home: boolean }) {
  const items = links(home);
  return (
    <footer>
      <div className="g">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="logo" src="/img/home/logo.webp" alt="Sunshine & Flip Flops" loading="lazy" />
          <p style={{ maxWidth: '32ch' }}>A boutique travel concierge designing journeys where care meets luxury.</p>
        </div>
        <div>
          <h4>Explore</h4>
          {items.map(([h, l]) => (
            <a key={h} href={h}>{l}</a>
          ))}
        </div>
        <div>
          <h4>Reach Mary</h4>
          <a href={SITE.phoneHref}>{SITE.phone}</a>
          <a href={`mailto:${SITE.email}`}>Email Mary</a>
          <a href={BOOK} target="_blank" rel="noopener noreferrer">Book a call</a>
        </div>
        {SOCIAL.length ? (
          <div>
            <h4>Follow</h4>
            {SOCIAL.map(([label, url]) => (
              <a key={label} href={url} target="_blank" rel="noopener noreferrer">{label}</a>
            ))}
          </div>
        ) : null}
      </div>
      <div className="legal">
        <span>&copy; {new Date().getFullYear()} Sunshine &amp; Flip Flops. Travel by Mary Augustine.</span>
        <span>{SITE.legal.californiaSot} &middot; {SITE.legal.floridaSot}</span>
        <a href="/privacy" className="priv">Privacy</a>
        <span className="aff">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/home/affiliate.webp" alt="" loading="lazy" />
          {SITE.legal.affiliate}
        </span>
      </div>
    </footer>
  );
}
