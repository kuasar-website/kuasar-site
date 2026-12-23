import type { Locale } from "../i18n/segments.ts";
import { MEDIA_HOST } from "../media/origin.ts";
import { strapiRead } from "../strapi/content-request.ts";
import { selectLocaleVariants } from "./project-platform.ts";

/** Equals `CACHE_TAGS.resources` in lib/strapi/registry.ts (asserted in registry.test.ts). */
export const RESOURCES_CACHE_TAG = "resources";

export type ResourceItem = {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  /** The language of the file and its text: `en` on /tr when no Turkish version exists. */
  readonly contentLocale: Locale;
  /** The file itself on the media host. */
  readonly href: string;
  /** "PDF", "DOCX": the file extension, for the visitor to know what will open. */
  readonly format: string;
  /** File size in kilobytes, as Strapi reports it; null when it does not. */
  readonly sizeKb: number | null;
};

export type ResourcesOptions = { origin: string; token?: string; fetcher?: typeof fetch };

type Row = Record<string, unknown>;
type LocaleResource = Omit<ResourceItem, "id" | "contentLocale"> & { readonly documentId: string; readonly locale: Locale };

const fail = (context: string, message: string): never => {
  throw new Error(`[resources] ${context}: ${message}. See docs/ops/cms-runbook.md`);
};
function object(value: unknown, context: string): Row {
  if (!value || typeof value !== "object" || Array.isArray(value)) return fail(context, "expected an object");
  return value as Row;
}
function text(value: unknown, context: string, field: string): string {
  if (typeof value !== "string" || !value.trim()) return fail(context, `field "${field}" is missing or blank`);
  return value.trim();
}

/**
 * The uploaded document: the file itself on the media host, never r2.dev, the R2 S3 endpoint,
 * the CMS or Cloudflare's image resizer, and never an image, video or audio file (the schema's
 * `allowedTypes: files`). The CMS refuses everything else at upload, so a failure here means
 * the configuration drifted.
 */
function toFile(value: unknown, context: string): Pick<ResourceItem, "href" | "format" | "sizeKb"> {
  const file = object(value, `${context} field "file"`);
  const raw = text(file.url, context, "file.url");
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return fail(context, `file "${raw}" is not an absolute URL on https://${MEDIA_HOST}`);
  }
  if (url.protocol !== "https:" || url.host !== MEDIA_HOST || url.username || url.password) {
    return fail(context, `file "${raw}" is not on https://${MEDIA_HOST}`);
  }
  if (url.pathname.toLowerCase().startsWith("/cdn-cgi/")) return fail(context, `file "${raw}" is an image-resizer URL; link the file itself`);
  if (typeof file.mime !== "string" || /^(image|video|audio)\//.test(file.mime)) {
    return fail(context, `file MIME type ${JSON.stringify(file.mime)} is not a document`);
  }
  const extension = /\.([a-z0-9]{1,5})$/i.exec(url.pathname)?.[1];
  if (!extension) return fail(context, `file "${raw}" has no file extension`);
  return {
    href: url.href,
    format: extension.toUpperCase(),
    sizeKb: typeof file.size === "number" && Number.isFinite(file.size) && file.size > 0 ? file.size : null,
  };
}

export function mapResource(raw: unknown): LocaleResource {
  const row = object(raw, "Resource");
  const documentId = text(row.documentId, "Resource", "documentId");
  if (row.locale !== "en" && row.locale !== "tr") return fail(`Resource ${documentId}`, "unexpected locale");
  const context = `Resource ${documentId} (${row.locale})`;
  return {
    documentId,
    locale: row.locale,
    title: text(row.title, context, "title"),
    description: text(row.description, context, "description"),
    ...toFile(row.file, context),
  };
}

/**
 * Published Resources in one locale, every page; null when the Content API refuses (403).
 * PUBLISHED-ONLY, with no Draft Mode branch: preview is off for this type (registry).
 */
async function published(locale: Locale, options: ResourcesOptions): Promise<LocaleResource[] | null> {
  const context = `resources/${locale}`;
  const read = strapiRead(RESOURCES_CACHE_TAG, { token: options.token });
  const result: LocaleResource[] = [];
  const seen = new Set<string>();
  for (let page = 1, last = 1; page <= last; page++) {
    const url = new URL("/api/resources", options.origin);
    url.searchParams.set("locale", locale);
    url.searchParams.set("status", read.status);
    url.searchParams.set("sort[0]", "documentId:asc");
    url.searchParams.set("pagination[page]", String(page));
    url.searchParams.set("pagination[pageSize]", "100");
    url.searchParams.set("populate[file]", "true");
    let response: Response;
    try {
      response = await (options.fetcher ?? fetch)(url, read.init);
    } catch {
      return fail(context, "Strapi unreachable");
    }
    if (response.status === 403) return null;
    if (!response.ok) return fail(context, `Strapi HTTP ${response.status}`);
    const body = object(await response.json().catch(() => null), context);
    if (!Array.isArray(body.data)) return fail(context, "missing data array");
    const pagination = object(object(body.meta, context).pagination, context);
    if (!Number.isInteger(pagination.pageCount) || (pagination.pageCount as number) < 0 || pagination.page !== page) {
      return fail(context, "invalid pagination");
    }
    last = pagination.pageCount as number;
    if (page > 1 && !body.data.length && page <= last) return fail(context, "empty page before pagination ended");
    for (const value of body.data) {
      const row = object(value, context);
      // Defence in depth: a row without publishedAt is a draft and never public.
      if (!row.publishedAt) continue;
      if (row.locale !== locale) return fail(context, "unexpected locale");
      const entry = mapResource(row);
      if (seen.has(entry.documentId)) return fail(context, `duplicate document ${entry.documentId} across pages`);
      seen.add(entry.documentId);
      result.push(entry);
    }
  }
  return result;
}

/**
 * Build/revalidation only; the caller is a static Server Component. A resource's locale is
 * the language of its file (design/content-model.md): /en lists the English ones; /tr lists
 * each resource in Turkish or, silently, in English. Sorted by title in the page's language.
 *
 * A 403 is "the Public role cannot read Resource yet", which is the CMS's state until a Super
 * Admin grants it (components/resources/README.md). The page then lists nothing; it does not
 * fail the build, unlike every other error here.
 */
export async function fetchResources(requested: Locale, options: ResourcesOptions): Promise<ResourceItem[]> {
  const [english, turkish] = await Promise.all([
    published("en", options),
    requested === "tr" ? published("tr", options) : Promise.resolve([]),
  ]);
  if (!english || !turkish) {
    console.warn("[resources] Strapi HTTP 403: the Public role has no `find` on Resource, so the page lists nothing. See components/resources/README.md");
    return [];
  }
  return selectLocaleVariants(requested, english, turkish)
    .map(({ documentId, locale, ...rest }) => ({ id: documentId, contentLocale: locale, ...rest }))
    .sort((a, b) => a.title.localeCompare(b.title, requested) || (a.id < b.id ? -1 : 1));
}
