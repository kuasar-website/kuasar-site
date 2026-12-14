import { DateTime } from "@/components/time/date-time";
import { LAUNCH_MONTH } from "@/lib/content/missions";

import { MISSION_COPY } from "./content";
import { formatApogee, type MissionView } from "./model";
import styles from "./missions.module.css";

type MissionFactsProps = {
  readonly mission: MissionView;
};

export function MissionFacts({ mission }: MissionFactsProps) {
  const copy = MISSION_COPY[mission.locale];
  const { facts } = mission;
  const launched = facts.status === "flown" || facts.status === "retired";

  return (
    <dl className={styles.facts}>
      <div>
        <dt>{copy.labels.year}</dt>
        <dd>{facts.year}</dd>
      </div>
      <div>
        <dt>{copy.labels.type}</dt>
        <dd>{copy.types[facts.type]}</dd>
      </div>
      <div>
        <dt>{copy.labels.status}</dt>
        <dd>{copy.statuses[facts.status]}</dd>
      </div>
      {facts.competition ? (
        <div>
          <dt>{copy.labels.competition}</dt>
          <dd>{facts.competition}</dd>
        </div>
      ) : null}
      {/* A mission that has not launched shows these two only once it has the fact:
          a motor on a test stand has no launch date and no apogee to wait for. */}
      {launched || facts.launchDate ? (
        <div>
          <dt>{copy.labels.launchDate}</dt>
          <dd>
            {facts.launchDate && LAUNCH_MONTH.test(facts.launchDate) ? (
              <time dateTime={facts.launchDate}>
                {new Intl.DateTimeFormat(mission.locale, {
                  year: "numeric",
                  month: "long",
                  timeZone: "UTC",
                }).format(Date.parse(`${facts.launchDate}-01T00:00:00Z`))}
              </time>
            ) : facts.launchDate ? (
              <DateTime startsAt={facts.launchDate} locale={mission.locale} />
            ) : (
              copy.notScheduled
            )}
          </dd>
        </div>
      ) : null}
      {launched || facts.apogeeMetres !== null ? (
        <div>
          <dt>{copy.labels.apogee}</dt>
          <dd>{formatApogee(facts.apogeeMetres, mission.locale, copy.unconfirmed)}</dd>
        </div>
      ) : null}
    </dl>
  );
}
