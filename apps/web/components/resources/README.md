# Resources

The public pages are `/en/resources` and `/tr/kaynaklar`, inside the shared shell, with
canonical and hreflang metadata. The page lists the team's documents and training material as
files to download. Every file is uploaded by an editor in the CMS (the Resource type,
`design/content-model.md`); none is in git.

It is linked from the footer and the phone menu (`components/shell/navigation.ts`), not from
the header's row of sections.

## Environment and publishing handoff

- `STRAPI_URL`: server-only CMS origin. A Vercel production build without it fails
  explicitly; an unconfigured local or preview build exposes no Resources page.
- `STRAPI_API_TOKEN`: optional server-only read token, as for the other sections.
- **The Public role needs `find` on Resource**, and nothing else. A Super Admin grants it in
  the Strapi admin: Settings → Users & Permissions plugin → Roles → Public → Resource →
  tick `find` → Save. Then redeploy the site, or publish a Resource.

**Without that permission the page is empty, and the build still passes.** Strapi answers
403, the loader treats that one status as "nothing to list" and prints
`[resources] Strapi HTTP 403` in the build log. This is deliberate and different from the
other sections, whose builds fail on a 403: the page shipped before the permission was
granted, and a missing permission on a list of downloads must not take the whole site's
deploy down. Every other failure (unreachable, 401, 5xx, a malformed row) fails the build.

The loader (`lib/cms/resources.ts`) reads **published** content only: every page of
`GET /api/resources` with the file populated, force-cache, `revalidate: false`, the
`resources` tag. The routes use `dynamic = "error"`, so no visitor request can fetch Strapi.
A publish reaches the page through the revalidation webhook (`lib/strapi/registry.ts`).
Draft Mode preview is off for this type.

## Language

A Resource's locale is the language of its file.

- `/en/resources` lists the resources that have an English version.
- `/tr/kaynaklar` lists every resource: in Turkish where a Turkish version exists, otherwise
  the English one, marked `lang="en"` and labelled "İngilizce". There is no notice.
- A resource that exists only in Turkish does not appear on `/en`.

Both pages sort by the title in the page's language.

## The file

A row links straight to the file on `https://media.kuasar.org` and opens it in a new tab.
The loader fails the build, naming the resource, when a file is on any other host, is an
image, video or audio file, or has no extension. The row shows the extension and the size
Strapi recorded ("PDF · 2.4 MB").

## Layout and motion

A page head, then one ledger of rows: format and size, title and description, a Download
link. There is no category, on purpose (`design/content-model.md`). Nothing moves but the
link's hover; there is no client component.

## Tests

- `lib/cms/resources.test.ts`: the mapper and loader.
- `tests/resources/check-routes.mjs`: production builds against a synthetic Strapi: nothing
  published, the API refusing (403), everything populated, and a file off the media host
  that must fail the build.
