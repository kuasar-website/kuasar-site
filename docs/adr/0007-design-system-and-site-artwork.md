# 0007 — Design system from the team's artwork, and site artwork in git

- **Status:** Accepted
- **Date:** 2026-12-11
- **Amends:** [0002-cms.md](0002-cms.md) (one named exception to "media in git remains
  forbidden"; missions confirmed as git content with individually designed pages)
- **Resolves:** the `ASSUMPTION:` line in [../../design/tokens.md](../../design/tokens.md)
- **Related:** [../../design/tokens.md](../../design/tokens.md),
  [../../design/brand.md](../../design/brand.md),
  [../redesign/DIRECTION.md](../redesign/DIRECTION.md),
  [0006-motion-and-budgets.md](0006-motion-and-budgets.md)

## Context

The design documents were written before the team's artwork was available. Two things in
them were placeholders, and said so:

- **The palette** was invented from a written description. `design/tokens.md` carried an
  `ASSUMPTION:` line asking for it to be corrected against real brand colours.
- **The display face** was Orbitron, named in the brief as an example. Orbitron has no
  `ğ Ğ ş Ş İ`, so every Turkish heading containing one fell back to Inter and the two
  locales looked like different sites.

In December 2026 the team supplied its mission patches, posters, rocket wraps, stickers and
the Galactic Summit identity. This ADR records what was taken from them.

It also settles two questions the redesign raised about [0002](0002-cms.md): where a small
image that is part of the design should live, and whether missions belong in the CMS.

## Decision

### 1. Type: Anton, Michroma, Inter

| Role | Face | Why this one | Used for |
| --- | --- | --- | --- |
| Headline | **Anton** | The style of the KUASAR wordmark; the face the team's own all-missions poster is set in | Large headings, uppercase, 40 px and larger |
| Label | **Michroma** | The style of the Galactic Summit lockup: the Microgramma family that real spaceflight hardware is labelled in | Short uppercase labels: section numbers, mission designations, captions of facts. A few words at most |
| Body | **Inter** | Complete Turkish coverage; chosen by the brief | Everything else, including navigation and buttons |

The brief asked for one display face close to both logos. The two logos are opposites in
proportion, so the display layer has two cuts with separate jobs.

Both display faces cover `ğ Ğ ş Ş İ ı`, checked against Google Fonts' coverage data on
2026-12-09. To re-check after a font update:

```bash
curl -s "https://fonts.google.com/metadata/fonts/Anton" | tail -n +2 | head -c 600
```

Codepoints 286, 287, 304, 305, 350 and 351 must be in the `latin-ext` or `latin` list.

Rules:

- **The Inter fallback for Turkish headings is removed.** Both locales use the same faces.
- **Uppercase is applied in CSS, never in the text.** `text-transform: uppercase` under
  `lang="tr"` turns `i` into `İ` and `ı` into `I`. Uppercasing in JavaScript or typing
  capitals into content does not. English text inside a Turkish page (a mission name, the
  association's English title) carries `lang="en"` so it is not given Turkish capitals.
- **The wordmark is artwork.** A heading that reads "KUASAR" in Anton is never used in place
  of the logo.
- Each display face has one weight. Emphasis comes from size and space.

The pairing itself is a design judgement, not a citation: the structure (heavy condensed
headline, small wide label, neutral body) is a long-standing one, but this specific pair was
chosen from the logos, not from a reference. The owner chose it from five shown side by
side; the others are recorded in [../redesign/DIRECTION.md](../redesign/DIRECTION.md).

### 2. Colour: measured, not invented

Every hue is sampled from the team's artwork. Lightness was then adjusted so the colour works
on a dark background. Token names do not change; values do.

| Token | Value | Sampled from |
| --- | --- | --- |
| canvas | `oklch(0.118 0.028 287)` | The night sky of the ORIJIN-3C48 patch (`#050223`) |
| ink | `oklch(0.940 0.022 81)` | The cream of the ORIJIN-3C273 patch (`#f3e4d1`) and the Summit ticket |
| orbital blue | `oklch(0.725 0.118 274)` | The skies of the Summit artwork (`#6e7bb1`) |
| nebula purple | `oklch(0.709 0.146 308)` | The wrap of the ORIJIN-3C273 rocket (`#67009e`) |
| fire | `oklch(0.659 0.194 37)` | The KUASAR sticker's vermilion (`#ca3d33`) and the TANK patch's orange |
| summit gold | `oklch(0.811 0.153 82)` | The stars of the Summit emblem |
| koç burgundy | `oklch(0.404 0.152 17)` | The Koçbaşı mark |

The full scale, with contrast figures, is in [../../design/tokens.md](../../design/tokens.md).

What a reader will notice: text is cream instead of cold white, the background is indigo
instead of blue-grey, and the reserved colour is a red-orange instead of a yellow-orange.

Rules carried over unchanged: purple and orbital blue are for emphasis and depth, never a
large fill; fire is semantic (launch, ignition, live, upcoming, the primary action); no
glow. One exception to "no glow" is now written down: the quasar is a light source.

A third rule is added: **the patches carry the colour.** The interface is close to
monochrome so that the mission patches, the Summit emblem and photographs are the colourful
things on a page.

The Summit `accentToken` enum in the CMS keeps its four names (`aurora`, `ion`, `violet`,
`ember`); renaming one is a data migration. `summit-gold` is a fixed part of the Summit
pages, not an editor's choice.

### 3. Site artwork may live in git

[0002](0002-cms.md) says "Media in git remains forbidden." That stays true for content:
photographs, galleries, portraits, sponsor logos, PDFs. They go through the CMS to object
storage.

**Exception: site artwork.** A file may be committed under `apps/web/public/` when all of
these hold:

1. It is part of the design, not of the content: it ships with the code and changes only
   when the design or the mission roster changes.
2. It is at most **150 KB**, already optimized (WebP, AVIF or SVG).
3. Its original is kept in the team's archive, not in the repository.

Today that covers: the wordmark, the icons, the hero's two static images, the starfield tile,
the Galactic Summit lockup, the Koçbaşı mark, the social icons, and **one patch per
mission**.

Why this does not bring back the problem 0002 was avoiding: 0002's objection was binary
assets that churn. These do not. A mission's patch is drawn once. At three or four missions a
year and about 30 KB each, a decade of patches is about 1 MB.

Site artwork is rendered with a plain `<img>` (with `width`, `height` and `loading`), because
the site's image loader accepts only the media host. That is deliberate: these files are
already the right size.

### 4. Missions stay in git, and each has its own page

Considered and decided by the owner on 2026-12-11:

- **Missions stay git content** (`content/missions/`), as [0002](0002-cms.md) decided. They
  are few and they do not change after the flight.
- **A mission's page may be individually designed.** The team wants each mission to look
  like itself: colours from its patch and its rocket's wrap, a layout that fits its story.
  A new mission each year is expected to need some development.

This is a deliberate, narrow exception to "adding a record is a data operation"
([0001](0001-stack.md), rule 5). It is bounded:

- The **archive list** stays data only. A new mission appears there by adding its data and
  its patch; nothing in the list's layout changes.
- Every mission page uses the shared header, facts table, type and gallery, so the pages
  read as one archive.
- A mission with no page of its own gets the shared default page. Individual design is an
  option, never a requirement for publishing.

Talks, nights, summits, announcements, alumni, sponsors, resources and projects remain data
only, with no exception.

## Consequences

- The `ASSUMPTION:` line is gone. Nothing in `design/` is marked provisional any more.
- The three faces are downloaded from Google Fonts at build time and served from the site,
  as before. Anton and Michroma together are about 40 KB for the Latin and Latin Extended
  subsets; Orbitron is no longer loaded.
- A contributor adding a mission edits git and commits one small image. That is a developer
  task, by the team's choice.
- "Is this site artwork or content?" now has to be asked. The test: would an editor replace
  it without a developer? Then it is content and goes through the CMS.
- The 150 KB limit is not checked by CI. It is a rule for review. If it is ignored it will
  show up as repository size, slowly.

## Alternatives considered

**Keep Orbitron.** No Turkish coverage, matches neither logo.

**One face for all display text.** A wide face makes Turkish headlines small on a phone; a
condensed face is hard to read at label size. Four other pairings were shown to the owner
and are listed in [../redesign/DIRECTION.md](../redesign/DIRECTION.md).

**Use the patch colours directly as the interface palette.** Four patches by four designers
are not one palette, and the interface would compete with them.

**Move missions into the CMS.** Makes a new mission a form instead of a commit. Rejected by
the owner: missions rarely change, and individually designed pages need a developer anyway.

**Upload patches through the CMS and reference them from git.** What 0002 implied. Rejected:
it splits one mission across two systems, which 0002 itself forbids for entities, and nobody
ever did it.
