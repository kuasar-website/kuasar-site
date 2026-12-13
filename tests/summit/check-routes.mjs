// Tests the real production Galactic Summit routes against a local, synthetic Strapi REST server.
// No CMS records, media or environment secrets are read or modified.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { rm, readFile } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
const root = resolve(import.meta.dirname, '../..');
const webRoot = resolve(root, 'apps/web');
const web = createRequire(resolve(webRoot, 'package.json'));
const next = web.resolve('next/dist/bin/next');
const img = (alt) => ({ image: { url: 'https://media.kuasar.org/summit.jpg', width: 1600, height: 900 }, altEn: `${alt} EN`, altTr: `${alt} TR` });
const pdf = { url: 'https://media.kuasar.org/sponsorship.pdf', mime: 'application/pdf', ext: '.pdf' };
let scenario = 'zero';
let requests = 0;
let server;
function edition(locale, year, extra = {}) {
  return { documentId: `s${year}`, locale, publishedAt: '2026-01-01T00:00:00.000Z', year, isCurrent: false,
    date: `${year}-11-07T07:00:00.000Z`, location: 'SGKM', purpose: `${locale} purpose ${year}`,
    programme: [{ time: '10:00', title: `${locale} Opening ${year}`, description: null }],
    speakers: [{ speakerName: 'Çağrı Öztürk', role: 'Engineer', portrait: img('Portrait') }],
    photos: [img(`Photo ${year}`)], contactAddress: 'summit@kuasar.org', sponsorshipPdf: null, registrationUrl: null,
    accentToken: 'ember', heroTreatment: 'gradient', backgroundImage: null,
    // Returned even though never requested: it must still never render.
    sponsors: [{ name: 'Fixture Sponsor Corp', url: 'https://sponsor.example' }], ...extra };
}
function rows(locale) {
  // Turkish publishes only the current edition; others fall back to English.
  const all = {
    zero: () => [],
    one: () => [edition(locale, 2026, { isCurrent: true, sponsorshipPdf: pdf })],
    four: () => [2023, 2024, 2025, 2026].map((y) => edition(locale, y, { isCurrent: y === 2026, registrationUrl: y === 2026 ? 'https://forms.gle/fixture' : null })),
    'none-current': () => [edition(locale, 2025), edition(locale, 2026)],
    'two-current': () => [edition(locale, 2025, { isCurrent: true }), edition(locale, 2026, { isCurrent: true })],
    'bad-pdf': () => [edition(locale, 2026, { isCurrent: true, sponsorshipPdf: { ...pdf, url: 'https://pub-1.r2.dev/sponsorship.pdf' } })],
    'still-no-image': () => [edition(locale, 2026, { isCurrent: true, heroTreatment: 'still' })],
    // What the CMS holds once an editor publishes next year's edition, before anything about it is decided.
    'one-then-next': () => [edition(locale, 2026, { isCurrent: true, sponsorshipPdf: pdf }), edition(locale, 2027, { date: null, location: null })],
  }[scenario]();
  return locale === 'tr' ? all.filter((row) => row.isCurrent) : all;
}
const cms = createServer((request, response) => {
  requests++;
  const url = new URL(request.url, 'http://localhost');
  assert.equal(url.searchParams.get('status'), 'published');
  // The Project Platform single type (another build-time consumer) has nothing published here.
  if (url.pathname === '/api/project-platform') { response.writeHead(404, { 'Content-Type': 'application/json' }); response.end(JSON.stringify({ data: null, error: { status: 404, name: 'NotFoundError', message: 'Not Found', details: {} } })); return; }
  const page = Number(url.searchParams.get('pagination[page]'));
  if (url.pathname === '/api/galactic-summits') {
    assert.ok(![...url.searchParams.keys()].some((key) => key.startsWith('populate[sponsors]')), 'sponsors must never be populated');
  }
  const data = url.pathname === '/api/galactic-summits' ? rows(url.searchParams.get('locale')) : [];
  response.setHeader('Content-Type', 'application/json');
  response.end(JSON.stringify({ data: data.slice((page - 1) * 25, page * 25), meta: { pagination: { page, pageCount: Math.ceil(data.length / 25) } } }));
});
await new Promise(resolve => cms.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${cms.address().port}`;
const REVALIDATE_SECRET = randomBytes(24).toString('hex');
const env = { ...process.env, STRAPI_URL: origin, STRAPI_API_TOKEN: '', REVALIDATE_SECRET, NEXT_PUBLIC_SITE_URL: 'https://summit.example' };
const site = 'http://127.0.0.1:4198';
const status = async (path) => (await fetch(`${site}${path}`)).status;
/** A stale page is served once after a publish, then the fresh one: ask until the answer settles. */
async function settles(path, expected) {
  for (let i = 0; i < 10; i++) { if (await status(path) === expected) return true; await new Promise(r => setTimeout(r, 200)); }
  return false;
}
async function run(file, args, cwd, { capture = false } = {}) {
  let output = '';
  const code = await new Promise((accept, reject) => {
    const child = spawn(process.execPath, [file, ...args], { cwd, env, stdio: capture ? 'pipe' : 'inherit' });
    if (capture) { child.stdout.on('data', d => { output += d; }); child.stderr.on('data', d => { output += d; }); }
    child.on('error', reject); child.on('exit', accept);
  });
  return { code, output };
}
async function build() {
  await rm(resolve(webRoot, '.next'), { recursive: true, force: true });
  return run(next, ['build'], webRoot, { capture: true });
}
async function stop() {
  if (!server) return;
  const child = server; server = undefined;
  await new Promise(resolve => { child.once('exit', resolve); child.kill('SIGTERM'); });
}
try {
  // Invalid CMS data fails the build loudly; nothing is chosen or rendered degraded.
  for (const [name, patterns] of [
    ['none-current', [/no published edition is current/, /2025 \(s2025\), 2026 \(s2026\)/]],
    ['two-current', [/more than one edition is current: 2025 \(s2025\), 2026 \(s2026\)/]],
    ['bad-pdf', [/field "sponsorshipPdf"/, /not on https:\/\/media\.kuasar\.org/]],
    ['still-no-image', [/heroTreatment "still" needs a backgroundImage/]],
  ]) {
    scenario = name;
    const { code, output } = await build();
    assert.notEqual(code, 0, `${name} must fail the build`);
    for (const pattern of patterns) assert.match(output, pattern, `${name}: ${pattern}`);
    assert.match(output, /docs\/ops\/cms-runbook\.md/);
  }

  for (scenario of ['zero', 'one', 'four']) {
    const built = await build();
    if (built.code !== 0) { console.error(built.output); throw new Error(`build failed for ${scenario}`); }
    const manifest = JSON.parse(await readFile(resolve(webRoot, '.next/prerender-manifest.json'), 'utf8'));
    const years = { zero: [], one: [2026], four: [2026, 2025, 2024, 2023] }[scenario];
    for (const path of ['/en/galactic-summit', '/tr/galactic-summit', ...years.flatMap((y) => [`/en/galactic-summit/${y}`, `/tr/galactic-summit/${y}`])]) {
      assert.ok(manifest.routes[path], `${path} must be prerendered`);
      assert.equal(manifest.routes[path].initialRevalidateSeconds, false);
    }
    const atBuild = requests;
    server = spawn(process.execPath, [next, 'start', '-p', '4198', '-H', '127.0.0.1'], { cwd: webRoot, env, stdio: 'inherit' });
    let ready = false;
    for (let i = 0; i < 200; i++) {
      try { await fetch(`${site}/en`); ready = true; break; } catch { await new Promise(r => setTimeout(r, 100)); }
    }
    assert.ok(ready, 'Next server started');
    /** What every Summit page's server HTML must be: right metadata, time-neutral, sponsor-free, one h1. */
    async function page(locale, suffix, title) {
      const path = `/${locale}/galactic-summit${suffix}`;
      const response = await fetch(`${site}${path}`);
      assert.equal(response.status, 200, path);
      const html = await response.text();
      assert.ok(html.includes(`<title>${title} | KUASAR</title>`), `${path} title`);
      assert.ok(html.includes(`rel="canonical" href="https://summit.example${path}"`));
      const other = locale === 'en' ? 'tr' : 'en';
      // The switcher links a section directly; on a deeper page it reads this alternate link after mount.
      if (suffix === '') assert.ok(html.includes(`href="/${other}/galactic-summit" hrefLang=`), 'language switcher targets the other Summit index');
      assert.match(html, new RegExp(`<link rel="alternate" hrefLang="${other}" href="https://summit\\.example/${other}/galactic-summit${suffix}"`), `${path} names its ${other} page`);
      assert.doesNotMatch(html, /data-time-state=|>Upcoming<|>Live<|>Yaklaşan<|>Şimdi</);
      // The note is in the page's script payload (the browser decides); it must not be in the visible HTML.
      assert.doesNotMatch(html.replace(/<script\b[\s\S]*?<\/script>/g, ''), /Registration opens soon|Kayıtlar yakında/, 'with a date, "opens soon" is decided in the browser');
      assert.doesNotMatch(html, /Fixture Sponsor Corp|sponsor\.example/);
      assert.doesNotMatch(html, /\bdisabled\b|aria-disabled/);
      assert.equal((html.match(/<h1\b/g) ?? []).length, 1);
      return html;
    }
    for (const locale of ['en', 'tr']) {
      // The index: what the Summit is, and one row per edition.
      const index = await page(locale, '', 'Galactic Summit');
      if (scenario === 'zero') {
        assert.ok(index.includes(locale === 'tr' ? 'Bir sonraki Galactic Summit&#x27;in ayrıntıları yakında duyurulacak.' : 'Details of the next Galactic Summit will be announced soon.'));
        assert.equal(await status(`/${locale}/galactic-summit/2026`), 404, 'no edition, no year page');
        continue;
      }
      assert.ok(index.includes('dateTime="2026-11-07T07:00:00.000Z"'));
      assert.ok(index.includes(locale === 'tr' ? '7 Kasım 2026' : 'November 7, 2026'));
      assert.equal((index.match(/<h3\b/g) ?? []).length, years.length, 'one row per edition');
      for (const year of years) assert.ok(index.includes(`href="/${locale}/galactic-summit/${year}"`), `index links to ${year}`);
      assert.ok(!index.includes('sponsorship.pdf') && !index.includes('forms.gle'), 'the index carries no edition actions');
      if (scenario === 'four') {
        assert.match(index, /galactic-summit\/2026"[\s\S]*galactic-summit\/2025"[\s\S]*galactic-summit\/2024"[\s\S]*galactic-summit\/2023"/, 'newest first');
        if (locale === 'tr') assert.match(index, /<p[^>]*lang="en"[^>]*>en purpose 2025<\/p>/, 'English fallback marks its language');
      }

      // The current edition's own page.
      const html = await page(locale, '/2026', 'Galactic Summit 2026');
      assert.match(html, /<span lang="en">Galactic Summit<\/span> <!-- -->2026/);
      assert.ok(html.includes(locale === 'tr' ? '7 Kasım 2026' : 'November 7, 2026'));
      assert.ok(html.includes(locale === 'tr' ? 'Portrait TR' : 'Portrait EN'), 'alt text follows the page locale');
      assert.ok(html.includes(`href="/${locale}/galactic-summit"`), 'a way back to the index');
      if (scenario === 'one') {
        assert.ok(html.includes('href="https://media.kuasar.org/sponsorship.pdf"'), 'PDF is a plain link to the media host');
        assert.doesNotMatch(html, /cdn-cgi\/image\/[^"]*sponsorship\.pdf/);
        assert.ok(html.includes(locale === 'tr' ? 'İş ortağımız olun (PDF)' : 'Become a Partner (PDF)'));
      } else {
        assert.ok(!html.includes('sponsorship.pdf'), 'no PDF, no partner link');
        assert.ok(html.includes('href="https://forms.gle/fixture"'));
        assert.ok(html.includes(locale === 'tr' ? 'Galactic Summit 2026 için kayıt ol (yeni sekmede açılır)' : 'Register for Galactic Summit 2026 (opens in a new tab)'));
        // An earlier edition has its own page too; Turkish falls back to the English record and says so.
        const earlier = await page(locale, '/2025', 'Galactic Summit 2025');
        assert.match(earlier, locale === 'tr' ? /<p[^>]*lang="en"[^>]*>en purpose 2025<\/p>/ : /en purpose 2025/);
      }
    }
    const sitemap = await (await fetch(`${site}/sitemap.xml`)).text();
    assert.ok(sitemap.includes('https://summit.example/en/galactic-summit'), 'Summit is in the sitemap even with zero editions');
    assert.ok(sitemap.includes('https://summit.example/tr/galactic-summit'));
    for (const year of years) for (const locale of ['en', 'tr']) assert.ok(sitemap.includes(`https://summit.example/${locale}/galactic-summit/${year}<`), `sitemap lists ${locale} ${year}`);
    assert.equal(requests, atBuild, 'visiting built pages must not fetch Strapi');
    assert.equal((await run(resolve(root, 'scripts/checks/budgets.mjs'), [], root)).code, 0, 'route budgets');

    // The year segment is open (a new edition needs no deploy); everything else stays closed.
    for (const path of ['/de/galactic-summit', '/de/galactic-summit/2026', '/en/galactic-summit/1999', '/en/galactic-summit/abcd',
      '/en/galactic-summit/2026/extra', '/de', '/de/about', '/xx/timeline', '/en/nope',
      '/de/missions', '/de/events', '/de/schedule', '/de/news', '/de/alumni', '/de/projects', '/de/join']) {
      assert.equal(await status(path), 404, `${path} is not a page`);
    }
    assert.equal(requests, atBuild, 'a year that does not exist is answered from the cached CMS data');

    if (scenario === 'one') {
      // An editor publishes the 2027 edition. No build, no deploy: the webhook alone must bring its page.
      assert.equal(await status('/en/galactic-summit/2027'), 404);
      scenario = 'one-then-next';
      const hook = await fetch(`${site}/api/revalidate`, { method: 'POST',
        headers: { Authorization: `Bearer ${REVALIDATE_SECRET}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ event: 'entry.publish', model: 'galactic-summit', uid: 'api::galactic-summit.galactic-summit', entry: { documentId: 's2027' } }) });
      assert.equal(hook.status, 200, 'webhook accepted');
      for (const locale of ['en', 'tr']) {
        assert.ok(await settles(`/${locale}/galactic-summit/2027`, 200), `${locale} 2027 appears without a deploy`);
        const fresh = await (await fetch(`${site}/${locale}/galactic-summit/2027`)).text();
        assert.ok(fresh.includes('<title>Galactic Summit 2027 | KUASAR</title>'));
        assert.ok(fresh.includes(locale === 'tr' ? 'Tarih yakında açıklanacak' : 'Date to be announced'), 'no date reads as to be announced');
        assert.ok(fresh.includes(locale === 'tr' ? 'Kayıtlar yakında' : 'Registration opens soon'), 'without a date the note is a plain fact');
        let listed = false;
        for (let i = 0; i < 10 && !listed; i++) listed = (await (await fetch(`${site}/${locale}/galactic-summit`)).text()).includes(`href="/${locale}/galactic-summit/2027"`);
        assert.ok(listed, `${locale} index lists 2027`);
      }
      assert.equal(await status('/en/galactic-summit/2028'), 404, 'still closed to years that do not exist');
    }
    await stop();
  }
  console.log('Galactic Summit production routes passed: invariant/PDF/treatment build failures, zero/one/four editions on the index and on year pages, fallback, sponsors absent, metadata, switcher, sitemap, static requests, budgets, closed routes, and a new year arriving by webhook alone.');
} finally { await stop(); await new Promise(resolve => cms.close(resolve)); }
