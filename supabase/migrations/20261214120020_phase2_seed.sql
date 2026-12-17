-- Seed data

insert into public.shop_settings (id, opening_hours, closed_days, wash_bays, loyalty_threshold)
values (
  1,
  jsonb_build_object(
    'monday', jsonb_build_object('open', '08:00', 'close', '18:00'),
    'tuesday', jsonb_build_object('open', '08:00', 'close', '18:00'),
    'wednesday', jsonb_build_object('open', '08:00', 'close', '18:00'),
    'thursday', jsonb_build_object('open', '08:00', 'close', '18:00'),
    'friday', jsonb_build_object('open', '08:00', 'close', '18:00'),
    'saturday', jsonb_build_object('open', '08:00', 'close', '16:00'),
    'sunday', null
  ),
  array['sunday'],
  2,
  5
)
on conflict (id) do nothing;

insert into public.services (name_fr, name_ar, price_tnd, duration_min, active)
values
  ('Lavage extérieur', 'غسيل خارجي', 30.00, 30, true),
  ('Lavage intérieur', 'غسيل داخلي', 35.00, 30, true),
  ('Formule complète', 'الباقة الكاملة', 60.00, 60, true),
  ('Détailing premium', 'عناية فاخرة', 150.00, 180, true)
on conflict (name_fr) do update set
  name_ar = excluded.name_ar,
  price_tnd = excluded.price_tnd,
  duration_min = excluded.duration_min,
  active = excluded.active;
