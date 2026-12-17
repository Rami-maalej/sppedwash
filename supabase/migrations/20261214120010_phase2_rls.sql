-- Phase 2: RLS policies

alter table public.profiles enable row level security;
alter table public.customer_cards enable row level security;
alter table public.vehicles enable row level security;
alter table public.services enable row level security;
alter table public.bookings enable row level security;
alter table public.washes enable row level security;
alter table public.shop_settings enable row level security;
alter table public.sms_messages enable row level security;

-- PROFILES
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
for select using (id = auth.uid() or public.is_staff_or_admin());

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
for insert with check (id = auth.uid() and role = 'customer');

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
for update using (id = auth.uid() or public.is_admin())
with check (id = auth.uid() or public.is_admin());

-- CUSTOMER CARDS
drop policy if exists "cards_select_own" on public.customer_cards;
create policy "cards_select_own" on public.customer_cards
for select using (customer_id = auth.uid() or public.is_staff_or_admin());

drop policy if exists "cards_insert_staff" on public.customer_cards;
create policy "cards_insert_staff" on public.customer_cards
for insert with check (public.is_staff_or_admin());

drop policy if exists "cards_update_staff" on public.customer_cards;
create policy "cards_update_staff" on public.customer_cards
for update using (public.is_staff_or_admin())
with check (public.is_staff_or_admin());

-- VEHICLES
drop policy if exists "vehicles_select_own" on public.vehicles;
create policy "vehicles_select_own" on public.vehicles
for select using (customer_id = auth.uid() or public.is_staff_or_admin());

drop policy if exists "vehicles_insert_own" on public.vehicles;
create policy "vehicles_insert_own" on public.vehicles
for insert with check (customer_id = auth.uid() or public.is_staff_or_admin());

drop policy if exists "vehicles_update_own" on public.vehicles;
create policy "vehicles_update_own" on public.vehicles
for update using (customer_id = auth.uid() or public.is_staff_or_admin())
with check (customer_id = auth.uid() or public.is_staff_or_admin());

drop policy if exists "vehicles_delete_own" on public.vehicles;
create policy "vehicles_delete_own" on public.vehicles
for delete using (customer_id = auth.uid() or public.is_staff_or_admin());

-- SERVICES (public read active; admin manage)
drop policy if exists "services_select_public" on public.services;
create policy "services_select_public" on public.services
for select using (active = true or public.is_staff_or_admin());

drop policy if exists "services_insert_admin" on public.services;
create policy "services_insert_admin" on public.services
for insert with check (public.is_admin());

drop policy if exists "services_update_admin" on public.services;
create policy "services_update_admin" on public.services
for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "services_delete_admin" on public.services;
create policy "services_delete_admin" on public.services
for delete using (public.is_admin());

-- BOOKINGS
drop policy if exists "bookings_select_own" on public.bookings;
create policy "bookings_select_own" on public.bookings
for select using (customer_id = auth.uid() or public.is_staff_or_admin());

drop policy if exists "bookings_insert_own" on public.bookings;
create policy "bookings_insert_own" on public.bookings
for insert with check (customer_id = auth.uid() or public.is_staff_or_admin());

drop policy if exists "bookings_update_own_or_staff" on public.bookings;
create policy "bookings_update_own_or_staff" on public.bookings
for update using (customer_id = auth.uid() or public.is_staff_or_admin())
with check (customer_id = auth.uid() or public.is_staff_or_admin());

-- WASHES (sensitive: only staff/admin insert/update; customers read own)
drop policy if exists "washes_select_own" on public.washes;
create policy "washes_select_own" on public.washes
for select using (customer_id = auth.uid() or public.is_staff_or_admin());

drop policy if exists "washes_insert_staff" on public.washes;
create policy "washes_insert_staff" on public.washes
for insert with check (public.is_staff_or_admin() and staff_id = auth.uid());

drop policy if exists "washes_update_staff" on public.washes;
create policy "washes_update_staff" on public.washes
for update using (public.is_staff_or_admin())
with check (public.is_staff_or_admin());

-- SHOP SETTINGS (public read, admin manage)
drop policy if exists "shop_settings_select_public" on public.shop_settings;
create policy "shop_settings_select_public" on public.shop_settings
for select using (true);

drop policy if exists "shop_settings_insert_admin" on public.shop_settings;
create policy "shop_settings_insert_admin" on public.shop_settings
for insert with check (public.is_admin());

drop policy if exists "shop_settings_update_admin" on public.shop_settings;
create policy "shop_settings_update_admin" on public.shop_settings
for update using (public.is_admin()) with check (public.is_admin());

-- SMS MESSAGES (staff/admin only; customers never see SMS log)
drop policy if exists "sms_select_staff" on public.sms_messages;
create policy "sms_select_staff" on public.sms_messages
for select using (public.is_staff_or_admin());

drop policy if exists "sms_insert_staff" on public.sms_messages;
create policy "sms_insert_staff" on public.sms_messages
for insert with check (public.is_staff_or_admin());

drop policy if exists "sms_update_staff" on public.sms_messages;
create policy "sms_update_staff" on public.sms_messages
for update using (public.is_staff_or_admin()) with check (public.is_staff_or_admin());
