-- ============================================================================
-- Attendance Tracker - Supabase schema
-- ============================================================================
-- Run this once in the Supabase SQL editor (or via `supabase db push`) on a
-- fresh project. This app is a single-user, no-auth personal tool: every
-- table is readable/writable by the anon key, scoped only by RLS policies
-- that simply allow all operations. Do not reuse this schema for a
-- multi-user product without adding real auth + per-user scoping.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- semesters
-- ----------------------------------------------------------------------------
create table if not exists semesters (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  start_date date not null,
  end_date date not null,
  min_attendance numeric not null default 75,
  archived boolean not null default false,
  setup_complete boolean not null default false,
  last_generated_date date,
  created_at timestamptz not null default now()
);

create index if not exists idx_semesters_archived on semesters (archived);

-- ----------------------------------------------------------------------------
-- subjects
-- ----------------------------------------------------------------------------
create table if not exists subjects (
  id uuid primary key default gen_random_uuid(),
  semester_id uuid not null references semesters (id) on delete cascade,
  name text not null,
  min_attendance numeric not null default 75,
  created_at timestamptz not null default now()
);

create index if not exists idx_subjects_semester on subjects (semester_id);

-- ----------------------------------------------------------------------------
-- timetable_slots (the recurring weekly timetable — never touched by
-- one-off exceptions)
-- ----------------------------------------------------------------------------
create table if not exists timetable_slots (
  id uuid primary key default gen_random_uuid(),
  semester_id uuid not null references semesters (id) on delete cascade,
  subject_id uuid not null references subjects (id) on delete cascade,
  day smallint not null check (day between 0 and 6),
  start_time text not null,
  end_time text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_timetable_semester on timetable_slots (semester_id);
create index if not exists idx_timetable_subject on timetable_slots (subject_id);

-- ----------------------------------------------------------------------------
-- lecture_exceptions (move / cancel / extra — one-off changes tied to a date)
-- ----------------------------------------------------------------------------
create table if not exists lecture_exceptions (
  id uuid primary key default gen_random_uuid(),
  semester_id uuid not null references semesters (id) on delete cascade,
  subject_id uuid not null references subjects (id) on delete cascade,
  slot_id uuid references timetable_slots (id) on delete cascade,
  type text not null check (type in ('cancelled', 'moved', 'extra')),
  origin_date date,
  date date not null,
  start_time text not null,
  end_time text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_exceptions_semester on lecture_exceptions (semester_id);
create index if not exists idx_exceptions_slot on lecture_exceptions (slot_id);

-- ----------------------------------------------------------------------------
-- lectures (the only place attendance status lives — every individual
-- occurrence, generated from the timetable + exceptions)
-- ----------------------------------------------------------------------------
create table if not exists lectures (
  id uuid primary key default gen_random_uuid(),
  semester_id uuid not null references semesters (id) on delete cascade,
  subject_id uuid not null references subjects (id) on delete cascade,
  slot_id uuid references timetable_slots (id) on delete set null,
  exception_id uuid references lecture_exceptions (id) on delete cascade,
  date date not null,
  start_time text not null,
  end_time text not null,
  status text not null default 'pending' check (status in ('pending', 'present', 'absent', 'cancelled')),
  cancelled boolean not null default false,
  moved boolean not null default false,
  original_date date,
  new_date date,
  extra boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_lectures_semester on lectures (semester_id);
create index if not exists idx_lectures_subject on lectures (subject_id);
create index if not exists idx_lectures_date on lectures (date);
create unique index if not exists idx_lectures_slot_date on lectures (slot_id, date) where slot_id is not null and moved = false and extra = false;

-- ============================================================================
-- Row Level Security
-- ============================================================================
-- No authentication is used (single-user personal app). RLS is enabled with
-- fully permissive policies so the anon key can read/write freely. Keep your
-- anon key out of public repos even though it's meant to be used client-side.

alter table semesters enable row level security;
alter table subjects enable row level security;
alter table timetable_slots enable row level security;
alter table lecture_exceptions enable row level security;
alter table lectures enable row level security;

create policy "Allow all - semesters" on semesters for all using (true) with check (true);
create policy "Allow all - subjects" on subjects for all using (true) with check (true);
create policy "Allow all - timetable_slots" on timetable_slots for all using (true) with check (true);
create policy "Allow all - lecture_exceptions" on lecture_exceptions for all using (true) with check (true);
create policy "Allow all - lectures" on lectures for all using (true) with check (true);

-- ============================================================================
-- Realtime
-- ============================================================================
-- Enable Realtime so edits made on one device appear automatically on others.
-- If your project already has a "supabase_realtime" publication (default),
-- this adds these tables to it.

alter publication supabase_realtime add table semesters;
alter publication supabase_realtime add table subjects;
alter publication supabase_realtime add table timetable_slots;
alter publication supabase_realtime add table lecture_exceptions;
alter publication supabase_realtime add table lectures;
