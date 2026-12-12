"use client";

import { useEffect, useRef, useState } from "react";

import styles from "./hero.module.css";

type Stage = "still" | "live" | "fallback";

/**
 * The hero picture. Server-renders two static images and an empty canvas; the shader
 * is downloaded and started only for visitors who should get motion.
 *
 *  - "still":    the black hole before anything happens. What everyone sees first.
 *  - "live":     the canvas has drawn a frame and has faded in over the still.
 *  - "fallback": the finished quasar as an image. Reduced motion (in CSS, so it needs
 *                no JavaScript), data saver, no WebGL, or a device that is too slow.
 */
export function Quasar() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stage, setStage] = useState<Stage>("still");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as { connection?: { saveData?: boolean } })
      .connection;
    // ?still=0 … ?still=1 draws one frame of the formation, to produce the static images.
    const stillParam = new URLSearchParams(window.location.search).get("still");
    const still = stillParam === null ? undefined : Number(stillParam);
    // With &bare the page text is hidden, so a screenshot is the picture alone.
    if (window.location.search.includes("bare")) {
      canvas.closest("section")?.setAttribute("data-bare", "");
    }
    let stop: (() => void) | undefined;
    let cancelled = false;

    function begin() {
      if (reducedMotion.matches || connection?.saveData) {
        setStage("fallback");
        return;
      }
      import("./quasar-engine")
        .then(({ startQuasar }) => {
          if (cancelled || stop) return;
          stop = startQuasar(canvas!, {
            still: Number.isFinite(still) ? still : undefined,
            onFirstFrame: () => setStage("live"),
            onGiveUp: () => setStage("fallback"),
          });
        })
        .catch(() => setStage("fallback"));
    }

    function onPreferenceChange() {
      stop?.();
      stop = undefined;
      begin();
    }

    begin();
    reducedMotion.addEventListener("change", onPreferenceChange);
    return () => {
      cancelled = true;
      reducedMotion.removeEventListener("change", onPreferenceChange);
      stop?.();
    };
  }, []);

  return (
    <div aria-hidden="true" className={styles.stage} data-stage={stage}>
      {/* Site artwork (docs/adr/0007): plain images, because next/image's loader only
          accepts the media host. One wide and one tall rendering of each still. */}
      <picture className={styles["still-seed"]}>
        <source media="(orientation: portrait)" srcSet="/hero/quasar-seed-tall.webp" />
        <img alt="" decoding="async" fetchPriority="high" src="/hero/quasar-seed-wide.webp" />
      </picture>
      <picture className={styles["still-final"]}>
        <source media="(orientation: portrait)" srcSet="/hero/quasar-final-tall.webp" />
        <img alt="" decoding="async" loading="lazy" src="/hero/quasar-final-wide.webp" />
      </picture>
      <canvas className={styles.canvas} ref={canvasRef} />
    </div>
  );
}
