// Server only: is the person calling an API route signed in as shelter staff?
// The browser sends its Supabase sign-in token. We ask Supabase who that token belongs to, then
// read their profile *as that user*, so the row level security in architecture/policies.sql
// still applies. No secret key is used here.
import { createClient } from "@supabase/supabase-js";

export async function isStaff(accessToken: string): Promise<boolean> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key || !accessToken) return false;

  try {
    const client = createClient(url, key, {
      global: { headers: { Authorization: `Bearer ${accessToken}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: userData, error: userError } = await client.auth.getUser(accessToken);
    if (userError || !userData.user) return false;

    const { data, error } = await client
      .from("profiles")
      .select("role")
      .eq("user_id", userData.user.id)
      .maybeSingle();
    return !error && data?.role === "staff";
  } catch {
    return false; // if we can't tell, treat them as not staff (the safe choice)
  }
}
