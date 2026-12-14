import type { Locale } from "../../lib/i18n/segments";

export type NewsCopy = {
  readonly heading: string;
  /** Added with the December 2026 redesign; not yet through bilingual review. */
  readonly kicker: string;
  readonly back: string;
  readonly empty: string;
  readonly pinned: string;
  readonly published: string;
};

export const NEWS_COPY: Readonly<Record<Locale, NewsCopy>> = {
  en: {
    heading: "News",
    kicker: "Announcements from the team",
    back: "All news",
    empty: "No news yet. Team announcements will appear here.",
    pinned: "Pinned",
    published: "Published",
  },
  tr: {
    heading: "Duyurular",
    kicker: "Takımdan haberler",
    back: "Tüm duyurular",
    empty: "Henüz duyuru yok. Takım duyuruları burada yayınlanacak.",
    pinned: "Sabitlendi",
    published: "Yayınlanma",
  },
};
