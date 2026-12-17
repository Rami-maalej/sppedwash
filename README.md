# SpeedWash

Mobile-first car wash web app (Tunisia) — Next.js (App Router) + Supabase. FR/AR (RTL), phone login (signed cookie), QR scan adds a wash automatically, online booking, staff QR scan, loyalty (5 paid → 6th free), SMS via Android gateway.

## Stack
- Next.js 16 (App Router), TypeScript strict, Tailwind
- Supabase: Postgres/Auth/RLS/Realtime
- SMS: [SMS Gateway for Android](https://sms-gate.app) (real SIM), cloud mode
- Zod, Vitest, Playwright

## Local setup
1. `npm install`
2. Copy `.env.example` to `.env.local` and fill values.
3. `npm run dev` → http://localhost:3000

## Environment
See `.env.example`. Never expose `SUPABASE_SERVICE_ROLE_KEY` or SMS credentials to the browser.

- `SMS_PROVIDER=console` (default) logs SMS to server console (no real SMS).
- `SMS_PROVIDER=android_gateway` + `SMS_GATE_URL/USERNAME/PASSWORD` sends real SMS.

## Supabase setup
1. Create a Supabase project.
2. Apply migrations in order from `supabase/migrations/` (SQL Editor): schema → RLS → seed → service_role_bypass → phase3_sms → phase4_auth → phase6_wash → phase7_booking.
3. Auth → Providers: enable **Phone**. Configure the Send SMS Hook (HTTP) to `https://<your-domain>/api/auth/send-sms` and set `SEND_SMS_HOOK_SECRET`.
4. Database → Replication: ensure `bookings` is in the realtime publication (migration also attempts this).
5. Create first admin: sign up by phone, then `update public.profiles set role='admin' where phone='+216XXXXXXXX';`

## Android SMS gateway phone setup
1. Install “SMS Gateway for Android” on a dedicated Android phone with a SIM.
2. Use cloud server mode; create credentials.
3. Set `SMS_PROVIDER=android_gateway`, `SMS_GATE_URL=https://api.sms-gate.app/3rdparty/v1/messages`, username/password (and optional device id).
4. Configure webhook to `https://<your-domain>/api/sms/webhook` (events `sms:delivered`, `sms:failed`) and set `SMS_GATE_WEBHOOK_SECRET`.
5. Test from `/fr/admin/sms` (admin login required; or `SMS_ALLOW_UNAUTHED_TEST=true` in dev only).

## If the phone is offline
- SMS are queued/logged as `pending/failed`; **washes and bookings are never cancelled** because of SMS.
- Check `/fr/admin/dashboard` SMS log and use **Resend** once the phone is back online.
- Verify the gateway phone has power, signal, SIM credit, and the app running.

## Backups
- Enable Supabase automated backups (Pro) or schedule `pg_dump` of the database.
- Keep migrations in git (source of truth for schema).

## Vercel deployment
1. Import the GitHub repo in Vercel (framework: Next.js).
2. Add all environment variables from `.env.example` in Project Settings → Environment Variables (Production, Preview, Development):
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
   - SMS provider variables if you want real SMS (`SMS_PROVIDER=android_gateway`, etc.)
3. Deploy. The build itself no longer requires env vars (pages that need them are dynamic), so missing vars will not break the build.
4. After deploy, set `NEXT_PUBLIC_SITE_URL` / pass your domain to the QR generator:
   `npm run qr -- https://<your-domain>` → updates `public/qr-shop.png` (points to `/scan`).

## Roles & key routes
- Customer: `/fr/login`, `/fr/book`, `/fr/dashboard`, `/fr/scan` (QR scan records a wash)
- Staff: `/fr/admin/staff` (scan/search, start/finish wash, live bookings)
- Admin: `/fr/admin/dashboard` (services/hours/bays/staff, stats, SMS log, CSV export)

## Scripts
- `npm run dev` / `npm run build` / `npm run start`
- `npm run lint` / `npm run typecheck` / `npm run qr -- <base-url>`
- `npm run test` (unit) / `npm run test:e2e`

## Staff guide
See `docs/staff-guide-fr.md` and `docs/staff-guide-ar.md`.
