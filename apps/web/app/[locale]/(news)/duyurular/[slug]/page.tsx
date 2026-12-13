import { NewsDetailPage, newsDetailMetadata, newsDetailParams, type NewsDetailPageProps } from "@/components/news/page";

export const dynamic = "error";
// An announcement published after the last deploy is built on its first visit and then
// served statically like the rest. An unknown slug is still a 404. See app/[locale]/layout.tsx.
export const dynamicParams = true;
export const revalidate = false;
export function generateStaticParams({ params }: { params: { locale: string } }) {
  return newsDetailParams(params.locale, "tr");
}
export function generateMetadata({ params }: NewsDetailPageProps) {
  return newsDetailMetadata(params, "tr");
}
export default function Page({ params }: NewsDetailPageProps) {
  return <NewsDetailPage params={params} locale="tr" />;
}
