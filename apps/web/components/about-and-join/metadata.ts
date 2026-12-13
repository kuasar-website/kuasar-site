import type { Metadata } from "next";

import { sectionAlternates } from "@/lib/i18n/metadata";
import type { Locale, SectionKey } from "@/lib/i18n/segments";

type PageKind = Extract<SectionKey, "about" | "join">;

const METADATA_COPY: Readonly<
  Record<PageKind, Record<Locale, { title: string; description: string }>>
> = {
  about: {
    en: {
      title: "About KUASAR",
      description:
        "Who KUASAR is: Koç University's student rocketry community, its story since 2022, and how it works.",
    },
    tr: {
      title: "KUASAR Hakkında",
      description:
        "KUASAR kimdir: Koç Üniversitesi'nin öğrenci roket topluluğu, 2022'den bugüne hikâyesi ve çalışma biçimi.",
    },
  },
  join: {
    en: {
      title: "Join KUASAR",
      description:
        "See KUASAR's teams and units, and apply through the club's Join Us form.",
    },
    tr: {
      title: "KUASAR'a Katıl",
      description:
        "KUASAR'ın takımlarını ve birimlerini tanıyın, kulübün Bize Katıl formundan başvurun.",
    },
  },
};

export function pageMetadata(kind: PageKind, locale: Locale): Metadata {
  const copy = METADATA_COPY[kind][locale];

  return {
    title: `${copy.title} | KUASAR`,
    description: copy.description,
    alternates: sectionAlternates(kind, locale),
  };
}
