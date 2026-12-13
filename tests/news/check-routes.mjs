// Tests the real production News routes against a local, synthetic Strapi REST server.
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
const SITE = 'https://news.example';
const PORT = 4179;
let count = 0;
let requests = 0;
// Set after the build: an announcement published later, which must get its page with no deploy.
let late = false;
let server;

const cover = { image: { url: 'https://media.kuasar.org/news-cover.jpg', width: 1600, height: 900 }, altEn: 'Rocket on the pad', altTr: 'Rampadaki roket' };
const BODY = '## Results\n\nWe reached **apogee**. Read [the report](https://kuasar.org/report).\n\n1. Fly\n2. Recover\n\n<script>alert(1)</script>';
// announcementDate is the editorial order. Items 0 and 1 share a calendar day (09:00 and
// 18:30 Istanbul); item 2 is pinned and oldest. publishedAt runs the OTHER way, as after
// item 0 was edited and republished (Strapi 5.52.3 resets publishedAt), so ordering by
// publishedAt would be visibly wrong. Expected order: 2 (pinned), 1 (18:30), 0 (09:00).
const DATES = [
  { announcementDate: '2026-09-10T06:00:00.000Z', publishedAt: '2026-10-03T07:22:45.405Z' },
  { announcementDate: '2026-09-10T15:30:00.000Z', publishedAt: '2026-09-10T15:31:00.000Z' },
  { announcementDate: '2026-08-01T09:00:00.000Z', publishedAt: '2026-08-01T09:01:00.000Z' },
];
function announcements(locale) {
  if (!count) return [];
  const rows = Array.from({ length: count }, (_, i) => ({
    documentId: `news${String(i).padStart(18, '0')}`, locale, pinned: i === count - 1,
    title: `${locale} News ${i}`, slug: `${locale}-news-${i}`, excerpt: `${locale} excerpt ${i}`,
    body: BODY, ...DATES[i],
    coverImage: i === 0 ? cover : null,
  }));
  // Turkish exists only for the first document: the rest must fall back to English on /tr.
  const published = locale === 'tr' ? rows.slice(0, 1) : rows;
  if (late && locale === 'en') published.push({ ...rows[1], documentId: 'newslate0000000000000000', pinned: false, title: 'en Late news', slug: 'en-late-news',
    announcementDate: '2026-09-20T09:00:00.000Z', publishedAt: '2026-09-20T09:01:00.000Z' });
  // A row with no publishedAt must never reach a public page, even if a CMS bug returned it.
  return [...published, { ...rows[0], documentId: 'draft0000000000000000', title: 'DRAFT-ONLY-SECRET', slug: 'draft', publishedAt: null }];
}
const cms = createServer((request, response) => {
  requests++;
  const url = new URL(request.url, 'http://localhost');
  assert.equal(url.searchParams.get('status'), 'published', `${url.pathname} must request published content only`);
  // The Project Platform single type (another build-time consumer) has nothing published here.
  if (url.pathname === '/api/project-platform') { response.writeHead(404, { 'Content-Type': 'application/json' }); response.end(JSON.stringify({ data: null, error: { status: 404, name: 'NotFoundError', message: 'Not Found', details: {} } })); return; }
  const page = Number(url.searchParams.get('pagination[page]') || 1);
  const data = url.pathname === '/api/announcements' ? announcements(url.searchParams.get('locale')) : [];
  response.setHeader('Content-Type', 'application/json');
  response.end(JSON.stringify({ data: page === 1 ? data : [], meta: { pagination: { page, pageCount: data.length ? 1 : 0 } } }));
});
await new Promise(accept => cms.listen(0, '127.0.0.1', accept));
const PREVIEW_SECRET = 'news-check-preview-secret';
const REVALIDATE_SECRET = 'news-check-revalidate-secret';
const env = { ...process.env, REVALIDATE_SECRET, STRAPI_URL: `http://127.0.0.1:${cms.address().port}`, STRAPI_API_TOKEN: '', NEXT_PUBLIC_SITE_URL: SITE, PREVIEW_SECRET, STRAPI_PREVIEW_TOKEN: 'news-check-preview-token' };

function run(file, args, cwd) {
  return new Promise((accept, reject) => {
    const child = spawn(process.execPath, [file, ...args], { cwd, env, stdio: 'inherit' });
    child.on('error', reject); child.on('exit', code => code === 0 ? accept() : reject(new Error(`Command failed: ${code}`)));
  });
}
async function stop() {
  if (!server) return;
  const child = server; server = undefined;
  await new Promise(accept => { child.once('exit', accept); child.kill('SIGTERM'); });
}
const get = path => fetch(`http://127.0.0.1:${PORT}${path}`, { redirect: 'manual' });

try {
  for (count of [0, 3]) {
    await rm(resolve(webRoot, '.next'), { recursive: true, force: true });
    await run(next, ['build'], webRoot);
    const manifest = JSON.parse(await readFile(resolve(webRoot, '.next/prerender-manifest.json'), 'utf8'));
    // Each announcement has its own page, prerendered for the ones published at build time.
    const details = count ? ['/en/news/en-news-0', '/en/news/en-news-2', '/tr/duyurular/tr-news-0', '/tr/duyurular/en-news-2'] : [];
    for (const path of ['/en/news', '/tr/duyurular', ...details]) {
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

    for (const [locale, path, other] of [['en', '/en/news', '/tr/duyurular'], ['tr', '/tr/duyurular', '/en/news']]) {
      const response = await get(path);
      assert.equal(response.status, 200, `${path} resolves`);
      const html = await response.text();
      assert.match(html, new RegExp(`<html[^>]*\\blang="${locale}"`), `${path} server-renders lang="${locale}"`);
      assert.ok(html.includes(`rel="canonical" href="${SITE}${path}"`), `${path} canonical`);
      assert.ok(html.includes(`href="${SITE}${other}"`), `${path} hreflang alternate`);
      assert.ok(html.includes(`href="${path}"`), `${path}: the shell navigation links here`);
      assert.ok(!html.includes('DRAFT-ONLY-SECRET'), `${path}: a draft is never public`);
      assert.ok(!html.includes('<script>alert(1)</script>'), `${path}: body HTML is escaped, never injected`);
      assert.doesNotMatch(html, /data-time-state=/, 'publication dates carry no client time state');
      const articles = (html.match(/<article\b/g) ?? []).length;
      assert.equal(articles, count, `${path}: one article per published announcement`);
      if (!count) {
        assert.ok(html.includes(locale === 'tr' ? 'Henüz duyuru yok.' : 'No news yet.'), `${path}: empty state`);
      } else {
        assert.ok(html.includes('https://media.kuasar.org/cdn-cgi/image/'), 'cover image through the media loader');
        assert.ok(!html.includes('<strong>apogee</strong>'), `${path}: the list shows the excerpt; the body is on the announcement's own page`);
        assert.ok(html.includes(locale === 'tr' ? 'Rampadaki roket' : 'Rocket on the pad'), 'alt text in the visitor locale');
        if (locale === 'tr') {
          assert.ok(html.includes('tr News 0'), 'Turkish variant used when present');
          assert.match(html, /<article[^>]*lang="en"[^>]*>|<article[^>]*lang="en"/, 'English fallback articles are tagged lang="en"');
          assert.ok(html.includes('en News 2'), 'missing Turkish falls back to English');
        } else {
          assert.ok(!html.includes('tr News'), '/en never shows Turkish text');
        }
        // Each card links to the announcement's own page (before the redesign: to its own fragment).
        const order = [...html.matchAll(new RegExp(`<h2[^>]*><a[^>]*href="${path}/([^"]+)"`, 'g'))].map(m => m[1]);
        assert.deepEqual(order, ['en-news-2', 'en-news-1', locale === 'tr' ? 'tr-news-0' : 'en-news-0'],
          `${path}: pinned first, then announcementDate newest first (same day: 18:30 before 09:00), never publishedAt`);
        // The editorial date-time, localized, in Europe/Istanbul; never the system publishedAt.
        const shown = locale === 'tr'
          ? ['10 Eylül 2026 Perşembe · 18:30', '10 Eylül 2026 Perşembe · 09:00', '1 Ağustos 2026 Cumartesi · 12:00']
          : ['Thursday, September 10, 2026 · 18:30', 'Thursday, September 10, 2026 · 09:00', 'Saturday, August 1, 2026 · 12:00'];
        for (const text of shown) assert.ok(html.includes(text), `${path}: shows "${text}"`);
        assert.ok(html.includes('dateTime="2026-09-10T15:30:00.000Z"'), `${path}: <time dateTime> is announcementDate`);
        assert.ok(!html.includes('2026-10-03T07:22:45.405Z') && !html.includes('October 3, 2026') && !html.includes('3 Ekim 2026'),
          `${path}: Strapi's publishedAt is never shown`);
      }
    }
    // An announcement's own page. /tr uses the Turkish slug, or the English one when it shows the English text.
    for (const [locale, path, title, twin, contentLocale] of !count ? [] : [
      ['en', '/en/news/en-news-0', 'en News 0', '/tr/duyurular/tr-news-0', 'en'],
      ['tr', '/tr/duyurular/tr-news-0', 'tr News 0', '/en/news/en-news-0', 'tr'],
      ['tr', '/tr/duyurular/en-news-2', 'en News 2', '/en/news/en-news-2', 'en'],
    ]) {
      const response = await get(path);
      assert.equal(response.status, 200, `${path} resolves`);
      const html = await response.text();
      assert.match(html, new RegExp(`<html[^>]*\\blang="${locale}"`), `${path} server-renders lang="${locale}"`);
      assert.ok(html.includes(`rel="canonical" href="${SITE}${path}"`), `${path} canonical`);
      assert.ok(html.includes(`href="${SITE}${twin}"`), `${path} hreflang names the other locale's page`);
      assert.ok(html.includes(`<title>${title} | KUASAR</title>`), `${path} title`);
      assert.equal((html.match(/<article\b/g) ?? []).length, 1, `${path}: one article`);
      assert.match(html, new RegExp(`<article[^>]*lang="${contentLocale}"`), `${path}: the article is tagged with the language of its text`);
      assert.match(html, new RegExp(`<h1[^>]*>${title}</h1>`), `${path}: the title is the page's h1`);
      assert.ok(html.includes('<strong>apogee</strong>'), `${path}: body Markdown rendered`);
      assert.ok(!html.includes('<script>alert(1)</script>'), `${path}: body HTML is escaped, never injected`);
      assert.ok(!html.includes('DRAFT-ONLY-SECRET'), `${path}: a draft is never public`);
      assert.doesNotMatch(html, /data-time-state=/, 'publication dates carry no client time state');
      assert.ok(html.includes(`href="${locale === 'tr' ? '/tr/duyurular' : '/en/news'}"`), `${path}: links back to the list`);
      assert.ok(!html.includes('2026-10-03T07:22:45.405Z'), `${path}: Strapi's publishedAt is never shown`);
    }
    // The slug segment is open to published announcements only. Before the redesign there were no
    // per-announcement pages and /en/news/en-news-0 was asserted to be a 404.
    for (const path of ['/tr/news', '/en/duyurular', '/en/news/draft', '/tr/duyurular/draft', '/en/news/no-such-news', '/tr/duyurular/no-such-news',
      '/en/news/tr-news-0', '/en/news/en-news-0/extra', 
      // The placeholder newsDetailParams returns for the other locale is built, and must be a 404.
      '/en/duyurular/_', '/tr/news/_', '/en/news/_', '/tr/duyurular/_', ...(count ? [] : ['/en/news/en-news-0'])]) {
      assert.equal((await get(path)).status, 404, `${path} is not a route`);
    }
    const nav = await (await get('/tr')).text();
    assert.ok(nav.includes('href="/tr/duyurular"'), 'Turkish home navigation links to News');
    const sitemap = await (await get('/sitemap.xml')).text();
    assert.equal(sitemap.includes(`${SITE}/en/news`), count > 0, 'News is in the sitemap only once populated');
    for (const path of details) assert.ok(sitemap.includes(`<loc>${SITE}${path}</loc>`), `${path} is in the sitemap`);
    assert.ok(!sitemap.includes('/_<'), 'the placeholder is not in the sitemap');
    assert.equal(requests, atBuild, 'visiting built pages must not fetch Strapi');
    // An editor previewing another section carries a Draft Mode cookie. News has no preview
    // and must still serve published content to them: 200, no draft, no error.
    const enter = await get(`/api/preview?${new URLSearchParams({ secret: PREVIEW_SECRET, uid: 'api::schedule-event.schedule-event', documentId: 'abcdefghijklmnopqrstuvwx', locale: 'en', status: 'draft' })}`);
    assert.equal(enter.status, 307, 'Draft Mode entered through the real preview route');
    const bypass = (enter.headers.getSetCookie?.() ?? []).find(c => c.startsWith('__prerender_bypass='))?.split(';')[0];
    assert.ok(bypass, 'Draft Mode cookie set');
    for (const path of ['/en/news', '/tr/duyurular']) {
      const drafted = await fetch(`http://127.0.0.1:${PORT}${path}`, { headers: { Cookie: bypass } });
      assert.equal(drafted.status, 200, `${path} works under another section's Draft Mode`);
      const html = await drafted.text();
      assert.ok(!html.includes('DRAFT-ONLY-SECRET'), `${path}: still no draft under Draft Mode`);
      assert.equal((html.match(/<article\b/g) ?? []).length, count, `${path}: same published list under Draft Mode`);
    }
    for (const path of details) {
      const drafted = await fetch(`http://127.0.0.1:${PORT}${path}`, { headers: { Cookie: bypass } });
      assert.equal(drafted.status, 200, `${path} works under another section's Draft Mode`);
      assert.ok(!(await drafted.text()).includes('DRAFT-ONLY-SECRET'), `${path}: still no draft under Draft Mode`);
    }
    assert.equal((await fetch(`http://127.0.0.1:${PORT}/en/news/draft`, { headers: { Cookie: bypass } })).status, 404, 'the draft has no page under Draft Mode either');
    await run(resolve(root, 'scripts/checks/budgets.mjs'), [], root);
    if (count) {
      // An editor publishes an announcement. No build, no deploy: the webhook alone must bring its page.
      // Asked for before it exists, so the 404 is cached: the publish must replace that too.
      assert.equal((await get('/en/news/en-late-news')).status, 404, 'not published yet');
      late = true;
      const hook = await fetch(`http://127.0.0.1:${PORT}/api/revalidate`, { method: 'POST',
        headers: { Authorization: `Bearer ${REVALIDATE_SECRET}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ event: 'entry.publish', model: 'announcement', uid: 'api::announcement.announcement', entry: { documentId: 'newslate0000000000000000' } }) });
      assert.equal(hook.status, 200, 'webhook accepted');
      for (const [path, list] of [['/en/news/en-late-news', '/en/news'], ['/tr/duyurular/en-late-news', '/tr/duyurular']]) {
        // Stale-while-revalidate: the first request after a publish may still be the old answer.
        let status = 0, listed = false;
        for (let i = 0; i < 10 && status !== 200; i++) status = (await get(path)).status;
        assert.equal(status, 200, `${path} appears without a deploy`);
        for (let i = 0; i < 10 && !listed; i++) listed = (await (await get(list)).text()).includes(`href="${path}"`);
        assert.ok(listed, `${list} lists the new announcement`);
      }
      assert.equal((await get('/en/news/no-such-news')).status, 404, 'still closed to announcements that do not exist');
      late = false;
    }
    await stop();
  }
  console.log('News production routes passed: empty/populated, published-only, fallback, ordering, media, Markdown escaping, metadata, lang, navigation, 404s, sitemap, static requests, Draft Mode isolation, budgets, a page per announcement, and a new announcement arriving by webhook alone.');
} finally { await stop(); await new Promise(accept => cms.close(accept)); }
