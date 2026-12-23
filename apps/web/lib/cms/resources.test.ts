import assert from "node:assert/strict";
import { test } from "node:test";
import { fetchResources, mapResource, RESOURCES_CACHE_TAG } from "./resources.ts";

const ORIGIN = "https://cms.example";
const PUBLISHED = "2026-10-01T09:00:00.000Z";
const file = (name: string, extra: Record<string, unknown> = {}) => ({
  url: `https://media.kuasar.org/${name}`, mime: "application/pdf", size: 2048.5, ...extra,
});
const resource = (documentId: string, locale: "en" | "tr", extra: Record<string, unknown> = {}) => ({
  documentId, locale, title: `${locale} ${documentId}`, description: `${documentId} description`, publishedAt: PUBLISHED,
  file: file(`${documentId}-${locale}.pdf`), ...extra,
});

function fixture(rows: Record<string, unknown[][] | Response>) {
  const calls: { url: URL; init: RequestInit & { next?: { tags: string[]; revalidate: false } } }[] = [];
  const fetcher = (async (input: URL | RequestInfo, init?: RequestInit) => {
    const url = new URL(String(input));
    calls.push({ url, init: init as never });
    const all = rows[url.searchParams.get("locale")!] ?? [[]];
    if (all instanceof Response) return all.clone();
    const page = Number(url.searchParams.get("pagination[page]"));
    return Response.json({ data: all[page - 1] ?? [], meta: { pagination: { page, pageCount: all.length === 1 && !all[0]!.length ? 0 : all.length } } });
  }) as typeof fetch;
  return { calls, fetcher };
}

test("requests published resources with the file populated, cached under the registry tag", async () => {
  const { calls, fetcher } = fixture({});
  assert.deepEqual(await fetchResources("tr", { origin: ORIGIN, fetcher }), []);
  assert.deepEqual(calls.map(({ url }) => url.searchParams.get("locale")).sort(), ["en", "tr"]);
  for (const { url, init } of calls) {
    assert.equal(url.pathname, "/api/resources");
    assert.equal(url.searchParams.get("status"), "published");
    assert.equal(url.searchParams.get("populate[file]"), "true");
    assert.equal(init.cache, "force-cache");
    assert.deepEqual(init.next, { tags: [RESOURCES_CACHE_TAG], revalidate: false });
  }
});

test("/en lists English resources only; /tr prefers Turkish and falls back to English", async () => {
  const rows = {
    en: [[resource("both", "en", { title: "Zebra guide" }), resource("enOnly", "en", { title: "Avionics primer" }), resource("draft", "en", { publishedAt: null })]],
    tr: [[resource("both", "tr", { title: "Çizgili rehber" }), resource("trOnly", "tr", { title: "İtki notları" })]],
  };
  const en = await fetchResources("en", { origin: ORIGIN, fetcher: fixture(rows).fetcher });
  assert.deepEqual(en.map(({ id, contentLocale }) => [id, contentLocale]), [["enOnly", "en"], ["both", "en"]]);
  const tr = await fetchResources("tr", { origin: ORIGIN, fetcher: fixture(rows).fetcher });
  // Turkish collation: A, Ç, İ.
  assert.deepEqual(tr.map(({ id, contentLocale }) => [id, contentLocale]), [["enOnly", "en"], ["both", "tr"], ["trOnly", "tr"]]);
  assert.equal(tr[1]!.href, "https://media.kuasar.org/both-tr.pdf", "the Turkish entry links the Turkish file");
  assert.deepEqual([tr[0]!.format, tr[0]!.sizeKb], ["PDF", 2048.5]);
});

test("reads every page", async () => {
  const { fetcher } = fixture({ en: [[resource("a", "en")], [resource("b", "en")]] });
  assert.equal((await fetchResources("en", { origin: ORIGIN, fetcher })).length, 2);
});

test("a 403 lists nothing instead of failing: the Public role has no permission yet", async (t) => {
  const warn = t.mock.method(console, "warn", () => {});
  const refused = Response.json({ data: null, error: { status: 403, name: "ForbiddenError" } }, { status: 403 });
  assert.deepEqual(await fetchResources("tr", { origin: ORIGIN, fetcher: fixture({ en: refused, tr: refused }).fetcher }), []);
  assert.match(String(warn.mock.calls[0]!.arguments[0]), /403/);
});

test("every other failure fails the build", async () => {
  await assert.rejects(fetchResources("en", { origin: ORIGIN, fetcher: fixture({ en: new Response("", { status: 500 }) }).fetcher }), /Strapi HTTP 500/);
  await assert.rejects(fetchResources("en", { origin: ORIGIN, fetcher: (async () => { throw new Error("down"); }) as typeof fetch }), /Strapi unreachable/);
});

test("a file must be a document on the media host", () => {
  assert.throws(() => mapResource(resource("x", "en", { file: file("x.pdf", { url: "https://pub-1.r2.dev/x.pdf" }) })), /not on https:\/\/media\.kuasar\.org/);
  assert.throws(() => mapResource(resource("x", "en", { file: file("x.pdf", { url: "/uploads/x.pdf" }) })), /not an absolute URL/);
  assert.throws(() => mapResource(resource("x", "en", { file: file("cdn-cgi/image/w=1/x.pdf") })), /image-resizer/);
  assert.throws(() => mapResource(resource("x", "en", { file: file("x.png", { mime: "image/png" }) })), /not a document/);
  assert.throws(() => mapResource(resource("x", "en", { file: file("x") })), /no file extension/);
  assert.throws(() => mapResource(resource("x", "en", { file: null })), /field "file"/);
  assert.throws(() => mapResource(resource("x", "en", { title: " " })), /Resource x \(en\): field "title"/);
  assert.equal(mapResource(resource("x", "en", { file: file("notes.DOCX", { mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", size: null }) })).format, "DOCX");
});
