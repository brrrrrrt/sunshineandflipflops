import { SITE } from '@/lib/site';
import Tracking from '@/components/Tracking';
import CallBooker from './CallBooker';
import './call.css';

// Keeps the number on one line.
const PHONE = SITE.phone.replace(' ', '\u00a0').replace('-', '\u2011');

export type Trip = 'any' | 'honeymoon';

const COPY = {
  honeymoon: {
    title: 'Let’s plan your honeymoon.',
    text: 'Pick a time that works for you both. We talk for 20 to 30 minutes, then you get two or three trips to choose from.',
    img: '/img/home/cove.webp',
    alt: 'A quiet pink-sand cove between the rocks in Bermuda',
  },
  any: {
    title: 'Let’s talk about your trip.',
    text: 'Pick a time that works for you. We talk for 20 to 30 minutes, then you get two or three trips to choose from.',
    img: '/img/home/pitons.webp',
    alt: 'Sailing past the Pitons, Saint Lucia',
  },
} as const;

/** The page every printed QR code and the link in bio open. Built for a phone held in one hand. */
export default function CallPage({ trip }: { trip: Trip }) {
  const c = COPY[trip];
  return (
    <div className={`call ${trip}`}>
      <a className="brand" href="/">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/call/logo.webp" alt="Sunshine & Flip Flops" width={360} height={300} />
      </a>
      <div className="pic">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={c.img} alt={c.alt} fetchPriority="high" />
      </div>
      <main>
        <header>
          <h1>{c.title}</h1>
          <p>{c.text} Free for most trips.</p>
        </header>
        <CallBooker trip={trip} />
        <footer>
          <p>
            Rather just call? <a href={SITE.phoneHref}>{PHONE}</a>
          </p>
          <p className="fine">
            Mary Augustine, {SITE.legal.affiliate}. {SITE.legal.californiaSot}. {SITE.legal.floridaSot}.{' '}
            <a href="/privacy">Privacy</a>
          </p>
        </footer>
      </main>
      <Tracking />
    </div>
  );
}
