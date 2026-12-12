import { ActionLink } from "../ui/action-link";
import { sectionPath, type Locale } from "../../lib/i18n/segments";
import { Hero } from "./hero";

type HomeHeroProps = {
  locale: Locale;
  /** Approved Connect Us form/PDF supplied by home composition; never a placeholder. */
  sponsorHref: string;
};

export function HomeHero({ locale, sponsorHref }: HomeHeroProps) {
  if (!sponsorHref.startsWith("https://") && !/^\/(?!\/)/.test(sponsorHref)) {
    throw new Error("HomeHero requires an approved HTTPS or root-relative sponsor destination");
  }
  return <Hero locale={locale}
    primaryAction={<ActionLink variant="primary" href={sectionPath("missions", locale)}>
      {locale === "tr" ? "Görevleri keşfet" : "Explore missions"}
    </ActionLink>}
    secondaryAction={<ActionLink variant="secondary" href={sponsorHref}>
      {locale === "tr" ? "Destekçimiz olun" : "Become a partner"}
    </ActionLink>} />;
}
