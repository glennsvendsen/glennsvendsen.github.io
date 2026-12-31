# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Project

Personal homepage for Glenn Svendsen (role-neutral: no job title or employer on the home page).
Live at https://www.glennsvendsen.com (custom domain on GitHub Pages, `CNAME`; glennsvendsen.github.io and the
bare domain redirect there; DNS and mail are at Cloudflare). Static site, no build step, no dependencies. Auto-deploys
to GitHub Pages on push to `main` (`.github/workflows/deploy.yml`), which publishes only the site files (not `worker/`,
`assets-src/` or `*.md`). Project sites (equity, last-signal, soriamoria) live under `/<repo>/` on the same domain;
Everleaf has its own domain (everleafapp.com).

Local preview: `python3 -m http.server 8000`

**Cache busting:** GitHub Pages lets browsers keep files for 10 minutes, so every page links its CSS and JS with a
version (`style.css?v=10`, `main.js?v=10`, …, the same number everywhere). Bump it on all five pages (`index.html`,
`404.html`, `notes/`, `work/`, `privacy/`) whenever a CSS or JS file changes, so new markup never meets old scripts.

## Files

- `index.html` — the home page: hero (signature + Oslo skyline), about, projects, sketches, hello
- `style.css` — all home page styles
- `main.js` — progressive enhancement only (the page must read fine without it)
- `i18n.js` — Norwegian (Bokmål) strings for the EN/NO switch; English is the HTML itself
- Visit stats: Cloudflare Web Analytics beacon (cookie-free, page views only; token in each page's head).
  `track()` / `data-umami-event*` are inert leftovers from Umami, kept in case events come back.
- `404.html` + `404.js` — the 404 page ("No such fjord or directory."): GitHub Pages serves it for any missing path, so
  every URL in it is absolute. A rowing boat fishes for the lost page (the 404 half sunk, its 0 a rose life ring); each
  cast reels up a sunken tech thing, the sixth is the page as a paper boat (and `thumbsUp('egg.found')`). A terminal
  types the `curl` that came back 404. Shares `style.css` (the "404 PAGE" block), `main.js` and `i18n.js` (keys `e404.*`).
- `digital-motion/` — a hidden page: a 3D bedroom from 1996 (three.js, vendored; the only page with dependencies) with a working
  CRT running Glenn's old BBS. Self-contained, its own look, not "quiet paper"; see `digital-motion/LES-MEG.md`. `noindex`, and
  deliberately not linked, nor in `sitemap.xml`, `robots.txt` or `llms.txt`. The way in is a catch in the 404 page's fishing game: the
  14.4k modem (tap it, or the word "light" in its line). Shares only `localStorage.lang`. Its CSP hash covers the import map.
- `thelight/` — "The Light", a hidden page: a wordless four-minute film of Glenn's own landscape photos with one red light added, cut to his
  music. Self-contained (`page.css`, `page.js`, own `?v=`), its own look, not "quiet paper"; shares only `localStorage.lang` (read, for the credits).
  Deliberately not in `sitemap.xml` or `llms.txt`, and never explained: the way in is the shutter button of the camera sketch (`.shutter` in `index.html`).
  Sources, settings and a README are in `~/Projects/thelight`.
- `phosphor-draw/` — download page for Phosphor Draw, Glenn's ANSI/ASCII editor for the Mac. Self-contained (`page.css`, `page.js`, `art.js`), its own
  VGA look, not "quiet paper"; shares only `/fonts/` and `localStorage.lang`. English is the HTML, Norwegian sits in `data-no*` attributes. The `.dmg` lies in the
  folder: for a new version, replace it and update both links, the version line (EN and NO) and the sitemap date. `art.js` and the pictures were made with the app;
  only its own letterings and FIGlet fonts are shown, never the TheDraw fonts (no licence). Bump `?v=` when its CSS or JS changes.
- `font-sheriff/` — download page for Font Sheriff, Glenn's font maker for the Mac. Self-contained (`page.css`, `page.js`), its own gold, red and night look,
  not "quiet paper"; shares only `localStorage.lang`. English is the HTML, Norwegian sits in `data-no*` attributes. All its fonts are exports from the app: three families
  in nine weights behind the headline's slider (`fonts/DeputySans|TypeTown|LassoScript-*`), and `fonts/wall-*` for the poster, cut down to the letters the poster uses
  (changing its words means new files, and new `cqw` sizes, which are 100 / the line's ink width in em). The `.dmg` comes from `scripts/release.sh` in `~/Projects/Font-creator`: for a new
  version, replace it and update both links, the version line (EN and NO), the `#news` text (the app links to it) and the sitemap date. Never commit an `-unchecked` image: Apple has not checked it.
- `pulseiq/` — a page about PulseIQ, Glenn's private health and running app for Mac and iPhone. Self-contained (`page.css`, `page.js`), the app's own look (light grey, white cards, a dark card
  with the ring in teal and lime), not "quiet paper"; shares only `/fonts/` and `localStorage.lang`. English is the HTML, Norwegian sits in `data-no*` attributes, and the pictures switch between `img/en/` and `img/no/`.
  The app is for Glenn alone: say so near the top, and never add a download, price, sign-up, link to its (private) repo or hint of a release. Pictures show the app's sample data only, never real health data. The drawn figures (`img/figures/`) are made from Glenn's own likeness: use them here only.
  Check claims about models and what is sent to Claude against the app's code. Bump `?v=` when its CSS or JS changes.
- `privacy/` — the privacy page (GDPR notice), linked from both footers and the form. Same layout as `/work/`
  (`.case` rows + `.policy-text`), keys `p.*`. **Update it whenever the site starts sending data somewhere new**
  (a new service, a new stored key, a change to the form).
- `worker/` — the contact form's Cloudflare Worker (`api.glennsvendsen.com/contact`), deployed with wrangler,
  not by Pages. See `worker/README.md`. Secrets (`TURNSTILE_SECRET`, `TO`) are never in the repo.
- `notes/` + `notes.js` — Field notes (Feltnotater; still at `/notes/`, and "notes" in code): posts and photos Glenn writes from his phone, fetched from the notes Worker
  (`notes.glennsvendsen.com`; `localhost:8788` on localhost). `notes.js` puts a small handwritten rose "new"/"ny" (`.has-fresh`) after "Field notes" in the home page nav (and on the phone's Menu button
  and menu link) when the newest post is under two weeks old, and the notebook on `/notes/`
  (`#notebook`; one post at `/notes/#slug`). Short notes are taped cards (`.entry--note`); photos are a contact sheet
  (`.proof`: one big print held by photo corners, a scroll-snap stage you swipe; under it the roll of film `.proof-roll` with
  every frame, sprocket holes and edge numbers, the chosen frame looped in rose grease pencil `.proof-mark`; a single photo
  is just the mounted print, `.proof--single`; prints develop when chosen; tap opens the `.lightbox` dialog). Language comes from `window.site` (set in main.js). Keys `n.*`, `p.notes.*`. Fetched on every
  page load (no browser copy, so an edit shows on the next reload; the Worker's 60 s edge cache is purged on save; 4 s timeout); if the Worker is down or empty nothing shows.
- `notes-worker/` — the notes Worker (D1 posts and image blobs, no R2, `/posts`, `/img`, `/feed.xml`, `/p/:slug` share pages and the
  `/admin` writing tool, unlocked by a long random key, the Worker secret `ADMIN_TOKEN`). Deployed with wrangler, not by Pages.
  See `notes-worker/README.md`. Post text is escaped and turned into a little HTML by the Worker (`render()`).
- `work/` — "Day job": the PM work (six case studies, colleague quotes) in the new design (current job, present tense). Hand-written `work/index.html` that shares `../style.css` (the "WORK PAGE" block) and
  `../main.js` (null-safe on pages without the hero) and `../i18n.js` (keys `w.*`; the colleagues' quotes stay in English). `noindex`, linked from the footer.
  Quotes are taped index cards (`.note`), cases are `.case` rows with `.case-stats`.
- `work/archive/` — **frozen copy of the original v1 site** (interactive case-study demos) with its own
  old `style.css`/`main.js`; no longer linked from anywhere (still served at `/work/archive/`). Don't restyle it. Also tagged `v1-portfolio`.
- `robots.txt` (allows all, points to the sitemap), `sitemap.xml` (indexable pages only: home, `/notes/` and the
  project sites under `/<repo>/`; noindex pages stay out) and `llms.txt` (a plain summary for AI assistants: who, pages,
  projects). Add new pages and projects to `sitemap.xml` and `llms.txt` too. Home has `WebSite`/`ProfilePage`/`Person`
  JSON-LD (`#website`, `#me`), `/notes/` a `Blog`; both link the notes RSS feed.
- `signature.svg` — Glenn's signature: filled outline (`fill-rule="evenodd"`) + the pen strokes (`#pen`)
- `og-image.png` (1200×630) — regenerate with `python3 assets-src/make_og.py` (reads the signature and
  the skyline, so run it after changing either)
- `favicon.svg` (a G in the Svendsans pen line, its bar a rose horizon; adapts to dark mode; linked with `?v=` like the CSS, as is the touch icon), `apple-touch-icon.png`, `profile.jpg` (keep < ~200 KB)
- `assets-src/` — sources and generators, not used by the page:
  - `signature.jpg` (original scan), `trace_signature.py` (outline + pen strokes from the scan)
  - `make_skyline.py` — generates the hero's Oslo panorama into `index.html` between
    `<!-- LAND -->` markers. Edit the script, not the generated markup.
  - `make_og.py` — renders `og-image.png`
  - `make_covers.py` — renders the composed card covers (`equity-cover.jpg`, `everleaf-cover.jpg`, `yearincards-cover.jpg`: real app
    screens peeking up from warm paper, no store slogans) and normalises `cointoss-cover.jpg` to 720x450
  - `render_thumbs.py` — renders `thumbs-up.webp` (the easter egg's 36-frame turn) from the 3D model in Blender, then packs
    the strip with Pillow (the ~32 MB FBX source is kept out of the repo)
  - `make_phosphor_clip.mjs` — renders the Phosphor Draw card (`clips/phosphordraw.mp4` and `phosphordraw-cover.jpg`) from the logo, font and
    pictures in `phosphor-draw/` (Node and ffmpeg)
  - `make_fontsheriff_pictures.mjs` — renders the Font Sheriff card (`clips/fontsheriff.mp4`, `fontsheriff-cover.jpg`), its `og-image.png` and the installer
    background, with fonts made by `../Font-creator` (Node, ffmpeg, Chrome)
  - `make_pulseiq_pictures.mjs` — crops and packs the PulseIQ screens (`pulseiq/img/`), its `icon.png` and `og-image.png`, and the card's `pulseiq-cover.jpg`, from
    a folder of the app's own sample-data drawings (Node, Chrome)
  - `make_clips.py` — renders `clips/*.mp4`, the short silent loops that play on the project cards
    (sources are in `~/Projects`; re-run only when a clip should change)

## Design system: "quiet paper"

- Ink on warm paper, one rose accent. Colours are `oklch()` tokens on `:root` using `light-dark()`:
  `--paper --paper-2 --ink --muted --faint --line --accent --shadow`. Components use only these.
- Theme: `color-scheme: light dark`; a saved choice sets `html[data-theme]` (inline head script) and
  JS mirrors the result as `html.is-dark`. The toggle switches with a View Transition ink wipe. Without a saved choice
  the page follows Oslo's sun: the head script (same formula as `osloSunAlt` in main.js, all five pages, so the CSP hash
  is shared) sets dark from sunset to sunrise and marks `data-theme-auto`; main.js checks every minute and fades slowly
  (`.theme-fade`) when the sun crosses the horizon. The toggle saves a choice; the How card's `.how-follow` link clears it.
- Paper light: `body::after` takes its colour from `--paper-light` (a registered `@property`, so it fades) keyed on
  `html[data-light]` = day | dusk | blue | night. On the home page `updateSky` sets it from the sky (so the slider moves it);
  other pages use `lightOf(osloSunAlt())`.
- Type: Svendsans (display, headings, link text; Glenn's own face, roman + italic, built from pen strokes by `assets-src/font/build.py` (needs fonttools, brotli, skia-pathops); `pack.py` makes the download `fonts/svendsans.zip`, SIL OFL; the capital A is his own sketch; `ss01` holds an unused small version of it), Instrument Sans (body), IBM Plex Mono (`.mono`
  for small labels). Body copy 1rem+, labels ≥ ~0.72rem. Longer field notes are set in Newsreader (`--ff-text`, pinned to
  opsz 16 with fontTools so the two files are ~84 KB) at a ~35rem measure, hyphenated in the post's language, with `h3`
  subheads, pull quotes (`blockquote`, a rose « or “ hung at the left, `cite` in mono) and a pen-wave `hr`; a post over ~280 characters that opens with a paragraph gets a rose Svendsans drop cap (`.has-initial`, `initial-letter: 3`, float fallback).
- Paper texture is `body::before` (feTurbulence + feDiffuseLighting data URI); a faint light drifts
  with scroll on `body::after`.
- Everything decorative should look hand-drawn: pen strokes with the `#sketch-rough` wobble filter,
  one accent detail per drawing. No glass, neon or 3D.

## Patterns

- **Signature write-on** (the hero's outline is thinned ~1px a side by the `#sig-thin` erode filter): `.signature` SVGs hold the outline (`.sig-ink`) and a `<mask>` of pen strokes
  (`.pen path`, `pathLength="1"`). `write()` in main.js times each stroke by length, applies the mask
  while writing and removes it after, so the exact outline shows. Hero plays once per session;
  the footer sign-off plays when scrolled into view. The header wordmark is `<use href="#sig">`.
- **Portrait** (`.portrait`): a taped polaroid. The photo "develops" (washed-out, blurred proof → colour via a
  CSS filter transition) when `.is-developed` is added by main.js; a hand-drawn "Hi!" speech bubble pops up after it develops (hover wiggles it). `profile.jpg` is 4:5 (960×1200), < 200 KB.
- **Skyline** (`.land`): layers `layer--sky|back|far|mid|near` (fainter and finer further back; Holmenkollen/Tryvann west, Bygdøy and a near shore with a pine in front, Ekeberg with Sjømannsskolen and Ekebergrestauranten east; the city is shifted by `CITY_DX`; the skyline uses the finer `#sketch-fine` wobble) parallax on scroll (scroll-driven
  animations), draw in on first load (`.is-drawing` → `.is-drawn`), and `.life` holds the ferry,
  sailboat, gulls (real wingbeats: SMIL `<animate d>` from `gull()` in the script, paused off-screen and with reduced motion by main.js); the Ekeberg tram (`.tram` in `.tram-layer`, between two mid `ink` groups so it runs behind the Ekeberg trees
  and the Barcode) climbs Kongsveien with CSS `offset-path` and stops below Ekebergrestauranten (`--stop`);
  Dyna fyr stands on the near shore with a green light (`.dyna-light`: long on, short dark; the colour is chosen, not its
  real sector), and the boathouse with the chimney smoke sits on the skerry by the sea mark; the Norwegian flag on City Hall (`.flagpole`, its own mid-layer group so it can wave) is the one place with real colours. `.fill` paths are paper silhouettes.
  The city's reflection (`.mirror`, a mid-layer group drawn after the near layer so the fjord's paper surface doesn't hide
  it) is `city_fill` mirrored at the water line (`MIRROR_K` of its height, baked into the coordinates) and cut into fading
  stripes by the `#mirror-stripes` mask; its tone is 0.45 alpha in light, 0.5 in dark, and it hides when the fjord is frozen.
  After dark each lit city window has a short warm streak in the water (`.lights-reflect`, generated from the same
  lit windows and l1/l2 classes, through the same stripe mask), drawn above the fjord's paper; they tremble in wind.
- **Weather & seasons**: main.js fetches Oslo weather once per visit from Open-Meteo (free, no key, no
  cookies, CC BY 4.0, credited in the footer; cached 30 min in sessionStorage) and sets `data-wx`
  (clear|cloud|fog|rain|snow|storm), `data-clouds` (0–3), `data-intensity`, `data-cover` (none|light|deep,
  from snow depth) and `data-ice` (0–2, from freezing degree-days over 14 days) on `.land`. Snow/ice are
  in the `.cover` groups, falling weather in `.wx-front`; all paused when the skyline is off-screen.
  Cosy extras: up to seven clouds (four smaller `.far` ones further back) and, at `data-clouds=3`, a low `.deck`
  that fades out upwards; a `.wx-wash` haze over the horizon coloured by the weather (`--wash`); rain rings on the
  fjord (`.wx-ripple`); smoke from the boathouse chimney (on the skerry) when it's 5 °C or colder (`data-cold`); and on grey, wet
  or snowy days a few windows are lit by day (`data-lights="dusk"`). The Tryvann aviation light always pulses: softly on
  clear days, brighter whenever `data-lights` is set (`--beacon-peak`). Under the overcast deck the sun and moon show through, pale.
  **Wind** (Open-Meteo `wind_speed_10m`/`wind_direction_10m`, m/s): `applyWind` sets `data-wind` (calm|light|breeze|fresh|strong,
  from Beaufort) and CSS vars on `.land`; the flag (`.flag-wind`) flies downwind and waves faster, the sailboat heels (`--heel`),
  the smoke leans, rain slants and snow drifts with it, and fresh/strong wind raises white caps (`.wx-caps`). The panorama looks
  north, so a wind towards the east pushes right. The How card names it in Norwegian forecast terms (`wind.b*`, `wind.d*`).
  Debug on localhost: `?wx=snow&snow=0.3&ice=2&temp=-8&clouds=2&wind=9&wdir=225` (wx: clear|cloud|fog|drizzle|rain|snow|storm).
- **Sky**: `astro.js` (no dependencies, testable in Node: `require('./astro.js')`) computes the real sun and
  moon for Oslo: sunrise/sunset, and the moon's phase, tilt, height, rise and set (low-precision, good to a few
  minutes; the month table in main.js is only a fallback). main.js (`updateSky`) places the sun and moon on
  east-to-west arcs (the panorama faces north, so only the timing is real), draws the phase into `.moon .lit`,
  shows the moon (`data-moon`) whenever it is above the horizon (pale by day), gives the water glint under it the moon's warm
  colour, scaled in width and strength by the lit fraction (`--glint`; none at new moon), names the phase in the clock line
  at night, and keeps both arcs inside the visible part of the panorama on narrow screens (`arcScale`). On touch screens under 958px
  the panorama is not cropped: `.land` becomes a sideways scroller (no scrollbar) at full panorama width, main.js starts
  it at the middle and glides it once per visit towards Ekeberg and back as a hint (not with reduced motion). Northern lights
  from the real Kp index (NOAA SWPC `noaa-planetary-k-index-forecast.json`, cached 30 min as `kp`; the 3-hour window of the
  sky's own time, so the slider uses the forecast): Kp ≥ 4 `data-aurora="low"` (faint, sunk to the horizon), ≥ 6 `"high"`,
  only on dark nights clear enough; if the fetch fails there is none. Debug on localhost: `?kp=5`; after sunset and before sunrise, while the sun is less than 9° down, the sky is `blue` (blåtimen:
  `.blue-band` in `.afterglow`, "blue hour" in the hero line; a June night in Oslo stays blue all night); at golden hour (dusk/dawn, not overcast) `.afterglow`, a warm haze behind the skyline, follows
  the sun (`data-glow`). The City Hall clock hands (`.hand--hour/--min`, `data-pivot`, rotated in `updateSky`)
  show the same Oslo time.
  Debug on localhost: `?hour=22.5&month=1`, or a whole date `?date=2026-11-24&hour=16.5` (full moon that day).
- **Time slider**: the hero clock (`.clock-btn`) opens `#timewarp`, a range input that scrubs today in Oslo (`warpHour` in
  `osloNow`, so sun, moon, sky, lights and the City Hall clock follow; the weather stays live). "Now" or closing it returns to
  live time. The How card's `.how-try` link closes the card and opens it, since the card covers the skyline.
- **How this page works**: a footer button (`.how-btn`) opens `#how`, a taped index card in a native popover.
  Static text is `data-i18n="how.*"`; the "Right now" rows (`.hl-sun/.hl-moon/.hl-oslo`) are filled by `updateSky`
  from the same astronomy and weather that drive the sky. Keep it honest: only the weather and the Kp index are fetched.
- **Sketches** (`.sketch`, the Life section): `.ink` strokes get pathLength="1" + ghost copies from
  main.js and draw with scroll (`view()` timeline; IntersectionObserver fallback). `.is-drawn` starts
  one looping detail per sketch (CSS, keyed by `.sketch-card--run|hike|board|bike|camera|music`; paused
  off-screen via `.is-paused`). Classes: `.thin`, `.accent`, `.notes`, `.trail`. Under 720px each card puts a smaller drawing beside its
  number and title (alternating sides) with the text below. The turntable sketch is an
  `<a class="sketch sketch-link">` to the Spotify playlist (mouse shortcut, `tabindex=-1`; the inline link
  in the text is the accessible one); its `.platter` group spins.
- **Project cards** (`.card` in `.cards`): container queries, `:has()` dims siblings on hover, pointer
  tilt via `@property --rx/--ry`, and the ink-bleed reveal (`.plate.will-bleed` → `.is-bleeding`,
  `#ink-bleed` filter + growing radial mask).
- **Card clips** (`<video class="clip" data-src="clips/x.mp4">` inside `.plate-art`): a short muted loop
  fades in over the plate on hover/keyboard focus (fine pointers) or while the card is mostly in view
  (touch, one at a time). The video is decorative and ignores the pointer, so the card stays one big link.
  main.js sets `src` only when first wanted; nothing loads with reduced motion or Save-Data. A card
  without a `<video>` simply keeps its cover. Portrait phone footage is cropped to a 16:10 band
  (see `make_clips.py`: The Greenland Run, Coin Toss). To add one: render `clips/<name>.mp4` (720x450, no
  audio, ~100–400 KB) and add the `<video>` after the card's image.
- `.reveal` and cards rise in with `animation-timeline: view()`; JS fallback adds `.is-visible`.
- **Phone menu** (under 560px, with JS): the nav links are hidden and a `.menu-btn` ("Menu"/"Meny", `nav.menu`) opens
  `#menu`, a taped index card in a native popover listing the page's own nav links, numbered. main.js builds it from
  `.top-links > a` on every page, so new nav links show up in it by themselves. Without JS, "Say hello" stays in the bar.
- Page ↔ `/work/` uses cross-document View Transitions (`@view-transition`), the brand morphs.
- `prefers-reduced-motion`: everything static and fully drawn. Keep that working for anything new.
- **Language (EN/NO)**: text that should translate gets `data-i18n="key"` (swaps innerHTML) or
  `data-i18n-attr="attr:key"`; add the key to `i18n.js`. Strings made in JS go through `tr(key, english)`
  and re-render via `langListeners`. Choice is saved in `localStorage.lang`; first visits follow the
  browser's languages (nb/nn/no → Norwegian). `/work/` has its own switch and follows the same saved choice (the archive stays English).
- **Night lights & days of the year**: `.lights` windows glow after dark (`data-lights` on|late from
  `updateSky`). `data-day` is a space-separated list from the Oslo date (match with `~=`): 17mai (rooftop flags),
  jul (1 Dec–6 Jan, the tree on Rådhusplassen), lucia (13 Dec, white gowns with candles walk Rådhusplassen, on top of jul),
  nyttar (fireworks), sankthans (23 Jun from 18:00, bonfires on the skerry and the near shore), paske (Palm Sunday to
  Easter Monday, two skiers down the ridge from Tryvann). All drawn in `make_skyline.py`. On snowy days (`data-cover`) a
  ski jumper leaves Holmenkollen now and then. Debug on localhost: `?day=17mai|jul|lucia|nyttar|sankthans|paske`.
- **Weather below the hero**: while it is snowing in Oslo main.js sets `html[data-snowing]` and a lumpy line of snow
  settles on the polaroid, the letter and the project cards (home page only, since the weather is fetched there).
- **Fonts** are self-hosted in `fonts/` (woff2, Latin subset; `@font-face` at the top of style.css).
- **Contact form** (`.letter` in the hello footer): a taped letter card (cream in both themes, ruled lines, a stamp).
  Only shown with JS, and hidden while `data-sitekey` is still the placeholder; the mailto link is the no-JS way.
  Cloudflare Turnstile loads on first focus, `fetch` posts JSON to the Worker, success adds `.is-sent` (a postmark
  draws on). Localhost uses Turnstile's test key and `wrangler dev` on :8787. Strings are `hello.form.*`.
- **Security**: both pages carry a `Content-Security-Policy` meta. New outside hosts must be added there. The
  inline head `<script>`s are allowed by sha256 hash, so after editing one, recompute its hash
  (`python3 -c "import hashlib,base64,sys;print(base64.b64encode(hashlib.sha256(sys.stdin.read().encode()).digest()).decode())"`
  on the exact text between the tags) and update the CSP in both pages.
- Console: a GS greeting plus a hidden `coffee()` command (tracked as `console-coffee`).
- **Thumbs up** (easter egg): a hand-coloured little Glenn (`thumbs-up.webp`, one strip of 36 frames, animated with
  `steps()` on `background-position`) slides in from the right, spins, gives a thumbs up with a word in a rose bubble
  and leaves. After the contact form is sent ("Thanks!"), and secretly: the Konami code, typing "hei", five quick taps
  on the hero signature, or `thumbsUp()` in the console. Nothing loads until then; reduced motion just fades it.
  It is the one place besides the flag with full colour, on purpose.

## Adding a side project

Copy an `<li><a class="card">` block in `#projects`; update number, name, description, status chips, tag, href,
cover image and the `data-umami-event-project` value. Every card uses a 16:10 `.cover` (720x450 JPEG, ~20-100 KB; covers and clips share one muted "print" treatment
and a paper mat in CSS, dimmed in the dark theme):
a still from the project's clip works well (`ffmpeg -ss <sec> -i clips/x.mp4 -frames:v 1 -q:v 3 x-cover.jpg`).
The description is one factual sentence about what makes it interesting (`data-i18n="card.N"`, Norwegian in
`i18n.js`). `.card-status` holds `.chip`s for where to get it: `status.appstore`, `status.browser` (both
`.chip--go`, accent), `status.mac` (accent; Equity's menu-bar companion, a DMG download) `status.prototype` (plain) or `status.private` (plain; PulseIQ, not available to anyone else); add new `status.*` keys to `i18n.js` if needed.
