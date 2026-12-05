-- Mirror Interview: Supabase PostgreSQL Schema & Row Level Security (RLS)
-- Run this script in the Supabase Dashboard -> SQL Editor.

create extension if not exists "pgcrypto";

-- 1. Interviews table
create table if not exists public.interviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  job_role text not null,
  resume_summary text,
  status text not null default 'in_progress' check (status in ('in_progress', 'completed')),
  memory jsonb not null default '{}'::jsonb,
  average_technical_score numeric(4,2) not null default 0,
  average_communication_score numeric(4,2) not null default 0,
  final_report jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Interview rounds table (stores per-question Q&A and scores)
create table if not exists public.interview_rounds (
  id uuid primary key default gen_random_uuid(),
  interview_id uuid not null references public.interviews(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  round_number integer not null,
  question text not null,
  answer text not null,
  technical_score numeric(4,2),
  communication_score numeric(4,2),
  feedback text,
  strengths jsonb not null default '[]'::jsonb,
  weaknesses jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- 3. Indexes for common queries
create index if not exists idx_interviews_user_created
  on public.interviews (user_id, created_at desc);

create index if not exists idx_interview_rounds_interview_round
  on public.interview_rounds (interview_id, round_number asc);

-- 4. Auto-update updated_at on interviews
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_interviews_updated_at on public.interviews;
create trigger trg_interviews_updated_at
  before update on public.interviews
  for each row
  execute function public.set_updated_at();

-- 5. Enable Row Level Security (RLS)
alter table public.interviews enable row level security;
alter table public.interview_rounds enable row level security;

-- 6. RLS Policies for interviews (users can only access their own rows)
drop policy if exists "Users can view their own interviews" on public.interviews;
create policy "Users can view their own interviews"
  on public.interviews
  for select
  using (auth.uid() = user_id);

drop policy if exists "Users can create their own interviews" on public.interviews;
create policy "Users can create their own interviews"
  on public.interviews
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own interviews" on public.interviews;
create policy "Users can update their own interviews"
  on public.interviews
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own interviews" on public.interviews;
create policy "Users can delete their own interviews"
  on public.interviews
  for delete
  using (auth.uid() = user_id);

-- 7. RLS Policies for interview_rounds
drop policy if exists "Users can view their own interview rounds" on public.interview_rounds;
create policy "Users can view their own interview rounds"
  on public.interview_rounds
  for select
  using (auth.uid() = user_id);

drop policy if exists "Users can create their own interview rounds" on public.interview_rounds;
create policy "Users can create their own interview rounds"
  on public.interview_rounds
  for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.interviews i
      where i.id = interview_id and i.user_id = auth.uid()
    )
  );

drop policy if exists "Users can update their own interview rounds" on public.interview_rounds;
create policy "Users can update their own interview rounds"
  on public.interview_rounds
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own interview rounds" on public.interview_rounds;
create policy "Users can delete their own interview rounds"
  on public.interview_rounds
  for delete
  using (auth.uid() = user_id);
