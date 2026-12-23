import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Locale } from "../../lib/i18n/segments";
import { sectionAlternates } from "../../lib/i18n/metadata";
import { AlumniView } from "./alumni-view";
import { loadPatches, loadPeople, peopleConfigured } from "./content";
import { PEOPLE_COPY } from "./copy";
import { TeamView } from "./team-view";

type PeopleSection = "team" | "alumni";
export type PeoplePageProps = { params: Promise<{ locale: string }> };

export function peopleParams(locale: string, expected: Locale) {
  return peopleConfigured() && locale === expected ? [{}] : [];
}
export async function peopleMetadata(params: PeoplePageProps["params"], expected: Locale, section: PeopleSection): Promise<Metadata> {
  if ((await params).locale !== expected || !peopleConfigured()) notFound();
  return {
    title: `${PEOPLE_COPY[expected][section].heading} | KUASAR`,
    alternates: sectionAlternates(section, expected),
    // Lists of named people are reachable but never indexed, so that unpublishing someone
    // removes them (README.md). robots.txt must NOT block these routes, or crawlers can't
    // read this. The Alumni page's only own links are personal LinkedIn profiles: nofollow.
    robots: { index: false, follow: section === "team" },
  };
}
/** The routes exist with nobody published: the heading and an empty state, never a 404. */
export async function PeoplePage({ params, locale, section }: PeoplePageProps & { locale: Locale; section: PeopleSection }) {
  if ((await params).locale !== locale || !peopleConfigured()) notFound();
  const { members, alumni } = await loadPeople();
  const patches = loadPatches(locale);
  return section === "team"
    ? <TeamView locale={locale} members={members} patches={patches} />
    : <AlumniView alumni={alumni} locale={locale} patches={patches} />;
}
