// Restaurants are real (see the sources on each). People, ratings and
// reviews are DEMO CONTENT written for the MTC demo, not real reviews.
import certifiedData from './certified.json';
import type { HalalCheck, HalalPrefs, Privacy, Rating, Restaurant, User } from './types';

export const ME = 'u_omar';

export const users: User[] = [
  { id: 'u_omar', name: 'Abdulhadi', handle: 'abdulhadi', school: 'USC', year: "'28", bio: 'Will drive 40 minutes for good shawarma.', tint: '#C9B79C' },
  { id: 'u_yasa', name: 'Amir Mamoon', handle: 'amir', school: 'USC', bio: 'Sufra team.', tint: '#D9A68C' },
  { id: 'u_moussa', name: 'Azam Modan', handle: 'azam', school: 'USC', bio: 'Sufra team.', tint: '#9FB0A0' },
  { id: 'u_rahat', name: 'Rahat Khan', handle: 'rahat', school: 'USC', bio: 'Sufra team.', tint: '#C4A9C9' },
  { id: 'u_mohammed', name: 'Mohammed Oonwala', handle: 'mohammed', school: 'USC', bio: 'Sufra team.', tint: '#A9BCD0' },
  { id: 'u_ahmed', name: 'Ahmed Atafadeel', handle: 'ahmed', school: 'USC', bio: 'Sufra team.', tint: '#D8C27E' },
  { id: 'u_layla', name: 'Nadir Ibrahim', handle: 'nadir', school: 'USC', bio: 'Sufra team.', tint: '#E0B4B4' },
  { id: 'u_hamza', name: 'Moiz Alam', handle: 'moiz', school: 'USC', bio: 'Sufra team.', tint: '#B8C49A' },
  { id: 'u_sumaya', name: 'Sumaya Ali', handle: 'sumaya', school: 'Cal State LA', bio: 'Somali food is underrated. Fight me.', tint: '#C7B08E' },
  { id: 'u_bilal', name: 'Bilal Rahman', handle: 'bilalr', school: 'USC', bio: 'Ramen tourist.', tint: '#9EB5B9' },
  { id: 'u_noor', name: 'Noor Siddiqui', handle: 'noor', school: 'UCLA', bio: 'Collecting chai spots.', tint: '#D4B6A0' },
];

/** Who follows whom. Abdulhadi follows the team plus a couple of others. */
export const follows: Record<string, string[]> = {
  u_omar: ['u_yasa', 'u_moussa', 'u_rahat', 'u_mohammed', 'u_ahmed', 'u_layla', 'u_hamza'],
  u_yasa: ['u_omar', 'u_moussa', 'u_ahmed', 'u_rahat'],
  u_moussa: ['u_omar', 'u_yasa', 'u_sumaya'],
  u_rahat: ['u_omar', 'u_ahmed', 'u_mohammed'],
  u_mohammed: ['u_omar', 'u_rahat', 'u_hamza'],
  u_ahmed: ['u_omar', 'u_yasa', 'u_rahat', 'u_moussa', 'u_mohammed'],
  u_layla: ['u_noor'],
  u_hamza: ['u_mohammed'],
  u_sumaya: ['u_moussa'],
  u_bilal: [],
  u_noor: ['u_layla'],
};

export const wantToTry: Record<string, string[]> = {
  u_omar: ['r_urbanskillet', 'r_banadir'],
};

// ── Restaurants ────────────────────────────────────────────────────────────
// Real LA restaurants that publicly say they're fully halal. Halal facts come
// only from the linked source; anything a source doesn't state is `null` and
// shows as "Not confirmed yet". None of these have been verified by the Sufra
// team yet, so every one is `path: 'listed'`. Coordinates are approximate
// (good enough for map pins); confirm before launch. Info checked Nov 2026.

const zabihah = (id: string, slug: string) => ({ label: 'Zabihah.com listing', url: `https://www.zabihah.com/restaurants/${id}/${slug}` });
const discoverLA = { label: 'Discover Los Angeles halal guide', url: 'https://www.discoverlosangeles.com/halal' };
const secretLA = { label: 'Secret Los Angeles, best halal 2026', url: 'https://secretlosangeles.com/best-halal-restaurants-in-los-angeles-2026/' };

const curated: Restaurant[] = [
  {
    id: 'r_anwars', name: "Anwar's Kitchen", cuisine: 'Mediterranean', neighborhood: 'Downtown', address: '217 E 8th St',
    price: 2, lat: 34.0410, lng: -118.2520, motif: 'grill',
    dishes: ['mediterranean', 'shawarma plate', 'house salad', 'hummus'],
    halal: { path: 'listed', verifiedAt: '2026-11', zabiha: null, slaughter: null, servesAlcohol: false, servesPork: false, crossContamination: null,
      note: 'Management says the food is “100% certified halal”; the certifier isn’t named yet.',
      source: zabihah('cbd4f961-7767-11ef-95ae-6045bdeb9f57', 'anwars-los-angeles-ca') },
  },
  {
    id: 'r_dogschicks', name: 'Dogs Chicks', cuisine: 'Hot dogs & chicken', neighborhood: 'Westlake', address: '1551 W 7th St',
    price: 1, lat: 34.0545, lng: -118.2715, motif: 'chicken',
    dishes: ['hot dogs', 'popcorn chicken', 'hot chicken', 'fries', 'pastrami'],
    halal: { path: 'listed', verifiedAt: '2026-11', zabiha: null, slaughter: null, servesAlcohol: false, servesPork: false, crossContamination: null,
      note: 'Chicken, sausage and pastrami are halal. Management says the chili sauce is not, so skip it. Open till 2 a.m.',
      items: [
        { name: 'Chicken', halal: true },
        { name: 'Sausage', halal: true },
        { name: 'Pastrami', halal: true },
        { name: 'Chili sauce', halal: false, note: 'Management says it isn’t halal.' },
      ],
      source: zabihah('cbe2cd96-7767-11ef-95ae-6045bdeb9f57', 'dogs-chicks-los-angeles-ca') },
  },
  {
    id: 'r_shandiz', name: 'Shandiz Vanak', cuisine: 'Persian', neighborhood: 'Fashion District', address: '109 E 9th St',
    price: 1, lat: 34.0395, lng: -118.2555, motif: 'grill',
    dishes: ['koobideh', 'chicken thigh kebab', 'kebab', 'rice'],
    halal: { path: 'listed', verifiedAt: '2026-11', zabiha: null, slaughter: null, servesAlcohol: null, servesPork: false, crossContamination: null,
      source: discoverLA },
  },
  {
    id: 'r_biriyani', name: 'Biriyani Kabob House', cuisine: 'Bangladeshi', neighborhood: 'Koreatown', address: '3525 W 3rd St',
    price: 1, lat: 34.0690, lng: -118.2985, motif: 'bowl',
    dishes: ['biryani', 'seekh kebab', 'lamb curry', 'chicken tikka masala', 'saag paneer'],
    halal: { path: 'listed', verifiedAt: '2026-11', zabiha: null, slaughter: null, servesAlcohol: false, servesPork: false, crossContamination: null,
      source: zabihah('cb121753-7767-11ef-95ae-6045bdeb9f57', 'biriyani-kabob-los-angeles-ca') },
  },
  {
    id: 'r_quebobs', name: 'Quebobs', cuisine: 'Mediterranean', neighborhood: 'Baldwin Hills', address: '3560 S La Cienega Blvd',
    price: 1, lat: 34.0230, lng: -118.3720, motif: 'grill',
    dishes: ['surf & turf kebab', 'lamb kebab', 'gyro', 'wrap', 'bean soup'],
    halal: { path: 'listed', verifiedAt: '2026-11', zabiha: true, slaughter: null, servesAlcohol: null, servesPork: false, crossContamination: null,
      note: 'Described as a zabiha halal menu.',
      source: discoverLA },
  },
  {
    id: 'r_jerusalem', name: 'Jerusalem Chicken', cuisine: 'Palestinian', neighborhood: 'Windsor Hills', address: '4448 W Slauson Ave',
    price: 1, lat: 33.9890, lng: -118.3390, motif: 'chicken',
    dishes: ['lemon garlic chicken', 'musakhan', 'falafel pita', 'fasoulya', 'palestinian salad'],
    halal: { path: 'listed', verifiedAt: '2026-11', zabiha: null, slaughter: null, servesAlcohol: false, servesPork: false, crossContamination: null,
      note: 'Management says “100% halal”; a halal sign is on display.',
      source: zabihah('cbcf3a60-7767-11ef-95ae-6045bdeb9f57', 'jerusalem-chicken-los-angeles-ca') },
  },
  {
    id: 'r_supdumpling', name: 'Super Dumpling', cuisine: 'Chinese', neighborhood: 'Culver City', address: '6000 Sepulveda Blvd, Ste 1161',
    price: 1, lat: 33.9855, lng: -118.3935, motif: 'noodle',
    dishes: ['soup dumplings', 'potstickers', 'dumplings'],
    halal: { path: 'listed', verifiedAt: '2026-11', zabiha: null, slaughter: null, servesAlcohol: null, servesPork: false, crossContamination: null,
      source: secretLA },
  },
  {
    id: 'r_banadir', name: 'Banadir Somali Restaurant', cuisine: 'Somali', neighborhood: 'Inglewood', address: '137 W Arbor Vitae St',
    price: 2, lat: 33.9530, lng: -118.3555, motif: 'bowl',
    dishes: ['goat and rice', 'chicken suqaar', 'suqaar', 'tilapia', 'salmon'],
    halal: { path: 'listed', verifiedAt: '2026-11', zabiha: null, slaughter: null, servesAlcohol: false, servesPork: false, crossContamination: null,
      source: zabihah('ca670d78-7767-11ef-95ae-6045bdeb9f57', 'banadir-inglewood-ca') },
  },
  {
    id: 'r_cedars', name: "Cedar's Halal Meat Market & Grill", cuisine: 'Mexican & Lebanese', neighborhood: 'Bell', address: '4846 Florence Ave',
    price: 1, lat: 33.9745, lng: -118.1830, motif: 'taco',
    dishes: ['birria', 'birria quesadilla', 'carne asada tacos', 'tacos'],
    halal: { path: 'listed', verifiedAt: '2026-11', zabiha: null, slaughter: null, servesAlcohol: false, servesPork: false, crossContamination: null,
      note: 'Taco grill inside a halal meat market; the listing says “100% halal meat.”',
      source: zabihah('cace05fe-7767-11ef-95ae-6045bdeb9f57', 'cedars-halal-meat-market-bell-ca') },
  },
  {
    id: 'r_papi', name: 'Papi Tacos & Churros', cuisine: 'Mexican', neighborhood: 'Hollywood', address: '1320 Vine St',
    price: 2, lat: 34.0940, lng: -118.3270, motif: 'taco',
    dishes: ['quesataco', 'mulita', 'consomé', 'tacos', 'churros'],
    halal: { path: 'listed', verifiedAt: '2026-11', zabiha: null, slaughter: null, servesAlcohol: false, servesPork: false, crossContamination: null,
      note: 'Halal chicken and beef from a Muslim meat distributor.',
      source: zabihah('cbe2c522-7767-11ef-95ae-6045bdeb9f57', 'papi-tacos-churros-los-angeles-ca') },
  },
  {
    id: 'r_hummushouse', name: 'Hummus House', cuisine: 'Middle Eastern', neighborhood: 'Hawthorne', address: '12211 Hawthorne Blvd',
    price: 2, lat: 33.9205, lng: -118.3525, motif: 'flatbread',
    dishes: ['shawarma', 'kafta kebab', 'hummus', 'falafel', 'baklava', 'fried chicken', 'burger'],
    halal: { path: 'listed', verifiedAt: '2026-11', zabiha: null, slaughter: null, servesAlcohol: false, servesPork: false, crossContamination: null,
      note: 'Owners will share their halal meat supplier’s contact on request.',
      source: zabihah('ca75d47c-7767-11ef-95ae-6045bdeb9f57', 'the-hummus-hawthorne-ca') },
  },
  {
    id: 'r_nomad', name: 'Nomad Asian Bistro', cuisine: 'Chinese', neighborhood: 'Long Beach', address: '6563 E Pacific Coast Hwy',
    price: 2, lat: 33.7619, lng: -118.1341, motif: 'noodle',
    dishes: ['scallion pancake', 'orange chicken', 'fried rice', 'noodles', 'chinese'],
    halal: { path: 'certified', certifier: 'HFSAA', verifiedAt: '2026-12', zabiha: null, slaughter: 'hand', servesAlcohol: false, servesPork: false, crossContamination: null,
      note: 'Listed as certified by HFSAA. Its Zabihah listing says all food is certified halal, hand-slaughtered, and no alcohol is allowed.',
      source: zabihah('0fde1c43-8aeb-4e80-abe5-4e459ff82f9b', 'nomad-asian-long-beach-ca') },
  },
  {
    id: 'r_zamzam', name: 'Zam Zam Foods', cuisine: 'Pakistani', neighborhood: 'Hawthorne', address: '13645 S Inglewood Ave',
    price: 2, lat: 33.9070, lng: -118.3610, motif: 'bowl',
    dishes: ['karachi biryani', 'biryani', 'goat biryani', 'chandan kabab', 'tandoori chicken'],
    halal: { path: 'certified', certifier: 'HFSAA', verifiedAt: '2026-11', zabiha: true, slaughter: 'hand', servesAlcohol: false, servesPork: false, crossContamination: null,
      note: 'Listed as certified in HFSAA’s Los Angeles directory. Zabiha and hand-slaughter details are from its Zabihah listing.',
      source: { label: 'HFSAA Los Angeles directory', url: 'https://www.hfsaa.org/losangeles' } },
  },
  {
    id: 'r_alwatan', name: 'Al Watan Halal Tandoori', cuisine: 'Pakistani', neighborhood: 'Hawthorne', address: '13619 S Inglewood Ave',
    price: 1, lat: 33.9075, lng: -118.3612, motif: 'bowl',
    dishes: ['haleem', 'biryani', 'mixed tandoori', 'pakoras', 'naan', 'kheer'],
    halal: { path: 'listed', verifiedAt: '2026-11', zabiha: null, slaughter: null, servesAlcohol: null, servesPork: false, crossContamination: null,
      note: 'Has a prayer room and a separate family dining space.',
      source: secretLA },
  },
  {
    id: 'r_fatimas', name: "Fatima's Grill", cuisine: 'Lebanese-Mexican', neighborhood: 'Downey', address: '7840 Firestone Blvd',
    price: 1, lat: 33.9385, lng: -118.1370, motif: 'taco',
    dishes: ['birria tacos', 'birria', 'shawarma wrap', 'loaded fries', 'hot cheetos quesadilla'],
    halal: { path: 'listed', verifiedAt: '2026-11', zabiha: null, slaughter: null, servesAlcohol: null, servesPork: false, crossContamination: null,
      source: secretLA },
  },
  {
    id: 'r_urbanskillet', name: 'Urban Skillet', cuisine: 'Burgers', neighborhood: 'North Hollywood', address: '5060 Lankershim Blvd',
    price: 2, lat: 34.1640, lng: -118.3730, motif: 'burger',
    dishes: ['burger', 'smash burger', 'blazin chicken', 'lamb bacon burger', 'fries'],
    halal: { path: 'listed', verifiedAt: '2026-11', zabiha: true, slaughter: 'hand', servesAlcohol: false, servesPork: false, crossContamination: null,
      note: 'Says it’s “100% zabiha halal.” Meat supplier: Bay Foods.',
      source: zabihah('cb3e0fbc-7767-11ef-95ae-6045bdeb9f57', 'urban-skillet-los-angeles-ca') },
  },
];

// ── Places where only some items are halal ─────────────────────────────────
// Real LA restaurants that Zabihah lists as "Partially halal". Only the items a source names
// are marked; everything else on their menu is unconfirmed, so the app says to ask first.

const partial: Restaurant[] = [
  {
    id: 'r_hiho', name: 'HiHo Cheeseburger', cuisine: 'Burgers', neighborhood: 'Santa Monica', address: '1320 2nd St',
    price: 2, lat: 34.0156, lng: -118.4969, motif: 'burger',
    dishes: ['cheeseburger', 'burger', 'wagyu burger', 'fries'],
    halal: { path: 'listed', scope: 'partial', verifiedAt: '2026-12', zabiha: null, slaughter: null, servesAlcohol: true, servesPork: null, crossContamination: null,
      items: [
        { name: 'Beef patties', halal: true, note: 'The restaurant says its beef is halal (First Light Farms).' },
        { name: 'Chicken', halal: null, note: 'A reviewer was told it isn’t halal.' },
        { name: 'Cheese and buns', halal: null, note: 'Staff told a reviewer they aren’t halal certified.' },
      ],
      note: 'The restaurant says all its meat is halal, and its beef comes from First Light Farms. Reviewers report the chicken isn’t halal and the cheese and buns aren’t certified. Alcohol is served.',
      source: zabihah('cb9fc396-7767-11ef-95ae-6045bdeb9f57', 'hiho-cheeseburger-santa-monica-ca') },
  },
  {
    id: 'r_rosemary', name: 'Rosemary Grill', cuisine: 'Mediterranean', neighborhood: 'West LA', address: '12231 Santa Monica Blvd',
    price: 2, lat: 34.0426, lng: -118.4655, motif: 'grill',
    dishes: ['chicken kabob', 'chicken shawarma', 'lamb chops', 'shawarma', 'kabob'],
    halal: { path: 'listed', scope: 'partial', verifiedAt: '2026-11', zabiha: null, slaughter: null, servesAlcohol: false, servesPork: null, crossContamination: null,
      items: [
        { name: 'Chicken kabob', halal: true },
        { name: 'Chicken shawarma', halal: true },
        { name: 'Lamb chops', halal: true },
      ],
      note: 'Management says only the chicken kabob, chicken shawarma and lamb chops are halal.',
      source: zabihah('cbdd324c-7767-11ef-95ae-6045bdeb9f57', 'rosemary-los-angeles-ca') },
  },
  {
    id: 'r_massis', name: 'Massis Kabob', cuisine: 'Mediterranean', neighborhood: 'Century City', address: '10250 Santa Monica Blvd (Westfield Century City)',
    price: 2, lat: 34.0584, lng: -118.4189, motif: 'grill',
    dishes: ['chicken breast kabob', 'lamb chops', 'kabob'],
    halal: { path: 'listed', scope: 'partial', verifiedAt: '2026-11', zabiha: null, slaughter: null, servesAlcohol: false, servesPork: null, crossContamination: null,
      items: [
        { name: 'Chicken breast kabob', halal: true },
        { name: 'Lamb chops', halal: true },
      ],
      note: 'The listing says only the chicken breast and lamb chops are halal.',
      source: zabihah('ca8d34eb-7767-11ef-95ae-6045bdeb9f57', 'massis-kabob-los-angeles-ca') },
  },
  {
    id: 'r_jinos', name: 'Jino’s Pars', cuisine: 'Persian & Italian', neighborhood: 'Westchester', address: '5844 W Manchester Ave',
    price: 2, lat: 33.9599, lng: -118.3862, motif: 'grill',
    dishes: ['lamb kabob', 'chicken kabob', 'kabob', 'persian', 'italian'],
    halal: { path: 'listed', scope: 'partial', verifiedAt: '2026-11', zabiha: null, slaughter: null, servesAlcohol: true, servesPork: null, crossContamination: null,
      items: [
        { name: 'Lamb', halal: true },
        { name: 'Chicken', halal: true },
        { name: 'Beef', halal: false },
      ],
      note: 'Zabihah reviewers were told the lamb and chicken are halal and the beef is not. Beer and wine are served.',
      source: zabihah('ca367259-7767-11ef-95ae-6045bdeb9f57', 'jinos-pars-los-angeles-ca') },
  },
];

// ── Certified places across the US ─────────────────────────────────────────
// Imported from the public directories of two US halal certifiers, HMS and
// HFSAA (see scripts/build-certified.mjs). Only what the certifier publishes
// is filled in; everything else stays null.

const CERTIFIERS = {
  hms: { name: 'HMS (Halal Monitoring Services)', source: { label: 'HMS certified listing', url: 'https://hmsusa.org/certified-listing' } },
  hfsaa: { name: 'HFSAA', source: { label: 'HFSAA certified directory', url: 'https://www.hfsaa.org/chapters' } },
} as const;

type Imported = (typeof certifiedData.places)[number] & { meats: string[]; expires?: string };

const curatedNames = new Set([...curated, ...partial].map((r) => r.name.toLowerCase()));

function fromCertifier(p: Imported): Restaurant {
  const cert = CERTIFIERS[p.c as 'hms' | 'hfsaa'];
  const notes: string[] = [];
  if (p.meats.length) notes.push(`Certified meats: ${p.meats.join(', ')}.`);
  if (p.expires) notes.push(`Certificate valid through ${new Date(p.expires + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}.`);
  if (p.c === 'hfsaa') notes.push('Map pin is approximate (ZIP code).');
  return {
    id: p.id,
    name: p.name,
    cuisine: p.cuisine,
    neighborhood: p.city,
    address: p.address,
    lat: p.lat,
    lng: p.lng,
    motif: p.motif as Restaurant['motif'],
    dishes: [...new Set([p.cuisine.toLowerCase(), ...p.tags])],
    halal: {
      path: 'certified',
      certifier: cert.name,
      verifiedAt: certifiedData.checked,
      zabiha: null,
      slaughter: null,
      servesAlcohol: null,
      servesPork: null, crossContamination: null,
      note: notes.join(' ') || undefined,
      source: cert.source,
    },
  };
}

export const restaurants: Restaurant[] = [
  ...curated,
  ...partial,
  ...(certifiedData.places as Imported[]).filter((p) => !curatedNames.has(p.name.toLowerCase())).map(fromCertifier),
];

const H = 60 * 60 * 1000;
const D = 24 * H;
const ago = (ms: number) => new Date(Date.now() - ms).toISOString();

type R = [user: string, place: string, score: number, when: number, review?: string, dish?: string];

const raw: R[] = [
  ['u_rahat', 'r_nomad', 5, 0.5 * H, 'HFSAA certified and no alcohol on the menu. Get the scallion pancakes for the table.', 'scallion pancakes'],
  ['u_moussa', 'r_hiho', 4, 1 * H, 'The restaurant says the beef is halal. Skipped the chicken since it isn’t confirmed.', 'cheeseburger'],
  ['u_yasa', 'r_fatimas', 5, 2 * H, 'Birria tacos AND shawarma on one menu. Worth the drive to Downey.', 'birria tacos'],
  ['u_moussa', 'r_anwars', 4.5, 5 * H, 'Ten minutes from campus on the J line. Generous plates.', 'shawarma plate'],
  ['u_rahat', 'r_biriyani', 5, 9 * H, 'The biryani is the move. Big portions, easy on the wallet.', 'biryani'],
  ['u_mohammed', 'r_dogschicks', 5, 14 * H, 'Hot chicken at 1am. Skip the chili sauce, it’s the one thing that isn’t halal.', 'hot chicken'],
  ['u_ahmed', 'r_dogschicks', 4.5, 1 * D, 'Loaded dogs are a whole meal.', 'hot dogs'],
  ['u_rahat', 'r_dogschicks', 5, 1.2 * D, 'Okay everyone was right.'],
  ['u_layla', 'r_papi', 5, 1.4 * D, 'Quesataco with consomé. Churros after.', 'quesataco'],
  ['u_ahmed', 'r_fatimas', 4.5, 1.6 * D, 'Get the loaded fries for the table.', 'loaded fries'],
  ['u_yasa', 'r_cedars', 5, 2 * D, 'Tacos in the back of a halal butcher. You can’t beat that.', 'birria quesadilla'],
  ['u_moussa', 'r_banadir', 5, 2.3 * D, 'Goat and rice with a banana on the side, the right way.', 'goat and rice'],
  ['u_hamza', 'r_urbanskillet', 4.5, 2.5 * D, 'Fully zabiha burgers. Lamb bacon is a revelation.', 'lamb bacon burger'],
  ['u_sumaya', 'r_banadir', 5, 3 * D, 'Chicken suqaar, tea after. Feels like home.', 'chicken suqaar'],
  ['u_mohammed', 'r_jerusalem', 4.5, 3.2 * D, 'Musakhan for the group. Lemon garlic chicken for me.', 'musakhan'],
  ['u_rahat', 'r_zamzam', 5, 3.5 * D, 'Karachi biryani, hand-slaughtered meat. The real deal.', 'karachi biryani'],
  ['u_bilal', 'r_supdumpling', 4.5, 4 * D, 'Halal soup dumplings in the mall. Didn’t think I’d see the day.', 'soup dumplings'],
  ['u_noor', 'r_hummushouse', 4.5, 4.2 * D, 'Turkish, Lebanese and a burger on one menu. Everyone wins.', 'shawarma'],
  ['u_ahmed', 'r_quebobs', 4.5, 4.5 * D, 'Surf & turf skewers. Zabiha menu, close to campus.', 'surf & turf kebab'],
  ['u_yasa', 'r_shandiz', 4, 5 * D, 'Koobideh and rice, fast and cheap. Good lunch near the Fashion District.', 'koobideh'],
  ['u_moussa', 'r_cedars', 4.5, 5.5 * D, 'Grabbed meat from the market and tacos for the ride home.', 'carne asada tacos'],
  ['u_layla', 'r_jerusalem', 4.5, 6 * D, 'Falafel pita is perfect.', 'falafel pita'],
  ['u_mohammed', 'r_urbanskillet', 4, 6.5 * D, 'Good burger, far from campus. Worth it on a weekend.', 'burger'],
  ['u_rahat', 'r_anwars', 4, 7 * D, 'Solid Mediterranean plates downtown.'],
  ['u_omar', 'r_anwars', 4.5, 7.5 * D, 'My default after class downtown.', 'shawarma plate'],
  ['u_omar', 'r_biriyani', 4, 9 * D, 'Biryani for two, came home with leftovers.', 'biryani'],
  ['u_omar', 'r_dogschicks', 4, 11 * D, 'Late night move.', 'popcorn chicken'],
  ['u_omar', 'r_papi', 5, 13 * D, undefined, 'quesataco'],
  ['u_omar', 'r_jerusalem', 4.5, 3 * D, 'Musakhan with the guys after the MSA meeting.', 'musakhan'],
  ['u_omar', 'r_zamzam', 5, 16 * D, 'Best biryani I’ve had in LA. Not close.', 'karachi biryani'],
  ['u_omar', 'r_shandiz', 3.5, 18 * D, 'Quick koobideh between classes. Fine, not special.', 'koobideh'],
  ['u_omar', 'r_quebobs', 4, 20 * D, undefined, 'lamb kebab'],
  ['u_hamza', 'r_dogschicks', 4.5, 8 * D, 'Popcorn chicken is underrated.'],
  ['u_sumaya', 'r_zamzam', 4.5, 8.5 * D, 'Chandan kabab, extra naan.'],
  ['u_bilal', 'r_alwatan', 4.5, 9 * D, 'Haleem and they have a prayer room. Perfect Friday spot.', 'haleem'],
  ['u_noor', 'r_papi', 4.5, 9.5 * D, 'Mulita is the one.'],
  ['u_ahmed', 'r_zamzam', 4.5, 10 * D, 'Goat biryani for the table.', 'goat biryani'],
  ['u_yasa', 'r_anwars', 5, 10.5 * D, 'Get the hummus, trust.'],
  ['u_layla', 'r_hummushouse', 4, 11 * D, 'Baklava to go.'],
  ['u_moussa', 'r_jerusalem', 4.5, 12 * D, 'Fasoulya like my friend’s mom makes.'],
  ['u_mohammed', 'r_quebobs', 4, 12.5 * D, 'Lamb kebab and bean soup, good combo.'],
  ['u_rahat', 'r_alwatan', 5, 13 * D, 'Mixed tandoori, kheer to finish.'],
  ['u_layla', 'r_rosemary', 4, 2.8 * D, 'Only the chicken kabob, chicken shawarma and lamb chops are halal here. Stick to those.', 'chicken shawarma'],
];

export const ratings: Rating[] = raw.map(([userId, restaurantId, score, when, review, dish], i) => ({
  id: `rt_${i}`,
  userId,
  restaurantId,
  score,
  review,
  dish,
  // Demo content: visit counts, and "went with" a friend who also rated the place.
  visits: 1 + ((i * 5 + 2) % 4),
  withIds: i % 2 === 0 ? raw.filter(([u, r]) => r === restaurantId && u !== userId).slice(0, 1).map(([u]) => u) : [],
  createdAt: ago(when),
  likes: users.filter((_, j) => (i * 7 + j * 3) % 5 === 0 && users[j].id !== userId).map((u) => u.id),
  comments:
    i === 0
      ? [
          { id: 'c0', userId: 'u_moussa', body: 'Going Thursday. Who’s in?', createdAt: ago(1.5 * H) },
          { id: 'c1', userId: 'u_ahmed', body: 'Birria tacos slap fr', createdAt: ago(1 * H) },
        ]
      : i === 3
        ? [{ id: 'c2', userId: 'u_rahat', body: 'This is why I’m always tired.', createdAt: ago(12 * H) }]
        : [],
}));

// ── Demo: everyone's halal standard ────────────────────────────────────────
// Demo content, so the group dinner planner has standards to combine. Real people set their own.

const any: HalalPrefs = { zabihaOnly: false, handSlaughterOnly: false, noPork: false, noAlcohol: false, noCrossContamination: false, trust: ['HMS', 'HFSAA', 'otherCertifier', 'team', 'restaurant'], strict: false, fullyHalalOnly: false };

export const standards: Record<string, HalalPrefs> = {
  u_yasa: any,
  u_moussa: { ...any, noPork: true, noAlcohol: true },
  u_rahat: { ...any, zabihaOnly: true, noPork: true },
  u_mohammed: { ...any, noPork: true },
  u_ahmed: { ...any, noAlcohol: true },
  u_layla: { ...any, fullyHalalOnly: true },
  u_hamza: { ...any, handSlaughterOnly: true },
  u_sumaya: { ...any, noAlcohol: true, fullyHalalOnly: true },
  u_bilal: any,
  u_noor: any,
};

// ── Demo: privacy settings ─────────────────────────────────────────────────

export const privacy: Record<string, Privacy> = {
  u_bilal: { private: true, hideFromEveryone: true },
  u_noor: { private: false, hideFromEveryone: true },
};

// ── Demo: community halal checks ───────────────────────────────────────────
// Demo content. Each one only repeats what the place's linked source already says, and none
// of them flags a problem: a flag about a real restaurant should only ever come from a real visit.

export const checks: HalalCheck[] = [
  { id: 'hc_0', userId: 'u_mohammed', restaurantId: 'r_dogschicks', kind: 'confirm', how: ['asked'], note: 'Asked again: everything’s halal except the chili sauce.', createdAt: ago(3 * D) },
  { id: 'hc_1', userId: 'u_rahat', restaurantId: 'r_zamzam', kind: 'confirm', how: ['asked'], note: 'Asked about the meat: HFSAA certified, hand-slaughtered.', createdAt: ago(6 * D) },
  { id: 'hc_2', userId: 'u_moussa', restaurantId: 'r_jerusalem', kind: 'confirm', how: ['sign'], note: 'Halal sign is still up.', createdAt: ago(12 * D) },
  { id: 'hc_3', userId: 'u_layla', restaurantId: 'r_papi', kind: 'confirm', how: ['asked'], note: 'Asked about the chicken and beef: both halal.', createdAt: ago(45 * D) },
  { id: 'hc_4', userId: 'u_yasa', restaurantId: 'r_shandiz', kind: 'confirm', how: ['asked'], createdAt: ago(210 * D) },
  { id: 'hc_5', userId: 'u_layla', restaurantId: 'r_rosemary', kind: 'confirm', how: ['asked'], note: 'Same three items are halal: chicken kabob, chicken shawarma, lamb chops.', createdAt: ago(2.8 * D) },
];
