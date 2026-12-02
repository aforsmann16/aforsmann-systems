// The app's one connection to Supabase. Every screen and store imports `supabase` from here.
//
// The URL and publishable key come from app/.env.local (git-ignored, so they're never committed).
// The publishable key is safe in the browser: it only lets requests in, and the row level security
// policies in architecture/policies.sql decide what each signed-in user can see and change.
// NEVER put the secret (service_role) key here: it skips those policies.
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!url || !key) {
  throw new Error(
    "Missing Supabase settings. Add NEXT_PUBLIC_SUPABASE_URL and " +
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to app/.env.local, then restart `npm run dev`.",
  );
}

// The sign-in session is kept in the browser, so a user stays signed in between visits.
export const supabase = createClient(url, key);
