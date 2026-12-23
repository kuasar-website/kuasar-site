import assert from "node:assert/strict";
import { test } from "node:test";
import { fetchPeople, PEOPLE_CACHE_TAG, safeLinkedInUrl } from "./people.ts";

const base = { origin: "https://cms.example", missionIds: ["first", "second", "kocbasi"] };
const row = (documentId: string, extra: Record<string, unknown> = {}) => ({
  documentId, name: `Sahte ${documentId}`, membership: "member", branch: "rocket_avionics", role: null, missions: [],
  publishedAt: "2026-01-01T00:00:00.000Z", ...extra,
});
const alum = (documentId: string, extra: Record<string, unknown> = {}) => row(documentId, { membership: "alumni", branch: null, ...extra });
const missions = (...ids: string[]) => ids.map((missionId) => ({ missionId }));

type Call = { url: URL; init: RequestInit & { next?: { tags: string[]; revalidate: false } } };
function fixture(...pages: unknown[][]) {
  const calls: Call[] = [];
  const fetcher = (async (input: URL | RequestInfo, init?: RequestInit) => {
    const url = new URL(String(input));
    calls.push({ url, init: init as Call["init"] });
    const page = Number(url.searchParams.get("pagination[page]"));
    return Response.json({ data: pages[page - 1] ?? [], meta: { pagination: { page, pageCount: pages.length } } });
  }) as typeof fetch;
  return { calls, options: { ...base, fetcher } };
}
const names = (people: readonly { name: string }[]) => people.map(({ name }) => name);

test("one published, tagged, cached-forever request; it never asks for a private field", async () => {
  const { calls, options } = fixture([row("a")], [alum("b")]);
  const { members, alumni } = await fetchPeople(options);
  assert.deepEqual([members.length, alumni.length], [1, 1], "every page is read, each person is in one list");
  for (const { url, init } of calls) {
    assert.equal(url.pathname, "/api/people");
    assert.equal(url.searchParams.get("status"), "published");
    assert.ok(!url.searchParams.has("locale"), "a person has no locale");
    assert.doesNotMatch(url.search, /consent|linkedin/i);
    assert.equal(init.cache, "force-cache");
    assert.deepEqual(init.next, { tags: [PEOPLE_CACHE_TAG], revalidate: false });
  }
});

test("alumni sort in Turkish order; members put the captain and the co-captains first", async () => {
  const { options } = fixture([
    alum("1", { name: "Şule" }), alum("2", { name: "Sude" }), alum("3", { name: "İpek" }), alum("4", { name: "Işık" }), alum("5", { name: "Çağrı" }), alum("6", { name: "Can" }), alum("7", { name: "Zeki" }),
    row("8", { name: "Ada" }), row("9", { name: "Veli", role: "co_captain" }), row("10", { name: "Zeynep", role: "captain", branch: "rocket" }),
  ]);
  const { members, alumni } = await fetchPeople(options);
  assert.deepEqual(names(alumni), ["Can", "Çağrı", "Işık", "İpek", "Sude", "Şule", "Zeki"]);
  assert.deepEqual(names(members), ["Zeynep", "Veli", "Ada"]);
});

test("PRIVACY CANARY: a consent field, or a member's LinkedIn address, fails the build without printing it", async () => {
  for (const leak of [{ consentSource: "SECRET" }, { consentRecordedAt: null }, { linkedinUrl: "https://www.linkedin.com/in/SECRET" }]) {
    await assert.rejects(fetchPeople(fixture([row("a", leak)]).options), (error: Error) => /exposed/.test(error.message) && !error.message.includes("SECRET"));
  }
});

test("an alumnus keeps nothing but name, missions and a safe LinkedIn link", async () => {
  const { alumni } = await fetchPeople(fixture([alum("a", { branch: "rocket", role: "captain", missions: missions("second", "first"), linkedinUrl: "https://www.linkedin.com/in/x" })]).options);
  assert.deepEqual(alumni, [{ id: "a", name: "Sahte a", missions: ["first", "second"], linkedinUrl: "https://www.linkedin.com/in/x" }]);
});

test("an unknown mission is dropped with a warning that names no person", async (t) => {
  const warn = t.mock.method(console, "warn", () => {});
  const { members } = await fetchPeople(fixture([row("a", { missions: missions("typo", "first", "first") })]).options);
  assert.deepEqual(members[0]!.missions, ["first"]);
  const message = String(warn.mock.calls[0]!.arguments[0]);
  assert.ok(message.includes('"typo"') && !message.includes("Sahte"));
});

test("drafts are skipped; malformed rows fail the build", async () => {
  assert.deepEqual(await fetchPeople(fixture([row("a", { publishedAt: null })]).options), { members: [], alumni: [] });
  for (const [bad, message] of [
    [{ name: " " }, /"name"/], [{ branch: null }, /"branch"/], [{ role: "boss" }, /"role"/], [{ membership: null }, /"membership"/],
  ] as const) await assert.rejects(fetchPeople(fixture([row("a", bad)]).options), message);
  await assert.rejects(fetchPeople(fixture([row("a")], [row("a")]).options), /twice/);
});

test("403 and 404 mean the CMS does not serve Person yet: nobody is listed", async (t) => {
  const warn = t.mock.method(console, "warn", () => {});
  for (const status of [403, 404]) {
    const fetcher = (async () => new Response("", { status })) as typeof fetch;
    assert.deepEqual(await fetchPeople({ ...base, fetcher }), { members: [], alumni: [] });
  }
  assert.equal(warn.mock.callCount(), 2);
});

test("an unreachable or failing CMS fails the build", async () => {
  await assert.rejects(fetchPeople({ ...base, fetcher: (async () => { throw new Error("down"); }) as typeof fetch }), /Strapi unreachable/);
  await assert.rejects(fetchPeople({ ...base, fetcher: (async () => new Response("", { status: 500 })) as typeof fetch }), /Strapi HTTP 500/);
});

test("LinkedIn: only an HTTPS linkedin.com URL is kept", () => {
  assert.equal(safeLinkedInUrl("https://linkedin.com/in/x"), "https://linkedin.com/in/x");
  for (const bad of ["http://www.linkedin.com/in/x", "https://evil.example/in/x", "https://linkedin.com.evil.example/x",
    "javascript:alert(1)", "https://user:pw@www.linkedin.com/in/x", "not a url", "", null]) {
    assert.equal(safeLinkedInUrl(bad), null, String(bad));
  }
});
