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
export const dynamicParams = false;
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

  return (
    <>
      <HomeHero locale={locale} sponsorHref={FORM_LINKS.connect} />
      {/* The design brief's order. A section with nothing to show renders nothing. */}
      <VisionSection locale={locale} />
      <ScheduleSection locale={locale} />
      <SummitBanner locale={locale} />
      <MissionsSection locale={locale} />
      <EventsSection locale={locale} />
      <ProjectsSection locale={locale} />
      <TimelineSection locale={locale} />
      <ConnectSection locale={locale} />
    </>
  );
}
