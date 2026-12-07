# Specification — Bandcamp Social Button, Shows Date/Time Upgrade & Google Search Profile Links (`005-bandcamp-and-shows`)

- **Status:** `Implemented`
- **Selected Direction:**
  - **Bandcamp Social Button:** Option 1A — Official `bandcamp-button-bc-circle` vector artwork extracted from the maintainer-supplied `bandcamp-button-bc-circle-black.eps` (`1.6px` monoline `<circle cx="12" cy="12" r="9.5"/>` with `fill="none" stroke="currentColor"`, framing the exact `▰bc` vector curves with `fill="currentColor" fill-rule="evenodd" stroke="none"` in `viewBox="0 0 24 24"`), wired through `PL.social.bandcamp`, `ICONS`, and `SOCIAL_NAMES`, with responsive `.nav__social--bar` sizing guards (`961–1180px`, `<=420px`, `<=359px`) so 4 icons never collide with `.nav__logo` or `.nav__group--left`.
  - **Shows Date & Time Polish:** Semantic `.show__when` column (`<time class="show__date" datetime="...">` + dedicated `.show__time` readout with normalized typographic en-dashes `–`, optional `doors`, and multi-day `endDate` support such as `Feb 20–21, 2027` with `Sat–Sun`), automatic 4-digit year display when a show's year differs from `todayCentral()`, `"Tonight"` / `"Today"` badge on show day, time/range inclusion in the Hero `[data-next-show]` pill, and DST-accurate `America/Chicago` ISO-8601 `startDate` / `endDate` in `schema.org/MusicEvent`.
  - **Google Search Profile Redirect Links:** Declarative `venueSite` (`"domain.com"`, `true`, or `"google:Custom Query"`, plus optional `supportSite`) fields on `PL.shows[]` **plus** universal `google:` URL shorthand (`"google:guitarsandgrowlers.com"`, `"google:Guitars & Growlers | guitarsandgrowlers.com"`) and pasted Google Search URL cleaner (`cleanGoogleUrl()`) inside `resolveUrl()` — linking **both** the venue name (`.show__venue-link`) and the right-hand `"Venue Info ↗"` `.show__link` CTA when `url` is omitted, while generating `encodeURIComponent`-safe `https://www.google.com/search?q=...` links (`target="_blank" rel="noopener"`) with zero `vercel.json` CSP changes.
- **Branch:** `bandcamp-and-shows`
- **Target Site:** `https://www.phantomlimbsband.com/` (zero-build static HTML/CSS/JS on Vercel)

---

## 1. Agreed "Done When" Checks

Implementation of this specification is complete when all of the following hold:

1. **Bandcamp Social Button Parity & Official Brand Vector (`PL.social.bandcamp`):**
   - `window.PL.social.bandcamp` is set to `"https://phantomlimbsdallas.bandcamp.com/album/phantom-limbs"` in `data/site-data.js` alongside `instagram`, `youtube`, and `facebook`.
   - Renders the supplied Bandcamp `bc-circle` vector artwork as a `20×20` (`viewBox="0 0 24 24"`) monoline-framed `currentColor` icon button (`aria-label="Phantom Limbs on Bandcamp"`, `class="social-link"`) automatically in `.nav__social--bar` (desktop & mobile header), `.menu__social` (mobile `<dialog class="menu">`), `.site-footer__social` (footer), and as `"Bandcamp"` inside `#shows` `[data-follow-links]`, inheriting `color: inherit` (ivory over dark hero/menu, ink over scrolled header/footer), `.7` hover opacity, and `--violet` / `--lilac` `:focus-visible` outlines identically to Instagram, YouTube, and Facebook.
   - Keeps social navigation consistent across all four social buttons (`rel="noopener"`).
   - `initStructuredData()` includes `PL.social.bandcamp` in `MusicGroup.sameAs` **only** when it resolves to an artist/album profile URL (never a bare `https://bandcamp.com/` directory root or preview item).
2. **4-Icon Header & Mobile Responsive Fit (`320px` – `1280px+`):**
   - Adding a fourth `.social-link` introduces zero overlap or horizontal overflow across all breakpoints:
     - `320px` (`@media (max-width: 359px)`): `.nav__social--bar` uses `margin-left: -4px` and `.nav__social--bar .social-link` narrows to `30px` (`4 × 30px = 120px` inside the `124.2px` outer grid track), keeping clear separation from the centered `38px`-tall `.nav__logo`.
     - `360px–420px` (`@media (max-width: 420px)`): `.nav__social--bar` uses `margin-left: -4px` and `.nav__social--bar .social-link { width: 34px; }`, keeping all 4 icons clear of `.nav__logo` (`8px+` clearance even at `360px`).
     - `421px–960px`: keeps existing `40px` bar icon width cleanly inside the mobile/tablet outer track.
     - `961px–1180px` (`@media (min-width: 961px) and (max-width: 1180px)`): compacts `.nav` horizontal padding (`var(--s-4)`), `.nav__social--bar` (`margin-left: -8px`, `34px` icon width), `.nav__group` gap (`var(--s-4)`), `.nav__link` font-size (`.9375rem`), and `.is-past .nav__logo` (`96px` slot, `42px`-tall image) so 4 social icons, `Book`, and up to all 8 nav links (`balanceNav()` with every section visible) never collide.
   - Every `.social-link` preserves `height: 44px` (exceeding WCAG 2.2 AA `2.5.8` `24×24px` minimum target size), and `.menu__social` and `.site-footer__social` keep full `44×44px` square hit targets.
3. **Shows Date & Time Hierarchy, Multi-Day Ranges, Hero Sync & `America/Chicago` Rollover:**
   - All 3 confirmed upcoming 2027 shows + the `2026-11-14` past show render accurately in `#shows`:
     1. `2027-01-08` — **Growl Records**, `Arlington, TX` (`Fri, Jan 8, 2027`)
     2. `2027-02-19` — **Bad Habits**, `Denton, TX` (`Fri, Feb 19, 2027`)
     3. `2027-02-20` to `2027-02-21` (`endDate`) — **Rockin' Winter Music Festival**, `Dallas, TX` (`Feb 20–21, 2027` with `Sat–Sun` in `.show__time`)
     4. `2026-11-14` (Past Performances) — **Guitars & Growlers**, `Flower Mound, TX` (with `venueSite: "guitarsandgrowlers.com"`, `support: "Jeffrey Michael Widman"`, `url` + `"Details"`)
   - Each row in `[data-upcoming]` renders a dedicated `.show__when` column containing `<time class="show__date" datetime="...">` and an optional `.show__time` line (supporting `time`, `doors`, multi-day weekday span `Sat–Sun`, and automatic `-` / `--` → `–` en-dash normalization).
   - Dates in a different year (`s.when.getFullYear() !== today.getFullYear()`) automatically display the 4-digit year (`Fri, Jan 8, 2027`, `Feb 20–21, 2027`).
   - Multi-day runs stay in `Upcoming` through the end of `endDate` Central Time; shows occurring on `todayCentral()` display a `.show__tonight` pill (`Tonight` or `Today`), and late-night shows ending past midnight (e.g., `9 PM – 1 AM`) stay upcoming until `America/Chicago` end time passes.
   - Hero `[data-next-show]` renders `Fri, Jan 8, 2027 · Growl Records, Arlington, TX` (automatically including `time` whenever supplied).
   - `initStructuredData()` emits DST-accurate `America/Chicago` (`-06:00` CST / `-05:00` CDT) ISO-8601 `startDate` / `endDate` / `doorTime` when times are supplied, and ISO `YYYY-MM-DD` `startDate` / `endDate` for all-day / TBA / multi-day events.
4. **Google Search Profile Redirect Links (`venueSite`, `supportSite`, `google:` Shorthand, `cleanGoogleUrl`):**
   - `PL.shows[]` supports `venueSite` (`"domain.com"`, `true`, or `"google:Custom Query"`) and `supportSite`, automatically generating clean `https://www.google.com/search?q=...` links (`target="_blank" rel="noopener"`) pointing to the entity's Google Search profile / Knowledge Panel.
   - `resolveUrl()` supports `google:<query-or-domain>` / `google:<Name> | <domain>` shorthand with `encodeURIComponent()` (safe against `&` truncation) and `cleanGoogleUrl()` strips browser tracking noise (`rlz`, `oq`, `gs_lcrp`, `sourceid`, `ie`, `ved`, `ei`, `uact`, `sclient`, `bih`, `biw`, `sca_esv`) from pasted Google Search URLs while keeping `q`, `kgmid`, `ludocid`, and `ibp`.
   - On `#shows` rows, `venueSite` links **both** the venue name (`.show__venue-link`, `aria-label="<Venue> — Google Search profile (opens in new tab)"`) **and** shows `"Venue Info ↗"` in `.show__link` when `url` is omitted (when `url` is present, `.show__link` stays `"Tickets ↗"` / `"Details ↗"` while `.show__venue-link` links to the Google Search profile).
   - `initStructuredData()` maps canonical `venueSite` domains to `MusicVenue.sameAs` (`"https://rockinwinter.com"`, `"https://guitarsandgrowlers.com"`) and omits `MusicEvent.offers` when no direct ticket/event `url` exists.
5. **Zero Invented Content & Opt-In `?preview=shows` Mode:**
   - Zero show times (`time` / `doors`) are invented for the three 2027 shows since none were supplied.
   - Opening `?preview=shows` when `upcoming.length === 0` or `PL.social.bandcamp` is empty activates preview fixtures without polluting production `/` or `#schema-json`.
6. **Strict CSP, Accessibility & Automated Verification:**
   - Zero `style=""` HTML attributes, zero `setAttribute('style', ...)` calls, and zero `vercel.json` CSP loosening.
   - `npm test` (`.agents/check.js`) exits `0`, validating `PL.social` URLs and all `PL.shows` fields (`date`, `endDate`, `venue`, `city`, `status`, `venueSite`, `supportSite`, `url` / `google:`).
   - Headless Chromium verification under `vercel.json`'s exact `Content-Security-Policy` header confirms `0` CSP/console errors and clean layout across `1280×900`, `961×900`, `960×900`, `390×844`, `360×800`, and `320×800` (with `prefers-reduced-motion: reduce`).
   - `README.md` stays synchronized with all changes.

---

## 2. Resolved Maintainer Decisions & Content Map

1. **Bandcamp URL:** `https://phantomlimbsdallas.bandcamp.com/album/phantom-limbs`
2. **Bandcamp Icon Artwork (`bandcamp-button-bc-circle-black.eps`):** Extracted exact `512×512` EPS vector paths for `▰bc`, normalized into the `24×24` viewBox inside a `1.6px` `<circle cx="12" cy="12" r="9.5"/>` (`stroke="currentColor" fill="none"`), matching the size, stroke weight, and hover/focus behavior of Instagram, YouTube, and Facebook.
3. **2027 Shows & Venues Verified:**
   - **2027-01-08 — Growl Records, Arlington, TX:** Independent record shop & live music venue at 509 E Abram St, Arlington, TX (`venueSite: true` → `https://www.google.com/search?q=Growl%20Records%20Arlington%2C%20TX`).
   - **2027-02-19 — Bad Habits, Denton, TX:** Bad Habits Music and Events at 1807 N Elm St, Denton, TX (`venueSite: "google:Bad Habits Music and Events Denton, TX"` → `https://www.google.com/search?q=Bad%20Habits%20Music%20and%20Events%20Denton%2C%20TX`).
   - **2027-02-20 to 2027-02-21 — Rockin' Winter Music Festival, Dallas, TX:** Two-day Dallas music festival (`endDate: "2027-02-21"`, `venueSite: "rockinwinter.com"` → `https://www.google.com/search?q=Rockin%27%20Winter%20Music%20Festival%20Dallas%2C%20TX%20rockinwinter.com` + `MusicVenue.sameAs: "https://rockinwinter.com"`).
   - **2026-11-14 — Guitars & Growlers, Flower Mound, TX (Past Performances):** Added `venueSite: "guitarsandgrowlers.com"` alongside existing Facebook photo `Details` link.
4. **Venue CTA Behavior:** Confirmed dual linking — both `.show__venue-link` (venue name) and `"Venue Info ↗"` (right-hand `.show__link` when `url` is empty) open the venue's Google Search profile (`target="_blank" rel="noopener"`).

---

## 3. Technical Contracts

### 3.1 `data/site-data.js` Schema Contract (`window.PL.shows` & `window.PL.social`)

```javascript
  /*
   * SHOWS
   * One entry per show, in any order. The page sorts them, moves past dates
   * into "Past Performances" on its own, and fills the "Next show" line
   * in the hero.
   *
   *   date         "YYYY-MM-DD"                      required (Central time)
   *   endDate      "YYYY-MM-DD"                      optional, for multi-day festivals/runs
   *   venue        "Venue name"                      required
   *   city         "Dallas, TX"                      required
   *   time         "8:00 PM" or "7–10 PM"            optional (dashes normalize to –)
   *   doors        "7:00 PM"                         optional, shown as "Doors 7:00 PM"
   *   venueSite    "guitarsandgrowlers.com" | true | "google:Custom Query"
   *                                                  optional, links venue name (and "Venue Info"
   *                                                  when url is empty) to its Google Search profile
   *   support      "Artist name"                     optional, shown as "with Artist name"
   *   supportSite  "artist.com" | true | "google:…"  optional, links support artist to its
   *                                                  Google Search profile
   *   url          "https://tickets.example/..."     optional ticket/event URL, OR shorthand:
   *                  "google:guitarsandgrowlers.com"   -> Google Search profile for website
   *                  "google:Name | domain.com"        -> Google Search profile for Name + domain
   *   linkText     "Details"                         optional, right-side link label
   *                                                  (default "Tickets", or "Venue Info" if
   *                                                  only venueSite is set)
   *   status       "confirmed" | "sold-out" | "cancelled"   optional, default "confirmed"
   *
   * Tip: Pasting a raw https://www.google.com/search?q=... URL also works and is
   * automatically stripped of browser tracking parameters.
   */
  shows: [
    { date: "2027-01-08", venue: "Growl Records", city: "Arlington, TX",
      venueSite: true, status: "confirmed" },
    { date: "2027-02-19", venue: "Bad Habits", city: "Denton, TX",
      venueSite: "google:Bad Habits Music and Events Denton, TX", status: "confirmed" },
    { date: "2027-02-20", endDate: "2027-02-21", venue: "Rockin' Winter Music Festival", city: "Dallas, TX",
      venueSite: "rockinwinter.com", status: "confirmed" },
    { date: "2026-11-14", venue: "Guitars & Growlers", city: "Flower Mound, TX", time: "7–10 PM",
      venueSite: "guitarsandgrowlers.com",
      support: "Jeffrey Michael Widman",
      url: "https://www.facebook.com/photo?fbid=122098164825549757&set=a.122098165113549757", linkText: "Details", status: "confirmed" }
  ],
```

```javascript
  /*
   * SOCIAL LINKS
   * The band's profile URLs. An empty link hides its icon everywhere
   * (header, phone menu, footer, and Shows follow-links).
   */
  social: {
    instagram: "https://www.instagram.com/phantomlimbsdallas/",
    youtube: "https://www.youtube.com/@phantomlimbsdallas",
    facebook: "https://www.facebook.com/phantomlimbsdallas",
    bandcamp: "https://phantomlimbsdallas.bandcamp.com/album/phantom-limbs"
  },
```

### 3.2 `assets/js/main.js` Social Button & Preview Contract

1. **`ICONS` & `SOCIAL_NAMES`:**
   ```javascript
   var ICONS = {
     instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8"/>',
     youtube: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.5v5l4.5-2.5z"/>',
     facebook: '<path d="M14 8h3V4.5h-3a4 4 0 0 0-4 4V11H7.5v3.5H10V21h3.5v-6.5H16l.5-3.5h-3V8.5A.5.5 0 0 1 14 8z"/>',
     bandcamp: '<circle cx="12" cy="12" r="9.5"/><path fill="currentColor" fill-rule="evenodd" stroke="none" d="M4.64 14.32H10.12L12.67 9.6H7.2ZM14.3 11.41C13.69 11.41 13.37 11.89 13.37 12.62C13.37 13.31 13.71 13.83 14.3 13.83C14.97 13.83 15.22 13.22 15.22 12.62C15.22 12 14.91 11.41 14.3 11.41ZM12.67 9.6H13.4V11.35H13.41C13.61 11.02 14.03 10.81 14.4 10.81C15.44 10.81 15.95 11.64 15.95 12.64C15.95 13.56 15.5 14.43 14.52 14.43C14.07 14.43 13.59 14.31 13.37 13.86H13.36V14.33H12.67ZM18.64 12.05C18.58 11.64 18.29 11.41 17.89 11.41C17.51 11.41 16.98 11.62 16.98 12.66C16.98 13.23 17.22 13.83 17.85 13.83C18.28 13.83 18.57 13.54 18.64 13.05H19.37C19.24 13.94 18.71 14.43 17.85 14.43C16.82 14.43 16.25 13.66 16.25 12.66C16.25 11.62 16.79 10.81 17.88 10.81C18.65 10.81 19.3 11.21 19.37 12.05Z"/>'
   };
   var SOCIAL_NAMES = {
     instagram: 'Instagram',
     youtube: 'YouTube',
     facebook: 'Facebook',
     bandcamp: 'Bandcamp'
   };
   ```
2. **`socialLinks(includePreview)` & `isBandProfileUrl(key, url)`:**
   - Reads `PL.social || {}` and passes each URL through `safeUrl()`.
   - When `includePreview` is `true` and `(window.location.search || '')` matches `/(?:^\?|&)preview=shows(?:&|$)/` and `PL.social.bandcamp` is empty, injects a preview Bandcamp entry for UI layout checks.
   - `initStructuredData()` calls `socialLinks(false)` and filters with `isBandProfileUrl(key, url)` so a bare root URL like `https://bandcamp.com/` is never emitted into `MusicGroup.sameAs`, while `https://phantomlimbsdallas.bandcamp.com/album/phantom-limbs` is included.

### 3.3 Google Search Profile URL Builder Contract (`assets/js/main.js`)

```mermaid
flowchart LR
    S["PL.social (instagram / youtube / facebook / bandcamp)"] --> T["socialLinks() + ICONS"]
    T --> U["[data-social] & [data-follow-links] (Header / Menu / Footer / Shows)"]
    A["PL.shows (venueSite / supportSite / url)"] --> B{"resolveUrl() / resolveEntityProfile()"}
    B -->|"true / google: shorthand"| C["googleProfileUrl()"]
    B -->|"Domain / https:// URL"| C
    B -->|"Raw Google URL"| D["cleanGoogleUrl()"]
    B -->|"Standard Ticket / Event URL"| E["Direct Link (Tickets / Details)"]
    C --> F["https://www.google.com/search?q=... (Entity + City + Domain)"]
    D --> F
    F --> G["#shows Venue Link + Venue Info ↗ (target=_blank rel=noopener)"]
    E --> H["#shows CTA + schema.org Offer"]
    C --> I["schema.org MusicVenue.sameAs (Official Site)"]
```

Pure helper functions before `initShows()` in `assets/js/main.js`:

1. **`cleanSiteHost(raw)`:** Accepts bare domain (`"rockinwinter.com"`) or `https://` URL (`"https://www.guitarsandgrowlers.com/menu?ref=1"`), rejects unsafe schemes (`javascript:`, `data:`, `vbscript:`, `file:`, `http:`), and returns `{ url: 'https://' + host + cleanPathOrRoot, domain: host }`.
2. **`googleProfileUrl({ site, name, city })`:** Builds a **Knowledge-Panel-friendly** Google Search query (`<Name> <City> <domain>` without `site:`, deduplicating case-insensitively) encoded with `encodeURIComponent()`.
3. **`cleanGoogleUrl(rawUrl)`:** Preserves `https://g.co/kgs/...` and `https://share.google/...`, and strips browser noise (`rlz`, `oq`, `gs_lcrp`, `sourceid`, `ved`, `ei`, `uact`, `sclient`, `bih`, `biw`, `ie`, `sca_esv`) from pasted `/search` URLs while keeping `q`, `kgmid`, `ludocid`, and `ibp`.
4. **`resolveUrl(raw, context)` & `resolveEntityProfile(spec, name, city)`:** Handles boolean `true`, `google:<spec>`, pasted Google URLs, domain/HTTPS sites, and ordinary ticket URLs uniformly.

#### Google Search Profile Resolution Matrix

| Author Input in `data/site-data.js` | Resolved `href` | `isGoogleProfile` |
|---|---|---|
| `venueSite: true` (`Growl Records`, `Arlington, TX`) | `https://www.google.com/search?q=Growl%20Records%20Arlington%2C%20TX` | `true` |
| `venueSite: "google:Bad Habits Music and Events Denton, TX"` (`Bad Habits`, `Denton, TX`) | `https://www.google.com/search?q=Bad%20Habits%20Music%20and%20Events%20Denton%2C%20TX` | `true` |
| `venueSite: "rockinwinter.com"` (`Rockin' Winter Music Festival`, `Dallas, TX`) | `https://www.google.com/search?q=Rockin%27%20Winter%20Music%20Festival%20Dallas%2C%20TX%20rockinwinter.com` | `true` |
| `venueSite: "guitarsandgrowlers.com"` (`Guitars & Growlers`, `Flower Mound, TX`) | `https://www.google.com/search?q=Guitars%20%26%20Growlers%20Flower%20Mound%2C%20TX%20guitarsandgrowlers.com` | `true` |
| `url: "google:The Echo Lounge & Music Hall \| echoloungedallas.com"` | `https://www.google.com/search?q=The%20Echo%20Lounge%20%26%20Music%20Hall%20echoloungedallas.com` | `true` |
| `url: "https://www.google.com/search?q=Guitars+%26+Growlers&rlz=1C1&ved=2ah&oq=gui"` | `https://www.google.com/search?q=Guitars%20%26%20Growlers` | `true` |
| `url: "https://tickets.example/show"` | `https://tickets.example/show` | `false` |
| `venueSite: "javascript:alert(1)"` | `""` (dropped; caught by `npm test`) | `false` |

### 3.4 Shows Date/Time, Multi-Day Ranges, Hero Pill & Structured Data Contract (`assets/js/main.js`)

1. **`normalizeDash(str)`:** Normalizes ASCII ranges (`7-10 PM`, `7:00 PM - 10:00 PM`, `7--10pm`) into typographic en-dash ranges (`7–10 PM`, `7:00 PM – 10:00 PM`).
2. **`parseShowTimes(str)` & `nowCentral()`:** Parses 12h/24h single times and ranges including overnight ends (`9 PM – 1 AM`), returning `{ today, minutes }` in `America/Chicago` so shows stay upcoming through the end of `endDate` (or end time if past midnight).
3. **`chicagoOffset(year, month, day, hour)`:** Computes `-06:00` (CST) or `-05:00` (CDT) via `Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', timeZoneName: 'longOffset' })`, driving `MusicEvent.startDate`, `endDate`, and `doorTime` inside `initStructuredData()`.
4. **Updated `.show` DOM Structure (`initShows()`):**
   - `.show__when`: `<time class="show__date" datetime="...">` (single day `Fri, Jan 8, 2027` or multi-day `Feb 20–21, 2027` / `Jan 30 – Feb 1, 2027`) + `.show__time` (weekday span like `Sat–Sun` on multi-day shows, normalized `time`, or `Sat–Sun · 12–10 PM` when both apply) + optional `.show__tonight` (`Tonight` or `Today`).
   - `.show__where`: linked `.show__venue-link` (Google Search profile when `venueSite` is set and not cancelled), optional `.show__support` (with optional `.show__inline-link` for `supportSite`), and `.show__meta` (`city` + optional `Doors ...`).
   - `.show__link`: `Tickets ↗` / `Details ↗` for `show.url`, or `Venue Info ↗` for `venueProfile.href` when `show.url` is empty (suppressed when `cancelled`).
   - Past Performances (`[data-past]`): renders `<time datetime="YYYY-MM-DD">` + linked `.past__venue-link` + `city`.
5. **Hero `[data-next-show]`:** Renders next confirmed upcoming show date (including cross-year `YYYY`), optional normalized `time`, and `venue, city` (e.g., `Fri, Jan 8, 2027 · Growl Records, Arlington, TX`).
6. **`?preview=shows` Fixture Mode:** Renders preview rows only when `upcoming.length === 0` and `?preview=shows` is present; never alters `#schema-json`.

### 3.5 `assets/css/styles.css` Layout & Responsive Contract

- **Header (`961–1180px`, `<=420px`, `<=359px`):** Tightens `.nav__social--bar` icon widths (`38px` at `961–1180px`, `36px` at `<=420px`, `30px` at `<=359px`) while preserving `44px` height and full `44×44px` targets in `.menu__social` and `.site-footer__social`.
- **Shows (`.show__when`, `.show__time`, `.show__tonight`, `.show__venue-link`, `.past__venue-link`):** `10rem` vertical `.show__when` column on desktop collapsing to horizontal `.show__when` wrap row under `600px`, plus wrapped flex spacing on `.shows__none-follow [data-follow-links]`.

### 3.6 `.agents/check.js` & `README.md` Contract

- **`.agents/check.js`:** Validates `PL.social` keys/URLs (`https://`), `PL.shows` `date`, optional `endDate` (`>= date`), non-empty `venue`, non-empty `city`, valid `status`, valid `venueSite` / `supportSite`, and safe `url` / `google:` values.
- **`README.md`:** Documents `bandcamp` in `social`, upgraded `shows` fields (`endDate`, `doors`, `venueSite`, `supportSite`, `google:`), and `?preview=shows`.

---

## 4. Acceptance Scenarios & Boundary Cases

1. **Bandcamp Button Parity:** All four social containers render the Bandcamp `bc-circle` vector button pointing to `https://phantomlimbsdallas.bandcamp.com/album/phantom-limbs`, matching Instagram, YouTube, and Facebook across dark/light themes, hover, and focus rings, and appearing in `MusicGroup.sameAs`.
2. **2027 Shows & Multi-Day Festival:** `2027-01-08` (`Growl Records`), `2027-02-19` (`Bad Habits`), and `2027-02-20`–`2027-02-21` (`Rockin' Winter Music Festival`) render in chronological order in `Upcoming`, Hero shows `Fri, Jan 8, 2027 · Growl Records, Arlington, TX`, and `2026-11-14` (`Guitars & Growlers`) renders in Past Performances with a linked venue name.
3. **Google Search Profile Redirects:** Clicking `"Growl Records"`, `"Bad Habits"`, `"Rockin' Winter Music Festival"`, `"Guitars & Growlers"`, or any `"Venue Info ↗"` link opens `https://www.google.com/search?q=...` (`target="_blank" rel="noopener"`) with proper `encodeURIComponent` escaping and zero `site:` restriction.
4. **Viewport Clearance (`320px`, `360px`, `390px`, `960px`, `961px`, `1280px`):** Zero overlap between header social buttons, nav links, centered logo, and Book CTA; zero horizontal overflow (`scrollWidth <= innerWidth`).

---

## 5. Blast Radius & File Map

| File Path | Action | Responsibility |
|---|---|---|
| `specs/005-bandcamp-and-shows/spec.md` | `modify` | Finalized specification (`Status: Implemented`) matching maintainer decisions |
| `data/site-data.js` | `modify` | Add Bandcamp URL, 3 upcoming 2027 shows, `venueSite` on past show, and expanded docs |
| `assets/js/main.js` | `modify` | Add Bandcamp `bc-circle` SVG + `SOCIAL_NAMES`, `resolveUrl()` / `googleProfileUrl()` / `cleanGoogleUrl()`, multi-day & DST-aware Shows + Schema logic, and `?preview=shows` |
| `assets/css/styles.css` | `modify` | Add 4-icon header responsive sizing, `.show__when` / `.show__time` / `.show__tonight` / `.show__venue-link` / `.past__venue-link` styling, and wrapping `.shows__none-follow` |
| `.agents/check.js` | `modify` | Validate `PL.social` and expanded `PL.shows` schema (`endDate`, `city`, `status`, `venueSite`, `supportSite`, `url` / `google:`) |
| `README.md` | `modify` | Update `Show dates` and `Social links` documentation |
