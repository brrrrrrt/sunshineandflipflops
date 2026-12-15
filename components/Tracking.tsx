import Script from 'next/script';
import { GA_ID, SOURCE_KEY } from '@/lib/tracking';

/**
 * Remembers where this visit came from (the utm tags on a bio or post link,
 * otherwise the site that linked here) so the contact form can send it with
 * the inquiry. Loads Google Analytics only when NEXT_PUBLIC_GA_ID is set, and
 * then also counts inquiries (generate_lead) and taps on the phone number.
 */
const CAPTURE = `(function(){try{
var k=${JSON.stringify(SOURCE_KEY)};
if(!sessionStorage.getItem(k)){
var q=new URLSearchParams(location.search),s={};
['source','medium','campaign','content'].forEach(function(n){var v=q.get('utm_'+n);if(v)s[n]=v.slice(0,120)});
if(document.referrer){try{var r=new URL(document.referrer);if(r.host!==location.host)s.referrer=r.host}catch(e){}}
s.landing=location.pathname.slice(0,200);
sessionStorage.setItem(k,JSON.stringify(s));}
}catch(e){}
window.sffTrack=function(n,p){if(typeof window.gtag==='function')window.gtag('event',n,p||{})};
document.addEventListener('click',function(e){var a=e.target&&e.target.closest&&e.target.closest('a[href^="tel:"],a[href^="mailto:"]');
if(a)window.sffTrack(a.href.indexOf('tel:')===0?'call_click':'email_click',{location:location.pathname})});
})();`;

export default function Tracking() {
  return (
    <>
      <Script id="sff-source" strategy="afterInteractive">{CAPTURE}</Script>
      {GA_ID ? (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`} strategy="afterInteractive" />
          <Script id="sff-ga" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',${JSON.stringify(GA_ID)});`}
          </Script>
        </>
      ) : null}
    </>
  );
}
