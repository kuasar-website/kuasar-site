# Home hero

The signature moment of the site: a black hole that forms into a quasar, with the KUASAR
wordmark, the association's name, one sentence and two actions beside it. The decisions are
in [ADR 0006](../../../../docs/adr/0006-motion-and-budgets.md) (what the hero may load) and
[ADR 0007](../../../../docs/adr/0007-design-system-and-site-artwork.md) (the artwork). This
file says how the pieces fit.

## The pieces

| File | What it is |
| --- | --- |
| `hero.tsx` | The server-rendered section. Complete without JavaScript: title, text, both actions, static pictures. Owns the page's `h1`. |
| `home-hero.tsx` | `Hero` with the real buttons and destinations. The home page uses this. |
| `wordmark.tsx` | The logo as inline SVG, generated from `public/brand/kuasar-wordmark.svg`. |
| `quasar.tsx` | The only client component. Decides who gets the animation and downloads the engine for them. |
| `quasar-engine.ts`, `quasar-shader.ts` | The WebGL renderer and its fragment shader. No library. Loaded on demand, never in the first-load bundle. |
| `public/hero/quasar-{seed,final}-{wide,tall}.webp` | Four static pictures taken from the shader itself. |

## What a visitor sees

1. Everyone first gets the **seed still**: a faint black hole. It is a plain image, so it
   does not wait for JavaScript.
2. If motion is wanted and WebGL works, the canvas fades in over it and the quasar forms
   over seven seconds, then keeps turning slowly.
3. The **final still** (the finished quasar) is shown instead when the visitor asks for
   reduced motion (in CSS, with no JavaScript), has data saver on, has no WebGL, or the
   device draws too slowly. The animation is never the only way to see the picture.

Wide stills are used in landscape and tall ones in portrait, matching the two framings the
engine uses.

## Regenerating the pictures

Only needed when the shader or the hero's framing changes:

```
npm run build --workspace apps/web
npm run start --workspace apps/web -- --port 3101
node scripts/brand/build-hero-stills.mjs http://localhost:3101
```

The script opens `?still=0&bare` and `?still=1&bare`, which draw one frame with the text
hidden, and fails if a picture exceeds the 150 KB site-artwork limit. It needs Google
Chrome with a GPU.

## The title and its entrance

The title is the word KUASAR set in the headline face, not the logo; the logo is in the
site header on the same screen. Each letter is its own element so the letters can rise in
one after another while the quasar forms, followed by the rest of the text. The entrance is
CSS in `hero.module.css` and is switched off under reduced motion.

## Tests

`tests/hero/baseline.test.mjs` checks the server-rendered HTML in both languages.
`tests/hero/hero.spec.ts` runs the real shell and hero in Chromium and Firefox with
JavaScript disabled: layout at 320, 390 and 1280 px, keyboard use of both actions, and the
reduced-motion picture. CI runs both (`.github/workflows/tier-b-hero.yml`).

```
npm ci --prefix tests/hero
npm exec --prefix tests/hero -- playwright install chromium firefox
npm --prefix tests/hero test
```

Not covered by any test: the animation itself, and its speed on a real phone.
