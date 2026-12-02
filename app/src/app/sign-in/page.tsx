"use client";
// The sign-in screen (Lab 6). Email and password only; accounts are made in the Supabase
// dashboard (Authentication > Users) for now, so there's no sign-up form yet.
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn, signOut, useSession } from "@/lib/auth";

export default function SignInPage() {
  const router = useRouter();
  const { session, loading } = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }
    setBusy(true);
    const message = await signIn(email, password);
    setBusy(false);
    if (message) setError(message);
    else router.push("/");
  }

  if (loading) return <p className="p-4 text-muted">Checking sign-in…</p>;

  if (session) {
    return (
      <div className="flex flex-col gap-4 px-4 py-8">
        <h1 className="text-xl font-bold">You&apos;re signed in</h1>
        <p>Signed in as {session.user.email}.</p>
        <Link href="/" className="rounded-xl bg-accent px-4 py-3 text-center font-semibold text-white">
          See the dogs
        </Link>
        <button
          type="button"
          onClick={() => signOut()}
          className="rounded-xl border-2 border-line px-4 py-3 font-semibold"
        >
          Sign out
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5 px-4 py-8">
      <h1 className="text-xl font-bold">Sign in to Foster Match</h1>

      {error && (
        <div role="alert" className="rounded-xl border border-no bg-[#fdecec] px-4 py-3 text-sm text-no">
          {error}
        </div>
      )}

      <label className="flex flex-col gap-1 text-sm font-semibold">
        Email
        <input
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="rounded-lg border border-line px-3 py-2 text-base font-normal"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm font-semibold">
        Password
        <input
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="rounded-lg border border-line px-3 py-2 text-base font-normal"
        />
      </label>

      <button
        type="submit"
        disabled={busy}
        className="rounded-xl bg-accent px-4 py-3 font-semibold text-white disabled:opacity-60"
      >
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
