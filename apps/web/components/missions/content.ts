import type { Locale } from "@/lib/i18n/segments";
import type {
  MissionLifecycleStatus,
  MissionSpecKey,
  MissionType,
} from "@/lib/content/missions";

export type MissionCopy = {
  readonly archiveEyebrow: string;
  readonly archiveTitle: string;
  readonly archiveIntroduction: string;
  readonly archiveEmpty: string;
  readonly archiveSectionTitle: string;
  readonly detailEyebrow: string;
  readonly backToArchive: string;
  readonly openMission: (name: string) => string;
  readonly patchAlt: (name: string) => string;
  readonly labels: {
    readonly year: string;
    readonly type: string;
    readonly status: string;
    readonly competition: string;
    readonly launchDate: string;
    readonly apogee: string;
  };
  readonly types: Readonly<Record<MissionType, string>>;
  readonly statuses: Readonly<Record<MissionLifecycleStatus, string>>;
  readonly notScheduled: string;
  readonly unconfirmed: string;
  readonly galleryTitle: string;
  readonly linksTitle: string;
  readonly teamTitle: string;
  readonly incompleteTitle: string;
  readonly incompleteBody: string;
  readonly incompleteLink: string;
  readonly externalNotice: string;
  readonly apogeeRecorded: string;
  readonly specs: Readonly<Record<MissionSpecKey, string>>;
  readonly drawingAlt: (name: string, kind: "rocket" | "motor") => string;
  readonly cutawayAlt: (name: string, kind: "rocket" | "motor") => string;
  readonly ledgerTitle: string;
  readonly inside: Readonly<
    Record<"rocket" | "motor", { readonly label: string; readonly headline: string; readonly lede: string }>
  >;
  readonly partsTitle: string;
  readonly notInCad: string;
  readonly recordLabel: string;
  readonly recordHeadline: string;
  readonly neighboursTitle: string;
  readonly newer: string;
  readonly older: string;
  readonly archive: {
    readonly label: string;
    readonly headline: string;
    readonly lede: string;
    readonly sceneAlt: string;
    /** The four labels of the design brief, in the order propulsion, avionics, software, structures. */
    readonly sceneLabels: Readonly<Record<"propulsion" | "avionics" | "software" | "structures", string>>;
    readonly sceneMessages: readonly [string, string, string];
    readonly listLabel: string;
    readonly listHeadline: string;
    readonly details: string;
    readonly scaleLabel: string;
    readonly scaleHeadline: string;
    readonly scaleLede: string;
    readonly scaleAlt: (name: string) => string;
    readonly magnified: string;
  };
};

export const MISSION_COPY: Readonly<Record<Locale, MissionCopy>> = {
  en: {
    archiveEyebrow: "Archive",
    archiveTitle: "Missions",
    archiveIntroduction:
      "Explore KUASAR's flight programme through the objectives, engineering work, and recorded results of each mission.",
    archiveEmpty: "No missions have been published yet.",
    archiveSectionTitle: "Mission archive",
    detailEyebrow: "Mission record",
    backToArchive: "Back to missions",
    openMission: (name) => `Open ${name} mission record`,
    patchAlt: (name) => `${name} mission patch`,
    labels: {
      year: "Year",
      type: "Mission type",
      status: "Status",
      competition: "Competition",
      launchDate: "Launch date",
      apogee: "Apogee",
    },
    types: {
      competition: "Competition",
      research: "Research",
      test: "Test",
    },
    statuses: {
      planned: "Planned",
      active: "Active",
      flown: "Launched",
      retired: "Retired",
    },
    notScheduled: "Not yet scheduled",
    unconfirmed: "Not yet confirmed",
    galleryTitle: "Gallery",
    linksTitle: "Mission links",
    teamTitle: "Team roles",
    incompleteTitle: "Translation in progress",
    incompleteBody:
      "This page contains the English material currently available. The Turkish mission record may contain more complete information.",
    incompleteLink: "Open the Turkish mission record",
    externalNotice: "External link opens in a new tab.",
    apogeeRecorded: "Apogee, recorded",
    specs: {
      lengthMm: "Length",
      diameterMm: "Diameter",
      motor: "Motor",
      noseProfile: "Nose profile",
      finCount: "Fins",
      designLiftoffMassKg: "Lift-off mass, design",
      simApogeeM: "Apogee, simulated",
      simMaxSpeedMs: "Top speed, simulated",
      simStabilityCal: "Stability, simulated",
      designThrustN: "Thrust, design",
      designBurnTimeS: "Burn time, design",
      designChamberPressureBar: "Chamber pressure, design",
      designTotalImpulseNs: "Total impulse, design",
    },
    drawingAlt: (name, kind) =>
      kind === "rocket"
        ? `${name} drawn from the side, in the colours of its wrap`
        : `The ${name} motor drawn from the side, on its static-fire stand`,
    cutawayAlt: (name, kind) =>
      kind === "rocket"
        ? `${name} cut open along its length; the numbered parts are listed below`
        : `The ${name} motor cut open along its axis; the numbered parts are listed below`,
    ledgerTitle: "Mission facts",
    inside: {
      rocket: {
        label: "Cutaway",
        headline: "Inside the rocket",
        lede: "Positions and lengths are measured from the team's CAD model. The shapes are simplified.",
      },
      motor: {
        label: "Section",
        headline: "Inside the motor",
        lede: "A section along the motor's axis, measured from the team's CAD model. The shapes are simplified.",
      },
    },
    partsTitle: "Parts, numbered as in the drawing",
    notInCad: "Outline only: known from the team's documents, not in the CAD model.",
    recordLabel: "Record",
    recordHeadline: "Mission record",
    neighboursTitle: "Other missions",
    newer: "Newer mission",
    older: "Older mission",
    archive: {
      label: "Archive",
      headline: "Mission archive",
      lede: "Three rockets and one rocket motor, newest first. Each has its own page, drawn from the team's CAD models.",
      sceneAlt: "TANK, the team's 2025 rocket, drawn from the side in the colours of its wrap",
      sceneLabels: {
        propulsion: "Propulsion",
        avionics: "Avionics",
        software: "Software",
        structures: "Structures",
      },
      sceneMessages: ["Different disciplines. One mission.", "Built by students.", "Ready for launch."],
      listLabel: "Missions",
      listHeadline: "Every mission",
      details: "Mission details",
      scaleLabel: "Scale",
      scaleHeadline: "Side by side",
      scaleLede: "All four at one scale. Koçbaşı is a motor 213 mm long, so it is also shown five times larger.",
      scaleAlt: (name) => `${name}, drawn to the same scale as the others`,
      magnified: "Shown at 5×",
    },
  },
  tr: {
    archiveEyebrow: "Arşiv",
    archiveTitle: "Görevler",
    archiveIntroduction:
      "KUASAR'ın uçuş programını her görevin amacı, mühendislik çalışmaları ve kayıt altına alınmış sonuçları üzerinden inceleyin.",
    archiveEmpty: "Henüz yayımlanmış bir görev bulunmuyor.",
    archiveSectionTitle: "Görev arşivi",
    detailEyebrow: "Görev kaydı",
    backToArchive: "Görevlere dön",
    openMission: (name) => `${name} görev kaydını aç`,
    patchAlt: (name) => `${name} görev arması`,
    labels: {
      year: "Yıl",
      type: "Görev türü",
      status: "Durum",
      competition: "Yarışma",
      launchDate: "Fırlatma tarihi",
      apogee: "Apogee",
    },
    types: {
      competition: "Yarışma",
      research: "Araştırma",
      test: "Test",
    },
    statuses: {
      planned: "Planlandı",
      active: "Aktif",
      flown: "Fırlatıldı",
      retired: "Emekliye ayrıldı",
    },
    notScheduled: "Henüz planlanmadı",
    unconfirmed: "Henüz doğrulanmadı",
    galleryTitle: "Galeri",
    linksTitle: "Görev bağlantıları",
    teamTitle: "Takım rolleri",
    incompleteTitle: "Çeviri devam ediyor",
    incompleteBody:
      "Bu sayfada şu anda mevcut olan Türkçe içerik yer alıyor. İngilizce görev kaydı tamamlanmıştır.",
    incompleteLink: "Tam İngilizce görev kaydını aç",
    externalNotice: "Harici bağlantı yeni sekmede açılır.",
    apogeeRecorded: "Tepe irtifası (ölçülen)",
    specs: {
      lengthMm: "Uzunluk",
      diameterMm: "Çap",
      motor: "Motor",
      noseProfile: "Burun profili",
      finCount: "Kanatçık",
      designLiftoffMassKg: "Kalkış kütlesi (tasarım)",
      simApogeeM: "Tepe irtifası (simülasyon)",
      simMaxSpeedMs: "En yüksek hız (simülasyon)",
      simStabilityCal: "Kararlılık (simülasyon)",
      designThrustN: "İtki (tasarım)",
      designBurnTimeS: "Yanma süresi (tasarım)",
      designChamberPressureBar: "Yanma odası basıncı (tasarım)",
      designTotalImpulseNs: "Toplam itki (tasarım)",
    },
    drawingAlt: (name, kind) =>
      kind === "rocket"
        ? `${name} roketinin yandan çizimi, kendi kaplamasının renkleriyle`
        : `${name} motorunun statik ateşleme standı üzerinde yandan çizimi`,
    cutawayAlt: (name, kind) =>
      kind === "rocket"
        ? `${name} roketinin boyuna kesiti; numaralı parçalar aşağıda listelenmiştir`
        : `${name} motorunun ekseni boyunca kesiti; numaralı parçalar aşağıda listelenmiştir`,
    ledgerTitle: "Görev bilgileri",
    inside: {
      rocket: {
        label: "Kesit",
        headline: "Roketin içi",
        lede: "Konumlar ve uzunluklar takımın CAD modelinden ölçüldü. Şekiller sadeleştirildi.",
      },
      motor: {
        label: "Kesit",
        headline: "Motorun içi",
        lede: "Motorun ekseni boyunca bir kesit; ölçüler takımın CAD modelinden alındı. Şekiller sadeleştirildi.",
      },
    },
    partsTitle: "Parçalar, çizimdeki numaralarıyla",
    notInCad: "Yalnızca dış hat: takımın belgelerinde var, CAD modelinde yok.",
    recordLabel: "Kayıt",
    recordHeadline: "Görev kaydı",
    neighboursTitle: "Diğer görevler",
    newer: "Daha yeni görev",
    older: "Daha eski görev",
    archive: {
      label: "Arşiv",
      headline: "Görev arşivi",
      lede: "Üç roket ve bir roket motoru; en yenisi en üstte. Her birinin, takımın CAD modellerinden çizilmiş kendi sayfası var.",
      sceneAlt: "Takımın 2025 roketi TANK'ın yandan çizimi, kendi kaplamasının renkleriyle",
      sceneLabels: {
        propulsion: "İtki",
        avionics: "Aviyonik",
        software: "Yazılım",
        structures: "Yapısal",
      },
      sceneMessages: ["Farklı disiplinler. Tek görev.", "Öğrenciler tasarladı ve üretti.", "Fırlatmaya hazır."],
      listLabel: "Görevler",
      listHeadline: "Bütün görevler",
      details: "Görev detayları",
      scaleLabel: "Ölçek",
      scaleHeadline: "Yan yana",
      scaleLede: "Dördü de aynı ölçekte. Koçbaşı 213 mm uzunluğunda bir motor; bu yüzden beş kat büyütülmüş hâli de gösteriliyor.",
      scaleAlt: (name) => `${name}, diğerleriyle aynı ölçekte çizilmiş`,
      magnified: "5 kat büyütülmüş",
    },
  },
};
