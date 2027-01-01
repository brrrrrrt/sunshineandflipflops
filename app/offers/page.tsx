import { currentOffers } from '@/lib/offers';
import { SITE } from '@/lib/site';
import { BOOK, SiteNav, SiteFooter } from '@/components/home/SiteChrome';
import Tracking from '@/components/Tracking';

// Re-check the dates through the day so a finished offer comes down by itself.
export const revalidate = 300;

export const metadata = {
  title: 'Current offers | Sunshine & Flip Flops',
  description: 'Travel offers Mary Augustine can book for you right now.',
};

export default function OffersPage() {
  const offers = currentOffers();
  return (
    <div className="sff">
      <SiteNav home={false} />
      <main className="offers wrap">
        <header>
          <h1>Current offers</h1>
          <p>
            {offers.length
              ? 'Sales I can book for you right now. Prices and cabins change, so call me and I’ll check your dates.'
              : 'Nothing is running right now. Tell me where you want to go and I’ll look for the best price.'}
          </p>
        </header>
        {offers.map((o) => (
          <section key={o.pdf}>
            <div className="what">
              <h2>{o.title}</h2>
              <p>{o.text}</p>
              <p className="by">Book by {o.lastDay}. Restrictions are on the flier.</p>
            </div>
            <div className="sheets">
              {o.pages.map((p) => (
                <a key={p.src} href={o.pdf} target="_blank" rel="noopener">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.src} alt={p.alt} width={p.width} height={p.height} />
                </a>
              ))}
            </div>
            <div className="acts">
              <a className="pill" href={o.pdf} target="_blank" rel="noopener">Open the flier (PDF)</a>
              <a className="pill" href={SITE.phoneHref}>Call {SITE.phone}</a>
            </div>
            <p className="credit">
              This website belongs to and is run by {SITE.owner} of {SITE.name}, a travel advisor. {o.credit}
            </p>
          </section>
        ))}
        {offers.length ? null : (
          <a className="pill" href={BOOK}>Book a free call</a>
        )}
      </main>
      <SiteFooter home={false} />
      <Tracking />
    </div>
  );
}
