"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn, signUp } from "@/lib/auth-client";
import { Button, Field, inputClass } from "./ui";

export function LoginForm({ demo }: { demo: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function routeAfterLogin() {
    const me = await fetch("/api/me").then((res) => res.json());
    router.push(me.user?.role === "admin" ? "/admin" : "/app");
    router.refresh();
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    const result = await signIn.email({ email, password });
    if (result.error) {
      setError(result.error.message ?? "Could not sign in");
      setLoading(false);
      return;
    }
    await routeAfterLogin();
  }

  async function demoLogin(role: "admin" | "influencer") {
    setLoading(true);
    setError(null);
    const res = await fetch("/api/demo/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ role }),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setError(body.error?.message ?? "Demo login is unavailable");
      setLoading(false);
      return;
    }
    router.push(role === "admin" ? "/admin" : "/app");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {error ? <p role="alert" className="rounded-[6px] border border-line p-3 text-sm text-negative">{error}</p> : null}
      <Field label="Email">
        <input className={inputClass} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
      </Field>
      <Field label="Password">
        <input className={inputClass} type="password" required minLength={10} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
      </Field>
      <Button type="submit" className="w-full" disabled={loading}>{loading ? "Signing in…" : "Sign in"}</Button>
      {demo ? (
        <div className="grid gap-2">
          <Button type="button" variant="ghost" data-testid="demo-login-admin" onClick={() => demoLogin("admin")}>
            <span>Demo admin</span>
            <span className="num ml-2 text-xs text-faint">admin@yas-demo.example</span>
          </Button>
          <Button type="button" variant="ghost" data-testid="demo-login-influencer" onClick={() => demoLogin("influencer")}>
            <span>Demo influencer</span>
            <span className="num ml-2 text-xs text-faint">maya@yas-demo.example</span>
          </Button>
        </div>
      ) : null}
      <p className="text-center text-sm text-muted">New creator? <Link className="text-accent" href="/signup">Create an account</Link></p>
    </form>
  );
}

export function SignupForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    const result = await signUp.email({ name, email, password });
    if (result.error) {
      setError(result.error.message ?? "Could not create the account");
      setLoading(false);
      return;
    }
    router.push("/app/onboarding");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {error ? <p role="alert" className="rounded-[6px] border border-line p-3 text-sm text-negative">{error}</p> : null}
      <Field label="Name"><input className={inputClass} required value={name} onChange={(e) => setName(e.target.value)} /></Field>
      <Field label="Email"><input className={inputClass} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
      <Field label="Password"><input className={inputClass} type="password" required minLength={10} value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
      <Button type="submit" className="w-full" disabled={loading}>{loading ? "Creating…" : "Join as an influencer"}</Button>
      <p className="text-center text-sm text-muted">Already in? <Link className="text-accent" href="/login">Sign in</Link></p>
    </form>
  );
}
