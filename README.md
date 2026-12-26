# SnappyEats

Cashless campus dining: students top up a wallet and pay vendors by QR code; vendors track orders and print receipts.

## Running it

```sh
npm install
npm run dev
```

Then open http://localhost:5173.

## Demo mode (default)

The app runs in **demo mode** unless you turn it off, so it can be tested and presented without real accounts:

- Picking **Student** or **Vendor** on the first screen signs you in straight away as a sample user. No email or password.
- Wallet top-ups, card payments, orders and profile edits are simulated and stored in the browser's `localStorage`. Nothing is sent to Supabase or Paystack, and no card is charged. The card form has a "Fill in test card details" button.
- Each new demo session starts with ₦5,000 and two past orders. Logging out resets it.
- Shareable links skip the role screen: `/?as=student` or `/?as=vendor`.

To use the real Supabase sign-in and Paystack flow, create `.env.local` with:

```
VITE_DEMO_MODE=false
```

and restart the dev server.

## Tech stack

- Vite + React + TypeScript
- Tailwind CSS with shadcn/ui components
- Supabase (auth, database, edge functions for Paystack), used only when demo mode is off

## Deploying

`npm run build` writes a static site to `dist/`, which any static host (Netlify, Vercel, Cloudflare Pages, GitHub Pages) can serve.
