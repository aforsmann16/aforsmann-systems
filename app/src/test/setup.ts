import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { createElement, type ReactNode } from "react";
import { afterEach, vi } from "vitest";
import { resetHomeAnswers } from "@/lib/homeStore";
import { resetBackend } from "./fakeBackend";
import { nav, resetNav } from "./navigation";

// Replace Supabase (the database and sign-in) with the in-memory fake in ./fakeBackend.ts.
vi.mock("@/lib/db", () => import("./fakeBackend"));
vi.mock("@/lib/auth", () => import("./fakeBackend"));

// Replace Next.js navigation with the fakes in ./navigation.ts.
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: nav.push, replace: nav.replace, back: nav.back }),
  useSearchParams: () => nav.searchParams,
  useParams: () => nav.params,
}));

// Render <Link> as a plain <a> so tests can find links by their text.
vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: ReactNode }) =>
    createElement("a", { href, ...rest }, children),
}));

// Every test starts like a brand-new browser: nothing saved, nothing on screen.
afterEach(() => {
  cleanup();
  localStorage.clear();
  resetBackend();
  resetHomeAnswers();
  resetNav();
  vi.useRealTimers();
});
