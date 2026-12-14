"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { startSmoothScroll } from "@/components/home/patch-scene/smooth-scroll";

type Gsap = typeof import("gsap").gsap;
type Split = typeof import("gsap/SplitText").SplitText;
type Trigger = typeof import("gsap/ScrollTrigger").ScrollTrigger;

type AssemblySceneProps = {
  readonly children: ReactNode;
  readonly className?: string;
};

/* Wide screens with motion allowed. Everyone else keeps the still drawing and never
   downloads the library. */
const SCENE_QUERY =
  "(min-width: 48rem) and (prefers-reduced-motion: no-preference)";

/** When the rocket stands assembled, in the timeline's own seconds. */
const ASSEMBLED = 5.6;

/**
 * The Missions archive's one pinned scene (design/motion.md): the page holds for about
 * two screens while the rocket's parts come together, the rocket stands up and its motor
 * lights. When the page moves again the rocket leaves upward as the list comes up.
 *
 * The server renders the whole rocket, assembled. That is what a phone, a visitor who
 * asked for reduced motion, and a visitor without JavaScript see, and what everyone sees
 * first. This component only moves what is already in the HTML, found by these marks:
 * `data-stage` (the screen that is pinned), `data-scene-header` (the page header, which
 * makes room when the rocket stands up), `data-rocket` and `data-turn` (the drawing's
 * two wrappers), `data-layer="inside"` and `data-layer="skin"` (the two inline SVGs, whose
 * groups carry `data-part`), `data-flame`, `data-label` and `data-message`.
 *
 * Headlines of sections marked `data-split-headline` arrive letter by letter on the same
 * download, as on the home page. At most three per page.
 */
export function AssemblyScene({ children, className }: AssemblySceneProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;

    if (!root) return;

    // Smooth scrolling starts with the page, as on the home page (ADR 0008).
    const smooth = startSmoothScroll();

    if (!window.matchMedia(SCENE_QUERY).matches) return smooth.stop;

    let cancelled = false;
    let revert: (() => void) | undefined;

    void Promise.all([
      import("gsap"),
      import("gsap/ScrollTrigger"),
      import("gsap/SplitText"),
    ]).then(([{ gsap }, { ScrollTrigger }, { SplitText }]) => {
      if (cancelled) return;

      gsap.registerPlugin(ScrollTrigger, SplitText);
      smooth.onScroll(ScrollTrigger.update);

      const media = gsap.matchMedia();
      const context = gsap.context(() => {
        // The same query as SCENE_QUERY, written out because the lint rule
        // (eslint-rules/gsap-reduced-motion.mjs) reads it from this call.
        media.add(
          "(min-width: 48rem) and (prefers-reduced-motion: no-preference)",
          () => {
            const marked = Array.from(
              document.querySelectorAll("[data-split-headline]"),
            );
            // Top to bottom, so each trigger is placed after the pin above it.
            const undo = [
              buildScene(gsap, ScrollTrigger, root),
              ...marked.map((mark) => splitHeadline(gsap, SplitText, mark)),
            ];

            return () => undo.forEach((step) => step?.());
          },
        );
      }, root);

      revert = () => {
        media.revert();
        context.revert();
      };
    });

    return () => {
      cancelled = true;
      revert?.();
      smooth.stop();
    };
  }, []);

  return (
    <div className={className} ref={rootRef}>
      {children}
    </div>
  );
}

function buildScene(gsap: Gsap, ScrollTrigger: Trigger, root: HTMLElement) {
  const find = <T extends Element>(selector: string) =>
    Array.from(root.querySelectorAll<T>(selector));
  const [stage] = find<HTMLElement>("[data-stage]");
  const [rocket] = find<HTMLElement>("[data-rocket]");
  const [turn] = find<HTMLElement>("[data-turn]");

  // The pin adds scroll distance below the scene. That is only safe while the scene has
  // not been passed, so a visitor who arrives further down keeps the still drawing.
  if (!stage || !rocket || !turn || stage.getBoundingClientRect().top < 0) return;

  // Switches the scene's own layout on: one full screen, the cutaway layer shown.
  root.dataset.scene = "on";

  const skin = (part: string) => find(`[data-layer="skin"] [data-part="${part}"]`);
  const inside = find('[data-layer="inside"] .km-part');
  const fins = find('[data-layer="skin"] [data-part="fins"] path');
  const label = (name: string) => find(`[data-label="${name}"]`);
  const messages = find("[data-message]");

  const timeline = gsap.timeline({ paused: true, defaults: { ease: "power2.out" } });
  // The page holds for two screens of scrolling while the timeline follows the scroll.
  // Then the screen is let go, and over the next screen the rocket outruns it.
  // The scroll link is made after the opening move, by which time the surrounding context
  // has stopped recording; this one records it so leaving the page removes the pin.
  const late = gsap.context(() => {});
  const followScroll = () =>
    late.add(() => {
      const pin = ScrollTrigger.create({
        animation: timeline,
        trigger: stage,
        pin: true,
        start: "top top",
        end: "+=200%",
        scrub: 0.5,
        invalidateOnRefresh: true,
      });

      gsap.to(rocket, {
        y: () => -window.innerHeight * 0.9,
        ease: "power2.in",
        scrollTrigger: {
          start: () => pin.end,
          end: () => pin.end + window.innerHeight * 0.9,
          scrub: 0.3,
          invalidateOnRefresh: true,
        },
      });
    });

  const arrive = (targets: Element[], from: gsap.TweenVars, at: number) =>
    timeline.fromTo(
      targets,
      { opacity: 0, ...from },
      { opacity: 1, x: 0, y: 0, duration: 1.2 },
      at,
    );
  const show = (targets: Element[], at: number, until: number) =>
    timeline
      .fromTo(targets, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5 }, at)
      .to(targets, { opacity: 0, duration: 0.4, ease: "power1.in" }, until);

  // 0 to 3: the inside. The outline is there from the start, as on a drawing board, with
  // the parts laid out above and below it; each one moves into its place.
  inside.forEach((part, index) => {
    timeline.fromTo(
      part,
      {
        opacity: 0.35,
        x: (index - (inside.length - 1) / 2) * 40,
        y: index % 2 === 0 ? -120 : 120,
      },
      { opacity: 1, x: 0, y: 0, duration: 1.2 },
      0.2 + index * 0.16,
    );
  });

  // 3 to 5.6: the skin closes over it. Sections from either end, fins from above and below.
  arrive(skin("nose"), { x: -700 }, 3);
  arrive(skin("upper-body"), { x: -320 }, 3.3);
  arrive(skin("motor-body"), { x: 320 }, 3.6);
  arrive(skin("tail"), { x: 700 }, 3.9);
  arrive(fins.slice(0, 1), { y: -260 }, 4.2);
  arrive(fins.slice(1, 2), { y: 260 }, 4.2);
  arrive(find('[data-layer="skin"] [data-part="fins"] rect'), {}, 4.4);

  show(label("propulsion"), 0.9, 5.6);
  show(label("avionics"), 1.5, 5.6);
  show(label("software"), 2.1, 5.6);
  show(label("structures"), 4, 5.6);
  show(messages.slice(0, 1), 0.3, 2.7);
  show(messages.slice(1, 2), 3.1, 5.3);
  show(messages.slice(2, 3), 5.8, 8);
  timeline.to("[data-scene-header]", { opacity: 0, duration: 0.6, ease: "power1.in" }, 5.6);

  // 6 to 8.4: the rocket stands up and the motor lights.
  timeline
    .to(
      turn,
      {
        rotation: 90,
        scale: () => Math.min(1, (window.innerHeight * 0.7) / turn.offsetWidth),
        // To the middle of the screen: lying down it sat in the lower half.
        y: () => stage.offsetHeight / 2 - (offsetWithin(turn, stage) + turn.offsetHeight / 2),
        duration: 1.6,
        ease: "power2.inOut",
      },
      6,
    )
    .fromTo("[data-flame]", { scaleX: 0 }, { scaleX: 1, duration: 0.7 }, 7.7);

  // The server sent the rocket assembled. At the top of the page it comes apart once,
  // so the first thing that moves is the drawing the visitor was already looking at; the
  // scroll takes over when that is done. The lines and labels belong to the scroll, so
  // they stay out of this.
  const captions = [messages[0]?.parentElement, label("propulsion")[0]?.parentElement];

  if (window.scrollY < 8) {
    gsap.set(captions, { opacity: 0 });
    gsap.fromTo(
      timeline,
      { progress: ASSEMBLED / timeline.duration() },
      {
        progress: 0,
        duration: 1.1,
        ease: "power2.inOut",
        onComplete: () => {
          late.add(() => gsap.to(captions, { opacity: 1, duration: 0.3 }));
          followScroll();
        },
      },
    );
  } else {
    followScroll();
  }

  return () => {
    late.revert();
    timeline.revert();
    // The still layout turns the drawing with CSS; nothing of the scene's may stay on it.
    gsap.set([rocket, turn, ...find("[data-scene-header]")], { clearProps: "all" });
    delete root.dataset.scene;
  };
}

/** How far down `element` sits inside `ancestor`, ignoring transforms. */
function offsetWithin(element: HTMLElement, ancestor: HTMLElement) {
  let top = 0;

  for (
    let node: HTMLElement | null = element;
    node && node !== ancestor;
    node = node.offsetParent as HTMLElement | null
  ) {
    top += node.offsetTop;
  }

  return top;
}

/* The home page's letter-by-letter headline (components/home/patch-scene), which that
   file keeps to itself. */
function splitHeadline(gsap: Gsap, SplitText: Split, inside: Element) {
  const headline = inside.closest("section")?.querySelector("h2");

  // A headline already on screen has played its CSS reveal and keeps it.
  if (
    !headline ||
    !CSS.supports("animation-timeline: view()") ||
    headline.getBoundingClientRect().top < window.innerHeight
  ) {
    return;
  }

  // The CSS word reveal (components/ui/section.module.css) is switched off, so the two
  // never move the same text. The words keep their clip, which masks the letters.
  gsap.set(headline.querySelectorAll(":scope > span > span"), {
    animation: "none",
  });

  // The default `aria: "auto"` keeps the headline one string to a screen reader.
  const split = SplitText.create(headline, { type: "chars", tag: "span" });

  gsap.set(split.chars, { display: "inline-block" });
  gsap.from(split.chars, {
    yPercent: 115,
    duration: 0.6,
    ease: "power3.out",
    stagger: 0.03,
    scrollTrigger: { trigger: headline, start: "top 88%", once: true },
    // One element per letter breaks find-in-page, so the plain text comes back.
    onComplete: () => split.revert(),
  });

  return () => split.revert();
}
