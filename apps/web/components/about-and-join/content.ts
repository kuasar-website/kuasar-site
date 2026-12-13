import type { Locale } from "@/lib/i18n/segments";

/*
 * The text of About and Join. It lives here, not in the CMS: edit this file to change it.
 *
 * WHOSE WORDS ARE THESE
 * - The team's own, word for word: the three Turkish paragraphs in ABOUT_COPY.tr.mission.paragraphs.
 * - Facts from the team: founded in 2022; a first year of research, team formation and
 *   preparation; first competition TEKNOFEST 2024, with ORIJIN-3C48; two teams (Roket Takımı, Hibrit Roket Motoru
 *   Takımı) and three units (sosyal medya, finans, etkinlik); TEKNOFEST and Spaceport America Cup.
 * - Written during the December 2026 redesign and NOT yet checked by the team: all of the
 *   English, every label, headline and kicker, the story steps, and the one-line description
 *   of each team and unit (TEAMS). The descriptions of the three units are guesses.
 *   Correct anything that is wrong.
 */

type ActionCopy = {
  readonly heading: string;
  readonly body: string;
  readonly label: string;
  readonly accessibleLabel: string;
  readonly externalNotice: string;
};

type SectionCopy = {
  readonly label: string;
  readonly headline: string;
};

type Entry = {
  readonly name: string;
  readonly body: string;
};

type TeamsCopy = {
  readonly teamsLabel: string;
  readonly teams: readonly Entry[];
  readonly unitsLabel: string;
  readonly units: readonly Entry[];
};

type AboutCopy = {
  readonly kicker: string;
  readonly title: string;
  readonly mission: SectionCopy & {
    readonly paragraphs: readonly string[];
    readonly words: readonly string[];
  };
  readonly story: SectionCopy & {
    readonly steps: readonly { readonly when: string; readonly title: string; readonly body: string }[];
  };
  readonly structure: SectionCopy & { readonly lede: string; readonly joinLink: string };
  readonly action: ActionCopy;
};

type JoinCopy = {
  readonly kicker: string;
  readonly title: string;
  readonly introduction: string;
  readonly structure: SectionCopy & { readonly lede: string };
  readonly action: ActionCopy;
};

/** The two technical teams and the three units. About and Join both list them. */
export const TEAMS: Readonly<Record<Locale, TeamsCopy>> = {
  en: {
    teamsLabel: "Technical teams",
    teams: [
      { name: "Rocket Team", body: "Designs, builds and flies the rocket, and takes it to competition." },
      { name: "Hybrid Rocket Engine Team", body: "Designs, builds and tests the hybrid engine and its propulsion system." },
    ],
    unitsLabel: "Units",
    units: [
      { name: "Social Media", body: "Tells the story of the work as it happens." },
      { name: "Finance", body: "Looks after the budget and the partners who fund the work." },
      { name: "Events", body: "Runs the talks, the film nights and Galactic Summit." },
    ],
  },
  tr: {
    teamsLabel: "Teknik takımlar",
    teams: [
      { name: "Roket Takımı", body: "Roketi tasarlar, üretir, uçurur ve yarışmalara götürür." },
      { name: "Hibrit Roket Motoru Takımı", body: "Hibrit motoru ve itki sistemini tasarlar, üretir ve test eder." },
    ],
    unitsLabel: "Birimler",
    units: [
      { name: "Sosyal Medya", body: "Yapılan işi, yapılırken anlatır." },
      { name: "Finans", body: "Bütçeyi ve çalışmalara destek veren iş ortaklarıyla ilişkileri yürütür." },
      { name: "Etkinlik", body: "Söyleşileri, film gecelerini ve Galactic Summit'i düzenler." },
    ],
  },
};

export const ABOUT_COPY: Readonly<Record<Locale, AboutCopy>> = {
  en: {
    kicker: "Since 2022 · Koç University",
    title: "About",
    mission: {
      label: "Mission & Vision",
      headline: "Why we build",
      paragraphs: [
        "KUASAR is a community of Koç University students from many disciplines who care about space and rocketry. We started in 2022 as a single rocket team. Today the Rocket Team and the Hybrid Rocket Engine Team design and build our own rockets and propulsion systems.",
        "We represent our university and our country at national and international competitions, from TEKNOFEST to the Spaceport America Cup. Our social media, finance and events units put a strong community around that technical work.",
        "Launching rockets is only part of the aim. We want Türkiye's space ecosystem to gain engineers who know how to build, who are not afraid to take responsibility, and who look ahead with vision.",
      ],
      words: ["Curiosity", "Engineering", "Science"],
    },
    story: {
      label: "Our story",
      headline: "Since 2022",
      steps: [
        { when: "2022", title: "One rocket team", body: "KUASAR is founded at Koç University. The first year goes to research, forming the team and preparing." },
        { when: "2024", title: "First competition", body: "The team enters TEKNOFEST, its first competition, with the rocket ORIJIN-3C48." },
        { when: "Today", title: "Two teams, three units", body: "The Rocket Team and the Hybrid Rocket Engine Team build the vehicles and the engines. Social media, finance and events hold the community together." },
      ],
    },
    structure: {
      label: "Structure",
      headline: "How we work",
      lede: "Two technical teams build the rocket and the engine. Three units make that work possible.",
      joinLink: "Join the team",
    },
    action: {
      heading: "Start a conversation",
      body: "Use the club's Connect Us form for partnership and sponsorship enquiries.",
      label: "Open Connect Us form",
      accessibleLabel: "Open Connect Us form (Google Forms, new tab)",
      externalNotice: "Opens Google Forms in a new tab.",
    },
  },
  tr: {
    kicker: "2022'den beri · Koç Üniversitesi",
    title: "Hakkımızda",
    mission: {
      label: "Misyon & Vizyon",
      headline: "Neden üretiyoruz?",
      paragraphs: [
        "KUASAR, uzay ve roket teknolojilerine tutkuyla bağlı Koç Üniversitesi öğrencilerinin kurduğu disiplinler arası bir topluluktur. 2022'de tek bir roket takımı olarak yola çıktık. Bugün Roket Takımı ve Hibrit Roket Motoru Takımı ile kendi roketlerimizi ve itki sistemlerimizi tasarlayıp üretiyoruz.",
        "TEKNOFEST'ten Spaceport America Cup'a kadar ulusal ve uluslararası yarışmalarda üniversitemizi ve ülkemizi temsil ediyoruz. Sosyal medya, finans ve etkinlik birimlerimizle de bu teknik çalışmaları güçlü bir topluluk yapısıyla destekliyoruz.",
        "Amacımız yalnızca roket fırlatmak değil, Türkiye'nin uzay ekosistemine üretmeyi bilen, sorumluluk almaktan çekinmeyen ve geleceğe vizyonla bakan mühendisler kazandırmaktır.",
      ],
      words: ["Merak", "Mühendislik", "Bilim"],
    },
    story: {
      label: "Hikâyemiz",
      headline: "2022'den beri",
      steps: [
        { when: "2022", title: "Tek bir roket takımı", body: "KUASAR, Koç Üniversitesi'nde kuruldu. İlk yıl araştırma, ekip kurma ve hazırlıkla geçti." },
        { when: "2024", title: "İlk yarışma", body: "Takım, ORIJIN-3C48 roketiyle ilk yarışması olan TEKNOFEST'e katıldı." },
        { when: "Bugün", title: "İki takım, üç birim", body: "Roket Takımı ve Hibrit Roket Motoru Takımı roketleri ve motorları üretiyor. Sosyal medya, finans ve etkinlik birimleri topluluğu bir arada tutuyor." },
      ],
    },
    structure: {
      label: "Yapı",
      headline: "Nasıl çalışıyoruz?",
      lede: "İki teknik takım roketi ve motoru üretir. Üç birim bu çalışmayı mümkün kılar.",
      joinLink: "Takıma katıl",
    },
    action: {
      heading: "İletişime geçelim",
      body: "İş birliği ve sponsorluk görüşmeleri için kulüp hesabındaki Connect Us formunu kullanın.",
      label: "Connect Us formunu aç",
      accessibleLabel: "Connect Us formunu aç (Google Forms, yeni sekme)",
      externalNotice: "Google Forms yeni bir sekmede açılır.",
    },
  },
};

export const JOIN_COPY: Readonly<Record<Locale, JoinCopy>> = {
  en: {
    kicker: "Join KUASAR",
    title: "Join us",
    introduction: "Learn by building. Find the team or unit where you want to work, and tell us in the form.",
    structure: {
      label: "Where you can work",
      headline: "Teams and units",
      lede: "Two technical teams build the rocket and the engine. Three units make that work possible.",
    },
    action: {
      heading: "Apply to the team",
      body: "Tell us what you want to work on through the club's Join Us form.",
      label: "Open Join Us form",
      accessibleLabel: "Open Join Us form (Google Forms, new tab)",
      externalNotice: "Opens Google Forms in a new tab.",
    },
  },
  tr: {
    kicker: "KUASAR'a Katıl",
    title: "Bize Katıl",
    introduction: "Üreterek öğrenin. Çalışmak istediğiniz takımı ya da birimi seçin ve formda bize anlatın.",
    structure: {
      label: "Nerede çalışabilirsiniz",
      headline: "Takımlar ve birimler",
      lede: "İki teknik takım roketi ve motoru üretir. Üç birim bu çalışmayı mümkün kılar.",
    },
    action: {
      heading: "Takıma başvur",
      body: "Hangi alanda çalışmak istediğinizi kulüp hesabındaki Bize Katıl formundan anlatın.",
      label: "Bize Katıl formunu aç",
      accessibleLabel: "Bize Katıl formunu aç (Google Forms, yeni sekme)",
      externalNotice: "Google Forms yeni bir sekmede açılır.",
    },
  },
};
