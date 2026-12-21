# Site revamp: changes

This revamp replaces the old terminal-style, text-heavy layout with a visual,
motion-driven design. It uses as few words as possible and adds no new
dependencies: every effect is plain canvas, `requestAnimationFrame` or CSS.

## Design system

- **Palette** (Tailwind 4 `@theme` in `app/globals.css`):
  - `ink` `#0a0a0a`: the background.
  - `paper` `#ecebe6`: the text.
  - `dim` `#6f6e6a`: muted text.
  - `line` `#232322`: borders.
  - `signal` `#c8ff2e`: the one accent colour.
- **Type:**
  - Geist for display and body text.
  - Geist Mono for small labels.
  - Instrument Serif italic for the accent words (new, loaded with `next/font`).
- **Motion:**
  - Two shared easings: `ease-out-expo` and `ease-in-out-quart`.
  - Everything is reduced or disabled when `prefers-reduced-motion` is set.
- **Text selection** uses the lime accent.

## Global

- **Intro loader** (`components/Loader.tsx`):
  - A 000→100 counter and a progress line, followed by an upward wipe.
  - It plays once per browser session (`sessionStorage`).
  - It is skipped for reduced motion: a small inline script in `<head>` sets `html[data-skip]` before the page paints.
  - Page-entry animations wait for `html[data-ready]`.
  - A `<noscript>` fallback shows all content without the loader.
- **Custom cursor** (`components/Cursor.tsx`):
  - A dot plus a trailing ring, drawn with `mix-blend-difference`.
  - The ring grows over links and buttons.
  - It only appears on devices with a mouse.
- **HUD** (`components/HUD.tsx`), a fixed frame that inverts the colours of whatever is under it:
  - Top-left: the `HD©` monogram, linking home.
  - Top-right: the nav (About / Achievements / Contact), with a rolling-letter hover.
  - Bottom-left: coordinates and a live Colombo clock. Hidden on mobile.
  - Bottom-right: the scroll % and a progress line. Hidden on mobile.
  - On mobile, a dark fade behind the top nav keeps it legible over content.
- **Shared helpers:**
  - `Roll`: a hover where each letter rolls up and is replaced by a lime copy.
  - `InView`: reveals elements as they scroll into view.
  - `Magnetic`: pulls an element toward the cursor.

## Home page (`app/page.tsx`)

1. **Hero** (`Hero.tsx`, `Terrain.tsx`):
   - A full-screen canvas of stacked ridgelines, a nod to the old ASCII mountains.
   - The lines drift slowly, rise under the cursor and glow lime near it, then flatten as you scroll.
   - On mobile there are fewer, lower lines.
   - "HIRUSHA" is set edge to edge and rises in letter by letter. Hovering a letter turns it into an outline.
2. **About** (`Statement.tsx`):
   - One sentence pinned to the screen that lights up word by word as you scroll.
   - The accent words are set in lime serif italic.
3. **Stack** (`Marquee.tsx`):
   - Two rows of huge outlined tech names moving in opposite directions.
   - Speed, direction and skew follow your scrolling, and a name fills with lime on hover.
   - A screen-reader-only list repeats the names.
4. **Achievements** (`Record.tsx`):
   - A big count with the caption "wins, finals & awards since 2021".
   - A list of the top 5 results, ordered by result and then by year.
   - Each row shows the result, the event and the year. 1st places are marked in lime.
   - A "See all" button links to the full page.
5. **Contact** (`Contact.tsx`):
   - A giant "Say *hello*" and a magnetic circle button that fills on hover.
   - The email address with a rolling-letter hover, plus the GitHub, LinkedIn and Dev.to links.
   - An "Open" status dot.

Section headers read "(01) About", "(02) Achievements" and "(03) Contact".

## Achievements page (`app/achievements/page.tsx`, `AchievementList.tsx`)

- **Header:**
  - A giant "15 *achievements*".
  - The year range and "3 × 1st place" above it.
- **Filters:**
  - Pill buttons with counts: All, Competitions, Awards and Gold (1st places). Empty categories are hidden.
  - The buttons expose their selected state to screen readers (`aria-pressed`).
- **List:**
  - Entries are grouped under large faded year numbers.
  - Each row shows the event title and the result, with 1st places in lime.
- **Hover:** a row fills white and reveals its description and organisers.
- **Phones:** descriptions are always visible, because touch screens have no hover.
- **Shared formatting:** result formatting moved to `lib/achievements.ts` so both pages use the same code.

## Changes after the first review

- Removed the animated film-grain overlay. It was distracting and caused motion discomfort.
- Renamed the confusing nav labels "Index" and "Record" to "About" and "Achievements".
- The clock reads "Colombo" instead of "CMB".
- Replaced the home-page achievements bar chart with the clearer list described above.
- Made the mobile adjustments listed above: hid the bottom HUD, added the nav fade, calmed the hero lines and showed descriptions on touch.

## Changes after the second review

- **Nav shows where links go:**
  - On the home page, the Achievements link reads "Achievements ↗" to show it opens another page.
  - On the achievements page, the nav becomes "← Home / Achievements / Contact", and the current page is marked with a dot.
- **Easier to click:** the nav links and the `HD©` logo now have clickable areas about 35–44px tall. Padding with matching negative margins keeps them in the same place.
- **Way back home:** the achievements page ends with a small, subtle "← Back home" link.
- **No clipped glyphs:** the giant "15" on the achievements page, the italic "achievements" and the hero name now have extra room inside their slide-in wrappers, so tight line heights no longer cut off letter tops or the italic's last letter.

## Files

**Added:**
- `components/Loader.tsx`
- `components/Cursor.tsx`
- `components/HUD.tsx`
- `components/Roll.tsx`
- `components/InView.tsx`
- `components/Magnetic.tsx`
- `components/Terrain.tsx`
- `components/Statement.tsx`
- `components/Marquee.tsx`
- `components/Record.tsx`
- `lib/achievements.ts`

**Rewritten:**
- `app/globals.css`
- `app/layout.tsx`
- `app/page.tsx`
- `app/achievements/page.tsx`
- `components/Hero.tsx`
- `components/Contact.tsx`
- `components/AchievementList.tsx`

**Removed** (no longer used):
- `Navbar`
- `MobileMenu`
- `SectionIndex`
- `Section`
- `Now`
- `Stack`
- `Projects`

**Kept:**
- `data/projects.ts`, unused, so projects can come back later.
- `data/achievements.ts`, unchanged.

## Checks

- `pnpm lint`, `tsc --noEmit` and `pnpm build` all pass.
- Both pages were checked in screenshots at 1440×900 and 390×844.
