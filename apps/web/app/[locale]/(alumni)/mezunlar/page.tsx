import { PeoplePage, peopleMetadata, peopleParams, type PeoplePageProps } from "@/components/people/page";

export const dynamic = "error";
export const dynamicParams = false;
export const revalidate = false;
export function generateStaticParams({ params }: { params: { locale: string } }) {
  return peopleParams(params.locale, "tr");
}
export function generateMetadata({ params }: PeoplePageProps) {
  return peopleMetadata(params, "tr", "alumni");
}
export default function Page({ params }: PeoplePageProps) {
  return <PeoplePage locale="tr" params={params} section="alumni" />;
}
