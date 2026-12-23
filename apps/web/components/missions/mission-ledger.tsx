import { DateTime } from "@/components/time/date-time";
import { LAUNCH_MONTH, SPEC_KEYS, type MissionSpecKey } from "@/lib/content/missions";
import type { Locale } from "@/lib/i18n/segments";

import { MISSION_COPY } from "./content";
import type { MissionView } from "./model";
import styles from "./mission-page.module.css";

const UNITS: Partial<Record<MissionSpecKey, string>> = {
  diameterMm: "mm",
  designLiftoffMassKg: "kg",
  simApogeeM: "m",
  simMaxSpeedMs: "m/s",
  simStabilityCal: "cal",
  designThrustN: "N",
  designBurnTimeS: "s",
  designChamberPressureBar: "bar",
  designTotalImpulseNs: "N·s",
};

/** A rocket's length reads in metres; a 213 mm motor reads in millimetres. */
export function formatLength(millimetres: number, locale: Locale, isMotor: boolean) {
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: isMotor ? 0 : 2 });
  return isMotor ? `${number.format(millimetres)} mm` : `${number.format(millimetres / 1000)} m`;
}

function specValue(key: MissionSpecKey, value: number | string, locale: Locale, isMotor: boolean) {
  if (typeof value === "string") return value;
  if (key === "lengthMm") return formatLength(value, locale, isMotor);
  const number = (digits: number) =>
    new Intl.NumberFormat(locale, { maximumFractionDigits: digits }).format(value);
  const unit = UNITS[key];
  return unit ? `${number(2)} ${unit}` : number(2);
}

/**
 * The facts ledger. It shows what is known and nothing else: a fact that is not on
 * record has no row, and a simulated or design value says so in its label.
 */
export function MissionLedger({ mission }: { readonly mission: MissionView }) {
  const copy = MISSION_COPY[mission.locale];
  const { facts } = mission;
  const isMotor = facts.drawing?.kind === "motor";
  const specs = (Object.keys(SPEC_KEYS) as MissionSpecKey[]).flatMap((key) => {
    const value = facts.specs[key];
    return value === undefined ? [] : [{ key, value }];
  });

  return (
    <dl aria-label={copy.ledgerTitle} className={styles.ledger}>
      <div>
        <dt>{copy.labels.year}</dt>
        <dd>{facts.year}</dd>
      </div>
      {facts.competition ? (
        <div>
          <dt>{copy.labels.competition}</dt>
          <dd lang="en">{facts.competition}</dd>
        </div>
      ) : null}
      <div>
        <dt>{copy.labels.status}</dt>
        <dd>{copy.statuses[facts.status]}</dd>
      </div>
      {facts.launchDate ? (
        <div>
          <dt>{copy.labels.launchDate}</dt>
          <dd>
            {LAUNCH_MONTH.test(facts.launchDate) ? (
              <time dateTime={facts.launchDate}>
                {new Intl.DateTimeFormat(mission.locale, {
                  year: "numeric",
                  month: "long",
                  timeZone: "UTC",
                }).format(Date.parse(`${facts.launchDate}-01T00:00:00Z`))}
              </time>
            ) : (
              <DateTime startsAt={facts.launchDate} locale={mission.locale} />
            )}
          </dd>
        </div>
      ) : null}
      {facts.apogeeMetres !== null ? (
        <div>
          <dt>{copy.apogeeRecorded}</dt>
          <dd>{`${new Intl.NumberFormat(mission.locale).format(facts.apogeeMetres)} m`}</dd>
        </div>
      ) : null}
      {specs.map(({ key, value }) => (
        <div key={key}>
          <dt>{copy.specs[key]}</dt>
          <dd>{specValue(key, value, mission.locale, isMotor)}</dd>
        </div>
      ))}
    </dl>
  );
}
