# Principles

This page lists the rules of this project that are not open for negotiation, one or two lines
each, with a pointer to the document that argues it. It decides nothing itself: where it
disagrees with an ADR in `docs/adr/`, the ADR wins and this page has a bug to fix.

To change a rule, write a new ADR that supersedes the one behind it, then update this page.

## Who this is for

- Two audiences, neither ranked: sponsors (reach Connect Us or the sponsorship material) and
  prospective members (reach Join Us). Everyone else is served by the site being credible.
- Five contributors, yearly turnover. Write every artifact for someone who joins in three
  years and finds nobody left who built this.

## Stack

- Settled, not open for renegotiation: Next.js App Router and TypeScript on Vercel; Strapi 5
  on DigitalOcean App Platform with Postgres on Neon; media on Cloudflare R2. One repository,
  npm workspaces, Node 24. [ADR 0001](adr/0001-stack.md), [ADR 0002](adr/0002-cms.md)
- The repository is public on purpose; that is what makes branch protection and unlimited CI
  free. [ADR 0005](adr/0005-repository-visibility.md)

## Rendering and time

- Pages are statically generated and revalidated on demand. A page view never fetches from
  Strapi. Never add a cron or time-based revalidation. [ADR 0001](adr/0001-stack.md)
- Past, live and upcoming are worked out in the browser. The server sends raw ISO dates and
  renders the neutral form. [ADR 0001](adr/0001-stack.md)

## Content

- Missions and the timeline live in git. Everything else lives in Strapi. An entity is never
  split across both. [ADR 0002](adr/0002-cms.md), [design/content-model.md](../design/content-model.md)
- Adding a talk, event, person, sponsor, timeline entry or any other record is a data
  operation. Never edit a component or a layout to add one.
  [design/content-model.md](../design/content-model.md)
- The one exception: a mission page may be individually designed, so a new mission may need
  some development. Its row in the archive is still data only.
  [ADR 0007](adr/0007-design-system-and-site-artwork.md)
- Media never goes in git. The named exception is site artwork: files that are part of the
  design, each under 150 KB, in `apps/web/public/`, including one patch per mission.
  [ADR 0002](adr/0002-cms.md), [ADR 0007](adr/0007-design-system-and-site-artwork.md)

## Languages

- Turkish and English are both first-class and go in the same pull request. Both are
  path-prefixed with fully localized URL segments. [design/i18n.md](../design/i18n.md)
- Event brand names (Galactic Summit, Stellar Talk, Nebula Night) stay English; generic
  sections translate. [design/i18n.md](../design/i18n.md)
- A missing translation of CMS content falls back silently; a missing translation of git
  content shows a visible notice. [design/i18n.md](../design/i18n.md)

## Motion

- Three tiers. L3 micro: CSS only, no exceptions. L2 section: no library. L1 signature: a
  designed sequence, on a route listed in design/motion.md. At most one pinned section per
  page. [ADR 0006](adr/0006-motion-and-budgets.md),
  [ADR 0008](adr/0008-motion-library-scope.md), [design/motion.md](../design/motion.md)
- The home hero is a hand-written WebGL shader with no library. GSAP may be imported only on
  a route with a designed sequence, dynamically, and never for a section reveal or a hover.
  Lenis is a trial: mouse and trackpad only, never under reduced motion.
  [ADR 0008](adr/0008-motion-library-scope.md)
- Deferred animation code: each route's limit is its measured size rounded up to the next
  5 KB, and none on a route without a sequence. The first-load JavaScript limits are
  unchanged. [ADR 0008](adr/0008-motion-library-scope.md),
  [design/motion.md](../design/motion.md)
- The un-animated version ships first and stays as the fallback. Every animation has a real
  non-animated reduced-motion path and a phone fallback. A canvas does not start under
  reduced motion, and a static image shows first. [ADR 0006](adr/0006-motion-and-budgets.md)

## Type and colour

- Anton for headlines, Michroma for short labels, Inter for body text, navigation and
  buttons. All three cover Turkish in full, so both locales use the same faces.
  [ADR 0007](adr/0007-design-system-and-site-artwork.md), [design/brand.md](../design/brand.md)
- Uppercase is applied in CSS under the right `lang`, never typed into the text. Only CSS
  under `lang="tr"` turns `i` into `İ` and `ı` into `I` correctly.
  [ADR 0007](adr/0007-design-system-and-site-artwork.md)
- The palette is measured from the team's own artwork.
  [ADR 0007](adr/0007-design-system-and-site-artwork.md), [design/tokens.md](../design/tokens.md)
- Orange (the `fire` colour) is semantic: launch, ignition, live, upcoming, and the one
  primary action in view. Never decoration. [design/tokens.md](../design/tokens.md)

## Privacy, secrets and accounts

- No third-party analytics, embeds, pixels or tag managers. KVKK is unresolved. Google Forms
  may be linked, never embedded. [ADR 0001](adr/0001-stack.md), [ADR 0002](adr/0002-cms.md)
- Git history cannot be erased, so never commit a secret. The content snapshot leaves out
  drafts and the whole People entity (members and alumni) so that an erasure request can be
  honoured; people therefore have no backup, on purpose, and no real name goes into git. [ADR 0002](adr/0002-cms.md),
  [ADR 0005](adr/0005-repository-visibility.md)
- No account is ever on a member's personal card. [ADR 0002](adr/0002-cms.md),
  [HANDOVER.md](HANDOVER.md)

## Working with libraries

- Check current documentation before writing against Next.js App Router, Strapi 5 or GSAP.
  All three change faster than memory or model training data.
