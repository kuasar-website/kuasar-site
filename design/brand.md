# Brand

Voice, wordmark, typography, photography.

- **Last updated:** 2026-12-11
- **Related:** [tokens.md](tokens.md), [motion.md](motion.md), [i18n.md](i18n.md),
  [../docs/adr/0007-design-system-and-site-artwork.md](../docs/adr/0007-design-system-and-site-artwork.md)

## Voice

KUASAR is a student team that has built rockets since 2022 and flies them at TEKNOFEST and
the Spaceport America Cup. The voice follows from that: **specific, plain, and unembarrassed about being
students.**

- **Lead with facts.** "Apogee 3,048 m, Spaceport America Cup 2025" beats "pushing the
  boundaries of student rocketry." A sponsor evaluating whether to fund this team is
  looking for evidence, and a judge is looking for precision.
- **Never inflate.** No "revolutionary," no "cutting-edge," no "passionate team of
  innovators." A failed launch described honestly is more credible than a success
  described breathlessly — and the audience includes people who can tell.
- **Short sentences.** Most readers are on a phone, and half are reading their second
  language.
- **Name things.** Propulsion, Avionics, Structures, Software are real disciplines with
  real people. Say which team did what.
- **Turkish is not a translation of English.** Write it as Turkish. See
  [i18n.md](i18n.md).

Where the two audiences diverge: sponsors need **evidence and reach**, prospective members
need **what you would actually do here**. Everyone else is served by the site being
credible, which is the same thing as the above.

## Wordmark

The wordmark is committed at **`apps/web/public/brand/kuasar-wordmark.svg`**, so a fresh
clone has it. Next.js serves `public/` from the root, so its URL is
`/brand/kuasar-wordmark.svg`. It is site artwork: a small file that is part of the design
and is allowed in git by [ADR 0007](../docs/adr/0007-design-system-and-site-artwork.md),
alongside the other marks listed under [Other marks](#other-marks) below.

### It inherits colour. Never hardcode a fill.

Every path in the file is `fill="currentColor"` / `stroke="currentColor"`, so the mark takes
the CSS `color` of whatever contains it. Set that to `--color-ink` on dark and
`--color-ink-inverted` on light, per the rules below.

**This is load-bearing rather than tidy.** The delivered vector was `fill="black"`, and this
site's canvas is indigo through near-black — a black wordmark on it is not "slightly low
contrast", it is invisible. The failure would have appeared the first time the logo was
placed in the hero and looked like a broken asset path rather than a colour bug. If anyone
re-exports from the design tool, **re-apply `currentColor` before committing**; design tools
export literal colours and will silently reintroduce this.

Only colour attributes were changed. The path geometry is byte-identical to the delivered
file — this is artwork, and the rule below about not re-typesetting applies to editing it
too.

### Clear space, in real numbers

The rule below is "clear space equal to the height of the K". In the file's own coordinates
the K is **86 units tall** in a **311 × 125** viewBox, so:

> **Clear space ≈ 0.28 × the rendered width of the logo, on all four sides.**

At the 120px minimum width that is ~34px of untouched space around it. The viewBox carries
about 15 units of incidental padding, which is nowhere near enough — clear space has to come
from layout, not from the asset.

**The home hero does not use the wordmark.** Its title is the word KUASAR set in Anton,
with the association's name beneath it; the wordmark is in the site header on the same
screen. Decided with the team on 2026-12-12: the logo twice on one screen was redundant,
and type can be animated letter by letter. See `apps/web/components/hero/README.md`.

Rules:

- **Clear space** on all sides equal to the height of the K. Nothing enters it.
- **Minimum size** 120px wide on screen. Below that, use the mark alone if one exists,
  never a shrunken wordmark.
- **The wordmark is one colour**: `--color-ink` on dark, `--color-ink-inverted` on light.
- **Never** stretch, rotate, recolour to an accent, outline, add a shadow, or place it on
  a busy photograph without a scrim.
- **Do not re-typeset it.** The wordmark is artwork, not text set in the headline face.
  Where a heading needs to read "KUASAR," that is type; where the logo appears, that is
  the asset. A heading in Anton is never used in place of the logo, however close it looks.

The home hero has the title KUASAR large and bold on the left, as type, with "Koç
University Association of Space & Rocketry" beneath it ([motion.md](motion.md)).

There is **no university approval process** for the wordmark and no university brand rules
to satisfy — this site is independent of Koç University's infrastructure and identity.

### Other marks

More marks ship with the site. All are site artwork under `apps/web/public/brand/`
([ADR 0007](../docs/adr/0007-design-system-and-site-artwork.md)); their originals stay in
the team's archive, not in the repository.

- **The footer mark** is a team member's drawing for KUASAR (`dila-tasarım2` in the team's
  assets): a rocket nozzle and its plume, white on black. It is shown at the very bottom of
  the footer, about 6rem wide, as a mask in one muted ink colour
  (`apps/web/public/brand/kuasar-mark.webp`). Smaller than that its lines close up. It
  does not replace the wordmark.
- **The ram is not a KUASAR mark.** The angular ram with the flame (`kocbası-sticker3`) is
  the logo of Koçbaşı, the hybrid rocket motor team. It appears only as the Koçbaşı
  mission's patch (`apps/web/public/missions/kocbasi/patch.webp`), in its own burgundy, and
  never stands for KUASAR as a whole. It was the footer mark until December 2026; that was a
  misreading.
- **The Galactic Summit logo** is the "KU Galactic Summit '26" lockup
  (`galactic-summit-logo` in the team's assets).
- **The social-profile marks** are the team's current circular account artwork:
  `kuasar-social.webp` and `galactic-summit-social.webp`. They appear only beside their
  respective Instagram links; neither replaces the primary KUASAR wordmark or the Galactic
  Summit lockup elsewhere on the site.

Like the wordmark, all of these marks are artwork, not type.

## Typography

Three faces, each with one job
([ADR 0007](../docs/adr/0007-design-system-and-site-artwork.md)):

| Role | Face | Token | Used for |
| --- | --- | --- | --- |
| Headline | **Anton** | `--font-display` | Large headings, uppercase, 40px and larger |
| Label | **Michroma** | `--font-label` | Short uppercase labels: section numbers, mission designations, captions of facts. A few words at most, never below 11px |
| Body | **Inter** | `--font-sans` | Everything else, including navigation and buttons |

**Why two display faces.** The brief asked for a display face close to the KUASAR and
Galactic Summit logos. The two logos are opposites in proportion: the wordmark is heavy and
condensed, the Summit lockup is wide and squared. Anton is the style of the wordmark, and
the face the team's own all-missions poster is set in. Michroma is the style of the Summit
lockup: the Microgramma family that real spaceflight hardware is labelled in.

Rules:

- **Neither display face is ever used for paragraph text.**
- **Each display face has one weight.** Emphasis comes from size and space, not from bold.
- **Both locales use the same faces.** Anton, Michroma and Inter all cover the full Turkish
  alphabet, including `ğ Ğ ş Ş İ ı`. A Turkish heading is never set in a different face
  from its English counterpart.

### Casing: uppercase in CSS, never in the text

Headlines and labels are uppercase. **The uppercase is applied with
`text-transform: uppercase`, under the correct `lang`, and never typed into the content or
produced in JavaScript.**

This is a correctness rule, not a style rule. Turkish has two letters where English has one:
`i` capitalises to `İ` and `ı` capitalises to `I`. The browser does this correctly only when
the text sits under `lang="tr"`. JavaScript's `toUpperCase()` and capitals typed by hand do
not, and the result is a misspelt Turkish word at headline size.

The other half of the rule: **English text inside a Turkish page carries `lang="en"`.** A
mission name or the association's English title would otherwise be given Turkish capitals
(`Mission` would become `MİSSİON`).

It is **the Turkish half of the site that will break while the English half is the half
that gets tested.** That is why this is written down.

To re-check coverage after a font update, see the command in
[ADR 0007](../docs/adr/0007-design-system-and-site-artwork.md), decision 1.

### Navigation is set in Inter, in both locales

**The reason is legibility.** Navigation labels sit at 14–16px, which is body-size
territory, not heading territory. Anton is for 40px and up, and Michroma is for labels of a
few words, not for a row of links a visitor has to scan. So the navbar is Inter, and the
display faces are kept for section headings and the hero — where they have more effect
anyway.

**Both locales match.** Setting the navbar per-label would mean the typeface changing when
a visitor switches language, which reads as a bug rather than as a design.

### Inter is a deliberate override of impeccable's guidance

The `impeccable` design skill names Inter among fonts to avoid, as an AI-generated-design
tell. **That guidance is overridden here, deliberately and with a reason:** Inter's Turkish
glyph coverage is complete, and it stays readable at body sizes on a phone, which is where
most of this bilingual site is read.

A body face that cannot render half the site's content is not a stylistic question.

**Do not re-open this on every critique run.** It is recorded here so that
`/impeccable critique` output flagging Inter can be dismissed with a pointer to this
paragraph rather than re-litigated each time.

## Colour, in brand terms

Full tokens in [tokens.md](tokens.md). The brand-level rules:

Every colour was measured from the team's own artwork
([ADR 0007](../docs/adr/0007-design-system-and-site-artwork.md)), not invented.

- **The base is indigo through near-black**, with graphite and smoke surfaces: the night
  sky of the ORIJIN-3C48 patch. This is a night-sky site, and it should feel like one.
- **Ink is cream, not cold white.** It is the lettering colour of the team's patches and
  posters.
- **Purple and orbital blue are accents** — emphasis and depth only. They are not
  decoration, never a large fill, and they are not a gradient.
- **Fire is vermilion, semantic and reserved**: launch, ignition, live, upcoming, and the
  primary CTA. If a proposed use of fire is none of those, it is wrong regardless of how it
  looks.

### The patches carry the colour

> **The interface is close to monochrome, so that the mission patches, the Summit emblem
> and the photographs are the colourful things on a page.**

If a section needs colour, it needs a patch or a photograph, not a gradient. Four patches
by four designers are not one palette, which is why the patch colours are not the interface
palette: the interface would compete with them instead of showing them.

### The anti-gaming rule

> **No global neon, no glow, no gradient washes. The site must not read as "gaming."**

Space, rockets and a dark palette make this the default failure mode, and it is the one
that most damages the sponsor audience — a serious engineering team that presents like a
Twitch overlay reads as students playing at it.

What keeps it on the right side of that line: **generous whitespace, clean typography,
controlled accent.** When a section feels flat, the fix is more space and better
hierarchy, not more glow.

**One exception, and only one: the quasar in the home hero glows.** It is a light source;
drawing it without light would be drawing something else. Nothing else on the site glows,
and the exception is not a precedent for a glowing button or heading.

## Photography

Photography is the site's strongest asset and its heaviest. Treat it as content, not as
decoration.

- **Real photographs of real hardware and real people.** No stock rockets, no stock
  laboratories, no AI-generated imagery. A slightly blurry photo of an actual launch beats
  a perfect photo of somebody else's.
- **Prefer the moment over the pose.** Assembly, integration, the pad, the recovery walk.
  Group photos are not for the hero.
- **Dark and high-contrast**, so images sit inside the palette rather than fighting it.
  Photographs that are bright and flat will look pasted on against
  `--color-canvas`.
- **Faces need consent.** So does a name: for people it is a required field
  ([content-model.md](content-model.md)).
- **Every image needs alt text in both locales.** The accessibility gate in
  [../docs/adr/0004-verification.md](../docs/adr/0004-verification.md) enforces presence;
  only a human can enforce that it is useful. "Rocket" is not alt text.
- **Originals are the system of record**, not the R2 bucket
  ([ADR 0002](../docs/adr/0002-cms.md)). Keep them in the team's own archive.

## Buttons

Exactly three interaction types site-wide, with no component-local variants. They are
specified with their motion in [motion.md](motion.md) rather than duplicated here — a
button's look and its hover behaviour are one decision, and splitting them across two
documents is how they drift apart.
