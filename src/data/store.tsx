import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import * as seed from './seed';
import type { OrderRecord } from './recap';
import type { HalalCheck, HalalPrefs, Plan, Privacy, Rating, Restaurant, User } from './types';

/**
 * Local-first store. The demo runs entirely on-device from the seed data, and
 * persists whatever you add. `src/lib/supabase.ts` + `supabase/schema.sql`
 * mirror this shape for when the backend is switched on.
 */

type State = {
  ratings: Rating[];
  follows: Record<string, string[]>;
  wantToTry: Record<string, string[]>;
  /** Your halal standard from the first-open questionnaire; null until answered. */
  prefs: HalalPrefs | null;
  /** Demo orders placed in Sufra (used for money spent in the recap). */
  orders: OrderRecord[];
  /** Community halal checks: confirmations and flags. */
  checks: HalalCheck[];
  /** Group dinner votes you started. */
  plans: Plan[];
  /** Your privacy settings. */
  privacy: Privacy;
  /** Private profiles you asked to follow. */
  requests: string[];
};

const KEY = 'sufra:v3';
const initial: State = {
  ratings: seed.ratings,
  follows: seed.follows,
  wantToTry: seed.wantToTry,
  prefs: null,
  orders: [],
  checks: seed.checks,
  plans: [],
  privacy: { private: false, hideFromEveryone: false },
  requests: [],
};

export * from './queries';
import { OPEN_PREFS, type PlaceStats } from './queries';

type Ctx = State & {
  me: User;
  users: User[];
  restaurants: Restaurant[];
  ready: boolean;
  user: (id: string) => User;
  restaurant: (id: string) => Restaurant;
  isFriend: (id: string) => boolean;
  stats: (restaurantId: string) => PlaceStats;
  rate: (input: { restaurantId: string; score: number; review?: string; dish?: string; photoUri?: string }) => Rating;
  toggleLike: (ratingId: string) => void;
  comment: (ratingId: string, body: string) => void;
  toggleFollow: (userId: string) => void;
  toggleWant: (restaurantId: string) => void;
  setPrefs: (prefs: HalalPrefs) => void;
  addOrder: (order: OrderRecord) => void;
  /** Someone's halal standard: yours, or a demo friend's. */
  standardOf: (userId: string) => HalalPrefs;
  privacyOf: (userId: string) => Privacy;
  /** Whether you can see this person's ratings: they're public, you follow them, or it's you. */
  canSee: (userId: string) => boolean;
  /** Whether a rating belongs in the Everyone feed. */
  inEveryone: (rating: Rating) => boolean;
  addCheck: (input: Omit<HalalCheck, 'id' | 'userId' | 'createdAt'>) => HalalCheck;
  startPlan: (memberIds: string[], placeIds: string[]) => Plan;
  vote: (planId: string, placeId: string) => void;
  setPrivacy: (patch: Partial<Privacy>) => void;
  reset: () => void;
};

const StoreContext = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(initial);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setState({ ...initial, ...JSON.parse(raw) });
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
  }, [state, ready]);

  const userMap = useMemo(() => new Map(seed.users.map((u) => [u.id, u])), []);
  const placeMap = useMemo(() => new Map(seed.restaurants.map((r) => [r.id, r])), []);
  const myFollows = state.follows[seed.ME] ?? [];
  const privacyOf = (id: string): Privacy => (id === seed.ME ? state.privacy : (seed.privacy[id] ?? { private: false, hideFromEveryone: false }));
  const canSee = (id: string) => id === seed.ME || myFollows.includes(id) || !privacyOf(id).private;

  const stats = useCallback(
    (restaurantId: string): PlaceStats => {
      const all = state.ratings.filter((r) => r.restaurantId === restaurantId);
      const friends = all.filter((r) => myFollows.includes(r.userId));
      const mean = (xs: Rating[]) => (xs.length ? xs.reduce((s, r) => s + r.score, 0) / xs.length : 0);
      return {
        avg: mean(all),
        count: all.length,
        friendAvg: friends.length ? mean(friends) : undefined,
        friendCount: friends.length,
        friendIds: [...new Set(friends.map((r) => r.userId))],
      };
    },
    [state.ratings, myFollows],
  );

  const value: Ctx = {
    ...state,
    ready,
    me: userMap.get(seed.ME)!,
    users: seed.users,
    restaurants: seed.restaurants,
    user: (id) => userMap.get(id)!,
    restaurant: (id) => placeMap.get(id)!,
    isFriend: (id) => myFollows.includes(id),
    stats,
    rate: (input) => {
      const rating: Rating = {
        id: `rt_${Date.now()}`,
        userId: seed.ME,
        createdAt: new Date().toISOString(),
        likes: [],
        comments: [],
        ...input,
      };
      const prev = state.ratings.find((r) => r.userId === seed.ME && r.restaurantId === input.restaurantId);
      rating.visits = (prev?.visits ?? 0) + 1;
      setState((s) => ({
        ...s,
        // One rating per place per person: re-rating replaces the old one.
        ratings: [rating, ...s.ratings.filter((r) => !(r.userId === seed.ME && r.restaurantId === input.restaurantId))],
        wantToTry: { ...s.wantToTry, [seed.ME]: (s.wantToTry[seed.ME] ?? []).filter((id) => id !== input.restaurantId) },
      }));
      return rating;
    },
    toggleLike: (ratingId) =>
      setState((s) => ({
        ...s,
        ratings: s.ratings.map((r) =>
          r.id !== ratingId ? r : { ...r, likes: r.likes.includes(seed.ME) ? r.likes.filter((u) => u !== seed.ME) : [...r.likes, seed.ME] },
        ),
      })),
    comment: (ratingId, body) =>
      setState((s) => ({
        ...s,
        ratings: s.ratings.map((r) =>
          r.id !== ratingId
            ? r
            : { ...r, comments: [...r.comments, { id: `c_${Date.now()}`, userId: seed.ME, body, createdAt: new Date().toISOString() }] },
        ),
      })),
    toggleFollow: (userId) =>
      setState((s) => {
        const mine = s.follows[seed.ME] ?? [];
        if (mine.includes(userId)) return { ...s, follows: { ...s.follows, [seed.ME]: mine.filter((u) => u !== userId) } };
        // A private profile has to approve you first, so following it sends a request.
        if (privacyOf(userId).private) {
          const req = s.requests ?? [];
          return { ...s, requests: req.includes(userId) ? req.filter((u) => u !== userId) : [...req, userId] };
        }
        return { ...s, follows: { ...s.follows, [seed.ME]: [...mine, userId] } };
      }),
    toggleWant: (restaurantId) =>
      setState((s) => {
        const mine = s.wantToTry[seed.ME] ?? [];
        return {
          ...s,
          wantToTry: { ...s.wantToTry, [seed.ME]: mine.includes(restaurantId) ? mine.filter((r) => r !== restaurantId) : [restaurantId, ...mine] },
        };
      }),
    setPrefs: (prefs) => setState((s) => ({ ...s, prefs })),
    addOrder: (order) => setState((s) => ({ ...s, orders: [...(s.orders ?? []), order] })),
    standardOf: (id) => (id === seed.ME ? (state.prefs ?? OPEN_PREFS) : (seed.standards[id] ?? OPEN_PREFS)),
    privacyOf,
    canSee,
    inEveryone: (r) => {
      if (r.userId === seed.ME) return true;
      if (!canSee(r.userId)) return false;
      return myFollows.includes(r.userId) || !privacyOf(r.userId).hideFromEveryone;
    },
    addCheck: (input) => {
      const check: HalalCheck = { id: `hc_${Date.now()}`, userId: seed.ME, createdAt: new Date().toISOString(), ...input };
      setState((s) => ({ ...s, checks: [check, ...(s.checks ?? [])] }));
      return check;
    },
    startPlan: (memberIds, placeIds) => {
      const plan: Plan = { id: `pl_${Date.now()}`, memberIds: [seed.ME, ...memberIds.filter((m) => m !== seed.ME)], placeIds, votes: {}, createdAt: new Date().toISOString() };
      setState((s) => ({ ...s, plans: [plan, ...(s.plans ?? [])] }));
      return plan;
    },
    vote: (planId, placeId) =>
      setState((s) => ({
        ...s,
        plans: (s.plans ?? []).map((p) => (p.id !== planId ? p : { ...p, votes: { ...p.votes, [seed.ME]: placeId } })),
      })),
    setPrivacy: (patch) => setState((s) => ({ ...s, privacy: { ...s.privacy, ...patch } })),
    reset: () => setState(initial),
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>');
  return ctx;
}

