# Specification — Full "Deep Studio" Logo & Brand Mark Replacement (`007-deep-studio-logo`)

- **Status:** `Implemented`
- **Builds On:** `specs/002-band-photo-and-robert-portrait/spec.md` (`PR #37`), `specs/006-hero-shows-time-and-bio/spec.md` (`PR #45`/`#46`), and `PHANTOM LIMBS — Brand Asset Library` (Google Drive Folder ID `1-iZLiKSBDymLng_r_tDMYlYv_5uCbJ8P`)
- **Branch:** `deep-studio-logo`
- **Target Site:** `https://www.phantomlimbsband.com/` (zero-build static HTML/CSS/JS on Vercel)

---

## 1. Agreed "Done When" Checks

Implementation of this specification is complete when all of the following hold:

1. **Full-Surface Replacement with Approved `PrimaryDeepStudio` Masters (`11` Files Across `4` Surfaces):**
   - **Hero & Preload (`assets/img/`):** `logo.png` (`1109×760` RGBA), `logo-1109.webp` (`1109×760` RGBA), and `logo-640.webp` (`640×439` RGBA) are replaced from `PL_WebLogo_PrimaryDeepStudio_FullColor_1109px_v01.png` (`PL-0245`) and `PL_Logo_PrimaryDeepStudio_FullColor_2218px_v01.png` (`2218×1520`) with `0` bright white fringe halos (`alpha < 180` with `R,G,B > 180`).
   - **Sticky Scrolled Navbar (`assets/img/logo-240.webp`):** `logo-240.webp` (`240×164` RGBA) is replaced with the matching `PrimaryDeepStudio` derivative so `.nav__logo` renders without edge fringing on frosted ivory (`#F5F0EA`) or mobile overlays.
   - **Open Graph, Twitter, Schema & Music Player Fallback (`assets/img/og.jpg`):** `og.jpg` (`1200×630` RGB JPEG) is replaced verbatim from `PL_Graphic_WebsiteOG_PrimaryDeepStudio_1200x630_v01.jpg` (`PL-0242`), placing `PrimaryDeepStudio` over Radial Brand Ink (`#1B1521`) with zero cutout halos.
   - **App Icons & Browser Tab Favicons (`favicon.ico` + `assets/img/icons/`):**
     - Home-screen / PWA badges (`apple-touch-icon.png` `180×180`, `icon-192.png` `192×192`, `icon-512.png` `512×512`) are derived from `PL_Logo_SocialProfile_PrimaryDeepStudioOnRadialInk_1080x1080_v01.png` (keeping `PrimaryDeepStudio` consistent instead of mixing `06 — Monograms & Brand Icons`'s `PrimaryPolished` starburst icons).
     - `assets/img/icons/icon.png` (`192×192` transparent square) is built cleanly from `PL_Logo_PrimaryDeepStudio_FullColor_2218px_v01.png` with `0` white halos.
     - Browser tab favicons (`favicon.ico` `16/32/48px` multi-frame ICO and `assets/img/icons/favicon-32.png` `32×32` RGBA PNG) use the full-color `PrimaryDeepStudio` logo centered on a transparent background (retaining the original full-color browser-tab scheme), derived cleanly from `PL_Logo_PrimaryDeepStudio_FullColor_2218px_v01.png`.
2. **Zero CLS, Zero Markup Breakage & Strict CSP Compliance:**
   - All exact existing filenames, `2218:1520` (`1.4592:1`) proportions, and pixel dimensions (`1109×760`, `640×439`, `240×164`, `1200×630`, `180×180`, `192×192`, `512×512`, `32×32`, `16/32/48` `.ico`) are preserved, requiring zero breaking path changes in `index.html`, `site.webmanifest`, `assets/css/styles.css`, `assets/js/main.js`, or `vercel.json`.
   - Zero `style=""` attributes, zero `setAttribute('style', ...)` calls, and zero `vercel.json` CSP changes.
3. **Reproducible Build Script & Automated Hygiene Checks (`npm test`):**
   - `.agents/build-logos.py` cleanly builds all 11 website logo/icon/OG files from a local or staged `PHANTOM LIMBS — Brand Asset Library` directory (`--src`, defaulting to `$PHANTOM_LIMBS_LIBRARY_DIR` / `/home/antigravity/PHANTOM LIMBS — Brand Asset Library`) with EXIF/metadata stripped.
   - `.agents/check.js` (`npm test`) exits `0` — validating `.hero__logo`, `<link rel="preload" as="image">`, `.nav__logo`, `og.jpg`, `site.webmanifest` icons (`192×192`, `512×512`), `favicon-32.png` (`32×32`), `apple-touch-icon.png` (`180×180`), `icon.png` (`192×192`), multi-resolution `favicon.ico`, AND an automated bright-white-fringe check (`<= 10` fringe pixels) on `assets/img/logo.png`, `assets/img/icons/icon.png`, and `assets/img/icons/favicon-32.png` so retired haloed `v00` assets can never silently regress.
4. **Visual & Browser Verification (`vercel.json` CSP):**
   - Headless Chromium verification under `vercel.json`'s exact `Content-Security-Policy` header confirms clean rendering across desktop Hero (`#1B1521` dark backdrop), desktop scrolled Header (`#F5F0EA` frosted ivory), mobile (`390×844` & `320×800`), `?preview=player` fallback sleeve art (`og.jpg`), `0` broken images (`naturalWidth > 0`), and `0` console/CSP errors.
5. **Documentation Sync:**
   - `README.md` is updated alongside implementation to document `PrimaryDeepStudio` asset provenance and the repeatable `.agents/build-logos.py` build command.

---

## 2. Technical Diagnosis & Asset Audit (`origin/main` @ `ce823fd`)

### 2.1 Defects Verified in Current Repository Logo Files
Auditing the live files in `Cazador0/phantom-limbs` against `PHANTOM LIMBS — Brand Asset Library/00 — START HERE/Existing_Asset_Audit_Report.md`:

| Current Repo File | Pixel Size | Current Status in Brand Library | Measured Defect / Finding |
|---|---|---|---|
| `assets/img/logo.png` | `1109×760` (`900,299 B`) | **Retired `v00`** (`PL_Archive_WebsiteLegacyLogo_Haloed_1109px_v00.png`) | `1,392` semi-transparent edge pixels; **`540` bright white fringe pixels** (`alpha < 180, RGB > 180`) + `#591074` magenta tint |
| `assets/img/logo-1109.webp` | `1109×760` (`93,980 B`) | **Retired `v00`** derivative | Same white-edge cutout fringe over `#1B1521` dark backdrop |
| `assets/img/logo-640.webp` | `640×439` (`60,996 B`) | **Retired `v00`** derivative | Same legacy magenta-shifted raster |
| `assets/img/logo-240.webp` | `240×164` (`18,300 B`) | **Retired `v00`** derivative | Same legacy raster in sticky scrolled navbar `.nav__logo` |
| `assets/img/og.jpg` | `1200×630` (`65,192 B`) | **Retired `v00`** (`PL_Archive_WebsiteLegacyOG_Haloed_1200x630_v00.jpg`) | Flat `#542A69` background showing white cutout outline around lettering |
| `assets/img/icons/icon.png` | `192×192` (`52,916 B`) | **Retired `v00`** derivative | `2,065` semi-transparent pixels; **`296` bright white fringe pixels** |
| `assets/img/icons/favicon-32.png` | `32×32` (`2,296 B`) | **Retired `v00`** derivative | Full-color bitmap blurs sub-140px script strokes (`02 — Brand Guidelines`) |
| `favicon.ico` | `16, 32, 48` (`8,318 B`) | **Retired `v00`** derivative | Tiny blurry cutout with translucent edge fringing |
| `assets/img/icons/apple-touch-icon.png` | `180×180` (`29,270 B`) | **Retired `v00`** derivative | Legacy magenta logo on `#542A69` background |
| `assets/img/icons/icon-192.png` / `icon-512.png` | `192×192`, `512×512` | **Retired `v00`** derivative | Legacy magenta logo on `#542A69` background |

### 2.2 Approved `PrimaryDeepStudio` Replacement Properties
From `PHANTOM LIMBS — Brand Asset Library`:
- **Finish Characteristics (`PrimaryDeepStudio`):** True original `#702F92` / `#6633A6` / `#3B2A7C` / `#272C72` palette with studio-balanced gloss (`Peak L* = 95.5`), star-flare free bevel edges, crisp contrast on **both** dark hero `#1B1521` and light `#F5F0EA` frosted ivory scrolled header, and **`0` bright white fringe pixels** (`alpha < 180, RGB > 180` = `0` on `1109px` and `2218px` masters).
- **WebP Size Diagnosis (`VP8L` vs `VP8X`):** The pre-exported `PL_WebLogo_PrimaryDeepStudio_FullColor_{1109,640,240}px_v01.webp` files in `04 — Marketing Templates/Website Graphics/` use lossless `VP8L` encoding (`645,762 B` + `251,558 B` + `52,576 B` = **`949.9 KB`** vs `173.3 KB` currently). Re-encoding from the `1109px` / `2218px` RGBA PNG masters with `VP8X` `quality=90, alpha_quality=100, method=6` preserves 100% lossless alpha edges and `0` halos while cutting hero WebP payload by **80.4%** (`126,448 B` for `1109w`, `67,666 B` for `640w`, `18,790 B` for `240w`).
- **Icon Variant Consistency:** Note that `01 — Logos & Brand Marks/06 — Monograms & Brand Icons/` ships square `180×180`, `192×192`, and `512×512` app icons rendered with `PrimaryPolished` (pinpoint starburst flares), whereas `07 — Social Media Profile Logos/` provides the matching `PL_Logo_SocialProfile_PrimaryDeepStudioOnRadialInk_1080x1080_v01.png` (`#1B1521` Radial Brand Ink card with centered flare-free Deep Studio logo inside circular-safe margins). Deriving `apple-touch-icon.png`, `icon-192.png`, and `icon-512.png` from `PrimaryDeepStudioOnRadialInk_1080x1080_v01.png` guarantees a unified **100% Deep Studio** visual identity across every website surface, PWA splash, and iOS home screen.

---

## 3. Source-to-Target Asset Mapping Table

| Website Target File | Dimensions / Format | Authoritative Source in `PHANTOM LIMBS — Brand Asset Library` | Registry ID / Drive File ID | Build Transform |
|---|---|---|---|---|
| `assets/img/logo.png` | `1109×760` RGBA PNG | `04 — Marketing Templates/Website Graphics/PL_WebLogo_PrimaryDeepStudio_FullColor_1109px_v01.png` | `PL-0245` / `1xD69KBJQDcxYrtAMZwHgT3yrJXUn4WVZ` | Clean copy (`optimize=True`, EXIF stripped, `0` halos) |
| `assets/img/logo-1109.webp` | `1109×760` RGBA WebP | `04 — Marketing Templates/Website Graphics/PL_WebLogo_PrimaryDeepStudio_FullColor_1109px_v01.png` | `PL-0245` / `1xD69KBJQDcxYrtAMZwHgT3yrJXUn4WVZ` | WebP `quality=90, alpha_quality=100, method=6` (`~126 KB`; or verbatim `PL-0246` `VP8L` per Decision 1) |
| `assets/img/logo-640.webp` | `640×439` RGBA WebP | `01 — Logos & Brand Marks/02 — Primary Full-Color Logos/PL_Logo_PrimaryDeepStudio_FullColor_2218px_v01.png` | `1A1t0kG8mdy-oIOESpZ_AUUPEBThqvD8G` | Lanczos downscale from `2218px` → `640×439`, WebP `q=90, alpha_q=100` (`~68 KB`; or `PL-0248` per Decision 1) |
| `assets/img/logo-240.webp` | `240×164` RGBA WebP | `01 — Logos & Brand Marks/02 — Primary Full-Color Logos/PL_Logo_PrimaryDeepStudio_FullColor_2218px_v01.png` | `1A1t0kG8mdy-oIOESpZ_AUUPEBThqvD8G` | Lanczos downscale from `2218px` → `240×164`, WebP `q=90, alpha_q=100` (`~19 KB`; or `PL-0247` per Decision 1) |
| `assets/img/og.jpg` | `1200×630` RGB JPEG | `04 — Marketing Templates/Website Graphics/PL_Graphic_WebsiteOG_PrimaryDeepStudio_1200x630_v01.jpg` | `PL-0242` / `1GDNk7Im6oAAYKMXdESBSZagrBVjA0m3x` | Verbatim copy (`129,693 B`) |
| `assets/img/icons/apple-touch-icon.png` | `180×180` RGB PNG | `01 — Logos & Brand Marks/07 — Social Media Profile Logos/PL_Logo_SocialProfile_PrimaryDeepStudioOnRadialInk_1080x1080_v01.png` | `1bJYf5GYcG8V3Ka04dRz-Pc3-055kTD3B` | Lanczos downscale `1080×1080` → `180×180` RGB PNG (no alpha per Apple iOS Touch Icon spec) |
| `assets/img/icons/icon-192.png` | `192×192` RGB PNG | `01 — Logos & Brand Marks/07 — Social Media Profile Logos/PL_Logo_SocialProfile_PrimaryDeepStudioOnRadialInk_1080x1080_v01.png` | `1bJYf5GYcG8V3Ka04dRz-Pc3-055kTD3B` | Lanczos downscale `1080×1080` → `192×192` RGB PNG (`site.webmanifest`) |
| `assets/img/icons/icon-512.png` | `512×512` RGB PNG | `01 — Logos & Brand Marks/07 — Social Media Profile Logos/PL_Logo_SocialProfile_PrimaryDeepStudioOnRadialInk_1080x1080_v01.png` | `1bJYf5GYcG8V3Ka04dRz-Pc3-055kTD3B` | Lanczos downscale `1080×1080` → `512×512` RGB PNG (`site.webmanifest`) |
| `assets/img/icons/icon.png` | `192×192` RGBA PNG | `01 — Logos & Brand Marks/02 — Primary Full-Color Logos/PL_Logo_PrimaryDeepStudio_FullColor_2218px_v01.png` | `1A1t0kG8mdy-oIOESpZ_AUUPEBThqvD8G` | Lanczos `192×132` centered vertically (`y=30`) on `192×192` transparent canvas |
| `favicon.ico` | `16, 32, 48` Multi ICO | `01 — Logos & Brand Marks/02 — Primary Full-Color Logos/PL_Logo_PrimaryDeepStudio_FullColor_2218px_v01.png` | `1A1t0kG8mdy-oIOESpZ_AUUPEBThqvD8G` | Lanczos transparent multi-ICO (`16×11` @ `y=2`, `32×22` @ `y=5`, `48×33` @ `y=7`) |
| `assets/img/icons/favicon-32.png` | `32×32` RGBA PNG | `01 — Logos & Brand Marks/02 — Primary Full-Color Logos/PL_Logo_PrimaryDeepStudio_FullColor_2218px_v01.png` | `1A1t0kG8mdy-oIOESpZ_AUUPEBThqvD8G` | Lanczos `32×22` centered (`y=5`) on `32×32` transparent canvas |

---

## 4. Technical Contracts

### 4.1 Zero Breaking Code Changes (`index.html`, `site.webmanifest`, `styles.css`, `main.js`)
Inspecting existing references in `index.html`, `site.webmanifest`, and `assets/js/main.js`:
- `index.html`:
  - Lines `10–14`: `/favicon.ico` (`48x48`), `/assets/img/icons/favicon-32.png` (`32x32`), `/assets/img/icons/icon.png` (`192x192`), `/assets/img/icons/apple-touch-icon.png`, `/site.webmanifest`
  - Line `22` / `24`: `https://www.phantomlimbsband.com/assets/img/og.jpg`
  - Line `33`: `<link rel="preload" as="image" href="assets/img/logo-1109.webp" ... imagesrcset="assets/img/logo-640.webp 640w, assets/img/logo-1109.webp 1109w">`
  - Line `74`: `<img src="assets/img/logo-240.webp" alt="" width="240" height="164">`
  - Lines `109–112`: `<picture><source type="image/webp" srcset="assets/img/logo-640.webp 640w, assets/img/logo-1109.webp 1109w" ...><img src="assets/img/logo.png" alt="Phantom Limbs" width="1109" height="760" ...></picture>`
- `site.webmanifest`: `theme_color: "#1B1521"`, `background_color: "#1B1521"`, referencing `/assets/img/icons/icon-192.png` (`192x192`) and `/assets/img/icons/icon-512.png` (`512x512`).
- `assets/js/main.js` line `1147` & line `1563`: references `assets/img/og.jpg` dynamically for Spinning 45 default cover art and JSON-LD `MusicGroup.image`.

Because every replacement file uses the **exact existing path and binary dimensions**, `index.html`, `styles.css`, `main.js`, `site.webmanifest`, and `vercel.json` remain untouched with zero CLS regressions.

### 4.2 Reproducible Script (`.agents/build-logos.py`)
Create `.agents/build-logos.py` alongside `.agents/build-portraits.py`:
- CLI flags:
  - `--src <library-root>` (optional, defaults to `os.environ.get("PHANTOM_LIMBS_LIBRARY_DIR", "/home/antigravity/PHANTOM LIMBS — Brand Asset Library")`)
  - `--lossless-webp` (optional flag if `VP8L` byte-for-byte Drive copy is preferred over `VP8X` `q=90, alpha_quality=100`)
  - `--ink-warm-white-favicons` (optional flag if monochrome `InkWarmWhite` favicons are desired over full-color `PrimaryDeepStudio` transparent favicons)
- Validates source dimensions (`>= 2218×1520`, `1109×760`, `1200×630`, `1080×1080`), strips metadata/ICC/EXIF profiles from newly saved PNG/WebP derivatives, verifies `bright_white_fringe == 0` on transparent logo PNG/WebPs (`<= 10` on scaled `icon.png` and `favicon-32.png`) before writing, and prints exact output sizes.

### 4.3 Static Hygiene Guard (`.agents/check.js`)
Extend `.agents/check.js` (`npm test`) without modifying or weakening any existing checks:
1. Validate `<link rel="preload" as="image">`, `.nav__logo`, `.hero__logo` `<picture>`, `assets/img/og.jpg` (`1200×630`), `assets/img/icons/favicon-32.png` (`32×32`), `assets/img/icons/icon.png` (`192×192`), `assets/img/icons/apple-touch-icon.png` (`180×180`), `favicon.ico` (`16×16`, `32×32`, `48×48` entries), and `site.webmanifest` icons (`192×192`, `512×512`) all exist on disk with matching binary dimensions.
2. Parse PNG RGBA `IDAT` scanlines cleanly in pure Node (`zlib.inflateSync`, zero external npm deps) on `assets/img/logo.png`, `assets/img/icons/icon.png`, and `assets/img/icons/favicon-32.png`, failing if bright white cutout fringe (`alpha < 180 && R > 180 && G > 180 && B > 180`) exceeds `10` pixels (preventing accidental restoration of legacy haloed `v00` assets).

### 4.4 `README.md` Documentation Update
Update line `22` / `What still needs supplying` in `README.md`:
- Note that website logo, OG, and icon assets are built from the approved `PrimaryDeepStudio` Brand Asset Library masters using `python3 .agents/build-logos.py` and verified by `npm test` (making clear that a full-color native `.ai`/`.svg` master remains raster + `.ora`, while single-color & 2-tone Bezier vectors live in `PHANTOM LIMBS — Brand Asset Library`).

---

## 5. Acceptance Scenarios & Boundary Cases

1. **Dark Hero Backdrop (`1280×900` & `390×844`):** When loading `/`, `.hero__logo` loads `logo-1109.webp` (`logo-640.webp` on narrow phones) displaying the `PrimaryDeepStudio` emblem seamlessly over `--ink` (`#1B1521`) radial aubergine glow with zero white halo fringe (`0` fringe pixels).
2. **Scrolled Sticky Header (`#F5F0EA` Frosted Ivory):** When scrolling past `.hero`, `.site-header.is-past .nav__logo` reveals `logo-240.webp` at `50px` tall on desktop (`42px` at `961–1180px`, `44px` at `<=960px`, `38px` at `<=359px`) cleanly without blurred halos or clipping.
3. **Social Share / Open Graph / Schema / Music Player Cover (`og.jpg`):** `og.jpg` (`1200×630`) shows `PrimaryDeepStudio` centered over Radial Brand Ink (`#1B1521`) with zero white outlines in link previews and `?preview=player` album art fallback.
4. **Full-Color Browser Tabs & PWA Icons:** `favicon.ico` (`16/32/48px`), `favicon-32.png`, `icon.png`, `apple-touch-icon.png`, `icon-192.png`, and `icon-512.png` resolve cleanly (`HTTP 200`), matching `index.html` and `site.webmanifest` declared dimensions.

---

## 6. Resolved Maintainer Decisions

1. **Hero & Sticky Nav WebP Compression (`VP8X` `q=90`, Lossless Alpha):**
   - **Confirmed:** Encode `logo-1109.webp`, `logo-640.webp`, and `logo-240.webp` from the approved `PrimaryDeepStudio` PNG masters as `VP8X` (`quality=90, alpha_quality=100, method=6` → `~126 KB` / `~68 KB` / `~19 KB`, total `~213 KB` vs `950 KB` lossless `VP8L`), keeping `100%` lossless zero-halo alpha edges while saving `~520 KB` on first-paint LCP.
2. **16–48px Browser Tab Favicons (`favicon.ico` & `favicon-32.png`):**
   - **Confirmed (Updated):** Revert from monochrome `InkWarmWhite` back to the **full-color transparent `PrimaryDeepStudio` browser-tab icons** (`favicon.ico` `16×16`/`32×32`/`48×48` multi-ICO and `favicon-32.png` `32×32` RGBA PNG derived cleanly from `PL_Logo_PrimaryDeepStudio_FullColor_2218px_v01.png` with transparent backgrounds, matching the original full-color scheme and `icon.png`), while `apple-touch-icon.png` (`180×180`), `icon-192.png` (`192×192`), and `icon-512.png` (`512×512`) continue using `PrimaryDeepStudio` on Radial Brand Ink (`#1B1521`). `README.md` line 62 reflects `(browser tab: the Deep Studio logo itself; phone home screen: Deep Studio logo on radial ink)`.

---

## 7. Blast Radius & File Map

| File Path | Action | Responsibility |
|---|---|---|
| `specs/007-deep-studio-logo/spec.md` | `create` | Full replacement specification, audit data, asset mapping, and done-when checks |
| `.agents/build-logos.py` | `create` | Reproducible generator copying/deriving all 11 Deep Studio web/icon/OG assets from Brand Asset Library |
| `assets/img/logo.png`, `logo-{1109,640,240}.webp` | `modify` | Replace retired `v00` hero & sticky nav logos with `PrimaryDeepStudio` (`0` halos) |
| `assets/img/og.jpg` | `modify` | Replace retired `v00` OG card with `PL_Graphic_WebsiteOG_PrimaryDeepStudio_1200x630_v01.jpg` |
| `favicon.ico`, `assets/img/icons/{favicon-32,apple-touch-icon,icon,icon-192,icon-512}.png` | `modify` | Replace retired `v00` favicons & PWA icons with full-color `PrimaryDeepStudio` set |
| `.agents/check.js` | `modify` | Validate preload/nav/hero/OG/icon/manifest dimensions and zero white-fringe halo regression |
| `README.md` | `modify` | Document `PrimaryDeepStudio` logo build workflow (`.agents/build-logos.py`) |
