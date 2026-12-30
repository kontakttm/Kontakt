-- Run in Supabase SQL Editor as project owner. No existing app tables or users are deleted.
begin;
create table if not exists public.kontakt_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '' check (char_length(display_name) <= 120),
  handle text unique check (handle is null or handle ~ '^[a-z0-9_]{3,22}$'),
  city text not null default 'Ашхабад' check (char_length(city) <= 120),
  description text not null default '' check (char_length(description) <= 4000),
  phone text not null default '' check (char_length(phone) <= 40),
  avatar text not null default '' check (char_length(avatar) <= 7000000),
  visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.kontakt_profiles enable row level security;
revoke all on public.kontakt_profiles from public, anon, authenticated;
grant select on public.kontakt_profiles to authenticated;
grant update (display_name, handle, city, description, phone, avatar, visible) on public.kontakt_profiles to authenticated;
drop policy if exists kontakt_profile_read_own on public.kontakt_profiles;
create policy kontakt_profile_read_own on public.kontakt_profiles for select to authenticated using ((select auth.uid()) = id);
drop policy if exists kontakt_profile_update_own on public.kontakt_profiles;
create policy kontakt_profile_update_own on public.kontakt_profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create or replace function public.kontakt_profile_on_signup() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  begin
    insert into public.kontakt_profiles(id,display_name,city,handle)
    values(new.id,left(coalesce(new.raw_user_meta_data->>'display_name',''),120),coalesce(nullif(left(new.raw_user_meta_data->>'city',120),''),'Ашхабад'),
      case when lower(new.raw_user_meta_data->>'handle') ~ '^[a-z0-9_]{3,22}$' then lower(new.raw_user_meta_data->>'handle') else null end)
    on conflict (id) do nothing;
  exception when unique_violation then
    insert into public.kontakt_profiles(id,display_name,city)
    values(new.id,left(coalesce(new.raw_user_meta_data->>'display_name',''),120),coalesce(nullif(left(new.raw_user_meta_data->>'city',120),''),'Ашхабад'))
    on conflict (id) do nothing;
  end;
  return new;
end; $$;
revoke all on function public.kontakt_profile_on_signup() from public, anon, authenticated;
drop trigger if exists kontakt_create_profile on auth.users;
create trigger kontakt_create_profile after insert on auth.users for each row execute function public.kontakt_profile_on_signup();
-- Backfill profiles for already-existing Supabase users without overwriting existing profiles.
insert into public.kontakt_profiles(id,display_name,city)
select id,left(coalesce(raw_user_meta_data->>'display_name',''),120),coalesce(nullif(left(raw_user_meta_data->>'city',120),''),'Ашхабад') from auth.users
on conflict (id) do nothing;
create or replace function public.kontakt_profile_touch() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at=now(); return new; end; $$;
drop trigger if exists kontakt_profile_updated on public.kontakt_profiles;
create trigger kontakt_profile_updated before update on public.kontakt_profiles for each row execute function public.kontakt_profile_touch();
commit;
