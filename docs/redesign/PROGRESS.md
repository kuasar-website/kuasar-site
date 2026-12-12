# Redesign progress

Read this first when resuming. It says where the work is; [AUDIT.md](AUDIT.md) says why and
[DIRECTION.md](DIRECTION.md) says what.

- **Last updated:** 2026-12-12
- **Phase:** 2 of 3 (foundation and the home page)
- **Waiting on:** the owner's review of the home page (Checkpoint 2, sent 2026-12-12).
  Separately, one thing blocks publishing: the `gh` command line on the working machine is
  signed in to an account without write access, so nothing has been pushed, merged or
  opened as a pull request

## Done

Phase 1 (approved at Checkpoint 1 on 2026-12-11, direction A: Anton + Michroma, every triage
row approved as recommended):

- Both briefs, the repository docs and every file in `assets/` read, except two that macOS
  would not open (`dila-tasarım1.jpeg`, `dila-tasarım2.jpeg`).
- [AUDIT.md](AUDIT.md) and [DIRECTION.md](DIRECTION.md) written, with the triage in
  [AUDIT.md, section 6](AUDIT.md#6-unfinished-work-triage).
- Hero prototype built on `redesign/direction`. It has since moved into
  `apps/web/components/hero/` and the prototype route is deleted.

Phase 2, on the branch `redesign/foundation` (local commits, not pushed):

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
- The Tier B suites for pages not yet redesigned (schedule, events, summit, news, alumni,
  timeline, project platform) have not been run against the new shell.
- `requiresSansHeading` in the missions code is a leftover of the old display face; remove
  it when the Missions page is rebuilt.

## Not done yet in Phase 2

- GitHub: merge pull requests 55, 56 and 43, delete `docs/live-verification`, close 57 after
  the new hero merges. All approved by the owner; all wait on the `gh` account.
- Push `redesign/foundation` and open its pull request (it must include the
  `chore/ignore-agent-tooling` commit).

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
| Koçbaşı mark is `kocbası-sticker3.png`; Summit logo is `galactic-summit-logo.png` | Owner |
| `docs/brief/` and `assets/` stay out of git | Owner |
| About text is written during the redesign; sponsor logos are placeholders | Owner |
| Social links supplied | In DIRECTION.md |

## Next

1. Owner approves or changes the home page (Checkpoint 2).
2. Phase 3 as listed in [DIRECTION.md](DIRECTION.md#plan), one branch and pull request per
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
