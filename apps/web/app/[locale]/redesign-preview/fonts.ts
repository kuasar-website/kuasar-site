import {
  Anton,
  Big_Shoulders,
  JetBrains_Mono,
  Michroma,
  Oxanium,
  Unbounded,
} from "next/font/google";

// Proposed display pairing (docs/redesign/DIRECTION.md). Both cover ğ Ğ ş Ş İ ı.
const anton = Anton({
  weight: "400",
  subsets: ["latin", "latin-ext"],
  variable: "--font-anton",
  display: "swap",
});
const michroma = Michroma({
  weight: "400",
  subsets: ["latin", "latin-ext"],
  variable: "--font-michroma",
  display: "swap",
});

// Alternatives, loaded only so the specimen can show them side by side.
const bigShoulders = Big_Shoulders({
  weight: "800",
  subsets: ["latin", "latin-ext"],
  variable: "--font-alt-shoulders",
  display: "swap",
  preload: false,
});
const oxanium = Oxanium({
  weight: "600",
  subsets: ["latin", "latin-ext"],
  variable: "--font-alt-oxanium",
  display: "swap",
  preload: false,
});
const unbounded = Unbounded({
  weight: "600",
  subsets: ["latin", "latin-ext"],
  variable: "--font-alt-unbounded",
  display: "swap",
  preload: false,
});
const jetbrains = JetBrains_Mono({
  weight: "500",
  subsets: ["latin", "latin-ext"],
  variable: "--font-alt-mono",
  display: "swap",
  preload: false,
});

export const previewFonts = [
  anton,
  michroma,
  bigShoulders,
  oxanium,
  unbounded,
  jetbrains,
]
  .map((font) => font.variable)
  .join(" ");
