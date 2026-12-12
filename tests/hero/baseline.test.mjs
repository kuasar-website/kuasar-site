import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { runInThisContext } from 'node:vm';

const requireWeb = createRequire(new URL('../../apps/web/package.json', import.meta.url));
const ts = requireWeb('typescript');
const { createElement } = requireWeb('react');
const { renderToStaticMarkup } = requireWeb('react-dom/server');
function load(name) {
  const source = readFileSync(new URL(`../../apps/web/components/hero/${name}.tsx`, import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, { compilerOptions: {
    jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true,
  } });
  const module = { exports: {} };
  runInThisContext(`(function(require,module,exports){${outputText}\n})`)((id) => {
    if (id.endsWith('.css')) return { __esModule: true, default: new Proxy({}, { get: (_, key) => String(key) }) };
    if (id === './wordmark' || id === './quasar') return load(id.slice(2));
    return requireWeb(id);
  }, module, module.exports);
  return module.exports;
}
const { Hero } = load('hero');
const render = (locale) => renderToStaticMarkup(createElement(Hero, {
  locale,
  primaryAction: createElement('a', { href: '/actual-missions-destination' }, locale === 'tr' ? 'Görevleri keşfet' : 'Explore missions'),
  secondaryAction: createElement('a', { href: '/actual-sponsor-destination' }, locale === 'tr' ? 'Destekçimiz olun' : 'Become a partner'),
}));
for (const locale of ['tr', 'en']) {
  test(`${locale}: identity, both actions and the static pictures exist in initial HTML`, () => {
    const html = render(locale);
    assert.match(html, /<h1[^>]*aria-label="KUASAR"/);
    assert.match(html, /Koç University Association of Space &amp; Rocketry/);
    assert.ok(html.includes(locale === 'tr' ? 'Roket tasarlayan' : 'design, build and fly rockets'));
    assert.match(html, /href="\/actual-missions-destination"/);
    assert.match(html, /href="\/actual-sponsor-destination"/);
    assert.match(html, /<svg[^>]*aria-hidden="true"/);
    // The quasar is decoration: hidden from assistive technology, and present as plain
    // images before (or instead of) the WebGL canvas, in a wide and a tall rendering.
    assert.match(html, /<div aria-hidden="true"[^>]*data-stage="still"/);
    for (const still of ['seed-wide', 'seed-tall', 'final-wide', 'final-tall']) {
      assert.ok(html.includes(`/hero/quasar-${still}.webp`), still);
      assert.ok(existsSync(new URL(`../../apps/web/public/hero/quasar-${still}.webp`, import.meta.url)), still);
    }
    assert.doesNotMatch(html, /<script|<video/);
  });
}
test('inline wordmark preserves canonical artwork and inherits colour', () => {
  const original = readFileSync(new URL('../../apps/web/public/brand/kuasar-wordmark.svg', import.meta.url), 'utf8');
  const html = render('en');
  function paths(markup) {
    return [...markup.matchAll(/<path\b([^>]*)\/?\s*>/g)].map(([, attrs]) =>
      Object.fromEntries([...attrs.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, k, v]) => [k, v])));
  }
  assert.deepEqual(paths(html), paths(original));
  assert.match(html, /<svg[^>]*fill="none"/);
  assert.equal(html.match(/viewBox="([^"]+)"/)[1], original.match(/viewBox="([^"]+)"/)[1]);
});
