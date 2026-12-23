import { TEAM_TREE, type Branch, type Member } from "../../lib/cms/people";
import { sectionPath, type Locale } from "../../lib/i18n/segments";
import { Wordmark } from "../shell/wordmark";
import { ActionLink } from "../ui";
import type { Patch } from "./content";
import { PEOPLE_COPY } from "./copy";
import { PatchLegend, PersonPatches } from "./patches";
import styles from "./people.module.css";

type ViewProps = { readonly locale: Locale; readonly members: readonly Member[]; readonly patches: readonly Patch[] };

/** The curve from a parent's line, at the first column, to this node's own. Decoration only. */
function Fork() {
  return (
    <svg aria-hidden="true" className={styles.fork} preserveAspectRatio="none" viewBox="0 0 100 100">
      <path d="M0 0C0 62 100 38 100 100" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function Names({ locale, members, patches }: ViewProps) {
  const copy = PEOPLE_COPY[locale];
  if (!members.length) return null;
  return (
    <ul className={styles.names} role="list">
      {members.map((member) => (
        <li data-role={member.role ?? undefined} key={member.id}>
          <span className={styles.person}>
            <span className={styles.name} lang="tr">{member.name}</span>
            <PersonPatches locale={locale} missions={member.missions} patches={patches} />
            {member.role && <span className={styles.label}>{copy.roles[member.role]}</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}

/**
 * The team's structure as a tree: KUASAR, its two teams, their sub-teams, the names. The
 * markup is a nested list whatever it looks like; the lines are CSS and exist only on wide
 * screens with motion allowed (people.module.css). Server-rendered, no client component.
 */
export function TeamView({ locale, members, patches }: ViewProps) {
  const copy = PEOPLE_COPY[locale];
  const at = (branch: Branch) => members.filter((member) => member.branch === branch);
  // A team that is itself a mission (Koçbaşı) carries that patch once, not on every name.
  const earlier = (member: Member, team: Branch) => ({ ...member, missions: member.missions.filter((id) => id !== team) });
  const teams = TEAM_TREE.map(({ branch, subTeams }) => ({
    branch,
    patch: patches.find(({ id }) => id === branch),
    leads: at(branch).map((member) => earlier(member, branch)),
    subTeams: subTeams.map((sub) => ({ branch: sub, members: at(sub).map((member) => earlier(member, branch)) })).filter((sub) => sub.members.length),
  })).filter(({ leads, subTeams }) => leads.length || subTeams.length);
  const shown = new Set(teams.flatMap(({ leads, subTeams }) => [...leads, ...subTeams.flatMap((sub) => sub.members)]).flatMap((member) => member.missions));

  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <p className={styles.label}>{copy.team.kicker}</p>
        <h1 className={styles.h1}>{copy.team.heading}</h1>
        {teams.length > 0 && (
          <div className={styles.lead}>
            <p className={styles.intro}>{copy.team.intro}</p>
            <PatchLegend locale={locale} patches={patches.filter(({ id }) => shown.has(id))} />
          </div>
        )}
      </header>
      {teams.length === 0 ? (
        <p className={styles.empty}>{copy.team.empty}</p>
      ) : (
        <ul className={styles.tree} role="list">
          <li>
            <p className={styles.root}>
              <span className={styles.hidden}>KUASAR</span>
              <Wordmark className={styles.wordmark} />
            </p>
            <ul className={styles.teams} role="list">
              {teams.map((team) => (
                <li className={styles.team} data-branch={team.branch} key={team.branch}>
                  <Fork />
                  <div className={styles.node}>
                    <div className={styles.title}>
                      <h2>{copy.branches[team.branch]}</h2>
                      {team.patch && (
                        // eslint-disable-next-line @next/next/no-img-element -- site artwork (ADR 0007), already sized
                        <img alt="" height={480} src={team.patch.src} width={480} />
                      )}
                    </div>
                    <p className={styles.label}>
                      {copy.notes[team.branch] && <>{copy.notes[team.branch]} · </>}
                      {copy.people(team.leads.length + team.subTeams.reduce((sum, sub) => sum + sub.members.length, 0))}
                    </p>
                    <Names locale={locale} members={team.leads} patches={patches} />
                  </div>
                  <ul className={styles.subteams} role="list">
                    {team.subTeams.map((sub) => (
                      <li className={styles.subteam} data-branch={sub.branch} key={sub.branch}>
                        <Fork />
                        <h3>{copy.branches[sub.branch]}</h3>
                        <Names locale={locale} members={sub.members} patches={patches} />
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </li>
        </ul>
      )}
      <p className={styles.closing}>
        <span>{copy.team.alumniText}</span>
        <ActionLink href={sectionPath("alumni", locale)} variant="text">{copy.team.alumniLink}</ActionLink>
      </p>
    </div>
  );
}
