# Outreach OS

AI-powered cold outreach platform: manage leads, generate personalized cold emails with Gemini, and track pipeline status. Built with Next.js 14 (App Router), Tailwind CSS, Supabase, and `@google/generative-ai`.

## 1. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Go to **SQL Editor** → paste the contents of `supabase/migration.sql` → **Run**.
   - This creates `profiles` and `leads`, a signup trigger, RLS policies, and enables realtime on `leads`.
3. Go to **Project Settings → API** and copy your Project URL and `anon public` key.
4. (Optional) Under **Authentication → Providers → Email**, disable "Confirm email" if you want instant signup without an email-verification step.

## 2. Get a Gemini API key

Create one at [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey).

## 3. Configure environment variables

```bash
cp .env.local.example .env.local
```

Fill in:
```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
GEMINI_API_KEY=...
```

## 4. Install and run

```bash
npm install
npm run dev
```

Visit `http://localhost:3000` — you'll land on `/auth`, sign up, and get redirected to `/dashboard`.

## Project structure

```
app/
  auth/page.tsx                 Login / signup UI
  dashboard/page.tsx             Server component: auth check + initial lead fetch
  api/generate-email/route.ts    Gemini call, auth-guarded
  layout.tsx, globals.css, page.tsx
components/
  DashboardHeader.tsx
  LeadGeneratorForm.tsx          Left column: AI generator + auto-save
  LeadPipeline.tsx                Right column: realtime lead table
  StatusBadge.tsx
lib/
  supabase/client.ts              Browser client
  supabase/server.ts              Server Component / Route Handler client
  supabase/middleware.ts          Session refresh + route protection
  types.ts
middleware.ts                     Wires up lib/supabase/middleware.ts
supabase/migration.sql            Full DB schema + RLS
```

## How auth protection works

`middleware.ts` runs on every request, refreshes the Supabase session cookie, and redirects:
- unauthenticated users away from `/dashboard` → `/auth`
- authenticated users away from `/auth` → `/dashboard`

Every Supabase query (client or server) is additionally scoped by **Row Level Security** — even if middleware were bypassed, Postgres itself will only return/accept rows where `user_id = auth.uid()`.

## Notes

- `LeadPipeline` subscribes to Postgres Changes on the `leads` table, so a lead saved by the form on the left appears on the right without a page refresh — including across multiple open tabs.
- The Gemini route (`/api/generate-email`) checks `supabase.auth.getUser()` server-side before calling the model, so it can't be called without a valid session.
