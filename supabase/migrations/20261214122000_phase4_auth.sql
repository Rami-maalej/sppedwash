-- Phase 4: auto-create profile + loyalty card for new auth users (customer by default)

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_phone text;
  v_full_name text;
begin
  v_phone := coalesce(new.phone, new.raw_user_meta_data ->> 'phone', '');
  v_full_name := coalesce(new.raw_user_meta_data ->> 'full_name', '');

  insert into public.profiles (id, full_name, phone, role, locale)
  values (
    new.id,
    v_full_name,
    v_phone,
    'customer',
    coalesce(new.raw_user_meta_data ->> 'locale', 'fr')
  )
  on conflict (id) do update
    set phone = excluded.phone,
        full_name = case when public.profiles.full_name = '' then excluded.full_name else public.profiles.full_name end,
        updated_at = now();

  insert into public.customer_cards (customer_id)
  values (new.id)
  on conflict (customer_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();
