# Native timeline baseline — DEV 5

`Timeline` is a server-compatible presentation component. Import it from a Server
Component and provide validated entries from the git-content pipeline once that
pipeline lands. It does not fetch content, compute today's date or install a
client carousel. It has no runtime dependency beyond the existing React workspace.

Use a unique `id` per instance, `locale: "tr" | "en"`, and `entries`. Dates must be
validated ISO date-only values from the loader. The component copies and sorts the
input, newest first. The `body` is already-localized, trusted rendered content;
it is not an HTML string. The adapter owns MDX compilation and incomplete locale
resolution. Supply `availableTranslationHref` for incomplete content so the
required notice appears. Images require intrinsic dimensions and meaningful alt
text (or empty alt for decorative imagery).

Pass `viewMoreHref` for the home variant only when the matching timeline route
exists. Omit it on the full route. Empty entries return `null`. The eventual route
must additionally return its localized not-found response for empty content.

## Current delivery boundary

The component is preparation, not a completed production route. The upstream git
loader and locale routes are absent on this base. Do not work around that by
adding mock production content, a second loader, or an independent locale router.
The remaining integration steps are in
`openspec/changes/timeline-baseline/tasks.md`. Home composition belongs to DEV 2;
git-content-pipeline and locale-routing belong to DEV 3. No CMS or hosting edits
are needed for this preparation.

## Verification

From the repository root, after `npm ci`:

```
node --test tests/timeline/baseline.test.mjs
npm run typecheck --workspace web
npm run lint --workspace web
npm run stylelint
```

The eight SSR tests check zero/one/fifty records, stable descending order without
mutating input, the year shown from the ISO date, bilingual notices and optional imagery. They do
not prove visual layout or keyboard scrolling. They use the existing TypeScript
compiler and the web workspace's React version, so the CMS React version cannot
contaminate rendering.

The `Tier B timeline baseline` workflow runs the SSR tests and isolated browser
fixture against the actual component and production token stylesheet. Run it locally:

```
npm ci --prefix tests/timeline
npm exec --prefix tests/timeline -- playwright install chromium firefox
npm --prefix tests/timeline test
```

Browser scenarios cover both locales with JavaScript disabled, zero/one/fifty
entries, arrow-key scrolling, tab access to every card/link and escape from the
region, 320px/768px/1280px widths, and reduced-motion (no snap or smooth scroll).
Chromium additionally checks a native touch gesture; that CDP-only case is skipped
in Firefox. Fixture content is synthetic and is never used by production routes.
Test empty production routes after integration. Measure real route budgets then;
passing fixture tests does not establish route performance or complete integration.
A real-device visual/copy review remains required.

## Route preparation

Use `headingLevel={1}` on the future full page; default 2 is for a home section.
Use `timelineEntryFragment(instanceId, entryId)` when linking to an entry in another
locale, with the destination instance ID. See the OpenSpec integration.md for the
actual upstream contract mapping and unresolved rendering/image decisions.

## Merged content integration (2026-09-28)

`TimelineSection` is the server component for DEV 2's home composition. It uses
`loadTimelineEntries()` and omits both section and link when no records exist.
The dedicated routes are `/en/timeline` and `/tr/zaman-cizelgesi`; the other
locale/segment combinations return 404. No real history is invented.

Captions are compiled on the server with `@mdx-js/mdx`. Markdown emphasis and links
render as markup; executable MDX/HTML is rejected because captions are data.
For an optional `index.json` image, add exactly one `![localized description](/path)`
in each locale body. The asset must exist under `apps/web/public`; `sharp` reads
its intrinsic dimensions. No asset metadata or guessed alt text is added to the
shared loader schema. Missing titles/images/alternatives fail with the record path.

An incomplete locale displays the complete other locale with its `lang` and a
visible notice. If both are incomplete, the requested content keeps its notice
without a fictitious available-version link. Calendar dates and offset-qualified
instants sort by their parsed value; rendering never reads the current time.

Sitemap discovery includes populated timeline routes only when
`NEXT_PUBLIC_SITE_URL` is configured. It never publishes the unresolved domain
placeholder. Other section owners remain responsible for their own entries.

## Redesign (December 2026)

The entries now exist, in `content/timeline/`. The strip is drawn in the new design: one
hairline axis, a tick and a year per entry, no cards. Things a future editor should know:

- **Only the year is printed.** `index.json` needs a full ISO date to sort by, but most
  days are not on record. The `<time>` element keeps the full value in `datetime`; if a
  day matters to readers, write it in the caption, as the Galactic Summit entry does.
- **Links to mission pages go in the caption**, as Markdown links, one per language file.
  `index.json`'s `link` is a single address for both languages, and mission addresses
  differ by language (`/en/missions/…`, `/tr/gorevler/…`).
- **Mission patches are reused** from `apps/web/public/missions/<id>/patch.webp` and shown
  at badge size. Photographs do not go in git (ADR 0007).
- **The route has a scroll sequence** on wide screens, in
  `apps/web/app/[locale]/(timeline)/_signature/`. It wraps this component and finds the
  strip by the `data-timeline-stage` mark, so keep that mark, the `role="region"` strip and
  the `ol` inside it. Its browser test is `tests/timeline/sequence.browser.ts`, which
  `node tests/timeline/check-routes.mjs` runs against a production build.
- **On the home page** the component's own heading is visually hidden, because the home
  section prints a heading above it. It is still there for assistive technology.
