"use client";

import { useEffect, useRef, type ReactNode } from "react";

type Gsap = typeof import("gsap").gsap;

type PatchSceneProps = {
  readonly children: ReactNode;
  readonly className?: string;
};

/* Wide screens with motion allowed. Everyone else keeps the CSS entrance in
   home.module.css and never downloads the library. */
const SCENE_QUERY =
  "(min-width: 48rem) and (prefers-reduced-motion: no-preference)";

/**
 * The home page's one pinned scene (docs/adr/0008-motion-library-scope.md): reaching the
 * mission list, the page holds while the patches leave a cluster in the middle and settle
 * into their rows, each row's text arriving as its patch lands.
 *
 * The server renders the finished list. This component only wraps it; it expects rows
 * marked `data-patch-row`, each holding one element marked `data-patch`, and works for
 * any number of rows.
 */
export function PatchScene({ children, className }: PatchSceneProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;

    if (
      !root ||
      !("IntersectionObserver" in window) ||
      !window.matchMedia(SCENE_QUERY).matches
    ) {
      return;
    }

    let cancelled = false;
    let revert: (() => void) | undefined;

    /* The pin adds scroll distance above everything after the list. That is only safe
       while the list is still below the screen, so a visitor who arrives further down
       (a deep link, a restored scroll position, a slow download) keeps the CSS entrance. */
    const stillBelow = () =>
      root.getBoundingClientRect().top >= window.innerHeight;
    // A list taller than the screen cannot be held in view; it keeps the CSS entrance.
    const fits = () =>
      (root.firstElementChild as HTMLElement).offsetHeight <=
      window.innerHeight * 0.92;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;

        observer.disconnect();

        if (!stillBelow() || !fits()) return;

        void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
          ([{ gsap }, { ScrollTrigger }]) => {
            if (cancelled || !stillBelow()) return;

            gsap.registerPlugin(ScrollTrigger);

            const media = gsap.matchMedia();
            const context = gsap.context(() => {
              // The same query as SCENE_QUERY, written out because the lint rule
              // (eslint-rules/gsap-reduced-motion.mjs) reads it from this call.
              media.add(
                "(min-width: 48rem) and (prefers-reduced-motion: no-preference)",
                () => buildScene(gsap, root),
              );
            }, root);

            revert = () => {
              media.revert();
              context.revert();
            };
          },
        );
      },
      // Start the download two screens before the list arrives.
      { rootMargin: "0px 0px 200% 0px" },
    );

    observer.observe(root);

    return () => {
      cancelled = true;
      observer.disconnect();
      revert?.();
    };
  }, []);

  return (
    <div className={className} ref={rootRef}>
      {children}
    </div>
  );
}

function buildScene(gsap: Gsap, root: HTMLElement) {
  const section = root.closest("section");
  const rows = Array.from(
    root.querySelectorAll<HTMLElement>("[data-patch-row]"),
  );
  const list = rows[0]?.parentElement;

  // Checked again here because this also runs after a resize or a rotation, when the
  // visitor may be anywhere on the page.
  if (
    !section ||
    !list ||
    list.offsetHeight > window.innerHeight * 0.92 ||
    root.getBoundingClientRect().top < window.innerHeight
  ) {
    return;
  }

  // Switches the CSS entrance off, so the two never write the same element.
  root.dataset.scene = "on";

  const timeline = gsap.timeline({
    defaults: { ease: "power2.inOut" },
    scrollTrigger: {
      trigger: list,
      pin: section,
      start: "center center",
      end: () => `+=${window.innerHeight * 0.3 * rows.length}`,
      scrub: 0.5,
      invalidateOnRefresh: true,
    },
  });

  rows.forEach((row, index) => {
    const patch = row.querySelector<HTMLElement>("[data-patch]");

    if (!patch) return;

    const text = Array.from(row.children).filter((child) => child !== patch);
    // The arrow has its own hover movement in CSS, so it only fades.
    const moving = text.filter(
      (child) => child.getAttribute("aria-hidden") !== "true",
    );
    const place = index - (rows.length - 1) / 2;

    timeline
      .fromTo(
        patch,
        {
          x: () =>
            list.offsetWidth / 2 -
            (patch.offsetLeft + patch.offsetWidth / 2) +
            place * patch.offsetWidth * 1.5,
          y: () =>
            list.offsetHeight / 2 -
            (row.offsetTop + patch.offsetTop + patch.offsetHeight / 2),
          scale: 1.5,
          rotation: place * 10,
        },
        { x: 0, y: 0, scale: 1, rotation: 0, duration: 1 },
        index * 0.6,
      )
      .fromTo(
        text,
        { opacity: 0 },
        { opacity: 1, duration: 0.5, ease: "power2.out" },
        index * 0.6 + 0.6,
      )
      .fromTo(
        moving,
        { x: 24 },
        { x: 0, duration: 0.5, ease: "power2.out" },
        index * 0.6 + 0.6,
      );
  });

  // The links stay focusable while their rows are still transparent. Reaching one by
  // keyboard takes the page to the end of the scene, where every row is shown.
  const showAll = () => {
    const end = timeline.scrollTrigger?.end;

    if (end !== undefined && window.scrollY < end) window.scrollTo(0, end);
  };

  root.addEventListener("focusin", showAll);

  return () => {
    root.removeEventListener("focusin", showAll);
    delete root.dataset.scene;
  };
}
