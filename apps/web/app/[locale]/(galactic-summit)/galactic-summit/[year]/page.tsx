import { SummitYearPage, summitYearMetadata, summitYearParams, type SummitYearPageProps } from "@/components/summit/page";

export const dynamic = "error";
// A year published after the last deploy is built on its first visit and then served
// statically like the rest. This is the one segment that allows it; see app/[locale]/layout.tsx.
export const dynamicParams = true;
export const revalidate = false;
export function generateStaticParams({ params }: { params: { locale: string } }) {
  return summitYearParams(params.locale);
}
export function generateMetadata({ params }: SummitYearPageProps) {
  return summitYearMetadata(params);
}
export default function Page({ params }: SummitYearPageProps) {
  return <SummitYearPage params={params} />;
}
