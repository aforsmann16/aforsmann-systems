"use client";
// S2: a dog's profile. Shows the four fit details, each with its own label (AC1), never blank
// when Unknown (AC2), and the Last updated date (AC3).
import Link from "next/link";
import { use, useState } from "react";
import { browser } from "react-dom";
import { DOGS_KEY, parseDogs } from "@/lib/dogStore";
import { describeDetail, formatAgeLong, formatDate } from "@/lib/labels";
import { useStaffMode } from "@/lib/staffMode";
import { useStoredText } from "@/lib/storage";
import type { Dog } from "@/lib/types";
import { LoadError } from "./LoadError";

type State = { status: "error" } | { status: "notFound" } | { status: "found"; dog: Dog };

function findDog(raw: string | null, id: string): State {
  try {
    const dog = parseDogs(raw).find((d) => d.id === id);
    return dog ? { status: "found", dog } : { status: "notFound" };
  } catch {
    return { status: "error" };
  }
}

export function DogProfile({ id }: { id: string }) {
  // Dogs live in this browser's localStorage, so this screen renders only in the browser.
  use(browser("Dogs are saved in this browser's localStorage."));
  // Always the latest saved dog, e.g. right after staff edit it (S1-AC3 date shows at once).
  const state = findDog(useStoredText(DOGS_KEY), id);
  const [, setAttempt] = useState(0); // Try again re-reads storage
  const staff = useStaffMode(); // S1-AC4: edit control only for staff

  return (
    <>
      <header className="flex items-center justify-between bg-accent px-4 pb-3.5 pt-4 text-white">
        <Link href="/" className="text-sm font-semibold opacity-90">
          ← All dogs
        </Link>
        {staff && state.status === "found" && (
          <Link
            href={`/staff/dogs/${id}/edit`}
            className="rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-accent"
          >
            Edit dog
          </Link>
        )}
      </header>
      <main className="flex-1 px-4 py-5">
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
    { label: "Children", value: describeDetail(dog.childCompatibility) },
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
