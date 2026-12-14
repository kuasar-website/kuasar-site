"use client";

import { useEffect, useRef } from "react";

type CountUpProps = {
  value: number;
  locale: string;
};

/**
 * A figure that counts up once, the first time it is scrolled into view.
 *
 * The server renders the final, locale-formatted value, so the number is correct
 * without JavaScript and under reduced motion. Digits are tabular, so the width does
 * not change while it counts.
 */
export function CountUp({ value, locale }: CountUpProps) {
  const elementRef = useRef<HTMLSpanElement>(null);
  const format = new Intl.NumberFormat(locale);

  useEffect(() => {
    const element = elementRef.current;

    if (
      !element ||
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const formatter = new Intl.NumberFormat(locale);
    const final = formatter.format(value);
    const duration =
      Number.parseFloat(
        getComputedStyle(element).getPropertyValue("--duration-narrative"),
      ) || 800;
    let frame = 0;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;

        observer.disconnect();

        const start = performance.now();
        const step = (now: number) => {
          const progress = Math.min((now - start) / duration, 1);
          const eased = 1 - (1 - progress) ** 3;

          element.textContent =
            progress < 1 ? formatter.format(Math.round(value * eased)) : final;

          if (progress < 1) frame = requestAnimationFrame(step);
        };

        frame = requestAnimationFrame(step);
      },
      { threshold: 0.6 },
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      element.textContent = final;
    };
  }, [value, locale]);

  return (
    <span ref={elementRef} style={{ fontVariantNumeric: "tabular-nums" }}>
      {format.format(value)}
    </span>
  );
}
