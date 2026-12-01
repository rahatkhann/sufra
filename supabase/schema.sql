-- Sufra schema for Supabase (Postgres). Mirrors src/data/types.ts.
-- Run in the Supabase SQL editor on a fresh project.

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null,
  handle text unique not null check (handle ~ '^[a-z0-9_]{2,24}$'),
  school text,
  grad_year text,
  bio text,
  tint text not null default '#C9B79C',
  created_at timestamptz not null default now()
);

-- certified: named certifier. team: Sufra team confirmed it. listed: the
-- restaurant publicly says it's fully halal, Sufra check pending.
create type halal_path as enum ('certified', 'team', 'listed');
create type slaughter as enum ('hand', 'machine');

create table public.restaurants (
  id text primary key,
  name text not null,
  cuisine text not null,
  neighborhood text not null,
  address text not null,
  price smallint not null check (price between 1 and 3),
  lat double precision not null,
  lng double precision not null,
  dishes text[] not null default '{}',
  motif text not null default 'bowl',

  halal_path halal_path not null,
  certifier text,
  verified_at date not null,
  -- NULL = not confirmed yet. Never guess these.
  zabiha boolean,
  slaughter slaughter,
  serves_alcohol boolean,
  serves_pork boolean,
  halal_note text,
  source_label text not null,
  source_url text not null,

  constraint certifier_named check (halal_path <> 'certified' or certifier is not null)
);

create table public.ratings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles on delete cascade,
  restaurant_id text not null references public.restaurants on delete cascade,
  score numeric(2,1) not null check (score between 1 and 5 and (score * 2) = floor(score * 2)),
  review text,
  dish text,
  photo_path text,
  created_at timestamptz not null default now(),
  unique (user_id, restaurant_id)
);

create table public.likes (
  rating_id uuid references public.ratings on delete cascade,
  user_id uuid references public.profiles on delete cascade,
  primary key (rating_id, user_id)
);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  rating_id uuid not null references public.ratings on delete cascade,
  user_id uuid not null references public.profiles on delete cascade,
  body text not null check (length(body) between 1 and 500),
  created_at timestamptz not null default now()
);

create table public.follows (
  follower_id uuid references public.profiles on delete cascade,
  followee_id uuid references public.profiles on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, followee_id),
  check (follower_id <> followee_id)
);

create table public.want_to_try (
  user_id uuid references public.profiles on delete cascade,
  restaurant_id text references public.restaurants on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, restaurant_id)
);

create index on public.ratings (restaurant_id);
create index on public.ratings (user_id, created_at desc);
create index on public.comments (rating_id, created_at);

-- Per-restaurant aggregate for list screens.
create view public.restaurant_scores as
  select restaurant_id, round(avg(score), 2) as avg_score, count(*) as rating_count
  from public.ratings group by restaurant_id;

-- ── Row level security ────────────────────────────────────────────────────
-- Browsing is public (the pitch: "browse for free"); writing needs an account
-- and you can only write as yourself. Restaurants are edited by the team in
-- the dashboard, never from the app.

alter table public.profiles enable row level security;
alter table public.restaurants enable row level security;
alter table public.ratings enable row level security;
alter table public.likes enable row level security;
alter table public.comments enable row level security;
alter table public.follows enable row level security;
alter table public.want_to_try enable row level security;

create policy "read all" on public.profiles for select using (true);
create policy "edit self" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "read all" on public.restaurants for select using (true);

create policy "read all" on public.ratings for select using (true);
create policy "write own" on public.ratings for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "read all" on public.likes for select using (true);
create policy "write own" on public.likes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "read all" on public.comments for select using (true);
create policy "write own" on public.comments for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "read all" on public.follows for select using (true);
create policy "write own" on public.follows for all using (auth.uid() = follower_id) with check (auth.uid() = follower_id);

create policy "read own" on public.want_to_try for select using (auth.uid() = user_id);
create policy "write own" on public.want_to_try for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Photos: create a public bucket named "photos" in Storage, then:
-- create policy "upload own" on storage.objects for insert
--   with check (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);

-- ── Group dinners, community checks, partly halal menus, privacy ──────────

-- Partly halal places: which items are halal, and which to skip.
alter table public.restaurants add column halal_scope text not null default 'full' check (halal_scope in ('full', 'partial'));
-- [{ "name": "Lamb chops", "halal": true }, { "name": "Beef", "halal": false }]
alter table public.restaurants add column halal_items jsonb not null default '[]';

-- Privacy. A private profile's ratings still count toward averages, without a name.
alter table public.profiles add column is_private boolean not null default false;
alter table public.profiles add column hide_from_everyone boolean not null default false;
-- Each person's halal standard, so a group dinner can combine them.
alter table public.profiles add column halal_standard jsonb;

create table public.follow_requests (
  requester_id uuid not null references public.profiles on delete cascade,
  target_id uuid not null references public.profiles on delete cascade,
  created_at timestamptz not null default now(),
  primary key (requester_id, target_id)
);

-- Community checks. A flag never edits a listing; the team re-checks it.
create table public.halal_checks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles on delete cascade,
  restaurant_id text not null references public.restaurants on delete cascade,
  kind text not null check (kind in ('confirm', 'flag')),
  how text[] not null default '{}',
  flag text check (flag in ('notHalal', 'certExpired', 'alcohol', 'pork', 'menu', 'other')),
  note text check (char_length(note) <= 500),
  photo_path text,
  created_at timestamptz not null default now(),
  constraint flag_has_reason check (kind <> 'flag' or flag is not null)
);

create table public.plans (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references public.profiles on delete cascade,
  place_ids text[] not null check (array_length(place_ids, 1) between 2 and 3),
  created_at timestamptz not null default now()
);
create table public.plan_members (
  plan_id uuid not null references public.plans on delete cascade,
  user_id uuid not null references public.profiles on delete cascade,
  vote text,
  primary key (plan_id, user_id)
);

alter table public.follow_requests enable row level security;
alter table public.halal_checks enable row level security;
alter table public.plans enable row level security;
alter table public.plan_members enable row level security;

create policy "see own" on public.follow_requests for select using (auth.uid() in (requester_id, target_id));
create policy "send own" on public.follow_requests for insert with check (auth.uid() = requester_id);
create policy "withdraw or answer" on public.follow_requests for delete using (auth.uid() in (requester_id, target_id));

create policy "read all" on public.halal_checks for select using (true);
create policy "write own" on public.halal_checks for insert with check (auth.uid() = user_id);

create policy "members read" on public.plans for select
  using (exists (select 1 from public.plan_members m where m.plan_id = id and m.user_id = auth.uid()));
create policy "create own" on public.plans for insert with check (auth.uid() = created_by);
create policy "members read" on public.plan_members for select
  using (exists (select 1 from public.plan_members m where m.plan_id = plan_id and m.user_id = auth.uid()));
create policy "creator adds" on public.plan_members for insert
  with check (exists (select 1 from public.plans p where p.id = plan_id and p.created_by = auth.uid()));
create policy "vote own" on public.plan_members for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
