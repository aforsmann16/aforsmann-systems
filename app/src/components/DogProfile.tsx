"use client";
// S2: a dog's profile. Shows the four fit details, each with its own label (AC1), never blank
// when Unknown (AC2), and the Last updated date (AC3).
import Link from "next/link";
import { use } from "react";
import { browser } from "react-dom";
import { describeDetail, formatAgeLong, formatDate } from "@/lib/labels";
import { useProfile } from "@/lib/profile";
import type { Dog } from "@/lib/types";
import { useDogs } from "@/lib/useDogs";
import { LoadError } from "./LoadError";
import { SignInPrompt } from "./SignInPrompt";

export function DogProfile({ id }: { id: string }) {
  // The sign-in session lives in this browser, so this screen renders only in the browser.
  use(browser("The sign-in session is saved in this browser."));
  // Reloads after staff edit a dog, so the new Last updated date shows at once (S1-AC3).
  const { load, retry, signedOut } = useDogs();
  const staff = useProfile().profile?.role === "staff"; // S1-AC4: edit control only for staff
  const dog = load.status === "loaded" ? load.dogs.find((d) => d.id === id) : undefined;

  let body: React.ReactNode;
  if (signedOut) body = <SignInPrompt />;
  else if (load.status === "loading") body = <p className="text-muted">Loading…</p>;
  else if (load.status === "error") body = <LoadError onRetry={retry} />;
  else if (!dog) body = <p>We couldn&apos;t find that dog. It may have been removed.</p>;
  else body = <ProfileDetails dog={dog} />;

  return (
    <>
      <header className="flex items-center justify-between bg-accent px-4 pb-3.5 pt-4 text-white">
        <Link href="/" className="text-sm font-semibold opacity-90">
          ← All dogs
        </Link>
        {staff && dog && (
          <Link
            href={`/staff/dogs/${id}/edit`}
            className="rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-accent"
          >
            Edit dog
          </Link>
        )}
      </header>
      <main className="flex-1 px-4 py-5">{body}</main>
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
