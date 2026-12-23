// Tests the real production Team and Alumni routes against a local, synthetic Strapi REST server.
// No CMS records or environment secrets are read or modified.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { rm, readFile } from 'node:fs/promises';

const root = resolve(import.meta.dirname, '../..');
const webRoot = resolve(root, 'apps/web');
const next = createRequire(resolve(webRoot, 'package.json')).resolve('next/dist/bin/next');
const SITE = 'https://people.example';
const PORT = 4181;
const PREVIEW_SECRET = 'people-check-preview-secret';
let mode = 'refused';
let requests = 0;
let server;

const person = (id, name, extra) => ({ documentId: `person${String(id).padStart(18, '0')}`, name, membership: 'member', branch: 'rocket_mechanical',
  role: null, missions: [], publishedAt: '2026-01-01T00:00:00.000Z', ...extra });
const missions = (...ids) => ids.map(missionId => ({ missionId }));
/** The Content API's real shape: consent fields and a member's LinkedIn address are private, so absent, unless mode is 'leak'. */
const people = () => [
  person(1, 'Sahte Kaptan', { branch: 'rocket', role: 'captain', missions: missions('orijin-3c48', 'tank'), ...(mode === 'leak' ? { consentSource: 'LEAKED-CONSENT-SOURCE' } : {}) }),
  person(2, 'Sahte Üye Işık', { branch: 'kocbasi_mechanical_propulsion', missions: missions('kocbasi') }),
  person(3, 'Sahte Şule', { membership: 'alumni', branch: null, missions: missions('orijin-3c273', 'no-such-mission'), linkedinUrl: 'https://www.linkedin.com/in/person-three' }),
  person(4, 'Sahte Çağrı', { membership: 'alumni', branch: null, linkedinUrl: 'https://evil.example/in/x' }),
  person(9, 'DRAFT-ONLY-PERSON', { publishedAt: null }),
];
const cms = createServer((request, response) => {
  requests++;
  const url = new URL(request.url, 'http://localhost');
  assert.equal(url.searchParams.get('status'), 'published', `${url.pathname} must request published content only`);
  // The Project Platform single type (another build-time consumer) has nothing published here.
  if (url.pathname === '/api/project-platform') { response.writeHead(404, { 'Content-Type': 'application/json' }); response.end(JSON.stringify({ data: null, error: { status: 404, name: 'NotFoundError', message: 'Not Found', details: {} } })); return; }
  // The type is not deployed, or the Public role has no permission on it yet.
  if (url.pathname === '/api/people' && mode === 'refused') { response.writeHead(403, { 'Content-Type': 'application/json' }); response.end('{}'); return; }
  const page = Number(url.searchParams.get('pagination[page]') || 1);
  const data = url.pathname === '/api/people' ? people() : [];
  response.setHeader('Content-Type', 'application/json');
  response.end(JSON.stringify({ data: page === 1 ? data : [], meta: { pagination: { page, pageCount: data.length ? 1 : 0 } } }));
});
await new Promise(accept => cms.listen(0, '127.0.0.1', accept));
const env = { ...process.env, STRAPI_URL: `http://127.0.0.1:${cms.address().port}`, STRAPI_API_TOKEN: '', NEXT_PUBLIC_SITE_URL: SITE,
  PREVIEW_SECRET, STRAPI_PREVIEW_TOKEN: 'people-check-preview-token' };

function run(file, args, cwd, quiet = false) {
  return new Promise((accept) => {
    const child = spawn(process.execPath, [file, ...args], { cwd, env, stdio: quiet ? 'pipe' : 'inherit' });
    let output = '';
    child.stdout?.on('data', d => { output += d; }); child.stderr?.on('data', d => { output += d; });
    child.on('exit', code => accept({ code, output }));
  });
}
async function stop() {
  if (!server) return;
  const child = server; server = undefined;
  await new Promise(accept => { child.once('exit', accept); child.kill('SIGTERM'); });
}
const ROUTES = [
  { section: 'team', robots: 'noindex, follow', paths: { en: '/en/team', tr: '/tr/ekip' }, empty: { en: 'The team list has not been published yet.', tr: 'Ekip listesi henüz yayımlanmadı.' } },
  { section: 'alumni', robots: 'noindex, nofollow', paths: { en: '/en/alumni', tr: '/tr/mezunlar' }, empty: { en: 'No alumni are listed yet.', tr: 'Henüz listelenmiş mezun yok.' } },
];
const ALL_PATHS = ROUTES.flatMap(({ paths }) => [paths.en, paths.tr]);
const get = (path, init = {}) => fetch(`http://127.0.0.1:${PORT}${path}`, { redirect: 'manual', ...init });

try {
  // The privacy canary end to end: if the CMS ever returns a consent field, the build fails.
  mode = 'leak';
  await rm(resolve(webRoot, '.next'), { recursive: true, force: true });
  const leaked = await run(next, ['build'], webRoot, true);
  assert.notEqual(leaked.code, 0, 'a build must FAIL when the Content API exposes a consent field');
  assert.match(leaked.output, /exposed consentSource/, 'the failure names the exposed field');
  assert.ok(!leaked.output.includes('LEAKED-CONSENT-SOURCE'), 'the failure never prints the consent value');

  for (mode of ['refused', 'full']) {
    await rm(resolve(webRoot, '.next'), { recursive: true, force: true });
    const built = await run(next, ['build'], webRoot);
    assert.equal(built.code, 0, `build (${mode})`);
    const manifest = JSON.parse(await readFile(resolve(webRoot, '.next/prerender-manifest.json'), 'utf8'));
    for (const path of ALL_PATHS) {
      assert.ok(manifest.routes[path], `${path} must be prerendered`);
      assert.equal(manifest.routes[path].initialRevalidateSeconds, false, `${path} has no time-based revalidation`);
    }
    const atBuild = requests;
    server = spawn(process.execPath, [next, 'start', '-p', String(PORT), '-H', '127.0.0.1'], { cwd: webRoot, env, stdio: 'inherit' });
    let ready = false;
    for (let i = 0; i < 200 && !ready; i++) {
      try { await fetch(`http://127.0.0.1:${PORT}/robots.txt`); ready = true; } catch { await new Promise(r => setTimeout(r, 100)); }
    }
    assert.ok(ready, 'Next server started');

    for (const { section, robots, paths, empty } of ROUTES) for (const locale of ['en', 'tr']) {
      const path = paths[locale];
      const response = await get(path);
      assert.equal(response.status, 200, `${path} resolves`);
      const html = await response.text();
      const main = /<main[\s\S]*<\/main>/.exec(html)[0];
      assert.match(html, new RegExp(`<html[^>]*\\blang="${locale}"`), `${path} server-renders lang="${locale}"`);
      assert.ok(html.includes(`rel="canonical" href="${SITE}${path}"`), `${path} canonical`);
      for (const [lang, target] of [['en', paths.en], ['tr', paths.tr], ['x-default', paths.en]]) {
        assert.ok(html.includes(`<link rel="alternate" hrefLang="${lang}" href="${SITE}${target}"/>`), `${path} hreflang ${lang}`);
      }
      // Reachable, never indexed: page-level robots metadata (sitemap exclusion alone isn't enough).
      assert.equal((html.match(/<meta name="robots"[^>]*>/g) ?? []).join(''), `<meta name="robots" content="${robots}"/>`, `${path}: exactly one robots meta, noindex`);
      assert.ok(!html.includes('DRAFT-ONLY-PERSON'), `${path}: a draft is never public`);
      assert.doesNotMatch(html, /consentRecordedAt|consentSource/, `${path}: no consent field anywhere in the page or its payload`);
      if (section === 'team') assert.ok(main.includes(`href="${ROUTES[1].paths[locale]}"`), `${path} links to the alumni`);
      if (mode === 'refused') {
        assert.ok(main.includes(empty[locale]), `${path}: empty state`);
        continue;
      }
      if (section === 'team') {
        assert.ok(main.includes('Sahte Kaptan') && main.includes('Sahte Üye Işık'), `${path}: members are server-rendered`);
        assert.ok(!html.includes('Sahte Şule') && !html.includes('Sahte Çağrı') && !html.includes('linkedin.com/in/'), `${path}: no alumnus, no LinkedIn link`);
        assert.match(main, /<li><p[^>]*>.*?<ul[^>]*><li[^>]*data-branch="rocket"[\s\S]*?<ul/, `${path}: a nested list`);
        assert.equal((main.match(/alt="(ORIJIN-3C48|TANK)"/g) ?? []).length, 2, `${path}: the captain carries both patches`);
        assert.ok(!main.includes('alt="Koçbaşı"'), `${path}: a Koçbaşı member does not repeat the team's own patch`);
        assert.ok(!main.includes('data-branch="rocket_avionics"'), `${path}: an empty sub-team is not drawn`);
      } else {
        assert.deepEqual([...main.matchAll(/<li data-person="[^"]*">.*?lang="tr">([^<]+)</g)].map(m => m[1]), ['Sahte Çağrı', 'Sahte Şule'], `${path}: alumni only, Turkish order`);
        assert.ok(!html.includes('Sahte Kaptan') && !html.includes('Sahte Üye'), `${path}: no current member`);
        assert.ok(main.includes('href="https://www.linkedin.com/in/person-three"') && !html.includes('evil.example'), `${path}: LinkedIn allow-list`);
        assert.ok(main.includes('alt="ORIJIN-3C273"') && !html.includes('no-such-mission'), `${path}: known missions only`);
      }
    }
    for (const path of ['/tr/team', '/en/ekip', '/tr/alumni', '/en/mezunlar']) {
      assert.equal((await get(path)).status, 404, `${path} is not a route`);
    }
    // Team is in the header, the phone menu and the footer; Alumni in the footer only.
    const home = await (await get('/tr')).text();
    const footer = home.indexOf('<footer');
    const links = path => [...home.matchAll(new RegExp(`<a[^>]*href="${path}"`, 'g'))].map(m => m.index);
    assert.equal(links('/tr/ekip').length, 3, 'Team: header, phone menu, footer');
    assert.equal(links('/tr/mezunlar').length, 1, 'Alumni is linked once');
    assert.ok(links('/tr/mezunlar')[0] > footer, 'and that is in the footer');
    const sitemap = await (await get('/sitemap.xml')).text();
    for (const path of ALL_PATHS) assert.ok(!sitemap.includes(`${SITE}${path}`), `${path} is deliberately not in the sitemap`);
    // robots.txt must let crawlers fetch these pages, or they could never read the noindex.
    const robotsTxt = await (await get('/robots.txt')).text();
    assert.doesNotMatch(robotsTxt, /Disallow:\s*\/(en|tr)(\/(team|ekip|alumni|mezunlar))?\/?\s*$/m, 'robots.txt does not block them');
    // noindex is for the people pages: no other public page gains it.
    for (const path of ['/en', '/tr', '/en/events', '/tr/etkinlikler', '/en/about', '/tr/hakkimizda', '/en/schedule', '/tr/takvim']) {
      const r = await get(path);
      if (r.status !== 200) continue; // unconfigured-section routes are out of scope here
      assert.doesNotMatch(await r.text(), /<meta name="robots"[^>]*noindex/, `${path} must not be noindex`);
    }
    assert.equal(requests, atBuild, 'visiting built pages must not fetch Strapi');
    // Under another section's Draft Mode cookie, the people pages still serve published content.
    const enter = await get(`/api/preview?${new URLSearchParams({ secret: PREVIEW_SECRET, uid: 'api::schedule-event.schedule-event', documentId: 'abcdefghijklmnopqrstuvwx', locale: 'en', status: 'draft' })}`);
    assert.equal(enter.status, 307, 'Draft Mode entered through the real preview route');
    const bypass = (enter.headers.getSetCookie?.() ?? []).find(c => c.startsWith('__prerender_bypass='))?.split(';')[0];
    assert.ok(bypass, 'Draft Mode cookie set');
    for (const path of ALL_PATHS) {
      const drafted = await get(path, { headers: { Cookie: bypass } });
      assert.equal(drafted.status, 200, `${path} works under another section's Draft Mode`);
      const html = await drafted.text();
      assert.ok(!html.includes('DRAFT-ONLY-PERSON'), `${path}: still no draft under Draft Mode`);
    }
    const budgets = await run(resolve(root, 'scripts/checks/budgets.mjs'), [], root);
    assert.equal(budgets.code, 0, 'budgets');
    await stop();
  }
  console.log('Team and Alumni production routes passed: consent canary fails the build, refused/populated, published-only, no consent in any page, one list per person, no LinkedIn on Team, allow-list on Alumni, patches, Turkish order, metadata, lang, navigation, 404s, sitemap exclusion, static requests, Draft Mode isolation and budgets.');
} finally { await stop(); await new Promise(accept => cms.close(accept)); }
