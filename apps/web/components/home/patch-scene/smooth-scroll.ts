type Gsap = typeof import("gsap").gsap;
type Trigger = typeof import("gsap/ScrollTrigger").ScrollTrigger;

/**
 * The Lenis trial (docs/adr/0008-motion-library-scope.md): momentum scrolling for a mouse
 * or trackpad, never under reduced motion, started only once GSAP is on the page. Touch
 * scrolling stays native.
 *
 * One module, one call site (patch-scene.tsx). Ending the trial is deleting this file,
 * that call and the `lenis` dependency.
 *
 * Lenis's own stylesheet is not imported: its rules cover a fixed page height, stopping
 * the scroll, marked scroll areas and iframes, and the home page uses none of them.
 */
export async function startSmoothScroll(gsap: Gsap, ScrollTrigger: Trigger) {
  if (
    !window.matchMedia(
      "(pointer: fine) and (prefers-reduced-motion: no-preference)",
    ).matches
  ) {
    return;
  }

  const { default: Lenis } = await import("lenis");
  // `anchors` keeps in-page links working; without it Lenis swallows them.
  // `allowNestedScroll` leaves the wheel to a scroll area under the pointer (the menu
  // panel, the timeline strip).
  const lenis = new Lenis({ anchors: true, allowNestedScroll: true });
  const tick = (time: number) => lenis.raf(time * 1000);

  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(tick);
  // Without this the scrubbed scene drifts behind the smoothed scroll position.
  gsap.ticker.lagSmoothing(0);

  return () => {
    gsap.ticker.remove(tick);
    gsap.ticker.lagSmoothing(500, 33);
    lenis.destroy();
  };
}
