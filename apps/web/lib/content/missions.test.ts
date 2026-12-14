import { test } from "node:test";
import assert from "node:assert/strict";
import { validateMissionFacts } from "./missions.ts";

const VALID: Record<string, unknown> = {
  year: 2026,
  type: "competition",
  status: "flown",
  patch: "/patches/apogee-1.png",
  launchDate: "2026-06-01",
  apogeeMetres: 1200,
  gallery: ["/gallery/1.jpg"],
  links: [{ label: "Flight report", url: "https://example.com/report" }],
  team: [{ name: "Ada", role: "Lead" }],
};

test("a well-formed Mission validates", () => {
  const facts = validateMissionFacts(VALID, "apogee-1");
  assert.equal(facts.id, "apogee-1");
  assert.equal(facts.year, 2026);
  assert.equal(facts.apogeeMetres, 1200);
});

test("a non-numeric apogeeMetres throws, naming the entry and field", () => {
  const raw = { ...VALID, apogeeMetres: "high" };
  assert.throws(
    () => validateMissionFacts(raw, "apogee-1"),
    /Mission "apogee-1".*"apogeeMetres"/,
  );
});

test("a missing required fact (year) throws", () => {
  const raw = { ...VALID };
  delete raw.year;
  assert.throws(() => validateMissionFacts(raw, "apogee-1"), /Mission "apogee-1".*"year"/);
});

test("an invalid type enum value throws", () => {
  const raw = { ...VALID, type: "hobby" };
  assert.throws(() => validateMissionFacts(raw, "apogee-1"), /"type"/);
});

test("an invalid lifecycle status enum value throws", () => {
  const raw = { ...VALID, status: "cancelled" };
  assert.throws(() => validateMissionFacts(raw, "apogee-1"), /"status"/);
});

test("a launchDate may be a month when the day is not on record", () => {
  assert.equal(validateMissionFacts({ ...VALID, launchDate: "2024-09" }, "apogee-1").launchDate, "2024-09");
  assert.throws(() => validateMissionFacts({ ...VALID, launchDate: "2024-13" }, "apogee-1"), /"launchDate"/);
});

test("an invalid launchDate throws", () => {
  const raw = { ...VALID, launchDate: "not-a-date" };
  assert.throws(() => validateMissionFacts(raw, "apogee-1"), /"launchDate"/);
});

test("optional facts default to null when absent", () => {
  const raw = { ...VALID };
  delete raw.launchDate;
  delete raw.apogeeMetres;
  delete raw.competition;
  const facts = validateMissionFacts(raw, "apogee-1");
  assert.equal(facts.launchDate, null);
  assert.equal(facts.apogeeMetres, null);
  assert.equal(facts.competition, null);
});

test("a malformed team entry throws", () => {
  const raw = { ...VALID, team: [{ name: "Ada" }] };
  assert.throws(() => validateMissionFacts(raw, "apogee-1"), /"team\[0\]"/);
});

test("specs accept known facts only, with the right type", () => {
  const facts = validateMissionFacts({ ...VALID, specs: { lengthMm: 3059, motor: "N3300" } }, "apogee-1");
  assert.equal(facts.specs.lengthMm, 3059);
  assert.throws(() => validateMissionFacts({ ...VALID, specs: { lengthMm: "long" } }, "apogee-1"), /"specs.lengthMm"/);
  assert.throws(() => validateMissionFacts({ ...VALID, specs: { apogeeGuess: 1 } }, "apogee-1"), /"specs.apogeeGuess"/);
  assert.deepEqual(validateMissionFacts(VALID, "apogee-1").specs, {});
});

test("an accent is a lowercase hex colour or absent", () => {
  assert.equal(validateMissionFacts({ ...VALID, accent: "#a8a05a" }, "apogee-1").accent, "#a8a05a");
  assert.equal(validateMissionFacts(VALID, "apogee-1").accent, null);
  assert.throws(() => validateMissionFacts({ ...VALID, accent: "olive" }, "apogee-1"), /"accent"/);
});

test("a drawing is validated part by part, and is optional", () => {
  const drawing = {
    kind: "rocket",
    viewBox: [0, -10, 100, 20],
    sectionViewBox: [0, -10, 100, 20],
    parts: [{ id: "motor", at: 0.8, depth: 0.4, en: "Rocket motor", tr: "Roket motoru", inCad: true }],
  };
  assert.equal(validateMissionFacts({ ...VALID, drawing }, "apogee-1").drawing?.parts[0].id, "motor");
  assert.equal(validateMissionFacts(VALID, "apogee-1").drawing, null);
  assert.throws(
    () => validateMissionFacts({ ...VALID, drawing: { ...drawing, parts: [{ id: "motor", at: 1.4, depth: 0.4, en: "", tr: "", inCad: true }] } }, "apogee-1"),
    /"drawing.parts\[0\]"/,
  );
  assert.throws(() => validateMissionFacts({ ...VALID, drawing: { ...drawing, viewBox: [0, 0, 0, 0] } }, "apogee-1"), /"drawing.viewBox"/);
});
