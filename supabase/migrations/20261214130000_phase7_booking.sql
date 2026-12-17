-- Phase 7: booking slots, overbooking prevention, cancel/reschedule rules

-- Count overlapping active bookings for a time window.
-- Active = not cancelled/no_show.
create or replace function public.booking_overlap_count(
  p_starts_at timestamptz,
  p_ends_at timestamptz,
  p_ignore_booking_id uuid default null
)
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select count(*)::integer
  from public.bookings b
  where b.status not in ('cancelled', 'no_show')
    and (p_ignore_booking_id is null or b.id <> p_ignore_booking_id)
    and b.starts_at < p_ends_at
    and b.ends_at > p_starts_at;
$$;

-- Enforce capacity and booking rules on insert/update.
create or replace function public.enforce_booking_rules()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_bays integer;
  v_overlap integer;
  v_active_count integer;
  v_max_active integer := 3;
begin
  -- Only enforce for active bookings.
  if new.status in ('cancelled', 'no_show') then
    return new;
  end if;

  -- Lock shop settings row to serialize capacity checks (prevents race overbooking).
  select wash_bays into v_bays
  from public.shop_settings
  where id = 1
  for update;

  if v_bays is null then
    v_bays := 1;
  end if;

  -- Active booking limit per customer (pending/confirmed/in_progress).
  if new.status in ('pending', 'confirmed', 'in_progress') then
    select count(*) into v_active_count
    from public.bookings b
    where b.customer_id = new.customer_id
      and b.status in ('pending', 'confirmed', 'in_progress')
      and b.id <> coalesce(new.id, '00000000-0000-0000-0000-000000000000'::uuid);
    if v_active_count >= v_max_active then
      raise exception 'active booking limit reached';
    end if;
  end if;

  -- Overbooking prevention.
  v_overlap := public.booking_overlap_count(new.starts_at, new.ends_at, new.id);
  if v_overlap >= v_bays then
    raise exception 'slot_full';
  end if;

  return new;
end;
$$;

drop trigger if exists enforce_booking_rules_trg on public.bookings;
create trigger enforce_booking_rules_trg
before insert or update of starts_at, ends_at, status, customer_id on public.bookings
for each row execute function public.enforce_booking_rules();

-- Atomic booking creation for customers.
create or replace function public.create_booking(
  p_customer_id uuid,
  p_vehicle_id uuid,
  p_service_id uuid,
  p_starts_at timestamptz
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_duration integer;
  v_ends_at timestamptz;
  v_booking_id uuid;
  v_role text;
begin
  v_role := public.current_role();
  if auth.uid() is null then
    raise exception 'not_authenticated';
  end if;
  if v_role = 'customer' and auth.uid() <> p_customer_id then
    raise exception 'cannot book for another customer';
  end if;
  if v_role not in ('customer', 'staff', 'admin') then
    raise exception 'not_allowed';
  end if;

  select duration_min into v_duration from public.services where id = p_service_id and active = true;
  if v_duration is null then
    raise exception 'service_not_found';
  end if;

  if p_starts_at < now() then
    raise exception 'slot_in_past';
  end if;

  v_ends_at := p_starts_at + make_interval(mins => v_duration);

  insert into public.bookings (customer_id, vehicle_id, service_id, starts_at, ends_at, status)
  values (p_customer_id, p_vehicle_id, p_service_id, p_starts_at, v_ends_at, 'pending')
  returning id into v_booking_id;

  return v_booking_id;
end;
$$;

-- Cancel (customer owns booking) up to 2 hours before.
create or replace function public.cancel_booking(p_booking_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_customer_id uuid;
  v_starts_at timestamptz;
  v_status text;
begin
  select customer_id, starts_at, status into v_customer_id, v_starts_at, v_status
  from public.bookings where id = p_booking_id for update;

  if not found then raise exception 'booking_not_found'; end if;
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  if public.current_role() = 'customer' and auth.uid() <> v_customer_id then
    raise exception 'not_allowed';
  end if;
  if v_status in ('cancelled','done','no_show') then
    raise exception 'booking_not_cancellable';
  end if;
  if now() > v_starts_at - interval '2 hours' and public.current_role() = 'customer' then
    raise exception 'too_late_to_cancel';
  end if;

  update public.bookings set status = 'cancelled', updated_at = now() where id = p_booking_id;
end;
$$;

-- Reschedule (customer owns booking) up to 2 hours before.
create or replace function public.reschedule_booking(p_booking_id uuid, p_new_starts_at timestamptz)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_customer_id uuid;
  v_starts_at timestamptz;
  v_status text;
  v_service_id uuid;
  v_duration integer;
  v_new_ends timestamptz;
begin
  select customer_id, starts_at, status, service_id
  into v_customer_id, v_starts_at, v_status, v_service_id
  from public.bookings where id = p_booking_id for update;

  if not found then raise exception 'booking_not_found'; end if;
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  if public.current_role() = 'customer' and auth.uid() <> v_customer_id then
    raise exception 'not_allowed';
  end if;
  if v_status not in ('pending','confirmed') then
    raise exception 'booking_not_reschedulable';
  end if;
  if now() > v_starts_at - interval '2 hours' and public.current_role() = 'customer' then
    raise exception 'too_late_to_reschedule';
  end if;
  if p_new_starts_at < now() then raise exception 'slot_in_past'; end if;

  select duration_min into v_duration from public.services where id = v_service_id;
  if v_duration is null then raise exception 'service_not_found'; end if;
  v_new_ends := p_new_starts_at + make_interval(mins => v_duration);

  update public.bookings
  set starts_at = p_new_starts_at, ends_at = v_new_ends, status = 'pending', updated_at = now()
  where id = p_booking_id;
end;
$$;

-- Staff confirm/refuse booking.
create or replace function public.staff_set_booking_status(p_booking_id uuid, p_status text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_staff_or_admin() then
    raise exception 'not_allowed';
  end if;
  if p_status not in ('confirmed', 'cancelled', 'no_show') then
    raise exception 'invalid_status';
  end if;
  update public.bookings set status = p_status, updated_at = now() where id = p_booking_id;
  if not found then raise exception 'booking_not_found'; end if;
end;
$$;

-- Allow staff/admin to read all bookings is already in RLS.
-- Tighten: customers must not directly insert/update bookings; they use RPC.
drop policy if exists "bookings_insert_own" on public.bookings;
create policy "bookings_insert_own" on public.bookings
for insert with check (public.is_staff_or_admin());

drop policy if exists "bookings_update_own_or_staff" on public.bookings;
create policy "bookings_update_own_or_staff" on public.bookings
for update using (public.is_staff_or_admin())
with check (public.is_staff_or_admin());

-- Realtime for bookings (staff live view)
do $$
begin
  if not exists (
    select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'bookings'
  ) then
    alter publication supabase_realtime add table public.bookings;
  end if;
end $$;
