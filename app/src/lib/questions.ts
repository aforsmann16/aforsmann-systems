// The home questions and their reasons for asking, from
// design/mockups/mockup-2-guided-questions.html (S3-AC9). The children question was added
// after usability test 1.
import type { HomeAnswers } from "./types";

/** Short names used in URLs, e.g. /questions?only=apartment */
export type QuestionId = "cats" | "children" | "apartment" | "exercise";

export type Question = {
  id: QuestionId;
  key: keyof HomeAnswers;
  title: string;
  why: string;
  options: { value: string; label: string; hint?: string }[];
};

export const QUESTIONS: Question[] = [
  {
    id: "cats",
    key: "hasCats",
    title: "Do you have cats at home?",
    why: "Some dogs chase or stress cats. We'll leave out dogs the shelter knows aren't safe with cats.",
    options: [
      { value: "Yes", label: "Yes, I have cats" },
      { value: "No", label: "No cats" },
    ],
  },
  {
    id: "children",
    key: "hasChildren",
    title: "Do you have children at home?",
    why: "Some dogs are nervous or rough around kids. We'll leave out dogs the shelter knows aren't safe with children.",
    options: [
      { value: "Yes", label: "Yes, I have children" },
      { value: "No", label: "No children" },
    ],
  },
  {
    id: "apartment",
    key: "livesInApartment",
    title: "Do you live in an apartment?",
    why: "Some dogs need a house or a yard to be comfortable.",
    options: [
      { value: "Yes", label: "Yes, an apartment" },
      { value: "No", label: "No, a house" },
    ],
  },
  {
    id: "exercise",
    key: "maxExercise",
    title: "How much exercise can you give a dog each day?",
    why: "Be honest. A dog with more energy than you can handle is the most common mismatch.",
    options: [
      { value: "Low", label: "Low", hint: "A short walk or two, about 20 minutes" },
      { value: "Medium", label: "Medium", hint: "Walks and play, about an hour" },
      { value: "High", label: "High", hint: "Runs, hikes, or two hours or more" },
    ],
  },
];

export const ALL_SKIPPED: HomeAnswers = { hasCats: "Skipped", hasChildren: "Skipped", livesInApartment: "Skipped", maxExercise: "Skipped" };

/** The text of each "My home" chip (mockup 3), e.g. "🐈 Has cats". */
export function chipText(key: keyof HomeAnswers, value: string): string {
  if (value === "Skipped") {
    return { hasCats: "Cats", hasChildren: "Children", livesInApartment: "Home", maxExercise: "Exercise" }[key] + ": not answered";
  }
  switch (key) {
    case "hasCats":
      return value === "Yes" ? "🐈 Has cats" : "🐈 No cats";
    case "hasChildren":
      return value === "Yes" ? "🧒 Has children" : "🧒 No children";
    case "livesInApartment":
      return value === "Yes" ? "🏢 Apartment" : "🏠 House";
    case "maxExercise":
      return `🚶 ${value} exercise`;
  }
}

/** Turns ?only=… from the URL into a question id, ignoring anything unexpected. */
export function parseQuestionId(value: string | null): QuestionId | undefined {
  return QUESTIONS.find((q) => q.id === value)?.id;
}
