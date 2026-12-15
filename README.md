# Sureliner Logistics

Premium, responsive logistics web application for **Sureliner Logistics** (Shipping and Mailing Service) — Abuja, Nigeria.

Slogans: **RELIABLE. FAST. SECURE.** / **YOUR PARCEL, OUR PRIORITY.**

This codebase transforms the previous KudiKart demo into a Sureliner-branded platform with:
- Public marketing website
- Shipment booking flow
- Paystack-ready payment flow (secure server-side verification scaffold)
- Multi-carrier tracking portal (official carrier links)
- Customer dashboard
- Admin dashboard
- Firebase-ready data/auth/rules scaffolding
- Cloud Functions scaffolding for Paystack webhook/verify and tracking emails

## Tech stack

- React 18 + Vite + TypeScript
- Tailwind CSS
- React Router
- Lucide React icons
- Framer Motion (available)
- Firebase (Auth / Firestore / Storage) — modular SDK scaffolding
- React Hook Form + Zod
- TanStack Query (available)
- Paystack inline checkout (frontend) + Cloud Functions verification scaffold (server-side)

## What is implemented

### Public pages
- `/` Home (hero with Book / Pay / Track, carrier dropdown + tracking number)
- `/about`
- `/services` and `/services/:slug`
- `/import-export`
- `/how-it-works`
- `/track-shipment` (also `/track`)
- `/book`
- `/pay`
- `/contact`
- `/faq`
- `/privacy` (also `/privacy-policy`)
- `/terms-and-conditions` (also `/terms`)

### Auth / app
- `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`
- `/dashboard/*` customer portal (overview, bookings, shipments, tracking, payments, invoices, notifications, profile, settings)
- `/admin/*` admin portal (overview, shipments, shipment detail, customers, payments, invoices, notifications, services, pricing, content)

### Key logistics behaviors
- **Internal booking reference** is generated at booking (e.g. `SLB-...`).
- **Internal tracking ID** is generated at booking (e.g. `SL-...`) for internal reference only.
- **Carrier tracking number is NOT issued at booking.** It is issued by admin only after payment is verified and shipment is processing/confirmed.
- **Tracking portal** uses `src/config/carriers.ts` and opens official carrier tracking URLs (with safe URL encoding and 17TRACK fallback).
- **Terms & Conditions + Privacy acceptance** is mandatory (unchecked by default) during booking and stored on the booking record.
- **Separated statuses** are modeled:
  - Payment: `unpaid`, `payment_pending`, `paid`, `payment_failed`, `refund_pending`, `refunded`
  - Shipment: `awaiting_payment`, `payment_confirmed`, `processing`, `ready_for_dispatch`, `dispatched`, `in_transit`, `out_for_delivery`, `delivered`, `cancelled`
  - Tracking issuance: `not_issued`, `processing`, `issued`, `email_pending`, `email_sent`, `email_failed`

## Demo mode (current default)

The app runs in **local demo mode** when Firebase is not configured (`VITE_DEMO_MODE=true` or missing Firebase config). Demo mode uses localStorage for:
- demo auth/session
- demo shipments/bookings
- demo payments/invoices
- demo notifications

Demo accounts:
- Customer: `customer@sureliner.demo` / `demo1234`
- Admin: `admin@sureliner.demo` / `admin1234`

Demo payment behavior:
- Without `VITE_PAYSTACK_PUBLIC_KEY`, the Pay Now page can run a **simulated demo payment** (clearly labeled, no real charge).
- With `VITE_PAYSTACK_PUBLIC_KEY`, the Paystack inline checkout opens. The frontend records the callback as **pending server-side verification** (it does NOT mark payment as verified paid). Real verification must happen via Cloud Functions webhook/verify.

## Paystack (secure setup)

### Frontend (safe)
Set only the public key:
```env
VITE_PAYSTACK_PUBLIC_KEY=pk_test_xxxxxxxxxxxxxxxxxxxxx
```

### Backend / Cloud Functions (required for real verification)
Set secrets (never as `VITE_` vars):
```bash
firebase functions:secrets:set PAYSTACK_SECRET_KEY
firebase functions:secrets:set EMAIL_PROVIDER_API_KEY
firebase functions:secrets:set EMAIL_FROM
```

Cloud Functions scaffold: `functions/src/index.ts`
- `paystackWebhook` — verifies Paystack signature, validates amount/currency/reference, idempotent payment confirmation.
- `verifyPaystackPayment` — server-side verification endpoint scaffold (protect with Firebase Auth admin check before production use).
- `sendTrackingEmail` — tracking email scaffold (wire to Resend/SendGrid/SES).

**Important:** Do not trust frontend success redirects. Only server-side Paystack verification/webhook should mark a payment as paid.

## Firebase setup

1. Create a Firebase project (separate project for Sureliner; do not reuse KudiKart project/data).
2. Enable Authentication (Email/Password) and Firestore.
3. Copy `.env.example` to `.env` and fill Firebase values.
4. Apply Firestore rules from `firestore.rules`.
5. Deploy Cloud Functions from `functions/` when ready.

## Local development

```bash
npm install
npm run dev
```

Build:
```bash
npm run build
```

## SPA routing

`vercel.json` includes a rewrite rule so nested routes (e.g. `/dashboard/shipments`, `/admin/shipments/:id`) work on refresh in Vercel deployments.

## Brand assets

- Logo recreated as SVG components in `src/components/common/Logo.tsx` (based on provided Sureliner flyer reference).
- Favicon: `public/favicon.svg`
- Flyer reference image (provided by user): `src/assets/images/sureliner-flyer-reference.png`

## Business details (configured)

- Name: Sureliner Logistics
- Category: Shipping and Mailing Service
- Address: Millenium Building, opposite NNPC Tower, Central Business District, Abuja 900103, Federal Capital Territory, Nigeria
- Phone: 0813 420 2759
- Email: surelinerco@gmail.com
- Slogans: "RELIABLE. FAST. SECURE." / "YOUR PARCEL, OUR PRIORITY."
- Google Maps: https://maps.google.com/?q=Sureliner+Logistics+Abuja

Fields not confirmed from business documents (pricing, social links, exact hours) are left editable/configurable and should be confirmed before production. Business contact email is set to surelinerco@gmail.com.

## Notes / production checklist

- Replace demo/localStorage data flows with Firestore-backed services.
- Enforce admin role checks in Cloud Functions (token verification) before enabling admin endpoints.
- Configure Paystack webhook URL to the deployed `paystackWebhook` function.
- Configure a real email provider in `sendTrackingEmail`.
- Confirm real pricing, service availability, and legal terms with Sureliner.
- Do not claim carrier partnerships or live carrier API integrations.
"# sureliner-logistics" 
