"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Radio, Mail, Lock, Loader2, ArrowRight, AlertCircle } from "lucide-react";

type Mode = "login" | "signup";

export default function AuthPage() {
  const router = useRouter();
  const supabase = createClient();

  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);

    try {
      if (mode === "login") {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw signInError;
        router.push("/dashboard");
        router.refresh();
      } else {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/dashboard`,
          },
        });
        if (signUpError) throw signUpError;

        if (data.session) {
          // Email confirmation is disabled — user is signed in immediately.
          router.push("/dashboard");
          router.refresh();
        } else {
          setNotice("Check your inbox to confirm your email, then log in.");
          setMode("login");
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative min-h-screen bg-ink-950 flex items-center justify-center px-4 overflow-hidden">
      {/* Ambient grid backdrop — signal-room texture */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #8A97A8 1px, transparent 1px), linear-gradient(to bottom, #8A97A8 1px, transparent 1px)",
          backgroundSize: "42px 42px",
        }}
      />
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-96 w-[36rem] rounded-full bg-signal/10 blur-[100px]" />

      <div className="relative w-full max-w-md">
        {/* Brand mark */}
        <div className="mb-8 flex items-center gap-2.5 justify-center">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-signal/15 border border-signal/30">
            <Radio className="h-4.5 w-4.5 text-signal" strokeWidth={2} />
          </div>
          <span className="font-display text-lg font-semibold text-mist-100 tracking-tight">
            Outreach<span className="text-signal">OS</span>
          </span>
        </div>

        <div className="rounded-2xl border border-ink-700 bg-ink-900/80 shadow-panel backdrop-blur-sm">
          {/* Tab switch */}
          <div className="grid grid-cols-2 gap-1 p-1.5 m-3 mb-0 rounded-xl bg-ink-950/60 border border-ink-700">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
                setNotice(null);
              }}
              className={`rounded-lg py-2.5 text-sm font-medium transition-colors ${
                mode === "login"
                  ? "bg-ink-700 text-mist-100 shadow-sm"
                  : "text-mist-400 hover:text-mist-200"
              }`}
            >
              Log in
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setError(null);
                setNotice(null);
              }}
              className={`rounded-lg py-2.5 text-sm font-medium transition-colors ${
                mode === "signup"
                  ? "bg-ink-700 text-mist-100 shadow-sm"
                  : "text-mist-400 hover:text-mist-200"
              }`}
            >
              Sign up
            </button>
          </div>

          <div className="p-8 pt-6">
            <h1 className="font-display text-2xl font-semibold text-mist-100">
              {mode === "login" ? "Welcome back" : "Start prospecting"}
            </h1>
            <p className="mt-1.5 text-sm text-mist-400">
              {mode === "login"
                ? "Log in to reach your lead pipeline."
                : "Create an account — no credit card required."}
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="email" className="block text-xs font-mono uppercase tracking-wider text-mist-400 mb-1.5">
                  Email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-mist-400" />
                  <input
                    id="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full rounded-lg border border-ink-600 bg-ink-950/60 py-2.5 pl-10 pr-3 text-sm text-mist-100 placeholder:text-mist-500 outline-none transition-colors focus:border-signal/60"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-xs font-mono uppercase tracking-wider text-mist-400 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-mist-400" />
                  <input
                    id="password"
                    type="password"
                    required
                    minLength={6}
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-lg border border-ink-600 bg-ink-950/60 py-2.5 pl-10 pr-3 text-sm text-mist-100 placeholder:text-mist-500 outline-none transition-colors focus:border-signal/60"
                  />
                </div>
              </div>

              {error && (
                <div className="flex items-start gap-2 rounded-lg border border-coral/30 bg-coral/10 px-3 py-2.5 text-sm text-coral">
                  <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {notice && (
                <div className="flex items-start gap-2 rounded-lg border border-signal/30 bg-signal/10 px-3 py-2.5 text-sm text-signal">
                  <Mail className="h-4 w-4 mt-0.5 shrink-0" />
                  <span>{notice}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="group flex w-full items-center justify-center gap-2 rounded-lg bg-signal py-2.5 text-sm font-semibold text-ink-950 transition-all hover:bg-signal/90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    {mode === "login" ? "Log in" : "Create account"}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-mist-500">
          {mode === "login" ? (
            <>
              New here?{" "}
              <button onClick={() => setMode("signup")} className="text-mist-300 underline underline-offset-2 hover:text-signal">
                Create an account
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button onClick={() => setMode("login")} className="text-mist-300 underline underline-offset-2 hover:text-signal">
                Log in
              </button>
            </>
          )}
        </p>
      </div>
    </main>
  );
}
