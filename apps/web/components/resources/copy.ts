import type { Locale } from "../../lib/i18n/segments";

/** Every fixed string on the Resources page. Editors control each resource's title, description and file. */
export type ResourcesCopy = {
  readonly heading: string;
  /** The small label above the heading. */
  readonly kicker: string;
  readonly intro: string;
  readonly empty: string;
  readonly download: string;
  readonly downloadName: (title: string, format: string) => string;
  /** Shown on a resource whose file is not in the page's language. */
  readonly inEnglish: string;
};

export const RESOURCES_COPY: Readonly<Record<Locale, ResourcesCopy>> = {
  en: {
    heading: "Resources",
    kicker: "Documents and training",
    intro: "Guides, training material and documents from the team, free to download.",
    empty: "No resources have been published yet.",
    download: "Download",
    downloadName: (title, format) => `Download ${title} (${format}, opens in a new tab)`,
    inEnglish: "English",
  },
  tr: {
    heading: "Kaynaklar",
    kicker: "Belgeler ve eğitimler",
    intro: "Takımın hazırladığı rehberler, eğitim materyalleri ve belgeler; hepsi indirilebilir.",
    empty: "Henüz yayımlanmış kaynak yok.",
    download: "İndir",
    downloadName: (title, format) => `${title} dosyasını indir (${format}, yeni sekmede açılır)`,
    inEnglish: "İngilizce",
  },
};
