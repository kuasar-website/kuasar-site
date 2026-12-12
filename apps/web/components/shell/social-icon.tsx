import type { ReactNode } from "react";

// Simple line glyphs drawn for this site, 24 × 24, coloured by the surrounding text.
const GLYPHS: Readonly<Record<string, ReactNode>> = {
  YouTube: (
    <>
      <rect height="14" rx="4" width="20" x="2" y="5" />
      <path d="m10 9 5 3-5 3z" fill="currentColor" stroke="none" />
    </>
  ),
  Instagram: (
    <>
      <rect height="18" rx="5" width="18" x="3" y="3" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" fill="currentColor" r="1" stroke="none" />
    </>
  ),
  LinkedIn: (
    <>
      <rect height="18" rx="3" width="18" x="3" y="3" />
      <path d="M8 11v6M8 7.6v.2M12 17v-6m0 2.6c0-1.6 1-2.6 2.4-2.6S17 12 17 13.6V17" />
    </>
  ),
  Spotify: (
    <>
      <circle cx="12" cy="12" r="9.5" />
      <path d="M7.2 9.6c3.4-1 6.8-.7 9.8 1M7.8 12.7c2.8-.8 5.6-.5 8 .9M8.6 15.6c2-.5 4-.3 5.8.7" />
    </>
  ),
};

export function SocialIcon({ name }: { readonly name: string }) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      focusable="false"
      height="24"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.6"
      viewBox="0 0 24 24"
      width="24"
    >
      {GLYPHS[name]}
    </svg>
  );
}
