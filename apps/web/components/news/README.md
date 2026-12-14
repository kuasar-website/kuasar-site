# News (announcements)

The public pages are `/en/news` and `/tr/duyurular`, inside the shared shell (navigation,
language switcher), with canonical and hreflang metadata. The navigation already links
here. Each announcement also has its own page under them. OpenSpec (history):
`openspec/changes/announcements/`.

## Environment and publishing handoff

- `STRAPI_URL`: server-only CMS origin. A Vercel production build without it fails
  explicitly; an unconfigured local or preview build exposes no News page.
- `STRAPI_API_TOKEN`: optional server-only read token, as for the other sections.

The loader (`lib/cms/announcements-data.ts`) reads **published** `announcements` only,
following every pagination page, and maps each row with `lib/cms/announcements.ts`. A
configured CMS that is unreachable, unauthorized or returns invalid data fails the build
with a runbook reference; it is never silently shown as an empty list. On `/tr`, each
document shows its Turkish variant or, silently, its English one, with `lang="en"` on that
article. `/en` never shows a Turkish-only announcement.

Every fetch uses force-cache, indefinite revalidation and the tag **announcements**
(`CACHE_TAGS.announcements` in `lib/strapi/registry.ts`). Both routes are statically
generated, reject request-time APIs and have no time-based revalidation. A Strapi publish,
unpublish or delete reaches the page through `/api/revalidate`, like every other section,
including the known first-reload gap (publish-integration task 6.4).

**No Draft Mode branch.** Announcement preview isn't enabled (registry `preview: false`),
and the preview token is scoped to the four previewable types only. So an editor with a
Draft Mode cookie from another section still sees published News here, never a draft or an
error. Enabling Announcement preview is its own change: registry, `apps/cms/src/preview-url.ts`,
the preview token's scope, and a loader preview branch.

## Rendering

- Zero announcements: the page exists with an explicit empty message, never a 404, and is
  left out of the sitemap until at least one is published.
- The list is one card per announcement: cover image, pinned marker, date and time, title
  and excerpt. The whole card links to the announcement's own page. Each card keeps its
  slug as its id, so an old `/en/news#slug` link still lands on the right card.
- **Each announcement has its own page**, `/en/news/<slug>` and `/tr/duyurular/<slug>`,
  with the body. The slug is localized in the CMS: `/tr` uses the Turkish slug, or the
  English one when it shows the English text. An announcement written only in Turkish
  has no `/en` page; its hreflang names only the page that exists and the language
  switcher sends the visitor to the English home page with its notice.
- **A new announcement needs no deploy.** The `[slug]` segment is the only one in News
  with `dynamicParams = true`: an announcement published after the last deploy is built
  on its first visit, after the publish webhook has revalidated the `announcements` tag.
  An unknown slug, a draft's slug and a Turkish slug under `/en` are 404s. The reason
  `dynamicParams = false` is set per page and not on the layout is in
  `app/[locale]/layout.tsx`.
- **Date and order: `announcementDate`, never `publishedAt`.** Editors set
  `announcementDate` (required, shared by both locales). The page shows it as date plus
  24-hour time in Europe/Istanbul, e.g. "Monday, October 5, 2026 · 14:30" / "5 Ekim 2026
  Pazartesi · 14:30". The order is pinned, then `announcementDate` newest first, then
  `documentId`. Strapi resets `publishedAt` on every republish, so sorting on it would move
  a corrected old announcement to the top. `tests/news/strapi-order.mjs` proves this can't
  happen.
- `body` is editor Markdown, rendered by `body.ts` into `MissionProse` blocks. It never
  throws: anything unsupported (images, raw HTML, quotes, code, unsafe links) degrades to
  plain text, so an editor's formatting can't break a build or a revalidation.
- The cover image goes through `toMediaImage`/`MediaImage`: approved media host,
  dimensions, and alt text in the visitor's locale are all required.

## Tests

- `lib/cms/announcements.test.ts`, `lib/cms/announcements-data.test.ts` (Tier A `test:cms`)
  and `components/news/body.test.ts`.
- `tests/news/check-routes.mjs` (Tier B news): real builds at zero and many announcements
  against a synthetic Strapi, including each announcement's page and one published after
  the build.
