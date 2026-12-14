# 0008 — GSAP on any route with a designed sequence, and a smooth-scroll trial

- **Status:** Accepted
- **Date:** 2026-12-13
- **Amends:** [0006-motion-and-budgets.md](0006-motion-and-budgets.md) (which routes may load
  GSAP, how many sequences the home page may have, the ban on Lenis, how a deferred limit is
  set) and [0004-verification.md](0004-verification.md) (the route list of the import rule)
- **Related:** [../../design/motion.md](../../design/motion.md),
  [../redesign/PROGRESS.md](../redesign/PROGRESS.md)

## Context

[0006](0006-motion-and-budgets.md) allowed GSAP on two routes, Missions and Timeline, and
gave the home page one sequence, the quasar, with no library. Every other route got CSS
reveals only.

With the home page built, the team's owner judged it too static below the hero. Its only
motion there is one fade-and-rise per section.

Two of 0006's reasons for rationing the library were reviewed:

1. **Download cost on phones.** This still holds, and it is why the first-load limits do not
   move. GSAP is loaded after the page is visible, so it is not first-load cost.
2. **Upkeep with a team that turns over every year.** 0003 and 0006 both leaned on this: a
   rule people must remember, or a tool they must relearn, is broken within two semesters.
   The owner withdrew this argument for libraries on 2026-12-13: contributors work with
   coding agents, which know GSAP well, and the rules here are enforced by lint and CI, not
   by memory.

That leaves size as the only cost, and size is measurable.

## Decision

### The three levels stay

L3 micro and L2 section motion are CSS on every route, with no library. This does not
change. **GSAP never drives a section reveal or a hover.** The un-animated page is still
complete, and a route with no designed sequence still loads no animation code.

### Which routes may load GSAP

**Any route that has a designed sequence listed in
[design/motion.md](../../design/motion.md).** The fixed list of two routes is gone.

A route joins the list in the pull request that builds its sequence. That pull request must:

1. Add the route's row to the table in `design/motion.md`: the sequence, the technique, the
   plugins.
2. Add the route's folder to the lint rule's allowed zone.
3. Set the route's deferred limit in `apps/web/budgets.json` from a measurement (see
   Budgets).
4. Meet the four obligations of 0006: a static version shows first, reduced motion gets the
   static version and does not download the library, phones get a lighter version or the
   static one, and it stops when nobody is looking.

A new sequence no longer needs its own ADR. It needs those four things, reviewed in the pull
request.

### The home page may have a second sequence

0006 refused two signature sequences on the landing page. That is reversed, narrowly:

- The quasar stays the signature. It keeps its technique: a hand-written shader, no library.
- The home page may have **one** scroll-driven GSAP sequence below the hero. The first is
  the mission patches arriving and settling into their row.
- **At most one pinned section per page**, on every route. A page that holds the scroll
  twice reads as a page that fights the visitor.

### Text choreography

On a route that already loads GSAP, the same library may animate headline text (SplitText:
lines, words or letters arriving in sequence). Rules:

- **At most three headlines per page.** Past that it stops being emphasis.
- The headline is server-rendered as plain text and readable before the library arrives.
  If the library never loads, nothing is missing.
- Split text must stay one string to a screen reader.
- A route may not load GSAP for text alone. Text choreography rides on a designed sequence;
  it does not justify one.

### Plugins

All GSAP plugins ship in the one free `gsap` package. A route may use ScrollTrigger,
SplitText, DrawSVG, Flip and MotionPath. **ScrollSmoother stays out**: one smooth-scroll
tool at most (see below). `@gsap/react` stays unused; `gsap.context()` with `revert()` is
enough and the lint rule already accepts it.

### Lenis, as a trial

0006 banned Lenis. It may now be tried, under these limits:

- **Only on routes that load GSAP.** It starts with the page, as deferred code, and counts
  toward that route's deferred limit. *Edited in place on 2026-12-13 with the owner's
  approval: this limit first read "and only after GSAP has loaded". Built that way, the
  scroll feel changed part of the way down the home page, where GSAP arrives, and the
  change was noticeable. The download is the same size either way; it now also reaches a
  desktop visitor who leaves before the sequence.*
- **Only for a mouse or trackpad** (`pointer: fine`). Touch scrolling stays native.
- **Never under reduced motion.** Lenis is not created at all, which is stricter than its
  own default of running with smoothing off.
- Anchor links, the keyboard and "find in page" must behave as they do without it.
- It lives in one module with one call site, so removing it is deleting that module.

**It is a trial.** The pull request that adds it carries a recording with and without. At
the redesign's closing pass the owner decides to keep or remove it, and the result is
written into `design/motion.md`. If nobody decides, it is removed.

### Budgets

**First-load limits do not change**: 160 KB on home, 175 KB elsewhere. GSAP and Lenis are
dynamically imported, so a first-load number that rises means something was imported
statically that should not have been.

**Deferred limits are set from measurements, per route, in the pull request that builds the
sequence:**

- The limit is the measured size of the route's deferred animation code, rounded up to the
  next 5 KB. That leaves at most 5 KB of slack.
- `apps/web/budgets.json` stays the source of truth. The measurement goes in the pull
  request and in `design/motion.md`.
- A route with no designed sequence stays at 0.

What is known today, from 0006: GSAP core is 26.9 KB and ScrollTrigger 17.1 KB gzipped, and
the hero's shader is 3.9 KB. Those alone are 47.9 KB, above the home route's current 45 KB,
so the home limit will rise. SplitText and Lenis have not been measured in this project, so
this ADR states no number for them.

Raising a limit that was set this way, for a sequence that already exists, is a change the
pull request must argue with a new measurement. It does not need an ADR.

### What does not change

Reduced-motion paths, GSAP cleanup on unmount, the WebGL reduced-motion check, token-only
durations for interface motion, no GSAP during server rendering, and the screen recording
with each animation's pull request. three.js is still not used; 0006 says what it would
need.

## Consequences

- The lint zone and `budgets.json` still hold 0006's lists when this ADR is merged. They
  change in the pull request that builds the first new sequence, with its measurement.
  Until then CI refuses GSAP on the home route, which is correct: nothing there uses it yet.
- More routes will load about 45 to 55 KB after they are visible. On a slow phone that is a
  second or two of background download during which the static page is already usable.
- The number of designed sequences is now limited by review and by the one-pin rule, not by
  a list in an ADR. That is weaker than 0006 on purpose. The measured limit per route is
  what keeps it honest.
- Largest Contentful Paint was already 3.1 to 4.6 s on a simulated slow phone before this
  ADR. Each sequence's pull request measures it before and after; a sequence that makes it
  worse does not merge as built.
- Lenis changes how every scroll on a page feels. If it is kept, it must be re-checked
  whenever a browser changes scroll behaviour. This is the main reason it is a trial.

## Alternatives considered

**Keep 0006 and add motion in CSS only.** Staggered reveals, a hero that reacts to scroll,
count-up figures and line drawing all work without a library, and they are being built
first. Rejected as the whole answer: a pinned scene and choreographed text are not possible
in CSS across the browsers this site supports, and the owner asked for them.

**GSAP on every route, for every animation.** One tool for all motion. Still rejected, for
0006's reason: section reveals do not need it, and every route would pay for it.

**Motion (formerly Framer Motion) for the home page.** Smaller for simple cases and built
for React. Rejected: it overlaps with GSAP, which Missions and Timeline need regardless, and
its React component cannot be made smaller than about 5 KB up front plus a lazy bundle.

**ScrollSmoother in place of Lenis.** It ships with GSAP. Rejected: it wraps the page in its
own scrolling container, which changes more of the page than Lenis does and is harder to
remove.

**Lenis on every route.** Consistent scrolling feel site-wide. Rejected for now: it would
give every route a deferred cost, including those with no sequence. If the trial is kept,
this can be revisited with the measurement.
