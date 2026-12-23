import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Locale } from "../../lib/i18n/segments";
import { sectionAlternates } from "../../lib/i18n/metadata";
import { loadResources, resourcesConfigured } from "./content";
import { RESOURCES_COPY } from "./copy";
import { ResourcesView } from "./resources-view";

export type ResourcesPageProps = { params: Promise<{ locale: string }> };
export function resourcesParams(locale: string, expected: Locale) {
  return resourcesConfigured() && locale === expected ? [{}] : [];
}
export async function resourcesMetadata(params: ResourcesPageProps["params"], expected: Locale): Promise<Metadata> {
  if ((await params).locale !== expected || !resourcesConfigured()) notFound();
  return {
    title: `${RESOURCES_COPY[expected].heading} | KUASAR`,
    description: RESOURCES_COPY[expected].intro,
    alternates: sectionAlternates("resources", expected),
  };
}
/** The route exists with nothing published: the heading and an empty state, never a 404. */
export async function ResourcesPage({ params, locale }: ResourcesPageProps & { locale: Locale }) {
  if ((await params).locale !== locale || !resourcesConfigured()) notFound();
  return <ResourcesView locale={locale} resources={await loadResources(locale)} />;
}
