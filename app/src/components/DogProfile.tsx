"use client";
// S2: a dog's profile. Shows the three fit details, each with its own label (AC1), never blank
// when Unknown (AC2), and the Last updated date (AC3).
import Link from "next/link";
import { useEffect, useState } from "react";
import { getDog } from "@/lib/dogStore";
import { describeDetail, formatAgeLong, formatDate } from "@/lib/labels";
import type { Dog } from "@/lib/types";
import { LoadError } from "./LoadError";

type State = { status: "loading" } | { status: "error" } | { status: "notFound" } | { status: "found"; dog: Dog };

export function DogProfile({ id }: { id: string }) {
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  // localStorage only exists in the browser, so the dog is read after the page appears.
  useEffect(() => {
    try {
      const dog = getDog(id);
      setState(dog ? { status: "found", dog } : { status: "notFound" });
    } catch {
      setState({ status: "error" });
    }
  }, [id, attempt]);

  return (
    <>
      <header className="bg-accent px-4 pb-3.5 pt-4 text-white">
        <Link href="/" className="text-sm font-semibold opacity-90">
          ← All dogs
        </Link>
      </header>
      <main className="flex-1 px-4 py-5">
        {state.status === "loading" && <p className="text-muted">Loading…</p>}
        {state.status === "error" && <LoadError onRetry={() => setAttempt((n) => n + 1)} />}
        {state.status === "notFound" && <p>We couldn&apos;t find that dog. It may have been removed.</p>}
        {state.status === "found" && <ProfileDetails dog={state.dog} />}
      </main>
    </>
  );
}

function ProfileDetails({ dog }: { dog: Dog }) {
  const facts = [
    { label: "Energy level", value: dog.energyLevel },
    { label: "Cats", value: describeDetail(dog.catCompatibility) },
    { label: "Space", value: describeDetail(dog.spaceNeeds) },
  ];
  return (
    <article>
      <div
        aria-hidden
        className="mb-4 flex h-44 items-center justify-center rounded-xl bg-[repeating-linear-gradient(45deg,#eef2f6,#eef2f6_12px,#e4eaf0_12px,#e4eaf0_24px)] text-4xl font-bold text-muted"
      >
        {dog.name[0]}
      </div>
      <h1 className="text-2xl font-bold">{dog.name}</h1>
      <p className="text-muted">
        {[dog.breed, formatAgeLong(dog.ageYears), dog.sex].filter(Boolean).join(" · ")}
      </p>
      <dl className="my-4">
        {facts.map((fact) => (
          <div key={fact.label} className="flex justify-between gap-4 border-b border-line py-2.5">
            <dt className="text-muted">{fact.label}</dt>
            <dd className="text-right font-medium">{fact.value}</dd>
          </div>
        ))}
      </dl>
      <p className="text-sm text-muted">Last updated {formatDate(dog.lastUpdated)}</p>
    </article>
  );
}
