import { sectionPath, type Locale, type SectionKey } from "@/lib/i18n/segments";

export type ShellCopy = {
  readonly skipToContent: string;
  readonly homeLabel: string;
  readonly primaryNavigationLabel: string;
  readonly languageSwitcherLabel: string;
  readonly languageName: Readonly<Record<Locale, string>>;
  readonly unavailableNotice: string;
  readonly footerDescription: string;
  readonly menuLabel: string;
  readonly closeMenuLabel: string;
  readonly footerNavigationLabel: string;
  readonly footerStatement: string;
  readonly exploreHeading: string;
  readonly connectHeading: string;
  readonly followHeading: string;
  readonly joinAction: string;
  readonly partnerAction: string;
  readonly since: string;
  readonly opensInNewTab: string;
};

type NavigationItem = {
  readonly section: Exclude<SectionKey, "timeline">;
  readonly label: Readonly<Record<Locale, string>>;
};

export const SHELL_COPY: Readonly<Record<Locale, ShellCopy>> = {
  en: {
    skipToContent: "Skip to main content",
    homeLabel: "KUASAR home",
    primaryNavigationLabel: "Primary navigation",
    languageSwitcherLabel: "Choose language",
    languageName: { en: "English", tr: "Turkish" },
    unavailableNotice:
      "The equivalent page is not available in English. You are now on the English home page.",
    footerDescription: "Koç University Association of Space & Rocketry",
    menuLabel: "Menu",
    closeMenuLabel: "Close",
    footerNavigationLabel: "Site map",
    footerStatement:
      "Students at Koç University who design, build and fly rockets, and bring the people of spaceflight to campus.",
    exploreHeading: "Explore",
    connectHeading: "Get in touch",
    followHeading: "Follow",
    joinAction: "Join the team",
    partnerAction: "Become a partner",
    since: "Since 2022 · Koç University, İstanbul",
    opensInNewTab: "opens in a new tab",
  },
  tr: {
    skipToContent: "Ana içeriğe geç",
    homeLabel: "KUASAR ana sayfa",
    primaryNavigationLabel: "Ana navigasyon",
    languageSwitcherLabel: "Dil seçin",
    languageName: { en: "İngilizce", tr: "Türkçe" },
    unavailableNotice:
      "Eşdeğer sayfa Türkçe olarak mevcut değil. Türkçe ana sayfaya yönlendirildiniz.",
    footerDescription: "Koç University Association of Space & Rocketry",
    menuLabel: "Menü",
    closeMenuLabel: "Kapat",
    footerNavigationLabel: "Site haritası",
    footerStatement:
      "Roket tasarlayan, üreten ve uçuran; uzay alanında çalışanları kampüste öğrencilerle buluşturan Koç Üniversitesi öğrencileri.",
    exploreHeading: "Keşfet",
    connectHeading: "İletişim",
    followHeading: "Takip et",
    joinAction: "Takıma katıl",
    partnerAction: "Destekçimiz olun",
    since: "2022'den beri · Koç Üniversitesi, İstanbul",
    opensInNewTab: "yeni sekmede açılır",
  },
};

/** Team accounts, supplied by the owner. Tracking parameters removed. */
export const SOCIAL_LINKS = [
  {
    name: "KUASAR Instagram",
    platform: "Instagram",
    href: "https://www.instagram.com/kuasarocket/",
    mark: "/brand/kuasar-social.webp",
  },
  {
    name: "Galactic Summit Instagram",
    platform: "Instagram",
    href: "https://www.instagram.com/galacticsummit/",
    mark: "/brand/galactic-summit-social.webp",
  },
  {
    name: "YouTube",
    platform: "YouTube",
    href: "https://www.youtube.com/@kuasar_rocket",
  },
  {
    name: "LinkedIn",
    platform: "LinkedIn",
    href: "https://www.linkedin.com/company/kuasar-koc-university-space-rocketry/",
  },
  {
    name: "Spotify",
    platform: "Spotify",
    href: "https://open.spotify.com/user/31u5rwldmh5rw2j3hvzjuaytqjcm",
  },
] as const;

/** Header: these seven, then Join as the one filled action. */
const HEADER_SECTIONS: readonly SectionKey[] = [
  "about",
  "schedule",
  "galactic-summit",
  "missions",
  "events",
  "projects",
  "team",
];

export const NAVIGATION_ITEMS: readonly NavigationItem[] = [
  { section: "about", label: { en: "About", tr: "Hakkımızda" } },
  { section: "schedule", label: { en: "Schedule", tr: "Takvim" } },
  {
    section: "galactic-summit",
    label: { en: "Galactic Summit", tr: "Galactic Summit" },
  },
  { section: "missions", label: { en: "Missions", tr: "Görevler" } },
  { section: "events", label: { en: "Events", tr: "Etkinlikler" } },
  {
    section: "projects",
    label: { en: "Project Platform", tr: "Proje Platformu" },
  },
  { section: "team", label: { en: "Team", tr: "Ekip" } },
  { section: "join", label: { en: "Join", tr: "Bize Katıl" } },
  { section: "news", label: { en: "News", tr: "Duyurular" } },
  { section: "resources", label: { en: "Resources", tr: "Kaynaklar" } },
];

/** In the footer only: one step behind the Team page, which links to it. */
const FOOTER_ONLY: NavigationItem = { section: "alumni", label: { en: "Alumni", tr: "Mezunlar" } };

const localized = (items: readonly NavigationItem[], locale: Locale) =>
  items.map(({ section, label }) => ({
    href: sectionPath(section, locale),
    label: label[locale],
    section,
  }));

export function navigationFor(locale: Locale) {
  return localized(NAVIGATION_ITEMS, locale);
}

export function footerNavigationFor(locale: Locale) {
  return localized([...NAVIGATION_ITEMS, FOOTER_ONLY], locale);
}

export function headerNavigationFor(locale: Locale) {
  const all = navigationFor(locale);
  const find = (section: SectionKey) => all.find((item) => item.section === section)!;
  return {
    primary: HEADER_SECTIONS.map(find),
    join: find("join"),
  };
}
