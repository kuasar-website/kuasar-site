import "server-only";
import { cache } from "react";
import { fetchPeople } from "../../lib/cms/people";
import type { Locale } from "../../lib/i18n/segments";
import { missionViews } from "../missions/model";

/** No placeholder CMS or fabricated records when an environment is not connected. */
export function peopleConfigured() {
  if (!process.env.STRAPI_URL && process.env.VERCEL_ENV === "production") {
    throw new Error("Team and Alumni require STRAPI_URL in production; see components/people/README.md");
  }
  return Boolean(process.env.STRAPI_URL);
}

export type Patch = { readonly id: string; readonly name: string; readonly year: number; readonly src: string };

/** Every mission's patch, oldest first: the order patches are shown in. */
export function loadPatches(locale: Locale): Patch[] {
  const when = ({ launchDate, year }: { launchDate: string | null; year: number }) => launchDate ?? String(year);
  return missionViews(locale)
    .sort((a, b) => when(a.facts).localeCompare(when(b.facts)))
    .map(({ id, name, facts }) => ({ id, name, year: facts.year, src: facts.patch }));
}

/** Build/revalidation only; the routes are static and never fetch per request. */
export const loadPeople = cache(async () =>
  fetchPeople({
    origin: process.env.STRAPI_URL!,
    token: process.env.STRAPI_API_TOKEN,
    missionIds: loadPatches("en").map(({ id }) => id),
  }),
);
