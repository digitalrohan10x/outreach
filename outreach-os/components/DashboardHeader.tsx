"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Radio, LogOut, Loader2 } from "lucide-react";

export default function DashboardHeader({ email }: { email: string }) {
  const router = useRouter();
  const supabase = createClient();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    await supabase.auth.signOut();
    router.push("/auth");
    router.refresh();
  }

  return (
    <header className="border-b border-ink-700 bg-ink-900/60 backdrop-blur-sm sticky top-0 z-10">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-signal/15 border border-signal/30">
            <Radio className="h-4 w-4 text-signal" strokeWidth={2} />
          </div>
          <span className="font-display text-base font-semibold text-mist-100 tracking-tight">
            Outreach<span className="text-signal">OS</span>
          </span>
        </div>

        <div className="flex items-center gap-4">
          <span className="hidden text-sm text-mist-400 sm:inline">{email}</span>
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex items-center gap-1.5 rounded-lg border border-ink-600 bg-ink-800 px-3 py-1.5 text-xs font-medium text-mist-300 transition-colors hover:border-coral/40 hover:text-coral disabled:opacity-60"
          >
            {loggingOut ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <LogOut className="h-3.5 w-3.5" />}
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}
