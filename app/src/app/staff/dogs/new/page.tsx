import { Suspense } from "react";
import { DogEditor } from "@/components/DogEditor";

export default function AddDogPage() {
  return (
    <Suspense fallback={<p className="p-4 text-muted">Loading…</p>}>
      <DogEditor />
    </Suspense>
  );
}
