import { Suspense } from "react";
import { DogEditor } from "@/components/DogEditor";

// The dog's id comes from the URL, so it's read inside <Suspense> (Next.js 16 requires this).
export default function EditDogPage({ params }: PageProps<"/staff/dogs/[id]/edit">) {
  return (
    <Suspense fallback={<p className="p-4 text-muted">Loading…</p>}>
      <EditorForId params={params} />
    </Suspense>
  );
}

async function EditorForId({ params }: Pick<PageProps<"/staff/dogs/[id]/edit">, "params">) {
  const { id } = await params;
  return <DogEditor id={id} />;
}
