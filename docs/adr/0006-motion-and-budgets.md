# 0006 — Motion policy and budgets after the redesign

- **Status:** Accepted, amended 2026-12-13
- **Date:** 2026-12-11
- **Amended by:** [0008-motion-library-scope.md](0008-motion-library-scope.md) — GSAP may load
  on any route with a designed sequence, the home page may have a second sequence, Lenis may
  be tried, and deferred limits are set from measurements. **The three levels, the
  first-load limits and the four obligations of every sequence stand.** The original text is
  left in place.
- **Supersedes:** [0003-motion-stack.md](0003-motion-stack.md)
- **Amends:** [0004-verification.md](0004-verification.md) (the import rule's route list, the
  motion property list, one new static check)
- **Related:** [../../design/motion.md](../../design/motion.md),
  [../redesign/DIRECTION.md](../redesign/DIRECTION.md),
  [0007-design-system-and-site-artwork.md](0007-design-system-and-site-artwork.md)

## Context

[0003](0003-motion-stack.md) was written before any code existed. It allowed a designed
animation on two routes only (home and the timeline), capped the code for it at 45 KB, and
left the home hero's technique undecided.

Four months later the site had no hero animation, no section motion and no animation library
installed. The team's design brief asks for three things 0003 could not give:

1. A signature hero: a black hole that turns into a quasar.
2. A scroll animation on the Missions page: a rocket assembles from its parts, ignites and
   leaves.
3. Calm reveals as sections scroll into view, on every page.

The reasoning in 0003 still holds: most visitors are on phones over Turkish mobile networks,
so first-load JavaScript must stay small, and rules that depend on people remembering them
are broken within two semesters. This ADR keeps that reasoning and changes the numbers and
the route list. [0001](0001-stack.md) says that if the motion policy is relaxed, the stack
decision should be revisited. It was: the first-load limits do not move, and the one new
piece of always-on animation code is 3.9 KB, so the stack decision stands.

## Decision

### Three levels, as before

| Level | What | How | Where |
| --- | --- | --- | --- |
| **L1 Signature** | A designed sequence someone would call "the animation" | See the table below | Three routes |
| **L2 Section** | One reveal as a section enters the view; at most one light parallax per page | CSS scroll-driven animation, `IntersectionObserver` fallback. **No library** | Everywhere |
| **L3 Micro** | Hover, focus, press | **CSS only** | Everywhere |

The tie-break from 0003 stays: it responds to a pointer, L3; to a section entering the view,
L2; it is a designed sequence, L1.

### Three L1 routes

| Route | Sequence | Technique | Library |
| --- | --- | --- | --- |
| `/[locale]` | A black hole becomes a quasar | One hand-written fragment shader on a `<canvas>` | **None** |
| `/[locale]/missions` (`/gorevler`) | A rocket assembles as the page scrolls, ignites and leaves | Inline SVG, scroll-linked | GSAP + ScrollTrigger |
| `/[locale]/timeline` (`/zaman-cizelgesi`) | Vertical scroll moves the timeline sideways | Scroll-linked pin | GSAP + ScrollTrigger |

A fourth L1 route needs its own ADR. So does a second animation library.

### The hero uses no library

0003 expected the hero to need either GSAP or three.js and noted that three.js, at about
150 KB, would not fit. Neither is needed. The quasar is one object seen from one camera, so
it is a single fragment shader drawn on one rectangle.

Measured on the prototype (production build, 2026-12-09):

| What | Measured | Limit |
| --- | --- | --- |
| Hero code, downloaded only when motion will play | **3.9 KB** gzipped | 45 KB |
| First-load JavaScript with the hero's launcher on the page | 138.9 KB | 160 KB |
| Static image, black hole alone (1920 × 1200 WebP) | 7.2 KB | |
| Static image, finished quasar (1920 × 1200 WebP) | 15.8 KB | |

three.js is not forbidden. It is not used because nothing here needs it. A future sequence
that needs real 3D (models, lighting, a moving camera) must bring measurements and its own
ADR, as 0003 required.

### Budgets

`apps/web/budgets.json` is the source of truth; this table is the same numbers.

| Route | First-load JS (gzipped) | Deferred animation code |
| --- | --- | --- |
| `/[locale]` (home) | ≤ 160 KB (unchanged) | ≤ 45 KB (unchanged) |
| Missions | ≤ 175 KB | **≤ 50 KB** |
| Timeline | ≤ 175 KB | **≤ 50 KB** (was 45) |
| Every other route | ≤ 175 KB (unchanged) | 0 KB (unchanged) |

**Why 50.** Pull request #37 measured the timeline's bundle at 46.1 KB: GSAP core 26.9 KB and
ScrollTrigger 17.1 KB are 44.0 KB before a line of our own code. The 45 KB figure in 0003
was an estimate made before anything was built (it assumed 30 KB for the two). 50 KB leaves
about 6 KB for a sequence's own code, which is tight on purpose. The Missions budget is set
to the same number now and is re-measured when that sequence is built; if it needs more, the
number changes here, with the measurement.

The budget check also treated the Turkish timeline route as an ordinary route. Both locales
of an L1 route now use that route's budget.

### What may import what

- `gsap` and its plugins: only by dynamic import, only from the Missions and Timeline route
  folders. The lint rule's path for the timeline never matched the real folder; it is
  corrected.
- `@gsap/react` is not used. It costs about 1 KB and the two sequences need only
  `gsap.context()` with `revert()`, which the existing lint rule already accepts.
- The hero's engine is imported dynamically by a small launcher. Nothing else may import a
  WebGL library.

### Every L1 sequence, the same four obligations

1. **A static image or layout shows first.** It is server-rendered, complete without
   JavaScript, and is what search engines and slow connections get.
2. **Reduced motion gets the static version**, not a shorter animation. The code for the
   sequence is not downloaded.
3. **Phones get a lighter version or the static one.** The hero runs at a lower resolution
   with fewer steps; Missions is unpinned and shorter; the Timeline is the native scroller.
4. **It stops when nobody is looking**: off screen, or in a hidden tab.

The hero has two more, because it draws continuously:

5. It does not start when the browser reports data saver.
6. It measures its own frame time. If frames are slow it lowers its resolution once, and if
   they are still slow it removes itself and the static image stays.

### L2 and L3 rules that change

| Rule | Was | Now | Why |
| --- | --- | --- | --- |
| Properties that may transition or animate | `transform`, `opacity` | Those two, plus colour properties (`color`, `background-color`, `border-color` and its sides, `outline-color`, `text-decoration-color`, `fill`, `stroke`), `clip-path`, `stroke-dashoffset` | None of them triggers layout. `design/tokens.md` already said hover colour changes were fine; the lint rule forbade them |
| Section reveal duration | 450 ms | 600 ms | Over a 24 px rise at section size, 450 ms reads as a twitch |
| Interface motion ceiling | 300 ms | 300 ms | Unchanged |
| Durations are tokens, never literals | Enforced | Enforced | Unchanged |
| A stylesheet that animates must have a reduced-motion block | Enforced | Enforced | Unchanged |

### One new static check

A file that creates a WebGL context must also read `prefers-reduced-motion`, or be imported
only by a file that does. Without it, the reduced-motion rule would hold for CSS and GSAP and
silently not for the largest animation on the site.

### Carried over from 0003 unchanged

No Lenis and no ScrollSmoother. No smooth scrolling of any kind under reduced motion. The
timeline's native scroller ships first and is the permanent fallback. Never call GSAP during
server rendering. Every animation declares its level, its reduced-motion result and its phone
behaviour in the pull request, with a screen recording.

## Consequences

- Home keeps its strict limits and gains its signature for about 4 KB that most first-time
  visitors download after the page is already usable.
- Two routes may now load roughly 50 KB of GSAP. Both are pages a visitor chooses to open,
  not the landing page.
- The hero is custom shader code. Nobody on a future team needs to know GLSL to keep the
  site working: deleting the launcher leaves the static image, and the page is complete.
  Changing how the quasar looks does need someone who can read a shader; the file is
  commented for that reader.
- The frame-time guard was written on a fast machine. Until it has been seen working on a
  slow phone it is a hypothesis. Vercel Speed Insights (INP on home) is what will show if it
  is wrong.
- The static checks remain approximations, as 0004 says. The new WebGL check proves a
  reduced-motion test exists, not that it is right.

## Alternatives considered

**three.js or react-three-fiber for the hero.** The obvious choice for "3D on the web".
Rejected: about 150 KB to draw one full-screen rectangle with a shader on it.

**A rendered video or image sequence.** Looks exactly as designed on every device. Rejected:
megabytes instead of kilobytes on mobile data, a render pipeline nobody on the team owns, and
media that would have to live in git or behind the CMS.

**The SVG and GSAP hero of pull request #57.** Small and already written. Rejected on the
result: three ellipses and two lines do not read as a black hole forming a quasar, which its
own design notes named as the risk.

**GSAP everywhere, including section reveals.** One tool for all motion. Rejected for the
reason 0003 gave: every route would pay for it, and CSS already does reveals.

**Keeping the two-route cap and putting the rocket assembly on home.** Rejected: two
signature sequences on the landing page, the heaviest route, which 0003 also refused.
