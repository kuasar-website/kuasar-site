# kuasar-site

The website for **KUASAR** — the Koç University Association of Space & Rocketry, a
student-founded, multidisciplinary rocketry team active since 2022, competing at TEKNOFEST
and the Spaceport America Cup.

It is a bilingual (Turkish and English) promotional and archival site, not an application. It
exists to do two things: get sponsors to the sponsorship material, and get prospective members
to the join form. Everyone else — press, the university, competition judges — is served by the
site being credible.

## Status

Both workspaces exist and run: `apps/web` (the site) and `apps/cms` (Strapi). A redesign of
the site started in December 2026; its record is in [docs/redesign/](docs/redesign/). Do not
treat this section as an inventory of what runs — check the root `package.json`,
`apps/web/package.json` and `apps/cms/package.json` for what actually works today.

## Stack

Next.js 16 (App Router) and TypeScript on Vercel, statically generated with on-demand
revalidation — visitors never wait on a database, and the site stays up when the CMS is down.

Strapi 5 CE on DigitalOcean App Platform with Postgres on Neon, media on Cloudflare R2. One repository, npm
workspaces, Node 24 LTS.

## Running it locally

Requires Node 24 LTS; npm comes with it.

```bash
npm install
npm run dev -w apps/web      # site   → http://localhost:3000
npm run develop -w apps/cms  # Strapi → http://localhost:1337/admin
```

The CMS has an environment template: copy `apps/cms/.env.example` to `apps/cms/.env` and
fill it.

The site has no template. It builds and runs with no variables set; the CMS-backed pages are
then empty. To connect it, create `apps/web/.env.local` with the ones you need:

| Variable | Used for |
| --- | --- |
| `STRAPI_URL` | Where the site reads CMS content from, at build and revalidation. Without it CMS-backed pages show no records; a production build on Vercel fails instead |
| `STRAPI_API_TOKEN` | Read token sent with those requests |
| `NEXT_PUBLIC_SITE_URL` | The public address, used in canonical links, the sitemap and `robots.txt` |
| `REVALIDATE_SECRET` | Shared secret for the publish webhook (`/api/revalidate`) |
| `PREVIEW_SECRET`, `STRAPI_PREVIEW_TOKEN` | Editor preview of drafts (`/api/preview`) |

What each secret must match on the other side is in
[docs/ops/cms-runbook.md](docs/ops/cms-runbook.md). Secrets live in the Vercel and
DigitalOcean dashboards, never in this repository.

## Layout

```
apps/web/            Next.js site → Vercel
  └ public/          Site artwork, small files only       (ADR 0007)
apps/cms/            Strapi CMS → DigitalOcean
content/missions/    Mission content, in git              (no entries committed yet)
content/timeline/    Timeline entries, in git             (no entries committed yet)
design/              Design system: tokens, motion, content model, i18n, brand
docs/adr/            Architecture decisions and why they were made
docs/principles.md   The non-negotiable rules on one page
docs/redesign/       The December 2026 redesign: audit, direction, progress
docs/ops/            Runbook
openspec/            History: the 2026 build used OpenSpec. Frozen, do not add to it
```

Agent tooling (`.agents/`, `.claude/`, `.impeccable/`) is gitignored — install it yourself if
you want it. A fresh clone having none of it is intentional.

## Where to read next

- **[docs/workflow.html](docs/workflow.html)** — start here if you are contributing. How work
  moves through this repository: branch, pull request, review, checks, and the team's
  conventions.
- **[docs/principles.md](docs/principles.md)** — the rules that are not open for
  negotiation, on one page.
- **[docs/HANDOVER.md](docs/HANDOVER.md)** — start here if you have just inherited this
  project. Accounts, domain, deploys, backups.
- **[docs/adr/](docs/adr/)** — the decisions and the reasoning behind them. Read the relevant
  one before undoing anything; each was written for a stranger.
- **[CLAUDE.md](CLAUDE.md)** — instructions for AI agents working in this repository.

Three things that look like bugs and are not: dates are computed in the browser rather than
on the server ([0001](docs/adr/0001-stack.md)), a page may load the
animation library only for a designed sequence ([0008](docs/adr/0008-motion-library-scope.md)), and this repository is public on
purpose — it is what makes branch protection and unlimited CI free
([0005](docs/adr/0005-repository-visibility.md)). All three are deliberate.

## Contributing

Content changes are usually *data* changes, not code changes — adding a talk, event, alumnus
or sponsor happens in the CMS, and missions and the timeline are edited as files in this
repository. If adding a record seems to require editing a component or a layout, that is a
design defect worth reporting.

Work moves through pull requests: branch, open a small pull request with the template filled
in, get one review and green checks. The steps and conventions are in
[docs/workflow.html](docs/workflow.html). A change that contradicts an ADR starts with a new
ADR that supersedes it. The exception to "content is data" is a mission page, which may be
individually designed ([0007](docs/adr/0007-design-system-and-site-artwork.md)).
