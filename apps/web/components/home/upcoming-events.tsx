"use client";

import type { ScheduleEvent } from "../../lib/schedule/data";
import { formatDate, parseISO } from "../../lib/time/date";
import { useBrowserNow } from "../../lib/time/use-time";
import styles from "./home.module.css";

type UpcomingEventsProps = {
  /** Every scheduled event, oldest first. */
  readonly events: readonly ScheduleEvent[];
  readonly locale: "en" | "tr";
  readonly typeLabels: Readonly<Record<ScheduleEvent["type"], string>>;
  readonly emptyMessage: string;
};

const SHOWN = 4;

/**
 * "What is next" depends on the current time, so it is decided in the browser
 * (docs/adr/0001-stack.md, rule 3). The server renders the latest scheduled events with
 * no past/upcoming marking; after mount the list becomes the next ones from now.
 */
export function UpcomingEvents({ events, locale, typeLabels, emptyMessage }: UpcomingEventsProps) {
  const now = useBrowserNow();
  const shown =
    now === null
      ? events.slice(-SHOWN)
      : events
          .filter((event) => (parseISO(event.endsAt ?? event.startsAt) ?? 0) >= now)
          .slice(0, SHOWN);

  if (shown.length === 0) return <p className={styles.empty}>{emptyMessage}</p>;

  return (
    <ol className={styles.agenda}>
      {shown.map((event) => (
        <li key={event.id} lang={event.contentLocale}>
          <time dateTime={event.startsAt}>
            {formatDate(event.startsAt, locale, "Europe/Istanbul")}
          </time>
          <span className={styles["agenda-type"]} data-type={event.type} lang={locale}>
            {typeLabels[event.type]}
          </span>
          <strong>{event.title}</strong>
          {event.location ? <span className={styles["agenda-place"]}>{event.location}</span> : null}
        </li>
      ))}
    </ol>
  );
}
