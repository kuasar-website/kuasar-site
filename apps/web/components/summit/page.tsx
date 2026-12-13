import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DEFAULT_LOCALE, LOCALES, type Locale } from "../../lib/i18n/segments";
import { sectionAlternates } from "../../lib/i18n/metadata";
import { loadSummit, renderMediaImage, summitConfigured } from "./content";
import { editionPath, editionsOf, SummitEditionView, SummitIndexView } from "./summit-page";

export type SummitPageProps = { params: Promise<{ locale: string }> };
export type SummitYearPageProps = { params: Promise<{ locale: string; year: string }> };
const isLocale = (value: string): value is Locale => LOCALES.some((locale) => locale === value);

/** The segment is the brand name in both locales, so one route serves both. */
export function summitParams() {
  return summitConfigured() ? [{}] : [];
}
export async function summitMetadata(params: SummitPageProps["params"]): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale) || !summitConfigured()) notFound();
  return { title: "Galactic Summit | KUASAR", alternates: sectionAlternates("galactic-summit", locale) };
}
/** The route exists with zero editions: an explicit message, never a 404. */
export async function SummitPage({ params }: SummitPageProps) {
  const { locale } = await params;
  if (!isLocale(locale) || !summitConfigured()) notFound();
  return <SummitIndexView locale={locale} data={await loadSummit(locale)} />;
}

/** The years published when the site was built. A year published later is rendered on its first visit. */
export async function summitYearParams(locale: string) {
  if (!isLocale(locale) || !summitConfigured()) return [];
  return editionsOf(await loadSummit(locale)).map((edition) => ({ year: String(edition.year) }));
}
/** Only a published edition's year is a page; anything else is a 404, checked before the CMS data is read. */
async function editionFor(params: SummitYearPageProps["params"]) {
  const { locale, year } = await params;
  if (!isLocale(locale) || !summitConfigured() || !/^\d{4}$/.test(year)) notFound();
  const edition = editionsOf(await loadSummit(locale)).find((candidate) => candidate.year === Number(year));
  if (!edition) notFound();
  return { locale, edition };
}
export async function summitYearMetadata(params: SummitYearPageProps["params"]): Promise<Metadata> {
  const { locale, edition } = await editionFor(params);
  return {
    title: `Galactic Summit ${edition.year} | KUASAR`,
    ...(edition.purpose && { description: edition.purpose }),
    alternates: {
      canonical: editionPath(locale, edition.year),
      languages: { en: editionPath("en", edition.year), tr: editionPath("tr", edition.year), "x-default": editionPath(DEFAULT_LOCALE, edition.year) },
    },
  };
}
export async function SummitYearPage({ params }: SummitYearPageProps) {
  const { locale, edition } = await editionFor(params);
  return <SummitEditionView locale={locale} edition={edition} renderImage={renderMediaImage} />;
}
