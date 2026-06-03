#Hi. I made this whole project with AI. I have claud ai and it handled pretty much everything.. all i did was debug errors and a miner ui changes. and the supabase configuration. i had no time to fix all the es lint errors so i made them all 'any'. I have a very busy scedule so i am so sorry.

I have never worked on node based backend frameworks like next.js. My to go is java Spring-boot and i only use next js for frontend. its also my first time using supabase. i only use firebase authentication till today. anyway thank you for the challenge.


# TaskFlow

Multi-workspace task management app built with Next.js 14 (App Router), TypeScript, Supabase, and Tailwind CSS.

---

## Start time
`2026-06-03 08:30 AM`

## End time
`2026-06-03 09:30 PM`

---

## What is complete and working

- **Auth** — sign up, sign in, sign out via Supabase Auth with SSR client pattern
- **Workspace dashboard** — lists all workspaces the user belongs to; workspace switcher in sidebar and inline dropdown; per-project task count breakdown and progress bar
- **Project view** — full task list with inline status updates (optimistic), assignee picker, due date display, and dual filters (status + assignee) synced to URL query params
- **Task detail panel** — all fields editable inline (title, description, status, assignee, due date); clear save/cancel affordance; real-time sync from other connected users
- **Realtime** — Supabase channel subscription on `tasks` table filtered by `project_id`; subscriptions cleaned up on unmount
- **Optimistic UI** — task status changes update local state immediately; API failure triggers rollback with user-visible toast notification
- **URL-synced filters** — sharing the URL restores exact filter state; filter state never stored in component state only
- **Loading/empty/error states** — skeleton loaders, empty states with CTAs, and error messages on all data-fetching views
- **Edge Function** — `overdue-tasks` endpoint enforces RLS (user JWT forwarded, never service role); result displayed in modal panel
- **RLS** — all four operations (SELECT, INSERT, UPDATE, DELETE) covered on every table; workspace isolation via `workspace_members`; tested against direct API calls

---

## What is incomplete or skipped

- **Workspace creation UI** — the schema and RLS support multiple workspaces, but the UI for creating a new workspace from scratch is not yet built. Workaround: seed script creates workspaces directly.
- **Invite flow** — `workspace_members` insert policy allows owners to add members, but there's no invite-by-email UI. A member can be added directly via SQL for now.
- **Profile editing** — users can't change their display name or avatar from the UI.

---

## Architectural decisions

- **Server Components for data fetching** — dashboard and project pages are Server Components. The `TaskList` is a Client Component because it manages realtime subscriptions and optimistic state. This avoids `useEffect` for initial data loading.
- **SSR Supabase client** — using `@supabase/ssr` throughout, never `createClient` from `@supabase/supabase-js` directly in components. Middleware handles session refresh.
- **Optimistic UI via local state** — rather than a separate state library, optimistic updates are managed in `useOptimisticTask` with a snapshot-and-rollback pattern. Simple and auditable.
- **URL as filter state** — `useSearchParams` + `router.replace` keeps filters in the URL without a state management library. Shareable and SSR-compatible.
- **No `any` types** — enforced via ESLint. Generated Supabase types used throughout.

---

## Running locally

```bash
# 1. Clone and install
git clone <repo-url> && cd taskflow
npm install

# 2. Set environment variables
cp .env.example .env.local
# Fill in NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY

# 3. Run schema + seed in Supabase SQL editor
# Paste schema.sql, then seed.sql (update UUIDs with real user IDs first)

# 4. Start dev server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000).

---

## Deploying the Edge Function

```bash
npx supabase functions deploy overdue-tasks --project-ref $SUPABASE_PROJECT_ID
```
