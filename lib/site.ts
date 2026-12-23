/**
 * Single source of truth for public business info shown on the marketing
 * site. This is public content (it renders for every visitor), not secrets.
 * The booking URL is sourced from env so it can be rotated without a code
 * change and stays out of the committed repo.
 */
export const SITE = {
  name: 'Sunshine & Flip Flops',
  owner: 'Mary Augustine',
  phone: '(267) 639-0405',
  phoneHref: 'tel:+12676390405',
  email: 'maryaugustine@sunshineandflipflops.net',
  legal: {
    californiaSot: 'California SOT #2158353-50',
    floridaSot: 'Florida SOT Ref. #ST44927',
    affiliate: 'Authorized Cornerstone Affiliate',
  },
  // Google's own appointment page: the backup on /call when the calendar can't be reached.
  bookingUrl:
    process.env.NEXT_PUBLIC_BOOKING_URL ||
    'https://calendar.google.com/calendar/appointments/schedules/AcZssZ3ecaE6x5KLj8a-TO4RE1esq7sntgDHN6293GE9zaqQxcy9SUczfGgGkHkxiQsgH_l5LSEsrkB_?gv=true',
} as const;
