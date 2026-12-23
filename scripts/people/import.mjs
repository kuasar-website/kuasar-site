#!/usr/bin/env node
/**
 * Creates and publishes People (design/content-model.md) in a Strapi instance from a local
 * JSON file. The file holds real names, so it stays out of git (`assets/` is ignored).
 *
 *   node scripts/people/import.mjs <file.json> --dry-run   # checks the file, reads the CMS, writes nothing
 *   node scripts/people/import.mjs <file.json>
 *
 * Reads STRAPI_URL and STRAPI_IMPORT_TOKEN from the environment: a custom API token with
 * `find` and `create` on Person and nothing else. Delete the token afterwards.
 *
 * Safe to run twice: a person whose name is already in the CMS, published or draft, is
 * skipped and never changed, so an editor's correction or an unpublished person survives.
 * Someone DELETED from the CMS is created again: take them out of the file first.
 *
 * The file is an array of { name, membership, branch, role, missions: [id], linkedinUrl,
 * consentRecordedAt, consentSource }; the allowed values come from the Person schema.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const root = join(import.meta.dirname, "../..");
const { attributes } = JSON.parse(readFileSync(join(root, "apps/cms/src/api/person/content-types/person/schema.json"), "utf8"));
const FIELDS = new Set(Object.keys(attributes));
const nameKey = (name) => name.normalize("NFC").trim().replace(/\s+/g, " ").toLocaleLowerCase("tr");

/** Every problem in the file, by row; an empty list means it can be imported. */
export function problems(people) {
  if (!Array.isArray(people) || !people.length) return ["the file must be a non-empty array"];
  const found = [];
  const seen = new Set();
  people.forEach((person, index) => {
    const bad = (message) => found.push(`row ${index + 1}: ${message}`);
    if (!person || typeof person !== "object") return bad("not an object");
    for (const key of Object.keys(person)) if (!FIELDS.has(key)) bad(`unknown field "${key}"`);
    for (const key of ["name", "consentRecordedAt", "consentSource"]) {
      if (typeof person[key] !== "string" || !person[key].trim()) bad(`"${key}" is missing`);
    }
    if (typeof person.name === "string") {
      if (seen.has(nameKey(person.name))) bad("the same name appears twice");
      seen.add(nameKey(person.name));
    }
    if (!attributes.membership.enum.includes(person.membership)) bad('"membership" is not valid');
    if (person.membership === "member" && !attributes.branch.enum.includes(person.branch)) bad('a member needs a valid "branch"');
    if (person.membership === "alumni" && (person.branch || person.role)) bad('"branch" and "role" are for members only');
    if (person.role !== undefined && !attributes.role.enum.includes(person.role)) bad('"role" is not valid');
    if (!Array.isArray(person.missions)) bad('"missions" must be a list');
    else for (const id of person.missions) {
      if (!/^[a-z0-9-]+$/.test(id) || !existsSync(join(root, "content/missions", id))) bad(`no mission "${id}" in content/missions`);
    }
    if (person.linkedinUrl !== undefined && !new RegExp(attributes.linkedinUrl.regex).test(person.linkedinUrl)) bad('"linkedinUrl" is not an https LinkedIn address');
  });
  return found;
}

export async function importPeople(people, { origin, token, dryRun = false, log = console.log, fetcher = fetch }) {
  const found = problems(people);
  if (found.length) throw new Error(`Nothing was written. The file has problems:\n  ${found.join("\n  ")}`);
  const request = async (path, init = {}) => {
    const response = await fetcher(new URL(path, origin), {
      ...init, headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    });
    const body = await response.json().catch(() => null);
    if (!response.ok) {
      throw new Error(`${init.method ?? "GET"} /api/people answered ${response.status}: ${body?.error?.message ?? "no message"}`);
    }
    return body;
  };
  // Every document has a draft version, published or not, so this lists everyone.
  const existing = new Set();
  for (let page = 1, last = 1; page <= last; page++) {
    const body = await request(`/api/people?status=draft&fields[0]=name&sort[0]=documentId:asc&pagination[page]=${page}&pagination[pageSize]=100`);
    for (const row of body.data) existing.add(nameKey(row.name));
    last = body.meta.pagination.pageCount;
  }
  const missing = people.filter((person) => !existing.has(nameKey(person.name)));
  const count = (membership) => missing.filter((person) => person.membership === membership).length;
  log(`${people.length} in the file, ${people.length - missing.length} already in the CMS, ${missing.length} to create (${count("member")} members, ${count("alumni")} alumni).`);
  if (dryRun) {
    log("Dry run: nothing was written.");
    return 0;
  }
  let created = 0;
  try {
    for (const { missions, ...person } of missing) {
      const data = { ...person, name: person.name.normalize("NFC").trim(), missions: missions.map((missionId) => ({ missionId })) };
      await request("/api/people?status=published", { method: "POST", body: JSON.stringify({ data }) });
      created++;
    }
  } finally {
    log(`Created and published ${created} of ${missing.length}.${created < missing.length ? " Run it again to create the rest." : ""}`);
  }
  return created;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [file, ...flags] = process.argv.slice(2);
  const { STRAPI_URL: origin, STRAPI_IMPORT_TOKEN: token } = process.env;
  try {
    if (!file || flags.some((flag) => flag !== "--dry-run")) throw new Error("Usage: node scripts/people/import.mjs <file.json> [--dry-run]");
    if (!origin || !token) throw new Error("Set STRAPI_URL and STRAPI_IMPORT_TOKEN in the environment.");
    console.log(`CMS: ${new URL(origin).origin}`);
    await importPeople(JSON.parse(readFileSync(file, "utf8")), { origin, token, dryRun: flags.includes("--dry-run") });
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
