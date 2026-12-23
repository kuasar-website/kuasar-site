/**
 * The Lenis trial (docs/adr/0008-motion-library-scope.md): momentum scrolling for a mouse
 * or trackpad, from page load, never under reduced motion. Touch scrolling stays native.
 *
 * One module, called once by each route that has it: the home page (patch-scene.tsx) and
 * the Missions archive (assembly-scene.tsx). Removing Lenis is deleting this file, those
 * calls and the `lenis` dependency.
 *
 * Lenis's own stylesheet is not imported: its rules cover a fixed page height, stopping
 * the scroll, marked scroll areas and iframes, and neither page uses any of them.
 */
export function startSmoothScroll() {
  const allowed = window.matchMedia(
    "(pointer: fine) and (prefers-reduced-motion: no-preference)",
  );
  let lenis: import("lenis").default | undefined;
  let stopped = !allowed.matches;

  const stop = () => {
    stopped = true;
    allowed.removeEventListener("change", stop);
    lenis?.destroy();
    lenis = undefined;
  };

  const ready = stopped
    ? Promise.resolve()
    : import("lenis").then(({ default: Lenis }) => {
        if (stopped) return;

        // `anchors` keeps in-page links working; without it Lenis swallows them.
        // `allowNestedScroll` leaves the wheel to a scroll area under the pointer (the
        // menu panel, the timeline strip).
        // `content` is the body because the root element has a fixed height here, so
        // Lenis would not see the page grow when the scene adds its pinned distance.
        lenis = new Lenis({
          content: document.body,
          anchors: true,
          allowNestedScroll: true,
          autoRaf: true,
        });
      });

  // Switching reduced motion on while the page is open ends it.
  if (!stopped) allowed.addEventListener("change", stop);

  return {
    stop,
    /** Lets the scroll-driven scene follow the smoothed position frame by frame. */
    onScroll: (listener: () => void) =>
      void ready.then(() => lenis?.on("scroll", listener)),
  };
}
