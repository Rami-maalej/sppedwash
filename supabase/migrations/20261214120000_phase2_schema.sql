-- Phase 2: schema, RLS, indexes, seed data
create extension if not exists pgcrypto;

-- Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text not null unique,
  role text not null default 'customer' check (role in ('customer', 'staff', 'admin')),
  locale text not null default 'fr' check (locale in ('fr', 'ar')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Customer cards (loyalty)
create table if not exists public.customer_cards (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null unique references public.profiles(id) on delete cascade,
  qr_token text not null unique default encode(gen_random_bytes(16), 'hex'),
  paid_washes_in_cycle integer not null default 0 check (paid_washes_in_cycle between 0 and 5),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Vehicles
create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id) on delete cascade,
  plate text not null,
  model text not null default '',
  created_at timestamptz not null default now()
);

-- Services
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  name_fr text not null unique,
  name_ar text not null,
  price_tnd numeric(10,2) not null check (price_tnd >= 0),
  duration_min integer not null check (duration_min > 0),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Bookings
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id) on delete cascade,
  vehicle_id uuid references public.vehicles(id) on delete set null,
  service_id uuid not null references public.services(id) on delete restrict,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'in_progress', 'done', 'cancelled', 'no_show')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint bookings_time_order check (ends_at > starts_at)
);

-- Washes
create table if not exists public.washes (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id) on delete restrict,
  booking_id uuid references public.bookings(id) on delete set null,
  service_id uuid not null references public.services(id) on delete restrict,
  staff_id uuid not null references public.profiles(id) on delete restrict,
  is_free boolean not null default false,
  idempotency_key text not null unique,
  created_at timestamptz not null default now(),
  voided_at timestamptz
);

-- Shop settings (single row)
create table if not exists public.shop_settings (
  id integer primary key default 1 check (id = 1),
  opening_hours jsonb not null default '{}'::jsonb,
  closed_days text[] not null default '{}',
  wash_bays integer not null default 1 check (wash_bays > 0),
  loyalty_threshold integer not null default 5 check (loyalty_threshold = 5),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- SMS messages
create table if not exists public.sms_messages (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.profiles(id) on delete set null,
  type text not null,
  body text not null,
  status text not null default 'pending' check (status in ('pending', 'sent', 'failed')),
  gateway_id text,
  attempts integer not null default 0 check (attempts >= 0),
  error text,
  dedupe_key text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);


-- Helper: current user's role (security definer to avoid RLS recursion)
create or replace function public.current_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_staff_or_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('staff', 'admin')
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;


-- updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists set_customer_cards_updated_at on public.customer_cards;
create trigger set_customer_cards_updated_at before update on public.customer_cards
for each row execute function public.set_updated_at();

drop trigger if exists set_bookings_updated_at on public.bookings;
create trigger set_bookings_updated_at before update on public.bookings
for each row execute function public.set_updated_at();

drop trigger if exists set_shop_settings_updated_at on public.shop_settings;
create trigger set_shop_settings_updated_at before update on public.shop_settings
for each row execute function public.set_updated_at();

drop trigger if exists set_sms_messages_updated_at on public.sms_messages;
create trigger set_sms_messages_updated_at before update on public.sms_messages
for each row execute function public.set_updated_at();

-- Prevent users from changing their own role
create or replace function public.prevent_role_self_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.role() = 'service_role' then
    return new;
  end if;
  if new.role is distinct from old.role then
    if auth.uid() = old.id and not public.is_admin() then
      raise exception 'Users cannot change their own role';
    end if;
    if not public.is_admin() then
      raise exception 'Only admin can change roles';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists prevent_role_self_change on public.profiles;
create trigger prevent_role_self_change before update on public.profiles
for each row execute function public.prevent_role_self_change();

-- Prevent customers from changing loyalty counter; only staff/admin can update card
create or replace function public.prevent_customer_card_counter_tamper()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.role() = 'service_role' then
    return new;
  end if;
  if not public.is_staff_or_admin() then
    raise exception 'Only staff or admin can update customer cards';
  end if;
  return new;
end;
$$;

drop trigger if exists prevent_customer_card_counter_tamper on public.customer_cards;
create trigger prevent_customer_card_counter_tamper before update on public.customer_cards
for each row execute function public.prevent_customer_card_counter_tamper();

-- Indexes
create index if not exists idx_profiles_phone on public.profiles(phone);
create index if not exists idx_profiles_role on public.profiles(role);
create index if not exists idx_customer_cards_customer_id on public.customer_cards(customer_id);
create index if not exists idx_vehicles_customer_id on public.vehicles(customer_id);
create index if not exists idx_bookings_customer_id on public.bookings(customer_id);
create index if not exists idx_bookings_starts_at on public.bookings(starts_at);
create index if not exists idx_bookings_status on public.bookings(status);
create index if not exists idx_washes_customer_id on public.washes(customer_id);
create index if not exists idx_washes_staff_id on public.washes(staff_id);
create index if not exists idx_washes_created_at on public.washes(created_at desc);
create index if not exists idx_sms_messages_customer_id on public.sms_messages(customer_id);
create index if not exists idx_sms_messages_status on public.sms_messages(status);
