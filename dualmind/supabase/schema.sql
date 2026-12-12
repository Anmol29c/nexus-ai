-- Run this once in the Supabase SQL Editor.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Learner',
  language_progress jsonb not null default '{"xp":0,"completed":[],"lastActive":""}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.saved_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category text not null,
  prompt text not null,
  answer text not null,
  created_at timestamptz not null default now()
);

create index if not exists saved_sessions_user_created_idx
  on public.saved_sessions(user_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.saved_sessions enable row level security;

drop policy if exists "Users can read their own profile" on public.profiles;
create policy "Users can read their own profile" on public.profiles
  for select using (auth.uid() = id);
drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "Users can read their own sessions" on public.saved_sessions;
create policy "Users can read their own sessions" on public.saved_sessions
  for select using (auth.uid() = user_id);
drop policy if exists "Users can insert their own sessions" on public.saved_sessions;
create policy "Users can insert their own sessions" on public.saved_sessions
  for insert with check (auth.uid() = user_id);
drop policy if exists "Users can delete their own sessions" on public.saved_sessions;
create policy "Users can delete their own sessions" on public.saved_sessions
  for delete using (auth.uid() = user_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'display_name', ''), 'Learner')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

