import "server-only";
import { cache } from "react";
import type { Locale } from "../../lib/i18n/segments";
import { fetchResources } from "../../lib/cms/resources";

/** No placeholder CMS or fabricated records when an environment is not connected. */
export function resourcesConfigured() {
  if (!process.env.STRAPI_URL && process.env.VERCEL_ENV === "production") {
    throw new Error("Resources requires STRAPI_URL in production; see components/resources/README.md");
  }
  return Boolean(process.env.STRAPI_URL);
}

/** Build/revalidation only; the route is static and never fetches per request. Published only. */
export const loadResources = cache(async (locale: Locale) => {
  if (!resourcesConfigured()) return [];
  return fetchResources(locale, { origin: process.env.STRAPI_URL!, token: process.env.STRAPI_API_TOKEN });
});
