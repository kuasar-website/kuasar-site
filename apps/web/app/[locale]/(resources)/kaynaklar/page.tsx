import {
  ResourcesPage,
  resourcesMetadata,
  resourcesParams,
  type ResourcesPageProps,
} from "@/components/resources/page";

export const dynamic = "error";
export const dynamicParams = false;
export const revalidate = false;
export function generateStaticParams({ params }: { params: { locale: string } }) {
  return resourcesParams(params.locale, "tr");
}
export function generateMetadata({ params }: ResourcesPageProps) {
  return resourcesMetadata(params, "tr");
}
export default function Page({ params }: ResourcesPageProps) {
  return <ResourcesPage params={params} locale="tr" />;
}
