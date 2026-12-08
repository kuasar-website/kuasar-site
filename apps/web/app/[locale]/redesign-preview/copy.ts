import type { Locale } from "@/lib/i18n/segments";

// Prototype copy. Mission facts are from the team's own posters in assets/; everything
// else is placeholder wording to judge the design with, not final text.

export type MissionSample = {
  readonly patch: string;
  readonly name: string;
  readonly facts: readonly (readonly [label: string, value: string])[];
};

type PreviewCopy = {
  readonly nav: readonly string[];
  readonly alumni: string;
  readonly join: string;
  readonly subtitle: string;
  readonly lede: string;
  readonly explore: string;
  readonly partner: string;
  readonly scroll: string;
  readonly vision: {
    readonly label: string;
    readonly since: string;
    readonly headline: string;
    readonly statement: string;
    readonly detail: string;
    readonly words: readonly string[];
    readonly link: string;
  };
  readonly missions: {
    readonly label: string;
    readonly headline: string;
    readonly lede: string;
    readonly details: string;
    readonly rows: readonly MissionSample[];
  };
  readonly system: {
    readonly label: string;
    readonly headline: string;
    readonly lede: string;
    readonly type: string;
    readonly proposed: string;
    readonly alternatives: string;
    readonly colour: string;
    readonly actions: string;
    readonly headlineSample: string;
    readonly labelSample: string;
    readonly bodySample: string;
    readonly primary: string;
    readonly secondary: string;
    readonly text: string;
  };
};

export const PREVIEW_COPY: Record<Locale, PreviewCopy> = {
  en: {
    nav: ["About", "Schedule", "Galactic Summit", "Missions", "Events", "Projects"],
    alumni: "Alumni",
    join: "Join us",
    subtitle: "Koç University Association of Space & Rocketry",
    lede: "Students at Koç University who design, build and fly rockets, and bring the people of spaceflight to campus.",
    explore: "Explore missions",
    partner: "Become a partner",
    scroll: "Scroll",
    vision: {
      label: "Mission & Vision",
      since: "Koç University",
      headline: "Why and how we work",
      statement:
        "KUASAR is a multidisciplinary team founded by students to advance space and rocketry research.",
      detail:
        "Space and aviation events, model rocket and rocket engine teams, space projects. They all meet around one goal: to ask questions, to learn and to build.",
      words: ["Curiosity", "Engineering", "Science"],
      link: "About the team",
    },
    missions: {
      label: "Missions",
      headline: "Flight archive",
      lede: "Every rocket the team has built, newest first.",
      details: "Mission details",
      rows: [
        {
          patch: "tank",
          name: "TANK",
          facts: [
            ["Season", "2024–25"],
            ["Competition", "TEKNOFEST High Altitude"],
            ["Target", "15,000 ft"],
            ["Status", "Flown"],
          ],
        },
        {
          patch: "orijin-3c273",
          name: "ORIJIN-3C273",
          facts: [
            ["Season", "2024–25"],
            ["Competition", "Spaceport America Cup"],
            ["Target", "10,000 ft"],
            ["Status", "Flown"],
          ],
        },
        {
          patch: "orijin-3c48",
          name: "ORIJIN-3C48",
          facts: [
            ["Season", "2023–24"],
            ["Competition", "TEKNOFEST Medium Altitude"],
            ["Target", "—"],
            ["Status", "Flown"],
          ],
        },
      ],
    },
    system: {
      label: "Design system",
      headline: "Type, colour, actions",
      lede: "The proposed system on one screen. Switch to TR at the top to see the same faces in Turkish.",
      type: "Type",
      proposed: "Proposed",
      alternatives: "Alternatives considered",
      colour: "Colour, measured from the team's artwork",
      actions: "The three actions",
      headlineSample: "Built by students. Ready for launch.",
      labelSample: "Propulsion · Avionics · Structures · Software",
      bodySample:
        "Body text is Inter. It carries everything longer than a few words: descriptions, dates, navigation and buttons.",
      primary: "Join KUASAR",
      secondary: "Discover Galactic Summit",
      text: "View mission",
    },
  },
  tr: {
    nav: ["Hakkımızda", "Takvim", "Galactic Summit", "Görevler", "Etkinlikler", "Projeler"],
    alumni: "Mezunlar",
    join: "Bize katıl",
    subtitle: "Koç University Association of Space & Rocketry",
    lede: "Roket tasarlayan, üreten ve uçuran; uzay alanında çalışanları kampüste öğrencilerle buluşturan Koç Üniversitesi öğrencileri.",
    explore: "Görevleri keşfet",
    partner: "Destekçimiz olun",
    scroll: "Kaydır",
    vision: {
      label: "Misyon & Vizyon",
      since: "Koç Üniversitesi",
      headline: "Neden ve nasıl çalışıyoruz?",
      statement:
        "KUASAR, uzay ve roketçilik araştırmalarını ileri taşımak için öğrenciler tarafından kurulan çok disiplinli bir ekiptir.",
      detail:
        "Uzay ve havacılık etkinlikleri, model roket ve roket motoru takımları, uzay projeleri. Hepsi aynı hedef etrafında buluşur: soru sormak, öğrenmek ve üretmek.",
      words: ["Merak", "Mühendislik", "Bilim"],
      link: "Ekibi tanıyın",
    },
    missions: {
      label: "Görevler",
      headline: "Uçuş arşivi",
      lede: "Ekibin ürettiği bütün roketler, en yenisi en üstte.",
      details: "Görev detayları",
      rows: [
        {
          patch: "tank",
          name: "TANK",
          facts: [
            ["Sezon", "2024–25"],
            ["Yarışma", "TEKNOFEST Yüksek İrtifa"],
            ["Hedef", "15.000 ft"],
            ["Durum", "Uçtu"],
          ],
        },
        {
          patch: "orijin-3c273",
          name: "ORIJIN-3C273",
          facts: [
            ["Sezon", "2024–25"],
            ["Yarışma", "Spaceport America Cup"],
            ["Hedef", "10.000 ft"],
            ["Durum", "Uçtu"],
          ],
        },
        {
          patch: "orijin-3c48",
          name: "ORIJIN-3C48",
          facts: [
            ["Sezon", "2023–24"],
            ["Yarışma", "TEKNOFEST Orta İrtifa"],
            ["Hedef", "—"],
            ["Durum", "Uçtu"],
          ],
        },
      ],
    },
    system: {
      label: "Tasarım sistemi",
      headline: "Yazı, renk, eylemler",
      lede: "Önerilen sistem tek ekranda. Aynı yazı tiplerini İngilizce görmek için yukarıdan EN'e geçin.",
      type: "Yazı",
      proposed: "Önerilen",
      alternatives: "Değerlendirilen alternatifler",
      colour: "Renkler: ekibin kendi görsellerinden ölçüldü",
      actions: "Üç eylem tipi",
      headlineSample: "Öğrencilerin işi. Fırlatmaya hazır.",
      labelSample: "İtki · Aviyonik · Yapısal · Yazılım",
      bodySample:
        "Gövde metni Inter. Birkaç kelimeden uzun her şeyi o taşır: açıklamalar, tarihler, menü ve düğmeler. ğ Ğ ş Ş İ ı ç ö ü",
      primary: "KUASAR'a katıl",
      secondary: "Galactic Summit'i keşfet",
      text: "Görevi incele",
    },
  },
};
