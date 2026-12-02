"use client";
// Bottom of every page: who's signed in, with Sign out, or a Sign in link (Lab 6).
import Link from "next/link";
import { signOut, useSession } from "@/lib/auth";

export function AccountBar() {
  const { session, loading } = useSession();
  if (loading) return null;

  return (
    <div className="flex items-center justify-between gap-2 border-t border-line bg-soft px-4 py-3 text-sm">
      {session ? (
        <>
          <span className="truncate text-muted">Signed in as {session.user.email}</span>
          <button type="button" onClick={() => signOut()} className="shrink-0 font-semibold text-accent">
            Sign out
          </button>
        </>
      ) : (
        <>
          <span className="text-muted">Not signed in</span>
          <Link href="/sign-in" className="font-semibold text-accent">
            Sign in
          </Link>
        </>
      )}
    </div>
  );
}
