# Specification — Remove Hero Book CTA, Dedicated Show Time Field + TBD Dates & Updated Band Bio (`006-hero-shows-time-and-bio`)

- **Status:** `Draft — Ready for Human Review`
- **Builds On:** `specs/003-bio-typography-polish/spec.md` (`PR #41`) and `specs/005-bandcamp-and-shows/spec.md` (`PR #44`, merged at `e896328`)
- **Selected Direction:**
  - **Goal 1 — Hero CTA Removal:** Remove `<a class="hero-cta" href="#contact">Book the Band →</a>` from `.hero__actions` in `index.html` and prune unused `.hero-cta` rules from `assets/css/styles.css`, keeping `Book` (`#nav-book`) in `.site-header` and the centered `[data-next-show]` floating pill in `.hero__actions`.
  - **Goal 2 — Shows Time Field & `TBD` Date/Time Support (Option 2A, Recommended):** Upgrade `#shows` `[data-upcoming]` to an explicit 4-column desktop grid (`Date` | `Time` | `Venue` | `Link`) with a subtle eyebrow column header row (`Date` / `Time` / `Venue`, hidden when no upcoming shows exist and hidden on `<=640px` stacked mobile rows where `"TBD"` renders explicitly as `Date TBD` and `Time TBD`), add shorthand time normalization (`"@8pm"` / `"8pm"` → `"8:00 PM"`, empty/missing → `"TBD"`), and add first-class `date: "TBD"` support (kept in `Upcoming` sorted after dated shows, never moved to `Past Performances`, and excluded from `schema.org/MusicEvent` until a valid `YYYY-MM-DD` date is set).
  - **Goal 3 — Updated Band Bio & Balanced `1fr : 1fr` Editorial Grid (Option 3A, Recommended):** Update `#band .prose` with the new 3-paragraph bio preserving `<strong class="prose__name">` on all 5 band members and `<span class="prose__act">Lovers &amp; Lunatics</span>`, rebalance desktop `#band .prose` from `1.38fr : 1fr` to `1fr : 1fr` (tuning `.lede` to `clamp(1.21875rem, 1.06rem + .7vw, 1.4375rem)` and `.prose__coda` to `1rem / 1.6`) so the 52-word Paragraph 2 and 54-word Paragraph 3 align cleanly in height, sync `<meta name="description">` and `<meta property="og:description">` to the `125`-character opening sentence, and sync `MusicGroup.genre` across `index.html` `#schema-json` and `assets/js/main.js` (`["Rock & Roll", "Soul", "R&B", "Jazz", "Funk"]`).
- **Branch:** `hero-shows-time-and-bio`
- **Target Site:** `https://www.phantomlimbsband.com/` (zero-build static HTML/CSS/JS on Vercel)

---

## 1. Agreed "Done When" Checks

Implementation of this specification is complete when all of the following hold:

1. **Hero Floating `"Book the Band"` Removed, Header `Book` & `Next show` Preserved:**
   - `<a class="hero-cta" href="#contact">Book the Band <span aria-hidden="true">→</span></a>` is removed from `index.html` and dead `.hero-cta` CSS rules are removed from `assets/css/styles.css`.
   - `#nav-book` (`Book`) in `.site-header` and the `#contact` booking form remain intact.
   - `.hero__actions` centers `[data-next-show]` (`Fri, Jan 8, 2027 · 8:00 PM · Growl Records, Arlington, TX`) cleanly on desktop (`>=961px`) and stacked phone (`<=600px`) widths, and collapses completely (`display: none`) when `[data-next-show]` is `hidden` so zero phantom vertical spacing remains at the bottom of `.hero`.
2. **Dedicated Show Time Field & `TBD` Date/Time Support (`#shows` + `PL.shows`):**
   - `PL.shows` in `data/site-data.js` reflects the three requested upcoming shows plus the `2026-11-14` past show:
     1. `date: "2027-01-08"`, `time: "8:00 PM"`, `venue: "Growl Records"`, `city: "Arlington, TX"`, `venueSite: true`
     2. `date: "2027-02-19"`, `time: "7:00 PM"`, `venue: "Bad Habits"`, `city: "Denton, TX"`, `venueSite: "google:Bad Habits Music and Events Denton, TX"`
     3. `date: "TBD"`, `time: "TBD"`, `venue: "Rockin' Winter Music Festival"`, `city: "Dallas, TX"`, `venueSite: "rockinwinter.com"`
     4. `date: "2026-11-14"`, `time: "7–10 PM"`, `venue: "Guitars & Growlers"`, `city: "Flower Mound, TX"` *(Past Performances)*
   - Desktop (`>640px`) renders a subtle 4-column eyebrow header row (`Date` | `Time` | `Venue` | action slot, hidden when `[data-upcoming]` is empty) directly above aligned `.show` rows so every upcoming show displays an explicit **Time** column (`8:00 PM`, `7:00 PM`, `TBD`).
   - Mobile (`<=640px`) hides the desktop column header and renders `.show__date` + `.show__time` side-by-side (`Fri, Jan 8, 2027` · `8:00 PM`, and explicit `Date TBD` · `Time TBD` when `"TBD"` so visitors never see two unlabeled `"TBD"` strings).
   - Shorthand time strings (`"@8pm"`, `"8pm"`, `"7:30pm"`) normalize automatically to `"8:00 PM"`, `"7:30 PM"`, while ranges (`"7–10 PM"`), `"TBD"`, and empty `time` (`→ "TBD"` in Upcoming) render cleanly.
   - `date: "TBD"` entries remain in `Upcoming`, sort strictly after dated upcoming shows, are excluded from `initStructuredData()` (`schema.org/MusicEvent` requires ISO-8601 `startDate`), and are skipped as `[data-next-show]` whenever dated upcoming shows exist (falling back to `Date TBD · Venue, City` only if every upcoming show is `TBD`).
3. **Updated Band Bio, Balanced Editorial Grid & Metadata Sync:**
   - `#band .prose` renders the three new narrative paragraphs with `<strong class="prose__name">` on all five band members (`Joren Cain`, `Danny Enriquez`, `Tiffany Baucum`, `Kei Tabuchi`, `Robert Tracy`) and `<span class="prose__act">Lovers &amp; Lunatics</span>`.
   - Desktop (`>680px`) `#band .prose` uses `grid-template-columns: repeat(2, minmax(0, 1fr))` with `.lede` spanning `1 / -1` (`3px` aubergine left rail) and `.prose__coda` balanced in height beside Paragraph 2; mobile (`<=680px` & `<=600px`) preserves Option 10's hanging `-13px` left rail and edge-to-edge `.prose__coda` band with zero horizontal overflow down to `320px`.
   - `<meta name="description">` and `<meta property="og:description">` sync verbatim to the opening sentence of `<p class="lede">`, and `MusicGroup.genre` in both `index.html` (`#schema-json`) and `assets/js/main.js` (`initStructuredData()`) updates to `["Rock & Roll", "Soul", "R&B", "Jazz", "Funk"]`.
4. **Strict CSP, Accessibility & Automated Verification (`npm test`):**
   - Zero `style=""` HTML attributes, zero `setAttribute('style', ...)` calls, and zero `vercel.json` CSP loosening.
   - `npm test` (`.agents/check.js`) exits `0`, validating `date: "TBD"` (`YYYY-MM-DD` or `"TBD"`, disallowing `endDate` when `date` is `"TBD"`), shorthand/clock/TBD `time` values, opening-sentence sync between `description` / `og:description` and `<p class="lede">`, all 5 `.band-member__name` values in `#band .prose`, and `genre` sync between `index.html` `#schema-json` and `assets/js/main.js`.
   - Headless Chromium verification under `vercel.json`'s exact `Content-Security-Policy` header confirms `0` CSP/console errors across `1280×900`, `961×900`, `960×900`, `390×844`, `360×800`, and `320×800` (with `prefers-reduced-motion: reduce`), plus `?preview=shows` empty-shows rendering.
   - `README.md` is updated alongside implementation to document `"TBD"` show dates/times and `@8pm` shorthand normalization.

---

## 2. Diagnosis of Current Implementation (`main` @ `e896328`)

### 2.1 Hero Actions (`index.html` lines `114–120`, `assets/css/styles.css` lines `134–161`)
- `.hero__actions` currently renders two glassmorphic pills: `.hero-cta` (`Book the Band →`) alongside `[data-next-show]` (`Next show · ...`). Removing `.hero-cta` eliminates redundant duplicate booking chrome above the fold while `.site-header`'s persistent `#nav-book` (`Book`, `index.html` line `82`) remains pinned across the hero and scrolled page.
- Adding `:not(:has(:not([hidden])))` collapse ensures `.hero__actions` occupies zero height if `PL.shows` ever has zero live upcoming dates.

### 2.2 Shows Date/Time & `TBD` Lifecycle (`assets/js/main.js` lines `412–506, 647–829`, `assets/css/styles.css` lines `577–616`, `.agents/check.js` lines `88–143`)
1. **`date: "TBD"` currently dropped silently:** `parseDate()` (`main.js` line `412`) rejects anything other than `YYYY-MM-DD`, and `normalizeShow()` (`main.js` line `648`) drops any row where `!when`. Similarly, `.agents/check.js` line `112` fails `validDate(s.date)` for `"TBD"`. Without explicit `isTbdDate` handling, setting Rockin' Winter Music Festival's date to `"TBD"` would hide the festival completely instead of listing it under `Upcoming`.
2. **`time` is optional & nested under Date (`main.js` lines `713–717`, `styles.css` lines `585–590`):** Currently `.show__time` is omitted whenever `s.time` is absent and shares the `.show__when` stack under `.show__date`, with no column label (`Time`). Splitting `.show__date-col` and `.show__time-col` into explicit columns under `.shows__head` (`Date` | `Time` | `Venue`) promotes show times to a first-class scannable field while keeping `Venue Info ↗` aligned cleanly on the right.
3. **Unlabeled mobile `"TBD"` ambiguity:** On `<=640px` stacked rows where the desktop `.shows__head` disappears, rendering bare `TBD` next to `TBD` reads awkwardly; prefixing mobile-contextual labels (`Date TBD` · `Time TBD` via CSS/DOM) keeps mobile rows immediately legible without cluttering desktop's `Date` / `Time` columns.
4. **Shorthand clock strings (`"@8pm"`, `"@7pm"`):** `parseShowTimes()` (`main.js` line `482`) handles `8pm` without `@`, while displaying `s.time` raw unless normalized. Stripping an optional leading `@` and formatting clean clock tokens (`"@8pm"` → `"8:00 PM"`) lets authors enter conversational times in `data/site-data.js` while rendering uniform typography on the page.

### 2.3 Bio Copy, Editorial Grid Balance & Copy-Sync Guard (`index.html` lines `7, 15, 20, 134–138`, `assets/css/styles.css` lines `365–397`, `assets/js/main.js` line `1495`, `.agents/check.js` lines `286–291, 353–366`)
1. **Paragraph symmetry shift (`1.38fr : 1fr` → `1fr : 1fr`):** Spec `003` tuned `#band .prose` to `1.38fr : 1fr` because the old Paragraph 2 (`40` words) was much longer than Paragraph 3 (`18` words). With the new bio, Paragraph 2 (`52` words / `~348` chars) and Paragraph 3 (`54` words / `~368` chars) are nearly equal length. Keeping `1.38fr : 1fr` with `1.09375rem` on `.prose__coda` would compress Paragraph 3 into a tall, narrow `~16`-line box beside a shorter `~8`-line Paragraph 2. Balancing to `grid-template-columns: repeat(2, minmax(0, 1fr))` and tuning `.prose__coda` to `1rem / 1.6` equalizes their heights cleanly.
2. **Two-sentence `<p class="lede">` & meta description check (`.agents/check.js` lines `286–291`):** The new Paragraph 1 has two sentences (`125` chars + `96` chars = `224` chars total). Putting all `224` chars inside `<meta name="description">` exceeds standard ~155-char search snippets and violates `CLAUDE.md` line `41` (*"The opening sentence of the bio: the page, the description meta tag and the og:description meta tag."*). `check.js` currently asserts exact full-paragraph equality (`decodeEntities(descMeta) !== decodeEntities(ledeText)`), so it must be updated to verify that `descMeta === ogDescMeta` and that `<p class="lede">` begins cleanly with `descMeta` (sentence 1).
3. **Genre metadata drift (`CLAUDE.md` line `42`):** The new bio introduces `rock & roll`, `soul`, `R&B`, `jazz`, and `funk`, while `index.html` line `15` and `assets/js/main.js` line `1495` currently list `["Rock","Funk","R&B"]`. Both must be updated in lockstep and verified by `check.js`.

---

## 3. Technical Contracts

### 3.1 `index.html` Hero, Meta, Schema & Bio Contract

1. **`<head>` Meta & Static Fallback Schema (`index.html` lines `7, 15, 20`):**
   - `<meta name="description">` & `<meta property="og:description">`:
     ```html
     <meta name="description" content="Phantom Limbs is a five-piece rock band from Dallas, Texas, operating at the intersection of rock &amp; roll, soul, R&amp;B and jazz.">
     ```
     *(Matches the opening sentence of `<p class="lede">` verbatim at `125` decoded characters.)*
   - `#schema-json` `genre`:
     ```json
     "genre":["Rock & Roll","Soul","R&B","Jazz","Funk"]
     ```

2. **Hero Actions (`index.html` lines `114–120`):**
   ```html
     <div class="hero__actions">
       <a class="next-show" href="#shows" hidden data-next-show>
         <span class="eyebrow eyebrow--light">Next show</span>
         <span><span data-next-show-text></span> <span aria-hidden="true">→</span></span>
       </a>
     </div>
   ```
   *(Removes `<a class="hero-cta" href="#contact">Book the Band <span aria-hidden="true">→</span></a>`; `#nav-book` in `<header>` remains untouched.)*

3. **Shows Header Placeholder (`index.html` lines `192–195`):**
   ```html
      <div class="shows">
        <h3 class="eyebrow">Upcoming</h3>
        <div class="shows__head" aria-hidden="true" hidden data-shows-head>
          <span>Date</span>
          <span>Time</span>
          <span>Venue</span>
          <span></span>
        </div>
        <ul class="show-list" data-upcoming></ul>
   ```

4. **Updated `#band .prose` Copy (`index.html` lines `134–138`):**
   ```html
      <div class="prose">
        <p class="lede">Phantom Limbs is a five-piece rock band from Dallas, Texas, operating at the intersection of rock &amp; roll, soul, R&amp;B and jazz. The band's musical instincts are rooted in tradition, but its songwriting rarely takes the obvious route.</p>
        <p>Phantom Limbs marks a new creative chapter for principal songwriters <strong class="prose__name">Joren Cain</strong> (keys and guitar) and <strong class="prose__name">Danny Enriquez</strong> (guitar), the longtime collaborators behind DFW jazz group <span class="prose__act">Lovers &amp; Lunatics</span> (2018–2026). Joined by vocalist <strong class="prose__name">Tiffany Baucum</strong>, drummer <strong class="prose__name">Kei Tabuchi</strong> and bassist <strong class="prose__name">Robert Tracy</strong>, the five musicians bring years of experience and an eclectic musical vocabulary to the project.</p>
        <p class="prose__coda">Onstage, textured guitars, soulful vocals and rhythmically inventive arrangements give way to everything from infectious rock energy to deep funk grooves and slow-burning ballads. With original music at the heart of its repertoire and a thoughtfully curated selection of covers, Phantom Limbs delivers a sound that feels familiar enough to draw you in, yet fresh enough to keep you coming back.</p>
      </div>
   ```
   *(Note: Three minor editorial cleanups over the raw prompt draft — `, soul,` spacing, `R&B` capitalization, and `a thoughtfully curated selection of covers` — are flagged explicitly in Section 5 for maintainer confirmation before editing `index.html`.)*

### 3.2 `data/site-data.js` Schema Contract (`window.PL.shows`)

Update the `SHOWS` doc comment and entries in `data/site-data.js`:

```javascript
  /*
   * SHOWS
   * One entry per show, in any order. The page sorts them, moves past dates
   * into "Past Performances" on its own, keeps "TBD" dates in Upcoming, and
   * fills the "Next show" line in the hero.
   *
   *   date         "YYYY-MM-DD" | "TBD"             required (Central time, or "TBD")
   *   endDate      "YYYY-MM-DD"                     optional, for multi-day festivals/runs
   *   venue        "Venue name"                     required
   *   city         "Dallas, TX"                     required
   *   time         "8:00 PM" | "@8pm" | "7–10 PM" | "TBD"
   *                                                 optional ("@8pm" normalizes to "8:00 PM";
   *                                                 blank shows "TBD" in Upcoming)
   *   doors        "7:00 PM"                        optional, shown as "Doors 7:00 PM"
   *   venueSite    "guitarsandgrowlers.com" | true | "google:Custom Query"
   *                                                 optional, links venue name (and "Venue Info"
   *                                                 when url is empty) to its Google Search profile
   *   support      "Artist name"                    optional, shown as "with Artist name"
   *   supportSite  "artist.com" | true | "google:…" optional, links support artist to its
   *                                                 Google Search profile
   *   url          "https://tickets.example/..."    optional ticket/event URL, OR shorthand:
   *                  "google:guitarsandgrowlers.com"  -> Google Search profile for website
   *                  "google:Name | domain.com"       -> Google Search profile for Name + domain
   *   linkText     "Details"                        optional, right-side link label
   *                                                 (default "Tickets", or "Venue Info" if
   *                                                 only venueSite is set)
   *   status       "confirmed" | "sold-out" | "cancelled"   optional, default "confirmed"
   */
  shows: [
    { date: "2027-01-08", time: "8:00 PM", venue: "Growl Records", city: "Arlington, TX",
      venueSite: true, status: "confirmed" },
    { date: "2027-02-19", time: "7:00 PM", venue: "Bad Habits", city: "Denton, TX",
      venueSite: "google:Bad Habits Music and Events Denton, TX", status: "confirmed" },
    { date: "TBD", time: "TBD", venue: "Rockin' Winter Music Festival", city: "Dallas, TX",
      venueSite: "rockinwinter.com", status: "confirmed" },
    { date: "2026-11-14", venue: "Guitars & Growlers", city: "Flower Mound, TX", time: "7–10 PM",
      venueSite: "guitarsandgrowlers.com",
      support: "Jeffrey Michael Widman",
      url: "https://www.facebook.com/photo?fbid=122098164825549757&set=a.122098165113549757", linkText: "Details", status: "confirmed" }
  ],
```

### 3.3 `assets/js/main.js` Time Formatter, `TBD` Lifecycle & Structured Data Contract

1. **`isTbd(val)` & Time Normalization (`formatShowTimeLabel(raw)`):**
   - `isTbd(val)`: returns `true` for `/^(?:tbd|tba)$/i.test(String(val || '').trim())`.
   - `stripTimePrefix(str)`: strips optional leading `@` and whitespace (`"@8pm"` → `"8pm"`), normalizing ASCII dashes (`7-10pm` → `7–10 PM`).
   - `formatShowTimeLabel(raw)`:
     - Empty or `isTbd(raw)` → `{ label: 'TBD', isTbd: true }`.
     - Single shorthand/clock token (e.g., `"@8pm"`, `"8 PM"`, `"7:30pm"`) → formats cleanly as `"8:00 PM"`, `"7:30 PM"` (`{ label: '8:00 PM', isTbd: false }`).
     - Range (e.g., `"7–10 PM"`, `"7:30 PM - 10:30 PM"`) → normalizes dashes (`"7–10 PM"`, `{ label: '7–10 PM', isTbd: false }`).
     - Any other non-empty text (`"Doors 7 / Show 8"`) → preserves cleaned text.
   - Update `parseShowTimes(str)` so a leading `@` is ignored (`"@8pm"` → `{ startHour: 20, startMin: 0, ... }`) and `"TBD"` returns `null`.

2. **First-Class `date: "TBD"` Support (`normalizeShow()` & `initShows()`):**
   - `normalizeShow(s)`:
     - Checks `isTbdDate = isTbd(s && s.date)`.
     - Parses `when = isTbdDate ? null : parseDate(s && s.date)`. Drops entry only if `!isTbdDate && !when`, or `!String(s && s.venue || '').trim()`.
     - Ignores `endDate` when `isTbdDate` is `true` (a TBD date cannot have a fixed `endDate`).
     - Computes `timeInfo = formatShowTimeLabel(s.time)`.
   - `isUpcomingShow(s)`: returns `true` immediately when `s.isTbdDate` is `true` (so `TBD` shows stay in `Upcoming` and never leak into `Past Performances`).
   - **Sorting:**
     - Dated upcoming shows sort chronologically (`a.when - b.when`).
     - `isTbdDate` upcoming shows sort strictly **after** all dated upcoming shows (`if (a.isTbdDate !== b.isTbdDate) return a.isTbdDate ? 1 : -1;`), preserving `PL.shows` array order among multiple `TBD` rows.

3. **4-Column `#shows` DOM Structure (`initShows()`):**
   - Toggles `show($('[data-shows-head]'), displayUpcoming.length > 0)`.
   - Inside each `<li class="show">`:
     - **Col 1 — `.show__date-col`:**
       - Dated show: `<time class="show__date" datetime="...">` (`Fri, Jan 8, 2027` or multi-day `Feb 20–21, 2027`), plus optional `.show__sub` (e.g., `Sat–Sun` on multi-day events) and optional `.show__tonight` pill (`Tonight` / `Today`).
       - `TBD` date: `<span class="show__date show__date--tbd"><span class="show__mobile-k">Date </span>TBD</span>` (`show__mobile-k` is `.visually-hidden` on desktop `>640px` so desktop reads `TBD` cleanly under the `DATE` column header, and visible inline on `<=640px` mobile so the phone row reads `Date TBD`).
     - **Col 2 — `.show__time-col`:**
       - Timed show: `<span class="show__time">8:00 PM</span>`.
       - Empty or `TBD` time: `<span class="show__time show__time--tbd"><span class="show__mobile-k">Time </span>TBD</span>` (desktop reads `TBD` under `TIME`; mobile reads `Time TBD`).
     - **Col 3 — `.show__where`:** Venue link (`.show__venue-link`), optional `.show__support`, and `.show__meta` (`city` + optional `Doors ...`).
     - **Col 4 — `.show__action`:** Optional `.show__badge` (`Sold out` / `Cancelled`) + `.show__link` (`Tickets ↗` / `Details ↗` / `Venue Info ↗`).

4. **Hero `[data-next-show]` Selection & Formatting:**
   - Filters `live` (`upcoming` where `status !== 'cancelled'`) and prefers the earliest **dated** live show (`live.filter(function (s) { return !s.isTbdDate; })[0] || live[0]`).
   - Formats `parts`:
     - Dated show with time: `Fri, Jan 8, 2027 · 8:00 PM · Growl Records, Arlington, TX`.
     - Dated show without time / TBD time: omits `"TBD"` from the compact hero pill (`Fri, Jan 8, 2027 · Growl Records, Arlington, TX`).
     - Only `TBD` shows exist: `Date TBD · Rockin' Winter Music Festival, Dallas, TX`.

5. **Structured Data (`initStructuredData(upcoming)`):**
   - Updates `group.genre` (`main.js` line `1495`) to `['Rock & Roll', 'Soul', 'R&B', 'Jazz', 'Funk']`.
   - Filters `events` to `upcoming.filter(function (s) { return !s.isTbdDate && s.when; })` so `TBD` dates never emit invalid `MusicEvent.startDate` values into `#schema-json`.

### 3.4 `assets/css/styles.css` Hero, Bio Grid & 4-Column Shows Contract

1. **Hero (`lines 134–161`):**
   - Remove `.hero-cta`, `.hero-cta:hover`, `.hero-cta:active`.
   - Add `.hero__actions:not(:has(:not([hidden]))) { display: none; }` so the hero keeps clean bottom spacing if no shows exist.
2. **Bio Editorial Grid (`lines 365–397`):**
   - Update desktop `#band .prose`:
     ```css
     #band .prose {
       max-width: none; width: 100%;
       display: grid; grid-template-columns: repeat(2, minmax(0, 1fr));
       gap: 1.75rem var(--s-6); align-items: stretch;
       color: var(--text-muted); font-size: 1rem; line-height: 1.72;
     }
     #band .lede {
       grid-column: 1 / -1;
       padding: 2px 0 2px var(--s-5);
       border-left: 3px solid var(--aubergine);
       color: var(--ink);
       font-size: clamp(1.21875rem, 1.06rem + .7vw, 1.4375rem); line-height: 1.4; letter-spacing: -.008em;
     }
     ```
   - Update `.prose__coda`:
     ```css
     .prose__coda {
       display: flex; align-items: center;
       padding: 1.375rem 1.5rem;
       border-top: 2px solid var(--aubergine); border-radius: 0 0 var(--r-s) var(--r-s);
       background: rgb(84 42 105 / .065); color: var(--ink);
       font: 400 1rem/1.6 var(--font-display); font-optical-sizing: auto;
     }
     ```
   - Keep `@media (max-width: 680px)` and `@media (max-width: 600px)` hanging-gutter `.lede` and full-bleed `.prose__coda` intact (`1.25rem` font on `.lede` mobile for clean 4–5 line proportion).
3. **Shows 4-Column Layout & Mobile Stacking (`lines 577–616`):**
   - Desktop (`>640px`):
     ```css
     .shows__head, .show {
       display: grid;
       grid-template-columns: 9.75rem 5.75rem minmax(0, 1fr) auto;
       align-items: baseline;
       gap: var(--s-2) var(--s-5);
       padding-inline: var(--s-3);
     }
     .shows__head {
       padding-block: 0 var(--s-2);
       font: 600 .6875rem/1 var(--font-body);
       letter-spacing: .14em; text-transform: uppercase;
       color: var(--text-muted);
     }
     .show { padding-block: 18px; border-top: 1px solid var(--hairline); transition: background var(--t-norm) ease; }
     .show__date-col, .show__time-col { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; }
     .show__date { font: 500 1.1875rem/1.2 var(--font-display); }
     .show__date--tbd { color: var(--text-muted); }
     .show__time { font: 500 .9375rem/1.3 var(--font-body); color: var(--text); font-variant-numeric: tabular-nums; white-space: nowrap; }
     .show__time--tbd { color: var(--text-muted); font-weight: 400; }
     .show__sub { font: 500 .75rem/1.3 var(--font-body); color: var(--text-muted); }
     .show__action { display: flex; align-items: center; gap: var(--s-3); justify-self: end; }
     @media (min-width: 641px) {
       .show__mobile-k {
         position: absolute; width: 1px; height: 1px; overflow: hidden;
         clip-path: inset(50%); white-space: nowrap;
       }
     }
     ```
   - Tablet/Phone (`@media (max-width: 640px)`):
     ```css
     @media (max-width: 640px) {
       .shows__head { display: none; }
       .show {
         grid-template-columns: auto minmax(0, 1fr);
         gap: var(--s-2) var(--s-4);
         padding-inline: var(--s-1);
       }
       .show__date-col { grid-column: 1; }
       .show__time-col { grid-column: 2; justify-self: end; text-align: right; align-items: flex-end; }
       .show__where { grid-column: 1 / -1; }
       .show__action { grid-column: 1 / -1; justify-self: start; }
       .show__link { padding: var(--s-2) 0; }
     }
     ```

### 3.5 `.agents/check.js` & `README.md` Contract

1. **`.agents/check.js`:**
   - **Shows `date` & `TBD`:** Accept `YYYY-MM-DD` OR `/^(?:tbd|tba)$/i`; reject `endDate` if `date` is `"TBD"`; validate `@8pm` / `"TBD"` in `validClockOrText()`.
   - **Bio opening sentence sync (`lines 286–291`):** Strip HTML from `<p class="lede">`, decode entities, check `descMeta === ogDescMeta`, and verify `ledePlain.indexOf(decodeEntities(descMeta)) === 0` (ensuring the opening sentence matches `<meta name="description">` and `<meta property="og:description">` verbatim without forcing single-sentence `.lede`).
   - **Bio `genre` sync:** Extract `#schema-json` `genre` from `index.html` and `genre:` array from `assets/js/main.js`, verifying they match identically (`["Rock & Roll", "Soul", "R&B", "Jazz", "Funk"]`).
2. **`README.md`:**
   - Update `Show dates` row in the "Updating the site" table (`data/site-data.js`) to mention `"TBD"` dates/times and `@8pm` normalization.

---

## 4. Acceptance Scenarios & Boundary Cases

1. **Hero Without `"Book the Band"` Button:**
   - **Given** a visitor loads `/` on desktop (`1280×900`) or mobile (`390×844`), **When** the hero renders, **Then** zero `.hero-cta` buttons appear in `.hero__actions`, `[data-next-show]` centers cleanly displaying `"Fri, Jan 8, 2027 · 8:00 PM · Growl Records, Arlington, TX"`, and `#nav-book` (`Book`) remains clickable in `.site-header`.
2. **Dedicated Time Field & `"TBD"` Festival Row:**
   - **Given** the three 2027 shows in `PL.shows`, **When** `#shows` renders on desktop (`>640px`), **Then** `.shows__head` shows `DATE | TIME | VENUE` above three aligned rows:
     - `Fri, Jan 8, 2027` | `8:00 PM` | `Growl Records / Arlington, TX` | `Venue Info ↗`
     - `Fri, Feb 19, 2027` | `7:00 PM` | `Bad Habits / Denton, TX` | `Venue Info ↗`
     - `TBD` | `TBD` | `Rockin' Winter Music Festival / Dallas, TX` | `Venue Info ↗`
   - **And When** rendered on mobile (`390×844`, `320×800`), `.shows__head` is hidden and row 3 reads `Date TBD` on the left and `Time TBD` on the right with zero horizontal overflow.
3. **Structured Data Excludes `TBD` Dates & Syncs Bio Genres:**
   - **Given** `initStructuredData(upcoming)` runs, **When** `#schema-json` is parsed, **Then** `MusicGroup.genre` equals `["Rock & Roll", "Soul", "R&B", "Jazz", "Funk"]`, and `@graph` contains `MusicEvent` nodes **only** for `2027-01-08T20:00:00-06:00` (`Growl Records`) and `2027-02-19T19:00:00-06:00` (`Bad Habits`), cleanly skipping `Rockin' Winter Music Festival` until its date is confirmed.
4. **Bio Readability & Copy-Sync:**
   - **Given** the updated 3-paragraph bio in `#band .prose`, **When** `npm test` runs, **Then** opening sentence sync, all 5 member names (`Joren Cain`, `Danny Enriquez`, `Tiffany Baucum`, `Kei Tabuchi`, `Robert Tracy`), and `MusicGroup.genre` sync all pass with zero inline `style=` attributes.

---

## 5. Open Maintainer Decisions Before Implementation

Confirm these three details before editing production files:

1. **Three Minor Copy Polishes in the Supplied Bio (`CLAUDE.md` approved-copy rule):**
   - Paragraph 1 (`rock & roll,soul, r&b and jazz`): insert missing space after the comma and capitalize `R&B` → `rock & roll, soul, R&B and jazz` *(Recommended)*, or keep lowercase `r&b`?
   - Paragraph 3 (`and thoughtfully curated selection of covers`): add `a` → `and a thoughtfully curated selection of covers` *(Recommended)*, or keep `and thoughtfully curated selection of covers` verbatim?
   - Member cards below bio: keep existing card role labels (`Joren Cain`: `Keyboards / guitar`, `Danny Enriquez`: `Guitar / vocals`) *(Recommended)*, or change them to match `(keys and guitar)` / `(guitar)`?
2. **Time Field Prefix (`8:00 PM` vs `@ 8:00 PM`):**
   - Normalize `"@8pm"` / `"@7pm"` to clean `8:00 PM` / `7:00 PM` / `TBD` under the dedicated `TIME` column header *(Recommended)*, or display an `@` prefix (`@ 8:00 PM` / `@ 7:00 PM`)?
3. **Desktop Bio Layout (`>680px`):**
   - **Option 3A (Recommended):** Keep Spec `003`'s signature left-rail `.lede` + 2-column layout rebalanced to equal `1fr : 1fr` columns so Paragraph 2 (`52` words) and the tinted Sound Callout Paragraph 3 (`54` words) align evenly in height.
   - **Option 3B:** Switch `#band .prose` to a single full-width stacked editorial column (`max-width: 640px`) on desktop as well as mobile.

---

## 6. Blast Radius & File Map

| File Path | Action | Responsibility |
|---|---|---|
| `specs/006-hero-shows-time-and-bio/spec.md` | `create` | Agreed specification, layout math, `TBD` show contracts, and bio copy checklist |
| `index.html` | `modify` *(in implementation PR)* | Remove `.hero-cta`, add hidden `[data-shows-head]`, update bio copy, `description` / `og:description`, and `MusicGroup.genre` |
| `data/site-data.js` | `modify` *(in implementation PR)* | Update 3 upcoming shows (`8:00 PM`, `7:00 PM`, `TBD` / `TBD`) and document `"TBD"` + `@8pm` support |
| `assets/js/main.js` | `modify` *(in implementation PR)* | Add `TBD` date/time handling, `@8pm` normalization, 4-column `.show` DOM + `[data-shows-head]`, `TBD`-safe Hero/Schema filters, and synced `genre` |
| `assets/css/styles.css` | `modify` *(in implementation PR)* | Remove `.hero-cta`, rebalance `#band .prose` to `1fr : 1fr`, and style `.shows__head` + 4-column `.show` grid & `<=640px` mobile layout |
| `.agents/check.js` | `modify` *(in implementation PR)* | Validate `date: "TBD"` + shorthand times, opening-sentence meta sync, and `genre` sync between `index.html` and `main.js` |
| `README.md` | `modify` *(in implementation PR)* | Document `"TBD"` show dates/times and shorthand time formatting |
