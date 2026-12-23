#!/usr/bin/env node
/**
 * Mock CMS: a local stand-in for Strapi, so `next dev` can show the site with content.
 *
 * A DEVELOPMENT AID ONLY. It is never deployed, never used by CI and never a source of
 * truth. The production CMS is not publicly readable, so without this the CMS-backed pages
 * 404 and the home sections render nothing on a contributor's machine.
 *
 * Run it (Node 24, no dependencies), then point the web app at it:
 *
 *   node scripts/dev/mock-cms.mjs                 # listens on 127.0.0.1:1338 (override: PORT)
 *   STRAPI_URL=http://127.0.0.1:1338 npm run dev --workspace apps/web
 *
 * What it serves, in the Strapi 5 REST shape the loaders in apps/web/lib parse
 * (flattened rows with `documentId` and `locale`, `meta.pagination`), for `en` and `tr`:
 *   /api/stellar-talks  /api/nebula-nights  /api/schedule-events  /api/galactic-summits
 *   /api/announcements  /api/people  /api/platform-projects  /api/sponsors  /api/resources
 *   /api/project-platform (single type)  /uploads/<kind>-<name>-<W>x<H>.svg (placeholders)
 * Any other /api path answers with an empty collection; anything else is a Strapi 404.
 *
 * The content: Stellar Talks, the Galactic Summit 2026 edition, the first twelve Schedule
 * Events and the first Announcement mirror what the team published (the `content-snapshots`
 * branch). EVERYTHING ELSE IS FICTIONAL sample data: the Nebula Nights, people, Project
 * Platform, platform projects, resources, sponsors, the summit's speakers, programme and photos, the
 * whole 2027 summit edition, the second announcement, the two schedule events dated
 * relative to today, and every translation the team has not published (marked "mock
 * translation" below).
 *
 * Images are generated placeholder SVGs served from this process. `next dev` shows an image
 * that is not on media.kuasar.org unoptimised, with a warning (apps/web/lib/media/image.ts);
 * `next build` REFUSES them by design, so a build against this server fails. That is
 * intended: this is for `next dev` only.
 *
 * Deliberate differences from Strapi:
 * - `populate`, `sort`, `filters` and `status` are ignored: every relation and component is
 *   always populated, rows are always in `documentId` order (the only order the loaders
 *   ask for) and everything is published.
 * - People have no locale, as in Strapi, and carry no `consentRecordedAt`/`consentSource`
 *   and no LinkedIn address on a member, exactly like the real Content API (they are
 *   private; the loader fails if it ever sees them).
 * - `sponsorshipPdf` is null: the loader only accepts a PDF on https://media.kuasar.org.
 * - A resource's `file` is a made-up address on https://media.kuasar.org, the only host the
 *   loader accepts. Nothing is there: the page lists the files, and a download link is a 404.
 */
import { createServer } from "node:http";

const PORT = Number(process.env.PORT) || 1338;
const DAY = 86_400_000;
const STAMP = "2026-10-01T09:00:00.000Z";
const LABELS = { portrait: "Speaker portrait", photo: "Photo", cover: "Cover", logo: "Logo" };

const gcd = (a, b) => (b ? gcd(b, a % b) : a);

/** The placeholder image a `/uploads/...svg` path names, or null. The path carries the size. */
function svg(pathname) {
  const match = /^\/uploads\/(portrait|photo|cover|logo)-([a-z0-9-]+)-(\d{2,4})x(\d{2,4})\.svg$/.exec(pathname);
  if (!match) return null;
  const [, kind, name, w, h] = match;
  const d = gcd(+w, +h);
  const size = Math.round(Math.min(w, h) / 14);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
    `<rect width="100%" height="100%" fill="#0a0a1c"/>` +
    `<g fill="#f3eadb" font-family="system-ui, sans-serif" text-anchor="middle">` +
    `<text x="50%" y="50%" font-size="${size}">${LABELS[kind]} ${w / d}:${h / d}</text>` +
    `<text x="50%" y="50%" dy="${size * 1.4}" font-size="${size / 2}" opacity="0.6">${name} · mock</text>` +
    `</g></svg>`;
}

/** Every collection and single type, built per request: image URLs need the origin, two events need "now". */
function content(origin, now) {
  let nextId = 0;
  /** One document as its per-locale rows; `shared` holds the non-localized fields. */
  const doc = (documentId, shared, locales) => Object.entries(locales).map(([locale, fields]) => ({
    id: ++nextId, documentId, locale, createdAt: STAMP, updatedAt: STAMP, publishedAt: STAMP, ...shared, ...fields,
  }));
  const same = (fields = {}) => ({ en: fields, tr: fields });
  const items = (list) => list.map((item, i) => ({ id: i + 1, ...item }));
  /** The CMS `shared.image` component. */
  const image = (kind, name, width, height, altEn, altTr) => {
    const file = `${kind}-${name}-${width}x${height}`;
    return {
      id: ++nextId, altEn, altTr,
      image: { id: ++nextId, documentId: `mockfile${file.replaceAll("-", "")}`, name: `${file}.svg`, url: `${origin}/uploads/${file}.svg`, width, height, mime: "image/svg+xml", ext: ".svg", alternativeText: null },
    };
  };
  const portrait = (name, altEn, altTr = altEn) => image("portrait", name, 800, 1000, altEn, altTr);
  const photo = (name, altEn, altTr) => image("photo", name, 1600, 1000, altEn, altTr);
  const cover = (name, altEn, altTr) => image("cover", name, 1200, 1200, altEn, altTr);
  const logo = (name, altEn, altTr) => image("logo", name, 600, 300, altEn, altTr);
  /** 16:00 UTC, `days` from today. */
  const inDays = (days, hour = 16) => {
    const date = new Date(now + days * DAY);
    date.setUTCHours(hour, 0, 0, 0);
    return date.toISOString();
  };

  // --- Stellar Talks: published content (English). Turkish is a mock translation. ---
  const talk = (documentId, eventNumber, date, title, speakerName, slug, en, tr, speakerTr) => doc(documentId,
    { eventNumber, date, speakerName, watchUrl: null, readUrl: null, hoverVideo: null,
      speakerPortrait: portrait(slug, `Portrait of ${speakerName}`, `${speakerTr ?? speakerName} portresi`) },
    { en: { title, insight: en }, tr: { title, insight: tr, ...(speakerTr ? { speakerName: speakerTr } : {}) } });
  const stellarTalks = [
    ...talk("iw9xgu1d3mzq9nsttj19xymr", 3, "2026-05-14T15:00:00.000Z", "Stellar Talks - S1E3", "Sırrı Oğuz", "sirri-oguz",
      "At the third Stellar Talks event, we were joined by Sırrı Oğuz, Pyrotechnic Systems Manager at NASA Johnson Space Center. The insights he shared with us regarding NASA projects, the systems used in these projects, space missions, and his experiences were invaluable.\n\nDon't forget to learn how to use LS-DYNA and stay connected with space! 💫",
      "Stellar Talks'un üçüncü etkinliğinde NASA Johnson Uzay Merkezi'nde Piroteknik Sistemler Yöneticisi olan Sırrı Oğuz'u ağırladık. NASA projeleri, bu projelerde kullanılan sistemler, uzay görevleri ve kendi deneyimleri üzerine anlattıkları bizim için çok değerliydi.\n\nLS-DYNA kullanmayı öğrenmeyi ve uzayla bağınızı koparmamayı unutmayın! 💫"),
    ...talk("m5tl26110e5p405q0i3sn1yx", 2, "2026-04-29T16:00:00.000Z", "Stellar Talks - S1E2", "Ömer Ataş", "omer-atas",
      "Ömer Ataş was at Koç University for the second Stellar Talks event. He informed students about the National Space Program, the Astronaut and Science Mission, and systems engineering, while inspiring them through his own career journey!🛰️",
      "Ömer Ataş, ikinci Stellar Talks etkinliği için Koç Üniversitesi'ndeydi. Öğrencilere Millî Uzay Programı'nı, Astronot ve Bilim Misyonu'nu ve sistem mühendisliğini anlattı; kendi kariyer yolculuğuyla da hepimize ilham verdi! 🛰️"),
    // Published with the speaker "TBA"; replaced with an obviously fake placeholder name.
    ...talk("nw2ms3slmi6njuztt2d1iot3", 4, "2026-10-19T17:00:00.000Z", "Stellar Talks - S2E1", "Speaker to be announced", "to-be-announced",
      "First Stellar Talks event of season 2026 Fall.",
      "2026 Güz döneminin ilk Stellar Talks etkinliği.", "Konuşmacı açıklanacak"),
    ...talk("x64p0h8v70owzxhk5dhw8rda", 1, "2026-03-25T16:00:00.000Z", "Stellar Talks - S1E1", "Denizhan Akbal", "denizhan-akbal",
      "The first guest of our Stellar Talks event was Denizhan Akbal, one of our biggest supporters.\n\nA Koç University graduate who founded and manages DPFlow, Denizhan shared with us his career journey from his university years to the industry, his experiences in aerospace, the challenges he encountered, and the story behind his startup. He also shared valuable advice for those aspiring to pursue a career in this field! 🚀",
      "Stellar Talks'un ilk konuğu, en büyük destekçilerimizden Denizhan Akbal oldu.\n\nKoç Üniversitesi mezunu, DPFlow'un kurucusu ve yöneticisi olan Denizhan; üniversite yıllarından sektöre uzanan kariyer yolculuğunu, havacılık ve uzay alanındaki deneyimlerini, karşılaştığı zorlukları ve girişiminin hikâyesini bizimle paylaştı. Bu alanda kariyer yapmak isteyenlere de değerli tavsiyeler verdi! 🚀"),
  ];

  // --- Nebula Nights: fictional. ---
  const night = (documentId, n, date, filmTitle, en, tr) => doc(documentId,
    { date, filmTitle, photos: [1, 2, 3].map((i) => photo(`nebula-night-${n}-${i}`, `Sample photo ${i} from Nebula Night ${n}`, `Nebula Night ${n} etkinliğinden örnek fotoğraf ${i}`)) },
    { en: { title: `Nebula Night #${n}`, description: en }, tr: { title: `Nebula Night #${n}`, description: tr } });
  const nebulaNights = [
    ...night("mocknight01aaaaaaaaaaaaa", 1, "2026-11-17T16:00:00.000Z", "Interstellar",
      "Sample record. We filled a lecture hall, dimmed the lights and watched a film about leaving Earth, then argued about the physics over tea until the building closed.",
      "Örnek kayıt. Bir amfiyi doldurduk, ışıkları kıstık ve Dünya'dan ayrılmayı anlatan bir film izledik; ardından bina kapanana kadar çay eşliğinde filmin fiziğini tartıştık."),
    ...night("mocknight02aaaaaaaaaaaaa", 2, "2026-11-30T16:00:00.000Z", "Apollo 13",
      "Sample record. Popcorn, board games and a film about the most famous failed mission that still brought everyone home.",
      "Örnek kayıt. Patlamış mısır, kutu oyunları ve herkesi yine de eve döndüren, tarihin en ünlü başarısız görevini anlatan bir film."),
  ];

  // --- Schedule Events: the twelve published ones, plus two fictional upcoming ones. ---
  const event = (documentId, type, startsAt, endsAt, location, en, tr) =>
    doc(documentId, { type, startsAt, endsAt, location, url: null },
      { en: { title: en[0], description: en[1] }, tr: { title: tr[0], description: tr[1] } });
  const talksEn = "Inspiring talks with leading voices from the space and aviation industry, exploring careers, experiences, and the latest developments in the field.";
  const talksTr = "Uzay ve havacılık alanından ilham verici isimlerle kariyer, deneyim ve sektörel gelişmeler üzerine gerçekleştirilen söyleşiler.";
  const nightEn = "A fun-filled night where KUASAR teams come together to bond, watch movies, play games, and enjoy time together.";
  const nightTr = "KUASAR ekiplerinin kaynaştığı, birlikte film izleyip oyunlar oynadığı ve keyifli vakit geçirdiği eğlenceli bir gece.";
  const stellar = (documentId, startsAt, endsAt) => event(documentId, "talk", startsAt, endsAt, "TBA", ["Stellar Talks", talksEn], ["Stellar Talks", talksTr]);
  const scheduleEvents = [
    ...stellar("c62fi481kqthfgqztba1m1hi", "2026-12-07T16:00:00.000Z", "2026-12-07T18:00:00.000Z"),
    ...stellar("flo2r1thv5o11vptlgi40bpi", "2027-01-06T16:00:00.000Z", "2027-01-06T17:00:00.000Z"),
    ...stellar("h06cd9ye1crxt8uadm7261x8", "2026-10-19T16:00:00.000Z", "2026-10-19T17:00:00.000Z"),
    ...event("hco1m9c2rw3wkisfykbok2no", "summit", "2026-11-07T06:30:00.000Z", "2026-11-07T15:30:00.000Z", "SGKM",
      ["Galactic Summit", "Galactic Summit, Koç University’s first Space and Aviation Summit, bringing together students, academics, industry professionals, and space enthusiasts through talks, panels, and interactive sessions."],
      ["Galactic Summit", "Koç Üniversitesi’nin ilk Uzay ve Havacılık Zirvesi olan Galactic Summit; öğrencileri, akademisyenleri, sektör profesyonellerini ve uzay meraklılarını söyleşi, panel ve interaktif oturumlarla bir araya getiriyor."]),
    ...event("iw71lpfhqmp4hvmlz14k2fnz", "other", "2026-12-29T17:00:00.000Z", "2026-12-29T19:00:00.000Z", "TBA",
      ["KUASAR New Year’s Night", "As the KUASAR family, we come together to celebrate the New Year and enjoy an evening filled with fun games, activities, and good company."],
      ["KUASAR Yılbaşı Gecesi", "KUASAR ailesi olarak bir araya geliyor, yeni yılı birlikte kutluyor, keyifli oyunlar ve aktivitelerle dolu bir akşam geçiriyoruz."]),
    ...event("ltw7jud6ybw41bw10uc5zpjs", "other", "2026-11-17T16:00:00.000Z", "2026-11-17T18:00:00.000Z", "TBA", ["Nebula Night", nightEn], ["Nebula Night", nightTr]),
    ...event("nj4h1m8meleew5qoqy09at1b", "other", "2026-11-30T16:00:00.000Z", "2026-11-30T18:00:00.000Z", "TBA", ["Nebula night", nightEn], ["Nebula Night", nightTr]),
    ...event("qd0hn7090phmvt9dj9djo87d", "other", "2026-12-13T06:00:00.000Z", "2026-12-14T06:00:00.000Z", "TBA",
      ["Stargazing & Camping Event", "We come together for a fun night of camping in nature, observing the night sky and stars through telescopes, and capturing astronomical photographs."],
      ["Gözlem ve Kamp Etkinliği", "Doğayla iç içe keyifli bir kamp gecesinde bir araya geliyor; teleskoplarla gökyüzünü ve yıldızları gözlemliyor, astronomik fotoğraflar çekiyoruz."]),
    ...event("uda2vy1wtzshduckrxssknup", "other", "2026-10-04T21:00:00.000Z", null, null,
      ["Galactic Summit Applications Open for Koc University", "Applications for Galactic Summit are now open! Don’t forget to save your spot."],
      ["Koç Üniversitesi için Galactic Summit Başvuruları Başlıyor!!", "Galactic Summit’e katılmak için başvurular açılıyor! Yerini ayırtmayı unutma."]),
    ...stellar("xps0ngnww2ndf1siaubqluo7", "2026-11-24T21:00:00.000Z", "2026-11-24T21:00:00.000Z"),
    ...event("y8csctnbg3mebrw6l2zm5ui8", "other", "2026-10-12T16:00:00.000Z", "2026-10-12T17:00:00.000Z", "TBA",
      ["KUASAR Introductory Meeting", "A welcoming meeting for KUASAR members to get to know each other, learn more about the teams, and discover opportunities to get involved."],
      ["KUASAR Tanışma Toplantısı", "KUASAR üyelerinin birbirini tanıdığı, takımlar hakkında bilgi edindiği ve ekibe nasıl dahil olabileceklerini keşfettiği tanışma toplantısı."]),
    ...stellar("z0lo2y1jv7osglek16ymvyhb", "2026-12-23T16:00:00.000Z", "2026-12-23T17:00:00.000Z"),
    // Fictional, always upcoming: dated from the moment of the request.
    ...event("mockupcoming05daysaaaaaa", "workshop", inDays(5), inDays(5, 18), "Engineering Building, Sample Lab",
      ["Sample workshop: Model rocket build day", "Sample record, always five days away. Build and balance a small model rocket with the structures team; no experience needed."],
      ["Örnek atölye: Model roket yapım günü", "Örnek kayıt, her zaman beş gün sonrası. Yapısal ekibimizle küçük bir model roket yapıp dengesini ayarlıyoruz; deneyim gerekmez."]),
    ...event("mockupcoming20daysaaaaaa", "screening", inDays(20), inDays(20, 19), "Sample Hall B",
      ["Sample screening: Launch footage night", "Sample record, always twenty days away. We watch and annotate onboard footage from last season's test flights."],
      ["Örnek gösterim: Fırlatma görüntüleri gecesi", "Örnek kayıt, her zaman yirmi gün sonrası. Geçen sezonun test uçuşlarından araç içi görüntüleri birlikte izleyip yorumluyoruz."]),
  ];

  // --- Sponsors: fictional. Nothing public reads them yet (the showcase is held). ---
  const sponsors = ["A", "B", "C", "D"].flatMap((letter, i) => doc(`mocksponsor0${i + 1}aaaaaaaaaaa`,
    { name: `Sample Sponsor ${letter}`, url: `https://example.org/sponsor-${letter.toLowerCase()}`, since: 2024 + (i % 3), isCurrent: i < 3,
      logo: logo(`sample-sponsor-${letter.toLowerCase()}`, `Sample Sponsor ${letter} logo`, `Sample Sponsor ${letter} logosu`), logoLight: null },
    { en: { blurb: `Sample record. Sample Sponsor ${letter} supports the team with materials and mentoring.` },
      tr: { blurb: `Örnek kayıt. Sample Sponsor ${letter}, takıma malzeme ve mentorluk desteği sağlıyor.` } }));

  // --- Galactic Summit 2026: the published edition, filled out with fictional detail. ---
  const speakers = [["One", "Propulsion Engineer, Sample Aerospace"], ["Two", "Mission Systems Lead, Sample Space Agency"],
    ["Three", "Professor of Aerospace Engineering, Sample University"], ["Four", "Founder, Sample Launch Company"]];
  const programme = (rows) => items(rows.map(([time, title, description]) => ({ time, title, description })));
  const galacticSummits = doc("gei4norzx4zbakwgtvb6gvfc",
    { year: 2026, date: "2026-11-07T07:00:00.000Z", location: "Koç University SGKM Conference Hall", isCurrent: true,
      accentToken: "aurora", heroTreatment: "still", sponsorshipPdf: null,
      registrationUrl: "https://docs.google.com/forms/d/e/1FAIpQLSc5ozxzdP1ot69-kbcDSjpPTnARQXzn0hf_AWU2TQb1oquIZw/viewform?usp=dialog",
      backgroundImage: photo("summit-background", "Placeholder for the Galactic Summit 2026 stage", "Galactic Summit 2026 sahnesi için yer tutucu görsel"),
      speakers: items(speakers.map(([n, role]) => ({ speakerName: `Sample Speaker ${n}`, role, portrait: portrait(`sample-speaker-${n.toLowerCase()}`, `Portrait of Sample Speaker ${n}`, `Sample Speaker ${n} portresi`) }))),
      photos: [1, 2, 3].map((i) => photo(`summit-${i}`, `Sample photo ${i} from Galactic Summit`, `Galactic Summit'ten örnek fotoğraf ${i}`)),
      sponsors: sponsors.filter((row) => row.locale === "en") },
    { en: { // mock translation of the published Turkish purpose
        purpose: "Galactic Summit 2026 is the first Space and Aviation summit held at Koç University.",
        contactAddress: "Sample address: Koç University, Rumelifeneri Yolu, Sarıyer, Istanbul",
        programme: programme([
          ["09:30", "Registration and welcome coffee", "Sample item. Pick up your badge at the foyer desk."],
          ["10:00", "Opening remarks", "Sample item. The organising team introduces the day."],
          ["10:30", "Keynote: Building a launch vehicle as a student team", "Sample item. What three seasons of test flights taught us."],
          ["13:00", "Panel: Careers in space and aviation", "Sample item. Four speakers, one moderator, your questions."],
          ["15:30", "Closing and networking", "Sample item. Meet the speakers and the teams."]]) },
      tr: { purpose: "Galactic Summit 2026, Koç Üniversitesinde gerçekleştirilen ilk Uzay ve Havacılık zirvesidir.",
        contactAddress: "Örnek adres: Koç Üniversitesi, Rumelifeneri Yolu, Sarıyer, İstanbul",
        programme: programme([
          ["09:30", "Kayıt ve karşılama kahvesi", "Örnek madde. Yaka kartınızı fuayedeki masadan alabilirsiniz."],
          ["10:00", "Açılış konuşması", "Örnek madde. Organizasyon ekibi günün akışını anlatıyor."],
          ["10:30", "Açılış sunumu: Öğrenci takımıyla fırlatma aracı geliştirmek", "Örnek madde. Üç sezonluk test uçuşlarının bize öğrettikleri."],
          ["13:00", "Panel: Uzay ve havacılıkta kariyer", "Örnek madde. Dört konuşmacı, bir moderatör ve sizin sorularınız."],
          ["15:30", "Kapanış ve tanışma saati", "Örnek madde. Konuşmacılarla ve ekiplerle tanışın."]]) } });
  // --- Galactic Summit 2027: a sample of an edition announced before anything is decided. ---
  const nextSummit = doc("mocksummit2027aaaaaaaaaaa",
    { year: 2027, date: null, location: null, isCurrent: false, accentToken: "ion", heroTreatment: "gradient", sponsorshipPdf: null,
      registrationUrl: null, backgroundImage: null, speakers: [], photos: [], sponsors: [] },
    { en: { purpose: "Sample record. The second Galactic Summit is being planned; the date and the programme will be announced.", contactAddress: null, programme: [] },
      tr: { purpose: "Örnek kayıt. İkinci Galactic Summit planlanıyor; tarih ve program duyurulacak.", contactAddress: null, programme: [] } });

  // --- Announcements: the published one (Turkish) plus fictional ones. ---
  const announcements = [
    ...doc("a62fxj01fzhydm7frb2e3cyw",
      { announcementDate: "2026-10-05T07:00:00.000Z", pinned: true, slug: "announcement",
        coverImage: cover("galactic-summit-registration", "Placeholder cover for the Galactic Summit registration announcement", "Galactic Summit kayıt duyurusu için yer tutucu kapak görseli") },
      { tr: { title: "Galactic Summit Koç Üniversitesi öğrencilerine özel kayıt dönemi başladı!", excerpt: "Dil: Tr",
          body: "7 Kasım 2026'da başlayacak Uzay ve Havacılık zirvemiz Galactic Summit, 5-12 Ekim tarihleri arasında Koç Üniversitesi öğrencilerinin kayıtlarına açıldı. Düzenlediğimiz ilk zirve olmasına yönelik sizlere özel ücretsiz olan katılımcı başvurularınızı kontenjan dolmadan yapmayı unutmayın!" },
        en: { // mock translation: only Turkish is published
          title: "Galactic Summit registration is now open to Koç University students!", excerpt: "Free registration for Koç University students, 5–12 October.",
          body: "Galactic Summit, our Space and Aviation summit on 7 November 2026, is open for registration to Koç University students from 5 to 12 October. As this is the first summit we are organising, attendance is free for you. Don't forget to apply before the places run out!" } }),
    ...doc("mockannouncement02aaaaaa",
      { announcementDate: "2026-11-20T09:00:00.000Z", pinned: false, slug: "sample-spring-recruitment",
        coverImage: cover("sample-recruitment", "Placeholder cover for the sample recruitment announcement", "Örnek üye alımı duyurusu için yer tutucu kapak görseli") },
      { en: { title: "Sample announcement: Spring recruitment opens in February", excerpt: "Sample record. Four sub-teams are looking for new members.",
          body: "This is a **sample announcement** served by the local mock CMS.\n\nPropulsion, avionics, structures and software are all recruiting for the spring term. No prior experience is required; curiosity and a few free evenings a week are.\n\n- Applications open on the first Monday of February\n- Short interviews follow the week after\n- Onboarding starts with a model rocket build day" },
        tr: { title: "Örnek duyuru: Bahar dönemi üye alımı şubatta başlıyor", excerpt: "Örnek kayıt. Dört alt ekibimiz yeni üyeler arıyor.",
          body: "Bu, yerel sahte CMS'in sunduğu **örnek bir duyurudur**.\n\nİtki, aviyonik, yapısal ve yazılım ekiplerimiz bahar dönemi için yeni üyeler arıyor. Deneyim şart değil; merak ve haftada birkaç boş akşam yeterli.\n\n- Başvurular şubatın ilk pazartesi günü açılıyor\n- Kısa mülakatlar bir sonraki hafta yapılıyor\n- Oryantasyon, model roket yapım günüyle başlıyor" } }),
  ];

  // --- People: fictional, in the numbers and name lengths the real pages have to hold. ---
  const FIRST = ["Örnek", "Deneme", "Kurgu", "Taklit", "Hayali"];
  const LAST = ["Işık", "Çağrı Yıldız", "İpek", "Şule Gündoğdu", "Öz", "Ilgaz Uçaroğlu", "Ünal", "Berk Ağaoğlu", "Kaya"];
  let made = 0;
  const people = [];
  const person = (fields, ...missions) => {
    const n = made++;
    people.push({
      id: ++nextId, documentId: `mockperson${String(n).padStart(2, "0")}aaaaaaaaaaaa`, createdAt: STAMP, updatedAt: STAMP, publishedAt: STAMP, locale: null,
      name: `${FIRST[n % FIRST.length]} ${LAST[(n * 2 + Math.floor(n / 45)) % LAST.length]}${n < 45 ? "" : " (sahte)"}`,
      branch: null, role: null, missions: items(missions.map((missionId) => ({ missionId }))), ...fields,
    });
  };
  const members = (count, branch, role, ...missions) => {
    for (let i = 0; i < count; i++) person({ membership: "member", branch, role }, ...missions);
  };
  members(1, "rocket", "captain", "orijin-3c48", "orijin-3c273", "tank");
  members(2, "rocket_mechanical", "co_captain");
  members(1, "rocket_mechanical", null, "orijin-3c273");
  members(15, "rocket_mechanical", null);
  members(2, "rocket_avionics", "co_captain");
  members(9, "rocket_avionics", null);
  members(6, "kocbasi_mechanical_propulsion", null, "orijin-3c273", "tank", "kocbasi");
  members(3, "kocbasi_mechanical_propulsion", null, "kocbasi");
  members(1, "kocbasi_avionics_communication", null, "orijin-3c273", "kocbasi");
  members(5, "kocbasi_avionics_communication", null, "kocbasi");
  const CREWS = [["orijin-3c48"], ["orijin-3c273"], ["orijin-3c273", "tank"], ["orijin-3c48", "orijin-3c273"], ["orijin-3c273"], ["orijin-3c48", "orijin-3c273", "tank"]];
  for (let i = 0; i < 30; i++) {
    person({ membership: "alumni", linkedinUrl: i % 11 === 5 ? null : `https://www.linkedin.com/in/mock-cms-placeholder-${i}` }, ...CREWS[i % CREWS.length]);
  }

  // --- Project Platform (single type) and its projects: fictional text on real project themes. ---
  const projectPlatform = doc("mockprojectplatformaaaaa",
    // A syntactically valid but non-existent invite: the loader drops any link that is not on whatsapp.com / wa.me.
    { whatsappUrl: "https://chat.whatsapp.com/mock-cms-placeholder" },
    { en: { whatsappLabel: "Join the WhatsApp group",
        intro: "Sample text. The **Project Platform** is where KUASAR members start, join and hand over projects beyond the rocket itself.\n\nPitch an idea, find teammates from other sub-teams, and get a mentor who has shipped something similar.",
        features: items([
          { title: "Pitch an idea", description: "Sample text. Bring a one-page proposal to the monthly platform meeting and get feedback the same evening." },
          { title: "Find a team", description: "Sample text. Open roles are posted for every project, so you can join one outside your own sub-team." },
          { title: "Get a mentor", description: "Sample text. Each project is paired with an alumna or alumnus who has done similar work." }]) },
      tr: { whatsappLabel: "WhatsApp grubuna katıl",
        intro: "Örnek metin. **Proje Platformu**, KUASAR üyelerinin roketin ötesindeki projeleri başlattığı, bu projelere katıldığı ve onları sonraki ekibe devrettiği yerdir.\n\nFikrini anlat, başka alt ekiplerden takım arkadaşları bul ve benzer bir işi daha önce yapmış bir mentorla çalış.",
        features: items([
          { title: "Fikrini anlat", description: "Örnek metin. Aylık platform toplantısına tek sayfalık bir öneriyle gel, geri bildirimini aynı akşam al." },
          { title: "Takımını bul", description: "Örnek metin. Her projenin açık rolleri duyurulur; kendi alt ekibinin dışındaki bir projeye de katılabilirsin." },
          { title: "Mentorunla çalış", description: "Örnek metin. Her proje, benzer bir iş yapmış bir mezunumuzla eşleştirilir." }]) } });
  const project = (documentId, slug, startYear, endYear, projectStatus, applicationUrl, en, tr) => doc(documentId,
    { startYear, endYear, projectStatus, applicationUrl, coverImage: cover(slug, `Placeholder cover for ${en[0]}`, `${tr[0]} için yer tutucu kapak görseli`) },
    { en: { title: en[0], summary: en[1] }, tr: { title: tr[0], summary: tr[1] } });
  const platformProjects = [
    ...project("mockproject01aaaaaaaaaaa", "rethink-food-challenge", 2024, 2025, "past", null,
      ["Rethink Food Challenge", "Sample summary. A concept study of a closed-loop food system for long-duration space missions, from crop selection to crew menus."],
      ["Rethink Food Challenge", "Örnek özet. Uzun süreli uzay görevleri için, bitki seçiminden mürettebat menüsüne uzanan kapalı döngü bir gıda sistemi üzerine kavram çalışması."]),
    ...project("mockproject02aaaaaaaaaaa", "high-school-mentoring", 2025, null, "current", "https://example.org/apply/mentoring",
      ["High-school mentoring", "Sample summary. Team members visit high schools to run model rocketry workshops and mentor students preparing for their first competition."],
      ["Lise mentorluğu", "Örnek özet. Takım üyelerimiz liselerde model roket atölyeleri düzenliyor ve ilk yarışmasına hazırlanan öğrencilere mentorluk yapıyor."]),
    ...project("mockproject03aaaaaaaaaaa", "ground-station", 2026, null, "current", "https://example.org/apply/ground-station",
      ["Satellite ground station", "Sample summary. Building a rooftop antenna and receiver to pick up weather-satellite images and amateur-radio satellites, with the decoding software written by members."],
      ["Uydu yer istasyonu", "Örnek özet. Hava durumu uydularının görüntülerini ve amatör radyo uydularını almak için çatıya bir anten ve alıcı kuruyoruz; çözümleme yazılımını üyelerimiz yazıyor."]),
  ];

  // --- Resources: fictional. The entry's locale is the language of its file. ---
  const file = (name, mime, size) => ({ id: ++nextId, documentId: `mockfile${name.replace(/[^a-z0-9]/g, "")}`, name, url: `https://media.kuasar.org/mock/${name}`, mime, ext: name.slice(name.lastIndexOf(".")), size });
  const PDF = "application/pdf";
  const resources = [
    ...doc("mockresource01aaaaaaaaaa", {}, {
      en: { title: "Model rocketry handbook", description: "Sample text. How a model rocket flies, from motor classes to stability, written for new members.", file: file("model-rocketry-handbook-en.pdf", PDF, 2480.6) },
      tr: { title: "Model roketçilik el kitabı", description: "Örnek metin. Motor sınıflarından stabiliteye, bir model roketin nasıl uçtuğunu yeni üyeler için anlatır.", file: file("model-roketcilik-el-kitabi-tr.pdf", PDF, 2512.3) } }),
    // English only: reaches /tr through the fallback, marked as English.
    ...doc("mockresource02aaaaaaaaaa", {}, {
      en: { title: "OpenRocket simulation guide", description: "Sample text. Setting up a first simulation and reading its stability and altitude plots.", file: file("openrocket-simulation-guide.pdf", PDF, 884) } }),
    // Turkish only: never appears on /en.
    ...doc("mockresource03aaaaaaaaaa", {}, {
      tr: { title: "Atölye güvenlik kuralları", description: "Örnek metin. Atölyede çalışmadan önce her üyenin okuduğu kurallar.", file: file("atolye-guvenlik-kurallari.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", 96.4) } }),
  ];

  return {
    collections: {
      "stellar-talks": stellarTalks, "nebula-nights": nebulaNights, "schedule-events": scheduleEvents,
      "galactic-summits": [...galacticSummits, ...nextSummit], announcements, people, "platform-projects": platformProjects, resources, sponsors,
    },
    singles: { "project-platform": projectPlatform },
  };
}

const NOT_FOUND = { data: null, error: { status: 404, name: "NotFoundError", message: "Not Found", details: {} } };
const positive = (value, fallback) => (Number.isInteger(Number(value)) && Number(value) > 0 ? Number(value) : fallback);

/** `[status, body]` for one GET. A string body is an SVG; anything else is JSON. */
function respond(url, origin) {
  const image = svg(url.pathname);
  if (image) return [200, image];
  const name = /^\/api\/([a-z0-9-]+)\/?$/.exec(url.pathname)?.[1];
  if (!name) return [404, NOT_FOUND];
  const { collections, singles } = content(origin, Date.now());
  const locale = url.searchParams.get("locale") ?? "en";
  if (singles[name]) {
    const row = singles[name].find((entry) => entry.locale === locale);
    return row ? [200, { data: row, meta: {} }] : [404, NOT_FOUND];
  }
  // An unknown name is served as an empty collection, never an error.
  const rows = (collections[name] ?? []).filter((row) => row.locale === locale || row.locale === null)
    .sort((a, b) => (a.documentId < b.documentId ? -1 : a.documentId > b.documentId ? 1 : 0));
  const page = positive(url.searchParams.get("pagination[page]"), 1);
  const pageSize = positive(url.searchParams.get("pagination[pageSize]"), 25);
  return [200, {
    data: rows.slice((page - 1) * pageSize, page * pageSize),
    meta: { pagination: { page, pageSize, pageCount: Math.ceil(rows.length / pageSize), total: rows.length } },
  }];
}

createServer((request, response) => {
  let status = 500;
  let body = { data: null, error: { status: 500, name: "InternalServerError", message: "mock-cms failed; see its log", details: {} } };
  try {
    const origin = `http://${request.headers.host ?? `127.0.0.1:${PORT}`}`;
    const url = new URL(request.url ?? "/", origin);
    [status, body] = ["GET", "HEAD"].includes(request.method ?? "")
      ? respond(url, origin)
      : [405, { data: null, error: { status: 405, name: "MethodNotAllowedError", message: "The mock CMS is read-only", details: {} } }];
  } catch (error) {
    console.error(error);
  }
  const text = typeof body === "string" ? body : JSON.stringify(body);
  response.writeHead(status, {
    "Content-Type": typeof body === "string" ? "image/svg+xml; charset=utf-8" : "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(text), "Cache-Control": "no-store",
  });
  response.end(request.method === "HEAD" ? undefined : text);
  console.log(`${new Date().toISOString()} ${request.method} ${request.url} -> ${status}`);
}).listen(PORT, "127.0.0.1", () => {
  console.log(`Mock CMS (development only) on http://127.0.0.1:${PORT}. Run the site with STRAPI_URL=http://127.0.0.1:${PORT}`);
});
