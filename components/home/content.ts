/** Copy for the homepage. Mary's own wording, carried over from the previous site. */

export const SPECIALTIES: {
  img: string;
  title: string;
  tag: string;
  text: string;
  list: [string, string][];
}[] = [
  {
    img: 'hammock',
    title: 'All-Inclusive Escapes',
    tag: 'Effortless',
    text: "Resorts where everything is handled before you ask: adult-only retreats, family resorts with kids' clubs, and overwater bungalows with the dining, drinks and activities already included.",
    list: [['Sandals & Beaches', 'Caribbean-wide'], ['Excellence Collection', 'Mexico'], ['Hard Rock Hotels', 'Punta Cana'], ['Secrets & Dreams Resorts', '']],
  },
  {
    img: 'castle',
    title: 'Premier Parks & Resorts',
    tag: 'Family magic',
    text: "Curated itineraries built around smart park-day timing, the right dining reservations, and a pace that fits your family. I plan every Disney trip in the detail I'd want for my own.",
    list: [['Walt Disney World', 'All resorts'], ['Disney Cruise Line', ''], ['Aulani, Disney Resort & Spa', 'Hawaii'], ['Universal Orlando & Epic Universe', '']],
  },
  {
    img: 'pitons',
    title: 'Caribbean Sanctuaries',
    tag: 'Island time',
    text: "Access to the finest resorts across the Caribbean, matched to the trip you have in mind: a quiet private cove, a room with the Pitons in view, or a honeymoon on Bermuda's pink sand.",
    list: [['Saint Lucia', 'Pitons & Soufrière'], ['Bermuda', 'Pink-sand beaches'], ['Turks & Caicos', 'Grace Bay'], ['Antigua, Barbados, St. Vincent', '']],
  },
  {
    img: 'cove',
    title: 'Wellness & Rejuvenation',
    tag: 'Restorative',
    text: 'Luxurious sanctuaries focused on spa treatments, mindful practices and holistic relaxation, for solo resets, mother-daughter weeks, and the trip you take to actually rest.',
    list: [['Sedona & Tucson', 'Desert wellness'], ['Costa Rica', 'Jungle & surf'], ['Bali', 'Restorative immersion'], ['Iceland', 'Thermal & sauna']],
  },
  {
    img: 'cruise',
    title: 'Breathtaking Global Voyages',
    tag: 'By sea',
    text: "Seamlessly orchestrated voyages, from serene river journeys through Europe's vineyard country to cruises along majestic coastlines, with private shore excursions arranged in advance.",
    list: [['Viking & AmaWaterways', 'Rhine, Danube'], ['Celebrity & Virgin Voyages', ''], ['Disney Cruise Line', 'Caribbean & Alaska'], ['Norwegian Fjords', 'Mediterranean']],
  },
];

/** The zoom-through photo wall. Index 7 is the centre photo that fills the screen. */
export const WALL = ['skyline', 'tree', 'parasail', 'sign', 'deck', 'horse', 'bermuda', 'beach', 'castle', 'mexico', 'hammock', 'cove', 'pitons', 'cruise', 'sunset'];

export const PLACES: [string, boolean][] = [
  ['Saint Lucia', false], ['Bermuda', true], ['Walt Disney World', false], ['Aulani', true], ['Turks & Caicos', false],
  ['The Danube', true], ['Punta Cana', false], ['Sedona', true], ['Norwegian Fjords', false], ['Bali', true],
];

export const FAQ: [string, string][] = [
  ['How much does it cost to work with you?', "Using a travel advisor costs you nothing extra. For most leisure trips (Caribbean, Disney, all-inclusive, cruises) my services are completely complimentary. I'm compensated directly by the resorts and cruise lines I book through, at no added cost to you, and often the price is the same or better than booking it yourself. For complex custom itineraries (multi-country, private guides, special-occasion logistics) I charge a flat planning fee, quoted upfront before we start."],
  ['What happens after I book a call?', "We spend 20 to 30 minutes on a friendly, no-pressure call so I can learn what you love (and what you don't). Within a few days I'll send you 2 to 3 thoughtful options with rooms, perks and pricing. You pick one. I handle the rest."],
  ['Do you work with families, couples, solo travelers?', 'All of the above, and multi-generational groups, milestone birthdays, honeymoons, mother-daughter trips and reunions. The more people, the more useful it is to have someone keeping the plates spinning.'],
  ['What if something goes wrong on the trip?', "You have my number. A cancelled flight, a room mix-up, a sudden change in weather: I'm your first call, and I'll work the problem while you stay on vacation. That's the point of having a real person instead of a website."],
  ['How far in advance should I plan?', "Disney and peak Caribbean (Christmas, spring break, July), 9 to 12 months out. Most Caribbean weeks, 4 to 6 months. Last-minute getaways, I can usually find something good with a week's notice if you're flexible."],
];
