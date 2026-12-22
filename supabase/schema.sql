-- Зелёный дом: схема личной библиотеки растений.
-- Вставьте этот файл в Supabase: SQL Editor → New query → Run.

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  bio text not null default '',
  avatar_url text,
  role text not null default 'user' check (role in ('user', 'admin')),
  is_banned boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.user_plants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  cultivar text not null default '',
  purchase_date date,
  pot_volume_liters numeric,
  soil text not null default '',
  planting_system text not null default 'pot',
  shade_tolerant boolean not null default false,
  variegated boolean not null default false,
  notes text not null default '',
  photo_path text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.plant_reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  plant_id uuid not null references public.user_plants (id) on delete cascade,
  kind text not null,
  periodicity_type text not null check (periodicity_type in ('interval', 'date')),
  interval_days integer,
  due_date date,
  next_due date not null,
  created_at timestamptz not null default now()
);

create table if not exists public.care_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  plant_id uuid not null references public.user_plants (id) on delete cascade,
  kind text not null,
  completed_at timestamptz not null default now(),
  note text not null default '',
  reminder_id uuid
);

create index if not exists user_plants_user_id_idx on public.user_plants (user_id);
create index if not exists plant_reminders_user_id_idx on public.plant_reminders (user_id);
create index if not exists plant_reminders_plant_id_idx on public.plant_reminders (plant_id);
create index if not exists care_logs_user_id_idx on public.care_logs (user_id);
create index if not exists care_logs_plant_id_idx on public.care_logs (plant_id);

alter table public.profiles enable row level security;
alter table public.user_plants enable row level security;
alter table public.plant_reminders enable row level security;
alter table public.care_logs enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "user_plants_own" on public.user_plants;
create policy "user_plants_own"
  on public.user_plants for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "plant_reminders_own" on public.plant_reminders;
create policy "plant_reminders_own"
  on public.plant_reminders for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "care_logs_own" on public.care_logs;
create policy "care_logs_own"
  on public.care_logs for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.protect_profile_admin_fields()
returns trigger
language plpgsql
as $$
begin
  if new.role is distinct from old.role or new.is_banned is distinct from old.is_banned then
    raise exception 'role and is_banned cannot be changed by the owner';
  end if;
  return new;
end;
$$;

drop trigger if exists protect_profile_admin_fields on public.profiles;
create trigger protect_profile_admin_fields
  before update on public.profiles
  for each row execute function public.protect_profile_admin_fields();

insert into storage.buckets (id, name, public)
values ('plant-photos', 'plant-photos', false)
on conflict (id) do nothing;

drop policy if exists "plant_photos_select_own" on storage.objects;
create policy "plant_photos_select_own"
  on storage.objects for select
  using (
    bucket_id = 'plant-photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "plant_photos_insert_own" on storage.objects;
create policy "plant_photos_insert_own"
  on storage.objects for insert
  with check (
    bucket_id = 'plant-photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "plant_photos_update_own" on storage.objects;
create policy "plant_photos_update_own"
  on storage.objects for update
  using (
    bucket_id = 'plant-photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  )
  with check (
    bucket_id = 'plant-photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "plant_photos_delete_own" on storage.objects;
create policy "plant_photos_delete_own"
  on storage.objects for delete
  using (
    bucket_id = 'plant-photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
