import { SITE } from '@/lib/site';
import { GA_ID } from '@/lib/tracking';
import { SiteNav, SiteFooter } from '@/components/home/SiteChrome';
import Tracking from '@/components/Tracking';

// The menu only lists Offers while one is running.
export const revalidate = 300;

export const metadata = {
  title: 'Privacy | Sunshine & Flip Flops',
  description: 'What Sunshine & Flip Flops collects through this website, and how it is used.',
};

export default function PrivacyPage() {
  return (
    <>
      <div className="sff">
        <SiteNav home={false} />
      </div>
      <main className="journal">
        <article className="section privacy" style={{ paddingTop: 'clamp(120px, 14vw, 160px)' }}>
          <div className="container" style={{ maxWidth: 760 }}>
            <h1>Privacy</h1>
            <p className="upd">Last updated December 2026</p>

            <h2>When you send me a note</h2>
            <p>
              The contact form asks for your name, email, the kind of trip you have in mind, how you heard about me, and
              your message. It also records where your visit came from: the tags on the link you followed (for example a
              link in my Instagram bio), the website that sent you here, and the first page you opened. That helps me
              understand which posts and referrals actually reach people.
            </p>
            <p>
              Your note is stored securely and is read only by me. I use it to reply to you and to plan your trip. I never
              sell it or share it for anyone else&apos;s marketing.
            </p>

            {GA_ID ? (
              <>
                <h2>Visit statistics</h2>
                <p>
                  This site uses Google Analytics to count visits, see which pages are read, and count taps on the phone
                  number and contact form. Google sets cookies to do this and does not receive your name or email from
                  me. You can opt out with Google&apos;s{' '}
                  <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer">
                    browser add-on
                  </a>{' '}
                  or by blocking cookies in your browser.
                </p>
              </>
            ) : null}

            <h2>Booking a call</h2>
            <p>
              The booking page asks for your name, email and phone number, and, if you like, what kind of trip you want and
              when. The call goes on my Google Calendar, and Google emails you the invitation. The same details are saved
              with my inquiries so I can prepare for our call.
            </p>

            <h2>Your choices</h2>
            <p>
              To see, correct, or delete what you have sent me, email{' '}
              <a href={`mailto:${SITE.email}`}>{SITE.email}</a> or call <a href={SITE.phoneHref}>{SITE.phone}</a>.
            </p>
          </div>
        </article>
      </main>
      <div className="sff">
        <SiteFooter home={false} />
      </div>
      <Tracking />
    </>
  );
}
