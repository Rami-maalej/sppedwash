-- Allow trusted server-side (service_role) operations to update roles and counters.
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
