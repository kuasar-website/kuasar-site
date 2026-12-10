# Redesign progress

Read this first when resuming. It says where the work is; [AUDIT.md](AUDIT.md) says why and
[DIRECTION.md](DIRECTION.md) says what.

- **Last updated:** 2026-12-11
- **Phase:** 1 of 3 (audit and direction)
- **Waiting on:** Checkpoint 1. The owner answered the open questions on 2026-12-11; approval
  of the direction (including the type pairing) and a mark on each triage row are still owed

## Done

- Read both briefs, the repository docs, and every file in `assets/` except two that macOS
  would not open (`dila-tasarım1.jpeg`, `dila-tasarım2.jpeg`).
- Screenshots of the deployed site, 18 pages at 375 px and 1440 px, in
  `docs/redesign/screenshots/before/` (ignored by git).
- Triage of every unmerged branch, open pull request and unfinished OpenSpec change:
  [AUDIT.md, section 6](AUDIT.md#6-unfinished-work-triage).
- [AUDIT.md](AUDIT.md) and [DIRECTION.md](DIRECTION.md) written.

- Hero prototype built at `/en/redesign-preview` and `/tr/redesign-preview` on the branch
  `redesign/direction`: the quasar shader with its two static images, the proposed header,
  one section in the new pattern, three mission rows with the real patches, and a specimen
  of type, colour and the three actions. Measurements are in
  [DIRECTION.md](DIRECTION.md#motion).
- Both commits are local. Nothing has been pushed and no pull request is open.

## In progress

- Nothing. Waiting at Checkpoint 1.

## Decisions made so far

The first block is proposed and waits for approval. The second was decided by the owner on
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

1. Owner approves the direction and marks each triage row
   ([AUDIT.md, section 6](AUDIT.md#6-unfinished-work-triage)).
2. Phase 2 as listed in [DIRECTION.md](DIRECTION.md#plan).

## How to reproduce things

- **Run the site:** `npm ci`, then `npm run dev --workspace apps/web`. Without `STRAPI_URL`,
  the CMS-backed pages return 404; home, About, Join and Missions render.
- **Branch:** `redesign/direction`, created from `chore/ignore-agent-tooling`.
- **Screenshots:** headless Chrome, one PNG per page and width. Chrome will not open a window
  narrower than 500 px, so the 375 px shots load the page in a 375 px frame and crop.
  `--disable-gpu` turns WebGL off, which is how the no-WebGL fallback was checked.
- **One frame of the hero:** add `?still=0` to `?still=1` to the preview address to draw a
  single moment of the formation. `&bare` hides the text. The two static images in
  `apps/web/public/redesign-preview/` are screenshots of `?still=0&bare` and `?still=1&bare`.
- **Prototype files:** everything is in `apps/web/app/[locale]/redesign-preview/` and
  `apps/web/public/redesign-preview/`. Delete both folders to remove it.
- **Not loaded:** the organisation's prevention rules (the Zoe server refused the
  connection). The owner approved working without them for this session.
