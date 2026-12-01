# Sufra · سفرة

**Find halal food through your friends.** A halal-only restaurant app where you see where your friends eat, what they rated, and exactly how each place is halal.

Built by Muslim Tech Collaborative @ USC for the MTC build round (Demo Day: Dec 2).

| Feed | Explore | Restaurant | Rate |
|---|---|---|---|
| ![](docs/screens/feed.png) | ![](docs/screens/explore.png) | ![](docs/screens/restaurant.png) | ![](docs/screens/rate.png) |

## Web app

A Next.js + Tailwind web version lives in [`web/`](web/README.md). It shares the data in `src/data` and the design system in `DESIGN.md`.

## What's in it

- **Friends feed**: who rated what, their notes and dish, halal tags, likes, comments, "want to try" bookmarks. Plus a strip of places several friends hit this week. Toggle to **Everyone** for the community feed.
- **Explore**: search by dish ("birria", not "halal birria"), filter by zabiha / non-zabiha, hand / machine slaughter, no alcohol, no pork, certified only. Ranked list or map.
- **Restaurant page**: friends' score first, then everyone's, then yours. A "How it's halal" panel: who says it's halal, when it was checked, zabiha, slaughter method, alcohol, pork, and a link to the source.
- **Rate**: 1–5 in half steps, what you ordered, notes for friends, a photo. Posts to the feed.
- **Lists**: Been (ranked by your scores), Want to try, and a leaderboard of the people you follow.
- **Profiles**: top spots, recent ratings, follow / unfollow.
- **Group dinner**: pick who's coming and Sufra combines everyone's halal standard (the strictest one wins), lists the places nearby that fit all of you, and lets you start a vote on two or three.
- **Community checks**: anyone can confirm a place is still halal (asked the staff, saw the certificate, saw a sign) with an optional certificate photo, or flag a change. Checks fade as they age. Flags never edit a listing; they ask the team to re-check.
- **Partly halal places**: dish-level halal. Places where only some items are halal say exactly which ones, the order menu won't add the rest, and anyone can choose "fully halal only" in their standard or with the Fully halal filter.
- **Privacy**: a private profile (people request to follow) and an option to keep your ratings out of the Everyone feed. Private ratings still count toward averages, without a name.

> **Data:** the 15 restaurants in `src/data/seed.ts` are real LA spots that publicly say they're fully halal. Each one links its source (Zabihah, Discover LA, Secret LA). Facts a source doesn't state (zabiha, slaughter method, alcohol) show as "Not confirmed yet" and never pass a filter. None are Sufra-verified yet, so they're marked "Sufra check pending"; the team should call each one before launch. Map pins are approximate.
>
> Rosemary Grill, Massis Kabob and Jino's Pars are real LA places Zabihah lists as "Partially halal"; only the items their listings name are marked.
>
> The people, ratings, reviews, community checks, friends' halal standards and private profiles are **demo content** written for Demo Day, not real customer reviews. The seeded checks only repeat what each place's source already says, and none of them flag a problem.

## Run it

You need Node 20+ and the **Expo Go** app on your phone.

```bash
npm install
npx expo start
```

Scan the QR code with your camera (iOS) or Expo Go (Android). Phone and laptop need to be on the same Wi-Fi; if USC Wi-Fi blocks it, use `npx expo start --tunnel`.

`npx expo start --web` runs it in a browser too (the map is a simplified drawing on web; phones get the real map).

Before pushing: `npx tsc --noEmit`.

## How it's built

- **Expo SDK 58 + Expo Router** (file-based routes in `src/app/`), TypeScript.
- **Local-first data** (`src/data/store.tsx`): the app runs fully on-device from the seed data and saves what you add, so the demo works with no backend and no signal.
- **Supabase** ready to switch on: schema with row-level security in `supabase/schema.sql`, client in `src/lib/supabase.ts`. Copy `.env.example` to `.env` and add the project URL and anon key.

```
src/
  app/                 screens (one file = one route)
    (tabs)/            Feed, Explore, Lists, You + custom tab bar
    restaurant/[id]    restaurant page
    user/[id]          someone's profile
    post/[id]          a rating + comments
    rate.tsx           rate sheet (modal)
  components/          UI pieces (ui.tsx has the primitives)
  data/                types, sample data, store + queries
  theme.ts             colours, type, spacing
supabase/schema.sql
DESIGN.md         design rules, read before adding UI
```

## Team

Ahmed · Rahat Khan · Moussa Ba · Yasa · Mohammed
