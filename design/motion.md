# Motion

This site has **two motion budgets, and they are kept separate on purpose.** Interface
motion and narrative motion answer to different authorities, different durations and
different limits. Merging them is how a marketing site ends up with a 600ms dropdown, or a
hero sequence built out of button transitions.

- **Last updated:** 2026-12-24
- **Related:** [../docs/adr/0008-motion-library-scope.md](../docs/adr/0008-motion-library-scope.md)
  (which amends 0006),
  [../docs/adr/0006-motion-and-budgets.md](../docs/adr/0006-motion-and-budgets.md)
  (which supersedes [0003](../docs/adr/0003-motion-stack.md)),
  [../docs/adr/0004-verification.md](../docs/adr/0004-verification.md),
  [tokens.md](tokens.md)

| | Interface motion | Narrative motion |
| --- | --- | --- |
| **Covers** | Nav, buttons, cards, forms, hovers, focus, section reveals | The signature hero and every designed scroll sequence |
| **Authority** | `emilkowalski/skill` | This document + ADRs [0006](../docs/adr/0006-motion-and-budgets.md) and [0008](../docs/adr/0008-motion-library-scope.md) |
| **Tiers** | L3, L2 | L1 |
| **Library** | Never | GSAP, dynamically imported, on routes with a designed sequence. The home hero uses none |
| **Duration ceiling** | 300ms (one section reveal: 600ms) | No fixed ceiling; a weight budget instead |
| **Where it lives** | Everywhere | The routes listed below |

---

# Budget 1 — Interface motion

Governed by `emilkowalski/skill`. Consult it before building; this section records only
the project-specific decisions and the one place where our policy overrides it.

## The gate: should this animate at all?

Run this first. It is supposed to produce zero lines of code sometimes.

| Frequency | Decision |
| --- | --- |
| 100+ times/day | **No animation. Ever.** |
| Tens of times/day (hover, list navigation) | Near-imperceptible only — fast and subtle, or nothing |
| Occasional (dialogs, disclosure, menus) | Standard animation |
| Rare / first-time | Where any delight budget lives |

Then name the purpose in one word — feedback, spatial consistency, state indication,
preventing a jarring change, explanation, or delight. **If you cannot name it, do not
build it.** "It looks cool" is a reason to stop, not a purpose.

## The override: CSS only, no exceptions

`emilkowalski/skill`'s tool table ends with a motion library for springs, gesture-driven
values and layout animations. **On this project that row is unavailable.**
ADRs [0006](../docs/adr/0006-motion-and-budgets.md) and
[0008](../docs/adr/0008-motion-library-scope.md) permit a library at L1 only, and interface
motion is never L1. That holds on a route that already loads GSAP too: it does not drive a
hover or a section reveal there.

So when the skill's decision procedure arrives at "reach for a spring," the correct
response here is **to choose a simpler interaction**, not to import a library. A gesture
that genuinely requires spring physics is a signal that the interaction is too ambitious
for a promotional site, not a signal that the policy should bend.

This is the single most likely place for the policy to be argued with. It is written down
so the argument has to be made against a decision rather than into a gap.

Practically, the tools available are: CSS transitions (most things), `@starting-style`
(entry without JS), CSS animations (predetermined motion — these run off the main thread
and beat JS while the page is loading), and WAAPI where programmatic control is genuinely
needed.

## Properties

**These may transition or animate, and nothing else:**

- `transform` and `opacity`
- colour properties: `color`, `background-color`, `border-color` and its sides,
  `outline-color`, `text-decoration-color`, `fill`, `stroke`
- `clip-path`
- `stroke-dashoffset`

None of them triggers layout. **Layout properties never animate**: `width`, `height`,
`margin`, `padding`, `top`, `left` and the like, and
[ADR 0004](../docs/adr/0004-verification.md) fails the build on them. The list was
`transform` and `opacity` only until [ADR 0006](../docs/adr/0006-motion-and-budgets.md);
it grew because a button that lightens on hover is a colour transition, and the lint rule
was forbidding what [tokens.md](tokens.md) already allowed.

- **Never `scale(0)`.** Start from `scale(0.95)` with `opacity: 0`. Nothing in the real
  world appears out of nothing.
- **Percentages in `translate()`** are relative to the element's own size — prefer
  `translateY(100%)` over a hardcoded pixel value.
- **Never `transition: all`.** Name the properties.

## Easing and duration

From [tokens.md](tokens.md); never a literal.

| Situation | Token |
| --- | --- |
| Entering or exiting | `--ease-out` |
| Moving or morphing on screen | `--ease-in-out` |
| Hover / colour change | built-in `ease` is fine |
| Default | `--ease-out` |

**There is no `ease-in` on this site.** It starts slow, delaying the moment the user is
watching.

| Element | Duration |
| --- | --- |
| Button press feedback | `--duration-instant` (100ms) |
| Hover, focus | `--duration-fast` (150ms) |
| Disclosure, menus, cards | `--duration-base` (200ms) |
| Anything larger | `--duration-slow` (300ms) — the ceiling. Justify it |

**Interface motion stays under 300ms.** A 180ms transition feels more responsive than a
400ms one; slowness reads as lag, not as elegance.

## Section reveals (L2)

One reveal as a section enters the view: it fades in and rises about 24px over
`--duration-reveal` (**600ms**) with `--ease-out`. This is the one duration above 300ms
allowed outside an L1 sequence, and it belongs to a section, never to a button or a card.
It was 450ms until [ADR 0006](../docs/adr/0006-motion-and-budgets.md): over a 24px rise at
section size, 450ms reads as a twitch.

- **The section headline rises word by word** as the section enters, each word out of its
  own line, tied to scroll position (`components/ui/section.module.css`). It is part of
  the same one reveal, not a second one, and exists only where the browser has scroll
  timelines; elsewhere the headline is simply there.
- **Inside a section the pieces arrive in order** on the home page: rules draw from the
  left, then text, rows and cards rise, and a mission patch turns and settles into its row
  (`components/home/home.module.css`). Each piece is tied to its own scroll position, so
  it is still one reveal per piece and nothing plays off screen. It exists only where the
  browser has scroll timelines; elsewhere the section's single reveal is all there is.
- **The Team page's tree draws itself** as it is scrolled: the lines run down from KUASAR
  into each team and sub-team and each name arrives as its line reaches it
  (`components/people/people.module.css`). It is this same reveal, told as a drawing: CSS
  scroll timelines and one inline SVG curve, no library, no pin, no client code. Phones and
  reduced motion get plain grouped lists without the lines; a browser without scroll
  timelines gets the finished tree.
- **At most one light parallax per page** (a photograph or a patch). On the home page it is
  the hero: as it is scrolled away the picture dims and falls behind and the text leaves a
  little more slowly (`components/hero/hero.module.css`).
- **One ambient loop, site-wide**: a second, fainter layer of stars drifts over the static
  starfield, one tile per `--duration-drift` (`components/shell/site-shell.module.css`).
  Only at 48rem and wider, never under reduced motion. It is the only animation on the
  site that loops without being asked, and there is not to be a second one.
- **CSS only**: a scroll-driven animation where the browser has it, an
  `IntersectionObserver` fallback where it does not. No library.
- A page is complete with every reveal switched off. Under reduced motion the section is
  simply there.

## The three interaction types

Exactly three site-wide. **No component-local button styles** — a fourth style is a design
defect, not a variation.

| Type | Used for | Hover |
| --- | --- | --- |
| **Primary CTA** | Explore Missions, Join KUASAR, Register | Fill lightens to `--color-cta-hover` |
| **Secondary, outline** | Discover Galactic Summit | Border brightens |
| **Text link with arrow** | Learn more → | The underline sweeps in from the left at full strength; the arrow shifts ~4px |

Hover stays minimal: arrow shift, slight scale, or border change. Nothing else.

**Default to one Primary CTA visible per viewport.** Guidance, not a hard rule — a second
one is allowed where the case is made, and the case goes in the pull request.

The reasoning: [ADR 0001](../docs/adr/0001-stack.md) says the two audiences are **unranked**
— sponsors heading for the sponsorship PDF, prospective members heading for Join Us. Two
filled orange buttons side by side get ranked anyway, by position and reading order, and
that visual precedence contradicts a decision made at ADR level. Orange is also reserved
and semantic ([brand.md](brand.md)); the more of it is on screen, the less any of it means.

The usual resolution is Primary plus Secondary outline rather than two Primaries.

**Why this is guidance and not a rule.** Primary-plus-Secondary *also* ranks the two
audiences — it just does it more quietly, so the rule does not actually deliver what its
reasoning promises. And no CI gate can see this; [ADR 0004](../docs/adr/0004-verification.md)
checks weight and imports, not visual hierarchy. Writing it as absolute would be pretending
to an enforcement that does not exist. Treat it as the default a reviewer may ask you to
justify departing from.

## Hover and reduced motion ship with the animation

Not as a follow-up. Both are required at review.

```css
@media (hover: hover) and (pointer: fine) {
  .card:hover { transform: scale(1.02); } /* touch fires false hovers on tap */
}

@media (prefers-reduced-motion: reduce) {
  .card { transition-duration: var(--duration-instant); }
  .card:hover { transform: none; } /* keep opacity/colour, drop movement */
}
```

For interface motion, reduced motion means **fewer and gentler**, not zero — keep
transitions that aid comprehension, remove movement and position change.

---

# Budget 2 — Narrative motion

The signature hero and the designed scroll sequences. This is the site's reason for being
animation-forward, and it is confined to the routes in the table below.

## Where it may exist

**The routes with a designed sequence** (ADRs
[0006](../docs/adr/0006-motion-and-budgets.md) and
[0008](../docs/adr/0008-motion-library-scope.md)). This table is the list the lint rule's
allowed zone follows:

| Route | Sequence | Technique | Library | State |
| --- | --- | --- | --- | --- |
| `/[locale]` (home) | A black hole becomes a quasar | One hand-written fragment shader on a `<canvas>` | **None** | Built |
| `/[locale]` (home) | The mission patches arrive and settle into their row as the section is reached | Scroll-linked, one pin (`components/home/patch-scene`) | GSAP + ScrollTrigger + SplitText | Built, with the letter-level headlines. 51.1 KB deferred, measured 2026-12-13 |
| `/[locale]/missions` (`/gorevler`) | A rocket assembles as the page scrolls, stands up, ignites and leaves as the list arrives | Server-rendered SVG, scroll-linked, one pin (`app/[locale]/(missions)/_assembly`) | GSAP + ScrollTrigger + SplitText | Built, on the archive only. 53.4 KB deferred with Lenis, measured 2026-12-14 |
| `/[locale]/timeline` (`/zaman-cizelgesi`) | Vertical scroll moves the timeline sideways | Scroll-linked, one pin (`app/[locale]/(timeline)/_signature`) | GSAP + ScrollTrigger | Built. 43.9 KB deferred, measured 2026-12-14 |

Both locales of a route are that route: `/tr/gorevler` has the Missions budget, not the
default one.

**Adding a route does not need an ADR.** The pull request that builds the sequence adds its
row here, adds the route's folder to the lint zone, sets its deferred limit in
`apps/web/budgets.json` from a measurement, and meets the four obligations below.

**At most one pinned section per page.** The home page may have one GSAP sequence below the
hero, and no more.

**Text choreography.** On a route that already loads GSAP, it may also animate headline text
(SplitText). At most three headlines per page. The headline is server-rendered plain text,
readable before the library arrives, and stays one string to a screen reader. A route may
not load GSAP for text alone. On the home page the headline of the mission section, and of
any section marked `data-split-headline`, arrives letter by letter in place of the CSS word
reveal; the code is in `components/home/patch-scene` and runs only when the patch scene
does. The Missions archive does the same for its two section headlines, from
`app/[locale]/(missions)/_assembly`, and only when its scene runs.

**What may import what:**

- `gsap` and its plugins: only by dynamic import, only from the folders of the routes in the
  table above. Allowed plugins: ScrollTrigger, SplitText, DrawSVG, Flip, MotionPath.
  ScrollSmoother is not used.
- **`@gsap/react` is not used.** `gsap.context()` with `revert()` on unmount is enough, and
  the lint rule accepts it.
- The hero's engine is imported dynamically by a small launcher. Nothing else may import a
  WebGL library.
- Never call GSAP during server rendering.
- GSAP never drives a section reveal or a hover, on any route.

**Lenis was a trial, and is kept** ([ADR 0008](../docs/adr/0008-motion-library-scope.md)). Smooth
scrolling, under these limits:

- Only on routes that load GSAP. It starts with the page, as deferred code, and counts
  toward the deferred limit.
- Only for a mouse or trackpad (`pointer: fine`). Touch scrolling stays native.
- Not created at all under reduced motion.
- Anchor links, the keyboard and "find in page" behave as they do without it.
- One module, called once by each route that has it, so removing it is deleting that
  module and those calls.
- **Kept.** Tried on the home page on 2026-12-13
  (`components/home/patch-scene/smooth-scroll.ts`, 6.2 KB deferred) and the owner decided
  the same day to keep it. On a trackpad its effect is small, because the system already
  smooths scrolling; it shows most with a wheel mouse. The Missions archive has it too,
  from 2026-12-14, through the same module. Mission pages and every other route do not.
- **The Timeline route does not have it**, decided when its sequence was built on
  2026-12-14. Its 6.2 KB would take the route past its limit. The sequence's `scrub`
  already eases the list after the wheel.
- **One thing keeps running once GSAP has loaded**, on the home page and on the Timeline:
  ScrollTrigger schedules an empty callback every frame for as long as it is registered.
  It is the library's own workaround for uneven repaints, it cannot be turned off without
  removing the triggers, and it does no work. No tween of ours runs while its section is
  off screen. Measured on 2026-12-14: about 60 callbacks a second on both routes, none on
  a route without GSAP or under reduced motion.

Note the IA consequence first recorded in [ADR 0003](../docs/adr/0003-motion-stack.md): the
Timeline has its own route, so it moves from "sections with no detail page" into the
view-more list. The home page keeps a Timeline *section* on the native baseline with a
"view more" affordance; the scroll-linked version lives only on the route. Timeline
remains absent from the navbar, as originally specified.

## Weight budgets

The machine-readable source of truth is `apps/web/budgets.json`, and **CI is
authoritative** — this table is the human-readable statement of the same numbers. If they
disagree, the JSON is right and this file needs updating.

| Route | First-load JS (gzipped) | Deferred animation chunk |
| --- | --- | --- |
| `/[locale]` (home) | **≤ 160 KB** | ≤ 60 KB (measured 57.3 KB with the Lenis trial, rounded up as [ADR 0008](../docs/adr/0008-motion-library-scope.md) sets out) |
| Missions (the archive) | ≤ 175 KB | ≤ 55 KB (measured 53.4 KB, rounded up as [ADR 0008](../docs/adr/0008-motion-library-scope.md) sets out). A mission's own page is "every other route": 0 KB |
| Timeline | ≤ 175 KB | ≤ 45 KB (measured 43.9 KB, rounded up as [ADR 0008](../docs/adr/0008-motion-library-scope.md) sets out) |
| Every other route | ≤ 175 KB | **0 KB** |

The first-load numbers were calibrated on 2026-09-03 against the unmodified Next.js 16.3.1 +
React 19.2.8 scaffold. That scaffold's `/` route measured **136.0 KB** gzipped first-load
JS (130.3 KB on `/_not-found`) — React DOM's Fiber reconciler and Next's client runtime,
with no application code. The original 110 / 120 KB figures sat below that floor, so they
could not function as a budget. A later 16.x bump that grows the client runtime is a
reason to re-measure and, if needed, re-calibrate; it is not a reason to treat the gate
as broken.

**The home page still gets the stricter line**, but not because it "carries every
section." Extra sections rendered as Server Components do not add first-load JavaScript.
Home is stricter because sponsors land there, and because the shared layout's client JS
is paid on every route — the home cap is the tripwire for that shared cost plus anything
client-side on the landing page. The 15 KB gap (160 vs 175) is room for an inner route to
have a small page-specific island that home should not.

Headroom above the 136 KB floor is therefore the actual budget this project's code gets:
roughly **24 KB on home, 39 KB elsewhere**. That is enough for a locale switcher, a
mobile nav, and the client bits locale-routing will need. It is not enough for a
client-side UI kit, a browser CMS SDK, or GSAP imported statically. If locale-routing
trips the home cap, that is a real conversation for that change — do not pre-raise these
numbers to make a future change comfortable.

Two things make these numbers work:

- **First-load JS is capped even on L1 routes.** Because the animation library is
  dynamically imported, it is not part of first load — so an L1 route has no claim to a
  larger first load than any other. If an L1 route's first-load number rises, something
  was imported statically that should not have been.
- **The deferred numbers are measured, not estimated**
  ([ADR 0006](../docs/adr/0006-motion-and-budgets.md)):
  - **Home, 60 KB.** The hero's engine is **3.9 KB** gzipped and uses no library. With the
    mission-patch scene the route's deferred chunks measured **47.8 KB** on 2026-12-13
    (GSAP core, ScrollTrigger, the hero engine and the scene's own code), rounded up to
    50 KB as ADR 0008 sets out; it was 45 KB before a sequence existed. SplitText, for the
    headlines, added 3.3 KB the same day (51.1 KB) and the Lenis trial 6.2 KB: **57.3 KB**,
    rounded up to 60 KB. If Lenis is ever removed the limit goes back to 55 KB. First-load
    JavaScript measured 145.8 KB against the 160 KB limit.
  - **Timeline, 45 KB.** The built sequence measured **43.9 KB** of deferred chunks on
    2026-12-14, with 143.6 KB of first-load JavaScript against the 175 KB limit, so the
    limit is the measurement rounded up to the next 5 KB. It was 50 KB while the sequence
    was only planned.
  - **Missions archive, 55 KB.** Measured **53.4 KB** on 2026-12-14 with the assembly
    scene built: GSAP core 26.8 KB, ScrollTrigger 17.1 KB, SplitText 3.3 KB, Lenis 6.1 KB,
    and the scene's own code inside those chunks. Rounded up to 55 KB by ADR 0008's rule,
    which replaced the earlier "the number changes in the ADR". Without Lenis it would be
    50 KB. First-load JavaScript measured 145.0 KB against the 175 KB limit.
- **From 2026-12-13 a limit is set by measurement, per route**
  ([ADR 0008](../docs/adr/0008-motion-library-scope.md)): the measured size of the route's
  deferred animation code, rounded up to the next 5 KB, set in the pull request that builds
  the sequence. A route without a sequence stays at 0. GSAP core, ScrollTrigger and the
  hero's shader are 47.9 KB together, so the home limit rises above 45 KB when its GSAP
  sequence is built. SplitText measured 3.3 KB and Lenis 6.2 KB on the home route.

**three.js is not used, and the reason is that nothing needs it.** The earlier version of
this document expected the hero to need GSAP or three.js and noted that three.js, at about
150 KB gzipped, would not fit. Neither was needed: the quasar is one object seen from one
camera, so it is a single fragment shader drawn on one rectangle, written by hand. three.js
would have added about 150 KB to draw that same rectangle. It is not forbidden. A future
sequence that needs real 3D (models, lighting, a moving camera) must bring measurements and
its own ADR.

## Field performance targets

Weight is a proxy. These are the outcomes, measured by Vercel Speed Insights on real
devices — the only thing that can falsify the whole policy.

| Metric | Target |
| --- | --- |
| LCP | < 2.5s |
| INP | < 200ms |
| CLS | < 0.1 |
| Lighthouse performance (home, one detail page) | ≥ 90 |

No CI job runs Lighthouse as of 2026-12-11 ([ADR 0004](../docs/adr/0004-verification.md));
that last row is a target someone has to check by hand.

## The baseline ships first, always

**Non-negotiable, and it applies to every L1 sequence.**

The un-animated version is built, reviewed and shipped before any enhancement. It is not a
fallback added afterwards; it is the product, and the animation is progressive enhancement
over it. A visitor with JavaScript disabled, a slow connection, reduced motion enabled, or
a phone gets a complete page.

For the hero, that is a server-rendered still image with the title and the subtitle. The
title's letters rise in one after another on load, then the rest of the text follows; this
entrance is CSS, part of the hero's L1 sequence, and absent under reduced motion.
For Missions, it is the static layout, complete without JavaScript: the assembled rocket in
its wrap, the three lines and the part labels. For the Timeline, it is
a horizontally scrollable container with CSS scroll-snap — keyboard accessible, swipeable,
zero JavaScript, and a correct reduced-motion path by construction.

## What every L1 sequence owes

The same four obligations, from [ADR 0006](../docs/adr/0006-motion-and-budgets.md):

1. **A static image or layout shows first.** Server-rendered, complete without JavaScript.
   It is what search engines and slow connections get.
2. **Reduced motion gets the static version**, and the code for the sequence is not
   downloaded.
3. **Phones get a lighter version or the static one.**
4. **It stops when nobody is looking**: off screen, or in a hidden tab.

### The hero owes more, because it draws continuously

- **There are two stills**, both rendered from the same shader and committed as site
  artwork under `apps/web/public/`
  ([ADR 0007](../docs/adr/0007-design-system-and-site-artwork.md)): the **black hole
  alone** (7.2 KB) and the **finished quasar** (15.8 KB), each a 1920 × 1200 WebP. A still
  is what the page paints first; the canvas appears over it only when motion will play.
- **Reduced motion shows the finished quasar still and downloads nothing.** Not a shorter
  animation, and not the black hole: the visitor gets the end of the story.
- **Data saver: it does not start** when the browser reports data saver.
- **A frame-time guard.** The engine measures its own frame time. If frames are slow it
  lowers its resolution once; if they are still slow it removes itself and the still stays.
- **It pauses off screen and in a hidden tab.**
- **Phones get a lower resolution with fewer steps**, not a different animation.

The frame-time guard was written on a fast machine. Until it has been seen working on a
slow phone it is a hypothesis; INP on home in Vercel Speed Insights is what will show if it
is wrong.

Nobody needs to know GLSL to keep the site working: deleting the launcher leaves the still
image, and the page is complete.

## Reduced motion means a genuine non-animated path

**Not a shortened animation.** Playing the same sequence at 2× speed is not a
reduced-motion implementation, and this is where narrative motion differs sharply from
interface motion: at L1 the correct reduced-motion result is usually the static baseline
itself.

Any smooth-scroll must be **fully disabled** under `prefers-reduced-motion`, and the site
must stay navigable without it.

## Mobile

- **The hero** runs the same shader at a lower resolution with fewer steps.
- **Missions** has no pin and no scene below `md`: the rocket stands assembled beside the
  three lines, and GSAP is not loaded.
- **The Timeline always gets the native version on mobile.** Scroll-linked pinning fights
  address-bar resize and momentum scrolling on mobile browsers, and loses.
- The breakpoint for this decision is `md` (48rem) from [tokens.md](tokens.md).

## The Timeline's direction problem

The Timeline runs **rightward from present to past**, which inverts reading-order
expectation. The baseline must make the direction legible **without motion** — an axis
label, a visible "now" marker, or an initial scroll affordance.

If a first-time visitor cannot tell which way is older within a second, the baseline is
wrong, and no amount of scroll-linked polish will fix it.

The Timeline is backward-looking and **distinct from Schedule**, which is
forward-looking. Do not merge them.

---

# Every animation declares three things

Required in the pull request, per
[../.github/PULL_REQUEST_TEMPLATE.md](../.github/PULL_REQUEST_TEMPLATE.md):

```
Tier:            L1 / L2 / L3, and the route
Reduced motion:  what a reduced-motion user sees instead
Mobile:          what a phone gets
```

An animation that cannot answer all three is not finished.

# What CI checks, and what it cannot

[ADR 0004](../docs/adr/0004-verification.md), as amended by
[ADR 0006](../docs/adr/0006-motion-and-budgets.md) and
[ADR 0008](../docs/adr/0008-motion-library-scope.md), enforces: the import-graph rule (no
animation library outside the folder of a designed sequence: the home page's patch scene
and the Missions and Timeline routes), per-route first-load JS,
reduced-motion paths exist, GSAP cleanup on unmount, no animation of a property outside the
allowed list, durations reference tokens, and motion determinism as computed-value
assertions at fixed timeline progress.

**One check is new: WebGL and reduced motion.** A file that creates a WebGL context must
also read `prefers-reduced-motion`, or be imported only by a file that does. Without it the
reduced-motion rule would hold for CSS and GSAP and silently not for the largest animation
on the site. Like the other static checks it is an approximation: it proves a
reduced-motion test exists, not that it is right.

**It cannot tell you whether an animation feels right.** Timing, easing and whether a
sequence reads as intentional are human judgements. A pull request touching motion
attaches a short screen recording and the reviewer watches it. Do not build an agent
screenshot loop to substitute for this — it produces confident output about a question it
cannot answer.

When you cannot judge feel from code, play it at 2–5× duration, step it in the DevTools
animation inspector, test gestures on a real device, and look again the next day.
