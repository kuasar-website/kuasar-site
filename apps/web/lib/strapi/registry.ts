import { LOCALES, sectionPath, type Locale, type SectionKey } from "../i18n/segments.ts";

/**
 * The one map from Strapi content types to what publish-integration revalidates and
 * previews (openspec/changes/publish-integration, design D2). Loaders keep their own
 * exported tag constants; registry.test.ts asserts they equal these strings.
 *
 * - `tags`: cache tags the content type's loader puts on its fetches.
 * - `sections`: the public routes (both locales) showing it; the first is the preview target.
 * - `preview`: whether the Strapi admin may preview it. Off until a page exists.
 */
export const CACHE_TAGS = {
  events: "events-showcase",
  schedule: "schedule-calendar",
  summit: "galactic-summit",
  /** Reserved for Dev 3's announcements capability. */
  announcements: "announcements",
  /** One tag for the Team and Alumni pages: one request reads both. */
  people: "people",
  /** One tag for both Project Platform types: one page reads both (project-platform-page D7). */
  projectPlatform: "project-platform",
  resources: "resources",
} as const;

export type ContentTypeEntry = { readonly tags: readonly string[]; readonly sections: readonly SectionKey[]; readonly preview: boolean };

export const CONTENT_TYPES: Readonly<Record<string, ContentTypeEntry>> = {
  "api::stellar-talk.stellar-talk": { tags: [CACHE_TAGS.events], sections: ["events"], preview: true },
  "api::nebula-night.nebula-night": { tags: [CACHE_TAGS.events], sections: ["events"], preview: true },
  "api::schedule-event.schedule-event": { tags: [CACHE_TAGS.schedule], sections: ["schedule"], preview: true },
  "api::galactic-summit.galactic-summit": { tags: [CACHE_TAGS.summit], sections: ["galactic-summit"], preview: true },
  // Published-only page; preview needs the preview token's scope widened (its own change).
  "api::announcement.announcement": { tags: [CACHE_TAGS.announcements], sections: ["news"], preview: false },
  // Never previewed: the preview token is never scoped to people (ADR 0002).
  "api::person.person": { tags: [CACHE_TAGS.people], sections: ["team", "alumni"], preview: false },
  // Published-only page; preview needs the preview token's scope widened (its own change).
  "api::project-platform.project-platform": { tags: [CACHE_TAGS.projectPlatform], sections: ["projects"], preview: false },
  "api::platform-project.platform-project": { tags: [CACHE_TAGS.projectPlatform], sections: ["projects"], preview: false },
  // Published-only page, like Project Platform.
  "api::resource.resource": { tags: [CACHE_TAGS.resources], sections: ["resources"], preview: false },
  // Sponsors showcase is held (trademark permission); nothing public reads sponsors.
  "api::sponsor.sponsor": { tags: [], sections: [], preview: false },
};

/**
 * Public paths for a content type in both locales (Turkish may show English fallback).
 * Documentation and preview only — revalidation is tag-only (never revalidatePath).
 */
export function pathsFor(uid: string): string[] {
  return (CONTENT_TYPES[uid]?.sections ?? []).flatMap((section) => LOCALES.map((locale) => sectionPath(section, locale)));
}

export function allTags(): string[] {
  return [...new Set(Object.values(CONTENT_TYPES).flatMap((entry) => entry.tags))];
}

/** The preview target, derived only from the registry — never from request input. */
export function previewPathFor(uid: string, locale: Locale): string | null {
  const entry = CONTENT_TYPES[uid];
  const section = entry?.sections[0];
  return entry?.preview && section ? sectionPath(section, locale) : null;
}
