import { Anton, Inter, Michroma } from "next/font/google";

// Shared by the two documents that render <html>: the [locale] root layout and
// app/global-not-found.tsx (openspec/changes/root-document-lang). next/font must be
// called at module scope, so both import these instances rather than redeclaring them.

export const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin-ext"],
  display: "swap",
});

// Display faces (docs/adr/0007-design-system-and-site-artwork.md). Both cover
// ğ Ğ ş Ş İ ı, so Turkish headings use the same faces as English ones.
export const anton = Anton({
  variable: "--font-anton",
  weight: "400",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

export const michroma = Michroma({
  variable: "--font-michroma",
  weight: "400",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

export const fontClassName = `${inter.variable} ${anton.variable} ${michroma.variable} h-full antialiased`;
