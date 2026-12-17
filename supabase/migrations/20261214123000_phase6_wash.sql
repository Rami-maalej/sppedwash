-- Phase 6: wash completion, loyalty cycle, void

-- Complete a wash in a single transaction:
--   checks the staff role, locks the card, inserts the wash,
--   updates the loyalty counter, marks the booking done.
create or replace function public.complete_wash(
  p_staff_id uuid,
  p_customer_id uuid,
  p_booking_id uuid,
  p_idempotency_key text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_counter integer;
  v_is_free boolean;
  v_wash_id uuid;
  v_booking_service_id uuid;
begin
  -- When called with an authenticated user, enforce staff role and match staff_id.
  if auth.uid() is not null then
    if not public.is_staff_or_admin() then
      raise exception 'Only staff or admin can complete washes';
    end if;
    if auth.uid() <> p_staff_id then
      raise exception 'staff_id must match the caller';
    end if;
  end if;

  -- Idempotency: same key returns the existing wash (double tap safe).
  if exists (select 1 from public.washes where idempotency_key = p_idempotency_key) then
    return jsonb_build_object(
      'ok', true,
      'skipped', true,
      'wash_id', null,
      'is_free', null,
      'counter_after', null
    );
  end if;

  -- Lock the customer card row.
  select paid_washes_in_cycle into v_counter
  from public.customer_cards
  where customer_id = p_customer_id
  for update;

  if not found then
    raise exception 'customer card not found';
  end if;

  -- Loyalty rule: a cycle allows 5 paid washes; the 6th is free and restarts the cycle.
  if v_counter >= 5 then
    v_is_free := true;
  else
    v_is_free := false;
  end if;

  -- The booking must exist and belong to the customer.
  select service_id into v_booking_service_id
  from public.bookings
  where id = p_booking_id and customer_id = p_customer_id;

  if not found then
    raise exception 'booking not found or does not belong to the customer';
  end if;

  -- Insert the wash.
  insert into public.washes (customer_id, booking_id, service_id, staff_id, is_free, idempotency_key)
  values (p_customer_id, p_booking_id, v_booking_service_id, p_staff_id, v_is_free, p_idempotency_key)
  returning id into v_wash_id;

  -- Update the loyalty counter.
  if v_is_free then
    update public.customer_cards
    set paid_washes_in_cycle = 0
    where customer_id = p_customer_id;
  else
    update public.customer_cards
    set paid_washes_in_cycle = v_counter + 1
    where customer_id = p_customer_id;
  end if;

  -- Mark the booking done.
  update public.bookings
  set status = 'done', updated_at = now()
  where id = p_booking_id;

  return jsonb_build_object(
    'ok', true,
    'skipped', false,
    'wash_id', v_wash_id,
    'is_free', v_is_free,
    'counter_after', (select paid_washes_in_cycle from public.customer_cards where customer_id = p_customer_id)
  );
end;
$$;

-- Recalculate a customer's loyalty counter from non-voided paid washes
-- in the current cycle (cycles restart after a free wash).
create or replace function public.recalc_customer_counter(p_customer_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
  v_cycle_start timestamptz := '-infinity'::timestamptz;
begin
  select coalesce(max(created_at), '-infinity'::timestamptz)
  into v_cycle_start
  from public.washes
  where customer_id = p_customer_id
    and is_free = true;

  select count(*) into v_count
  from public.washes
  where customer_id = p_customer_id
    and is_free = false
    and voided_at is null
    and created_at > v_cycle_start;

  update public.customer_cards
  set paid_washes_in_cycle = v_count
  where customer_id = p_customer_id;
end;
$$;

-- Admin-only: void a wash (set voided_at) and recalculate the counter.
create or replace function public.void_wash(p_wash_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_customer_id uuid;
begin
  if auth.uid() is not null and not public.is_admin() then
    raise exception 'Only admin can void washes';
  end if;

  update public.washes
  set voided_at = now()
  where id = p_wash_id and voided_at is null
  returning customer_id into v_customer_id;

  if v_customer_id is null then
    raise exception 'wash not found';
  end if;

  perform public.recalc_customer_counter(v_customer_id);
end;
$$;
