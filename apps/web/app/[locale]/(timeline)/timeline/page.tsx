import { TimelinePage, timelineMetadata, type TimelinePageProps } from "@/components/timeline/page";

import { TimelineSequence } from "../_signature/timeline-sequence";

export const dynamicParams = false;

export function generateMetadata({ params }: TimelinePageProps) {
  return timelineMetadata(params, "en");
}

export default function Page({ params }: TimelinePageProps) {
  return (
    <TimelineSequence hint="Scroll down to move into the past. The arrow keys and Tab work too.">
      <TimelinePage params={params} locale="en" />
    </TimelineSequence>
  );
}
