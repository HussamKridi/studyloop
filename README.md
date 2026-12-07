# StudyLoop — El marketplace del material de estudio

> *Todo lo que necesitas para estudiar, en un solo lugar.*

Full-stack marketplace for buying and selling new and second-hand study materials.
The whole user interface is in Spanish. Code and docs are in English.

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Framer Motion · Lucide ·
Firebase Authentication · Cloud Firestore · Firebase Storage · Firebase Admin SDK · Vercel.

---

## Status

| Area | State |
|---|---|
| UI, routing, SEO, responsive layout | Built and checked in a production build (`next build` + browser screenshots) |
| Server API (orders, listings, reviews, messages, admin) | Built and typechecked; **not yet run against a real Firebase project** |
| Firestore / Storage rules and indexes | Written; **not yet deployed or tested in the emulator** |
| Payments | Not processed. The architecture is ready for payments (see below) |

Until Firebase is connected, set `NEXT_PUBLIC_DEMO_MODE=true` for a **read-only preview** built from the sample catalogue. A banner marks the preview, and sign-in, selling and orders stay disabled.

---

## Architecture

```
Browser ──(Firebase Auth ID token)──▶ Next.js route handlers (/api/*) ──▶ Firebase Admin SDK ──▶ Firestore / Storage
   │                                     ▲ verifies token, role claim, input (zod), state transitions
   ├── Firebase Storage (direct upload, rules: own folder, images ≤ 5 MB)
   └── Firestore real-time listeners (read-only): conversations, messages, notifications
```

* **All writes go through the server.** The Firestore rules deny every client write. Route handlers verify the ID token (`verifyIdToken(token, checkRevoked=true)`), check ownership and role, validate input with zod, and run multi-document changes in transactions. These include stock reservation, order state machines, rating aggregates and favourite counters.
* **The Next.js route handlers are the server tier.** We use them instead of Cloud Functions because they deploy with the app on Vercel and don't need the Firebase Blaze plan. Moving any of them to Cloud Functions later is a straight move, because they only use the Admin SDK.
* **Admins** are identified by a Firebase custom claim (`admin: true`), set with `npm run set-admin`. The server checks the claim on every `/api/admin/*` call. The UI check is cosmetic only.
* **Public pages are server-rendered** with the Admin SDK for SEO: home, browse, category, product, and seller pages. Product pages emit dynamic metadata, Open Graph tags and `schema.org/Product` JSON-LD. `sitemap.xml` and `robots.txt` are generated.
* **Private data:** `users/{uid}` holds only public profile fields. Email lives in `userPrivate/{uid}`, which only the owner and admins can read. A shipping address is stored only on the order, where only the buyer, the seller and admins can see it.

### Firestore collections

| Collection | Purpose |
|---|---|
| `users/{uid}` (+ `favorites/{productId}`) | Public profile, rating aggregate, sales count |
| `userPrivate/{uid}` | Email (private) |
| `usernames/{username}` | Username uniqueness |
| `categories/{slug}` | Admin-editable taxonomy (falls back to defaults in code) |
| `products/{id}` | Listings with denormalised seller snippet, `searchKeywords`, counters |
| `orders/{id}` | One order per seller; items snapshot, status history, payment fields |
| `conversations/{id}` (+ `messages/{id}`) | Buyer–seller chat, one per buyer and product |
| `reviews/{orderId}` | Purchase-verified review (id = order → one per order) |
| `notifications/{id}` | In-app notifications (real-time bell) |
| `reports/{id}` | Moderation reports |

### Orders and payments

* Checkout re-reads prices and stock inside a transaction, so the client cart is never trusted. It creates one order per seller with status `pendiente`, and reserves stock. Cancelling restores the stock.
* Allowed transitions are enforced in `src/app/api/orders/[id]/route.ts`:
  - The seller can move an order from *pendiente* to *confirmado*, then *preparando envío*, then *enviado*.
  - Only the buyer can confirm *entregado*.
  - Either party can cancel while the order is *pendiente* or *confirmado*.
* `paymentStatus` starts as `offline`: the buyer and seller arrange payment themselves, in person or with the shipment. **No code path marks an order as paid.** Integrated payments plug in as follows:
  1. Create a Stripe PaymentIntent in a new route and set `paymentMethod: "online"`, `paymentStatus: "pending"`.
  2. Verify the signature in `src/app/api/payments/webhook/route.ts`. Only that webhook may set `paymentStatus: "paid"`.

### Search

Firestore has no full-text search. The server fetches up to 300 candidates with indexed equality filters (status, category, new or second-hand). It then filters by text, price, condition, location, university, level and rating, and ranks the results in memory. This works fine for an early catalogue. Past a few thousand active listings, use Algolia, Typesense or Meilisearch, plugged into `src/lib/server/catalog.ts`.

---

## Setup

### 1. Firebase project

1. Create a project at <https://console.firebase.google.com>.
2. **Authentication** → enable **Email/Password** and **Google**. Under *Settings → Authorized domains*, add your Vercel domain.
3. **Authentication → Templates**: set the template language to **Spanish** for verification and password-reset emails.
4. **Firestore Database** → create it in production mode.
5. **Storage** → create the default bucket.
6. **Project settings → General → Your apps** → add a Web app and copy its config.
7. **Project settings → Service accounts** → *Generate new private key*.

### 2. Environment

```bash
cp .env.example .env.local
# fill in NEXT_PUBLIC_FIREBASE_* and the service account:
base64 -w0 service-account.json   # → FIREBASE_SERVICE_ACCOUNT_BASE64
```

Never commit `.env.local` or the service-account JSON. The `FIREBASE_*` variables without the `NEXT_PUBLIC_` prefix stay on the server.

### 3. Rules, indexes, data

```bash
npm install
npx firebase-tools login
npx firebase-tools use --add                 # select your project
npm run deploy:rules                         # firestore rules + indexes + storage rules
npm run seed                                 # categories
npm run seed -- --samples                    # optional: sample sellers/products (remove with npm run remove-samples)
```

### 4. Run

```bash
npm run dev            # http://localhost:3000
```

Register and verify your email, then make yourself an admin:

```bash
npm run set-admin -- tu@correo.com    # then sign out and in again
```

### Local emulators (optional)

```bash
npx firebase-tools emulators:start
# in .env.local: NEXT_PUBLIC_USE_FIREBASE_EMULATORS=true, FIRESTORE_EMULATOR_HOST=127.0.0.1:8080,
# FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099, FIREBASE_STORAGE_EMULATOR_HOST=127.0.0.1:9199
```

---

## Deploy to Vercel

1. Push the repo to GitHub, then go to **Vercel → Add New Project** and import it. The framework is detected as Next.js.
2. Add every variable from `.env.example` under *Settings → Environment Variables*. Set `NEXT_PUBLIC_SITE_URL` to the production URL and leave `NEXT_PUBLIC_DEMO_MODE` unset.
3. Deploy, then add the Vercel domain to Firebase Auth's authorised domains.

## Test checklist once Firebase is connected

- [ ] Register with email: the verification email arrives in Spanish; selling and buying are blocked until the email is verified.
- [ ] Google sign-in; password reset.
- [ ] Publish a listing with 3 photos; edit it; pause, reactivate and mark it sold; delete it.
- [ ] A second account favourites it and messages the seller; the seller sees the message in real time.
- [ ] Checkout with in-person collection, then with shipping (an address is required); stock decreases.
- [ ] Seller confirms and ships; buyer confirms reception, then leaves a review; the seller rating updates on the listings.
- [ ] Cancel an order: the stock is restored.
- [ ] Report a listing, then remove it as admin; suspend a user (they can't sign in and their listings are paused).
- [ ] Rules: a signed-in user cannot read another user's order, conversation or `userPrivate` document, or write any collection from the browser console.

## Scripts

| Command | |
|---|---|
| `npm run dev` / `build` / `start` | Next.js |
| `npm run typecheck` / `lint` | Static checks |
| `npm run seed [-- --samples]` | Seed categories and optional sample data |
| `npm run remove-samples` | Delete the sample data |
| `npm run set-admin -- email [--remove]` | Grant or revoke the admin role |
| `npm run deploy:rules` | Deploy Firestore and Storage rules and indexes |

## Prepared for later

University-specific marketplaces and campus discovery (the `university` field is already filtered), student verification (a custom claim), integrated payments (see above), featured listings (the `featured` flag is managed by admins), coupons and promotions, loyalty points, recommendations, and multi-language support. User-facing strings sit in components and `src/lib/constants.ts`, ready to be extracted into a message catalogue.
