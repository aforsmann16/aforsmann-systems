"use client";
// The main screen (mockup 3). Its states follow design/flow.md.
import { useSearchParams } from "next/navigation";
import { use, useState } from "react";
import { browser } from "react-dom";
import { tryLoadDogs, type DogsLoad } from "@/lib/listState";
import { newestFirst } from "@/lib/match";
import { DogRow } from "./DogRow";
import { LoadError } from "./LoadError";

export function DogListScreen() {
  // Dogs live in this browser's localStorage, which the server can't see. This renders the
  // screen only in the browser; the server sends the <Suspense> "Loading dogs…" text instead.
  use(browser("Dogs are saved in this browser's localStorage."));

  // ?fail=1 makes the first load fail on purpose, to show the error state (S3-AC12).
  const simulateFailure = useSearchParams().get("fail") === "1";
  const [load, setLoad] = useState<DogsLoad>(() => tryLoadDogs(simulateFailure));

  return (
    <>
      <header className="bg-accent px-4 pb-3.5 pt-4 text-white">
        <h1 className="text-lg font-bold">Dogs that fit your home</h1>
        <p className="text-sm opacity-85">Pine Hollow Animal Shelter</p>
      </header>
      <main className="flex-1">
        {load.status === "error" && <LoadError onRetry={() => setLoad(tryLoadDogs())} />}
        {load.status === "loaded" && load.dogs.length === 0 && <NoDogs />}
        {load.status === "loaded" && load.dogs.length > 0 && (
          <ul aria-label="Dogs">
            {newestFirst(load.dogs).map((dog) => (
              <DogRow key={dog.id} dog={dog} labels={[]} />
            ))}
          </ul>
        )}
      </main>
    </>
  );
}

// S3-AC13: different from "No dogs match your home" on purpose. Changing answers won't help here.
function NoDogs() {
  return (
    <p role="status" className="px-4 py-10 text-center">
      No dogs need a foster right now. Check back soon.
    </p>
  );
}
