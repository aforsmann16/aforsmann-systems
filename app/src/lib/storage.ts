// One place that reads and writes localStorage, so screens can stay in sync with it.
//
// Why: Next.js 16 keeps pages you've left alive but hidden (React <Activity>), and shows the same
// copy when you come back. A screen that read localStorage once would show stale answers or dogs.
// useStoredText subscribes instead, so screens re-read whenever they're shown or data changes.
import { useSyncExternalStore } from "react";

/** Returned when the browser won't let us read storage at all (e.g. it's blocked for this site). */
export const STORAGE_UNAVAILABLE = "\u0000storage-unavailable";

const CHANGE_EVENT = "fosterMatch:storage";

export function readStored(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return STORAGE_UNAVAILABLE;
  }
}

/** Saves (or, with null, removes) a value and tells every open screen to re-read. */
export function writeStored(key: string, value: string | null) {
  if (value === null) localStorage.removeItem(key);
  else localStorage.setItem(key, value);
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange); // changes made in another tab
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** The current text saved under `key`, kept up to date. Use inside browser-only components. */
export function useStoredText(key: string): string | null {
  return useSyncExternalStore(subscribe, () => readStored(key), () => null);
}
