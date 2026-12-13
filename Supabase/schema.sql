
-- =====================================================
-- GREENCONNECT 3.0
-- SUPABASE DATABASE SCHEMA
-- =====================================================

create extension if not exists pgcrypto;

-- =====================================================
-- 1. USER PROFILES
-- =====================================================

create table if not exists public.profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    full_name text,
    username text unique,
    phone text,
    avatar_url text,
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);

create unique index if not exists profiles_username_lower_idx
on public.profiles (lower(username))
where username is not null;

-- Automatically create a profile when a user registers
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    insert into public.profiles (
        id,
        full_name,
        username,
        phone
    )
    values (
        new.id,
        new.raw_user_meta_data ->> 'full_name',
        new.raw_user_meta_data ->> 'username',
        new.raw_user_meta_data ->> 'phone'
    )
    on conflict (id) do nothing;

    return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();


-- =====================================================
-- 2. ENERGY RECORDS
-- =====================================================

create table if not exists public.energy_records (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users(id) on delete cascade,
    recorded_at timestamptz default now(),
    generated_kwh numeric(12,2) default 0 check (generated_kwh >= 0),
    consumed_kwh numeric(12,2) default 0 check (consumed_kwh >= 0),
    energy_source text default 'solar',
    notes text,
    created_at timestamptz default now()
);


-- =====================================================
-- 3. SOLAR AND ENERGY PREDICTIONS
-- =====================================================

create table if not exists public.solar_predictions (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users(id) on delete cascade,
    forecast_date date not null,
    predicted_generation_kwh numeric(12,2) default 0,
    predicted_consumption_kwh numeric(12,2) default 0,
    model_version text,
    created_at timestamptz default now(),

    check (predicted_generation_kwh >= 0),
    check (predicted_consumption_kwh >= 0)
);


-- =====================================================
-- 4. COMMUNITY PROJECTS
-- =====================================================

create table if not exists public.community_projects (
    id uuid primary key default gen_random_uuid(),
    creator_id uuid references auth.users(id) on delete set null,
    title text not null,
    description text,
    location text,
    energy_type text,
    capacity_kw numeric(12,2) default 0,
    status text default 'planning'
        check (status in ('planning', 'active', 'completed', 'cancelled')),
    created_at timestamptz default now(),
    updated_at timestamptz default now(),

    check (capacity_kw >= 0)
);


-- =====================================================
-- 5. COMMUNITY EVENTS
-- =====================================================

create table if not exists public.community_events (
    id uuid primary key default gen_random_uuid(),
    created_by uuid references auth.users(id) on delete set null,
    title text not null,
    description text,
    location text,
    starts_at timestamptz not null,
    ends_at timestamptz,
    capacity integer check (capacity is null or capacity >= 0),
    created_at timestamptz default now(),

    check (ends_at is null or ends_at >= starts_at)
);


-- =====================================================
-- 6. EVENT REGISTRATIONS
-- =====================================================

create table if not exists public.event_registrations (
    id uuid primary key default gen_random_uuid(),
    event_id uuid not null references public.community_events(id) on delete cascade,
    user_id uuid not null references auth.users(id) on delete cascade,
    status text default 'registered'
        check (status in ('registered', 'cancelled')),
    registered_at timestamptz default now(),

    unique (event_id, user_id)
);


-- =====================================================
-- 7. USER NOTIFICATIONS
-- =====================================================

create table if not exists public.notifications (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users(id) on delete cascade,
    title text not null,
    message text,
    is_read boolean default false,
    created_at timestamptz default now()
);


-- =====================================================
-- 8. INDEXES
-- =====================================================

create index if not exists energy_records_user_idx
on public.energy_records(user_id);

create index if not exists energy_records_date_idx
on public.energy_records(recorded_at);

create index if not exists predictions_user_idx
on public.solar_predictions(user_id);

create index if not exists projects_creator_idx
on public.community_projects(creator_id);

create index if not exists events_start_idx
on public.community_events(starts_at);

create index if not exists registrations_user_idx
on public.event_registrations(user_id);

create index if not exists notifications_user_idx
on public.notifications(user_id);


-- =====================================================
-- 9. ENABLE ROW LEVEL SECURITY
-- =====================================================

alter table public.profiles enable row level security;
alter table public.energy_records enable row level security;
alter table public.solar_predictions enable row level security;
alter table public.community_projects enable row level security;
alter table public.community_events enable row level security;
alter table public.event_registrations enable row level security;
alter table public.notifications enable row level security;


-- =====================================================
-- 10. PROFILE SECURITY POLICIES
-- =====================================================

drop policy if exists "Users can view their own profile"
on public.profiles;

create policy "Users can view their own profile"
on public.profiles
for select
to authenticated
using ((select auth.uid()) = id);

drop policy if exists "Users can update their own profile"
on public.profiles;

create policy "Users can update their own profile"
on public.profiles
for update
to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);


-- =====================================================
-- 11. ENERGY RECORD SECURITY
-- =====================================================

drop policy if exists "Users can view their energy records"
on public.energy_records;

create policy "Users can view their energy records"
on public.energy_records
for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users can add energy records"
on public.energy_records;

create policy "Users can add energy records"
on public.energy_records
for insert
to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their energy records"
on public.energy_records;

create policy "Users can update their energy records"
on public.energy_records
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their energy records"
on public.energy_records;

create policy "Users can delete their energy records"
on public.energy_records
for delete
to authenticated
using ((select auth.uid()) = user_id);


-- =====================================================
-- 12. PREDICTION SECURITY
-- =====================================================

drop policy if exists "Users can view their predictions"
on public.solar_predictions;

create policy "Users can view their predictions"
on public.solar_predictions
for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users can add their predictions"
on public.solar_predictions;

create policy "Users can add their predictions"
on public.solar_predictions
for insert
to authenticated
with check ((select auth.uid()) = user_id);


-- =====================================================
-- 13. COMMUNITY PROJECT SECURITY
-- =====================================================

drop policy if exists "Anyone can view community projects"
on public.community_projects;

create policy "Anyone can view community projects"
on public.community_projects
for select
to anon, authenticated
using (true);

drop policy if exists "Authenticated users can create projects"
on public.community_projects;

create policy "Authenticated users can create projects"
on public.community_projects
for insert
to authenticated
with check ((select auth.uid()) = creator_id);

drop policy if exists "Creators can update their projects"
on public.community_projects;

create policy "Creators can update their projects"
on public.community_projects
for update
to authenticated
using ((select auth.uid()) = creator_id)
with check ((select auth.uid()) = creator_id);

drop policy if exists "Creators can delete their projects"
on public.community_projects;

create policy "Creators can delete their projects"
on public.community_projects
for delete
to authenticated
using ((select auth.uid()) = creator_id);


-- =====================================================
-- 14. COMMUNITY EVENT SECURITY
-- =====================================================

drop policy if exists "Anyone can view community events"
on public.community_events;

create policy "Anyone can view community events"
on public.community_events
for select
to anon, authenticated
using (true);

drop policy if exists "Authenticated users can create events"
on public.community_events;

create policy "Authenticated users can create events"
on public.community_events
for insert
to authenticated
with check ((select auth.uid()) = created_by);

drop policy if exists "Creators can update their events"
on public.community_events;

create policy "Creators can update their events"
on public.community_events
for update
to authenticated
using ((select auth.uid()) = created_by)
with check ((select auth.uid()) = created_by);

drop policy if exists "Creators can delete their events"
on public.community_events;

create policy "Creators can delete their events"
on public.community_events
for delete
to authenticated
using ((select auth.uid()) = created_by);


-- =====================================================
-- 15. EVENT REGISTRATION SECURITY
-- =====================================================

drop policy if exists "Users can view their registrations"
on public.event_registrations;

create policy "Users can view their registrations"
on public.event_registrations
for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users can register themselves"
on public.event_registrations;

create policy "Users can register themselves"
on public.event_registrations
for insert
to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can cancel their registrations"
on public.event_registrations;

create policy "Users can cancel their registrations"
on public.event_registrations
for delete
to authenticated
using ((select auth.uid()) = user_id);


-- =====================================================
-- 16. NOTIFICATION SECURITY
-- =====================================================

drop policy if exists "Users can view their notifications"
on public.notifications;

create policy "Users can view their notifications"
on public.notifications
for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users can update their notifications"
on public.notifications;

create policy "Users can update their notifications"
on public.notifications
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);


-- =====================================================
-- DATABASE SCHEMA COMPLETED
-- GREENCONNECT 3.0
-- =====================================================
