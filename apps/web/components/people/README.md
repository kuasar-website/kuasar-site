# People: the Team and Alumni pages

`/en/team` and `/tr/ekip` show the current members as an organisation tree. `/en/alumni` and
`/tr/mezunlar` list everyone who has left, in one flat list. Both read one CMS type, Person
(`design/content-model.md`), so moving someone from one page to the other is changing
`membership` from `member` to `alumni` and publishing. Team is in the header, the phone menu
and the footer; Alumni is in the footer and at the end of the Team page.

Personal data: read `docs/adr/0002-cms.md`, "Known debt: KVKK", before changing anything here.
**Real names never go into git**: not in a test, a fixture, the mock CMS or a commit message.

## Privacy

- `consentRecordedAt` and `consentSource` are `required` and `private` in the schema: nobody
  is published without them, and the Content API never returns, filters or sorts on them.
- `linkedinUrl` is `private` too. The CMS adds it to the list for alumni only
  (`apps/cms/src/api/person/controllers/person.ts`), so a current member's address is never
  public, not even through the CMS's own API.
- The loader (`lib/cms/people.ts`) is a **canary**: if a response ever carries a consent
  field, or a LinkedIn address on a member, the build fails and names the field, never the
  value. `tests/cms-drafts/check.mjs` proves all of this against a real Strapi.
- **Neither page is indexed**: `noindex`, and left out of the sitemap. ADR 0002 promises that
  unpublishing someone removes them, and a search index of named people works against that.
  `robots.txt` must never block these routes, or a crawler could not read the `noindex`.
- No photos, for anyone.

## Environment and permissions

- `STRAPI_URL`: server-only CMS origin. A Vercel production build without it fails
  explicitly; an unconfigured local or preview build exposes neither page.
- `STRAPI_API_TOKEN`: optional server-only read token, as for the other sections.
- **The Public role needs `find` on Person**, and nothing else (`docs/ops/cms-runbook.md`).

**While the CMS answers 403 or 404** (the permission is not granted, or the CMS with this type
is not deployed yet) both pages show their empty state and the build prints a `[people]`
warning. The site and the CMS deploy separately, and a missing list must not hold back the
site. Every other failure (unreachable, 401, 5xx, a malformed row) fails the build.

Published people only, one request for both pages, force-cache, `revalidate: false`, the
`people` tag. A publish reaches the pages through the revalidation webhook. Draft Mode
preview is off, and the preview token is never scoped to Person.

## Patches

A person's `missions` are mission ids from `content/missions/`. An id that does not exist
there is dropped with a warning in the build log: failing would also hold back a removal.

- On **Team** a patch means an *earlier* mission. Koçbaşı is both a team and a mission, so its
  patch stands beside the team's name and is not repeated on its members.
- On **Alumni** every mission is shown.

## The tree

The markup is a nested list: KUASAR, the teams, the sub-teams, the names. The shape is
`TEAM_TREE` in `lib/cms/people.ts` and the labels are in `copy.ts`; a new sub-team also needs
a `branch` value in the CMS schema. An empty sub-team is not drawn.

| | What a visitor gets |
| --- | --- |
| 72rem and wider | Four columns with lines; they draw as the page scrolls |
| 48 to 72rem | The two teams stacked on a trunk at the left, two columns each |
| Phones, reduced motion, print | Grouped lists, no lines, no motion |
| No JavaScript | The same as with it: there is no client component |
| No scroll timelines | The finished tree, still |

All lines are CSS and one inline SVG curve. They share one drawing front, `--front`, a fixed
height above the bottom of the screen, so the pieces join up at any scroll speed.

## Entering many people at once

`scripts/people/import.mjs` creates people from a local JSON file. Its header says how.

## Tests

- `lib/cms/people.test.ts` (Tier A `test:cms`) and `scripts/people/import.test.mjs`.
- `tests/people/check-routes.mjs` (Tier B people): production builds against a synthetic Strapi.
- `tests/cms-drafts/check.mjs` (Tier B CMS drafts): the schema, the private fields and the
  import against a real Strapi.
