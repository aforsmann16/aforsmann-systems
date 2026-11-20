// S1-AC4, v1 version: "signed in as staff" means this Staff mode switch is on.
// For demos only, and NOT secure: anyone can turn it on. Real staff sign-in comes in Lab 6.
import { useStoredText, writeStored } from "./storage";

export const STAFF_KEY = "fosterMatch.staffMode";

export function setStaffMode(on: boolean) {
  writeStored(STAFF_KEY, on ? "on" : null);
}

/** True when Staff mode is on in this browser. Stays up to date when the switch changes. */
export function useStaffMode(): boolean {
  return useStoredText(STAFF_KEY) === "on";
}
