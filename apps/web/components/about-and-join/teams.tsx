import type { Locale } from "@/lib/i18n/segments";

import { TEAMS } from "./content";
import styles from "./page.module.css";

/** The two technical teams and the three units, as About and Join both show them. */
export function Teams({ locale }: { readonly locale: Locale }) {
  const copy = TEAMS[locale];
  const groups = [
    { label: copy.teamsLabel, entries: copy.teams },
    { label: copy.unitsLabel, entries: copy.units },
  ];

  return (
    <div className={styles.groups}>
      {groups.map((group) => (
        <section className={styles.group} key={group.label}>
          <h3 className={styles.kicker}>{group.label}</h3>
          <dl className={styles.entries}>
            {group.entries.map((entry) => (
              <div className={styles.entry} key={entry.name}>
                <dt>{entry.name}</dt>
                <dd>{entry.body}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}
