export type Slaughter = 'hand' | 'machine';

/** `null` means we haven't confirmed it yet. Never guess. */
export type HalalInfo = {
  /**
   * certified: a named certifier approved it.
   * team: the Sufra team confirmed it with the restaurant.
   * listed: the restaurant says it's fully halal (public listings); Sufra
   *         hasn't verified it yet. Every launch listing starts here.
   */
  path: 'certified' | 'team' | 'listed';
  certifier?: string;
  /** ISO month the info was last checked, e.g. "2026-11" */
  verifiedAt: string;
  zabiha: boolean | null;
  slaughter: Slaughter | null;
  servesAlcohol: boolean | null;
  servesPork: boolean | null;
  /**
   * Cross-contamination risk: true when halal food shares grills, fryers or utensils with
   * non-halal food; false when the kitchen keeps them apart (or has nothing non-halal).
   */
  crossContamination: boolean | null;
  /**
   * full: the whole menu is halal (the default).
   * partial: only some items are halal. `items` says which; anything not listed isn't confirmed.
   */
  scope?: 'full' | 'partial';
  /** Dish-level halal facts. `halal: false` marks something to skip, even at a fully halal place. */
  items?: HalalItem[];
  note?: string;
  /** Where the halal info comes from. */
  source: { label: string; url: string };
};

export type HalalItem = { name: string; halal: boolean | null; note?: string };

export type Restaurant = {
  id: string;
  name: string;
  cuisine: string;
  /** Neighborhood for curated LA places, "City, ST" for imported ones. */
  neighborhood: string;
  address: string;
  /** Unknown for certifier-imported places. */
  price?: 1 | 2 | 3;
  lat: number;
  lng: number;
  /** Dishes people search for. Searching "birria" should find birria. */
  dishes: string[];
  halal: HalalInfo;
  /** Seeds the plate artwork shown where a photo would go. */
  motif: 'grill' | 'taco' | 'bowl' | 'flatbread' | 'burger' | 'sweet' | 'noodle' | 'chicken';
};

export type User = {
  id: string;
  name: string;
  handle: string;
  school: string;
  year?: string;
  bio?: string;
  /** Avatar background, picked per person rather than generated. */
  tint: string;
};

export type Rating = {
  id: string;
  userId: string;
  restaurantId: string;
  score: number; // 1–5, halves allowed
  review?: string;
  dish?: string;
  photoUri?: string;
  /** How many times they've been, counting this one. */
  visits?: number;
  /** Friends they went with (user ids). */
  withIds?: string[];
  createdAt: string; // ISO
  likes: string[]; // user ids
  comments: Comment[];
};

export type Comment = {
  id: string;
  userId: string;
  body: string;
  createdAt: string;
};

export type HalalFilter = 'zabiha' | 'nonZabiha' | 'hand' | 'machine' | 'noAlcohol' | 'noPork' | 'noCross' | 'fullyHalal';

/** Where a place's halal status comes from, for the "who do you trust" question. */
export type TrustSource = 'HMS' | 'HFSAA' | 'otherCertifier' | 'team' | 'restaurant';

/** A person's halal standard, from the questionnaire. Each `true` is a hard requirement. */
export type HalalPrefs = {
  zabihaOnly: boolean;
  handSlaughterOnly: boolean;
  noPork: boolean;
  /** No alcohol on site, wine included. */
  noAlcohol: boolean;
  noCrossContamination: boolean;
  /** Sources whose word you accept. A place from any other source is left out. */
  trust: TrustSource[];
  /** Also hide places where a fact you care about isn't confirmed yet. */
  strict: boolean;
  /** Skip places where only some items are halal. Optional so older saved standards still load. */
  fullyHalalOnly?: boolean;
};

// ── Community halal checks ─────────────────────────────────────────────────

/** How someone knows a place is still halal. */
export type CheckHow = 'asked' | 'certificate' | 'sign' | 'supplier';
/** What someone says changed. Flags never edit a listing; they ask the team to re-check it. */
export type CheckFlag = 'notHalal' | 'certExpired' | 'alcohol' | 'pork' | 'menu' | 'other';

export type HalalCheck = {
  id: string;
  userId: string;
  restaurantId: string;
  kind: 'confirm' | 'flag';
  how?: CheckHow[];
  flag?: CheckFlag;
  note?: string;
  /** A photo of the certificate or sign. */
  photoUri?: string;
  createdAt: string; // ISO
};

// ── Group dinner plans ─────────────────────────────────────────────────────

export type Plan = {
  id: string;
  /** Everyone invited, you included. */
  memberIds: string[];
  /** The places on the vote, 2 or 3. */
  placeIds: string[];
  /** Who voted for what. One vote each. */
  votes: Record<string, string>;
  createdAt: string;
};

// ── Privacy ────────────────────────────────────────────────────────────────

export type Privacy = {
  /** Only followers you approve see your ratings and lists. */
  private: boolean;
  /** Keep your ratings out of the Everyone feed; followers still see them. */
  hideFromEveryone: boolean;
};
