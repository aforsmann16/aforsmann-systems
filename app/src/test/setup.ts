import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { createElement, type ReactNode } from "react";
import { afterEach, beforeEach, vi } from "vitest";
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

// Component tests never reach the internet. A screen that calls our own API routes (like the dog
// photo) gets "no network" unless a test sets up its own fake fetch.
beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(() => Promise.reject(new TypeError("No network in tests"))));
});

// Every test starts like a brand-new browser: nothing saved, nothing on screen.
afterEach(() => {
  vi.unstubAllGlobals();
  cleanup();
  globalThis.localStorage?.clear(); // not there in server (Node) tests, like the API route's
  resetBackend();
  resetHomeAnswers();
  resetNav();
  vi.useRealTimers();
});
