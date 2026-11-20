"use client";
// /questions: answer or change the home questions, then go back to the dog list.
import { useRouter, useSearchParams } from "next/navigation";
import { use, useState } from "react";
import { browser } from "react-dom";
import { HOME_KEY, parseAnswers, saveAnswers } from "@/lib/homeStore";
import { parseQuestionId } from "@/lib/questions";
import { useStoredText } from "@/lib/storage";
import { HomeQuestions } from "./HomeQuestions";

export function QuestionsScreen() {
  // Saved answers live in this browser's localStorage, so this renders only in the browser.
  use(browser("Home answers are saved in this browser's localStorage."));
  const router = useRouter();
  const only = parseQuestionId(useSearchParams().get("only"));
  const saved = parseAnswers(useStoredText(HOME_KEY));

  // Next.js keeps this page alive (hidden) after we leave it. Each visit should start fresh at the
  // first question, so leaving bumps `visit`, which gives HomeQuestions a brand-new state.
  const [visit, setVisit] = useState(0);
  function leave() {
    setVisit((n) => n + 1);
    router.push("/");
  }

  return (
    <>
      <header className="bg-accent px-4 pb-3.5 pt-4 text-white">
        <h1 className="text-lg font-bold">My home</h1>
        <p className="text-sm opacity-85">Your answers stay on this device.</p>
      </header>
      <main className="flex-1">
        <HomeQuestions
          key={`${visit}-${only ?? "all"}`}
          initial={saved}
          only={only}
          onDone={(answers) => {
            saveAnswers(answers);
            leave();
          }}
          onCancel={leave}
        />
      </main>
    </>
  );
}
