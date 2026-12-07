# Specification — Bandcamp Social Button, Shows Date/Time Upgrade & Google Search Profile Links (`005-bandcamp-and-shows`)

- **Status:** `Draft — Ready for Human Review`
- **Selected Direction:**
  - **Bandcamp Social Button:** Option 1A (Recommended) — Monoline `20×20` (`viewBox="0 0 24 24"`, `fill="none"`, `stroke="currentColor"`, `stroke-width="1.6"`, `stroke-linejoin="round"`) Bandcamp parallelogram (`<path d="M3 17.5L7.5 6.5H21L16.5 17.5Z" stroke-linejoin="round"/>`) wired through `PL.social.bandcamp`, `ICONS`, and `SOCIAL_NAMES`, with responsive `.nav__social--bar` sizing guards (`961–1180px`, `<=420px`, `<=359px`) so 4 icons never collide with `.nav__logo` or `.nav__group--left`.
  - **Shows Date & Time Polish:** Semantic `.show__when` column (`<time class="show__date" datetime="...">` + dedicated `.show__time` readout with normalized typographic en-dashes `–` and optional `doors`), automatic 4-digit year display when a show's year differs from `todayCentral()`, `"Tonight"` badge on show day, time inclusion in the Hero `[data-next-show]` pill, and DST-accurate `America/Chicago` ISO-8601 `startDate` / `endDate` in `schema.org/MusicEvent`.
  - **Google Search Profile Redirect Links:** Declarative `venueSite` (and optional `supportSite`) fields on `PL.shows[]` **plus** universal `google:` URL shorthand (`"google:guitarsandgrowlers.com"`, `"google:Guitars & Growlers | guitarsandgrowlers.com"`) and pasted Google Search URL cleaner (`cleanGoogleUrl()`) inside `resolveUrl()` — generating `encodeURIComponent`-safe `https://www.google.com/search?q=...` entity profile links (`target="_blank" rel="noopener"`) without broken `&` queries, browser tracking clutter, or `vercel.json` CSP changes.
- **Branch:** `bandcamp-and-shows`
- **Target Site:** `https://www.phantomlimbsband.com/` (zero-build static HTML/CSS/JS on Vercel)

---

## 1. Agreed "Done When" Checks

Implementation of this specification is complete when all of the following hold:

1. **Bandcamp Social Button Parity & Placement (`PL.social.bandcamp`):**
   - `window.PL.social.bandcamp` is added to `data/site-data.js` alongside `instagram`, `youtube`, and `facebook`.
   - When `PL.social.bandcamp` is a valid `https://` URL, a fourth monoline Bandcamp icon button (`aria-label="Phantom Limbs on Bandcamp"`, `class="social-link"`) renders automatically in `.nav__social--bar` (desktop & mobile header), `.menu__social` (mobile `<dialog class="menu">`), `.site-footer__social` (footer), and as `"Bandcamp"` inside `#shows` `[data-follow-links]`, inheriting `color: inherit`, `44×44px` hit target (desktop/menu/footer), `.7` hover opacity, and `--violet` / `--lilac` `:focus-visible` styling identically to Instagram, YouTube, and Facebook.
   - When `PL.social.bandcamp` is `""` on normal URLs, Bandcamp hides everywhere (no broken placeholder link).
   - `initStructuredData()` includes `PL.social.bandcamp` in `MusicGroup.sameAs` **only** when it resolves to an artist/band profile URL (e.g., `https://phantomlimbs.bandcamp.com` or `https://bandcamp.com/phantomlimbs`), never a bare `https://bandcamp.com/` directory root.
2. **4-Icon Header & Mobile Responsive Fit (`320px` – `1280px+`):**
   - Adding a fourth `.social-link` introduces zero overlap or horizontal overflow across all breakpoints:
     - `320px` (`@media (max-width: 359px)`): `.nav__social--bar .social-link` narrows to `30px` (`4 × 30px = 120px` inside the `124.2px` outer grid track), keeping clear separation from the centered `38px`-tall `.nav__logo`.
     - `360px–420px` (`@media (max-width: 420px)`): `.nav__social--bar` uses `margin-left: -4px` and `.nav__social--bar .social-link { width: 36px; }` so `4` icons stay clear of `.nav__logo` (`144px` span with `-4px` gutter overhang vs `139.8px–154.8px` column width across `360px–390px`).
     - `421px–960px`: keeps existing `40px` bar icon width cleanly inside the spacious mobile/tablet outer track.
     - `961px–1180px` (`@media (min-width: 961px) and (max-width: 1180px)`): compacts `.nav__social--bar` (`margin-left: -12px`, `38px` icon width), `.nav__group` gap (`var(--s-4)`), and `.nav__link` font-size (`1rem`) so 4 social icons and up to 4 left-column nav links (`balanceNav()` with all 8 sections visible) never collide with the expanded `164px` `.nav__logo` on `.is-past`.
   - Every `.social-link` preserves `height: 44px` (exceeding WCAG 2.2 AA `2.5.8` `24×24px` minimum target size), and `.menu__social` and `.site-footer__social` keep full `44×44px` square hit targets.
3. **Shows Date & Time Hierarchy, Hero Sync & `America/Chicago` Rollover:**
   - Each row in `[data-upcoming]` renders a dedicated `.show__when` column containing `<time class="show__date" datetime="...">` and an optional `.show__time` line (supporting `time`, optional `doors`, and automatic `-` / `--` → `–` en-dash normalization) rather than burying the time inside the city metadata line.
   - Dates in the current year render as `Sat, Nov 14`; dates in a different year (`s.when.getFullYear() !== today.getFullYear()`, e.g., a January `2027` gig viewed in December `2026`) automatically include the year (`Sat, Jan 16, 2027`) so cross-year shows are never ambiguous.
   - A show occurring on `todayCentral()` displays a subtle `.show__tonight` pill (`Tonight`) and remains in `Upcoming` until its `America/Chicago` end time (including post-midnight ends such as `9 PM – 1 AM`) or midnight rollover passes.
   - Hero `[data-next-show]` displays date, optional time, venue, and city (e.g., `Sat, Jan 16 · 8:00 PM · Venue Name, Dallas, TX`), staying legible at both desktop (`>=961px`) and stacked phone (`<=600px`) widths.
   - `initStructuredData()` emits DST-accurate `America/Chicago` (`-06:00` CST / `-05:00` CDT) ISO-8601 timestamps on `MusicEvent.startDate` (and `endDate` when an end time is parseable), plus `MusicEvent.doorTime` when `doors` is set.
4. **Google Search Profile Redirect Links (`venueSite`, `supportSite`, `google:` Shorthand, `cleanGoogleUrl`):**
   - `PL.shows[]` supports declarative `venueSite` (e.g., `"guitarsandgrowlers.com"` or `"https://www.guitarsandgrowlers.com/flower-mound"`) and optional `supportSite`, automatically generating a clean `https://www.google.com/search?q=...` link (`target="_blank" rel="noopener"`) pointing to the entity's Google Search profile / Knowledge Panel.
   - Any URL field supporting external links (`show.url`, `show.venueSite`, `show.supportSite`, or `google:` shorthand in general link helpers via `resolveUrl()`) accepts:
     - `google:<query-or-domain>` or `google:<Name> | <domain>` (e.g., `"google:Guitars & Growlers | guitarsandgrowlers.com"`), safely encoded via `encodeURIComponent()` so `&` in names like `Guitars & Growlers` never truncates the search query.
     - Raw pasted `https://www.google.com/search?q=...` URLs, automatically cleaned by `cleanGoogleUrl()` to strip session/tracking noise (`rlz`, `oq`, `gs_lcrp`, `sourceid`, `ie`, `ved`, `ei`, `uact`, `sclient`, `bih`, `biw`, `sca_esv`) while keeping `q` and Knowledge Graph `kgmid`.
   - On `#shows` rows, `venueSite` links the venue name (`.show__venue-link`, `aria-label="<Venue> Google Search profile (opens in new tab)"`) and also acts as the right-side CTA (`"Venue Info ↗"`) when `show.url` is omitted (so both direct ticket links and Google Search venue profiles coexist cleanly without colliding when both are supplied).
   - `initStructuredData()` maps `venueSite` (resolved to canonical `https://...` host/URL) to `MusicVenue.sameAs` and only emits `MusicEvent.offers` when `show.url` is a real ticket/event URL (never emitting a Google Search URL as an `Offer`).
5. **Zero Invented Content & Opt-In `?preview=shows` Mode:**
   - Respecting `CLAUDE.md` (*"Nothing is invented"*), `data/site-data.js` does **not** ship invented future show dates or unverified Bandcamp URLs (`PL.social.bandcamp` defaults to `""` until supplied by the maintainer, unless the band supplies its live URL during review).
   - Opening `?preview=shows` (following PR `#43`'s `?preview=player` convention) while `PL.shows` has no upcoming shows or `PL.social.bandcamp` is empty activates clearly labeled preview fixtures (upcoming date, cross-year date, today/tonight show, `venueSite` Google Search profile link, dual ticket + venue profile row, and preview Bandcamp social button) so desktop/mobile layouts and Google Search redirect targets can be inspected live without polluting production `/` or `#schema-json`.
6. **Strict CSP, Accessibility & Automated Verification (`npm test`):**
   - Zero `style=""` HTML attributes, zero `setAttribute('style', ...)` calls, and zero `vercel.json` CSP loosening (outbound `<a href="https://www.google.com/search?...">` and `<a href="https://...bandcamp.com/...">` navigations are unrestricted by CSP `default-src` / `connect-src`).
   - `npm test` (`.agents/check.js`) exits `0`, validating `PL.social` keys/URLs and all `PL.shows` fields (`date`, `venue`, `city`, `status`, `time`, `doors`, `venueSite`, `supportSite`, `url` / `google:`).
   - `README.md` is updated alongside implementation to document `bandcamp` in `social`, the upgraded `shows` fields, `google:` profile link syntax, and `?preview=shows`.

---

## 2. Diagnosis of Current Codebase & Layout Geometry

### 2.1 Social Bar & Header Grid (`assets/css/styles.css`, `assets/js/main.js`, `data/site-data.js`)
- **`data/site-data.js` lines `122–126` & `assets/js/main.js` lines `294–324`:** `PL.social` defines `instagram`, `youtube`, and `facebook`, rendered via `ICONS` (`20×20`, `viewBox="0 0 24 24"`, `fill="none"`, `stroke="currentColor"`, `stroke-width="1.6"`) and `SOCIAL_NAMES`. Adding `bandcamp` only to `ICONS` and `SOCIAL_NAMES` automatically wires all four DOM hosts (`.nav__social--bar`, `.menu__social`, `.site-footer__social`, `[data-follow-links]`) plus `MusicGroup.sameAs` (`main.js` line `1127`), **but** breaks header spacing without CSS adjustments.
- **Mobile header column-1 overflow math (`assets/css/styles.css` lines `236–254`):**
  - `.nav` uses `grid-template-columns: 1fr auto 1fr` with `padding: 0 var(--s-2)` (`8px` left/right).
  - At `390px` viewport: inner grid width is `374px`; `.nav__logo img` (`height: 44px`, `240×164` aspect) occupies `~64.4px` in the center `auto` column, leaving **`154.8px`** for column 1 (`.nav__social--bar`). Four icons at `40px` equal **`160px`**, overflowing column 1 into `.nav__logo` by `5.2px` (and by `12.7px` at `375px`, `20.2px` at `360px`).
  - At `320px` viewport (`<=359px` breakpoint): inner grid width is `304px`; `38px`-tall `.nav__logo img` occupies `~55.6px`, leaving **`124.2px`** for column 1. Four icons at `32px` equal **`128px`**, overflowing by `3.8px` (`<=359px` needs `30px` icon width → `120px` total).
- **Tablet-desktop header collision risk (`961px–1180px`, `assets/css/styles.css` lines `179, 225–227`):**
  - At `961px` (`padding: 0 var(--s-5)` → `913px` inner width), when `.site-header.is-past` widens `.nav__logo` to `164px`, each outer `1fr` column is **`374.5px`**.
  - Inside column 1, `.nav__social--bar` (`margin-left: -10px` + `4 × 44px = 176px`) reaches `166px`, leaving only **`208.5px`** before the right-aligned `.nav__group--left`. If `Listen`, `Watch`, `Photography`, or `Press` are enabled (putting 3–4 links in `.nav__group--left`), the rightmost link collides with the Bandcamp icon (`242px–318px > 208.5px`). Tightening `.nav__social--bar` and `.nav__group` rules inside `@media (min-width: 961px) and (max-width: 1180px)` eliminates this collision completely.

### 2.2 Shows Date/Time & Links (`data/site-data.js`, `assets/js/main.js`, `assets/css/styles.css`)
- **Date & time ergonomics (`assets/js/main.js` lines `407–453` & `assets/css/styles.css` lines `562–586, 848`):**
  1. **Time buried in metadata:** `initShows()` joins `s.city` and `s.time` (`Flower Mound, TX · 7–10 PM`) inside `.show__meta` under the venue name, while the Hero `[data-next-show]` badge (`main.js` line `448`) omits `s.time` completely.
  2. **Missing year on cross-year shows:** `fmt(s.when, { weekday: 'short', month: 'short', day: 'numeric' })` omits `year`, so a show in January `2027` listed in December `2026` looks indistinguishable from the current year.
  3. **No semantic `<time>` or ISO timezone offset:** `.show__date` is a `<span>` rather than `<time datetime="YYYY-MM-DD">`, and `initStructuredData()` (`main.js` line `1137`) writes a bare date (`"2026-11-14"`) without `time` or `America/Chicago` offset (`-06:00` / `-05:00`), missing Rich Results event start/end time precision.
  4. **Same-day rollover edge case:** `s.when >= today` keeps a show in `Upcoming` until midnight Central (`todayCentral()`), with no `"Tonight"` emphasis during show day and no late-night rollover support when a show ends past midnight (`e.g. 9 PM – 1 AM`).
- **Venue & Google Search profile linking (`data/site-data.js` lines `27–31`):**
  1. The current `2026-11-14` entry points `url` to a Facebook photo post (`facebook.com/photo?...`), which often hits a login wall for non-Facebook visitors and provides no direct link to `Guitars & Growlers`' official site or Google Business Profile.
  2. Manually constructing a Google Search link for `"Guitars & Growlers"` is error-prone: unencoded `&` splits the query into `q=Guitars%20` + unknown param `Growlers`, pasted browser search URLs carry brittle tracking parameters (`rlz`, `gs_lcrp`, `ved`, `ei`, `sca_esv`), and using Google's `site:domain.com` search operator suppresses Google's right-hand Knowledge Panel / Business Profile card (hours, phone, directions, reviews, photos, and official website button).
- **Static test blind spots (`.agents/check.js` lines `67–70`):** `check.js` currently checks only `validDate(s.date)` and non-empty `s.venue`, leaving `city`, `status`, `time`, `url`, and `PL.social` unvalidated.

---

## 3. Technical Contracts

### 3.1 `data/site-data.js` Schema Contract (`window.PL.shows` & `window.PL.social`)

Update the `SHOWS` and `SOCIAL LINKS` blocks in `data/site-data.js` while keeping full backwards compatibility with every existing entry:

```javascript
  /*
   * SHOWS
   * One entry per show, in any order. The page sorts them, moves past dates
   * into "Past Performances" on its own, and fills the "Next show" line
   * in the hero.
   *
   *   date         "YYYY-MM-DD"                      required (Central time)
   *   venue        "Venue name"                      required
   *   city         "Dallas, TX"                      required
   *   time         "8:00 PM" or "7–10 PM"            optional (dashes normalize to –)
   *   doors        "7:00 PM"                         optional, shown as "Doors 7:00 PM"
   *   venueSite    "guitarsandgrowlers.com"          optional, website or full URL; builds a
   *                                                  Google Search profile link for the venue
   *   support      "Artist name"                     optional, shown as "with Artist name"
   *   supportSite  "artist.com"                      optional, links support artist to its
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
    { date: "2026-11-14", venue: "Guitars & Growlers", city: "Flower Mound, TX", time: "7–10 PM",
      venueSite: "guitarsandgrowlers.com",
      support: "Jeffrey Michael Widman",
      url: "https://www.facebook.com/photo?fbid=122098164825549757&set=a.122098165113549757", linkText: "Details", status: "confirmed" }
  ],
```

And update `social`:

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
    bandcamp: ""
  },
```

*(Note: `2026-11-14` is in Past Performances as of `2026-12-06`; adding `venueSite: "guitarsandgrowlers.com"` on that row only enriches documentation/structured data once confirmed with the maintainer.)*

### 3.2 `assets/js/main.js` Social Button & Preview Contract

1. **`ICONS` & `SOCIAL_NAMES`:**
   ```javascript
   var ICONS = {
     instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8"/>',
     youtube: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.5v5l4.5-2.5z"/>',
     facebook: '<path d="M14 8h3V4.5h-3a4 4 0 0 0-4 4V11H7.5v3.5H10V21h3.5v-6.5H16l.5-3.5h-3V8.5A.5.5 0 0 1 14 8z"/>',
     bandcamp: '<path d="M3 17.5L7.5 6.5H21L16.5 17.5Z" stroke-linejoin="round"/>'
   };
   var SOCIAL_NAMES = {
     instagram: 'Instagram',
     youtube: 'YouTube',
     facebook: 'Facebook',
     bandcamp: 'Bandcamp'
   };
   ```
   - Visually matches the existing `20×20` (`viewBox="0 0 24 24"`, `stroke-width="1.6"`, `fill="none"`) monoline icon family while honoring Bandcamp's signature `~24°` angled parallelogram mark without clipping at the edges (`x: 3..21`, `y: 6.5..17.5`).
2. **`socialLinks(includePreview)`:**
   - Reads `PL.social || {}` and passes each URL through `safeUrl()`.
   - When `includePreview` is `true` and `(window.location.search || '')` contains `preview=shows` (matching `/(?:^\?|&)preview=shows(?:&|$)/`) and `PL.social.bandcamp` is empty, injects `{ key: 'bandcamp', name: 'Bandcamp', url: 'https://bandcamp.com/', isPreview: true }` into the UI link list so all four header/menu/footer/follow-link slots can be visually verified before the band's real Bandcamp URL is published.
   - `initStructuredData()` calls `socialLinks(false)` and filters with `isBandProfileUrl(key, url)` so a bare root URL like `https://bandcamp.com/` or preview item is **never** emitted into `schema.org` `MusicGroup.sameAs`.

### 3.3 Google Search Profile URL Builder Contract (`assets/js/main.js`)

Add four small, pure helper functions in `assets/js/main.js` before `initShows()`:

1. **`cleanSiteHost(raw)`:**
   - Accepts either a bare domain (`"guitarsandgrowlers.com"`, `"www.treesdallas.com/events"`) or a full URL (`"https://www.guitarsandgrowlers.com/locations/flower-mound/?ref=1"`).
   - Rejects unsafe schemes (`javascript:`, `data:`, `vbscript:`, `file:`) — returning `''`.
   - Extracts clean domain (`host = u.hostname.replace(/^www\./i, '').toLowerCase()`) plus meaningful sub-path only when needed, or returns `{ url: normalizedHttpsUrl, domain: host }`.
2. **`googleProfileUrl(opts)`:**
   - Inputs: `{ site, name, city }`.
   - Builds a **Knowledge-Panel-friendly** Google Search query (specifically **without** `site:`, which forces web-index mode and suppresses Google's Business Profile / Knowledge Panel card):
     - Starts with `name` (if non-empty) + `city` (if non-empty, or city state) + `domain` (extracted from `site`, deduplicated case-insensitively).
     - Example 1 (`venue: "Guitars & Growlers"`, `city: "Flower Mound, TX"`, `venueSite: "guitarsandgrowlers.com"`):
       `q = "Guitars & Growlers Flower Mound, TX guitarsandgrowlers.com"` →
       `https://www.google.com/search?q=Guitars%20%26%20Growlers%20Flower%20Mound%2C%20TX%20guitarsandgrowlers.com`
     - Example 2 (`"google:treesdallas.com"` with no entity name):
       `q = "treesdallas.com"` → `https://www.google.com/search?q=treesdallas.com`
     - Example 3 (`"google:Trees Dallas | treesdallas.com"`):
       `q = "Trees Dallas treesdallas.com"` → `https://www.google.com/search?q=Trees%20Dallas%20treesdallas.com`
   - Uses `encodeURIComponent(terms.join(' '))` so `&`, `+`, `/`, `#`, and accents always encode cleanly.
3. **`cleanGoogleUrl(rawUrl)`:**
   - If `rawUrl` points to `google.<tld>/search` (or `g.co/kgs/...` / `share.google/...`), preserves `g.co/kgs/...` and `share.google/...` as-is (HTTPS only), and for `/search` URLs rebuilds `https://www.google.com/search` retaining only meaningful profile/search parameters (`q`, `kgmid`, `ludocid`, `ibp`) while stripping browser tracking clutter (`rlz`, `oq`, `gs_lcrp`, `sourceid`, `ved`, `ei`, `uact`, `sclient`, `bih`, `biw`, `ie`, `sca_esv`). Returns `''` if `/search` has neither `q` nor `kgmid` nor `ludocid`.
4. **`resolveUrl(raw, context)`:**
   - Handles:
     - Empty/invalid strings → `''`
     - `google:<spec>` (case-insensitive prefix) → splits optional `Name | siteOrQuery` on `|` and delegates to `googleProfileUrl()`
     - Existing Google Search / Knowledge Graph links (`https://www.google.com/search?...`, `https://g.co/kgs/...`, `https://share.google/...`) → delegates to `cleanGoogleUrl()`
     - Any other address → delegates to `safeUrl()`
   - Returns `{ href, isGoogleProfile }` so callers automatically apply `target="_blank"`, `rel="noopener"`, descriptive `aria-label`, and avoid mislabeling a Google Search link as a ticket `Offer` in `schema.org`.

#### Google Search Profile Resolution Matrix

| Author Input in `data/site-data.js` | Resolved `href` | `isGoogleProfile` |
|---|---|---|
| `venueSite: "guitarsandgrowlers.com"` (on `Guitars & Growlers`, `Flower Mound, TX`) | `https://www.google.com/search?q=Guitars%20%26%20Growlers%20Flower%20Mound%2C%20TX%20guitarsandgrowlers.com` | `true` |
| `venueSite: "https://www.deepellumarthouse.com/calendar"` (on `Deep Ellum Art Co.`, `Dallas, TX`) | `https://www.google.com/search?q=Deep%20Ellum%20Art%20Co.%20Dallas%2C%20TX%20deepellumarthouse.com` | `true` |
| `url: "google:treesdallas.com"` (without `venueSite`) | `https://www.google.com/search?q=treesdallas.com` (or uses row `venue` + `city` if query equals `domain`) | `true` |
| `url: "google:The Echo Lounge & Music Hall \| echoloungedallas.com"` | `https://www.google.com/search?q=The%20Echo%20Lounge%20%26%20Music%20Hall%20echoloungedallas.com` | `true` |
| `url: "https://www.google.com/search?q=Guitars+%26+Growlers&rlz=1C1&ved=2ah&oq=gui"` | `https://www.google.com/search?q=Guitars%20%26%20Growlers` | `true` |
| `url: "https://g.co/kgs/AbC123"` | `https://g.co/kgs/AbC123` | `true` |
| `url: "https://tickets.example/show"` | `https://tickets.example/show` | `false` |
| `venueSite: "javascript:alert(1)"` | `""` (dropped; caught by `npm test`) | `false` |

```mermaid
flowchart LR
    A["data/site-data.js (venueSite / supportSite / url)"] --> B{"resolveUrl()"}
    B -- "google: shorthand" --> C["googleProfileUrl()"]
    B -- "venueSite / supportSite" --> C
    B -- "Raw Google URL" --> D["cleanGoogleUrl()"]
    B -- "Standard HTTPS URL" --> E["Direct Link (Tickets / Details)"]
    C --> F["https://www.google.com/search?q=... (Entity + City + Domain)"]
    D --> F
    F --> G["DOM Row Link + Venue Info ↗ (target=_blank rel=noopener)"]
    E --> H["DOM Show CTA + schema.org Offer"]
    C --> I["schema.org MusicVenue.sameAs (Official Site)"]
```

### 3.4 Shows Date/Time, Hero Pill & Structured Data Contract (`assets/js/main.js`)

1. **`normalizeDash(str)` & `formatTimeLine(s)`:**
   - Normalizes ASCII ranges (`7-10 PM`, `7:00 PM - 10:00 PM`, `7--10pm`) into clean typographic ranges (`7–10 PM`, `7:00 PM – 10:00 PM`, `7–10 PM`) using en-dash (`–`).
   - Formats `doors` if present: e.g., `Doors 7:00 PM · Show 8:00 PM` (or `8:00 PM` alone when `doors` is omitted).
2. **`parseShowTimes(s)` & `nowCentral()`:**
   - Parses `s.time` (and optional `s.doors`) in both 12-hour (`"7–10 PM"`, `"7:30 PM – 10:30 PM"`, `"8:00 PM"`, `"9 PM – 1 AM"`) and 24-hour (`"19:30"`, `"20:00–23:00"`) forms.
   - Extracts `{ startHour, startMin, endHour, endMin, crossesMidnight }` (falling back cleanly to `null` when an arbitrary text label like `"TBA"` is given, without dropping the show).
   - **Late-night upcoming window:** A show dated `todayCentral()` stays in `Upcoming` all day; if `endHour` crosses midnight (e.g., `"9 PM – 1 AM"`), it stays in `Upcoming` until `endHour:endMin` Central the next morning before moving to `Past Performances`.
3. **`chicagoOffset(year, month, day, hour)`:**
   - Computes the exact Central Time UTC offset (`-06:00` CST or `-05:00` CDT) for that show's date using `Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', timeZoneName: 'longOffset' })`, with graceful `-06:00` fallback on environments lacking `longOffset`.
   - Applied in `initStructuredData()` (`main.js` line `1137`):
     - With parsed `startHour:startMin` → `"2027-01-16T20:00:00-06:00"` (or `"-05:00"` during CDT).
     - Without time → `"2027-01-16"`.
     - With parsed `endHour:endMin` → emits `endDate` (incrementing calendar day if `crossesMidnight`).
     - With parsed `doors` → emits `doorTime` with the same `America/Chicago` offset.
4. **Updated `.show` DOM Structure (`initShows()`):**
   - Keeps `.show` compact, scannable, and faithful to the `Fraunces` + `Inter` editorial rhythm:
     ```html
     <li class="show">
       <div class="show__when">
         <time class="show__date" datetime="2027-01-16T20:00:00-06:00">Sat, Jan 16, 2027</time>
         <span class="show__time">8:00 PM</span>
         <!-- <span class="show__tonight">Tonight</span> when show date === todayCentral() -->
       </div>
       <div class="show__where">
         <span class="show__venue">
           <a class="show__venue-link" href="https://www.google.com/search?q=..." target="_blank" rel="noopener" aria-label="Venue Name — Google Search profile (opens in new tab)">Venue Name</a>
         </span>
         <span class="show__support">with <a class="show__inline-link" ...>Supporting Act</a></span>
         <span class="show__meta">Dallas, TX · Doors 7:00 PM</span>
       </div>
       <!-- badge if sold-out / cancelled -->
       <a class="show__link" href="https://tickets.example/..." target="_blank" rel="noopener">Tickets ↗</a>
       <!-- or if no ticket url but venueSite is set: <a class="show__link" href="google-search-url" target="_blank" rel="noopener">Venue Info ↗</a> -->
     </li>
     ```
   - **Date display rule:** `{ weekday: 'short', month: 'short', day: 'numeric' }`, adding `year: 'numeric'` whenever `s.when.getFullYear() !== today.getFullYear()` (matching Past Performances clarity while keeping same-year rows crisp).
   - **External arrow cue:** Links opening outside the page (`googleProfile` or external `https://` links) use `target="_blank" rel="noopener"` and `↗`, while same-origin `#` links retain `→`.
   - **Hero `[data-next-show]` (`main.js` line `448`):**
     - Includes `time` alongside date and venue: e.g., `Sat, Jan 16 · 8:00 PM · Venue Name, Dallas, TX` (automatically appending `, YYYY` if `n.when.getFullYear() !== today.getFullYear()`).
5. **Opt-in `?preview=shows` Fixture Mode:**
   - Activated only when `/(?:^\?|&)preview=shows(?:&|$)/.test(window.location.search || '')` and `upcoming.length === 0`.
   - Renders 3 realistic clearly marked demo rows covering: (a) a "Tonight" show with `doors` + `time` + `venueSite` Google Search profile link + ticket `url`, (b) a cross-year `2027` show with `venueSite` only (`"Venue Info ↗"`), and (c) a `sold-out` show with `support` + `supportSite`.
   - **Must not** inject preview rows into `initStructuredData()` (`#schema-json`), ensuring real search engine metadata stays strictly tied to `PL.shows`.

### 3.5 `assets/css/styles.css` Layout & Responsive Contract

Add/update styles using existing `:root` tokens (`--s-1`..`--s-6`, `--aubergine`, `--ink`, `--ivory`, `--hairline`, `--text-muted`, `--r-s`, `--r-full`, `--font-display`, `--font-body`):

1. **Header Social Spacing (4 Icons Fit Across All Breakpoints):**
   - Under `@media (min-width: 961px) and (max-width: 1180px)` (line `227`):
     ```css
     @media (min-width: 961px) and (max-width: 1180px) {
       .nav__group { gap: 0 var(--s-4); }
       .nav__link { font-size: 1rem; }
       .nav__social--bar { margin-left: -12px; }
       .nav__social--bar .social-link { width: 38px; }
     }
     ```
   - Under `@media (max-width: 420px)`:
     ```css
     @media (max-width: 420px) {
       .nav__social--bar { margin-left: -4px; }
       .nav__social--bar .social-link { width: 36px; }
     }
     ```
   - Under `@media (max-width: 359px)` (updating line `251`):
     ```css
     @media (max-width: 359px) {
       .nav__social--bar { margin-left: -4px; }
       .nav__social--bar .social-link { width: 30px; }
       .nav__end .book-link { padding: 0 var(--s-3); }
       .nav__logo img { height: 38px; }
     }
     ```
2. **Shows Date/Time & Venue Profile Links (updating lines `565–585` & `848`):**
   - Replace fixed `.show__date { flex: 0 0 6.25rem; }` with `.show__when`:
     ```css
     .show__when {
       flex: 0 0 8.5rem;
       display: flex; flex-direction: column; align-items: flex-start; gap: 2px;
     }
     .show__date { font: 500 1.1875rem/1.2 var(--font-display); }
     .show__time { font: 500 .8125rem/1.3 var(--font-body); color: var(--text-muted); font-variant-numeric: tabular-nums; }
     .show__tonight {
       display: inline-block; margin-top: 2px; padding: 2px 7px; border-radius: var(--r-full);
       background: var(--aubergine); color: var(--ivory);
       font: 600 .625rem/1.3 var(--font-body); letter-spacing: .1em; text-transform: uppercase;
     }
     .show__venue-link, .show__inline-link {
       color: inherit; text-decoration-color: rgb(84 42 105 / .45); text-underline-offset: 4px;
       transition: color var(--t-fast) ease, text-decoration-color var(--t-fast) ease;
     }
     .show__venue-link:hover, .show__inline-link:hover { color: var(--aubergine); text-decoration-color: var(--aubergine); }
     ```
   - On `@media (max-width: 600px)` (replacing line `848` `.show__date { flex-basis: 100%; }`):
     ```css
     .show__when {
       flex: 1 0 100%; flex-direction: row; flex-wrap: wrap; align-items: baseline; gap: var(--s-1) var(--s-3);
     }
     ```
   - Ensure `.shows__none-follow [data-follow-links]` wraps cleanly (`display: inline-flex; flex-wrap: wrap; gap: 0 var(--s-4);`) instead of relying on `a + a { margin-left: var(--s-4); }` so 4 wrapped social links never misalign on narrow phone screens.

### 3.6 `.agents/check.js` & `README.md` Contract

1. **`.agents/check.js`:**
   - Validate `PL.social`: ensure `social` is an object (if defined) and every non-empty key (`instagram`, `youtube`, `facebook`, `bandcamp`) parses as a valid `https:` URL.
   - Validate `PL.shows`:
     - Keep `date` (`YYYY-MM-DD`) and non-empty `venue` checks.
     - Require non-empty `city`.
     - Validate `status` (when present) is one of `'confirmed' | 'sold-out' | 'cancelled'`.
     - Validate `time` / `doors` (when present) do not contain broken placeholder strings or unparseable malformed garbage when formatted as clock times, and warn/fail if `url`, `venueSite`, or `supportSite` use an unsupported protocol (`javascript:`, `data:`, `http:` on `google:`, or malformed `google:` with empty query).
   - Print count of configured social links alongside shows/photos/playlist in the `OK:` summary line.
2. **`README.md`:**
   - Update `Social links` row in "Updating the site" table (`instagram, youtube, facebook, bandcamp`).
   - Update `Show dates` row to document `doors`, `venueSite`, `supportSite`, `google:` profile link syntax, and `?preview=shows`.

---

## 4. Acceptance Scenarios & Boundary Cases

### Acceptance Scenarios
1. **Bandcamp Button Parity Across All Surfaces:**
   - **Given** `PL.social.bandcamp` is set to `"https://phantomlimbs.bandcamp.com"` (or `?preview=shows` is open while empty), **When** `initSocial()` runs, **Then** a fourth monoline Bandcamp icon button renders at the end of `.nav__social--bar`, `.menu__social`, `.site-footer__social`, and `"Bandcamp"` appears in `[data-follow-links]` when upcoming shows are empty.
2. **Venue with `&` and Specific Website Redirects to Google Search Profile:**
   - **Given** a show `{ date: "2027-01-16", venue: "Guitars & Growlers", city: "Flower Mound, TX", time: "7-10 PM", venueSite: "guitarsandgrowlers.com" }`, **When** `initShows()` runs, **Then**:
     - `.show__date` displays `Sat, Jan 16, 2027` (`<time datetime="2027-01-16T19:00:00-06:00">`), `.show__time` displays `7–10 PM` (with normalized en-dash),
     - `"Guitars & Growlers"` and `"Venue Info ↗"` both link to `https://www.google.com/search?q=Guitars%20%26%20Growlers%20Flower%20Mound%2C%20TX%20guitarsandgrowlers.com` (`target="_blank" rel="noopener"`),
     - Clicking either link opens Google Search with the ampersand intact and surfaces the venue's Knowledge Panel / Business Profile rather than a bare `site:` index list.
3. **Dual Ticket Link + Google Search Venue Profile:**
   - **Given** a show with both `venueSite: "treesdallas.com"` and `url: "https://www.prekindle.com/..."`, **When** the show renders, **Then** the venue name links to its Google Search profile while the right-side CTA remains `Tickets ↗` pointing to `show.url`, and `MusicEvent` includes both `location.sameAs` and `offers`.
4. **Google Shorthand & Raw Google Search Paste:**
   - **Given** `url: "google:Deep Ellum Art Company | deepellumarthouse.com"` or a pasted Chrome search URL with `&rlz=1C1&ved=2ah&oq=deep`, **When** `resolveUrl()` runs, **Then** the rendered `href` is a clean `https://www.google.com/search?q=...` link stripped of tracking params.

### Boundary & Edge Cases
- **320px & 961px Viewport Clearance:** Zero overlap between the 4 `.social-link` buttons, `.nav__logo`, `.nav__group--left`, and `.book-link` at `320×800`, `360×800`, `390×844`, `960×900`, `961×900` (with `.is-past`), and `1280×900`.
- **Daylight Saving Time (CST vs CDT):** `2027-01-16` resolves to `-06:00`; `2027-07-17` resolves to `-05:00` in `schema.org/MusicEvent`.
- **Cancelled Show (`status: "cancelled"`):** Both `show__link` and `venueSite` link suppression apply (strikethrough row with `Cancelled` badge and no misleading active ticket/info CTA).
- **Empty `PL.social.bandcamp` & No Upcoming Shows:** Public `/` keeps Bandcamp hidden, shows `"No upcoming shows right now."`, and keeps `"Follow the band for new dates: Instagram YouTube Facebook"`.
- **Reduced Motion & Keyboard Only:** All `.social-link`, `.show__venue-link`, and `.show__link` targets support `Tab` navigation with `:focus-visible` outlines (`--lilac` over dark header/menu, `--violet` over ivory panels/footer).

---

## 5. Open Maintainer Decisions & Content Intake Checklist

Before starting implementation on `bandcamp-and-shows`, confirm these items:

1. **Bandcamp URL (`PL.social.bandcamp`):**
   - What is the band's official Bandcamp URL (e.g., `https://phantomlimbsdfw.bandcamp.com` or `https://phantomlimbs.bandcamp.com`)?
   - **Recommended:** Supply the exact Bandcamp URL if live; otherwise keep `bandcamp: ""` in `data/site-data.js` on `main` (matching `playlist: []` / `listen: []` so visitors never hit a dead link) and inspect via `?preview=shows`.
2. **Bandcamp Icon Style & Link Target Behavior:**
   - **Icon shape:** **Option 1A (Recommended)** uses the hollow monoline parallelogram (`stroke-width: 1.6`) to match the monoline Instagram, YouTube, and Facebook icons; Option 1B uses a solid filled parallelogram (`fill="currentColor"`).
   - **Tab behavior on social icons:** Existing Instagram/YouTube/Facebook links navigate in the same tab (`rel="noopener"` without `target="_blank"`), whereas the music player's stream link uses `target="_blank" rel="noopener"`. Should all four social links stay same-tab (consistent with today) or open in a new tab (`target="_blank" rel="noopener"`)? (**Recommended:** Keep all social links consistent; same-tab or `target="_blank"` across all 4 equally.)
3. **Upcoming / Updated Shows Content:**
   - Are there any new upcoming show dates (`date`, `time`, `doors`, `venue`, `city`, `venueSite`, `support`, `url`, `status`) to publish with this update?
   - Should the existing `2026-11-14` `Guitars & Growlers` entry (now under Past Performances) also receive `venueSite: "guitarsandgrowlers.com"`? (**Recommended:** Yes.)
4. **Venue Profile Link Presentation When `url` Is Empty:**
   - **Recommended:** Link the venue name (`.show__venue-link`) **and** show `"Venue Info ↗"` in the `.show__link` CTA slot when `url` is empty (so every show row has consistent right-aligned action rhythm); when `url` *is* set, keep `Tickets ↗` / `Details ↗` on the right and the Google Search profile on the venue name. Alternative: link only the venue name when `url` is empty.

---

## 6. Alternatives Considered & Explicit Exclusions

### Alternatives Considered
- **Why not `site:domain.com` for Google Search profile links?** Querying `site:guitarsandgrowlers.com` tells Google to return a site-scoped index list and suppresses Google's Knowledge Panel / Business Profile card (map, hours, phone, reviews, official site button). Querying `<Venue Name> <City> <cleanDomain>` (or `<cleanDomain>` alone) reliably triggers the business's Google Search profile for that specific website.
- **Why not `PL.googleProfile(...)` function calls inside `data/site-data.js`?** Keeping `data/site-data.js` purely declarative data (`venueSite: "..."` or `"google:..."`) preserves simple copy-paste maintenance for non-developers, lets `.agents/check.js` statically validate entries cleanly, and keeps URL encoding/sanitization inside `assets/js/main.js`.

### Explicit Exclusions (Out of Scope)
- No Google Places / Maps API keys, third-party embeds, or outbound `fetch()` requests from the browser (zero cost, zero new CSP hosts in `vercel.json`).
- No fabricated show dates, venues, or unverified Bandcamp artist URLs in committed production data (`CLAUDE.md` rule).
- No changes to `index.html` markup or approved bio/member copy.
- No `npm` runtime dependencies or build tools.

---

## 7. Blast Radius & File Map

| File Path | Action | Responsibility |
|---|---|---|
| `specs/005-bandcamp-and-shows/spec.md` | `create` | Agreed specification, layout math, technical contracts, and acceptance checklist |
| `data/site-data.js` | `modify` *(in implementation PR)* | Add `bandcamp` to `PL.social` and document upgraded `shows` fields (`doors`, `venueSite`, `supportSite`, `google:`) |
| `assets/js/main.js` | `modify` *(in implementation PR)* | Add Bandcamp icon + `?preview=shows`, `resolveUrl()` / `googleProfileUrl()` / `cleanGoogleUrl()`, `.show__when` date/time formatting, Hero time sync, and DST-aware `MusicEvent` schema |
| `assets/css/styles.css` | `modify` *(in implementation PR)* | Add 4-icon header responsive sizing (`961–1180px`, `<=420px`, `<=359px`), `.show__when` / `.show__time` / `.show__tonight` / `.show__venue-link` styling, and wrapping `.shows__none-follow` links |
| `.agents/check.js` | `modify` *(in implementation PR)* | Validate `PL.social` URLs and expanded `PL.shows` schema (`city`, `status`, `time`, `doors`, `venueSite`, `supportSite`, `url` / `google:`) |
| `README.md` | `modify` *(in implementation PR)* | Document `bandcamp`, `shows` date/time + `venueSite` / `google:` syntax, and `?preview=shows` |
