import { Suspense } from "react";
import { DogListScreen } from "@/components/DogListScreen";

// DogListScreen reads the URL (?fail=1), which Next.js 16 requires inside <Suspense>.
export default function HomePage() {
  return (
    <Suspense fallback={<p className="p-4 text-muted">Loading dogs…</p>}>
      <DogListScreen />
    </Suspense>
  );
}
