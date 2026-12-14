import { TimelinePage, timelineMetadata, type TimelinePageProps } from "@/components/timeline/page";

import { TimelineSequence } from "../_signature/timeline-sequence";

export const dynamicParams = false;

export function generateMetadata({ params }: TimelinePageProps) {
  return timelineMetadata(params, "tr");
}

export default function Page({ params }: TimelinePageProps) {
  return (
    <TimelineSequence hint="Geçmişe gitmek için aşağı kaydırın. Ok tuşları ve Tab tuşu da çalışır.">
      <TimelinePage params={params} locale="tr" />
    </TimelineSequence>
  );
}
