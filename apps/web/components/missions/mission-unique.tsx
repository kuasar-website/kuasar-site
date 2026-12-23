import type { Locale } from "@/lib/i18n/segments";

import type { UniqueBlock } from "./unique";
import styles from "./mission-page.module.css";

/** The body of a mission's own section: a sequence, a small table, or a row of figures. */
export function MissionUniqueBlock({
  block,
  locale,
}: {
  readonly block: UniqueBlock;
  readonly locale: Locale;
}) {
  if (block.kind === "steps") {
    return (
      <ol className={styles.steps}>
        {block.items.map((item) => (
          <li key={item.title}>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </li>
        ))}
      </ol>
    );
  }

  if (block.kind === "stats") {
    return (
      <ul className={styles.stats}>
        {block.items.map((item) => (
          <li key={item.text}>
            <strong>{item.value}</strong>
            <span>{item.text}</span>
          </li>
        ))}
      </ul>
    );
  }

  const format = new Intl.NumberFormat(locale, { minimumFractionDigits: 2 });

  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th scope="col">{block.columns[0]}</th>
          <th scope="col">{block.columns[1]}</th>
        </tr>
      </thead>
      <tbody>
        {block.rows.map((row) => (
          <tr data-chosen={row.chosen} key={row.name}>
            <th scope="row">
              {row.name}
              {row.chosen ? <em>{block.chosenLabel}</em> : null}
            </th>
            <td>{`${format.format(row.value)} ${block.unit}`}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
