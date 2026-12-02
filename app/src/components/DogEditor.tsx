"use client";
// S1: add a dog (no id) or edit one (with id). Staff only (S1-AC4): the signed-in user's profile
// must say role = 'staff'. RLS (architecture/policies.sql) also checks every save in the database.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useState } from "react";
import { browser } from "react-dom";
import { insertDog, updateDog } from "@/lib/db";
import type { DogInput } from "@/lib/dogStore";
import { useProfile } from "@/lib/profile";
import { notifyDogsChanged, useDogs } from "@/lib/useDogs";
import { draftFromDog, EMPTY_DRAFT } from "@/lib/validateDog";
import { DogForm } from "./DogForm";
import { LoadError } from "./LoadError";
import { SignInPrompt } from "./SignInPrompt";

export function DogEditor({ id }: { id?: string }) {
  // The sign-in session lives in this browser, so this screen renders only in the browser.
  use(browser("The sign-in session is saved in this browser."));
  const router = useRouter();
  const { profile, loading: profileLoading, userId } = useProfile();
  const { load, retry, signedOut } = useDogs();
  const [saveFailed, setSaveFailed] = useState(false);
  // Next.js keeps this page alive (hidden) after we leave. Bumping `visit` on leaving gives the
  // form a fresh start next time, instead of showing what was typed before.
  const [visit, setVisit] = useState(0);

  const existing = id && load.status === "loaded" ? load.dogs.find((d) => d.id === id) : undefined;
  const backHref = id ? `/dogs/${id}` : "/";

  function leave(href: string) {
    setVisit((n) => n + 1);
    setSaveFailed(false);
    router.push(href);
  }

  async function save(input: DogInput) {
    setSaveFailed(false);
    try {
      // The database sets Last updated to now on every save (S1-AC3).
      const saved = id
        ? await updateDog(id, input)
        : await insertDog(input, { userId: userId!, shelterId: profile!.shelterId! });
      notifyDogsChanged();
      // New dog: to the list, where it now shows (S1-AC1). Edited dog: to its profile.
      leave(id ? `/dogs/${saved.id}` : "/");
    } catch {
      setSaveFailed(true);
    }
  }

  let body: React.ReactNode;
  if (signedOut) {
    body = <SignInPrompt />;
  } else if (profileLoading) {
    body = <p className="p-4 text-muted">Loading…</p>;
  } else if (profile?.role !== "staff" || !profile.shelterId || !userId) {
    body = (
      <p className="px-4 py-8">
        Only shelter staff can add or edit dogs. Sign in with a staff account to continue.
      </p>
    );
  } else if (id && load.status === "loading") {
    body = <p className="p-4 text-muted">Loading…</p>;
  } else if (id && load.status === "error") {
    body = <LoadError onRetry={retry} />;
  } else if (id && !existing) {
    body = <p className="px-4 py-8">We couldn&apos;t find that dog. It may have been removed.</p>;
  } else {
    body = (
      <>
        {saveFailed && (
          <p role="alert" className="mx-4 mt-4 rounded-xl bg-[#fdecec] px-4 py-3 text-sm text-no">
            We couldn&apos;t save the dog. Check your connection and try again. You can only edit
            dogs you added.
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
