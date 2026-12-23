import type { MetadataRoute } from "next";
import { loadEvents } from "../components/events/content";
import { loadNews } from "../components/news/content";
import { newsDetailPath } from "../components/news/news-list";
import { loadProjectPlatform } from "../components/project-platform/content";
import { loadResources } from "../components/resources/content";
import { scheduleConfigured } from "../components/schedule/content";
import { loadSummit, summitConfigured } from "../components/summit/content";
import { editionPath, editionsOf } from "../components/summit/summit-page";
import { hasProjectPlatformContent } from "../lib/cms/project-platform-data";
import { loadTimelineEntries } from "../lib/content/timeline";
import { LOCALES, sectionPath } from "../lib/i18n/segments";

/** Only populated, published routes belong here; segment mappings alone do not. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  // No fabricated production domain while the repository's domain is unresolved.
  if (!siteUrl) return [];
  const events = await Promise.all(LOCALES.map(locale => loadEvents(locale)));
  const eventLanguages = Object.fromEntries(LOCALES.map(locale => [locale, new URL(sectionPath("events", locale), siteUrl).href]));
  const eventUrls = LOCALES.filter((_, i) => events[i].talks.length || events[i].nights.length).map(locale => ({ url: eventLanguages[locale], alternates: { languages: eventLanguages } }));
  // The schedule route exists whenever the CMS is configured, even with zero events.
  const scheduleLanguages = Object.fromEntries(LOCALES.map(locale => [locale, new URL(sectionPath("schedule", locale), siteUrl).href]));
  const scheduleUrls = scheduleConfigured() ? LOCALES.map(locale => ({ url: scheduleLanguages[locale], alternates: { languages: scheduleLanguages } })) : [];
  // The Galactic Summit route exists whenever the CMS is configured, even with zero editions.
  const summitLanguages = Object.fromEntries(LOCALES.map(locale => [locale, new URL(sectionPath("galactic-summit", locale), siteUrl).href]));
  const summitUrls = summitConfigured() ? LOCALES.map(locale => ({ url: summitLanguages[locale], alternates: { languages: summitLanguages } })) : [];
  // One page per published edition. English lists every edition and Turkish falls back to it, so both locales have each year.
  const summitYears = summitConfigured() ? editionsOf(await loadSummit("en")).map(edition => edition.year) : [];
  const summitYearUrls = summitYears.flatMap(year => {
    const languages = Object.fromEntries(LOCALES.map(locale => [locale, new URL(editionPath(locale, year), siteUrl).href]));
    return LOCALES.map(locale => ({ url: languages[locale], alternates: { languages } }));
  });
  // News is listed only once it has a published announcement; the empty page is not indexed.
  const news = await Promise.all(LOCALES.map(locale => loadNews(locale)));
  const newsLanguages = Object.fromEntries(LOCALES.map(locale => [locale, new URL(sectionPath("news", locale), siteUrl).href]));
  // Each announcement's own page, in every locale that has one (an announcement written only in Turkish has no English page).
  const newsDetailUrls = LOCALES.flatMap((locale, i) => news[i].map(item => {
    const languages = Object.fromEntries(LOCALES.flatMap((other, j) => news[j].filter(twin => twin.id === item.id).map(twin => [other, new URL(newsDetailPath(other, twin.slug), siteUrl).href])));
    return { url: languages[locale], alternates: { languages } };
  }));
  const newsUrls = [...LOCALES.filter((_, i) => news[i].length).map(locale => ({ url: newsLanguages[locale], alternates: { languages: newsLanguages } })), ...newsDetailUrls];
  // Project Platform is listed per locale only once it has content (a page entry or a project).
  const platform = await Promise.all(LOCALES.map(locale => loadProjectPlatform(locale)));
  const platformLanguages = Object.fromEntries(LOCALES.map(locale => [locale, new URL(sectionPath("projects", locale), siteUrl).href]));
  const platformUrls = LOCALES.filter((_, i) => hasProjectPlatformContent(platform[i])).map(locale => ({ url: platformLanguages[locale], alternates: { languages: platformLanguages } }));
  // Resources is listed per locale only once it has a published resource.
  const resources = await Promise.all(LOCALES.map(locale => loadResources(locale)));
  const resourceLanguages = Object.fromEntries(LOCALES.map(locale => [locale, new URL(sectionPath("resources", locale), siteUrl).href]));
  const resourceUrls = LOCALES.filter((_, i) => resources[i].length).map(locale => ({ url: resourceLanguages[locale], alternates: { languages: resourceLanguages } }));
  const cmsUrls = [...eventUrls, ...scheduleUrls, ...summitUrls, ...summitYearUrls, ...newsUrls, ...platformUrls, ...resourceUrls];
  if (loadTimelineEntries().length === 0) return cmsUrls;
  const languages = Object.fromEntries(LOCALES.map((locale) => [locale, new URL(sectionPath("timeline", locale), siteUrl).href]));
  return [...cmsUrls, ...LOCALES.map((locale) => ({
    url: languages[locale],
    alternates: { languages },
  }))];
}
