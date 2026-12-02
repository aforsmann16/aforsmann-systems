"use client";
// /questions: answer or change the home questions, then go back to the dog list.
import { useRouter, useSearchParams } from "next/navigation";
import { use, useState } from "react";
import { browser } from "react-dom";
import { saveAnswers, useHomeAnswers } from "@/lib/homeStore";
import { parseQuestionId } from "@/lib/questions";
import { HomeQuestions } from "./HomeQuestions";
import { LoadError } from "./LoadError";
import { SignInPrompt } from "./SignInPrompt";

export function QuestionsScreen() {
  // The sign-in session lives in this browser, so this renders only in the browser.
  use(browser("The sign-in session is saved in this browser."));
  const router = useRouter();
  const only = parseQuestionId(useSearchParams().get("only"));
  const home = useHomeAnswers();

  // Next.js keeps this page alive (hidden) after we leave it. Each visit should start fresh at the
  // first question, so leaving bumps `visit`, which gives HomeQuestions a brand-new state.
  const [visit, setVisit] = useState(0);
  function leave() {
    setVisit((n) => n + 1);
    router.push("/");
  }

  let body: React.ReactNode;
  if (home.status === "signedOut") body = <SignInPrompt />;
  else if (home.status === "loading") body = <p className="p-4 text-muted">Loading…</p>;
  else if (home.status === "error") body = <LoadError onRetry={home.retry} />;
  else {
    body = (
      <HomeQuestions
        key={`${visit}-${only ?? "all"}`}
        initial={home.answers}
        only={only}
        onDone={(answers) => {
          saveAnswers(answers);
          leave();
        }}
        onCancel={leave}
      />
    );
  }

  return (
    <>
      <header className="bg-accent px-4 pb-3.5 pt-4 text-white">
        <h1 className="text-lg font-bold">My home</h1>
        <p className="text-sm opacity-85">Your answers are saved to your account. Only you can see them.</p>
      </header>
      <main className="flex-1">{body}</main>
    </>
  );
}
