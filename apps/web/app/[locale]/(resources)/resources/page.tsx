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
  return resourcesParams(params.locale, "en");
}
export function generateMetadata({ params }: ResourcesPageProps) {
  return resourcesMetadata(params, "en");
}
export default function Page({ params }: ResourcesPageProps) {
  return <ResourcesPage params={params} locale="en" />;
}
