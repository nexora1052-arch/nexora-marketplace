# NEXORA Marketplace (frontend prototype)
React + Vite + Tailwind. Prices in NGN.

## Run
`npm install` then `npm run dev`

## Deploy to Netlify
1. Push this folder to GitHub, then "Add new site > Import from Git" in Netlify.
2. Build command `npm run build`, publish directory `dist` (already in `netlify.toml`).
3. SPA redirects are set in `netlify.toml` and `public/_redirects`.
Optional env vars: `VITE_ADMIN_DEMO=true` (shows the demo admin page), `VITE_CHECKOUT_ENDPOINT` (your backend checkout URL).

## Prototype-only (not safe for real customers)
- Accounts, products, orders and carts live in LocalStorage: per browser, not shared, editable by anyone. Passwords are checked for length and never stored, so "log in" only matches an email in this browser.
- Products marked "Sample item" are fictional. Sample products use emoji tiles; seller-uploaded images are displayed in the catalogue and are stored as small base64 data URLs in LocalStorage (prototype only).
- The admin page is a UI demo and is hidden unless `VITE_ADMIN_DEMO=true`; it additionally requires an `admin` role in the local demo profile. This is not secure authorization. Real admin access must be enforced on the server.
- Orders are saved as unpaid/awaiting payment when no provider endpoint is configured. The frontend has no control to mark an order paid; only a verified server-side provider webhook should do that.

## Backend needed before launch
1. Auth (e.g. Supabase Auth, Firebase Auth or custom) with hashed passwords, email verification, and server-side roles (buyer, seller, admin).
2. Database (Postgres recommended) for users, shops, products, orders, reviews, reports, with row-level access rules.
3. File storage/CDN for product images.
4. Payments: a Nigeria-supported provider (e.g. Paystack or Flutterwave). Server creates the transaction with a secret key, buyer pays on the provider's hosted page, a signature-verified webhook marks the order paid. See `src/services/payments.js`.
5. Stock checks and order creation in server transactions; seller payouts/escrow; KYC for sellers; moderation tools; audit logs.
6. Replace `src/services/storage.js` with API calls; the UI does not need to change much.
