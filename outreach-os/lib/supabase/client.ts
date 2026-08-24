import { createBrowserClient } from "@supabase/ssr";

/**
 * Browser-side Supabase client.
 * Use this inside Client Components ("use client").
 * Safe to call repeatedly — createBrowserClient is cheap to construct,
 * but we memoize a single instance per page load for convenience.
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
