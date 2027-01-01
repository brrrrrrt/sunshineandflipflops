/**
 * Supplier fliers shown on /offers. An offer hides itself once its last day is over (Eastern time),
 * and the "Offers" links disappear when nothing is running.
 * Files live in public/offers. Keep supplier names out of file names and addresses: some suppliers' rules forbid it.
 */
export type Offer = {
  title: string;
  text: string;
  /** Last day to book, as shown to visitors. */
  lastDay: string;
  /** The moment it comes down. */
  ends: string;
  pdf: string;
  pages: { src: string; alt: string; width: number; height: number }[];
  /** Trademark line the supplier asks for. */
  credit: string;
};

const OFFERS: Offer[] = [
  {
    title: 'Viking® 30th Anniversary Sale',
    text: 'River, ocean and expedition voyages for 2027 to 2029, with a $25 deposit and free international airfare on select sailings.',
    lastDay: 'January 31, 2027',
    ends: '2027-02-01T00:00:00-05:00',
    pdf: '/offers/january-2027-cruises.pdf',
    pages: [
      {
        src: '/offers/january-2027-rivers.webp',
        alt: 'Viking river voyages flier: popular itineraries with starting prices, and Mary’s contact details. The full text is in the PDF.',
        width: 1403,
        height: 1785,
      },
      {
        src: '/offers/january-2027-oceans.webp',
        alt: 'Viking ocean and expedition voyages flier: popular itineraries with starting prices, and Mary’s contact details. The full text is in the PDF.',
        width: 1403,
        height: 1785,
      },
    ],
    credit: 'The Viking® name and marks are owned by Viking River Cruises, Inc. or its affiliates.',
  },
];

export const currentOffers = (now = Date.now()) => OFFERS.filter((o) => now < Date.parse(o.ends));
