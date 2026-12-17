-- Phase 3: SMS delivery tracking

alter table public.sms_messages
  drop constraint if exists sms_messages_status_check;

alter table public.sms_messages
  add constraint sms_messages_status_check
  check (status in ('pending', 'sending', 'sent', 'delivered', 'failed'));

alter table public.sms_messages
  add column if not exists provider text,
  add column if not exists last_attempt_at timestamptz,
  add column if not exists delivered_at timestamptz,
  add column if not exists payload jsonb;

create index if not exists idx_sms_messages_dedupe_key on public.sms_messages(dedupe_key);
create index if not exists idx_sms_messages_gateway_id on public.sms_messages(gateway_id);
