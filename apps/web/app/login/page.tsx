"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button, Card } from "@/components/ui";
import { loginWithEmail } from "@/lib/api";
import { useSession } from "@/components/session-provider";

export default function LoginPage() {
  const router = useRouter();
  const { setToken } = useSession();
  const [email, setEmail] = useState("founder@compliancepilot.ai");
  const [password, setPassword] = useState("ChangeMe123!");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const session = await loginWithEmail(email, password);
      setToken(session.access_token);
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <Card className="w-full max-w-md">
        <div className="mb-8">
          <div className="text-sm uppercase tracking-[0.24em] text-slate-500">CompliancePilot AI</div>
          <h1 className="mt-3 text-3xl font-semibold">Sign in to your workspace</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Use the seeded demo account to access the dashboard and connect repositories.
          </p>
        </div>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <input
            className="w-full rounded-2xl border border-border bg-transparent px-4 py-3 outline-none"
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
          />
          <input
            className="w-full rounded-2xl border border-border bg-transparent px-4 py-3 outline-none"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
          />
          {error ? <div className="rounded-2xl bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300">{error}</div> : null}
          <Button className="w-full" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Signing in..." : "Sign in"}
          </Button>
          <Button className="w-full" variant="secondary" type="button" disabled>
            GitHub OAuth is wired after sign-in
          </Button>
        </form>
        <div className="mt-6 rounded-2xl bg-black/5 p-4 text-sm dark:bg-white/5">
          <div className="font-medium">Demo credentials</div>
          <div className="mt-1 text-slate-500 dark:text-slate-400">Email: founder@compliancepilot.ai</div>
          <div className="text-slate-500 dark:text-slate-400">Password: ChangeMe123!</div>
        </div>
        <div className="mt-6 text-center text-sm text-slate-500">
          New here? <a className="text-[rgb(var(--primary))]" href="/dashboard">Request access</a>
        </div>
      </Card>
    </main>
  );
}
