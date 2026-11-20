import { vi } from "vitest";

// A stand-in for Next.js's router, used only in tests. Outside a running Next.js server there
// is no real router, so screens "navigate" by calling these fakes, and tests check the calls.
export const nav = {
  push: vi.fn<(href: string) => void>(),
  replace: vi.fn<(href: string) => void>(),
  back: vi.fn<() => void>(),
  searchParams: new URLSearchParams(),
  params: {} as Record<string, string>,
};

/** Sets the URL query a screen will see, for example setSearch("fail=1"). */
export function setSearch(query: string) {
  nav.searchParams = new URLSearchParams(query);
}

export function resetNav() {
  nav.push.mockReset();
  nav.replace.mockReset();
  nav.back.mockReset();
  nav.searchParams = new URLSearchParams();
  nav.params = {};
}
