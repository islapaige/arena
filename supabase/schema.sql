-- Arena database. Paste this whole file into Supabase → SQL Editor → New query → Run.
-- It is safe to run more than once.

-- 1. Profiles: one row per person.
create table if not exists public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  first_name   text not null default '' check (char_length(first_name) <= 40),
  skin_type    smallint check (skin_type between 1 and 6),
  quiz_answers smallint[] check (quiz_answers is null or cardinality(quiz_answers) between 5 and 6),
  created_at   timestamptz not null default now()
);

-- 2. Burn logs: one row per person per beach day.
create table if not exists public.burn_logs (
  id         bigint generated always as identity primary key,
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  day        date not null,
  result     text not null check (result in ('fine', 'pink', 'red', 'painful')),
  created_at timestamptz not null default now(),
  unique (user_id, day)
);

-- 2b. (Dec 10) The quiz now has 6 questions (skin-tone chart added). Allow 5 or 6 answers.
alter table public.profiles drop constraint if exists profiles_quiz_answers_check;
alter table public.profiles add constraint profiles_quiz_answers_check
  check (quiz_answers is null or cardinality(quiz_answers) between 5 and 6);

-- 3. Row Level Security: each person can only see and change their own rows.
alter table public.profiles  enable row level security;
alter table public.burn_logs enable row level security;

drop policy if exists "own profile: read"   on public.profiles;
drop policy if exists "own profile: update" on public.profiles;
create policy "own profile: read"   on public.profiles for select using (auth.uid() = id);
create policy "own profile: update" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "own logs: read"   on public.burn_logs;
drop policy if exists "own logs: add"    on public.burn_logs;
drop policy if exists "own logs: change" on public.burn_logs;
drop policy if exists "own logs: delete" on public.burn_logs;
create policy "own logs: read"   on public.burn_logs for select using (auth.uid() = user_id);
create policy "own logs: add"    on public.burn_logs for insert with check (auth.uid() = user_id);
create policy "own logs: change" on public.burn_logs for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own logs: delete" on public.burn_logs for delete using (auth.uid() = user_id);

-- 3b. Let signed-in users reach the tables at all. (Newer Supabase projects lock new tables
--     completely; Row Level Security above still limits each person to their own rows.)
grant usage on schema public to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.burn_logs to authenticated;

-- 4. When someone signs up, create their profile with the first name they typed.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, first_name)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'first_name', ''), 40))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 5. "Delete my account and data": deletes the signed-in person only.
--    Their profile and burn logs disappear with them (on delete cascade).
create or replace function public.delete_my_account()
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then
    raise exception 'not signed in';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
