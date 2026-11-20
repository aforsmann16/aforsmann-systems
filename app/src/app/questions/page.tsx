import { Suspense } from "react";
import { QuestionsScreen } from "@/components/QuestionsScreen";

export default function QuestionsPage() {
  return (
    <Suspense fallback={<p className="p-4 text-muted">Loading…</p>}>
      <QuestionsScreen />
    </Suspense>
  );
}
