import { Suspense } from "react";
import { DogProfile } from "@/components/DogProfile";

// The dog's id comes from the URL, which is only known when someone visits. Reading it inside
// <Suspense> lets Next.js send the rest of the page straight away (Next.js 16 requires this).
export default function DogProfilePage({ params }: PageProps<"/dogs/[id]">) {
  return (
    <Suspense fallback={<p className="p-4 text-muted">Loading…</p>}>
      <ProfileForId params={params} />
    </Suspense>
  );
}

async function ProfileForId({ params }: Pick<PageProps<"/dogs/[id]">, "params">) {
  const { id } = await params;
  return <DogProfile id={id} />;
}
