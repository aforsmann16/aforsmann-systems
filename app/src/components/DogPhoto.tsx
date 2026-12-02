"use client";
// A photo of the dog's breed on its profile (Lab 6, Part E), from our own /api/dog-photo route.
// While it loads, or if it fails, the striped placeholder with the dog's initial is shown, and a
// failure gets a short message. The rest of the profile works either way.
import { useEffect, useState } from "react";
import { PHOTO_PROBLEM_MESSAGES, type DogPhotoProblem, type DogPhotoResponse } from "@/lib/dogPhoto";

type Photo =
  | { status: "loading" }
  | { status: "ok"; imageUrl: string; exactBreed: boolean }
  | { status: "failed"; problem: DogPhotoProblem };

export function DogPhoto({ name, breed }: { name: string; breed: string }) {
  // Each result remembers which breed it's for, so a new dog never shows the last dog's photo.
  const [result, setResult] = useState<{ breed: string; photo: Photo } | null>(null);
  const photo: Photo = result?.breed === breed ? result.photo : { status: "loading" };

  useEffect(() => {
    let cancelled = false;
    const show = (p: Photo) => {
      if (!cancelled) setResult({ breed, photo: p });
    };
    // Lets you try the failures from the profile page too: /dogs/<id>?simulate=slow (dev only).
    const simulate = new URLSearchParams(window.location.search).get("simulate");
    const query = new URLSearchParams({ breed, ...(simulate ? { simulate } : {}) });
    fetch(`/api/dog-photo?${query}`)
      .then((response) => response.json() as Promise<DogPhotoResponse>)
      .then((body) =>
        show("error" in body ? { status: "failed", problem: body.error } : { status: "ok", ...body }),
      )
      .catch(() => show({ status: "failed", problem: "down" }));
    return () => {
      cancelled = true;
    };
  }, [breed]);

  return (
    <figure className="mb-4">
      {photo.status === "ok" ? (
        // A plain <img>: the photo is from Dog CEO's image server, and Next's <Image> would need
        // extra setup to allow that address. Size is fixed by the box, so the page doesn't jump.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photo.imageUrl}
          alt={photo.exactBreed ? `A ${breed}, like ${name}` : `A dog (not ${name})`}
          className="h-44 w-full rounded-xl object-cover"
        />
      ) : (
        <div
          aria-hidden
          className="flex h-44 items-center justify-center rounded-xl bg-[repeating-linear-gradient(45deg,#eef2f6,#eef2f6_12px,#e4eaf0_12px,#e4eaf0_24px)] text-4xl font-bold text-muted"
        >
          {name[0]}
        </div>
      )}
      <figcaption className="mt-1 text-xs text-muted">
        {photo.status === "loading" && "Loading a photo…"}
        {photo.status === "ok" &&
          (photo.exactBreed
            ? `A photo of the breed, not ${name}. Source: Dog CEO.`
            : `No photos of this breed, so here's another dog. Source: Dog CEO.`)}
        {photo.status === "failed" && (
          <span role="status">{PHOTO_PROBLEM_MESSAGES[photo.problem]} The rest of the profile still works.</span>
        )}
      </figcaption>
    </figure>
  );
}
