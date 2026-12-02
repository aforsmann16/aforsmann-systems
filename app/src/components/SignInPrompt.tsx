// Shown instead of dogs when nobody is signed in (Lab 6: the dogs are in Supabase, and RLS only
// gives rows to signed-in users).
import Link from "next/link";

export function SignInPrompt() {
  return (
    <div className="px-4 py-10 text-center">
      <p className="mb-4">Sign in to see the dogs.</p>
      <Link href="/sign-in" className="inline-block rounded-lg bg-accent px-5 py-2.5 font-semibold text-white">
        Sign in
      </Link>
    </div>
  );
}
