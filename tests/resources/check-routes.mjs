// Tests the real production Resources routes (/en/resources, /tr/kaynaklar) against a local,
// synthetic Strapi REST server: one production build per scenario, plus one build that must
// fail. No CMS records or environment secrets are read or modified.
// Contract: design/content-model.md (Resource) and components/resources/README.md.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { rm, readFile } from 'node:fs/promises';

const root = resolve(import.meta.dirname, '../..');
const webRoot = resolve(root, 'apps/web');
const next = createRequire(resolve(webRoot, 'package.json')).resolve('next/dist/bin/next');
const SITE = 'https://resources.example';
const PORT = 4209;
const PUBLISHED = '2026-10-01T09:00:00.000Z';

const file = (name, extra = {}) => ({ url: `https://media.kuasar.org/${name}`, mime: 'application/pdf', size: 2560, ...extra });
const resource = (documentId, locale, extra = {}) => ({
  documentId, locale, publishedAt: PUBLISHED, title: `${locale} ${documentId}`, description: `${documentId} description in ${locale}`,
  file: file(`${documentId}-${locale}.pdf`), ...extra,
});

/** Each scenario: resources per locale, or 'refused' for a Content API that answers 403. */
const SCENARIOS = {
  empty: {},
  refused: 'refused',
  populated: {
    en: [
      resource('both', 'en', { title: 'Zebra guide <script>alert(1)</script>' }),
      resource('enOnly', 'en', { title: 'Avionics primer', file: file('avionics.docx', { mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', size: 96 }) }),
      resource('draft', 'en', { title: 'DRAFT-ONLY-SECRET', publishedAt: null }),
    ],
    tr: [
      resource('both', 'tr', { title: 'Çizgili rehber' }),
      resource('trOnly', 'tr', { title: 'TURKISH-ONLY-RESOURCE' }),
    ],
  },
};

let scenario = 'empty';
let requests = 0;
let server;
const cms = createServer((request, response) => {
  requests++;
  const url = new URL(request.url, 'http://localhost');
  assert.equal(url.searchParams.get('status'), 'published', `${url.pathname} must request published content only`);
  const json = (status, body) => { response.writeHead(status, { 'Content-Type': 'application/json' }); response.end(JSON.stringify(body)); };
  const state = typeof scenario === 'string' ? SCENARIOS[scenario] : scenario;
  const page = Number(url.searchParams.get('pagination[page]') || 1);
  if (url.pathname === '/api/project-platform') return json(404, { data: null, error: { status: 404, name: 'NotFoundError', message: 'Not Found', details: {} } });
  if (url.pathname !== '/api/resources') return json(200, { data: [], meta: { pagination: { page, pageCount: 0 } } });
  if (state === 'refused') return json(403, { data: null, error: { status: 403, name: 'ForbiddenError', message: 'Forbidden', details: {} } });
  assert.equal(url.searchParams.get('populate[file]'), 'true', 'the file is populated');
  const data = state[url.searchParams.get('locale')] ?? [];
  json(200, { data: page === 1 ? data : [], meta: { pagination: { page, pageCount: data.length ? 1 : 0 } } });
});
await new Promise(accept => cms.listen(0, '127.0.0.1', accept));
const env = { ...process.env, STRAPI_URL: `http://127.0.0.1:${cms.address().port}`, STRAPI_API_TOKEN: '', NEXT_PUBLIC_SITE_URL: SITE, PREVIEW_SECRET: 'resources-check-preview-secret', STRAPI_PREVIEW_TOKEN: 'resources-check-preview-token' };

function run(file, args, cwd, { capture = false } = {}) {
  return new Promise((accept, reject) => {
    const child = spawn(process.execPath, [file, ...args], { cwd, env, stdio: capture ? ['ignore', 'pipe', 'pipe'] : 'inherit' });
    let output = '';
    if (capture) for (const stream of [child.stdout, child.stderr]) stream.on('data', chunk => { output += chunk; });
    child.on('error', reject);
    child.on('exit', code => (code === 0 ? accept(output) : reject(Object.assign(new Error(`Command failed: ${code}`), { output }))));
  });
}
async function stop() {
  if (!server) return;
  const child = server; server = undefined;
  await new Promise(accept => { child.once('exit', accept); child.kill('SIGTERM'); });
}
const get = path => fetch(`http://127.0.0.1:${PORT}${path}`, { redirect: 'manual' });
function rows(html) {
  return [...html.matchAll(/<article[^>]*data-resource="([^"]+)"[\s\S]*?<\/article>/g)].map(([article, id]) => ({
    id,
    lang: /<div[^>]*lang="([^"]+)"/.exec(article)?.[1],
    href: /<a[^>]*href="([^"]+)"/.exec(article)?.[1],
    article,
  }));
}

async function build() {
  await rm(resolve(webRoot, '.next'), { recursive: true, force: true });
  const output = await run(next, ['build'], webRoot, { capture: true });
  const manifest = JSON.parse(await readFile(resolve(webRoot, '.next/prerender-manifest.json'), 'utf8'));
  for (const path of ['/en/resources', '/tr/kaynaklar']) {
    assert.ok(manifest.routes[path], `${path} must be prerendered`);
    assert.equal(manifest.routes[path].initialRevalidateSeconds, false, `${path} has no time-based revalidation`);
  }
  server = spawn(process.execPath, [next, 'start', '-p', String(PORT), '-H', '127.0.0.1'], { cwd: webRoot, env, stdio: 'inherit' });
  for (let i = 0; i < 200; i++) {
    try { await fetch(`http://127.0.0.1:${PORT}/robots.txt`); return output; } catch { await new Promise(r => setTimeout(r, 100)); }
  }
  assert.fail('Next server started');
}

/** Checks every scenario shares: routes, metadata, lang, footer link, switcher, 404s, static. */
async function common() {
  const atBuild = requests;
  const pages = {};
  for (const [locale, path, other, heading] of [
    ['en', '/en/resources', '/tr/kaynaklar', 'Resources'],
    ['tr', '/tr/kaynaklar', '/en/resources', 'Kaynaklar'],
  ]) {
    const response = await get(path);
    assert.equal(response.status, 200, `${path} resolves`);
    const html = pages[locale] = await response.text();
    assert.match(html, new RegExp(`<html[^>]*\\blang="${locale}"`), `${path} server-renders lang="${locale}"`);
    assert.match(html, new RegExp(`<title>${heading} \\| KUASAR</title>`), `${path} title`);
    assert.match(html, new RegExp(`<h1[^>]*>${heading}</h1>`), `${path} heading`);
    assert.ok(html.includes(`rel="canonical" href="${SITE}${path}"`), `${path} canonical is itself`);
    assert.ok(html.includes(`hrefLang="${locale === 'en' ? 'tr' : 'en'}" href="${SITE}${other}"`), `${path} hreflang alternate`);
    assert.ok(html.includes(`hrefLang="x-default" href="${SITE}/en/resources"`), `${path} x-default is English`);
    assert.match(html, new RegExp(`<a href="${other}" hrefLang="${locale === 'en' ? 'tr' : 'en'}"`), `${path}: switcher targets ${other}`);
    assert.ok(!html.includes('DRAFT-ONLY-SECRET'), `${path}: a draft is never public`);
    assert.doesNotMatch(html, /noindex/, `${path} is indexable`);
    // Linked from the footer on every page, never from the header's row of sections.
    const home = await (await get(`/${locale}`)).text();
    const footer = home.slice(home.indexOf('<footer'));
    const primary = /<nav[^>]*aria-label="(?:Primary navigation|Ana navigasyon)"[\s\S]*?<\/nav>/.exec(home)?.[0] ?? assert.fail('primary navigation exists');
    assert.ok(footer.includes(`href="${path}">${heading}</a>`), `${locale}: the footer links to ${path}`);
    assert.ok(!primary.includes(`href="${path}"`), `${locale}: the header row does not list Resources`);
  }
  for (const path of ['/tr/resources', '/en/kaynaklar', '/en/resources/both']) {
    assert.equal((await get(path)).status, 404, `${path} is not a route`);
  }
  assert.equal(requests, atBuild, 'visiting built pages must not fetch Strapi');
  return pages;
}

async function sitemapHas() {
  const sitemap = await (await get('/sitemap.xml')).text();
  return { en: sitemap.includes(`<loc>${SITE}/en/resources</loc>`), tr: sitemap.includes(`<loc>${SITE}/tr/kaynaklar</loc>`) };
}
const EMPTY = { en: 'No resources have been published yet.', tr: 'Henüz yayımlanmış kaynak yok.' };

try {
  // 1. Nothing published: the page still renders, with its empty state.
  scenario = 'empty';
  await build();
  let pages = await common();
  for (const [locale, html] of Object.entries(pages)) {
    assert.equal(rows(html).length, 0, `${locale}: no rows`);
    assert.ok(html.includes(EMPTY[locale]), `${locale}: empty state`);
  }
  assert.deepEqual(await sitemapHas(), { en: false, tr: false }, 'an empty page is not in the sitemap');
  await run(resolve(root, 'scripts/checks/budgets.mjs'), [], root);
  await stop();

  // 2. The Public role cannot read Resource (403): the build passes, warns, and lists nothing.
  scenario = 'refused';
  const output = await build();
  assert.match(output, /\[resources\] Strapi HTTP 403/, 'the build log says why the page is empty');
  pages = await common();
  for (const [locale, html] of Object.entries(pages)) {
    assert.equal(rows(html).length, 0, `${locale}: no rows while the API refuses`);
    assert.ok(html.includes(EMPTY[locale]), `${locale}: empty state while the API refuses`);
  }
  assert.deepEqual(await sitemapHas(), { en: false, tr: false });
  await stop();

  // 3. Populated: fallback, lang, order, file links.
  scenario = 'populated';
  await build();
  pages = await common();
  const en = rows(pages.en);
  assert.deepEqual(en.map(({ id, lang }) => [id, lang]), [['enOnly', 'en'], ['both', 'en']], '/en: English resources only, by title');
  assert.ok(!pages.en.includes('TURKISH-ONLY-RESOURCE'), '/en never shows a Turkish-only resource');
  assert.ok(!pages.en.includes('<script>alert(1)</script>'), 'a title is escaped, never injected');
  assert.ok(en[0].article.includes('DOCX') && en[0].article.includes('96 KB'), 'format and size in kilobytes');
  assert.ok(en[1].article.includes('PDF') && en[1].article.includes('2.5 MB'), 'size in megabytes');
  const tr = rows(pages.tr);
  assert.deepEqual(tr.map(({ id, lang }) => [id, lang]), [['enOnly', 'en'], ['both', 'tr'], ['trOnly', 'tr']], '/tr: Turkish first choice, English fallback marked lang="en", Turkish collation');
  assert.equal(tr[1].href, 'https://media.kuasar.org/both-tr.pdf', '/tr links the Turkish file');
  assert.equal(tr[0].href, 'https://media.kuasar.org/avionics.docx', 'a fallback row links the English file');
  assert.ok(tr[0].article.includes('İngilizce') && !tr[1].article.includes('İngilizce'), 'only a fallback row says it is in English');
  assert.ok(tr[1].article.includes('2,5 MB'), 'Turkish decimal comma');
  for (const row of [...en, ...tr]) {
    assert.match(row.article, /<a[^>]*target="_blank"/, `${row.id}: opens in a new tab`);
    assert.match(row.article, /<a[^>]*rel="noopener"/, `${row.id}: rel noopener`);
    assert.match(row.article, /<a[^>]*aria-label="[^"]*(opens in a new tab|yeni sekmede açılır)/, `${row.id}: the link says it opens a new tab`);
  }
  assert.deepEqual(await sitemapHas(), { en: true, tr: true }, 'both locales are in the sitemap once they list a resource');
  await stop();

  // 4. A file that is not on the media host fails the build, naming the resource.
  scenario = { en: [resource('broken', 'en', { file: file('x.pdf', { url: 'https://pub-123.r2.dev/x.pdf' }) })] };
  await rm(resolve(webRoot, '.next'), { recursive: true, force: true });
  const failure = await run(next, ['build'], webRoot, { capture: true }).then(() => null, error => error);
  assert.ok(failure, 'a file off the media host must fail the build');
  assert.match(failure.output, /Resource broken \(en\): file "https:\/\/pub-123\.r2\.dev\/x\.pdf" is not on https:\/\/media\.kuasar\.org/, 'the error names the resource and the file');
  assert.match(failure.output, /docs\/ops\/cms-runbook\.md/, 'the error points at the runbook');

  console.log('Resources production routes passed: empty, refused (403), populated and malformed builds; published-only, Turkish fallback and lang, ordering, format and size, file links, metadata, footer link, switcher, 404s, sitemap, static requests and budgets.');
} finally { await stop(); await new Promise(accept => cms.close(accept)); }
