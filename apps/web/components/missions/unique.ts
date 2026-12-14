import type { Locale } from "@/lib/i18n/segments";

/**
 * The one section that is a mission's own (docs/adr/0007, "each has its own page").
 * A mission without an entry here gets the shared page and nothing else.
 * Every figure below is from that mission's design report or poster: a design or
 * simulation value, never a flight result.
 */
export type UniqueBlock =
  | {
      readonly kind: "steps";
      readonly items: readonly { readonly title: string; readonly text: string }[];
    }
  | {
      readonly kind: "table";
      readonly columns: readonly [string, string];
      readonly unit: string;
      readonly rows: readonly {
        readonly name: string;
        readonly value: number;
        readonly chosen?: true;
      }[];
      readonly chosenLabel: string;
    }
  | {
      readonly kind: "stats";
      readonly items: readonly { readonly value: string; readonly text: string }[];
    };

export type MissionUnique = {
  readonly label: string;
  readonly headline: string;
  readonly lede: string;
  readonly block: UniqueBlock;
  readonly note: string;
};

export const MISSION_UNIQUE: Readonly<
  Record<string, Readonly<Record<Locale, MissionUnique>>>
> = {
  tank: {
    en: {
      label: "Payload",
      headline: "Steady on the way down",
      lede: "The payload carries a reaction wheel: a flywheel on a brushless motor. When the payload starts to turn under its parachute, the wheel turns the other way and holds it steady until it lands.",
      block: {
        kind: "steps",
        items: [
          { title: "Launch", text: "The motor lights and the rocket climbs." },
          {
            title: "Apogee and first separation",
            text: "At the top of the flight a hot gas generator fires. The first parachute opens and the rocket starts down.",
          },
          {
            title: "Payload released",
            text: "At the same moment the payload leaves on its own parachute, and the reaction wheel starts holding its orientation.",
          },
          {
            title: "Second separation",
            text: "At about 543 m the second parachute opens and slows the rocket for landing.",
          },
          {
            title: "Recovery",
            text: "The rocket and the payload land separately and are collected.",
          },
        ],
      },
      note: "This is the flight as the team planned it. What the flight recorded is not on this page yet.",
    },
    tr: {
      label: "Görev yükü",
      headline: "İnerken dengede",
      lede: "Görev yükü bir tepki çarkı taşır: fırçasız bir motorun döndürdüğü bir volan. Yük paraşütünün altında dönmeye başladığında çark ters yönde döner ve yükü yere inene kadar sabit tutar.",
      block: {
        kind: "steps",
        items: [
          { title: "Fırlatma", text: "Motor ateşlenir ve roket yükselir." },
          {
            title: "Tepe noktası ve ilk ayrılma",
            text: "Uçuşun tepe noktasında sıcak gaz üreteci çalışır. Birincil paraşüt açılır ve roket alçalmaya başlar.",
          },
          {
            title: "Görev yükü bırakılır",
            text: "Aynı anda görev yükü kendi paraşütüyle roketten ayrılır ve tepki çarkı yönelimini korumaya başlar.",
          },
          {
            title: "İkinci ayrılma",
            text: "Yaklaşık 543 metrede ikincil paraşüt açılır ve roketi iniş için yavaşlatır.",
          },
          {
            title: "Kurtarma",
            text: "Roket ve görev yükü ayrı ayrı iner ve toplanır.",
          },
        ],
      },
      note: "Bu, takımın planladığı uçuştur. Uçuşta kaydedilen veriler henüz bu sayfada yer almıyor.",
    },
  },
  "orijin-3c273": {
    en: {
      label: "Nose cone",
      headline: "Six shapes, one nose",
      lede: "The team put six nose profiles through a flow simulation at Mach 0.8 and kept the one with the least drag: an LV-Haack, 453 mm long, laid up by hand in carbon fibre.",
      block: {
        kind: "table",
        columns: ["Profile", "Drag at Mach 0.8"],
        unit: "N",
        rows: [
          { name: "LV-Haack", value: 222.29, chosen: true },
          { name: "Parabola", value: 224.33 },
          { name: "Von Kármán", value: 224.9 },
          { name: "Power series, 0.5", value: 225.6 },
          { name: "Power series, 0.75", value: 225.8 },
          { name: "Ogive", value: 227.45 },
        ],
        chosenLabel: "Chosen",
      },
      note: "Figures from the team's own flow analysis in its design report.",
    },
    tr: {
      label: "Burun konisi",
      headline: "Altı profil, tek burun",
      lede: "Takım altı burun profilini Mach 0,8'de akış simülasyonundan geçirdi ve en az sürükleme üreteni seçti: 453 mm uzunluğunda, karbon fiberden elle yatırılan bir LV-Haack.",
      block: {
        kind: "table",
        columns: ["Profil", "Mach 0,8'de sürükleme"],
        unit: "N",
        rows: [
          { name: "LV-Haack", value: 222.29, chosen: true },
          { name: "Parabolik", value: 224.33 },
          { name: "Von Kármán", value: 224.9 },
          { name: "Kuvvet serisi, 0,5", value: 225.6 },
          { name: "Kuvvet serisi, 0,75", value: 225.8 },
          { name: "Ojiv", value: 227.45 },
        ],
        chosenLabel: "Seçilen",
      },
      note: "Değerler takımın tasarım raporundaki kendi akış analizinden alınmıştır.",
    },
  },
  "orijin-3c48": {
    en: {
      label: "First rocket",
      headline: "Where it started",
      lede: "ORIJIN-3C48 was KUASAR's first rocket. The students designed every structural part themselves; only the motor and the electronics were bought or supplied.",
      block: {
        kind: "stats",
        items: [
          { value: "15", text: "undergraduates on the team that built it" },
          { value: "4", text: "fins, one more than the first design had" },
          { value: "123 mm", text: "inside the body tube, widened from 114 mm" },
          { value: "3", text: "parachutes: 0.9 m, 1.6 m and 3 m across" },
          { value: "4 kg", text: "of payload, carrying a Geiger counter" },
        ],
      },
      note: "Figures from the team's critical design report for TEKNOFEST 2024.",
    },
    tr: {
      label: "İlk roket",
      headline: "Her şeyin başladığı yer",
      lede: "ORIJIN-3C48, KUASAR'ın ilk roketiydi. Yapısal parçaların tamamını öğrenciler tasarladı; yalnızca motor ve elektronik bileşenler satın alındı ya da temin edildi.",
      block: {
        kind: "stats",
        items: [
          { value: "15", text: "lisans öğrencisi roketi yapan takımda yer aldı" },
          { value: "4", text: "kanatçık; ilk tasarımdakinden bir fazla" },
          { value: "123 mm", text: "gövde iç çapı; 114 mm'den genişletildi" },
          { value: "3", text: "paraşüt: 0,9 m, 1,6 m ve 3 m çapında" },
          { value: "4 kg", text: "görev yükü; içinde bir Geiger sayacı" },
        ],
      },
      note: "Değerler takımın TEKNOFEST 2024 kritik tasarım raporundan alınmıştır.",
    },
  },
  kocbasi: {
    en: {
      label: "Test stand",
      headline: "From tank to nozzle",
      lede: "A hybrid motor burns a solid fuel with a liquid oxidiser, so most of the hardware is the line that feeds it. This is the path the nitrous oxide takes on the stand.",
      block: {
        kind: "steps",
        items: [
          {
            title: "Tank",
            text: "A 50-litre cylinder of nitrous oxide. It feeds the line under its own vapour pressure, about 50 bar at room temperature.",
          },
          {
            title: "Valves",
            text: "A manual valve and a safety valve, then solenoid valves that are opened from a distance. One of them vents the line.",
          },
          {
            title: "Orifice",
            text: "A calibrated opening with a pressure sensor on each side. The drop across it gives the flow.",
          },
          {
            title: "Motor",
            text: "The injector plate sprays the oxidiser through 13 holes onto a paraffin grain 64.4 mm long.",
          },
          {
            title: "Load cell",
            text: "The motor rides on a rail carriage and pushes against a load cell, so the thrust is measured directly.",
          },
        ],
      },
      note: "After each test the line is purged with nitrogen. This is the design in the team's report; a firing is not recorded on this page.",
    },
    tr: {
      label: "Test standı",
      headline: "Tanktan lüleye",
      lede: "Hibrit motor katı bir yakıtı sıvı bir oksitleyiciyle yakar; bu yüzden donanımın büyük kısmı motoru besleyen hattır. Azot protoksit standda şu yolu izler.",
      block: {
        kind: "steps",
        items: [
          {
            title: "Tank",
            text: "50 litrelik bir azot protoksit tüpü. Hattı kendi buhar basıncıyla besler; oda sıcaklığında yaklaşık 50 bar.",
          },
          {
            title: "Vanalar",
            text: "Önce bir küresel vana ve bir emniyet valfi, ardından uzaktan açılan solenoid vanalar. Bunlardan biri hattı tahliye eder.",
          },
          {
            title: "Orifis",
            text: "İki yanında birer basınç sensörü bulunan kalibre bir açıklık. Üzerindeki basınç düşüşü debiyi verir.",
          },
          {
            title: "Motor",
            text: "Enjektör plakası oksitleyiciyi 13 delikten 64,4 mm uzunluğundaki parafin yakıt bloğuna püskürtür.",
          },
          {
            title: "Yük hücresi",
            text: "Motor bir ray arabasının üzerinde durur ve bir yük hücresine dayanır; itki böylece doğrudan ölçülür.",
          },
        ],
      },
      note: "Her testten sonra hat azotla süpürülür. Bu, takımın raporundaki tasarımdır; bu sayfada kayıtlı bir ateşleme yoktur.",
    },
  },
};
