"use client";
// The Staff mode switch at the bottom of every page (S1-AC4, v1 demo version).
import { setStaffMode, useStaffMode } from "@/lib/staffMode";

export function StaffToggle() {
  const on = useStaffMode();
  return (
    <footer className="border-t border-line bg-soft px-4 py-3 text-sm text-muted">
      <label className="flex items-center gap-2 font-semibold text-ink">
        <input
          type="checkbox"
          role="switch"
          checked={on}
          onChange={(e) => setStaffMode(e.target.checked)}
          className="h-4 w-4 accent-accent"
        />
        Staff mode
      </label>
      <p className="mt-1 text-xs">
        Demo only, not secure: anyone can turn this on. Real staff sign-in comes in Lab 6.
      </p>
    </footer>
  );
}
