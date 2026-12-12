import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { FORM_LINKS } from "@/components/about-and-join/form-links";
import { HomeHero } from "@/components/hero/home-hero";
import {
  ConnectSection,
  EventsSection,
  MissionsSection,
  ProjectsSection,
  ScheduleSection,
  SummitBanner,
  TimelineSection,
  VisionSection,
} from "@/components/home/sections";
import { DEFAULT_LOCALE, LOCALES, type Locale } from "@/lib/i18n/segments";

type HomePageProps = {
  readonly params: Promise<{ readonly locale: string }>;
};

function isLocale(value: string): value is Locale {
  return LOCALES.some((locale) => locale === value);
}
function homePath(locale: Locale): string {
  return `/${locale}`;
}

export const dynamic = "error";
export const revalidate = false;

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  return {
    title: "KUASAR",
    alternates: {
      canonical: homePath(locale),
      languages: {
        en: homePath("en"),
        tr: homePath("tr"),
        "x-default": homePath(DEFAULT_LOCALE),
      },
    },
  };
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  // The design brief's order. A section with nothing to show renders nothing, so
  // sections are numbered by what actually appears.
  const sections = [
    VisionSection,
    ScheduleSection,
    SummitBanner,
    MissionsSection,
    EventsSection,
    ProjectsSection,
    TimelineSection,
    ConnectSection,
  ];
  const rendered = (
    await Promise.all(
      sections.map(async (Component) => ({
        Component,
        // Call once with a placeholder number to learn whether it renders.
        visible: (await Component({ locale, number: "" })) !== null,
      })),
    )
  ).filter((section) => section.visible);

  return (
    <>
      <HomeHero locale={locale} sponsorHref={FORM_LINKS.connect} />
      {rendered.map(({ Component }, index) => (
        <Component
          key={Component.name}
          locale={locale}
          number={String(index + 1).padStart(2, "0")}
        />
      ))}
    </>
  );
}
