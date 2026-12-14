import type { Locale } from "@/lib/i18n/segments";

// Home page copy. The Mission & Vision text is the team's own, from the design brief.

export const HOME_COPY = {
  en: {
    vision: {
      label: "Mission & Vision · Since 2022",
      headline: "Why and how we work",
      statement:
        "KUASAR is a multidisciplinary team founded by students to advance space and rocketry research.",
      detail:
        "Space and aviation events, model rocket and rocket engine teams, space projects. They all meet around one goal: to ask questions, to learn and to build.",
      words: ["Curiosity", "Engineering", "Science"],
      link: "About the team",
    },
    schedule: {
      label: "Schedule",
      headline: "What is next",
      lede: "Talks, film nights, competitions and the summit, in İstanbul time.",
      link: "Full schedule",
      empty: "Nothing is scheduled right now. New dates appear here first.",
      types: { talk: "Talk", screening: "Screening", summit: "Summit", workshop: "Workshop", other: "Event" },
    },
    summit: {
      label: "Galactic Summit",
      statement: "The first space and aviation summit at Koç University.",
      date: "Date",
      place: "Place",
      link: "Discover Galactic Summit",
    },
    missions: {
      label: "Missions",
      headline: "Flight archive",
      lede: "Every rocket and motor from the team, newest first.",
      details: "Mission details",
      all: "All missions",
      year: "Year",
      competition: "Competition",
      status: "Status",
      statuses: { planned: "Planned", active: "In progress", flown: "Launched", retired: "Retired" },
    },
    events: {
      label: "Events",
      headline: "Stellar Talks",
      lede: "People who work in spaceflight, on campus, answering questions.",
      talk: (number: number) => `Stellar Talk ${number}`,
      earlier: "Earlier talks",
      link: "All events",
    },
    projects: {
      label: "Project Platform",
      headline: "Beyond rockets",
      lede: "Space projects open to every student, started and run by members.",
      current: "Current",
      past: "Past",
      link: "Open the Project Platform",
    },
    timeline: { label: "Timeline", headline: "From now, backwards" },
    connect: {
      label: "Connect",
      headline: "Build it with us",
      join: {
        title: "Students",
        text: "Pick a sub-team, learn by doing, and fly what you build.",
        action: "Join KUASAR",
      },
      partner: {
        title: "Sponsors and partners",
        text: "Support gives students materials, manufacturing and test time. Tell us what you have in mind.",
        action: "Become a partner",
      },
      newTab: "opens in a new tab",
    },
  },
  tr: {
    vision: {
      label: "Misyon & Vizyon · 2022'den beri",
      headline: "Neden ve nasıl çalışıyoruz?",
      statement:
        "KUASAR, uzay ve roketçilik araştırmalarını ileri taşımak için öğrenciler tarafından kurulan çok disiplinli bir ekiptir.",
      detail:
        "Uzay ve havacılık etkinlikleri, model roket ve roket motoru takımları, uzay projeleri. Hepsi aynı hedef etrafında buluşur: soru sormak, öğrenmek ve üretmek.",
      words: ["Merak", "Mühendislik", "Bilim"],
      link: "Ekibi tanıyın",
    },
    schedule: {
      label: "Takvim",
      headline: "Sırada ne var?",
      lede: "Söyleşiler, film geceleri, yarışmalar ve zirve. Saatler İstanbul saatiyle.",
      link: "Tüm takvim",
      empty: "Şu anda planlanmış bir etkinlik yok. Yeni tarihler önce burada görünür.",
      types: { talk: "Söyleşi", screening: "Gösterim", summit: "Zirve", workshop: "Atölye", other: "Etkinlik" },
    },
    summit: {
      label: "Galactic Summit",
      statement: "Koç Üniversitesi'ndeki ilk Uzay ve Havacılık Zirvesi.",
      date: "Tarih",
      place: "Yer",
      link: "Galactic Summit'i keşfet",
    },
    missions: {
      label: "Görevler",
      headline: "Uçuş arşivi",
      lede: "Ekibin bütün roketleri ve motorları, en yenisi en üstte.",
      details: "Görev detayları",
      all: "Tüm görevler",
      year: "Yıl",
      competition: "Yarışma",
      status: "Durum",
      statuses: { planned: "Planlandı", active: "Devam ediyor", flown: "Fırlatıldı", retired: "Emekli" },
    },
    events: {
      label: "Etkinlikler",
      headline: "Stellar Talks",
      lede: "Uzay alanında çalışanlar kampüste, soruları yanıtlıyor.",
      talk: (number: number) => `Stellar Talk ${number}`,
      earlier: "Önceki söyleşiler",
      link: "Tüm etkinlikler",
    },
    projects: {
      label: "Proje Platformu",
      headline: "Roketin ötesinde",
      lede: "Her öğrenciye açık, üyelerin başlatıp yürüttüğü uzay projeleri.",
      current: "Güncel",
      past: "Geçmiş",
      link: "Proje Platformu'nu aç",
    },
    timeline: { label: "Zaman çizelgesi", headline: "Bugünden geriye" },
    connect: {
      label: "İletişim",
      headline: "Birlikte üretelim",
      join: {
        title: "Öğrenciler",
        text: "Bir alt takım seçin, yaparak öğrenin ve ürettiğinizi uçurun.",
        action: "KUASAR'a katıl",
      },
      partner: {
        title: "Sponsorlar ve iş ortakları",
        text: "Destek; öğrencilere malzeme, üretim ve test imkânı sağlar. Aklınızdakini bize anlatın.",
        action: "Destekçimiz olun",
      },
      newTab: "yeni sekmede açılır",
    },
  },
} as const satisfies Record<Locale, unknown>;
