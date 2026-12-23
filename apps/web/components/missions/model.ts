import {
  loadMissions,
  type Mission,
  type MissionDrawingPart,
} from "../../lib/content/missions.ts";
import { resolveSegment, type Locale } from "../../lib/i18n/segments.ts";

export type MissionView = {
  readonly id: string;
  readonly locale: Locale;
  readonly slug: string;
  readonly name: string;
  readonly summary: string;
  readonly body: string;
  readonly translationStatus?: "incomplete";
  readonly href: string;
  readonly alternateHref: string;
  readonly facts: Mission["facts"];
};

function requiredField(
  mission: Mission,
  locale: Locale,
  field: "name" | "summary",
): string {
  const value = mission.locales[locale].fields[field]?.trim();

  if (!value) {
    throw new Error(
      `Mission "${mission.id}", ${locale}.mdx: "${field}" must be a non-empty frontmatter field`,
    );
  }

  return value;
}

export function archivePath(locale: Locale): string {
  return `/${locale}/${resolveSegment("missions", locale)}`;
}

export function missionPath(locale: Locale, slug: string): string {
  return `${archivePath(locale)}/${slug}`;
}

export function toMissionView(mission: Mission, locale: Locale): MissionView {
  const localized = mission.locales[locale];
  const alternateLocale: Locale = locale === "en" ? "tr" : "en";

  return {
    id: mission.id,
    locale,
    slug: localized.slug,
    name: requiredField(mission, locale, "name"),
    summary: requiredField(mission, locale, "summary"),
    body: localized.body,
    translationStatus: localized.translationStatus,
    href: missionPath(locale, localized.slug),
    alternateHref: missionPath(
      alternateLocale,
      mission.locales[alternateLocale].slug,
    ),
    facts: mission.facts,
  };
}

/* A mission without a launch date has not launched yet, so it leads its year. */
const launched = ({ facts }: Mission) => facts.launchDate ?? "9999";

/** Every mission, newest first: by year, then by launch date within the year. */
export function missionViews(
  locale: Locale,
  missions: readonly Mission[] = loadMissions(),
): MissionView[] {
  return [...missions]
    .sort(
      (left, right) =>
        right.facts.year - left.facts.year ||
        launched(right).localeCompare(launched(left)) ||
        left.id.localeCompare(right.id),
    )
    .map((mission) => toMissionView(mission, locale));
}

export function findMissionView(
  locale: Locale,
  slug: string,
  missions: readonly Mission[] = loadMissions(),
): MissionView | null {
  const mission = missions.find((candidate) => candidate.locales[locale].slug === slug);
  return mission ? toMissionView(mission, locale) : null;
}

export function detailAlternates(view: MissionView) {
  const en = view.locale === "en" ? view.href : view.alternateHref;
  const tr = view.locale === "tr" ? view.href : view.alternateHref;

  return {
    canonical: view.href,
    languages: { en, tr, "x-default": en },
  } as const;
}

export function formatApogee(
  metres: number | null,
  locale: Locale,
  unconfirmed: string,
): string {
  return metres === null
    ? unconfirmed
    : `${new Intl.NumberFormat(locale).format(metres)} m`;
}

/** The missions on either side of this one in the archive, which runs newest first. */
export function missionNeighbours(
  view: MissionView,
  views: readonly MissionView[] = missionViews(view.locale),
): { readonly newer: MissionView | null; readonly older: MissionView | null } {
  const index = views.findIndex((candidate) => candidate.id === view.id);
  return { newer: views[index - 1] ?? null, older: views[index + 1] ?? null };
}

export type PartMarker = MissionDrawingPart & {
  readonly number: number;
  readonly row: number;
};

/**
 * Numbers the parts in drawing order and gives each marker a row, so two markers closer
 * than `gap` (a fraction of the drawing's length) never sit on top of each other.
 */
export function placeMarkers(
  parts: readonly MissionDrawingPart[],
  gap: number,
): PartMarker[] {
  const lastInRow: number[] = [];

  return [...parts]
    .sort((left, right) => left.at - right.at)
    .map((part, index) => {
      let row = lastInRow.findIndex((at) => part.at - at >= gap);
      if (row === -1) row = lastInRow.length;
      lastInRow[row] = part.at;
      return { ...part, number: index + 1, row };
    });
}
