# Design tokens

Colour, spacing, type scale, breakpoints, motion primitives.

- **Last updated:** 2026-12-11
- **Related:** [brand.md](brand.md), [motion.md](motion.md),
  [../docs/adr/0001-stack.md](../docs/adr/0001-stack.md),
  [../docs/adr/0007-design-system-and-site-artwork.md](../docs/adr/0007-design-system-and-site-artwork.md)

Every hue below was measured from the team's own artwork — mission patches, rocket wraps,
stickers, the Galactic Summit identity — and then adjusted in lightness so it works on a dark
background ([ADR 0007](../docs/adr/0007-design-system-and-site-artwork.md)). The table of
source hex values, with the artwork each one was sampled from, is in ADR 0007 and
[../docs/redesign/DIRECTION.md](../docs/redesign/DIRECTION.md).

The code is the source of truth: `apps/web/app/globals.css`. If a value here and a value
there disagree, the stylesheet is right and this file needs updating.

## How tokens work here

[ADR 0001](../docs/adr/0001-stack.md) chose Tailwind v4, where `@theme` emits real CSS
custom properties **and** generates utility classes from them. That dual nature is why
this file can be enforced:

- Components use utilities: `bg-surface-raised`, `text-ink-muted`.
- Hand-written CSS — keyframes, transitions, the L2 and L3 tiers, which are CSS-only by
  policy — uses the same names: `var(--duration-base)`.

One definition, two consumers. This is what makes
[ADR 0004](../docs/adr/0004-verification.md)'s "durations reference tokens rather than
literals" check possible rather than aspirational.

**Two hard rules:**

1. **No raw colour values in components.** No hex, no `rgb()`, no `oklch()` outside this
   token layer.
2. **No raw time values in animations.** No `200ms`, no `0.3s`. Use `var(--duration-*)`
   and `var(--ease-*)`. CI enforces this.

## Colour

Values are in `oklch()` for perceptually even steps and better interpolation than hex —
this matters for gradients and for hover states derived by lightness shift.

### Base and surfaces

Indigo-black, from the night sky of the ORIJIN-3C48 patch, with graphite and smoke for
raised surfaces.

```css
@theme {
  --color-space-950: oklch(0.118 0.028 287); /* page background, deepest */
  --color-space-900: oklch(0.157 0.038 281); /* default section background */
  --color-space-800: oklch(0.196 0.022 280); /* graphite: raised surface, cards, panels */
  --color-space-700: oklch(0.244 0.029 278); /* smoke: inset surface, inputs */
  --color-space-600: oklch(0.315 0.036 278); /* borders, dividers */
  --color-space-500: oklch(0.416 0.039 279); /* strong borders, faint rules */
}
```

Semantic aliases — **prefer these in components**, because they say what a colour is for
rather than how dark it is:

```css
@theme {
  --color-canvas:         var(--color-space-950);
  --color-surface:        var(--color-space-900);
  --color-surface-raised: var(--color-space-800);
  --color-surface-inset:  var(--color-space-700);
  --color-border:         var(--color-space-600);
  --color-border-strong:  var(--color-space-500);
}
```

### Ink

Cream, not cold white: the lettering colour of the team's patches and posters.

```css
@theme {
  --color-ink:          oklch(0.94 0.022 81);   /* headings */
  --color-ink-body:     oklch(0.871 0.012 85);  /* body copy */
  --color-ink-muted:    oklch(0.705 0.017 294); /* captions, metadata */
  --color-ink-faint:    oklch(0.544 0.023 289); /* disabled, decoration. Not for reading */
  --color-ink-inverted: oklch(0.118 0.028 287); /* the canvas colour: text on CTA fills */
}
```

Contrast against `--color-canvas`, measured:

| Token | Ratio | |
| --- | --- | --- |
| `--color-ink` | 17.1 | |
| `--color-ink-body` | 13.8 | |
| `--color-orbit-400` | 8.2 | |
| `--color-ink-muted` | 7.7 | The floor for body-sized text |
| `--color-nebula-400` | 7.4 | |
| `--color-cta`, `--color-state-live` (fire) | 6.0 | |
| `--color-ink-faint` | 4.1 | **Below AA for body text. Not for anything a visitor must read** |

Text on a `--color-cta` fill is `--color-cta-ink`, which is the canvas colour: 6.0.

`--color-ink-muted` is the floor for body-sized text — do not go below it. No automated
gate checks contrast today: the axe-core gate described in
[ADR 0004](../docs/adr/0004-verification.md) was never built, so this is caught at design
time or not at all.

### Accents — emphasis and depth only

Purple and orbital blue. **For emphasis and depth, never for decoration**, never a large
fill, and never as a glow. See the anti-gaming rule in [brand.md](brand.md).

The purple is the wrap of the ORIJIN-3C273 rocket; the blue is the sky of the Summit
artwork.

```css
@theme {
  --color-nebula-400: oklch(0.709 0.146 308); /* purple, light: the one for text and lines */
  --color-nebula-500: oklch(0.589 0.194 306); /* purple, core */
  --color-nebula-600: oklch(0.406 0.209 307); /* purple, deep: the wrap colour itself */

  --color-orbit-400:  oklch(0.725 0.118 274); /* orbital blue, light: the one for text and lines */
  --color-orbit-500:  oklch(0.627 0.147 274); /* orbital blue, core */
  --color-orbit-600:  oklch(0.483 0.106 272); /* orbital blue, deep */
}
```

### Fire is semantic, not a palette entry

**Fire is reserved.** Launch, ignition, live, upcoming, and the primary call to action.
Nothing else. The colour is a red-orange (vermilion), between the KUASAR sticker's red and
the TANK patch's orange.

It is therefore defined **only** under state names. There is deliberately no
`--color-orange-500` or `--color-fire`, because a palette entry would be reached for
decoratively within a season and the semantics would be gone.

```css
@theme {
  --color-state-live:     oklch(0.659 0.194 37); /* happening now */
  --color-state-upcoming: oklch(0.76 0.14 50);   /* scheduled, not yet */
  --color-state-past:     var(--color-ink-muted); /* deliberately not fire */

  --color-cta:            oklch(0.659 0.194 37);
  --color-cta-hover:      oklch(0.718 0.163 40);
  --color-cta-ink:        var(--color-ink-inverted);
}
```

`--color-state-live` and `--color-cta` are the same value today, and
`--color-state-upcoming` is a lighter step beside it. They are separate tokens because they
are separate meanings, and one of them will eventually need to change without the others.

**Reviewer's test:** if a proposed use of fire is not a launch, a live/upcoming state,
or the primary CTA, it is wrong — regardless of how good it looks.

Note that live/upcoming states are computed **client-side after mount**
([ADR 0001](../docs/adr/0001-stack.md), rule 3). The server renders the neutral form, so
`--color-state-past` and the neutral treatment must look deliberate on their own — they
are what the page ships with and what a no-JS visitor keeps.

### Galactic Summit accent set

[ADR 0002](../docs/adr/0002-cms.md) permits per-year Summit theming through **two
constrained enums** on the Strapi entity: `accentToken` and `heroTreatment` (see
[content-model.md](content-model.md)). Editors choose among existing values; adding a new
value to either is a code change.

`accentToken` is the fixed colour set those enum values map to, below. `heroTreatment`
(`still` \| `wash` \| `gradient`) selects which of the Summit hero's existing treatments
renders — it does not introduce a colour token of its own; it decides whether and how
`accentToken` is applied to the hero (a static image, an accent wash over
`backgroundImage`, or an accent gradient with an optional image).

```css
@theme {
  --color-summit-aurora: oklch(0.68 0.15 175); /* teal-green */
  --color-summit-ion:    oklch(0.70 0.14 225); /* cold blue */
  --color-summit-violet: oklch(0.62 0.18 305); /* violet */
  --color-summit-ember:  oklch(0.66 0.16 30);  /* warm red — NOT the CTA fire */
}
```

`--color-summit-ember` is close to the fire hue and is the one to watch: it must never be
used where it could be mistaken for a live state or a primary CTA. If that proves
confusing in practice, delete it rather than adding a rule about it.

The four names are stored in the CMS, so renaming one is a data migration
([ADR 0007](../docs/adr/0007-design-system-and-site-artwork.md)). Their values were not
re-measured with the rest of the palette.

### One colour with one use

```css
@theme {
  --color-summit-gold: oklch(0.811 0.153 82); /* the stars of the Summit emblem */
}
```

**`--color-summit-gold` is for Galactic Summit pages and the Summit banner only.** It is a
fixed part of the Summit sub-brand, not a fifth `accentToken` value and not an editor's
choice. It is not an accent for general use: on a button, a link or a heading outside those
two places, it is wrong.

There was a second one, `--color-koc-burgundy`, for the Koçbaşı ram while the footer showed
it as a single-colour mark. The ram is now the Koçbaşı mission's patch, a full-colour image
that carries its own burgundy, so the token was removed ([brand.md](brand.md), "Other
marks").

### Schedule Event type aliases

The Schedule Event `type` enum (`talk` | `screening` | `summit` | `workshop` | `other`)
drives the calendar legend. The calendar consumes these semantic aliases rather than
choosing palette values or inventing hexes in a component:

```css
@theme {
  --color-event-talk:      var(--color-orbit-400);
  --color-event-screening: var(--color-nebula-400);
  --color-event-summit:    var(--color-summit-aurora);
  --color-event-workshop:  var(--color-ink-body);
  --color-event-other:     var(--color-ink-muted);
}
```

These tokens describe **category**, not time-relative state. None aliases
`--color-state-live`, `--color-state-upcoming` or the CTA tokens. Labels and the legend
remain the source of meaning; colour is not the only distinction.

## Typography

Three faces, three jobs. Full usage rules are in [brand.md](brand.md); why these three is
in [ADR 0007](../docs/adr/0007-design-system-and-site-artwork.md).

```css
@theme {
  --font-display: var(--font-anton), "Arial Narrow", sans-serif;      /* Anton: headlines */
  --font-label:   var(--font-michroma), var(--font-inter), sans-serif; /* Michroma: labels */
  --font-sans:    var(--font-inter), ui-sans-serif, system-ui, sans-serif; /* Inter: the rest */
}
```

The `--font-anton`, `--font-michroma` and `--font-inter` variables are set by `next/font` in
`apps/web/app/fonts.ts`, which downloads the files at build time and serves them from the
site. All three cover the full Turkish alphabet, so both locales use the same faces.

The sizes rule:

- **`--font-display` (Anton): 40px and up, always uppercase.** Large headings only. A
  smaller heading is set in Inter.
- **`--font-label` (Michroma): short uppercase labels, never below 11px.** Section numbers,
  mission designations, captions of facts. A few words at most.
- **`--font-sans` (Inter): everything else**, including navigation and buttons.
- **Uppercase is applied in CSS (`text-transform: uppercase`), never typed into the text.**
  Under `lang="tr"` the browser then capitalises `i` to `İ` and `ı` to `I` correctly. The
  full rule is in [brand.md](brand.md).
- Each display face has one weight. Emphasis comes from size and space.

### Scale

A ~1.25 ratio at body sizes, opening up at display sizes where the headline face lives.

```css
@theme {
  --text-xs:   0.75rem;  --text-xs--line-height:   1.5;
  --text-sm:   0.875rem; --text-sm--line-height:   1.5;
  --text-base: 1rem;     --text-base--line-height: 1.65; /* body: generous */
  --text-lg:   1.125rem; --text-lg--line-height:   1.6;
  --text-xl:   1.375rem; --text-xl--line-height:   1.4;
  --text-2xl:  1.75rem;  --text-2xl--line-height:  1.3;
  --text-3xl:  2.25rem;  --text-3xl--line-height:  1.2;
  --text-4xl:  3rem;     --text-4xl--line-height:  1.1;
  --text-5xl:  4rem;     --text-5xl--line-height:  1.05;
  --text-6xl:  5.5rem;   --text-6xl--line-height:  1.0;  /* largest headline */
}
```

Body copy sits at `--text-base` with a 1.65 line height. The brief calls for generous
whitespace and clean typography; loose leading on body text is most of that, and it is the
first thing lost when someone is fitting a section to a viewport.

`--text-4xl` (48px) and above are display sizes. Anton's 40px floor falls between
`--text-3xl` (36px) and `--text-4xl`, so in practice Anton starts at `--text-4xl`.

### Measure

```css
@theme {
  --container-prose: 68ch; /* maximum line length for body copy */
}
```

## Spacing

Tailwind v4 derives the whole spacing scale from one base:

```css
@theme {
  --spacing: 0.25rem; /* so p-4 = 1rem, p-8 = 2rem, and so on */
}
```

Section rhythm is separate, because vertical section spacing on a scroll-led page is a
design decision rather than a multiple of a base unit:

```css
@theme {
  --space-section:       6rem;  /* between sections, mobile */
  --space-section-lg:    10rem; /* between sections, desktop */
  --space-section-tight: 4rem;  /* where two sections are one thought */
}
```

## Breakpoints

```css
@theme {
  --breakpoint-sm: 40rem;  /* 640px  large phone */
  --breakpoint-md: 48rem;  /* 768px  tablet */
  --breakpoint-lg: 64rem;  /* 1024px laptop */
  --breakpoint-xl: 80rem;  /* 1280px desktop */
  --breakpoint-2xl: 96rem; /* 1536px large desktop */
}
```

`md` (48rem) is the significant one for motion, not for layout: it is the boundary
[motion.md](motion.md) uses to decide whether a route gets the L1 sequence or its mobile
fallback.

## Motion primitives

Durations and easings live here rather than in [motion.md](motion.md) because they are
tokens that CI checks. `motion.md` decides *when* to animate; this decides *what values
are legal*.

The curves below are taken from the `emilkowalski/skill` tables, which
[motion.md](motion.md) makes the authority for interface motion. They are **not
approximations** — do not round them, and do not add a parallel curve because one "looks
about right." Built-in CSS easings are too weak for anything deliberate.

```css
@theme {
  /* Interface tier. UI motion stays under 300ms — see motion.md. */
  --duration-instant: 100ms; /* button press feedback */
  --duration-fast:    150ms; /* hover, focus — L3 default */
  --duration-base:    200ms; /* the default for anything visible */
  --duration-slow:    300ms; /* ceiling for interface motion. Justify reaching it */

  /* Narrative tier. L1 and L2 only — never on a component. */
  --duration-reveal:    600ms; /* section reveal — L2 default */
  --duration-narrative: 800ms; /* signature sequence beats */
  --duration-drift:     300s;  /* one loop of the ambient starfield drift. Nothing else */

  --ease-out:    cubic-bezier(0.23, 1, 0.32, 1);   /* entering AND exiting. The default */
  --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);  /* moving between two on-screen states */
  --ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);   /* iOS-like drawer curve */
}
```

**`--ease-out` is the default and covers almost everything**, including exits. There is
deliberately **no `--ease-in` token**: `ease-in` starts slow, delaying the exact moment
the user is watching, and `ease-out` at 200ms feels faster than `ease-in` at 200ms. If you
find yourself wanting one, you want `--ease-out`.

For plain hover colour changes, the built-in `ease` is acceptable — the curve is
imperceptible over 150ms on a colour transition.

Anything longer than `--duration-slow` is narrative motion. It belongs to an L1 or L2
sequence with a route budget, never to a button or a card.

## What is deliberately not here

- **No shadow scale.** On a near-black canvas, elevation reads through surface lightness
  (`--color-surface-raised`, `--color-surface-inset`) rather than through shadow. Adding
  shadows on top produces muddy edges.
- **No glow, no neon, no global gradient.** Ruled out in [brand.md](brand.md) — the site
  must not read as "gaming." There is one recorded exception: the quasar in the home hero
  is a light source, so it glows
  ([ADR 0007](../docs/adr/0007-design-system-and-site-artwork.md)). It is drawn by the
  hero's shader, not by a token, and nothing else on the site glows.
- **No per-component tokens.** If a component needs a value that is not here, either it
  belongs here or the component is wrong. Component-local tokens are how design systems
  quietly stop being systems.
