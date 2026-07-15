# Attendance Tracker

A fast, single-user, dark-mode attendance tracker for a semester's worth of classes.
Built with Next.js (App Router), React, TypeScript, and Tailwind CSS. Data is
stored in Supabase (Postgres), so it automatically syncs across every device
you open the app from — no accounts, no login, just your own Supabase project.

## Features

- Setup wizard: semester -> subjects -> weekly timetable
- Dashboard with overall + per-subject attendance, an attendance advisor
  (classes you can still miss, classes you must attend, "what if" projections),
  today's classes with one-click status cycling, and a pending-days catch-up list
- Timetable: full CRUD on your recurring weekly schedule
- Lecture exceptions: cancel a single occurrence, move it to another day/time,
  or add a one-off extra lecture — without ever touching the recurring timetable.
  Manage them from the Calendar (click any day) or see every exception in one
  place under Settings -> Lecture exceptions.
- Calendar: month view, color-coded by attendance status, click any day to edit
- History: every lecture ever recorded, individually, filterable and editable
- Settings: edit semester/subjects, manage exceptions, archive a semester, start a fresh one
- Cloud sync: all data lives in Supabase and updates in real time — open the
  app on your phone and your laptop and both stay in sync automatically

## Tech stack

- Next.js 14 (App Router) + React 18 + TypeScript
- Tailwind CSS
- Supabase (Postgres + Realtime) for storage and cross-device sync — no other
  backend, no auth provider, nothing else to run

## Project structure

```
attendance-tracker/
  app/                  Routes (dashboard, setup, timetable, calendar, history, settings)
  components/           Reusable UI, grouped by feature area
  lib/                  Data store (React Context), Supabase client, db access layer,
                         calculations, date helpers
  types/                Shared TypeScript app types + Supabase row types
  supabase/schema.sql   Full database schema, RLS policies, and realtime setup
  public/               Static assets
```

## How data works

Nothing is ever stored as a percentage. Every lecture occurrence is stored as a
single raw row (subject, date, time, status). Attendance percentages, the
"can still miss" / "must attend" advisor numbers, and calendar colors are all
computed live from that raw data, every time, so editing any past lecture
instantly updates everything else.

The weekly timetable is a separate, purely recurring schedule stored in its
own table. Cancelling, moving, or adding an extra lecture creates a one-time
"exception" row tied to a specific date — the timetable itself is never
modified by these actions. Moved lectures disappear from their original date
and reappear only on the new date; cancelled lectures never count toward
attendance; extra lectures count exactly like a normal one.

On load, the app fetches your current semester and everything tied to it from
Supabase, generates any lecture occurrences that have newly come due (e.g. a
new day has started) and saves those back, then subscribes to Realtime so any
change made from another device appears here automatically within about a
second — no manual refresh, export, or import needed.

## Setting up Supabase (required)

This app has no built-in data storage of its own — you need a free Supabase
project.

1. Create a project at https://supabase.com (the free tier is plenty).
2. Open the SQL editor in your Supabase project and run the entire contents
   of [`supabase/schema.sql`](./supabase/schema.sql). This creates all five
   tables (`semesters`, `subjects`, `timetable_slots`, `lecture_exceptions`,
   `lectures`), sets up permissive row-level security policies (this is a
   no-auth, single-user app, so the anon key is allowed full read/write
   access), and adds the tables to the Realtime publication.
3. In your Supabase project, go to **Settings -> API** and copy:
   - **Project URL**
   - **anon public** key
4. Create `.env.local` in the project root (copy `.env.example`) and fill in:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
   ```

That's it — no other tables, functions, or auth setup required. The first
time you open the app, since no semester exists yet, you'll land on the setup
wizard; after that, every device pointed at the same Supabase project sees
the same data.

> **Security note:** because this is explicitly a single-user, no-login app,
> the database policies allow any request bearing your anon key to read and
> write all your data. Keep your Supabase URL/anon key out of public
> repositories (use `.env.local`, which is git-ignored, and set the same two
> variables as environment variables in Vercel rather than committing them).
> If you ever want to share this project publicly or with other people,
> add real authentication and per-user row scoping first.

## Getting started locally

Requires Node.js 18.18+ (Node 20 LTS recommended).

```bash
npm install
cp .env.example .env.local   # then fill in your Supabase URL + anon key
npm run dev
```

Open http://localhost:3000 — you'll land on the setup wizard the first time.

## Building for production

```bash
npm run build
npm start
```

## Deploying to Vercel

1. Push this project to a new GitHub repository.
2. Go to https://vercel.com/new and import that repository.
3. Vercel will auto-detect Next.js. Before deploying, add two environment
   variables (Project Settings -> Environment Variables):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Click Deploy.

Once deployed, open the same URL from any device — they all read and write
the same Supabase project, so attendance you mark on your phone shows up on
your laptop automatically.

## Notes

- If the app can't reach Supabase (missing/incorrect env vars, or the schema
  hasn't been run yet), it shows a clear on-screen message instead of a blank
  page or crash.
- To start over completely, run `truncate table semesters cascade;` in the
  Supabase SQL editor (this removes everything, since every other table
  cascades from `semesters`), or use Settings -> Danger zone -> Start new
  semester, which archives your current semester and reruns setup.
