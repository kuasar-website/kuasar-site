// Real-Strapi check for openspec/changes/cms-draft-guard: draft content is readable
// through the Content API only with an API token. Boots THIS repository's apps/cms against
// a THROWAWAY database (DATABASE_URL, required), with random per-run secrets. Creates only
// synthetic records and one in-memory API token whose value is never printed.
// Also checks GET /_version (openspec/changes/cms-deploy-digest) against a synthetic
// apps/cms/BUILD_COMMIT (gitignored) that is written here and removed afterwards.
// Also proves (design/content-model.md, People) that a person's
// consent-audit fields are private: never returned, selectable, filterable or sortable
// through the Content API, for the Public role or an API token, while publishing still
// requires them; that a member needs a branch and an alumnus does not; that a member's
// LinkedIn address is never served; and that scripts/people/import.mjs works and can be run twice.
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { existsSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { importPeople } from '../../scripts/people/import.mjs';

const cmsRoot = resolve(import.meta.dirname, '../../apps/cms');
if (!process.env.DATABASE_URL) throw new Error('Set DATABASE_URL to a THROWAWAY Postgres database. Never production.');
const rnd = () => randomBytes(24).toString('base64');
Object.assign(process.env, {
  NODE_ENV: 'development', DATABASE_CLIENT: 'postgres', DATABASE_SSL: 'false', HOST: '127.0.0.1',
  PORT: process.env.PORT ?? '13380', APP_KEYS: `${rnd()},${rnd()}`, API_TOKEN_SALT: rnd(), ADMIN_JWT_SECRET: rnd(),
  TRANSFER_TOKEN_SALT: rnd(), JWT_SECRET: rnd(), ENCRYPTION_KEY: rnd(),
});
const buildCommitFile = join(cmsRoot, 'BUILD_COMMIT');
if (existsSync(buildCommitFile)) throw new Error(`${buildCommitFile} already exists; remove it first (it is only ever baked into images).`);
const SYNTH_COMMIT = randomBytes(20).toString('hex');
writeFileSync(buildCommitFile, `${SYNTH_COMMIT}\n`);
process.chdir(cmsRoot);
const { createStrapi, compileStrapi } = createRequire(resolve(cmsRoot, 'package.json'))('@strapi/strapi');
let app;
try {
  app = await createStrapi({ ...(await compileStrapi()), serveAdminPanel: false }).load();
  const SE = 'api::schedule-event.schedule-event';
  const PE = 'api::person.person';
  const role = await strapi.db.query('plugin::users-permissions.role').findOne({ where: { type: 'public' } });
  for (const uid of [SE, PE]) for (const action of ['find', 'findOne']) {
    await strapi.db.query('plugin::users-permissions.permission').create({ data: { action: `${uid}.${action}`, role: role.id } });
  }
  const draft = await strapi.documents(SE).create({ data: { title: 'SYNTH-DRAFT-ONLY', startsAt: '2099-01-01T10:00:00.000Z', type: 'other' }, locale: 'en' });
  const pub = await strapi.documents(SE).create({ data: { title: 'SYNTH-PUBLISHED', startsAt: '2099-01-02T10:00:00.000Z', type: 'other' }, locale: 'en' });
  await strapi.documents(SE).publish({ documentId: pub.documentId, locale: 'en' });
  const alumnus = await strapi.documents(PE).create({ data: { name: 'SYNTH-ALUMNUS-DRAFT', membership: 'alumni' } });
  // A PUBLISHED alumnus with consent evidence:
  // its consent-audit fields must never be retrievable through the Content API.
  const CONSENT_SOURCE = 'SYNTH-CONSENT-SOURCE-7f3a';
  const MEMBER_LINK = 'https://www.linkedin.com/in/synthetic-member';
  const pubAlumnus = await strapi.documents(PE).create({ data: {
    name: 'SYNTH-ALUMNUS-PUBLISHED', membership: 'alumni', missions: [{ missionId: 'tank' }],
    linkedinUrl: 'https://www.linkedin.com/in/synthetic', consentRecordedAt: '2026-01-15', consentSource: CONSENT_SOURCE,
  } });
  await strapi.documents(PE).publish({ documentId: pubAlumnus.documentId });
  const { accessKey } = await strapi.admin.services['api-token'].create({
    name: `cms-drafts-check-${Date.now()}`, description: 'synthetic test token', type: 'custom', lifespan: null,
    permissions: [`${SE}.find`, `${SE}.findOne`, `${PE}.find`, `${PE}.findOne`],
  });
  // Server-side code (the admin's own path) keeps the consent fields.
  const adminView = await strapi.documents(PE).findOne({ documentId: pubAlumnus.documentId, status: 'published' });
  assert.equal(adminView?.consentSource, CONSENT_SOURCE, 'server-side read keeps consentSource');
  assert.ok(adminView?.consentRecordedAt, 'server-side read keeps consentRecordedAt');
  // `private` must not weaken the structural rule: no publish without recorded consent.
  const refusedFields = (error) => (error.details?.errors ?? [error]).map((one) => (one.path ?? [one.message]).join('.')).join(' ');
  const unconsented = await strapi.documents(PE).create({ data: { name: 'SYNTH-ALUMNUS-NO-CONSENT', membership: 'alumni' } });
  await assert.rejects(strapi.documents(PE).publish({ documentId: unconsented.documentId }),
    (error) => refusedFields(error).includes('consentSource'), 'publishing a person without consent evidence must fail');
  // A member needs a branch; the same person as an alumnus does not (the schema's `conditions`).
  const consent = { consentRecordedAt: '2026-01-15', consentSource: CONSENT_SOURCE };
  const member = await strapi.documents(PE).create({ data: { name: 'SYNTH-MEMBER', membership: 'member', linkedinUrl: MEMBER_LINK, ...consent } });
  await assert.rejects(strapi.documents(PE).publish({ documentId: member.documentId }),
    (error) => refusedFields(error).includes('branch'), 'publishing a member without a branch must fail');
  await strapi.documents(PE).update({ documentId: member.documentId, data: { branch: 'rocket_avionics' } });
  await strapi.documents(PE).publish({ documentId: member.documentId });
  // Server-side code (no request) keeps draft access.
  const serverSide = await strapi.documents(SE).findMany({ status: 'draft', locale: 'en' });
  assert.ok(serverSide.some((d) => d.title === 'SYNTH-DRAFT-ONLY'), 'server-side draft read');

  await app.listen();
  const base = `http://127.0.0.1:${process.env.PORT}`;
  const get = async (path, token) => {
    const response = await fetch(base + path, token ? { headers: { Authorization: `Bearer ${token}` } } : {});
    const text = await response.text();
    return { status: response.status, text };
  };
  const results = [];
  const check = async (label, path, token, expect) => {
    const r = await get(path, token);
    expect(r);
    results.push(`${label}: ${r.status}`);
  };
  await check('public list', '/api/schedule-events', undefined, (r) => { assert.equal(r.status, 200); assert.match(r.text, /SYNTH-PUBLISHED/); assert.doesNotMatch(r.text, /SYNTH-DRAFT-ONLY/); });
  await check('public ?status=published', '/api/schedule-events?status=published', undefined, (r) => { assert.equal(r.status, 200); assert.match(r.text, /SYNTH-PUBLISHED/); assert.doesNotMatch(r.text, /SYNTH-DRAFT-ONLY/); });
  await check('public ?status=draft', '/api/schedule-events?status=draft', undefined, (r) => { assert.equal(r.status, 403); assert.doesNotMatch(r.text, /SYNTH-DRAFT-ONLY/); });
  await check('public single ?status=draft', `/api/schedule-events/${draft.documentId}?status=draft`, undefined, (r) => { assert.equal(r.status, 403); assert.doesNotMatch(r.text, /SYNTH-DRAFT-ONLY/); });
  await check('public people ?status=draft', '/api/people?status=draft', undefined, (r) => { assert.equal(r.status, 403); assert.doesNotMatch(r.text, /SYNTH-ALUMNUS/); });
  await check('public people single ?status=draft', `/api/people/${alumnus.documentId}?status=draft`, undefined, (r) => { assert.equal(r.status, 403); assert.doesNotMatch(r.text, /SYNTH-ALUMNUS/); });
  await check('bogus token ?status=draft', '/api/schedule-events?status=draft', 'not-a-real-token', (r) => { assert.ok([401, 403].includes(r.status), `got ${r.status}`); assert.doesNotMatch(r.text, /SYNTH-DRAFT-ONLY/); });
  await check('API token ?status=draft', '/api/schedule-events?status=draft', accessKey, (r) => { assert.equal(r.status, 200); assert.match(r.text, /SYNTH-DRAFT-ONLY/); });
  await check('API token published', '/api/schedule-events', accessKey, (r) => { assert.equal(r.status, 200); assert.doesNotMatch(r.text, /SYNTH-DRAFT-ONLY/); });
  // Consent-audit fields: never in any Content API response, for any caller, and not
  // inferable through filters or sorting (a blind-extraction channel).
  const noConsent = (r) => {
    // Never a consent VALUE, whatever the status.
    assert.ok(!r.text.includes(CONSENT_SOURCE) && !r.text.includes('2026-01-15'), 'no consent value in the response');
    if (r.status === 200) {
      assert.doesNotMatch(r.text, /consentRecordedAt|consentSource/, 'no consent key in a successful response');
    } else {
      // Strapi refuses a private key in fields/filters/sort with 400 "Invalid key <the caller's own key>".
      assert.equal(r.status, 400, `refused, not served (got ${r.status})`);
      assert.match(r.text, /Invalid key/, 'refused as an invalid key');
    }
  };
  await check('public people list (published)', '/api/people', undefined, (r) => { assert.equal(r.status, 200); assert.match(r.text, /SYNTH-ALUMNUS-PUBLISHED/); noConsent(r); });
  await check('public people single (published)', `/api/people/${pubAlumnus.documentId}`, undefined, (r) => { assert.equal(r.status, 200); assert.match(r.text, /SYNTH-ALUMNUS-PUBLISHED/); noConsent(r); });
  await check('public people ?fields=consent', '/api/people?fields[0]=name&fields[1]=consentSource&fields[2]=consentRecordedAt', undefined, (r) => { noConsent(r); });
  await check('public people ?populate=*', '/api/people?populate=*', undefined, (r) => { noConsent(r); });
  await check('API token people list', '/api/people', accessKey, (r) => { assert.equal(r.status, 200); assert.match(r.text, /SYNTH-ALUMNUS-PUBLISHED/); noConsent(r); });
  await check('API token people ?fields=consent', '/api/people?fields[0]=consentSource', accessKey, (r) => { noConsent(r); });
  // A filter or sort on a consent field must not let a caller tell a right guess from a wrong one.
  const matchCount = async (path, token) => { const r = await get(path, token); return r.status === 200 ? (JSON.parse(r.text).data ?? []).length : `HTTP ${r.status}`; };
  for (const [label, token] of [['public', undefined], ['API token', accessKey]]) {
    const right = await matchCount(`/api/people?filters[consentSource][$eq]=${encodeURIComponent(CONSENT_SOURCE)}`, token);
    const wrong = await matchCount('/api/people?filters[consentSource][$eq]=definitely-not-it', token);
    assert.equal(right, wrong, `${label}: filtering on consentSource must not distinguish a right guess (${right}) from a wrong one (${wrong})`);
    const after = await matchCount('/api/people?filters[consentRecordedAt][$gt]=2026-01-01', token);
    const before = await matchCount('/api/people?filters[consentRecordedAt][$gt]=2026-12-31', token);
    assert.equal(after, before, `${label}: filtering on consentRecordedAt must not distinguish dates (${after} vs ${before})`);
    results.push(`${label} people consent filters: indistinguishable (${right})`);
  }
  await check('public people ?sort=consentSource', '/api/people?sort[0]=consentSource:asc', undefined, (r) => { noConsent(r); });
  // An empty list is a list, not an error: the state of a new CMS before anyone is entered.
  await check('public people, nobody listed', '/api/people?filters[name][$eq]=NOBODY', undefined, (r) => { assert.equal(r.status, 200); assert.deepEqual(JSON.parse(r.text).data, []); });
  // LinkedIn: served for alumni, never for a member, and not guessable through a filter.
  await check('public people LinkedIn', '/api/people?populate[missions]=true', undefined, (r) => {
    const rows = Object.fromEntries(JSON.parse(r.text).data.map((row) => [row.name, row]));
    assert.equal(rows['SYNTH-ALUMNUS-PUBLISHED'].linkedinUrl, 'https://www.linkedin.com/in/synthetic');
    assert.equal(rows['SYNTH-ALUMNUS-PUBLISHED'].missions[0].missionId, 'tank');
    assert.equal(rows['SYNTH-MEMBER'].branch, 'rocket_avionics');
    assert.ok(!r.text.includes(MEMBER_LINK), "a member's LinkedIn address is not served");
  });
  for (const path of [`/api/people/${member.documentId}`, `/api/people?filters[linkedinUrl][$eq]=${encodeURIComponent(MEMBER_LINK)}`, '/api/people?fields[0]=linkedinUrl']) {
    await check(`public ${path.split('?')[1]?.split('=')[0] ?? 'member single'}`, path, undefined, (r) => {
      assert.ok(!r.text.includes(MEMBER_LINK), "a member's LinkedIn address is not served");
      if (path.includes('?')) assert.equal(r.status, 400, 'refused');
    });
  }

  // The import, end to end: creates and publishes once, then changes nothing.
  const { accessKey: importKey } = await strapi.admin.services['api-token'].create({
    name: `people-import-check-${Date.now()}`, description: 'synthetic test token', type: 'custom', lifespan: null, permissions: [`${PE}.find`, `${PE}.create`],
  });
  const people = [
    { name: 'SYNTH Işık Üye', membership: 'member', branch: 'kocbasi', role: 'captain', missions: ['tank', 'kocbasi'], linkedinUrl: MEMBER_LINK, ...consent },
    { name: 'SYNTH İpek Mezun', membership: 'alumni', missions: ['orijin-3c48'], linkedinUrl: 'https://www.linkedin.com/in/synthetic-two', ...consent },
  ];
  const importOptions = { origin: base, token: importKey, log: () => {} };
  assert.equal(await importPeople(people, importOptions), 2, 'the import creates both');
  assert.equal(await importPeople(people, importOptions), 0, 'a second run creates nobody');
  const imported = await strapi.documents(PE).findMany({ filters: { name: { $startsWith: 'SYNTH I' } }, status: 'published', populate: ['missions'] });
  assert.deepEqual(imported.map((row) => row.name), ['SYNTH Işık Üye'], 'Turkish letters survive, one record, published');
  assert.equal(imported[0].consentSource, CONSENT_SOURCE, 'the import writes the private consent fields');
  assert.equal(imported[0].linkedinUrl, MEMBER_LINK);
  assert.deepEqual(imported[0].missions.map((row) => row.missionId), ['tank', 'kocbasi']);
  results.push('people import: created once, second run no-op');

  const version = await fetch(`${base}/_version`);
  assert.equal(version.status, 200, '/_version status');
  assert.equal(version.headers.get('cache-control'), 'no-store', '/_version Cache-Control');
  assert.deepEqual(await version.json(), { commit: SYNTH_COMMIT }, '/_version body is exactly the baked commit');
  results.push('/_version: 200 {commit} = baked commit, no-store');
  const health = await fetch(`${base}/_health`);
  assert.equal(health.status, 204);
  results.push('/_health: 204');
  for (const line of results) console.log(`PASS ${line}`);
  console.log('cms-draft-guard check passed: drafts are API-token-only on the Content API; published reads, token reads and server-side reads unchanged. Consent fields and member LinkedIn addresses are private on the Content API. /_version serves the baked commit.');
} finally {
  rmSync(buildCommitFile, { force: true });
  await app?.destroy();
}
process.exit(0);
