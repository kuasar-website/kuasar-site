// Display pairings to compare at Checkpoint 1. Each sets the same four custom
// properties that preview.module.css reads, so a pairing can be applied to one block
// (the comparison) or to the whole page (the switcher).

export type Pairing = {
  readonly id: string;
  readonly name: string;
  readonly note: string;
  readonly vars: Readonly<Record<string, string>>;
};

const pairing = (
  headline: string,
  label: string,
  weight: string,
  scale: string,
): Pairing["vars"] => ({
  "--font-headline": `var(${headline}), sans-serif`,
  "--font-label": `var(${label}), monospace`,
  "--headline-weight": weight,
  "--headline-scale": scale,
});

export const PAIRINGS: readonly Pairing[] = [
  {
    id: "A",
    name: "Anton + Michroma",
    note: "Proposed. The wordmark's style for headlines, the Summit lockup's for labels.",
    vars: pairing("--font-anton", "--font-michroma", "400", "1"),
  },
  {
    id: "B",
    name: "Anton + JetBrains Mono",
    note: "Same headlines; labels read as mission-control data. The Summit ticket uses this mono.",
    vars: pairing("--font-anton", "--font-alt-mono", "400", "1"),
  },
  {
    id: "C",
    name: "Big Shoulders + Michroma",
    note: "A squarer, more engineered condensed face. Lighter and less poster-like than Anton.",
    vars: pairing("--font-alt-shoulders", "--font-michroma", "800", "1.04"),
  },
  {
    id: "D",
    name: "Oxanium, one family",
    note: "Closest to the brief's 'like Orbitron', with full Turkish. Reads more like a game interface.",
    vars: pairing("--font-alt-oxanium", "--font-alt-oxanium", "700", "0.74"),
  },
  {
    id: "E",
    name: "Unbounded + JetBrains Mono",
    note: "Wide and rounded. Friendly and current, but headlines get small on a phone.",
    vars: pairing("--font-alt-unbounded", "--font-alt-mono", "700", "0.56"),
  },
];
