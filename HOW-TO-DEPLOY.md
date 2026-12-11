# How to deploy VoltRide on powercharge.in

Version v2026-12-11a. Same flow as AttemptPro: GitHub Desktop → Vercel, with the database on Supabase.

## 1. Put the code in your voltride repo

1. Open the `voltride` repo in GitHub Desktop.
2. Delete the old files (`app/`, `package.json`, `README.md`, `.DS_Store`) and copy in everything from this zip.
3. Commit ("Website and passenger app v2026-12-11a") and push.

Never commit a `.env` or `.env.local` file. The `.gitignore` already blocks them.

## 2. Create the Supabase project

1. supabase.com → New project. Region: **Mumbai (ap-south-1)**.
2. SQL Editor → paste all of `supabase/migrations/0001_init.sql` → Run.
3. SQL Editor → paste `supabase/seed.sql`, change route names or times if needed → Run.
4. Project Settings → API: copy the **Project URL** and the **anon public** key.

## 3. Turn on phone sign-in

Authentication → Sign In / Providers → **Phone** → enable.

- **For testing today:** in the same screen, add test phone numbers with fixed codes (for example `919000000001` with `123456`). No SMS is sent for those.
- **For real riders (MSG91, as for AttemptPro):**
  1. In MSG91, create a DLT-approved OTP template with a variable named `otp`, under your VoltRide sender ID.
  2. Deploy the function: `supabase functions deploy send-sms --no-verify-jwt`
  3. Authentication → Hooks → **Send SMS hook** → HTTPS → paste the function URL → copy the secret it shows.
  4. `supabase secrets set MSG91_AUTH_KEY=... MSG91_TEMPLATE_ID=... SEND_SMS_HOOK_SECRET="v1,whsec_..."`

## 4. Make yourself an admin

Sign in once at `/app/` with your phone. Then in SQL Editor:

```sql
insert into public.admins (user_id) select id from auth.users where phone = '91XXXXXXXXXX';
```

## 5. Connect Vercel

1. vercel.com → Add New → Project → import `voltride`. Framework: Next.js (detected). No other build settings needed.
2. Settings → Environment Variables, add:

| Name | Value |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL from step 2 |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon public key from step 2 |
| `NEXT_PUBLIC_UPI_ID` | your business UPI ID |
| `NEXT_PUBLIC_UPI_NAME` | name shown in UPI apps, e.g. VoltRide |
| `NEXT_PUBLIC_SUPPORT_PHONE` | support number, e.g. +919XXXXXXXXX |
| `NEXT_PUBLIC_SUPPORT_EMAIL` | hello@powercharge.in |
| `NEXT_PUBLIC_BOOKING_OPEN` | `false` (keep until your lawyer confirms) |

3. Deploy. Without the two Supabase values the site runs in demo mode, which is handy for a preview link but **must not** go on powercharge.in.

## 6. Point powercharge.in at Vercel

Vercel → Project → Settings → Domains → add `powercharge.in` and `www.powercharge.in`. At your domain registrar, add the DNS records Vercel shows (usually an `A` record to Vercel's IP for `powercharge.in` and a `CNAME` for `www`). HTTPS is automatic.

Also in Supabase → Authentication → URL Configuration, set Site URL to `https://powercharge.in`.

## 7. Check it works

1. `powercharge.in` loads; submit the early-access form; it appears in `/admin/` → Sign-ups.
2. Sign in at `/app/` with a test number, fill in your details.
3. With booking still closed, you see departures and the "Booking opens soon" note.
4. Account page shows **v2026-12-11a** at the bottom.

## 8. When the lawyer says go

1. Vercel → set `NEXT_PUBLIC_BOOKING_OPEN` to `true` → Redeploy.
2. Daily routine: approve UPI payments in `/admin/` → Pass approvals (only once the money shows in your bank), check each departure's rider list, add next week's departures in Add departures.

## What is not in this version

- Live cab location on a map (comes with the driver side).
- Instant online payments (Razorpay); passes are paid by UPI and approved by hand.
- WhatsApp and SMS trip alerts beyond the sign-in code.
