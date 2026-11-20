// "Why N dogs are hidden" (mockup 3, S3-AC11): each hidden dog with the answer(s) that hid it,
// so fosters can trust the filter (design/decision.md, I1-cost).
import Link from "next/link";
import { formatAgeShort } from "@/lib/labels";
import type { HiddenDog } from "@/lib/match";

export function HiddenDogs({ hidden, open = false }: { hidden: HiddenDog[]; open?: boolean }) {
  if (hidden.length === 0) return null;
  const title = hidden.length === 1 ? "Why 1 dog is hidden" : `Why ${hidden.length} dogs are hidden`;

  return (
    <details open={open} className="mx-4 mb-4 mt-2 rounded-xl border border-dashed border-line px-3.5 py-2.5">
      <summary className="cursor-pointer text-sm font-semibold text-accent">{title}</summary>
      <ul aria-label="Hidden dogs" className="mt-2.5">
        {hidden.map(({ dog, reasons }) => (
          <li key={dog.id} className="border-t border-line py-2 text-sm">
            <Link href={`/dogs/${dog.id}`} className="block font-bold">
              {dog.name}
            </Link>
            <span className="text-muted">
              {dog.breed} · {formatAgeShort(dog.ageYears)}
            </span>
            <ul>
              {reasons.map((r) => (
                <li key={r.detail} className="text-no">
                  {r.detail} <span className="text-muted">({r.answer})</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </details>
  );
}
