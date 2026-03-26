"use client";

import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { demoUsers } from "@/lib/mock-data";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState(demoUsers[1].email);
  const [password, setPassword] = useState(demoUsers[1].password);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleSignIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    startTransition(async () => {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Demo sign-in failed. Use one of the listed accounts.");
        return;
      }

      router.push("/");
      router.refresh();
    });
  }

  return (
    <div className="app-grid min-h-screen px-4 py-10">
      <div className="mx-auto grid w-full max-w-6xl gap-5 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="surface-panel-strong rounded-[30px] p-8">
          <p className="font-display text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
            Demo access
          </p>
          <h1 className="mt-4 font-display text-4xl font-semibold text-balance">
            Sign in as a role and test the RBAC-aware interface.
          </h1>
          <p className="mt-4 text-sm leading-7 text-[var(--muted)]">
            Credentials are demo-only. Program Manager is the default operational view,
            while Analyst masks direct household identifiers.
          </p>
        </div>

        <div className="surface-panel rounded-[30px] p-8">
          <form onSubmit={handleSignIn} className="space-y-4">
            <label className="block">
              <span className="mb-2 block text-sm text-[var(--muted)]">Email</span>
              <input
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full rounded-2xl border border-[rgba(31,31,29,0.08)] bg-white px-4 py-3 text-sm outline-none"
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm text-[var(--muted)]">Password</span>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-2xl border border-[rgba(31,31,29,0.08)] bg-white px-4 py-3 text-sm outline-none"
              />
            </label>
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex rounded-full bg-[var(--foreground)] px-5 py-3 text-sm font-medium text-[var(--background)] transition hover:opacity-90 disabled:opacity-50"
            >
              {isPending ? "Signing in..." : "Sign in"}
            </button>
            {error ? <p className="text-sm text-[var(--alert)]">{error}</p> : null}
          </form>

          <div className="mt-6 grid gap-3">
            {demoUsers.map((user) => (
              <button
                key={user.id}
                type="button"
                onClick={() => {
                  setEmail(user.email);
                  setPassword(user.password);
                }}
                className="flex items-center justify-between rounded-[22px] border border-[rgba(31,31,29,0.08)] bg-white/70 px-4 py-4 text-left transition hover:bg-white"
              >
                <span>
                  <span className="block font-medium text-[var(--foreground)]">
                    {user.name}
                  </span>
                  <span className="mt-1 block text-sm text-[var(--muted)]">
                    {user.role.replaceAll("_", " ")} · {user.email}
                  </span>
                </span>
                <span className="text-xs uppercase tracking-[0.24em] text-[var(--muted)]">
                  Use
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
