# Redesign audit

- **Date:** 2026-12-09
- **Scope:** what the design brief asks for, what the site does today, what unfinished work
  exists, and which repository rules stand between the two.
- **Next:** [DIRECTION.md](DIRECTION.md) proposes what to do about it.
  [PROGRESS.md](PROGRESS.md) tracks where the work is.

Nothing in this document changes the site. It is the "before" picture.

## 1. Sources

In order of authority for the redesign:

1. `docs/brief/final guideline.pdf`: the design brief the team agreed on (Turkish, 5 pages).
   Page 5 lost its heading; it describes the Missions scroll animation.
2. `docs/brief/website düzenlenecekler.pdf`: the team's list of 10 fixes and additions.
3. The redesign request from the project owner (2026-12-09).
4. Repository docs: `CLAUDE.md`, `docs/adr/`, `design/`, `openspec/config.yaml`.

`docs/brief/` and `assets/` are not in git. See section 5 and
[DIRECTION.md](DIRECTION.md#open-decisions) for what to do about that.

## 2. The site today

Screenshots of every page of the deployed site (`kuasar-site.vercel.app`), both locales, at
375 px and 1440 px, are in `docs/redesign/screenshots/before/` (not committed; regenerate with
the command in [PROGRESS.md](PROGRESS.md)).

| Page | What a visitor sees | Main problems |
| --- | --- | --- |
| Home | The wordmark, the subtitle, two small buttons, then a list of Stellar Talks. Nothing else | No quasar. Six of the brief's nine sections are missing. At 1440 px everything hugs the left third of the screen |
| About | An Orbitron headline, two paragraphs, one form card | Placeholder copy (fix 5). Reads like a template |
| Join | Headline, four sub-team boxes, one form card | Four identical boxes; nothing says "rocketry" |
| Galactic Summit | A banner image, then a small panel with date, place and Register | No purpose, speakers, programme, sponsors, photos or archive. Register is active although the brief says it is not yet |
| Events | Stellar Talks as a list with square thumbnails | No large portraits. A stock avatar stands in for a missing speaker. No Nebula Nights |
| Schedule | A month grid and an agenda list | Works. Legend is above the grid, not to its right. Visually plain |
| Missions | "No missions have been published yet." | Zero missions exist. The patches, the site's best material, are not on the site at all |
| News | One Turkish announcement; English is empty | No detail page (fix 2). Excerpt shows the placeholder "Dil: Tr" |
| Alumni | "No alumni are listed yet." | Empty |
| Timeline | 404 | Zero entries exist |
| Projects, Resources | No page | Fix 7 and fix 8 |

Problems that repeat on every page:

- **Mobile navigation fills the first screen.** Eight links are stacked in the header with no
  menu button, about 460 px tall at 375 px wide. A phone visitor sees the wordmark and a list
  of links, and nothing of the page.
- **No shared layout.** Each page picks its own content width and left edge (Events starts at
  20 px, News is a narrow centred column, About starts at 100 px).
- **The display face is thin Orbitron**, which reads as generic sci-fi, and the Turkish half
  of the site cannot use it: Orbitron has no `ğ ş İ`, so Turkish headings fall back to Inter.
  The two locales look like two different sites.
- **The palette is the invented one** (`design/tokens.md`, the `ASSUMPTION:` line). It is a
  cold blue-grey that matches none of the team's own artwork.
- **No starfield, no texture, no depth** (fix 3). Flat near-black with thin grey borders.
- **No footer content.** Wordmark and one line; no social links (fix 9), no contact.
- **No motion at all** beyond button hovers. `Reveal` exists in `components/ui` but no page
  uses it. GSAP is not installed.

## 3. The brief, section by section

| Brief | Asks for | Exists today | Gap |
| --- | --- | --- | --- |
| §1 Section order | Home scrolls through: Hero, Mission/Vision, Schedule, Galactic Summit, Missions, Events, Additional projects, Timeline, Connect | Hero, then Events | 7 sections missing from home |
| §2 Hero | Navy-to-black space; a black hole rotates and becomes a quasar, centre-right; large bold KUASAR left, subtitle beneath; optional small ram logo | Static wordmark and subtitle | The signature does not exist. PR #57 adds a flat SVG version (section 6) |
| §3 Mission/Vision | "Why and how do we work?" block, "Since 2022 · Koç University", the three words merak · mühendislik · bilim, a headline and a sub-line (both given) | About page with different copy | Not built as specified. Note: the brief says 2022, a team poster says October 2023. Needs a ruling |
| Schedule | Calendar with colour-coded event types; legend to the right of the calendar | Calendar, legend above | Layout and colour |
| Galactic Summit | A differently coloured banner on home with date "7 Kasım 2026" and place "SGKM"; a detail page in the order Save the Date, purpose, speakers, programme, sponsors, past photos, contact; CTAs "Register" (inactive for now) and "Become a Partner" (opens the sponsorship PDF); yearly updates as data; past summits as an archive | A detail page with a banner and a panel | No home banner, no archive, most sections empty. The CMS type already has every field |
| §4 Missions | Patches as the visual language; a NASA mission archive, not cards; patch, name, year, type, status, "Mission Details"; detail with team, goal, technical summary, results, gallery; new mission is data only | Code exists; zero content | Patches unused. Layout is a card grid |
| Page 5 | Missions scroll animation: a rocket in parts assembles as you scroll, labels PROPULSION, AVIONICS, STRUCTURES, SOFTWARE, short messages, the engine ignites and the rocket leaves upward into the next section | Nothing | Not built. The motion policy forbids it (section 7) |
| §5 Events | Stellar Talks with large speaker portraits, number/date, insight, watch/read link; optional short hover video; Nebula Nights as a cinematic photo layout; archive open to growth | List with small thumbnails | Portrait treatment, Nebula Nights, hover video |
| §6 Additional projects | (heading only) | Nothing | PR #56 adds the page |
| §7 Timeline | Every year's events, competitions and projects; scrolls right from present to past | Code exists; zero content; 404 | Content, and the scroll-linked version (PR #37) |
| §8 Contact | (heading only) | A Google Form link | Footer and Connect section |
| §9 Visual language | Navy, near-black, graphite; purple and orbital blue for emphasis and depth; orange only for launch, live/upcoming, key CTAs; no glow everywhere; whitespace | Structure follows this; the colours are invented | Re-derive from the assets |
| §10 Fonts | Two layers: a space/tech display face close to the KUASAR and Galactic Summit logos, and Inter for body. Display only for large headings and short labels | Orbitron and Inter | Orbitron fails Turkish and matches neither logo |
| §11 Navbar | About, Schedule, Galactic Summit, Missions, Events, Projects, Alumni, Join Us; Alumni styled apart; contact and social strong in the footer | Eight links (News instead of Projects); Alumni not distinct; empty footer | Navbar and footer |
| §12 Buttons | Three types only: primary, secondary outline, text link with arrow; minimal hover | `ActionLink` has the three | Restyle only |
| §13 Animation | Three levels: one signature, calm section reveals, micro-interactions; lighter on mobile; a reduced-motion alternative | Level 3 only | Levels 1 and 2 |
| §14 Data-driven | Missions, talks, nights, alumni, sponsors, summit are data | True in code for all of them | Keep. Sponsors have a type but no page |

## 4. The fix list

| # | Item | State today | Plan |
| --- | --- | --- | --- |
| 1 | News card with a cover image lays out badly | Fixed in PR #50 (merged); the list is still a narrow plain column | Covered by the News redesign |
| 2 | Clicking an announcement should open its own page | Not built; left open in the `announcements` change | Build detail routes |
| 3 | Background: black with white stars, easy on the eyes | Flat | Site-wide static starfield |
| 4 | Opening animation: quasar formation | Not built | The signature hero |
| 5 | About text, in both languages | Placeholder; waits on a teammate | Build the layout with clearly marked placeholder copy |
| 6 | Missions page animation | Not built | Rocket assembly on the Missions page |
| 7 | Project Platform page | PR #56, approved, not merged | Merge, then restyle |
| 8 | Documents / trainings page with PDFs | CMS type merged (PR #53); no page | Build the page |
| 9 | Social icons with links (YouTube, Instagram, LinkedIn, Spotify) | None | Footer; links wait on teammates, so placeholders |
| 10 | Summit page lists every summit with a summary and its logo; each year opens its own page | One page for the current year | Summit index and per-year pages |

## 5. Assets

Every file in `assets/` was opened except two (see the note below the table).

| File | What it is | Intended use |
| --- | --- | --- |
| `MISSION ORIJIN-3C48.png` (3375 px) | Patch: the campus clock tower, a rocket, deep indigo night | Mission patch. Source of the base navy |
| `MISSION ORIJIN-3C273.png` (3375 px) | Patch: a campus building, a rocket lifting off, "2025", dusk purple and cream | Mission patch. Source of the cream ink and the purple |
| `MISSION TANK.png` (720 px) | Patch: olive and near-black, an orange-nosed rocket | Mission patch. Source of the fire colour. Only 720 px; ask for the original |
| `rethink-food-challenge.png` | Patch for the Rethink Food Challenge (space food systems), 2024-25 | A non-rocket project: Projects page, Timeline |
| `mission *-outer-*.png` (5 files) | Printed wraps for the rocket bodies: sponsor logos, supporter names, the wordmark set vertically, checker and flame patterns | Reference for the rocket drawing in the Missions animation, and a list of sponsors. Not shown as-is: they carry sponsor logos and private names |
| `mission ORIJIN-3C273-poster.pdf`, `-3C48-poster.pdf`, `TANK-poster.pdf` (48 MB) | Technical posters: system breakdown, flight profile, figures, team lists | Source of facts for mission pages (apogee, motor, sub-systems) and of the part breakdown for the assembly animation. Could be offered as a download per mission |
| `KUASAR-ALL-MISSIONS-POSTER.pdf` | A timeline poster, 2023 to 2026: what the team did each year | Source of Timeline entries and of the missions list. Set in Anton, the wordmark's own style |
| `kuasar-sticker1.png` | Red roundel: a launch plume and KUASAR | Brand reference: vermilion red and cream |
| `kuasar-sticker2.png` | "Actually, it is rocket science": white technical drawings on black | Brand reference: the blueprint line language |
| `kocbası-sticker1-3.png` | Three "Koçbaşı" (ram's head) marks in Koç burgundy | The brief's "small ram logo". Which of the three is the official one is unknown |
| `galactic-summit-logo.png`, `galactic summit sunum.png` | The KU Galactic Summit '26 lockup (clock tower, telescope dish), black on white, and white on a star field | Summit page and home banner |
| `galactic summit logos/1-4.png` | Four variants of an arched "Galactic Summit 2026" emblem (line, colour, with and without Koç University) | Summit index icon (fix 10). Which variant is current is unknown |
| `galactic-summit-ticket.pdf` | Ticket art: "KUASAR GALACTIC SUMMIT, 07/11/2026 09:30, Koç University SGKM Conference Hall". Page 3 is an unrelated Canva template | Summit page reference: type and tone |
| `random.pdf` | One Canva slide: a photographic black hole with an accretion disk | A reference for the hero's look. Its image source and licence are unknown, so it is used as reference only, never shipped |
| `dila-tasarım1.jpeg`, `dila-tasarım2.jpeg` | A teammate's design drafts | **Could not be opened.** macOS refuses to read these two files (`Operation not permitted`). They need to be re-saved or re-copied into `assets/` |

What the assets say about the brand, which the repository docs did not know:

- **The wordmark is a heavy condensed sans** with the two A's drawn as rockets. The team's own
  poster sets every heading in Anton, the same style.
- **The Galactic Summit '26 lockup is a wide squared techno face**, the Microgramma/Eurostile
  family that real spaceflight hardware is labelled in.
- **The team's colours are warm**: cream and sand lettering, vermilion red, burnt orange,
  against indigo night skies. Not the cold blue-grey the site uses now.
- **Fonts found in the team's PDFs:** Anton (all-missions poster), Bernoru Black Expanded and
  JetBrains Mono (summit ticket).

## 6. Unfinished work: triage

58 remote branches exist. 49 are already merged into `main` and need no action. The rest:

| Item | What it is | State | Fits the new direction? | Recommendation |
| --- | --- | --- | --- | --- |
| **PR #57** `change/hero-signature` (draft) | A flat SVG quasar (three ellipses, two jets) with a 4 s GSAP rotate-and-fade on desktop | Tier A green; its own browser check fails 8 of 36 cases; 6 of 14 tasks open; no human review; author says do not merge | No. The brief asks for a black hole forming into a quasar; this is a stylised icon. Its own design notes list "may not meet the visual ambition" as the risk | **Rebuild.** Replace with the shader hero in [DIRECTION.md](DIRECTION.md). Reuse its launcher logic (start only when visible, on desktop, without reduced motion). Close the PR once the new hero is merged |
| **PR #37** `change/timeline-signature` (draft) | Desktop scroll storytelling for the Timeline: the section pins and vertical scroll moves the track sideways (GSAP ScrollTrigger) | 62 commits behind `main`; Tier A fails (46.1 KB against the 45 KB cap); 4 of 8 tasks open; author asks for a manager decision | Yes in technique. It cannot run today: it needs at least two entries and there are none | **Finish, later.** Rebuild on top of it when the Timeline page is redesigned (Phase 3). Leave the draft open until then |
| **PR #56** `change/project-platform-page` | The Project Platform page (`/en/projects`, `/tr/projeler`), nav entry, data layer | Approved; CI green; up to date with `main`; waits only on a visual review | Yes. This is fix 7. The look will be redone with every other page | **Merge as is**, then restyle in Phase 3 |
| **PR #55** `docs/archive-resources-cms` | Archives the `resources-cms` OpenSpec change | Approved; CI green; docs only | Neutral | **Merge as is** |
| **PR #43** `docs/cms-deploy-digest-live-verification` | Records two production checks for `cms-deploy-digest` | CI green; no review yet; docs only | Neutral | **Merge as is** (needs one approval) |
| `chore/ignore-agent-tooling` (no PR) | Four `.gitignore` lines for agent tooling | One commit | Yes | **Include in the first redesign PR.** The redesign branch is already based on it |
| `docs/live-verification` (PR #31, closed) | Superseded by merged PR #32 | Conflicts with `main` | No | **Drop.** Delete the branch |
| `content-snapshots` | The automated weekly content backup, written by CI | Healthy; last content change 2026-10-17 | Not a feature branch | **Leave alone.** It is never merged, by design |
| 24 unarchived OpenSpec changes on `main` | Their code is merged; the folders were never archived. 10 have every task ticked, 14 have open tasks | Bookkeeping | See below | **Freeze as history.** Do not archive one by one |

Real work hiding in those open OpenSpec tasks, carried into the redesign plan:

- `announcements`: per-announcement detail routes (fix 2).
- `events-showcase`: the hover video preview on Stellar Talk portraits.
- `galactic-summit`: the sponsorship PDF link and its analytics event.
- `hero-baseline`, `timeline-baseline`: budget measurement and a real-phone check.
- Sponsors showcase: never started; held until sponsors give permission to show their logos.

The rest of the open tasks are operations checks (backup restore drill, production
verification, domain setup). They are not design work and stay with whoever runs the CMS.

## 7. Repository rules that hold the design back

| Rule | Where | What it blocks | What the brief needs |
| --- | --- | --- | --- |
| Only two routes may have a signature animation (home, timeline) | ADR 0003; `design/motion.md`; `apps/web/eslint.config.mjs` | The Missions assembly animation | A third route |
| Deferred animation code at most 45 KB, and only on those two routes | `apps/web/budgets.json`; `scripts/checks/budgets.mjs` | three.js (about 150 KB). Timeline's GSAP bundle measured 46.1 KB | Either a technique that fits, or a measured raise |
| Section-level motion may not use a library | ADR 0003 | Nothing essential; CSS covers reveals | Keep |
| Interface motion at most 300 ms | `design/motion.md`; `design/tokens.md` | Nothing for buttons and hovers. Section reveals already have their own 450 ms token | Keep for hovers; add longer tokens for section and signature motion |
| Only `transform` and `opacity` may animate | `stylelint-rules/motion.mjs` | Line-drawing and wipe reveals (`stroke-dashoffset`, `clip-path`) | Allow these two; neither triggers layout |
| Display face is Orbitron | `design/brand.md`; `design/tokens.md`; `apps/web/app/fonts.ts` | A consistent look in Turkish | A face with full Turkish coverage |
| The palette | `design/tokens.md` | Nothing; it was a placeholder | Real colours |
| Media never in git | ADR 0002 | The hero's static image, the starfield, rocket art, patch images for git-stored missions | A small, named allowance for site artwork |
| Mission images must come from the media host | `apps/web/lib/media/cloudflare-loader.ts` | Showing a patch from a local file | See [DIRECTION.md](DIRECTION.md#open-decisions) |
| Home section order is locked by a test | `tests/home/composition.test.mjs` (not run by CI) | Reordering home | Update the test with the new order |
| Feature work goes through OpenSpec | `CLAUDE.md`; `README.md`; `docs/workflow.html`; `docs/agent-skills.html` | Nothing technically; no CI step runs OpenSpec | Rewrite the workflow docs |
| No third-party embeds | ADR 0001 | Embedded YouTube, Spotify or map | Nothing: the fix list asks for links, not embeds. Keep |

Rules that protect quality and stay as they are: reduced-motion paths, GSAP cleanup, the
first-load JavaScript limits, locale parity, static generation, client-side time state, and
"content is data".

## 8. Stale statements found in the docs

Not caused by the redesign, but a new contributor would be misled by them:

- `README.md` says `apps/cms` does not exist; `docs/workflow.html` says there is no
  application.
- `docs/HANDOVER.md` and ADR 0005 say the repository is still private.
- `README.md` tells you to copy `apps/web/.env.example`; that file does not exist.
- Several code comments point at `openspec/changes/<name>/` folders that have since moved to
  `openspec/changes/archive/`.
- `apps/web/eslint.config.mjs` allows GSAP under `app/[locale]/timeline/**`, but the real
  path is `app/[locale]/(timeline)/timeline/`, so the rule never matched.
- ADR 0004 describes Lighthouse and axe-core checks. No workflow runs either.
- `scripts/checks/budgets.mjs` checks the Turkish timeline route under the default budget,
  not the timeline budget.
- `apps/web/public/` still holds five unused create-next-app SVGs.

## 9. What nobody has decided yet

Listed with a recommendation each in [DIRECTION.md](DIRECTION.md#open-decisions).
