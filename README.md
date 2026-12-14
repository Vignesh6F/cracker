# Agniya Crackers

A full-stack Diwali crackers storefront built with **React (Vite)**, **Tailwind CSS**, **Node/Express**, and **MongoDB**. It includes a premium storefront, customer accounts, a compliance-gated checkout, coupon pricing, sandbox/Razorpay payments, order tracking, and an admin console for catalogue, orders, customers, coupons, and store settings.

> **Regulatory notice — read before enabling orders**
>
> Fireworks and explosives are a regulated category in India. This project is a
> software implementation, **not** a licence, certification, or legal opinion.
> Online ordering and payments are deliberately blocked until **both**:
>
> 1. the deployment sets `LEGAL_ELIGIBILITY_VERIFIED=true` after independently
>    verifying applicable explosives/fireworks licences, storage and transport
>    permissions, and local municipal/transport restrictions; and
> 2. an admin enables purchasing in **Admin → Settings**.
>
> The site only accepts PIN codes listed in `SERVICEABLE_PINCODES`. There are no
> invented certifications or nationwide-delivery promises. Product names,
> ratings, reviews, and artwork are demo catalogue content. Buyers must be
> legally eligible and follow local rules and the safety instructions in
> `/safety`.

---

## Contents

- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Local setup](#local-setup)
- [Environment variables](#environment-variables)
- [Seed accounts and data](#seed-accounts-and-data)
- [Ordering and payment gate](#ordering-and-payment-gate)
- [Testing the full flow](#testing-the-full-flow)
- [API overview](#api-overview)
- [Admin console](#admin-console)
- [Product artwork](#product-artwork)
- [Deployment checklist](#deployment-checklist)
- [Known limitations](#known-limitations)

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | React 18, Vite 5, React Router 6, Tailwind CSS 3, Axios, lucide-react |
| Backend | Node 18+, Express 4, Mongoose 8, JWT, bcryptjs, Zod, Helmet, CORS, express-rate-limit, Multer |
| Database | MongoDB |
| Payments | Razorpay (when keys are configured) or built-in sandbox flow |

## Project structure

```text
cracker/
├── backend/
│   ├── src/
│   │   ├── config/        # database connection
│   │   ├── controllers/   # request handlers
│   │   ├── middleware/    # auth, RBAC, validation, rate limits, uploads, errors
│   │   ├── models/        # Mongoose models
│   │   ├── routes/        # REST routes
│   │   ├── seed/          # catalogue and demo-user seeding
│   │   ├── services/      # cart, coupon, order, payment, eligibility, email
│   │   ├── utils/         # Zod schemas and helpers
│   │   ├── app.js
│   │   └── server.js
│   ├── uploads/           # local image uploads (gitignored)
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── public/products/   # self-generated product SVGs
│   ├── scripts/           # deterministic artwork generator
│   ├── src/
│   │   ├── components/
│   │   ├── context/       # auth, cart, system config, toasts
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/         # storefront, account, admin
│   │   ├── services/      # Axios API clients
│   │   └── utils/
│   ├── .env.example
│   └── package.json
└── README.md
```

## Prerequisites

- **Node.js 18+** (Node 20/22 recommended)
- **npm**
- **MongoDB 6+** running locally, or a MongoDB Atlas connection string
- Optional: Razorpay test keys for gateway testing

## Local setup

### 1. Backend

```bash
cd cracker/backend
npm install
cp .env.example .env
# edit .env if your Mongo URI, ports, or origins differ
npm run dev        # nodemon, or: npm start
```

The API starts on `http://localhost:5000` and connects to `agniya_crackers` by
default. On first boot it auto-seeds categories, products, coupons, and demo
accounts unless `AUTO_SEED=false`.

Health check: `GET http://localhost:5000/api/health`

### 2. Frontend

In a second terminal:

```bash
cd cracker/frontend
npm install
cp .env.example .env
npm run dev
```

Open **http://localhost:5173**. Vite proxies `/api` and `/uploads` to
`http://localhost:5000` by default.

To use a different backend during development:

```bash
VITE_BACKEND_URL=http://localhost:5000 npm run dev
```

Production build:

```bash
npm run build      # output in frontend/dist
npm run preview    # preview the production build
```

## Environment variables

### Backend (`backend/.env`)

| Variable | Purpose |
| --- | --- |
| `PORT` | API port, default `5000` |
| `NODE_ENV` | `development` / `production` |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | JWT signing secret; must be at least 24 characters |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `7d` |
| `CLIENT_ORIGIN` | Comma-separated allowed browser origins |
| `PUBLIC_URL` | Public API base URL (used for uploads/references) |
| `LEGAL_ELIGIBILITY_VERIFIED` | **Master legal gate**; keep `false` until verified |
| `SERVICEABLE_PINCODES` | Comma-separated PIN codes; empty blocks all delivery |
| `ALLOW_COD` | Enables cash-on-delivery option when `true` |
| `MAX_ORDER_VALUE` | Maximum cart/order value in INR |
| `DELIVERY_FEE` | Delivery fee in INR |
| `FREE_DELIVERY_THRESHOLD` | Subtotal for free delivery in INR |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | Live/test gateway credentials; blank = sandbox |
| `RAZORPAY_WEBHOOK_SECRET` | Verifies webhook signatures |
| `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Seed admin account |
| `AUTO_SEED` | Auto-create seed data on boot (default `true`) |

### Frontend (`frontend/.env`)

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | API base URL; default `/api` (Vite proxy) |
| `VITE_SERVER_URL` | Origin for relative uploads; blank uses same origin |
| `VITE_BACKEND_URL` | Dev proxy target, not injected into the bundle |

## Seed accounts and data

Seeded on first boot:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@agniya.test` | `Admin@12345` |
| Customer | `demo@agniya.test` | `Demo@12345` |

Seed contents:

- 8 categories and 16 products (artwork in `frontend/public/products`)
- Coupons: `FESTIVE10`, `SPARKLE200`, `DIWALI15`
- One demo customer with a saved Chennai address

Change the admin password after signing in, and never use these credentials in
production. To reset demo data:

```bash
cd backend
npm run seed -- --force
```

`--force` **deletes existing catalogue/coupon/seed-user demo data** and recreates
it. Do not run it against production data.

## Ordering and payment gate

Checkout is protected by **two independent gates**:

1. `LEGAL_ELIGIBILITY_VERIFIED=true` in the backend environment.
2. **Admin → Settings → Enable online ordering**, for a verified operator.

The admin API rejects enabling ordering while the environment flag is `false`.
If either gate is closed, `/api/orders/checkout` returns `403`, and the UI shows
the paused-ordering notice instead of a payable checkout.

Additional restrictions:

- Only PIN codes in `SERVICEABLE_PINCODES` are accepted. Empty list = all blocked.
- COD is hidden and rejected unless `ALLOW_COD=true`.
- Razorpay is used only when both key variables are set. Otherwise the checkout
  uses a clearly labelled **sandbox** payment flow for testing.
- Card data is never accepted or stored by this application.
- The customer must confirm legal eligibility at checkout; the confirmation is
  stored in the order's compliance snapshot.
- Cancelling an order before dispatch restores reserved stock. Online
  cancellation is blocked after dispatch.

To test checkout in development:

```dotenv
# backend/.env
LEGAL_ELIGIBILITY_VERIFIED=true
```

Restart the backend, sign in as the admin, then enable ordering in **Admin →
Settings**. When finished, set the flag back to `false` and disable ordering.

For Razorpay test mode, set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`, restart
the API, and use Razorpay test credentials only. Configure the webhook URL as
`<PUBLIC_URL>/api/payments/webhook` and set `RAZORPAY_WEBHOOK_SECRET`.

## Testing the full flow

1. Browse the homepage → open a category or the catalogue.
2. Filter by category/price, search, and sort. Add an item to the cart.
3. As a guest, the cart persists in `localStorage`; sign in and it merges.
4. Sign in as `demo@agniya.test` / `Demo@12345`.
5. With both gates open, visit checkout, choose a saved or new address inside a
   serviceable PIN code, confirm eligibility, and place the order.
6. In sandbox mode, confirm the payment from the order confirmation page.
7. Sign in as admin → **Orders** to confirm, pack, ship, and deliver the order,
   update payment status, or cancel before dispatch.
8. Use **Track order** with the order number and checkout contact to follow it.

Guest carts are stored under `agniya_guest_cart`. Coupons are always validated
server-side; guests are prompted to sign in before applying one.

## API overview

All API routes are under `/api`. Responses use `{ success, message, ... }`.

| Area | Routes |
| --- | --- |
| Auth | `POST /auth/register`, `/auth/login`, `/auth/logout`, `/auth/forgot-password`, `/auth/reset-password`; `GET /auth/me`; `PUT /auth/profile`, `/auth/password`; address CRUD under `/auth/addresses` |
| Products | `GET /products`, `GET /products/:slug`; admin CRUD under `/products/admin/*`, image upload at `/products/upload-image` |
| Categories | `GET /categories`; admin list/create/update/delete |
| Cart | `GET /cart`; item add/update/remove; clear cart; apply/remove coupon |
| Orders | `POST /orders/checkout`; `GET /orders/mine`, `/orders/:id`; `POST /orders/:id/cancel`; public `GET /orders/track` |
| Payments | `POST /payments/:orderNumber/initiate`, `/confirm-sandbox`, `/verify`; webhook `POST /payments/webhook` |
| Coupons | `GET /coupons/active`; admin list/create/update/delete |
| Admin | `GET /admin/dashboard`, `/admin/orders`, `/admin/customers`, `/admin/settings`; order status/payment/cancel; settings update |
| System | `GET /system/config`; newsletter subscription at `POST /newsletter/subscribe` |

Security features include bcrypt password hashing, JWT auth, role-based access
control, Zod request validation, Helmet headers, CORS allow-listing, rate
limiting on auth/sensitive endpoints, ownership checks on orders, and centralized
error handling. Uploads are limited to images and stored in `backend/uploads`.

## Admin console

`/admin` (admin role only):

- **Dashboard** — orders, revenue, pending work, low stock, recent orders
- **Products** — CRUD, image upload, pricing, discounts, stock, flags
- **Orders** — search/filter, status progression, payment status, cancellation
- **Customers** — profiles, addresses, spend, order history
- **Categories** — create/edit with image upload; deletion blocked while products exist
- **Coupons** — percentage/flat discounts, limits, expiry, activation
- **Settings** — ordering gate, PIN/service config visibility, compliance checklist

## Product artwork

All catalogue artwork is deterministic, self-contained SVG generated by:

```bash
cd frontend
node scripts/generate-art.mjs
```

No external image hosts are required. Admin-uploaded images are stored locally
under `backend/uploads`.

## Deployment checklist

- [ ] Replace all seed credentials and set a strong `JWT_SECRET`.
- [ ] Set `NODE_ENV=production`, real `MONGODB_URI`, and exact `CLIENT_ORIGIN`.
- [ ] Serve the built frontend over HTTPS and set `VITE_API_URL` accordingly.
- [ ] Verify all explosives/fireworks licensing, storage, transport, and local
      permissions independently before setting the legal flag.
- [ ] Populate only genuinely serviceable `SERVICEABLE_PINCODES`.
- [ ] Decide and document whether COD is actually supported.
- [ ] Configure Razorpay live/test keys and webhook secret; verify webhooks.
- [ ] Replace the console email adapter with a transactional email provider.
- [ ] Move uploads to durable object storage; add backups and monitoring.
- [ ] Review privacy, returns/refunds, and safety copy with a qualified adviser.
- [ ] Change admin credentials and remove demo accounts/data.

## Known limitations

- Email delivery is a console stub. In development, password-reset tokens are
  returned by the API and logged by the server; production must wire a provider.
- Ratings, review counts, testimonials, and product artwork are demo content.
- Coupons and orders are validated server-side, but there is no automated test
  suite in this repository.
- Local disk uploads are suitable for development only.
- The application does not provide legal advice or certification. Enabling
  ordering is an operator responsibility after independent verification.
