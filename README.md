# VoltRide Pool — powercharge.in

Website and passenger web app for pooled electric cabs from Kondapur societies to HITEC City.

- `/` website with the early-access sign-up form
- `/app/` passenger web app: OTP sign-in, book a seat, trips with boarding code, passes bought by UPI, cancel, history. Installable to the home screen.
- `/admin/` admin: departures and rider lists, pass approvals by UTR, add departures, sign-ups with CSV download
- `/privacy/` and `/terms/` drafts for legal review

Built with Next.js (static export) and Supabase. Hosted on Vercel.

## Run it locally

Needs Node.js 22.

```sh
npm install
npm run dev
```

Open http://localhost:3000. With no Supabase keys in `.env.local`, it runs in **demo mode**: data stays in your browser and the sign-in code is 123456.

## Files

| Path | What it is |
| --- | --- |
| `app/` | Pages: website, `app/` (riders), `admin/`, `privacy/`, `terms/` |
| `components/` | Screens and shared pieces |
| `lib/api.ts` | What the site needs from the backend |
| `lib/supabaseApi.ts` | The live version, on Supabase |
| `lib/demoApi.ts` | The demo version, in the browser |
| `supabase/migrations/0001_init.sql` | Tables, security rules, booking functions |
| `supabase/seed.sql` | Pilot routes and two weeks of departures |
| `supabase/functions/send-sms/` | Sends sign-in codes through MSG91 |

Deployment steps are in `HOW-TO-DEPLOY.md`.

## Rules the database enforces

- A seat is booked inside a locked transaction, so two riders can never take the last seat.
- Booking closes 10 minutes before departure; free cancellation until 15 minutes before.
- Each booking uses one ride from the rider's pass that expires soonest. Cancelling gives it back.
- A UPI reference (UTR) can only be claimed once. Rides become usable only after an admin approves the payment.
- Riders only ever see their own passes and bookings.
