"use client";

import { useEffect, useRef, type ReactNode } from "react";

import styles from "./sequence.module.css";

type Gsap = typeof import("gsap").gsap;
type Trigger = typeof import("gsap/ScrollTrigger").ScrollTrigger;

type TimelineSequenceProps = {
  readonly children: ReactNode;
  /** Replaces the strip's "scroll right" instruction while the sequence runs. */
  readonly hint: string;
};

/* Wide screens with motion allowed. Everyone else keeps the plain strip and never
   downloads the library. */
const SEQUENCE_QUERY =
  "(min-width: 48rem) and (prefers-reduced-motion: no-preference)";

/**
 * The Timeline's scroll sequence (docs/adr/0008-motion-library-scope.md, design/motion.md):
 * the page holds while vertical scrolling moves the strip sideways, from now into the past.
 *
 * The server renders the plain page (components/timeline). This component only wraps it
 * and expects the element marked `data-timeline-stage`, holding the strip and its list.
 * It does nothing, and downloads nothing, on a phone, under reduced motion, when the
 * address carries a #fragment, or when the list already fits the screen.
 *
 * The approach (check first, then download; pin and move the list by its overflow; no
 * start on a #fragment) comes from the first draft in pull request 37.
 */
export function TimelineSequence({ children, hint }: TimelineSequenceProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;

    // A #fragment names one entry (a link from the other language); the browser has
    // already scrolled the plain strip to it.
    if (
      !root ||
      window.location.hash ||
      !window.matchMedia(SEQUENCE_QUERY).matches ||
      !canRun(root)
    ) {
      return;
    }

    let cancelled = false;
    let revert: (() => void) | undefined;

    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([{ gsap }, { ScrollTrigger }]) => {
        if (cancelled) return;

        gsap.registerPlugin(ScrollTrigger);

        const media = gsap.matchMedia();
        const context = gsap.context(() => {
          // The same query as SEQUENCE_QUERY, written out because the lint rule
          // (eslint-rules/gsap-reduced-motion.mjs) reads it from this call.
          media.add(
            "(min-width: 48rem) and (prefers-reduced-motion: no-preference)",
            () => buildSequence(gsap, ScrollTrigger, root, hint),
          );
        }, root);

        revert = () => {
          media.revert();
          context.revert();
        };
      },
    );

    return () => {
      cancelled = true;
      revert?.();
    };
  }, [hint]);

  return (
    <div className={styles.sequence} ref={rootRef}>
      {children}
    </div>
  );
}

function parts(root: HTMLElement) {
  const stage = root.querySelector<HTMLElement>("[data-timeline-stage]");
  const strip = stage?.querySelector<HTMLElement>('[role="region"]');
  const track = strip?.querySelector<HTMLElement>("ol");

  return stage && strip && track ? { stage, strip, track } : undefined;
}

/* Two entries or more, a list wider than its strip, a stage that fits the screen, and a
   visitor who has not yet scrolled to where the hold begins (the stage's middle reaching
   the screen's middle). Starting later would move the stage and the list under them. */
function canRun(root: HTMLElement) {
  const found = parts(root);

  return (
    found !== undefined &&
    found.track.children.length > 1 &&
    found.track.scrollWidth > found.strip.clientWidth &&
    found.stage.offsetHeight <= window.innerHeight &&
    (window.scrollY === 0 || middle(found.stage) >= window.innerHeight / 2)
  );
}

function middle(element: HTMLElement) {
  const box = element.getBoundingClientRect();

  return box.top + box.height / 2;
}

function buildSequence(
  gsap: Gsap,
  ScrollTrigger: Trigger,
  root: HTMLElement,
  hint: string,
) {
  const found = parts(root);

  // Checked again because this also runs when the window crosses the breakpoint.
  if (!found || !canRun(root)) return;

  const { stage, strip, track } = found;
  const note = stage.querySelector<HTMLElement>('[id$="-instructions"]');
  const plainNote = note?.textContent;
  const distance = () => Math.max(0, track.scrollWidth - strip.clientWidth);

  strip.scrollLeft = 0;
  root.dataset.sequence = "on";
  if (note) note.textContent = hint;

  const tween = gsap.to(track, {
    x: () => -distance(),
    // Linear, so the list's position always matches the scroll position.
    ease: "none",
    scrollTrigger: {
      trigger: stage,
      pin: true,
      start: "clamp(center center)",
      end: () => `+=${distance()}`,
      scrub: 0.5,
      invalidateOnRefresh: true,
    },
  });

  /* The list no longer scrolls on its own, so the keyboard is given the same reach:
     focusing an entry (or following a #fragment to one) takes the page to the point of
     the sequence where that entry is at the strip's left edge. */
  const show = (target: EventTarget | null) => {
    const entry = target instanceof Element ? target.closest("li") : null;
    const trigger = tween.scrollTrigger;

    if (!entry || !track.contains(entry) || !trigger) return;

    const offset =
      entry.getBoundingClientRect().left - track.getBoundingClientRect().left;

    window.scrollTo(0, trigger.start + Math.min(offset, distance()));
  };
  const onFocus = (event: FocusEvent) => show(event.target);
  const onHash = () =>
    show(document.getElementById(decodeURIComponent(location.hash.slice(1))));
  // Left and right did scroll the plain strip; here they scroll the page instead.
  const onKey = (event: KeyboardEvent) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;

    event.preventDefault();
    window.scrollBy(0, event.key === "ArrowRight" ? 120 : -120);
  };
  // A window made too short to hold the stage goes back to the plain strip.
  const onResize = () => {
    if (stage.offsetHeight > window.innerHeight) undo();
  };

  let undone = false;

  function undo() {
    if (undone) return;

    undone = true;
    strip.removeEventListener("focusin", onFocus);
    strip.removeEventListener("keydown", onKey);
    window.removeEventListener("hashchange", onHash);
    window.removeEventListener("resize", onResize);
    tween.revert();
    // The revert leaves an identity transform on the list; the plain strip has none.
    gsap.set(track, { clearProps: "transform" });
    delete root.dataset.sequence;
    if (note && plainNote != null) note.textContent = plainNote;
  }

  // The hold begins at the stage's middle, and the web fonts change the stage's height.
  void document.fonts.ready.then(() => {
    if (!undone) ScrollTrigger.refresh();
  });

  strip.addEventListener("focusin", onFocus);
  strip.addEventListener("keydown", onKey);
  window.addEventListener("hashchange", onHash);
  window.addEventListener("resize", onResize);

  return undo;
}
