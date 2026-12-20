F1 Render — 3D cinematic upgrade
=========================

An unofficial fan concept about the Formula 1 African Grand Prix in Rwanda.
Not affiliated with Formula 1, the FIA or Visit Rwanda.

HOW TO RUN
- Deploy on Vercel: upload/import this folder as-is (Framework preset: "Other",
  no build command, output directory = root). index.html is at the top level.
- Locally: double-click index.html, or for the most accurate result run a tiny
  local server in this folder, e.g.  npx serve .   then open http://localhost:3000

WHAT'S NEW (v4) - security pass
- Libraries updated: GSAP 3.15.1, Three.js 0.187.0.
- Stricter Content Security Policy (no inline styles or scripts) + more headers.
- Debug console messages removed; 3D source moved out of the deploy folder.

WHAT'S NEW (v3)
- Intro now uses Arnan's four videos (media/intro-grid|onboard|descent|arrival.mp4,
  plus lighter -m.mp4 phone versions). All four are scrubbed by scroll.
- Tickets & Fan Zone: "Where to buy" links (F1 Ticket Store, TiCQet) clearly labelled
  as not yet selling African GP tickets; food delivery via Vuba Vuba (independent).
- "Report an issue" button in every footer: opens the visitor's email app addressed
  to the site owner (no server or paid service needed).
- More scroll effects: kicker lines, image wipes, scroll-speed marquees, velocity
  skew on grids, footer reveal.
- Founder signature: 3D "ARNAN" at the end of the homepage and in every footer.
- Full view mode: press F (Esc or F to leave). The 3D circuit viewer also has its own button.
- Security: vercel.json adds a Content Security Policy, anti-framing, nosniff,
  referrer, permissions and HSTS headers. No secrets, keys or source maps are shipped.

WHAT'S NEW (v2)
- Homepage scroll intro "From the grid to Bugesera" (js/intro.js): start lights,
  launch, view through the halo, lift into the clouds, map of Africa from Kyalami
  (1993) to Rwanda, Kigali -> Bugesera route, descent and arrival card. Has a
  Skip intro button, a phone version and a static reduced-motion version.
  Map outlines: Natural Earth via world-atlas (public domain). To swap in new
  intro videos later, replace hero-night-car.mp4 / hero-car.mp4 or edit the
  data-m names inside the intro section of index.html.
- Hadjar and Hamilton now use photos supplied by the site owner (rights belong
  to their owners; credited on the Drivers page). The original illustrations are
  kept as media/driver-*-illustration.jpg as a backup.

WHAT'S NEW (v1)
- Homepage: real-time 3D concept car (Three.js). Scroll moves the camera through
  five cinematic angles with timed captions, lighting that intensifies at the end,
  speed lines, wheels that roll with scroll speed, and mouse look.
- Rwanda & Track: pinned "Kigali after dark" sequence using media/kigali-night.jpg
  (clip-path reveal, slow zoom, glow, light streaks, timed text), plus an
  interactive 3D Bugesera circuit CONCEPT: terrain, lake, trees, kerbs,
  grandstands, 8 numbered hotspots with info panels, guided lap and orbit view.
- All pages: GSAP + ScrollTrigger word-by-word headline reveals, parallax,
  image zoom on scroll, mouse-reactive images, section wipes, card spotlight.
- Drivers & Teams: team filter, team-colour cards, badges that label every image.
  New Hadjar and Hamilton portraits are ORIGINAL helmet-on illustrations
  (no face, no likeness, no logos) and are labelled as such.
- Calendar: scroll-drawn timeline with Confirmed / Reported / Concept tags,
  a five-light "lights out" start sequence, and a tabbed concept weekend.
- Tickets & Fan Zone: flip ticket cards (Price TBA), clickable concept seating
  map, hospitality band, fan-zone tabs, accessible concept form.
- Media: videos colour-graded, sharpened, web-optimised (fast start), with
  poster frames, plus lighter "-m.mp4" versions served to phones automatically.
  The scroll-scrubbed video was re-encoded with frequent keyframes for smoother
  scrubbing. Photos were re-saved as progressive JPEGs.
- Accessibility: skip link, focus styles, keyboard-usable tabs/hotspots/zones,
  alt text, reduced-motion support (3D and scroll effects calm down), and
  fallbacks: if WebGL or GSAP is unavailable, still images and the original
  lightweight effects are used instead.

FILES
- index.html, drivers.html, calendar.html, rwanda.html, tickets.html, watch.html
- style.css (original styles + upgrade layer at the bottom), app.js
- js/car3d.js, js/circuit3d.js (tickets seat view), js/rwanda3d.js (circuit + globe)
  bundled 3D scenes, loaded only when near. js/watch.js runs the Watch page.
- vendor/gsap.min.js, vendor/ScrollTrigger.min.js (GSAP 3.15, free licence)
- vendor/lenis.min.js (Lenis 1.3.30 smooth scrolling, MIT licence)
- 3D source code is kept separately in f1-render-3d-source.zip (not deployed)
- media/  images and videos. Replace a file with one of the same name to swap it.

ACCURACY
- Confirmed by F1 (13 Oct 2026): 10-year deal, Bugesera location ~40 km south of
  Kigali next to the new airport, FIA Grade 1, first race once the circuit is
  ready, expected early 2030s.
- Reported (press/designer statements, may change): 17 corners, ~197 m climb per
  lap, ~100,000 capacity, lake section, interim name RISE Motordrome.
- Unconfirmed: ~6 km lap length. The 3D track and map are illustrative concepts.
- The countdown to 1 Jan 2030 is a concept, not a race date.

CREDITS
- Three.js (MIT), GSAP (GreenSock standard "no charge" licence), Lenis (MIT).
- 3D car and circuit modelled in code for this site; no third-party 3D models.

V5: INTERACTIVE EFFECTS
- Smooth scrolling (Lenis), driven by GSAP's clock so ScrollTrigger, the intro
  and the 3D car stay in sync. Off with reduced motion. The 3D circuit keeps its
  own wheel zoom (data-lenis-prevent).
- Sticky nav: frosted glass, slides away when scrolling down, back on scroll up.
- Drop-down menus: each nav link has a section menu (hover, click, keyboard:
  Arrow Down opens, arrows move, Escape closes). Sections have ids, so links like
  tickets.html#food work.
- Custom cursor (dot + ring, grows over links, "Drag" label on the 3D circuit),
  page spotlight, magnetic buttons, tilt cards with a light spot. Mouse only:
  off on touch screens and with reduced motion.
- Hover feedback: click ripples, press scale, glow, link underlines, focus rings.
- Frosted glass on the nav, menus, dialog, back-to-top, tags and panels.
- More scroll reveals (slide, zoom, blur) and parallax (depth inside image
  frames, slower headings, mouse drift on hero and band images).
- Back-to-top button with a ring that fills as you scroll.

V6: BEAT THE BEST F1 SITES
- Watch page (watch.html): official 2027 calendar (24 rounds, 10 sprints), live
  countdown to the next race weekend, filters, "add to my calendar" (.ics made in
  the browser), race-day screens, and free official links only (F1 YouTube,
  formula1.com, F1's broadcaster list). No streams are shown or embedded.
- Home: particle headline (mouse scatters the dots), scroll-lit story text,
  animated gradients, and the 3D car journey now pulls back to the whole circuit.
- Rwanda: globe with flight paths from F1 cities to Kigali (distances computed
  from coordinates).
- Tickets: "view from your seat" 3D picker linked to the seat map.
- Labels: "AI illustration", "unofficial" and "concept" tags removed. One footer
  line remains: "arnan-project · Not affiliated with Formula 1".
- 2027 dates: Formula 1's calendar announcement (Dec 2026). Update js/watch.js
  each season.

V7: REVIEW FIXES
- Every video re-encoded to sharpened 1080p (720p -m versions for phones).
  Upscaling cleans and sharpens, it cannot add detail the source never had.
- Intro: no title tag, no Skip button, no clouds (straight to Africa/Rwanda).
  Intro videos play on their own; the five lights still follow the scroll.
- All other videos autoplay and loop: the story car run, "A circuit shaped by
  the land" (now a video) and "After dark" (clean, no effects on top).
- Full view is keyboard only: F to enter, Esc or F to leave. It stays on across
  pages by opening pages in a full-size same-site frame. vercel.json now allows
  this (frame-ancestors 'self', X-Frame-Options SAMEORIGIN).
- Tickets: new hospitality photo; fan zone is a picture you can click to zoom
  into the stage, food, simulators and big screens.
- Photos upscaled and sharpened to HD.

V8: FASTER ON PC
- Engine sound and its button removed (all videos silent).
- Desktop videos re-encoded at about 3.5 Mbps (was 8.5): about 60% smaller,
  same look, keyframe every second so they start quickly. Phone versions too.
- Videos start loading about one screen before they scroll into view.
- Home page video total: about 26 MB on PC (was 55 MB).

OFFLINE (PWA, Dec 2026)
- sw.js saves every page, script, 3D file and picture on the first visit, and the
  videos for the visitor's screen size a few seconds later, so the site works with
  no internet and can be installed as an app (manifest.webmanifest, media/icons/).
- After changing any file, regenerate sw.js (generator kept in the project files:
  f1-render/tools/f1gensw.py) so visitors get the update.

V9: NEW HD VIDEOS
- Home hero (Kigali at blue hour) and "When the lights come on" (night car)
  replaced with Arnan's new 1080p clips, made into seamless loops (end fades
  into start). Lighter than before: about 1-2 MB each on PC.

V10: FAN HUB, ROUND 1
- New "Fan hub" menu.
- plan.html + js/plan.js: Race Weekend Planner (origin, nights, style, add-ons:
  gorillas, Akagera, Lake Kivu, Kigali day). Builds a day-by-day plan, budget
  ranges (estimates), visa and flight notes; download as .txt, share link.
  Official fees in js/plan.js are dated with sources: update them when they change.
- learn.html + js/learn.js: "What is F1?" in Kinyarwanda, English and French
  (2026 rules: overtake mode, boost, active aero; points; flags; pit stops).
  Language is remembered; ?lang=rw|en|fr in the link opens that language.
- Nav labels shortened (Drivers, Tickets) so 7 menus fit on laptops.

V11: FAN HUB, ROUND 2
- tracker.html + js/tracker.js: build tracker from the bid (Dec 2024) to the first
  race, each step tagged Confirmed / Reported / Coming up. Edit MILESTONES and
  CHECKED in js/tracker.js when news comes in.
- board.html + js/board.js: local board (stay, guides, transport, food, volunteers).
  The "List your business" form opens the visitor's email app addressed to the
  site owner. Add approved listings to LISTINGS in js/board.js.
- passport.html + js/passport.js: 8 stamps (Rwanda places + F1 questions), saved
  on the device; downloadable PNG fan card once all are collected.
