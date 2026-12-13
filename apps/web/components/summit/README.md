# Galactic Summit

Two pages, the same in both locales (the brand segment is not translated):

- `/<locale>/galactic-summit`: the index. What the Summit is, then one row per published
  edition, newest year first, with the emblem, date, place and the edition's purpose as its
  summary. `SummitIndexView`.
- `/<locale>/galactic-summit/<year>`: that edition's own page. `SummitEditionView`.

The design is the December 2026 redesign (`docs/redesign/DIRECTION.md`, "a different room
in the same building"). `openspec/changes/galactic-summit/` is the history of the first
build and still explains the data rules below.

## Editions: a new year is a CMS entry

One Strapi entry per year. Adding a year is a **data operation**: publish the edition. Its
row appears on the index and its page exists at `/galactic-summit/<year>`, **without a
deploy**. Nothing in the code names a year.

| Published editions | Result |
| --- | --- |
| none | The index shows "Details of the next Galactic Summit will be announced soon." No year page exists |
| one or more, exactly one `isCurrent` | The index lists them all; each has its page |
| one or more, **none** `isCurrent` | **Build fails**, listing every year and documentId |
| more than one `isCurrent` | **Build fails**, listing the current years and documentIds |

`isCurrent` no longer changes the layout. It still must be set on exactly one edition (the
home page's Summit banner shows that one), so the rule and its build failure stay.

**How a new year appears without a deploy.** `[year]/page.tsx` sets `dynamicParams = true`,
so a year that was not in the last build is rendered on first request and then cached like
any other page. The page answers 404 for anything that is not a published edition's year.
This only works because the root layout does **not** set `dynamicParams = false` (one
closed segment closes the whole route); every other page sets it for itself. See the note
in `app/[locale]/layout.tsx`. As with every CMS page here, the first request after a
publish can still show the old state (`lib/strapi/README.md`, "Known gap").

**The emblem** is the drawing from the official lockup (clock tower and dish) without the
lettering, `public/brand/galactic-summit-mark.webp`, built by
`scripts/brand/build-artwork.mjs`. Every edition uses it and the year is set in type, which
is why a new year needs no artwork and no code. A per-edition emblem would be a new CMS
field: a content-model change, not made here.

**Editor fix:** open the editions named in the message in the Strapi admin, leave exactly
one marked current, and publish. The page never guesses, and the last good deployment
keeps serving while the build is failing.

## Per-year theming, bounded (ADR 0002 decision 7)

Only `accentToken` (aurora / ion / violet / ember), `heroTreatment` (still / wash /
gradient) and `backgroundImage` vary. There is one layout for every year.
- **The accent:** `data-accent` maps to an existing `--color-summit-*` token. It is used
  only on the year page's image frame and the short rule under its title. The index uses
  no accent.
- **Ember guard:** buttons, links, focus rings, the Upcoming/Live badge and text never use
  the accent. A browser test checks every accent × treatment combination for this.
- **Treatments:**
  - `still`: the image, unmodified;
  - `wash`: the image under an accent wash;
  - `gradient`: an accent gradient, over the image if there is one; without an image it is
    a thin band of the accent.
- **Images are required for still and wash.** For the current edition, `still` or `wash`
  without a `backgroundImage` fails the build. Choose `gradient` or add the image.
- **Adding a new accent or treatment value** is a code change (a token plus this CSS),
  never a CMS-only change.

## Media, the PDF and registration

- **Images:** `backgroundImage`, speaker portraits and photos go only through `toMediaImage`
  and `MediaImage`. Alt text follows the page's locale.
- **"Become a Partner (PDF)" / "İş ortağımız olun (PDF)":**
  - The file is accepted only if it is `https` on `media.kuasar.org` with no credentials,
    has a `.pdf` path, and has MIME type `application/pdf`. Anything else fails the build.
  - It is a plain link, never the image resizer, and opens in a new tab.
  - Opening it calls `trackSponsorshipPdfOpened()` (`lib/analytics/events.ts`). Without
    JavaScript the link still works, and only the event is lost.
  - With no PDF attached, nothing renders.
- **Registration:**
  - With `registrationUrl` set, "Register" / "Kayıt ol" is the year page's single Primary
    CTA and opens in a new tab.
  - With it null, the plain text "Registration opens soon" / "Kayıtlar yakında" is shown.
    It is never a disabled button.
  - **After the Summit's day neither is shown.** Editors rarely clear the form link the day
    after. The server HTML still carries the Register link (the page works without
    scripts); the browser removes it once its clock says the day has passed. "Opens soon"
    is the other way round: with a date it appears only in the browser, before the day.
    An edition without a date shows either as a plain fact.

## Sponsors: a placeholder, never a name or a logo

The CMS relates editions to sponsors, but sponsor display is **held until trademark
permission is recorded per sponsor**. The loader never requests `sponsors` (the populate
list omits it), so the page cannot render a name or a logo. The year page has a Sponsors
section with four empty, `aria-hidden` slots and one sentence saying logos appear once
each sponsor has approved their use. The relation's existence is not permission. When
permission is recorded, this section is where sponsors go.

## Time

The date renders neutrally on the server, in the Istanbul calendar. After mount,
`SummitDayBadge` compares Istanbul **calendar days** using the browser clock only:
- before the Summit's day: **Upcoming / Yaklaşan**;
- on that day: **Live / Şimdi**;
- after it: no badge.

The schema has a single datetime, so no duration is invented. Server HTML never contains
time-derived state.

**Follow-up:** `lib/summit/time.ts` has its own `istanbulDayKey`. Schedule-calendar
(PR #35) has an identical helper. Consolidate both into one shared helper once both have
merged.

## Locale behaviour

On the Turkish pages, a Turkish publication replaces the English one per document.
English-only editions fall back with `lang="en"` on their purpose, programme and contact
text, so every year has a page in both languages. The English pages show English
publications only. "Galactic Summit" stays English
in both locales.

## Environment and publishing handoff

- `STRAPI_URL`: server-only CMS origin. Without it, no Summit page is generated, and a
  Vercel production build fails explicitly.
- `STRAPI_API_TOKEN`: an optional server-only read token.
- `NEXT_PUBLIC_SITE_URL`: the site origin, used by the metadata and the sitemap.

Every fetch uses `force-cache`, no time-based revalidation, and tag **`galactic-summit`**.
publish-integration's registry (`lib/strapi/registry.ts`) maps Galactic Summit to that
tag, and `/api/revalidate` calls `revalidateTag('galactic-summit', 'max')` on publish,
unpublish, update or delete in either locale (both locales and the sitemap are covered;
no `revalidatePath`, which 404s these routes). Draft Mode preview reads drafts with the
server-only `STRAPI_PREVIEW_TOKEN`. Never add a cron.

## Verification

From the repository root, after `npm ci` and `npm ci --prefix tests/summit`:

- `TZ=UTC node --test apps/web/lib/summit/*.test.ts`, repeated with
  `TZ=America/New_York`. Covers:
  - the loader, the current-edition invariant and every validation failure;
  - PDF host and MIME rules, and that sponsors are never populated;
  - locale fallback and the Istanbul calendar-day state.
- `npm --prefix tests/summit test` (after
  `npm exec --prefix tests/summit -- playwright install chromium firefox`). Runs in
  Chromium and Firefox, in both locales, and covers:
  - the no-JS baseline of both pages, hydration, and Upcoming → Live → none across
    Istanbul midnight under three device zones;
  - registration as a link or label and neither after the day, the partner link present
    or absent, and the analytics event (stubbed `window.va`);
  - every accent × treatment with the ember guard, and the sponsor placeholder holding no
    name, logo or link;
  - zero, one, sparse and many editions, keyboard focus, reduced motion, 320px, and axe
    before and after mount.
- `node tests/summit/check-routes.mjs` runs real production builds against a synthetic
  Strapi. It covers:
  - the build failing for none-current, two-current, a bad PDF host, and still without an
    image;
  - 0, 1 and 4 editions, on the index and on each year page;
  - prerendering without revalidation, and zero CMS requests while serving;
  - the sitemap, switcher, sponsors absent, and budgets;
  - unknown years, unknown locales and unknown pages all answering 404;
  - a 2027 edition published after the build appearing through the webhook alone.

CI runs all three in `.github/workflows/tier-b-summit.yml`. Live image, resizing, alt-text
admin, CLS, real PDF, Vercel analytics and publish-to-live checks are manual acceptance
(tasks.md section 6).
