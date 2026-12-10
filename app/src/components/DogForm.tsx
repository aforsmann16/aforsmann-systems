"use client";
// S1: the add / edit dog form. The four fit fields are required choices with no default, so
// staff must pick one (Unknown included) before the dog can be saved (S1-AC1, AC2).
import { useState } from "react";
import type { DogInput } from "@/lib/dogStore";
import { CAT_COMPATIBILITY, CHILD_COMPATIBILITY, ENERGY_LEVELS, SEXES, SPACE_NEEDS } from "@/lib/types";
import { validateDog, type DogDraft } from "@/lib/validateDog";
import { CatSuggester } from "./CatSuggester";

type Props = {
  initial: DogDraft;
  submitLabel: string;
  onSave: (dog: DogInput) => void;
  onCancel: () => void;
};

export function DogForm({ initial, submitLabel, onSave, onCancel }: Props) {
  const [draft, setDraft] = useState(initial);
  const [errors, setErrors] = useState<string[]>([]);
  const set = (field: keyof DogDraft) => (value: string) => setDraft((d) => ({ ...d, [field]: value }));

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const result = validateDog(draft);
    if (!result.ok) {
      setErrors(result.errors); // S1-AC2: nothing is saved
      return;
    }
    setErrors([]);
    onSave(result.dog);
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5 px-4 py-5">
      {errors.length > 0 && (
        <div role="alert" className="rounded-xl border border-no bg-[#fdecec] px-4 py-3 text-sm text-no">
          <ul className="list-disc pl-4">
            {errors.map((e) => <li key={e}>{e}</li>)}
          </ul>
        </div>
      )}

      <TextField label="Name" value={draft.name} onChange={set("name")} />
      <TextField label="Breed" hint="For example, Beagle mix" value={draft.breed} onChange={set("breed")} />
      <TextField label="Age in years" type="number" value={draft.ageYears} onChange={set("ageYears")} />
      <ChoiceGroup legend="Sex" name="sex" options={SEXES} value={draft.sex} onChange={set("sex")} />

      <div className="rounded-xl bg-soft px-3 py-3">
        <p className="mb-3 text-sm text-muted">
          Fosters filter on these four. Pick <strong>Unknown</strong> if you&apos;re not sure.
        </p>
        <div className="flex flex-col gap-4">
          <ChoiceGroup legend="Energy level" name="energyLevel" options={ENERGY_LEVELS}
            value={draft.energyLevel} onChange={set("energyLevel")} />
          <ChoiceGroup legend="Cat compatibility" name="catCompatibility" options={CAT_COMPATIBILITY}
            value={draft.catCompatibility} onChange={set("catCompatibility")} />
          {/* Lab 8: the AI suggestion only pre-fills the field above; staff still pick and save. */}
          <CatSuggester onSuggest={set("catCompatibility")} />
          <ChoiceGroup legend="Child compatibility" name="childCompatibility" options={CHILD_COMPATIBILITY}
            value={draft.childCompatibility} onChange={set("childCompatibility")} />
          <ChoiceGroup legend="Space needs" name="spaceNeeds" options={SPACE_NEEDS}
            value={draft.spaceNeeds} onChange={set("spaceNeeds")} />
        </div>
      </div>

      <div className="flex gap-2.5">
        <button type="button" onClick={onCancel}
          className="flex-1 rounded-xl border-2 border-line px-4 py-3 font-semibold">
          Cancel
        </button>
        <button type="submit" className="flex-1 rounded-xl bg-accent px-4 py-3 font-semibold text-white">
          {submitLabel}
        </button>
      </div>
    </form>
  );
}

function TextField({ label, hint, value, onChange, type = "text" }: {
  label: string; hint?: string; value: string; onChange: (v: string) => void; type?: string;
}) {
  return (
    <label className="flex flex-col gap-1 text-sm font-semibold">
      {label}
      {hint && <span className="font-normal text-muted">{hint}</span>}
      <input
        type={type}
        min={type === "number" ? 0 : undefined}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-lg border border-line px-3 py-2 text-base font-normal"
      />
    </label>
  );
}

function ChoiceGroup({ legend, name, options, value, onChange }: {
  legend: string; name: string; options: readonly string[]; value: string; onChange: (v: string) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold">{legend}</legend>
      <div className="flex flex-wrap gap-1.5">
        {options.map((option) => (
          <label
            key={option}
            className="cursor-pointer rounded-full border border-line bg-white px-3 py-1.5 text-sm has-checked:border-accent has-checked:bg-accent has-checked:text-white"
          >
            <input
              type="radio"
              name={name}
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
              className="sr-only"
            />
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
