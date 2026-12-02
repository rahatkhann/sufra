# Sufra design system

This file is the source of truth for how Sufra looks and moves. Code takes its values from
`src/theme.ts`, which mirrors this file. If a value isn't here, don't use it: add it here first.
If a skill, a library default or a reference app disagrees with this file, this file wins.

Reference: the product pattern of ranked, friend-first food apps (a list you rank, a score that
reads like a grade, friends before strangers). The look is our own, built from the pitch deck:
warm paper, one maroon accent, a serif for moments that matter.

## 1. Spacing: 4px base, 8px rhythm

| Token | px | Use |
|---|---|---|
| `space.xs` | 4 | Icon to label, stacked text lines, tag padding |
| `space.sm` | 8 | Gaps inside a row, chip groups |
| `space.md` | 12 | Gaps between related blocks, input padding |
| `space.lg` | 16 | Card padding, list row padding |
| `space.xl` | 20 | Screen side margin (the one 4px step off the 8 rhythm, kept for iOS parity) |
| `space.xxl` | 24 | Space between sections inside a screen |
| `space.xxxl` | 32 | Space above a screen title, between major sections |
| `space.huge` | 48 | Empty states, bottom breathing room |

Rules:
- Every padding, margin and gap is a token or a multiple of 4. No 2, 3, 5, 6, 7, 13 or 14.
- Fixed control heights are multiples of 4: chips 36, inputs 44, buttons 48, tab bar 56 + inset.
- Touch targets are at least 44×44. Smaller visuals get `hitSlop`, not a bigger visual.

## 2. Type: six sizes, each one a job

Sizes step 12 / 14 / 16 / 18 / 24 / 32, so no two levels are within 2px of each other.
Line heights sit on the 4px grid.

| Variant | Font | Size / line | Use |
|---|---|---|---|
| `display` | Fraunces SemiBold | 32 / 36, −0.6 | Screen titles, restaurant name on its page |
| `title` | Fraunces SemiBold | 24 / 28, −0.3 | Section titles |
| `heading` | Inter SemiBold | 18 / 24, −0.2 | Row titles, card titles, sheet headers |
| `body` / `bodyStrong` | Inter Regular / SemiBold | 16 / 24 | Reading text, buttons, inputs |
| `small` / `smallStrong` | Inter Regular / SemiBold | 14 / 20 | Facts lines, secondary text |
| `caption` | Inter Medium | 12 / 16 | Timestamps, counts, footnotes |
| `eyebrow` | Inter SemiBold, caps, +1.2 tracking | 12 / 16 | Labels above a title |
| `quote` | Fraunces Medium Italic | 18 / 24 | A friend's one-line review |

Rules:
- Fraunces only for titles, scores and rank numbers. Inter for everything else.
- Sentence case everywhere. No all-caps except `eyebrow`.
- Body text never below 14. Nothing below 12, ever.

## 3. Colour and contrast

Every text colour must reach **4.5:1** on every surface it sits on. Measured values:

| Text colour | paper `#FBF7F1` | card `#FFFFFF` | sunken `#F3ECE2` | maroon tint `#F4E4DE` |
|---|---|---|---|---|
| ink `#231713` | 16.4 | 17.5 | 14.9 | 14.1 |
| inkSoft `#5B4A40` | 7.9 | 8.4 | 7.2 | 6.8 |
| muted `#736256` | 5.5 | 5.8 | 5.0 | 4.7 |
| maroon `#7C2D1E` | 8.7 | 9.3 | 8.0 | 7.6 |
| olive `#5F6B3A` | 5.4 | 5.8 | 4.9 | 4.7 |
| ochreDeep `#7A5716` (text on ochre tint) | — | — | — | 6.1 on `#F6EBD6` |
| white on maroon | 9.3 | | | |

Not text colours (fail 4.5:1, so they are for strokes, fills and placeholders only):
- `faint #B5A698` (2.2): empty score rings, dashed outlines.
- `ochre #B9852B` (3.1): the score ring for mid scores, the Arabic wordmark (decorative, 32px+).
- `line` / `lineStrong`: hairlines and borders.

Roles:
- **Paper** is the background everywhere. Cards are white with a 1px `line` border. No shadows.
- **Maroon** is the only accent: primary buttons, active states, top scores.
- **Olive** marks team-verified, **maroon tint** marks certified.
- No gradients, no drop shadows, no emoji in UI.

## 4. Shape

| Token | px | Use |
|---|---|---|
| `radius.sm` | 8 | Tags, small thumbnails |
| `radius.md` | 12 | Buttons, inputs, cards |
| `radius.lg` | 16 | Large cards, sheets, map |
| `radius.pill` | 999 | Chips, avatars, score badges |

One border weight: 1px (`line` for cards, `lineStrong` for controls). Dividers are hairlines.

## 5. Motion

Built with Reanimated 4, following Emil Kowalski's `animate-expo` rules. Motion exists to give
feedback or explain a change. If it can't name one of those, it doesn't ship.

| Moment | How often | Motion |
|---|---|---|
| Bottom tab switch (tap or swipe) | 100+ a day | A soft dissolve: the old section fades out as the new one fades in, crossing briefly in the middle, 340ms, `EASE_IN_OUT`. No slide. Swipe left or right anywhere on a tab to move along the bar; rows that scroll sideways and the map keep their own drags. |
| Scrolling, typing | constant | None. |
| Any press (rows, buttons, chips) | tens a day | Scale to 0.97 in 120ms, `EASE_OUT`. Feedback on press-in. |
| Segmented control (`PillSwitch`, `Segmented`) | tens a day | The pill or underline slides to the pick, 280ms, `CSS_SETTLE`. Leading edge leaves first, trailing edge follows 60–70ms later, so it stretches and settles. Selection haptic. |
| Questionnaire choice | a few times | Rust mark pops in from 0.4 with a small overshoot (`CSS_SETTLE`); progress segment fills from the left. |
| Like, save to want-to-try | tens a day | Icon pops 0.6 → 1.22 → 1 in 360ms (`Pop`); the like count rolls (`Ticker`). Selection haptic. |
| Changing numbers (scores, counts) | tens a day | Digits roll to the new value (`Ticker`), 420ms + 40ms per column, `CSS_SETTLE`. First render never animates. |
| Score slider (rate sheet) | a few a week | Thumb follows the finger 1:1, springs to the nearest half step on release (`SPRING`). Bubble rides above the thumb while dragging. One haptic per step. |
| Popovers (bell, menu) | a few a day | Grow out of the button's corner (`Presence`): scale 0.9 → 1, blur 8 → 0, 220ms; shrink back on close. The menu icon turns into a close mark while open. |
| Restaurant page scroll | tens a day | Once the photo header scrolls away, a compact bar (back, name, save) fades and slides down 8px, 240ms. Hidden and not tappable while the header is on screen. |
| Rating posted | a few a week | A toast pill rises above the tab bar: score, "Posted to your friends", place and its rank in your list. Leaves after 3.2s; tap opens the post. |
| Order placed | rarely | The receipt feeds down out of a slot once (~0.9s), so you can check what you ordered. Fades in with reduced motion. |
| Question title | a few times | Words sharpen in one by one (`BlurWords`), 35ms apart. |
| First-open intro | once | Wordmark blurs in and holds, star lattice and rust-to-saffron bloom rise behind it, then the title arrives word by word (~2.6s). The one moment allowed past 300ms. |
| Rating saved | a few a week | "You" score enters: opacity 0 → 1, scale 0.92 → 1, 240ms, `EASE_OUT`. Success haptic. |
| Settings switch | rarely | Thumb slides to its side (200ms, `CSS_SETTLE`), track takes the accent. Selection haptic. |
| Group dinner vote | a few a week | Your pick's check pops in (`Pop`); each option's bar grows to its share of the votes (280ms, `CSS_SETTLE`). The places-that-fit count rolls (`Ticker`) as people join. |
| Community checks | — | No motion. Older checks fade in opacity (aging 0.8, older than six months 0.55): that's information, not animation. |
| Screen push, modal | — | Native stack defaults. Never rebuilt in JS. |

Curves and springs (from `src/motion.ts`; building blocks in `src/components/motion.tsx`):
- `EASE_OUT = cubic-bezier(0.23, 1, 0.32, 1)` for anything entering or responding.
- `EASE_IN_OUT = cubic-bezier(0.77, 0, 0.175, 1)` for things moving on screen.
- `CSS_SETTLE = cubic-bezier(0.3, 1.35, 0.5, 1)`: a small overshoot that settles, for things
  sliding into place (pills, underlines, digits, checks).
- `SPRING` for anything the finger drags.
- Never `ease-in`. Never `scale(0)`. Feedback stays under 300ms; only the first-open intro and the tab dissolve (340ms) run longer.

Rules:
- Animate `transform`, `opacity`, colours and blur. The one exception is a segmented indicator's
  `left`/`right` insets (a 2px line or a pill), which is how it stretches.
- Blur is web only (`blur()` in `src/motion.ts` returns nothing on phones); opacity carries the
  moment there.
- Floating layers (popovers, the pill in a switch) get one soft shadow so they read as lifted.
  Cards and rows still have none.
- **Reduced motion:** when the system setting is on, scale, translation and blur are dropped and
  the intro skips the wordmark; colour and opacity changes stay so state changes still read.
- Haptics fire in the same frame as the visual, once per event, and are never the only feedback.
- No motion for its own sake: if a moment can't say what it's explaining, it doesn't ship.

## 6. Layout

Sufra is one codebase for the phone app and the web app. The web app has three layouts.

| Width | Layout |
|---|---|
| under 1024 | **Phone.** One column, bottom tab bar with the Rate button in the middle. On tablets the column is capped at 560 and centred. |
| 1024 to 1279 | **Laptop.** A 240 sidebar on the left (wordmark, Feed / Explore / Lists / You, a full-width Rate button) and a 640 content column. No bottom bar. |
| 1280 and up | **Desktop.** The laptop layout plus a 320 right rail: your monthly recap, friends this week, your want-to-try list. |

Rules:
- The content column never stretches. Text lines stay under about 70 characters.
- The sidebar and rail stay put while the column scrolls, and both are separated by 1px `line`
  borders, not shadows.
- Sidebar items are 48 tall rows: 24 icon, 16 label, maroon when current, with a `maroonTint`
  pill behind the current item. Hover (web only) darkens the label to `ink`.
- The rail repeats nothing that's already in the column on the same screen.
- Phone content is 20px from each edge; the laptop column uses 24.
- Lists: rank number, name, one line of facts, friends who've been, score on the right.
  Hairline dividers inset to the text.

## 7. Patterns

- **Score badge** is the hero of any rating: filled maroon for 4.5+, outlined for 3.8+, ochre ring
  for 3+. Never stars.
- **Friends first**: wherever there are ratings, friends come before everyone.
- **Halal facts** are quiet text, never coloured icon soup. Unknown facts read "Not confirmed yet"
  in `muted`, never guessed.
- Icons come from `components/Icon.tsx`: 24 grid, 1.75 stroke, round caps.
- `PlateArt` stands in for photos until real ones exist.

## 8. Copy

- Talk like a friend: "Notes for your friends", "Go now. Bring people."
- Halal status is facts only: who certified it and when. No religious rulings.
