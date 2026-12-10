"use client";

import { useState } from "react";

import { PAIRINGS } from "./pairs";
import styles from "./preview.module.css";

/** Applies a pairing to the whole preview page, hero included. Prototype only. */
export function PairSwitcher({ label }: { readonly label: string }) {
  const [active, setActive] = useState("A");

  return (
    <div aria-label={label} className={styles.switcher} role="group">
      <span>{label}</span>
      {PAIRINGS.map((pair) => (
        <button
          aria-pressed={active === pair.id}
          key={pair.id}
          onClick={() => {
            const root = document.querySelector<HTMLElement>("[data-redesign-preview]");
            for (const [name, value] of Object.entries(pair.vars)) {
              root?.style.setProperty(name, value);
            }
            setActive(pair.id);
          }}
          title={pair.name}
          type="button"
        >
          {pair.id}
        </button>
      ))}
    </div>
  );
}
