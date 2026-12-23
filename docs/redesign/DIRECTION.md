# Redesign direction

- **Date:** 2026-12-09
- **Status:** proposed. The owner answered the open questions on 2026-12-11 (see
  [Decisions](#decisions)); the direction itself and the triage still wait for approval.
- **Read first:** [AUDIT.md](AUDIT.md) for what exists today and why it falls short.

## The idea in one paragraph

**A flight archive, read at night.** The site is laid out like a mission archive: large
condensed headlines in the wordmark's own style, small technical labels, thin rules, real
numbers. It sits on an indigo-black sky with a quiet static starfield. The interface itself is
almost monochrome, cream on near-black. **Colour comes from the team's own artwork**: the
mission patches, the Summit emblem, the photographs. One thing on the whole site puts on a
show: the black hole on the home page that becomes a quasar. Everything else is still until
you scroll or point at it.

Three rules follow from that and settle most design questions:

1. **The patches carry the colour.** If a section needs colour, it needs a patch or a
   photograph, not a gradient.
2. **One signature per page, at most.** Home has the quasar. Missions has the rocket
   assembly. Timeline has its scroll. No other page has a designed sequence.
3. **Fire means fire.** The red-orange appears only on launch, ignition, live or upcoming
   states, and the one primary action in view.

## Type

The brief asks for a display face "close to the KUASAR and Galactic Summit logos". Those two
logos are opposites: the KUASAR wordmark is heavy and condensed, the Summit lockup is wide and
squared. No single face is close to both, so the display layer has two cuts, one from each
logo, with separate jobs:

| Role | Face | Where it comes from | Used for |
| --- | --- | --- | --- |
| Headline | **Anton** | The wordmark's own style; the team's all-missions poster sets every heading in it | Large headings only, always uppercase, 40 px and up |
| Label | **Michroma** | The Summit '26 lockup's family (Microgramma/Eurostile, the lettering on real spaceflight hardware) | Short uppercase labels only: section numbers, mission designations, data captions. Never more than a few words, never below 11 px |
| Body | **Inter** | The brief; complete Turkish coverage | Everything else, including navigation and buttons |

Checked against Google Fonts' coverage data on 2026-12-09: Anton and Michroma both include
`ğ Ğ ş Ş İ ı`. Orbitron does not, which is why Turkish headings fall back to Inter today. With
this pairing **both locales use the same faces**, and the "set it in Inter if it contains ş"
rule in `design/brand.md` can be deleted.

Rules that come with it:

- **Uppercase is applied in CSS, never in the text.** `text-transform: uppercase` under
  `lang="tr"` turns `i` into `İ` and `ı` into `I` correctly. Uppercasing in JavaScript or in
  the content does not.
- **The wordmark stays artwork.** Where the logo appears it is the SVG. A heading that reads
  "KUASAR" in Anton is type, and is never used in place of the logo.
- Both display faces are one weight each. Emphasis comes from size and space, not from bold.

The specimen page with Turkish and English samples and the alternatives below was the
`/en/redesign-preview` route of the Phase 1 prototype. The route was removed when the
real home page replaced it; its screenshots are in `docs/redesign/screenshots/prototype/`.

**Alternatives considered**

- *Keep Orbitron.* Rejected: no Turkish coverage, matches neither logo, and at the light
  weight the site uses it reads as generic sci-fi.
- *One wide techno face for everything* (Michroma, Unbounded, Oxanium). Rejected for
  headings: wide faces need a lot of room, Turkish headings are long, and at 375 px a wide
  headline ends up small. Oxanium and Unbounded also read as gaming and crypto respectively,
  the look the brief rules out.
- *One condensed face for everything* (Anton, Big Shoulders Display, Saira Extra Condensed).
  Close. Rejected because condensed capitals at 11 px are hard to read, and the "space"
  character the brief asks for would be lost from the labels.
- *A monospace for labels* (JetBrains Mono, which the Summit ticket uses). A good second
  choice for the label role. Michroma is preferred because it ties to the Summit lockup.
- *Archivo with its width axis* (condensed to expanded in one file). Covers both proportions
  but has no space character; it reads as a newspaper.

## Colour

Every value below is taken from the team's artwork, measured, and then adjusted in lightness
only so that it works on a dark background. The method and the source hex values are in the
table, so the next person can check them.

| Token | Value | Hex (approx.) | Taken from |
| --- | --- | --- | --- |
| `canvas` | `oklch(0.118 0.028 287)` | `#05040f` | The night sky of the ORIJIN-3C48 patch (`#050223`, hue 278), darkened |
| `surface` | `oklch(0.157 0.038 281)` | `#0a0a1c` | Same hue, one step up |
| `surface-raised` (graphite) | `oklch(0.196 0.022 280)` | `#13141f` | Same hue, chroma lowered: the brief's graphite |
| `surface-inset` (smoke) | `oklch(0.244 0.029 278)` | `#1d1f2e` | |
| `border` | `oklch(0.315 0.036 278)` | `#2d3044` | |
| `border-strong` | `oklch(0.416 0.039 279)` | `#474a61` | |
| `ink` (headings) | `oklch(0.940 0.022 81)` | `#f3eadb` | The cream of the ORIJIN-3C273 patch (`#f3e4d1`) and the Summit ticket (`#f1eac7`) |
| `ink-body` | `oklch(0.871 0.012 85)` | `#d8d4cc` | Same cream, quieter |
| `ink-muted` | `oklch(0.705 0.017 294)` | `#a09eaa` | |
| `ink-faint` | `oklch(0.544 0.023 289)` | `#6f6e7d` | Not for text a visitor must read |
| `orbit-400` (orbital blue) | `oklch(0.725 0.118 274)` | `#8fa0f0` | The sky blues of the Summit artwork (`#6e7bb1`, `#4a599a`, hue 272) |
| `orbit-500` | `oklch(0.627 0.147 274)` | `#6d7fe0` | |
| `nebula-400` (purple) | `oklch(0.709 0.146 308)` | `#bb86e6` | The purple wrap of the ORIJIN-3C273 rocket (`#67009e`, hue 307), lightened |
| `nebula-500` | `oklch(0.589 0.194 306)` | `#9a55d6` | |
| `nebula-700` | `oklch(0.406 0.209 307)` | `#67009e` | The wrap colour itself; fills and depth only |
| `fire` (state-live, cta) | `oklch(0.659 0.194 37)` | `#f05a2b` | The vermilion of the KUASAR sticker (`#ca3d33`, hue 28) and the TANK patch orange (hue 48), between the two |
| `fire-hover` | `oklch(0.718 0.163 40)` | `#f77b4f` | |
| `summit-gold` | `oklch(0.811 0.153 82)` | `#f2b632` | The stars of the Summit emblem. Summit pages only |

Contrast on `canvas`, measured: `ink` 17.1, `ink-body` 13.8, `ink-muted` 7.7, `orbit-400` 8.2,
`nebula-400` 7.4, `fire` 6.0, `ink-faint` 4.1 (below AA for body text, which is why it is
not for reading). Text on a `fire` button is `canvas`, 6.0.

What changes from the invented palette, and why it matters:

- **Ink turns from cold white to cream.** This is the single biggest change in feel. Every
  patch and poster the team has made uses cream or sand lettering.
- **The base moves from blue-grey (hue 265) to indigo (hue 280 to 287)** and gets darker.
- **Orbital blue moves from cyan-blue (hue 240) to periwinkle (hue 274)**, the blue of the
  team's skies.
- **Fire moves from yellow-orange (hue 45) to vermilion (hue 37).** The team's own fire is
  redder than the placeholder.

Token names stay as they are in `design/tokens.md`, so components keep working; the values
change. The Summit `accentToken` enum in the CMS (`aurora`, `ion`, `violet`, `ember`) keeps
its four names, because renaming one is a CMS data migration. `summit-gold` is added as a
fixed part of the Summit sub-brand, not as an editor choice.

**Use**

- Purple and orbital blue: links, focus rings, the current item, thin rules, the event-type
  dots on the calendar, depth inside the hero. Never a large fill, never a gradient wash.
- Fire: as rule 3 above. The reviewer's test in `design/tokens.md` stays.
- No glow, with one exception: the quasar is a light source, so it glows. Nothing else does.

**Alternatives considered**

- *Keep the invented palette.* Rejected: it was a placeholder and says so.
- *Use the patch colours directly as the interface palette* (olive, burgundy, teal, purple,
  orange together). Rejected: four patches by four designers do not make one palette, and the
  interface would compete with the patches instead of showing them.
- *The Interstellar look for the hero*: an orange-gold disk, as in the reference slide in
  `assets/random.pdf`. Rejected for colour only: it would make the largest thing on the site
  orange, and orange is reserved. The quasar is white-hot at the centre, blue through violet
  outward. That also happens to be what quasars look like.

## Layout system

- **One container.** Content width `min(100% - 2 × gutter, 80rem)`. Gutter 1.25 rem on
  phones, 2 rem on tablets, 4 rem on desktop. Every page uses it. Full-bleed is allowed only
  for the hero, the Summit banner and photographs.
- **A 12-column grid** on desktop, 4 on phones. Text columns never exceed 68 characters.
- **The section header is a fixed pattern**, used everywhere:

  ```
  02 — MISSIONS                          (label face, small, muted)
  ─────────────────────────────────────  (one hairline)
  FLIGHT ARCHIVE                         (headline face, very large)
  Short lede in Inter, two lines at most.
  ```

  The number is the section's position on the page, like a document. This one pattern
  replaces the five different page headers on the site today.
- **Rows before cards.** Lists of things with data (missions, talks, announcements,
  resources, alumni) are ledger rows: image or patch on the left, name large, facts in
  aligned columns, one link on the right. Cards are kept for the few places where items are
  equal and have no data (sub-teams).
- **Vertical rhythm:** 6 rem between sections on phones, 10 rem on desktop (the existing
  tokens). Space, not borders, separates sections.
- **Depth without glow:** surfaces step up in lightness; the starfield sits behind everything
  at low contrast; technical line drawings, in the style of the "Actually, it is rocket
  science" sticker, appear as faint background detail in two or three places.
- **Navigation.** (Changed 2026-12-24: Team takes the place of Alumni, in the row with the
  others, and Alumni moves to the footer.) Desktop: wordmark left; About, Schedule, Galactic Summit, Missions, Events,
  Projects in the middle; Alumni set apart as a quieter link; Join Us as the one filled
  button; TR / EN at the far right. News and Resources move to the footer and to the home
  page. Phones: wordmark, TR / EN and a menu button; the menu opens as a full-screen sheet.
  The header on a phone goes from about 460 px tall to 56 px.
- **Footer.** Large: the wordmark, the subtitle, contact, social links (YouTube, Instagram,
  LinkedIn, Spotify), the full page list, the KUASAR mark (a team member's drawing; the
  Koçbaşı ram stood here until it turned out to be the Koçbaşı mission's own logo).
- **Background.** A static starfield, generated once as a small SVG tile (a few kilobytes),
  fixed behind the page at low opacity. Stars do not twinkle or move.

**Missions as an archive.** Each mission is one wide row: the patch at 160 to 220 px, the
designation in the headline face (`ORIJIN-3C273`), then a line of facts in the label face
(`2025 · SPACEPORT AMERICA CUP · FLOWN · 3,365 M`), then "Mission details →". Rows are
separated by hairlines and ordered newest first. The patches are the only colour on the page.
A fifth mission is one more row; nothing in the archive layout changes.

**Mission pages are individual.** The archive row is data. The page behind it is built for that
mission: its own colours taken from its patch and its rocket's wrap, its own layout where the
story needs one. All mission pages share the header, the facts table, the type and the
gallery, so they read as one archive. A new mission each year is expected to take some
development; that is the team's choice, and it is the one place where "content is data" is
relaxed on purpose.

**Galactic Summit as a sub-brand.** Same grid, type and buttons, but its sections sit on the
Summit's own deep blue with the gold accent and the Summit emblem. It should feel like a
different room in the same building.

## Motion

The brief's three levels are kept. What changes is that level 1 and level 2 now exist.

### Level 1: signature

| Where | What | How |
| --- | --- | --- |
| Home | A black hole turns slowly in a star field. Matter spirals in, the disk brightens from the outside inward, and two jets switch on: a quasar. About five seconds, once. It then keeps turning slowly | A single fragment shader on a `<canvas>`, written by hand. **No library** |
| Missions | The rocket, in parts, assembles as you scroll; labels PROPULSION, AVIONICS, STRUCTURES, SOFTWARE; three short lines of text; the engine lights and the rocket leaves upward into the archive below | Inline SVG, GSAP with ScrollTrigger. Desktop pins the section; phones get a shorter unpinned version |
| Timeline | Vertical scroll moves the timeline sideways, present to past | GSAP with ScrollTrigger, built on PR #37 |

**Why a shader and not three.js.** The quasar is one object seen from one camera: light bent
around a black hole, a disk, two jets. That is a few hundred lines of shader code drawing on
one rectangle. three.js would add about 150 KB to draw that same rectangle. The hand-written
version is a few kilobytes, so it fits the existing 45 KB limit and **the home page limits do
not need to change**. three.js stays allowed; nothing here needs it.

**The static image shows first.** The hero's first paint is a still image of the finished
quasar (rendered from the same shader, compressed, in `apps/web/public/`). The canvas fades in
over it only after the page is interactive, the hero is on screen and the tab is visible. A
visitor with JavaScript off, WebGL unavailable, data saver on, or reduced motion requested
keeps the still. Reduced motion is the still image, not a shorter animation.

**Phones.** The same shader at a lower internal resolution and with fewer steps per pixel.
If a frame takes too long the canvas is removed and the still stays.

**Measured on the prototype** (2026-12-09, production build, branch `redesign/direction`):

| What | Measured | Limit |
| --- | --- | --- |
| Hero code, downloaded only when motion will play | 3.9 KB gzipped (8.7 KB raw) | 45 KB |
| First-load JavaScript of the preview route | 138.9 KB | 160 KB on home (home today: 143.6 KB) |
| Still image, black hole alone (1920 × 1200 WebP) | 7.2 KB | |
| Still image, finished quasar (1920 × 1200 WebP) | 15.8 KB | |
| One mission patch (480 px WebP) | 20 to 33 KB | |
| Frame rate, 1280 × 800 internal resolution | 120 frames a second on the development Mac | |

Checked: with reduced motion requested the canvas never starts and the finished still is
shown; with WebGL unavailable the page falls back to the same still; typecheck, lint,
stylelint, the reduced-motion and locale checks, the build and the budget check pass.

Not checked yet: a real phone, a throttled connection, Lighthouse. The frame-rate guard in
the engine (lower the resolution once, then give up and show the still) is written but has
only been exercised on a fast machine. The prototype's fallback still is one size and is
framed slightly differently from the live canvas; Phase 2 renders one per breakpoint.

### Level 2: sections

One reveal as a section enters the view: fade in and rise about 24 px, 600 ms, the existing
`--ease-out`. Children may follow in sequence, three at most. One light parallax is allowed per
page (a photograph, or a patch). Built in CSS with scroll-driven animations where the browser
has them and an IntersectionObserver otherwise. The `Reveal` component already does this and
is simply not used yet. No library.

### Level 3: micro

CSS only, 150 to 200 ms, 300 ms at most: the arrow in a text link moves 2 px, a button fill
lightens, a patch tilts a few degrees and lifts under the pointer, focus rings.

### References, and what is taken from each

The brief names these. They were not re-visited in this session; what is listed is what the
brief says the team values in each, turned into a rule.

- **Apple** (scroll storytelling, whitespace): one idea per screen; the Missions assembly
  advances with the scroll and never plays by itself.
- **Hyer Aviation** (aviation feel, big type): headlines large enough to be the layout.
- **Factory, Resend** (dark, minimal surfaces): depth from surface lightness and hairlines;
  no shadows, no glow.
- **11x** (people photos): Stellar Talk speakers as large portraits, cropped tight, with the
  name set large beside them.

Added by this proposal:

- **The 1975 NASA Graphics Standards Manual**: a strict grid, numbered sections, tables of
  facts. The source of the "archive" feel.
- **Mission patch walls and launch-provider mission lists**: missions shown as a list of
  insignia with facts, newest first.
- **The team's own "Actually, it is rocket science" sticker**: white technical drawings on
  black, for background detail.

## Changes to repository rules

The GSAP scope in this table was widened on 2026-12-13 by
[ADR 0008](../adr/0008-motion-library-scope.md): any route with a designed sequence, not a
fixed list. The table is left as it was proposed.

Each row becomes part of a new ADR in Phase 2. Old ADRs are marked superseded and left in
place; none is rewritten.

| Rule today | Proposed | Why |
| --- | --- | --- |
| Signature animation on two routes: home, timeline | Three: home, **missions**, timeline. A fourth still needs an ADR | The brief's Missions animation |
| GSAP importable only from those two routes | Same rule, three routes. The lint path for timeline is also corrected; it never matched the real folder | |
| Deferred animation code at most 45 KB on signature routes, 0 elsewhere | Home stays **45 KB** (the hero uses no library). Missions and timeline: **50 KB** | Measured on PR #37: GSAP 26.9 KB plus ScrollTrigger 17.1 KB is 44.0 KB before any code of our own. To be re-measured and written into the ADR when built |
| First-load JavaScript: home 160 KB, others 175 KB | Unchanged | Most visitors are on phones |
| Interface motion at most 300 ms | Unchanged for level 3. Level 2 reveal token goes from 450 ms to 600 ms | A 450 ms rise over 24 px reads as a twitch at section size |
| Only `transform` and `opacity` may transition or animate | Add colour properties (`color`, `background-color`, `border-color`, `fill`, `stroke`, `outline-color`, `text-decoration-color`), `clip-path` and `stroke-dashoffset` | None of them triggers layout. `design/tokens.md` already says hover colour changes are fine, but the lint rule forbids them |
| Durations must be tokens | Unchanged | |
| Reduced-motion path required; GSAP cleanup required | Unchanged. A matching check is added for the canvas hero: it must not start under reduced motion | |
| Display face Orbitron, with an Inter fallback rule for Turkish | Anton and Michroma; fallback rule deleted | Above |
| Palette marked `ASSUMPTION:` | Real values; the `ASSUMPTION:` line is removed | Above |
| Media never in git | Unchanged for CMS content and photographs. A named exception for **site artwork**: files that are part of the design, each under 150 KB, in `apps/web/public/`. Today that is the wordmark; it adds the hero still, the starfield tile, the Summit lockup, the footer's KUASAR mark, the social icons, and one patch per mission | They ship with the code and change only when the design changes |
| Home section order locked by `tests/home/composition.test.mjs` | Test updated to the new order | |
| ADR 0004 lists Lighthouse and axe-core as checks | Add both as real Tier B jobs on home and one detail page | They were specified and never built |

Kept exactly as they are: static generation, no CMS fetch on a page view, client-side time
state, content as data, both locales in every change, no third-party embeds, the three button
types, one primary action per view.

## Workflow from now on

OpenSpec is no longer used. Proposal for how the docs should say so:

- **`CLAUDE.md`**
  - Delete the "OpenSpec workflow" section and the `openspec list` instructions.
  - Authority becomes: (1) `docs/adr/`, (2) `design/`, (3) `docs/principles.md`.
  - Add one line: "`openspec/` is history. Do not add to it."
  - New "How work moves" section, three lines: branch, small pull request with the template
    filled in, one review and green checks. A change that contradicts an ADR starts with a
    new ADR.
- **`docs/principles.md`** (new, one page): the short list of non-negotiable rules that lives
  in `openspec/config.yaml` today, each with a pointer to the ADR that argues it. This gives
  the rules a home that is not inside a tool we stopped using.
- **`openspec/config.yaml`**: a comment at the top: frozen on the date of the change, no
  longer the authority, rules moved to `docs/principles.md`. Contents left as they are.
- **`openspec/README.md`** (new, short): what the folder is, why it is kept (code comments
  and CI comments point into it), and that the 24 unarchived changes were left where they
  were on purpose.
- **`docs/workflow.html`**: rewrite section 04 ("The loop") as the pull-request loop; remove
  sections 05 to 08 (OpenSpec commands and proposals); keep and ratify the conventions in
  section 15; fix the statements that are no longer true (AUDIT section 8).
- **`docs/agent-skills.html`**: remove the OpenSpec suite; reverse the ruling that made
  OpenSpec own planning; add the three.js skills with a note that the site does not use
  three.js and why; correct the GSAP scope to three routes.
- **`docs/task-assignments.html`, `docs/openspec-practical-examples.html`**: a banner at the
  top of each, "Historical: describes how the site was first built in 2026", and no other
  change.
- **`README.md`, `docs/HANDOVER.md`, `.github/PULL_REQUEST_TEMPLATE.md`**: replace the
  OpenSpec mentions; fix the stale statements.
- **Branch names**: `redesign/<page>` while the redesign runs; afterwards `feat/`, `fix/`,
  `docs/`, `content/`, `chore/`, which is what the history already uses.
- **`docs/redesign/`** stays after the redesign as the record of why the site looks the way
  it does.

## Plan

### Phase 2: foundation and home (after Checkpoint 1)

1. **Foundation pull request.** New ADRs (motion and budgets; design system and site
   artwork), `design/` updated to match, workflow docs, tokens, fonts, the container and
   section header, buttons, the header with its phone menu, the footer with the social links, the
   starfield. Includes the `chore/ignore-agent-tooling` commit.
2. **Triage rows**, as marked by the owner.
3. **Home pull request.** The signature hero and every home section in the brief's order:
   Mission and Vision; Schedule (the next few events); the Galactic Summit banner; Missions
   (the latest patches); Events (latest talk, latest night); Projects; Timeline (the native
   strip); Connect.

### Phase 3: the other pages, one pull request each, in this order

| # | Page | Includes | Why this position |
| --- | --- | --- | --- |
| 1 | Missions | Archive rows, the assembly animation, and an individually designed page for each of ORIJIN-3C48, ORIJIN-3C273 and TANK, with content from the posters | The patches are the strongest material; proves the archive pattern |
| 2 | Galactic Summit | Index of all summits with emblem and summary, a page per year, the sub-brand (fix 10) | Sponsors land here |
| 3 | Events | Stellar Talks as portraits, Nebula Nights, optional hover video | Most real content today |
| 4 | Schedule | Calendar with the legend at its right, restyled agenda | |
| 5 | News | List, detail pages (fixes 1 and 2) | |
| 6 | About and Join | Mission and Vision, the team's story since 2022, how it works, sub-teams. The text is written here in both languages for the team to edit (fix 5) | |
| 7 | Projects and Resources | Restyle of PR #56; the new Resources page (fixes 7 and 8) | |
| 8 | Timeline | First entries from the all-missions poster; the scroll version built on PR #37 | Needs content first |
| 9 | Team and Alumni | Changed 2026-12-24: the current team as an organisation tree, and the alumni as one flat list behind it | The Alumni page was empty; the team wanted to show who it is now |
| 10 | Closing | Error and notice pages, sponsors strip (built, hidden until logos are cleared), accessibility and speed pass, final doc update | |

## Decisions

Answered by the owner on 2026-12-11.

| # | Question | Decision |
| --- | --- | --- |
| 1 | Type pairing | **Open.** See the note below |
| 2 | Where missions and their patches live | **In git.** Missions do not change often, and each one should look a little different, so a new mission is expected to need some development each year. Patches are committed as site artwork next to the mission's data |
| 3 | Founding year | **2022.** The first year was research, preparation, forming the team and gathering materials; the first competition was in 2023. The site says "Since 2022" |
| 4 | Official marks | Footer mark: `dila-tasarım2.jpeg` (a team member's drawing for KUASAR). Galactic Summit: `galactic-summit-logo.png` (the KU Galactic Summit '26 lockup). `kocbası-sticker3.png` (the angular ram with the flame) was first taken for a KUASAR mark; it is Koçbaşı's logo and is that mission's patch (corrected 2026-12-14) |
| 5 | The brief PDFs | Stay out of git |
| 6 | `assets/random.pdf` | A look reference only; nothing from it is shipped |
| 7 | Galactic Summit 2027 | No date yet. The home banner and Summit page show 2026 as a past event until a 2027 entry exists |

Also settled:

- `MISSION TANK.png` is the original patch; there is no larger file.
- Sponsor logos are placeholders for now.
- The About text is written as part of the redesign, in both languages, for the team to edit.
- Social links: YouTube `https://www.youtube.com/@kuasar_rocket`, Instagram
  `https://www.instagram.com/kuasarocket/`, LinkedIn
  `https://www.linkedin.com/company/kuasar-koc-university-space-rocketry/`, Spotify
  `https://open.spotify.com/user/31u5rwldmh5rw2j3hvzjuaytqjcm`. Tracking parameters are
  removed from the addresses.

**On the type pairing (question from the owner: is it a proven pairing?).** The structure is
proven: a heavy condensed display face for headlines, a small wide or monospaced face for
labels, and a neutral sans for body is a long-standing pattern in editorial, motorsport,
aerospace and poster design. This specific pair, Anton with Michroma, was not taken from a
published pairing list or a known site. It was chosen because each face matches one of the
team's two logos and both cover Turkish. That is a judgement, not a citation. The specimen on
the prototype shows it next to four alternatives.

## Still open

- Approval of the direction and of the type pairing.
- A mark for each row of the triage in [AUDIT.md](AUDIT.md#6-unfinished-work-triage).
- Not seen yet: the two design drafts (`dila-tasarım1.jpeg`, `dila-tasarım2.jpeg`), which
  macOS would not open.
