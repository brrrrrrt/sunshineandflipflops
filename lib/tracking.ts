/**
 * Lead-source tracking settings. Everything here is public (it renders for
 * every visitor). Google Analytics and Search Console stay OFF until their
 * IDs are set as build variables in Cloudflare:
 *   NEXT_PUBLIC_GA_ID            Google Analytics 4 Measurement ID (G-XXXXXXX)
 *   NEXT_PUBLIC_GSC_VERIFICATION Search Console HTML-tag "content" value
 *   NEXT_PUBLIC_INSTAGRAM_URL    Mary's Instagram profile (shows in the footer)
 *   NEXT_PUBLIC_FACEBOOK_URL     Mary's Facebook profile (shows in the footer)
 */
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? '';
export const GSC_VERIFICATION = process.env.NEXT_PUBLIC_GSC_VERIFICATION ?? '';

export const SOCIAL: [string, string][] = (
  [
    ['Instagram', process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? ''],
    ['Facebook', process.env.NEXT_PUBLIC_FACEBOOK_URL ?? ''],
  ] as [string, string][]
).filter(([, url]) => /^https:\/\//.test(url));

/** Answers for "How did you hear about me?" on the contact form. */
export const HEARD_FROM = [
  'Instagram',
  'Facebook',
  'A friend or family member',
  'Google or another search',
  'Cornerstone',
  'I have traveled with Mary before',
  'Something else',
] as const;

/** sessionStorage key holding where this visit came from (set by components/Tracking.tsx). */
export const SOURCE_KEY = 'sff_source';

export type VisitSource = {
  source?: string;
  medium?: string;
  campaign?: string;
  content?: string;
  referrer?: string;
  landing?: string;
};

/** Browser only: what components/Tracking.tsx remembered about this visit. */
export function visitSource(): VisitSource {
  try {
    return JSON.parse(sessionStorage.getItem(SOURCE_KEY) || '{}') as VisitSource;
  } catch {
    return {};
  }
}

/** One readable line, e.g. "instagram / social / bio (landed on /)". */
export function describeSource(s: VisitSource | null): string {
  if (!s) return 'direct';
  const tags = [s.source, s.medium, s.campaign, s.content].filter(Boolean).join(' / ');
  const head = tags || s.referrer || 'direct';
  return s.landing ? `${head} (landed on ${s.landing})` : head;
}
