import type { Patch } from "./content";
import { PEOPLE_COPY } from "./copy";
import type { Locale } from "../../lib/i18n/segments";
import styles from "./people.module.css";

function PatchImage({ patch, alt }: { readonly patch: Patch; readonly alt: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- site artwork (ADR 0007), already sized
  return <img alt={alt} height={480} src={patch.src} title={alt || undefined} width={480} />;
}

/** The patches of one person's missions, small, beside their name. */
export function PersonPatches({ locale, missions, patches }: { readonly locale: Locale; readonly missions: readonly string[]; readonly patches: readonly Patch[] }) {
  const own = patches.filter(({ id }) => missions.includes(id));
  if (!own.length) return null;
  return (
    <span className={styles.patches}>
      <span className={styles.hidden}> {PEOPLE_COPY[locale].missions} </span>
      {own.map((patch) => <PatchImage alt={patch.name} key={patch.id} patch={patch} />)}
    </span>
  );
}

/** Says which patch is which mission, for the missions the page actually shows. */
export function PatchLegend({ locale, patches }: { readonly locale: Locale; readonly patches: readonly Patch[] }) {
  if (!patches.length) return null;
  return (
    <ul aria-label={PEOPLE_COPY[locale].patches} className={styles.legend} role="list">
      {patches.map((patch) => (
        <li key={patch.id}>
          <PatchImage alt="" patch={patch} />
          <span>
            <strong lang="tr">{patch.name}</strong> <span>{patch.year}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
