import assert from "node:assert/strict";
import { test } from "node:test";
import { importPeople, problems } from "./import.mjs";

const consent = { consentRecordedAt: "2026-01-15", consentSource: "Test" };
const member = { name: "Örnek Üye Işık", membership: "member", branch: "rocket", role: "captain", missions: ["tank"], ...consent };
const alum = { name: "Örnek Mezun İki", membership: "alumni", missions: [], linkedinUrl: "https://www.linkedin.com/in/ornek", ...consent };

/** A tiny in-memory /api/people. */
function cms(rows = []) {
  const fetcher = async (url, init) => {
    if (init.method === "POST") {
      rows.push(JSON.parse(init.body).data);
      return Response.json({ data: {} }, { status: 201 });
    }
    assert.equal(url.searchParams.get("status"), "draft", "drafts count as existing");
    return Response.json({ data: rows.map(({ name }) => ({ name })), meta: { pagination: { pageCount: 1 } } });
  };
  return { rows, options: { origin: "http://cms.example", token: "t", fetcher, log: () => {} } };
}

test("creates everyone once; a second run changes nothing", async () => {
  const { rows, options } = cms();
  assert.equal(await importPeople([member, alum], { ...options, dryRun: true }), 0);
  assert.equal(rows.length, 0, "a dry run writes nothing");
  assert.equal(await importPeople([member, alum], options), 2);
  assert.equal(rows[0].name, "Örnek Üye Işık");
  assert.deepEqual(rows[0].missions, [{ missionId: "tank" }]);
  assert.equal(await importPeople([member, { ...alum, name: "örnek  mezun iki" }], options), 0);
  assert.equal(rows.length, 2);
});

test("a bad file is refused before anything is written", async () => {
  const cases = [
    [[], /non-empty/], [[{ ...member, consentSource: " " }], /consentSource/], [[member, member], /twice/],
    [[{ ...member, branch: undefined }], /branch/], [[{ ...alum, role: "captain" }], /members only/],
    [[{ ...member, missions: ["apollo-11"] }], /no mission "apollo-11"/], [[{ ...alum, linkedinUrl: "http://evil.example" }], /linkedinUrl/],
    [[{ ...member, photo: "x" }], /unknown field "photo"/], [[{ ...member, membership: "former" }], /membership/],
  ];
  for (const [people, message] of cases) {
    assert.match(problems(people).join("\n"), message);
    const { rows, options } = cms();
    await assert.rejects(importPeople(people, options), message);
    assert.equal(rows.length, 0);
  }
});
