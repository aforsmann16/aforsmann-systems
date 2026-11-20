"use client";
// S1: add a dog (no id) or edit one (with id). Staff only (S1-AC4, v1 Staff mode).
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useState } from "react";
import { browser } from "react-dom";
import { DOGS_KEY, parseDogs, saveDog, type DogInput } from "@/lib/dogStore";
import { useStaffMode } from "@/lib/staffMode";
import { useStoredText } from "@/lib/storage";
import type { Dog } from "@/lib/types";
import { draftFromDog, EMPTY_DRAFT } from "@/lib/validateDog";
import { DogForm } from "./DogForm";
import { LoadError } from "./LoadError";

export function DogEditor({ id }: { id?: string }) {
  // Dogs live in this browser's localStorage, so this screen renders only in the browser.
  use(browser("Dogs are saved in this browser's localStorage."));
  const router = useRouter();
  const staff = useStaffMode();
  const rawDogs = useStoredText(DOGS_KEY);
  const [, setAttempt] = useState(0);
  const [saveFailed, setSaveFailed] = useState(false);
  // Next.js keeps this page alive (hidden) after we leave. Bumping `visit` on leaving gives the
  // form a fresh start next time, instead of showing what was typed before.
  const [visit, setVisit] = useState(0);

  let dogs: Dog[] | null;
  try {
    dogs = parseDogs(rawDogs);
  } catch {
    dogs = null;
  }
  const existing = id ? dogs?.find((d) => d.id === id) : undefined;
  const backHref = id ? `/dogs/${id}` : "/";

  function leave(href: string) {
    setVisit((n) => n + 1);
    setSaveFailed(false);
    router.push(href);
  }

  function save(input: DogInput) {
    try {
      const saved = saveDog({ ...input, id }); // sets Last updated to today (S1-AC3)
      // New dog: to the list, where it now shows (S1-AC1). Edited dog: to its profile.
      leave(id ? `/dogs/${saved.id}` : "/");
    } catch {
      setSaveFailed(true);
    }
  }

  let body: React.ReactNode;
  if (!staff) {
    body = (
      <p className="px-4 py-8">
        Only shelter staff can add or edit dogs. Turn on <strong>Staff mode</strong> at the bottom of
        the page to continue.
      </p>
    );
  } else if (dogs === null) {
    body = <LoadError onRetry={() => setAttempt((n) => n + 1)} />;
  } else if (id && !existing) {
    body = <p className="px-4 py-8">We couldn&apos;t find that dog. It may have been removed.</p>;
  } else {
    body = (
      <>
        {saveFailed && (
          <p role="alert" className="mx-4 mt-4 rounded-xl bg-[#fdecec] px-4 py-3 text-sm text-no">
            We couldn&apos;t save the dog. Check that this browser allows saving data, then try again.
          </p>
        )}
        <DogForm
          key={visit}
          initial={existing ? draftFromDog(existing) : EMPTY_DRAFT}
          submitLabel={id ? "Save changes" : "Add dog"}
          onSave={save}
          onCancel={() => leave(backHref)}
        />
      </>
    );
  }

  return (
    <>
      <header className="bg-accent px-4 pb-3.5 pt-4 text-white">
        <Link href={backHref} className="text-sm font-semibold opacity-90">
          ← Cancel
        </Link>
        <h1 className="mt-1 text-lg font-bold">{existing ? `Edit ${existing.name}` : "Add a dog"}</h1>
      </header>
      <main className="flex-1">{body}</main>
    </>
  );
}
