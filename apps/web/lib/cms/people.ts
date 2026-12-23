import { strapiRead } from "../strapi/content-request.ts";

/** Equals `CACHE_TAGS.people` in lib/strapi/registry.ts (asserted in registry.test.ts). */
export const PEOPLE_CACHE_TAG = "people";

/** Where a member sits in the tree: a team itself (its captain) or one of its sub-teams. */
export type Branch =
  | "rocket"
  | "rocket_mechanical"
  | "rocket_avionics"
  | "kocbasi"
  | "kocbasi_mechanical_propulsion"
  | "kocbasi_avionics_communication";
export type Role = "captain" | "co_captain";

type Person = { readonly id: string; readonly name: string; /** Known mission ids, in the order of `missionIds`. */ readonly missions: readonly string[] };
export type Member = Person & { readonly branch: Branch; readonly role: Role | null };
export type Alumnus = Person & { /** Only an HTTPS linkedin.com URL; anything else is dropped. */ readonly linkedinUrl: string | null };
/** A person is in exactly one list: `membership` is one field with two values. */
export type People = { readonly members: readonly Member[]; readonly alumni: readonly Alumnus[] };

export type PeopleOptions = {
  origin: string;
  /** Every mission in `content/missions/`, in the order patches are shown. */
  missionIds: readonly string[];
  token?: string;
  fetcher?: typeof fetch;
};

type Row = Record<string, unknown>;
const BRANCHES: readonly unknown[] = [
  "rocket", "rocket_mechanical", "rocket_avionics", "kocbasi", "kocbasi_mechanical_propulsion", "kocbasi_avionics_communication",
] satisfies Branch[];
const ROLES: readonly unknown[] = ["captain", "co_captain"] satisfies Role[];
const CONSENT_KEYS = ["consentRecordedAt", "consentSource"];

const fail = (context: string, message: string): never => {
  throw new Error(`[people] ${context}: ${message}. See docs/ops/cms-runbook.md`);
};
function object(value: unknown, context: string): Row {
  if (!value || typeof value !== "object" || Array.isArray(value)) return fail(context, "expected an object");
  return value as Row;
}

/** An HTTPS link to linkedin.com (any subdomain), without credentials, or null. Never throws. */
export function safeLinkedInUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value.trim());
    const host = url.hostname.toLowerCase();
    const linkedin = host === "linkedin.com" || host.endsWith(".linkedin.com");
    return url.protocol === "https:" && linkedin && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

/**
 * Privacy canary: the consent fields and a member's LinkedIn address are `private` in the CMS
 * schema and must never come back from the Content API. If they do, the schema regressed:
 * fail the build rather than rely on this file to hide them. Never prints a value or a name.
 */
function assertPrivate(row: Row, context: string) {
  const exposed = CONSENT_KEYS.filter((key) => key in row);
  if (row.membership === "member" && row.linkedinUrl) exposed.push("a member's linkedinUrl");
  if (exposed.length) fail(context, `the Content API exposed ${exposed.join(", ")}. Mark it "private" in the person schema (KVKK, ADR 0002)`);
}

/** An unknown mission id loses its patch, not the page: a typo must not hold back a removal. */
function missionsOf(row: Row, context: string, known: readonly string[]): string[] {
  const ids = (Array.isArray(row.missions) ? row.missions : []).map((item) => object(item, `${context} missions`).missionId);
  const unknown = ids.filter((id) => !known.includes(id as string));
  if (unknown.length) console.warn(`[people] ${context}: no mission ${unknown.map((id) => JSON.stringify(id)).join(", ")} in content/missions; ignored`);
  return known.filter((id) => ids.includes(id));
}

const byName = (a: Person, b: Person) => a.name.localeCompare(b.name, "tr") || (a.id < b.id ? -1 : 1);

/**
 * Build/revalidation only; the callers are static Server Components. Published only, with no
 * Draft Mode branch: preview is off for this type. A person has no locale: names are not
 * translated, and both languages sort them as Turkish.
 *
 * A 403 or 404 is "the CMS does not serve Person yet" (not deployed, or no Public permission:
 * components/people/README.md). The pages then list nobody; it does not fail the build,
 * unlike every other error here.
 */
export async function fetchPeople({ origin, missionIds, token, fetcher = fetch }: PeopleOptions): Promise<People> {
  const read = strapiRead(PEOPLE_CACHE_TAG, { token });
  const members: Member[] = [];
  const alumni: Alumnus[] = [];
  const seen = new Set<string>();
  for (let page = 1, last = 1; page <= last; page++) {
    const url = new URL("/api/people", origin);
    url.searchParams.set("status", read.status);
    url.searchParams.set("sort[0]", "documentId:asc");
    url.searchParams.set("pagination[page]", String(page));
    url.searchParams.set("pagination[pageSize]", "100");
    url.searchParams.set("populate[missions]", "true");
    let response: Response;
    try {
      response = await fetcher(url, read.init);
    } catch {
      return fail("people", "Strapi unreachable");
    }
    if (response.status === 403 || response.status === 404) {
      console.warn(`[people] Strapi HTTP ${response.status}: the CMS does not serve Person to the site, so Team and Alumni list nobody. See components/people/README.md`);
      return { members: [], alumni: [] };
    }
    if (!response.ok) return fail("people", `Strapi HTTP ${response.status}`);
    const body = object(await response.json().catch(() => null), "people");
    if (!Array.isArray(body.data)) return fail("people", "missing data array");
    const pagination = object(object(body.meta, "people").pagination, "people");
    if (!Number.isInteger(pagination.pageCount) || (pagination.pageCount as number) < 0 || pagination.page !== page) {
      return fail("people", "invalid pagination");
    }
    last = pagination.pageCount as number;
    if (page > 1 && !body.data.length && page <= last) return fail("people", "empty page before pagination ended");
    for (const value of body.data) {
      const row = object(value, "people");
      // Defence in depth: a row without publishedAt is a draft and never public.
      if (!row.publishedAt) continue;
      const id = row.documentId;
      if (typeof id !== "string" || !id) return fail("people", 'a row has no "documentId"');
      const context = `Person ${id}`;
      assertPrivate(row, context);
      if (seen.has(id)) return fail(context, "listed twice across pages");
      seen.add(id);
      if (typeof row.name !== "string" || !row.name.trim()) return fail(context, 'field "name" is missing or blank');
      const person = { id, name: row.name.trim(), missions: missionsOf(row, context, missionIds) };
      if (row.membership === "alumni") {
        alumni.push({ ...person, linkedinUrl: safeLinkedInUrl(row.linkedinUrl) });
      } else if (row.membership === "member") {
        if (!BRANCHES.includes(row.branch)) return fail(context, 'field "branch" is not a known branch');
        if (row.role != null && !ROLES.includes(row.role)) return fail(context, 'field "role" is not a known role');
        members.push({ ...person, branch: row.branch as Branch, role: (row.role as Role | null | undefined) ?? null });
      } else {
        return fail(context, 'field "membership" must be member or alumni');
      }
    }
  }
  const rank = (member: Member) => (member.role === "captain" ? 0 : member.role ? 1 : 2);
  return {
    members: members.sort((a, b) => rank(a) - rank(b) || byName(a, b)),
    alumni: alumni.sort(byName),
  };
}

/** The tree's shape: two teams, each with its sub-teams. The labels are in components/people/copy.ts. */
export const TEAM_TREE = [
  { branch: "rocket", subTeams: ["rocket_mechanical", "rocket_avionics"] },
  { branch: "kocbasi", subTeams: ["kocbasi_mechanical_propulsion", "kocbasi_avionics_communication"] },
] as const satisfies readonly { branch: Branch; subTeams: readonly Branch[] }[];
