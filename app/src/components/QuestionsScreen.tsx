"use client";
// /questions: answer or change the home questions, then go back to the dog list.
import { useRouter, useSearchParams } from "next/navigation";
import { use, useState } from "react";
import { browser } from "react-dom";
import { loadAnswers, saveAnswers } from "@/lib/homeStore";
import { parseQuestionId } from "@/lib/questions";
import { HomeQuestions } from "./HomeQuestions";

export function QuestionsScreen() {
  // Saved answers live in this browser's localStorage, so this renders only in the browser.
  use(browser("Home answers are saved in this browser's localStorage."));
  const router = useRouter();
  const only = parseQuestionId(useSearchParams().get("only"));
  const [initial] = useState(() => loadAnswers());

  return (
    <>
      <header className="bg-accent px-4 pb-3.5 pt-4 text-white">
        <h1 className="text-lg font-bold">My home</h1>
        <p className="text-sm opacity-85">Your answers stay on this device.</p>
      </header>
      <main className="flex-1">
        <HomeQuestions
          initial={initial}
          only={only}
          onDone={(answers) => {
            saveAnswers(answers);
            router.push("/");
          }}
          onCancel={() => router.push("/")}
        />
      </main>
    </>
  );
}
