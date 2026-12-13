import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LOCALES, sectionPath, type Locale } from "../../lib/i18n/segments";
import { sectionAlternates } from "../../lib/i18n/metadata";
import { loadNews, newsConfigured } from "./content";
import { NEWS_COPY } from "./copy";
import { NewsArticle, NewsList, newsDetailPath } from "./news-list";
import styles from "./news.module.css";

export type NewsPageProps = { params: Promise<{ locale: string }> };
export type NewsDetailPageProps = { params: Promise<{ locale: string; slug: string }> };
export function newsParams(locale: string, expected: Locale) {
  return newsConfigured() && locale === expected ? [{}] : [];
}
export async function newsMetadata(params: NewsPageProps["params"], expected: Locale): Promise<Metadata> {
  if ((await params).locale !== expected || !newsConfigured()) notFound();
  return { title: `${NEWS_COPY[expected].heading} | KUASAR`, alternates: sectionAlternates("news", expected) };
}
/** The route exists with zero announcements: an explicit empty message, never a 404. */
export async function NewsPage({ params, locale }: NewsPageProps & { locale: Locale }) {
  if ((await params).locale !== locale || !newsConfigured()) notFound();
  const items = await loadNews(locale);
  const copy = NEWS_COPY[locale];
  return <>
    <header className={styles.head}>
      <p className={styles.kicker}>{copy.kicker}</p>
      <h1 className={styles.h1}>{copy.heading}</h1>
    </header>
    <div className={styles.page}><NewsList locale={locale} items={items} /></div>
  </>;
}

/**
 * The announcements published when the site was built. One published later is rendered on
 * its first visit.
 *
 * Each route folder serves one locale (`news` is English, `duyurular` is Turkish), and Next
 * 16.3 prerenders a segment's pages only when every locale returns at least one value
 * (`hadAllParamsGenerated` in next/dist/build/static-paths/app.js). So the other locale
 * returns one placeholder, which is built as the 404 it would be anyway.
 */
export async function newsDetailParams(locale: string, expected: Locale) {
  if (!newsConfigured()) return [];
  if (locale !== expected) return [{ slug: "_" }];
  return (await loadNews(expected)).map((item) => ({ slug: item.slug }));
}
/** Only a published announcement's slug in this locale is a page; anything else is a 404. */
async function announcementFor(params: NewsDetailPageProps["params"], expected: Locale) {
  const { locale, slug } = await params;
  if (locale !== expected || !newsConfigured()) notFound();
  const item = (await loadNews(expected)).find((candidate) => candidate.slug === slug);
  if (!item) notFound();
  return item;
}
/**
 * hreflang names only the pages that exist. Every announcement has a /tr page (Turkish, or
 * the English text as a fallback); one written only in Turkish has no /en page, and the
 * language switcher then sends the visitor to the English home page with its notice.
 */
export async function newsDetailMetadata(params: NewsDetailPageProps["params"], expected: Locale): Promise<Metadata> {
  const item = await announcementFor(params, expected);
  const paths: Partial<Record<Locale, string>> = {};
  for (const locale of LOCALES) {
    const twin = (await loadNews(locale)).find((candidate) => candidate.id === item.id);
    if (twin) paths[locale] = newsDetailPath(locale, twin.slug);
  }
  return {
    title: `${item.title} | KUASAR`,
    ...(item.excerpt && { description: item.excerpt }),
    alternates: {
      canonical: newsDetailPath(expected, item.slug),
      languages: { ...paths, ...(paths.en && { "x-default": paths.en }) },
    },
  };
}
export async function NewsDetailPage({ params, locale }: NewsDetailPageProps & { locale: Locale }) {
  const item = await announcementFor(params, locale);
  return <NewsArticle locale={locale} item={item} backHref={sectionPath("news", locale)} />;
}
