// One dog in the main list (mockup 3). The whole row links to the dog's profile (S2).
import Link from "next/link";
import { formatAgeShort, formatShortDate } from "@/lib/labels";
import type { FitLabel } from "@/lib/match";
import type { Dog } from "@/lib/types";

type Tag = { text: string; tone: "ok" | "unknown" | "plain" };

function tagsFor(dog: Dog, labels: FitLabel[]): Tag[] {
  const tags: Tag[] = [{ text: `${dog.energyLevel} energy`, tone: "ok" }];
  if (dog.catCompatibility === "Good with cats") tags.push({ text: "Good with cats", tone: "ok" });
  if (dog.catCompatibility === "Not good with cats") tags.push({ text: "Not good with cats", tone: "plain" });
  if (dog.childCompatibility === "Good with children") tags.push({ text: "Good with kids", tone: "ok" });
  if (dog.childCompatibility === "Not good with children") tags.push({ text: "Not good with kids", tone: "plain" });
  if (dog.spaceNeeds === "Fine in an apartment") tags.push({ text: "Apartment OK", tone: "ok" });
  if (dog.spaceNeeds === "Needs a house or yard") tags.push({ text: "Needs a house or yard", tone: "plain" });
  // S3-AC2 and AC7: Unknown details are labelled, not hidden.
  for (const label of labels) tags.push({ text: label, tone: "unknown" });
  return tags;
}

const toneClass = {
  ok: "bg-okbg text-ok",
  unknown: "bg-warnbg text-warn",
  plain: "bg-soft text-muted",
};

export function DogRow({ dog, labels }: { dog: Dog; labels: FitLabel[] }) {
  return (
    <li className="border-b border-line">
      <Link href={`/dogs/${dog.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-soft">
        <span
          aria-hidden
          className="flex h-14 w-14 flex-none items-center justify-center rounded-xl bg-[repeating-linear-gradient(45deg,#eef2f6,#eef2f6_6px,#e4eaf0_6px,#e4eaf0_12px)] font-bold text-muted"
        >
          {dog.name[0]}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-base font-bold">{dog.name}</span>
          <span className="block text-sm text-muted">
            {dog.breed} · {formatAgeShort(dog.ageYears)} · Updated {formatShortDate(dog.lastUpdated)}
          </span>
          <span className="mt-1.5 flex flex-wrap gap-1">
            {tagsFor(dog, labels).map((tag) => (
              <span key={tag.text} className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${toneClass[tag.tone]}`}>
                {tag.text}
              </span>
            ))}
          </span>
        </span>
        <span aria-hidden className="text-xl text-muted">›</span>
      </Link>
    </li>
  );
}
