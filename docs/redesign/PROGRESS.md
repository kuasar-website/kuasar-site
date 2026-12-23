# Redesign progress

Read this first when resuming. It says where the work is; [AUDIT.md](AUDIT.md) says why and
[DIRECTION.md](DIRECTION.md) says what.

- **Last updated:** 2026-12-24
- **Phase:** 3 of 3. Galactic Summit, Events, Schedule, News, and About and Join are merged;
  the remaining pages and home-motion pass continue one pull request at a time
- **Waiting on:** CAD renders of the rocket, payload and circuit boards from the club
  president, for the Missions page and its assembly animation (owner, 2026-12-12). Missions
  is blocked until they arrive; the other pages do not depend on them. The foundation and
  home page merged into `main` as pull request 58 on 2026-12-12

## The fix list

The ten items of `docs/brief/website düzenlenecekler.pdf`, described in
[AUDIT.md, section 4](AUDIT.md#4-the-fix-list). Update this table when a page merges.

| # | Item | State | Where it gets done |
| --- | --- | --- | --- |
| 1 | News card with a cover image | Done (pull request 65): a card list with the cover shown whole | Phase 3, News |
| 2 | An announcement opens its own page | Done (pull request 65): `/en/news/<slug>` and `/tr/duyurular/<slug>`, no deploy needed for a new one | Phase 3, News |
| 3 | Black background with stars | Done (pull request 58) | |
| 4 | Quasar opening animation | Done (pull request 58) | |
| 5 | About text in both languages | Done in pull request 66. The Turkish mission text is the team's; the English and every heading were written in the redesign and wait for the team's check (see the note at the top of `apps/web/components/about-and-join/content.ts`) | Phase 3, About and Join |
| 6 | Missions page animation | Done on `redesign/missions-archive`, waiting for review: the archive's rocket scene | Phase 3, Missions |
| 7 | Project Platform page | Done on `redesign/project-platform`, waiting for review: the page is in the new design. Its text and projects are still to be entered in the CMS | |
| 8 | Documents and trainings page | Done on `redesign/resources`, waiting for review: the Resources page lists files from the CMS. The Public role was given `find` on Resource on 2026-12-14; no Resource is published yet | Phase 3, Projects and Resources |
| 9 | Social links | Done: footer links to YouTube, Instagram, LinkedIn and Spotify (pull request 58); a second Instagram link for Galactic Summit and two account marks added by pull request 60 | |
| 10 | Summit index and a page per year | Done (pull request 62): an index of every edition and a page per year, and a new year is a CMS entry with no deploy | |

## Done

Phase 1 (approved at Checkpoint 1 on 2026-12-11, direction A: Anton + Michroma, every triage
row approved as recommended):

- Both briefs, the repository docs and every file in `assets/` read, except two that macOS
  would not open (`dila-tasarım1.jpeg`, `dila-tasarım2.jpeg`).
- [AUDIT.md](AUDIT.md) and [DIRECTION.md](DIRECTION.md) written, with the triage in
  [AUDIT.md, section 6](AUDIT.md#6-unfinished-work-triage).
- Hero prototype built on `redesign/direction`. It has since moved into
  `apps/web/components/hero/` and the prototype route is deleted.

Phase 2, merged into `main` as pull request 58:

- `change/project-platform-page` (pull request 56) merged into the branch.
- ADR 0006 (motion and budgets) and ADR 0007 (design system and site artwork) written;
  ADRs 0002, 0003 and 0004 marked as amended or superseded; `design/` updated to match.
- Workflow docs no longer send contributors to OpenSpec: `CLAUDE.md`, `README.md`,
  `docs/workflow.html`, `docs/agent-skills.html`, `docs/principles.md` (new),
  `openspec/README.md` (new).
- CI rules follow ADR 0006: GSAP allowed only in the Missions and Timeline signature
  folders, budgets for three signature routes, and a new check that every WebGL file has a
  reduced-motion path.
- Tokens, fonts, the site shell (header, mobile menu, footer with the four social links),
  the `Section` primitive, the hero and the home page sections.
- Three real missions in `content/missions/` (TANK, ORIJIN-3C273, ORIJIN-3C48) with their
  patches in `apps/web/public/missions/`.
- `scripts/dev/mock-cms.mjs`: a stand-in CMS for local work, because the real one is nearly
  empty.
- Home page finished and checked: the four hero stills, layout at 375, 768 and 1440 px in
  Turkish and English, the phone menu, reduced motion and no-WebGL fallbacks, a production
  build against the real CMS, and the hero and home tests rewritten for the new page.
- After Checkpoint 2 feedback (2026-12-12): the hero title is the word KUASAR in Anton
  with a letter-by-letter entrance, not the logo (the logo stays in the header); section
  headlines rise word by word on scroll; a flown mission reads "Launched" / "Fırlatıldı".
- Checkpoint 2 material in `docs/redesign/screenshots/checkpoint-2/` (ignored by git): six
  full-page screenshots and two recordings.

## Known and open

- **Lighthouse, mobile profile, production build, 2026-12-12:** performance 88 to 90 (one
  run of 74), accessibility 100. Largest Contentful Paint is 3.1 to 4.6 s under Lighthouse's
  simulated slow 4G, above the 2.5 s target. The About page, which has no hero, measures
  3.1 s, so most of it is site-wide and not the quasar. Not yet root-caused; do it in the
  closing pass. First Contentful Paint is 1.4 s and layout shift is 0.
- Lighthouse's SEO failures are the unregistered domain: `robots.txt` still says `<DOMAIN>`
  and canonical links are relative without `NEXT_PUBLIC_SITE_URL`.
- Not measured on a real phone. The hero's slow-device fallback is written but has only
  been exercised by turning WebGL off.
- The Tier B suites for pages not yet redesigned (timeline, project platform) have
  not been run against the new shell. The Summit suite was rewritten with its page; the
  Events, Schedule and News suites passed against their redesigned pages.
- News is redesigned. It moves `dynamicParams = false` from the locale layout to each page,
  the same change already used by Summit. The one published announcement has "Dil: Tr" as
  its excerpt and `announcement` as its slug; both are CMS content for the team to fix.
- Schedule is redesigned: the event types sit at the calendar's right and the agenda is
  made of hairline rows. `tier-b-schedule.yml` runs on pushes to
  `change/schedule-calendar` and on pull requests that touch the schedule's files.
- The Summit's sponsors section is four empty slots and a note. It fills in when sponsor
  permission is recorded; the loader still never requests sponsors.
- The Summit emblem is the drawing from the official lockup, the same for every year. A
  different emblem per year would need a new CMS field.
- Project Platform: the page is rows, not cards, with the WhatsApp group as its one primary
  action. The real CMS has no entry and no projects yet, so the live page shows the heading
  and two empty sections until an editor adds them.
- Resources: the page is linked from the footer and the phone menu. The home page does not
  link to it yet. The Public role was given `find` on Resource on 2026-12-14, so the live
  page shows its empty state only until an editor publishes a Resource.
- Events is redesigned. Its suite passed against the new design without changes. On
  2026-12-13 the real CMS held four Stellar Talks and no
  Nebula Night, so the film nights have only been seen with mock content. The uploaded
  portraits are small (91 to 301 pixels wide) and not cropped for a 4:5 frame.

## Home page motion, noted for a follow-up

The owner finds the home page too static below the hero (2026-12-13). Today the only motion
there is one fade-and-rise per section. Candidates, all CSS and inside
[ADR 0006](../adr/0006-motion-and-budgets.md) as it stands:

- Staggered reveals: heading, then text, then cards or rows, not one block.
- The hero reacts to scroll: the quasar dims and drifts and the title moves more slowly. This
  is the page's one allowed parallax.
- Mission patches scale and settle as their row enters; a slight tilt on hover.
- Figures count up once when they come into view. Needs real numbers from the team.
- Divider lines and the schedule's time rail draw themselves in.
- Stronger hover states: underline sweep, arrow nudge, image zoom inside its frame.
- A very slow starfield drift.

Decided 2026-12-13, in [ADR 0008](../adr/0008-motion-library-scope.md): the home page may
also load GSAP for one scroll sequence (the mission patches), headline text may be
choreographed on routes that load GSAP, and Lenis may be tried. The patch scene, the
headlines and the Lenis trial are built (below).

### Baseline, measured 2026-12-13 (step 1 below)

Home page at `origin/main` after pull request 61, before any motion work.

| What | Measured | Limit |
| --- | --- | --- |
| First-load JavaScript (gzipped) | 144.9 KB | 160 KB |
| Deferred animation code (the hero's shader) | 3.8 KB | 45 KB |
| Largest Contentful Paint, simulated slow phone | 3.5 s median (3.4, 3.4, 3.5, 3.5, 3.9) | 2.5 s target |
| First Contentful Paint | 1.4 s | |
| Layout shift | 0 | 0.1 |
| Lighthouse performance | 91 (one run of 87) | 90 |

- **How, so later numbers compare:** `STRAPI_URL=<the real CMS> npm run build --workspace
  apps/web`, then `npm run check:budgets` for the two sizes. For the paint numbers, serve the
  build on port 3101 and run Lighthouse 12 five times on `/en`:
  `npx lighthouse@12 http://localhost:3101/en --only-categories=performance
  --form-factor=mobile --chrome-flags="--headless=new"`. Report the median. Same machine,
  nothing else building.
- **The Largest Contentful Paint element is the hero's seed still**
  (`/hero/quasar-seed-tall.webp`). It is requested with high priority but is found only when
  the HTML is parsed; there is no preload. That is the first thing to try in the closing
  pass. Not changed here.
- **First-load JavaScript was 138.9 KB when ADR 0006 measured it.** Pull request 60 is not
  the cause: the same build with its three shell files reverted measures 145.3 KB. The
  growth came earlier, between the prototype and pull request 58.
- **Pull request 60 (branded social links), read against the redesign.** It costs nothing in
  first-load JavaScript, keeps a 44 px touch target, and updated `design/brand.md`. Three
  things do not fit, reported to the owner and not changed:
  1. The Follow list now mixes two icon systems: three line glyphs drawn for the site and two
     photographic account marks. The KUASAR mark is a white disc, the brightest object in
     the footer; the Galactic Summit mark is too dark to read at 40 px.
  2. The two marked rows are taller (50 px against 44 px) and their labels wrap to two lines,
     so the list's rhythm is uneven. The two Instagram links are not adjacent.
  3. The marks use `next/image` with `unoptimized`; everywhere else site artwork is a plain
     `<img>` (ADR 0007). No measurable cost, only a second convention.
- "Before" screenshots at 375, 768 and 1440 px in both languages are in
  `docs/redesign/screenshots/home-motion/phase-0/` (ignored by git).

### The CSS list, built 2026-12-13 (step 2 below)

No library, no rule change, no budget change. What each item became:

| Item | Built as | Level | Reduced motion | Phone |
| --- | --- | --- | --- | --- |
| Staggered reveals | Each piece of a section rises on its own scroll position, offset by `--order` where pieces share a line | L2 | Not animated | Same order, half the rise |
| Hero reacts to scroll | The picture dims and falls behind, the text leaves more slowly, over the hero's exit | L2, the page's one parallax | Not animated | Same |
| Mission patches | The patch's frame turns and scales into place; the hover tilt stays on the image | L2 | Not animated | Same |
| Count-up | `components/home/count-up.tsx`. **Rendered nowhere**: the figures have to come from the team | L3 | Final value, no count | Same |
| Line drawing | List rules, the section label rule and the summit label rule draw from the left | L2 | Not animated | Same |
| Hover states | Text links: underline sweep and a longer arrow nudge | L3 | Instant | No hover |
| Starfield drift | A second, fainter star layer drifting one tile per 300 s | Ambient | Not shown | Not shown |

Where this differs from the list:

- The home page has no time rail. The agenda's row rules stand in for it.
- "Image zoom inside its frame" on hover was not built: the only framed image on the page,
  the speaker portrait, is not a link. Instead the portrait eases back inside its frame as
  it scrolls into view.
- The staggers need scroll timelines. A browser without them shows the section's single
  fade-and-rise as before; the per-piece order has no `IntersectionObserver` fallback.
- Three shared files changed, each by one small rule: `components/ui/section.module.css`
  (the label rule draws), `components/ui/action-link.module.css` (the text-link hover) and
  `components/shell/site-shell.module.css` (the drift layer). All three apply on every
  route. `--duration-drift` is new in `globals.css` and `design/tokens.md`.

Measured the same way as the baseline: first-load 145.0 KB (was 144.9), deferred 3.8 KB
(unchanged), Largest Contentful Paint 3.5 s median of five (unchanged; runs 3.5, 3.5, 3.4,
3.5, 3.5). Screenshots are in `docs/redesign/screenshots/home-motion/phase-1/` and
`phase-1-reduced/`.

### The mission-patch scene, built 2026-12-13 (step 3 below)

`components/home/patch-scene/patch-scene.tsx`, the first GSAP on the home page. Reaching
the mission list, the page holds for about 0.3 of a screen per mission while the patches
leave a cluster in the middle of the list and settle into their rows one after another,
each row's text arriving as its patch lands. Level 1.

- **Static first.** The server renders the finished list. The scene only wraps it.
- **Who gets it:** 48rem and wider, motion allowed, the list fits in 92% of the screen
  height, and the visitor reaches the list from above. Everyone else keeps the CSS entrance
  from step 2 and **does not download GSAP**: phones, reduced motion, short windows, and
  anyone who arrives below the list (a deep link such as `/en#events`, a restored scroll
  position), because adding the pin's distance above them would move the page under them.
- **Row height follows the window height** from 64rem up: the patch column and the row
  padding shrink so the whole list fits in 82% of the window, down to a 5.5rem patch. The
  first build kept the rows at full size, which needed about 846 px of page height for
  three missions and left ordinary laptop windows without the scene; every check then
  had run at 900 px. Checked after the change: the scene pins at 1440 by 800, 1440 by
  720, 1280 by 650 and 1100 by 600 with three missions, and at 1440 by 900 and 1440 by
  720 with four. Between 48rem and 64rem the rows are not resized, so a short window that
  narrow (900 by 700) keeps the CSS entrance.
- **Phones** therefore get the "shorter, unpinned version" as CSS, at no download cost. The
  plan asked for a GSAP version; this was chosen because most visitors are on phones and
  Largest Contentful Paint is already over target.
- **Off screen** nothing runs: the timeline is scrubbed by scroll position and has no loop.
  The library is requested when the list is two screens away.
- **Keyboard:** the mission links stay focusable while their rows are still transparent;
  focusing one takes the page to the end of the scene, where every row is shown.
- **Cleanup:** `gsap.context()` and `gsap.matchMedia()`, both reverted on unmount.
  `@gsap/react` is not used, as ADR 0008 says. The pull-request template still asks for
  `useGSAP`; it should be changed to match the ADR.
- **Enforcement changed:** the lint zone in `apps/web/eslint.config.mjs` now includes
  `components/home/patch-scene/**` and its message names ADR 0008. The home deferred limit
  in `apps/web/budgets.json` went from 45 to 50 KB: the measurement, 47.8 KB, rounded up to
  the next 5 KB.

| | Baseline | After the CSS list | After the patch scene |
| --- | --- | --- | --- |
| First-load JS | 144.9 KB | 145.0 KB | 145.8 KB (limit 160) |
| Deferred | 3.8 KB | 3.8 KB | 47.8 KB (limit 50) |
| Largest Contentful Paint, median of five | 3.5 s | 3.5 s | 3.5 s |

Checked with `docs/redesign/screenshots/home-motion/scene.mjs` (ignored by git) against a
production build: pinned at 1440 by 900 in both languages (page 810 px longer) and at 768
by 1024; not pinned and
no GSAP request at 390 px, under reduced motion, at 1440 by 700 and on `/en#events`, where
the page height and the position of the Events section did not change. Recordings are in
`docs/redesign/screenshots/home-motion/phase-2/`.

Known limits: the section's headline is above the screen while the list is held, because
headline and list together are taller than a laptop screen. A window that starts narrow and
is widened later keeps the CSS entrance until the page is reloaded. Not tried in Safari or
Firefox.

### Headline text, built 2026-12-13 (step 4 below)

Every section headline already rose word by word in CSS (pull request 61), so this step
does less than the plan expected: where the patch scene runs, up to three headlines arrive
letter by letter instead, each letter rising out of its word's clip, once, as the headline
enters the screen.

- **Which headlines:** the mission section's own ("Flight archive"), and the headline of
  any section holding an element marked `data-split-headline`: "Stellar Talks" and the
  closing "Build it with us". Three, the limit; marking a fourth section breaks the rule.
- **Not the ones the owner picked first.** The Galactic Summit title is visually hidden
  (the logo stands in for it), and the first headline under the hero has already played
  its CSS reveal by the time GSAP arrives, two screens before the mission list. Taking it
  over would mean downloading GSAP at page load for text alone, which ADR 0008 rules out.
- **Who gets it:** exactly the visitors who get the patch scene. Everyone else (phones,
  reduced motion, short windows, deep links below the list) keeps the CSS word reveal and
  downloads nothing. A headline already on screen when the library arrives also keeps it.
  A browser without scroll timelines (Firefox today) gets the patch scene but plain
  headlines: the words only clip where the CSS reveal exists, and the letters need that
  clip.
- **Screen readers:** SplitText puts the whole headline on the `h2` as its label and hides
  the letters; checked in Turkish and English. Turkish letters keep their marks, and the
  headline's box is the same size before and after the split at 768 and 1440 px. Once the
  letters have landed the split is undone, so the page holds plain text again.
- **No shared file changed.** The CSS word reveal is switched off from the script, per
  headline, so `components/ui/section` is untouched.
- **Enforcement changed:** the home deferred limit went from 50 to 55 KB: the measurement,
  51.1 KB, rounded up to the next 5 KB.

| | After the patch scene | After the headlines |
| --- | --- | --- |
| First-load JS | 145.8 KB | 146.0 KB (limit 160) |
| Deferred | 47.8 KB | 51.1 KB (limit 55) |
| Largest Contentful Paint, median of five | 3.5 s | 3.5 s (3.0 to 3.7) |

The six scene cases were run again: same pins, same page heights, still no GSAP request at
390 px, under reduced motion, at 1440 by 700 and on `/en#events`. Switching language after
a headline was split shows the other language's headline. In Firefox the scene pins and
the headlines stay plain. Recordings are in
`docs/redesign/screenshots/home-motion/phase-3/`. Not tried in Safari.

### The Lenis trial, built 2026-12-13 (step 5 below)

**Decided 2026-12-13: the owner keeps it.** ADR 0008 allowed it as a trial to be kept or
removed at the closing pass; the decision is recorded in `design/motion.md`.

- **One module, one call site:** `components/home/patch-scene/smooth-scroll.ts`, called
  once from `patch-scene.tsx` when the page loads. Removing the trial is deleting that
  file, that call and the `lenis` dependency, and putting the home deferred limit back to
  55 KB.
- **Who gets it:** a mouse or trackpad (`pointer: fine`) with motion allowed, at any
  window width, whether or not the patch scene runs. Lenis is not downloaded on a phone,
  a touch tablet or under reduced motion.
- **It starts with the page.** The first build started it when GSAP arrived, about two
  screens above the mission list, as ADR 0008 then required; the owner found the change
  of scroll feel mid-page odd, and approved editing that line of the ADR in place. Lenis
  runs its own frame loop and the scene listens to it once GSAP is there.
- **Lenis's stylesheet is not imported.** Its rules cover a fixed page height, stopping
  the scroll, marked scroll areas and iframes; the home page uses none. The two scroll
  areas a visitor can meet (the menu panel, the timeline strip) are handled by Lenis's
  `allowNestedScroll` instead; that was not tried by hand, because the timeline strip
  does not render with today's content.
- Switching reduced motion on while the page is open stops Lenis along with the scene.
- **Enforcement changed:** the home deferred limit went from 55 to 60 KB: the measurement,
  57.3 KB, rounded up to the next 5 KB.

| | After the headlines | With Lenis |
| --- | --- | --- |
| First-load JS | 146.0 KB | 146.2 KB (limit 160) |
| Deferred | 51.1 KB | 57.3 KB (limit 60) |
| Largest Contentful Paint, median of five | 3.5 s | 3.5 s |

Checked by script on a production build at 1440 by 900 with Lenis running: Page Down,
Space, the arrow keys, End and Home scroll the page; a link to `#events` lands with the
Events section at the top of the screen; focusing a mission link shows it; the scene pins
and the page heights match the run without Lenis; the hero's dimming at a given scroll
position is the same with and without it. The `tests/events`, `tests/hero` and
`tests/home` suites pass. Recordings with Lenis are in
`docs/redesign/screenshots/home-motion/phase-4/`, without it in `phase-3/`; they are
scripted wheel steps, so the feel has to be judged with a real mouse and trackpad. Not
checked: find-in-page by hand, Safari, a real trackpad.

Order of work, one pull request each:

1. Baseline: record first-load size, deferred size and Largest Contentful Paint for home as
   it is, and read what pull request 60 changed in the shared shell.
2. The CSS list above. No library, no rule change.
3. The mission-patch sequence with GSAP: install it, add home to the lint zone, measure, set
   the home deferred limit in `budgets.json`, mark the row in `design/motion.md` as built.
   **Stop and show the owner a recording before going on.**
4. Headline text choreography, at most three headlines.
5. The Lenis trial, with a recording with and without it.

## Timeline, 2026-12-14

- **Content and the plain page are done** on `redesign/timeline-content`, waiting for
  review. Seven entries are in `content/timeline/`, taken from the all-missions poster and
  the missions already on the site. The page at `/en/timeline` and `/tr/zaman-cizelgesi`
  is live for the first time, and the home page's Timeline section now renders.
- **The team was founded in 2022 and first competed in 2024** (TEKNOFEST, ORIJIN-3C48).
  There was no competition in 2023; where this file or `DIRECTION.md` says otherwise, it
  is wrong.
- **Only the Galactic Summit date is on record to the day.** The other six sort by a
  guessed day inside the right year or season, and the page prints the year only. The
  list of guesses is in the pull request.
- With the strip rendering on home, a horizontal wheel inside it scrolls the strip and a
  vertical wheel scrolls the page while Lenis runs (checked by script at 1440 px).
- **The scroll sequence is built** on `redesign/timeline-sequence`, waiting for review, in
  `apps/web/app/[locale]/(timeline)/_signature/`. On a wide screen with motion allowed the
  page holds while scrolling down moves the strip into the past. Phones, reduced motion,
  a link to one entry and a window too short for the strip keep the plain page and
  download nothing. 43.9 KB deferred; the limit is now 45 KB. No Lenis on this route.
- The sequence reuses the approach of pull request 37 (check first, then download; move
  the list by its overflow). The owner closed that pull request on 2026-12-14; its branch is
  kept.

## Missions pages, started 2026-12-14

Branch `redesign/missions-pages`, cut from `feat/kocbasi-mission` (pull request 78 was
still open). Two pull requests are planned: the drawings and the mission pages, then the
archive and its scroll scene.

**Done: the measured reference and the four drawings (steps 1 and 2).** The owner approved
the drawings on 2026-12-14.

- `scripts/missions/measure.py` reads the CAD meshes (not in git) and writes
  `scripts/missions/data/<id>.measured.json`: length, body radius, nose profile, fin
  outline, and every large body's position along the axis.
- `scripts/missions/data/<id>.drawing.json` is written by hand: section joints, the parts
  with their names in both languages, and the livery. Stations are millimetres from the
  tail.
- `node scripts/missions/draw.mjs` builds `apps/web/public/missions/<id>/rocket.svg` (the
  outside, in its wrap) and `cutaway.svg` (internal parts as groups with `data-part`).
  Koçbaşı also gets `motor.svg`, the motor without its stand, for the true-scale line-up.
  The largest file is under 8 KB.

What the measuring found:

- The STEP files carry no part names: every product is named "0". Names come from the
  SolidWorks file names, the three design reports and the TANK poster.
- TANK's nose is a Von Kármán profile and ORIJIN-3C273's an LV-Haack, both 453 mm; the CAD
  matches what the poster and the report say. ORIJIN-3C48's is 200 mm.
- ORIJIN-3C273's CAD file has no payload: the bay between the avionics and the nose
  parachutes is empty. The drawing shows it as a dashed outline.
- ORIJIN-3C48 measures 2597.5 mm in the CAD; its design report says 2400 mm.
- Koçbaşı's CAD has no test stand. The stand in the drawing is from the figures in its
  design report (frame 500 by 390 mm, motor axis 468 mm above the floor).
- None of the reports states a flight or hot-fire result.

To confirm with the club president (the list sent to the owner at the checkpoint has the
detail): the colours of each nose cone and fin set, which of the two forward parachutes is
the drogue and which the payload's, whether TANK's April 2025 assembly is the rocket that
launched, the lower-body wrap of ORIJIN-3C48, and the missing ORIJIN-3C273 payload model.

**Done: the mission pages (step 3), first pull request.**

- `apps/web/components/missions/mission-detail.tsx` is the shared page: header (patch,
  name, year, competition, status), the drawing with the facts ledger, the cutaway with a
  numbered marker on each part, the mission's own section, its record, the missions on
  either side. A rocket lies across the page on wide screens and stands nose up on phones.
- Nothing on a mission page runs in the browser beyond the site shell: the drawings are
  server-rendered SVG, and the only motion is a CSS hover. The route keeps the default
  budget (0 KB of deferred animation code); first-load JavaScript measured 143.2 KB
  against 175 KB.
- `index.json` gained `accent`, `specs` and `drawing` (`design/content-model.md`). The
  generator checks every drawn part that names its CAD bodies against the measured file.
- The unique sections: TANK's planned flight and its reaction wheel, ORIJIN-3C273's six
  nose profiles, ORIJIN-3C48 as the first rocket, Koçbaşı's feed line from tank to nozzle.
  Every figure in them is a design or simulation value and says so.

Not checked: a real phone, a screen reader, Lighthouse. The team should read the Turkish.

**Done: the archive and the scroll scene (step 4), second pull request.** Branch
`redesign/missions-archive`, stacked on `redesign/missions-pages`.

- `apps/web/components/missions/mission-archive.tsx` is the page: the header with the TANK
  scene, one row per mission led by its patch, and the four at one scale. Koçbaşı is drawn
  at true size (213 mm against rockets of about three metres) with a five-times inset
  beside it, and says so.
- `apps/web/app/[locale]/(missions)/_assembly/assembly-scene.tsx` is the only client code.
  The server sends the rocket assembled in its wrap; the script takes it apart once, then
  the scroll puts it together over two pinned screens: internal parts, the body sections
  and fins, the wrap, the rocket standing up, the motor lighting. When the page moves
  again the rocket leaves upward as the list arrives.
- Below 48rem and under reduced motion there is no pin, no scene and no GSAP: the rocket
  stands assembled beside the three lines.
- The two section headlines arrive letter by letter (SplitText) while the scene runs, and
  by the CSS word reveal otherwise. Lenis runs through the home page's module
  (`components/home/patch-scene/smooth-scroll.ts`), which now has two callers.
- Deferred animation code measured 53.4 KB; the limit is 55 KB (`apps/web/budgets.json`,
  `design/motion.md`). First-load JavaScript measured 145.0 KB against 175 KB.
- `mission-facts.tsx` and `missions.module.css` are gone; the prose styles moved to
  `mission-page.module.css`.

Not checked: a real phone, a screen reader, Safari and Firefox, Lighthouse. The scene was
watched in Chrome at 1440 and 768 px wide, and its fallbacks at 375 px with a slowed CPU
and network and under reduced motion.

**Next:** the club president's answers (above), then results and photographs for each
mission once the team supplies them.

## Team and Alumni, 2026-12-24

On `feat/team-alumni`, waiting for review. Decided by the owner:

- **The navigation shows the team, not the alumni.** "Alumni" in the header and the phone menu
  became "Team" ("Ekip"). Alumni is linked from the footer and from the end of the Team page.
- **Team is an organisation tree that draws itself**, CSS and inline SVG only. **Alumni is one
  flat list**, name, LinkedIn link and mission patches. Who gets what is in
  `apps/web/components/people/README.md`.
- **Members carry the patches of earlier missions**, which is what the page has to say.
- **One CMS type, Person, replaced Alumni.** The shape and the reasons are in
  [design/content-model.md](../../design/content-model.md#people). ADR 0002 still holds as
  written: the consent rule and the exclusion from the snapshots now cover members too, so it
  needed no amendment.

Measured: 142.9 KB of first-load JavaScript on both pages, nothing deferred.

Still to do after the merge, in this order: the CMS deploy (Strapi drops the empty `alumni`
table and creates `people`), Public `find` on Person, the import. Until then both pages show
their empty state. The steps are in [the runbook](../ops/cms-runbook.md).

To be checked by the team: the English names of Koçbaşı's two sub-teams, and all the text in
`apps/web/components/people/copy.ts`. About calls Koçbaşı the "Hybrid Rocket Engine Team";
the Team page says "motor".

Not checked: Safari, Firefox, a real phone.

## Left over from the triage

- Pull requests 55, 56 and 43 are merged.
- Pull request 57 (the old hero) can be closed now that the new hero is in `main`.
- Pull request 37 (timeline) stays open until the Timeline page is rebuilt on top of it.
- The branch `docs/live-verification` can be deleted; ask the owner first.
- The team's original artwork is in the shared Drive folder "kuasar website", in a
  "website originals" folder inside each category.

## Decisions made so far

The first block was approved at Checkpoint 1. The second was decided by the owner on
2026-12-11; details in [DIRECTION.md](DIRECTION.md#decisions).

| Decision | Reason, in one line |
| --- | --- |
| Hero is a hand-written fragment shader, not three.js | One object, one camera; a few kilobytes instead of about 150 KB; home limits stay as they are |
| Display type: Anton for headlines, Michroma for labels | One from each logo; both cover Turkish; Orbitron covers neither |
| Ink is cream, base is indigo, fire is vermilion | Measured from the patches and posters |
| Missions becomes the third signature route | The brief's rocket assembly |
| Screenshots and `assets/` are ignored by git | Media stays out of git (ADR 0002) |
| Work is planned in `docs/redesign/`, not OpenSpec | Owner's instruction |

| Decided | |
| --- | --- |
| Missions stay in git; each mission page is individually designed | They rarely change, and the team wants them to differ |
| Patches are committed as site artwork | Follows from the above |
| "Since 2022" | Founded 2022, first competition 2023 |
| Footer mark is `dila-tasarım2.jpeg`; Summit logo is `galactic-summit-logo.png` | Owner |
| Koçbaşı is the fourth mission, not a platform project; the ram (`kocbası-sticker3.png`) is its patch, not a KUASAR mark | Club president, 2026-12-14. A rocket or a motor that goes to a competition is a mission |
| `docs/brief/` and `assets/` stay out of git | Owner |
| About text is written during the redesign; sponsor logos are placeholders | Owner |
| Social links supplied | In DIRECTION.md |

## Next

1. Phase 3 as listed in [DIRECTION.md](DIRECTION.md#plan), one branch and pull request per
   page.

## How to reproduce things

- **Run the site with content:** `node scripts/dev/mock-cms.mjs` in one terminal, then
  `STRAPI_URL=http://127.0.0.1:1338 npm run dev --workspace apps/web`. The mock serves
  invented talks, events, sponsors and projects. A production build against it fails on
  purpose.
- **Run the site as deployed:** set `STRAPI_URL` to the real CMS,
  `https://kuasar-cms-alvwp.ondigitalocean.app`. Its public API needs no token. On
  2026-12-12 it held twelve schedule events and one announcement and nothing else, so most
  home sections hide.
- **Without `STRAPI_URL`:** the CMS-backed pages return 404; home, About, Join and Missions
  render.
- **Site artwork:** `node scripts/brand/build-artwork.mjs <assets folder>` exports the
  patches and marks; `node scripts/brand/build-starfield.mjs` writes the starfield.
- **Hero stills:** `node scripts/brand/build-hero-stills.mjs http://localhost:3101` against
  a running production build. See `apps/web/components/hero/README.md`.
- **Hero tests:** `npm ci --prefix tests/hero`, install Chromium and Firefox for Playwright,
  then `npm --prefix tests/hero test`. This writes `test-results/`, which git and stylelint
  ignore.
- **Screenshots:** headless Chrome. It will not open a window narrower than 500 px, so the
  375 px shots load the page in a 375 px frame and crop. `--disable-gpu` turns WebGL off,
  which is how the no-WebGL fallback is checked.
- **Not loaded:** the organisation's prevention rules (the Zoe server refused the
  connection). The owner approved working without them for this session.
