import type { Locale } from "../../lib/i18n/segments";

/**
 * Every fixed Galactic Summit string. The strings from `brand` to `contact` and `empty`
 * are verbatim from the "Bilingual interface copy" requirement in
 * openspec/changes/galactic-summit/specs (approved in bilingual review, 2026-10-01).
 * `sponsors` to `allEditions` were added by the December 2026 redesign and have not had
 * that review; `intro` is adapted from the team's own Schedule entry for the Summit.
 * Brand names stay English in
 * both locales and are rendered with lang="en" by the components. Change
 * wording here only.
 */
export type SummitCopy = {
  brand: string;
  dateLabel: string;
  locationLabel: string;
  noDate: string;
  upcoming: string;
  live: string;
  register: string;
  registerName: (year: number) => string;
  registrationSoon: string;
  partner: string;
  partnerName: string;
  programme: string;
  speakers: string;
  photos: string;
  contact: string;
  sponsors: string;
  sponsorsNote: string;
  kicker: string;
  intro: string;
  editions: string;
  allEditions: string;
  empty: string;
};

export const SUMMIT_COPY: Readonly<Record<Locale, SummitCopy>> = {
  en: {
    brand: "Galactic Summit",
    dateLabel: "Date",
    locationLabel: "Location",
    noDate: "Date to be announced",
    upcoming: "Upcoming",
    live: "Live",
    register: "Register",
    registerName: (year) => `Register for Galactic Summit ${year} (opens in a new tab)`,
    registrationSoon: "Registration opens soon",
    partner: "Become a Partner (PDF)",
    partnerName: "Become a Partner: sponsorship file (PDF, opens in a new tab)",
    programme: "Programme",
    speakers: "Speakers",
    photos: "Photos",
    contact: "Contact",
    sponsors: "Sponsors",
    sponsorsNote: "Sponsor logos will appear here once each sponsor has approved their use.",
    kicker: "Space and aviation summit",
    intro: "Koç University's space and aviation summit. For one day, students, academics and people from the industry meet over talks, panels and interactive sessions.",
    editions: "Editions",
    allEditions: "All editions",
    empty: "Details of the next Galactic Summit will be announced soon.",
  },
  tr: {
    brand: "Galactic Summit",
    dateLabel: "Tarih",
    locationLabel: "Yer",
    noDate: "Tarih yakında açıklanacak",
    upcoming: "Yaklaşan",
    live: "Şimdi",
    register: "Kayıt ol",
    registerName: (year) => `Galactic Summit ${year} için kayıt ol (yeni sekmede açılır)`,
    registrationSoon: "Kayıtlar yakında",
    partner: "İş ortağımız olun (PDF)",
    partnerName: "İş ortağımız olun: sponsorluk dosyası (PDF, yeni sekmede açılır)",
    programme: "Program",
    speakers: "Konuşmacılar",
    photos: "Fotoğraflar",
    contact: "İletişim",
    sponsors: "Sponsorlar",
    sponsorsNote: "Sponsor logoları, her sponsorun kullanım onayı alındıktan sonra burada yer alacak.",
    kicker: "Uzay ve havacılık zirvesi",
    intro: "Koç Üniversitesi'nin uzay ve havacılık zirvesi. Öğrenciler, akademisyenler ve sektörden isimler bir gün boyunca söyleşilerde, panellerde ve interaktif oturumlarda buluşuyor.",
    editions: "Zirveler",
    allEditions: "Tüm zirveler",
    empty: "Bir sonraki Galactic Summit'in ayrıntıları yakında duyurulacak.",
  },
};
