import type { Branch, Role } from "../../lib/cms/people";
import type { Locale } from "../../lib/i18n/segments";

type PageCopy = { readonly heading: string; readonly kicker: string; readonly intro: string; readonly empty: string };

/** Every fixed string on the Team and Alumni pages. The CMS holds the names. */
export type PeopleCopy = {
  readonly team: PageCopy & { readonly alumniText: string; readonly alumniLink: string };
  readonly alumni: PageCopy;
  /** The English names of Koçbaşı's two sub-teams are a translation the team has not checked yet. */
  readonly branches: Readonly<Record<Branch, string>>;
  /** What a team is, where its name does not say. */
  readonly notes: Partial<Readonly<Record<Branch, string>>>;
  readonly roles: Readonly<Record<Role, string>>;
  readonly people: (count: number) => string;
  /** The label of the list of patches that explains them. */
  readonly patches: string;
  /** Read out before a person's patches. */
  readonly missions: string;
  readonly linkedin: string;
};

export const PEOPLE_COPY: Readonly<Record<Locale, PeopleCopy>> = {
  en: {
    team: {
      heading: "Team",
      kicker: "Who we are now",
      intro: "A patch beside a name is an earlier mission that person worked on. What they learned there goes into the next one.",
      empty: "The team list has not been published yet.",
      alumniText: "The people who built the rockets before this one.",
      alumniLink: "See our alumni",
    },
    alumni: {
      heading: "Alumni",
      kicker: "Who came before",
      intro: "They built the rockets this team learns from. The patches beside a name are the missions that person worked on.",
      empty: "No alumni are listed yet.",
    },
    branches: {
      rocket: "Rocket Team",
      rocket_mechanical: "Mechanical",
      rocket_avionics: "Avionics",
      kocbasi: "Koçbaşı",
      kocbasi_mechanical_propulsion: "Mechanical and Propulsion",
      kocbasi_avionics_communication: "Avionics and Communication",
    },
    notes: { kocbasi: "Hybrid rocket motor team" },
    roles: { captain: "Team captain", co_captain: "Co-captain" },
    people: (count) => (count === 1 ? "1 person" : `${count} people`),
    patches: "Mission patches",
    missions: "Missions:",
    linkedin: "on LinkedIn, opens in a new tab",
  },
  tr: {
    team: {
      heading: "Ekip",
      kicker: "Bugün biz",
      intro: "Bir adın yanındaki arma, o kişinin daha önce çalıştığı görevi gösterir. Orada öğrenilenler bir sonraki göreve aktarılır.",
      empty: "Ekip listesi henüz yayımlanmadı.",
      alumniText: "Bizden önceki roketleri yapanlar.",
      alumniLink: "Mezunlarımızı görün",
    },
    alumni: {
      heading: "Mezunlar",
      kicker: "Bizden öncekiler",
      intro: "Bugünkü ekip, onların yaptığı roketlerden öğreniyor. Bir adın yanındaki armalar, o kişinin çalıştığı görevleri gösterir.",
      empty: "Henüz listelenmiş mezun yok.",
    },
    branches: {
      rocket: "Roket Takımı",
      rocket_mechanical: "Mekanik",
      rocket_avionics: "Aviyonik",
      kocbasi: "Koçbaşı",
      kocbasi_mechanical_propulsion: "Mekanik-İtki",
      kocbasi_avionics_communication: "Aviyonik-Haberleşme",
    },
    notes: { kocbasi: "Hibrit roket motoru takımı" },
    roles: { captain: "Takım kaptanı", co_captain: "Eş kaptan" },
    people: (count) => `${count} kişi`,
    patches: "Görev armaları",
    missions: "Görevler:",
    linkedin: "LinkedIn profili, yeni sekmede açılır",
  },
};
