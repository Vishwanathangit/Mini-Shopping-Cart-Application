# 🛒 CartCraft — Mini Shopping Cart Application

A full-stack e-commerce Mini Shopping Cart Application where users can browse products with server-side search and pagination, manage a persistent PostgreSQL shopping cart, and complete transactional checkouts with HTTP-only JWT authentication and refresh-token rotation.

---

## 📚 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [Database Setup & Seeding](#-database-setup--seeding)
- [Running the Application](#-running-the-application)
- [API Endpoints](#-api-endpoints)
- [Authentication & Security](#-authentication--security)
- [Development Notes](#-development-notes)

---

## 🎯 Features

- 🔐 **HTTP-Only Cookie Authentication** — registration, login, logout, and `/api/auth/me` using short-lived JWT access tokens (`15m`) and rotating refresh tokens (`7d`)
- 🔄 **Refresh Token Rotation & Reuse Detection** — refresh tokens are hashed with SHA-256 before PostgreSQL storage; reused tokens revoke all active sessions for that user
- 🔍 **Server-Side Search & Pagination** — case-insensitive `ilike` search across product `name` and `description` via Drizzle ORM, paired with `450ms` frontend debounce
- 🔗 **URL Query State Persistence** — `page`, `limit`, and `search` are synchronized with React Router `useSearchParams()` so views survive refreshes and support browser Back/Forward navigation
- 🛒 **Persistent Shopping Cart** — per-user PostgreSQL `carts` and `cart_items` with stock validation and backend-calculated subtotals and totals
- 💳 **Transactional Checkout** — `POST /api/orders` runs inside a Drizzle PostgreSQL transaction with optimistic stock locking and purchase-time `productName` / `unitPrice` snapshots
- 🇮🇳 **Indian Rupee (`₹`) Formatting** — all monetary values formatted via `Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })`
- 💀 **Skeleton Loading & Error Pages** — smooth loading skeletons, empty states, confirmation dialogs, React `ErrorBoundary`, and dedicated `401`, `403`, `404`, and `500` pages
- 📱 **Fully Responsive UI** — built with Tailwind CSS v4 and shadcn/ui across mobile (`320px+`), tablet, laptop, and desktop viewports
- 🎨 **Centralized Light & Dark Theming** — all colors defined as CSS custom properties in `frontend/src/index.css` with FOUC-free theme initialization in `index.html`

---

## ⚙️ Tech Stack

### Frontend

| Technology | Version |
| :--- | :--- |
| React | `^19.3.1` |
| TypeScript | `~6.0.3` |
| Vite | `^8.4.0` |
| Zustand | `^5.1.0` |
| TanStack React Form | `^1.33.6` |
| Tailwind CSS | `^4.3.5` |
| shadcn/ui | `^4.24.1` |
| Radix UI | `^1.8.2` |
| React Router DOM | `^7.18.7` |
| Zod | `^4.6.7` |
| Axios | `^1.22.0` |
| Lucide React | `^1.87.0` |
| Sonner | `^2.0.8` |
| class-variance-authority | `^0.7.1` |
| cn | `^0.5.2` |
| tw-animate-css | `^1.4.0` |
| @fontsource-variable/geist | `^5.3.0` |

### Frontend Dev Dependencies

| Technology | Version |
| :--- | :--- |
| ESLint | `^10.15.0` |
| typescript-eslint | `^8.73.0` |
| @vitejs/plugin-react | `^6.3.0` |
| eslint-plugin-react-hooks | `^7.1.1` |
| eslint-plugin-react-refresh | `^0.5.8` |

### Backend

| Technology | Version |
| :--- | :--- |
| Node.js | `20.11+` |
| Express | `^5.3.0` |
| TypeScript | `^7.0.2` |
| Drizzle ORM | `^0.45.4` |
| Drizzle Kit | `^0.31.11` |
| node-postgres (`pg`) | `^8.23.1` |
| PostgreSQL (Supabase) | — |
| Zod | `^4.6.7` |
| jsonwebtoken | `^9.0.3` |
| bcryptjs | `^3.0.3` |
| cookie-parser | `^1.4.7` |
| Helmet | `^8.3.0` |
| CORS | `^2.8.6` |
| dotenv | `^18.0.10` |
| tsx | `^4.23.15` |

---

## 🧩 Architecture

| Layer | Where | Purpose |
| :--- | :--- | :--- |
| **Backend MVC** | `backend/src/` | Separates `routes/`, `middlewares/`, `controllers/`, `services/`, `validators/`, and `database/schema/` so business logic and Drizzle transactions stay isolated from HTTP handlers |
| **Centralized Error Handling** | `backend/src/middlewares/error.middleware.ts` | Converts `AppError`, `ZodError`, malformed JSON `SyntaxError`, CORS errors, and PostgreSQL constraint codes (`23505`, `22P02`) into consistent JSON responses |
| **Axios Single-Flight Refresh** | `frontend/src/services/api/axios-instance.ts` | Queues concurrent `401` responses while a single `POST /api/auth/refresh` request runs, preventing duplicate refresh calls and infinite retry loops |
| **Zustand State Stores** | `frontend/src/stores/` | Manages global `auth` and `cart` state through the service layer without persisting passwords or JWTs in browser storage |

---

## 📁 Project Structure

```text
Mini-Shopping-Cart-Application/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── cors.ts              # Origin-restricted CORS with credentials
│   │   │   ├── database.ts          # PostgreSQL Pool + Drizzle ORM instance
│   │   │   └── env.ts               # Zod-validated environment configuration
│   │   ├── controllers/             # Thin Express request/response handlers
│   │   ├── database/
│   │   │   ├── schema/              # Drizzle schemas & relations (7 tables)
│   │   │   ├── migrations/          # Generated SQL migrations & metadata
│   │   │   └── seed.ts              # Idempotent product seed script (INR)
│   │   ├── middlewares/             # authenticate, validate, notFound, errorHandler
│   │   ├── routes/                  # auth, product, cart, order routers
│   │   ├── services/                # Business logic & Drizzle transactions
│   │   ├── types/                   # TypeScript DTOs & Express Request augmentation
│   │   ├── utils/                   # app-error, api-response, cookie, token, password
│   │   ├── validators/              # Zod request schemas
│   │   ├── app.ts                   # Express app configuration
│   │   └── server.ts                # HTTP server & graceful shutdown
│   ├── .env.sample
│   ├── drizzle.config.ts
│   ├── tsconfig.json
│   └── package.json
│
├── frontend/
│   ├── public/
│   │   └── favicon.png
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/                  # shadcn/ui primitives & variants
│   │   │   ├── layout/              # Navbar (with mobile menu) & Footer
│   │   │   ├── common/              # ThemeProvider, ErrorBoundary, ConfirmDialog, etc.
│   │   │   ├── products/            # ProductCard & ProductGrid
│   │   │   ├── cart/                # CartItem
│   │   │   └── orders/              # OrderCard
│   │   ├── constants/               # api-endpoints.ts, error-codes.ts, routes.ts
│   │   ├── hooks/                   # useDebounce & useDocumentTitle
│   │   ├── layouts/                 # MainLayout & AuthLayout
│   │   ├── lib/                     # cn utility
│   │   ├── pages/                   # auth/, products/, cart/, orders/, errors/
│   │   ├── routes/                  # AppRouter (React.lazy), ProtectedRoute, GuestRoute
│   │   ├── schemas/                 # Zod schemas matching backend validators
│   │   ├── services/                # Axios instance + auth/product/cart/order services
│   │   ├── stores/                  # Zustand auth.store & cart.store
│   │   ├── types/                   # TypeScript interfaces matching backend DTOs
│   │   ├── utils/                   # error-handler.ts & format-currency.ts (INR)
│   │   ├── index.css                # Centralized light & dark CSS variables
│   │   ├── main.tsx
│   │   └── App.tsx
│   ├── .env.sample
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

| Tool | Version |
| :--- | :--- |
| Node.js | `20.11+` |
| npm | `10+` |
| PostgreSQL (Supabase or local) | — |

### Install Dependencies

```powershell
cd backend
npm install

cd ..\frontend
npm install
```

---

## 🌍 Environment Variables

### Backend — `backend/.env`

Copy `backend/.env.sample` to `backend/.env` and configure:

```env
PORT=5000
NODE_ENV=development

DATABASE_URL=postgresql://postgres:your_password@db.your-project-ref.supabase.co:5432/postgres

JWT_ACCESS_SECRET=your_jwt_access_secret_min_32_characters
JWT_REFRESH_SECRET=your_jwt_refresh_secret_min_32_characters

ACCESS_TOKEN_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_IN=7d

FRONTEND_URL=http://localhost:5173
```

| Variable | Description |
| :--- | :--- |
| `PORT` | Port the Express server listens on (default: `5000`) |
| `NODE_ENV` | Runtime environment (`development`, `production`, `test`) |
| `DATABASE_URL` | Supabase or local PostgreSQL connection string |
| `JWT_ACCESS_SECRET` | Secret for signing access tokens (minimum 16 characters) |
| `JWT_REFRESH_SECRET` | Separate secret for signing refresh tokens (minimum 16 characters) |
| `ACCESS_TOKEN_EXPIRES_IN` | Access token lifetime (default: `15m`) |
| `REFRESH_TOKEN_EXPIRES_IN` | Refresh token lifetime (default: `7d`) |
| `FRONTEND_URL` | Allowed frontend origin for CORS with `credentials: true` |

### Frontend — `frontend/.env`

Copy `frontend/.env.sample` to `frontend/.env` and configure:

```env
VITE_API_URL=http://localhost:5000/api
```

| Variable | Description |
| :--- | :--- |
| `VITE_API_URL` | Base URL for all Axios API requests pointing to the backend `/api` prefix |

---

## 🗄️ Database Setup & Seeding

Run from `backend/`:

```powershell
npm run db:generate   # Generate Drizzle SQL migrations from schemas
npm run db:migrate    # Apply migrations to PostgreSQL
npm run db:seed       # Seed 10 sample products in INR (idempotent)
npm run db:studio     # Optional: open Drizzle Studio
```

### Database Tables

| Table | Purpose |
| :--- | :--- |
| `users` | Registered user accounts with bcrypt password hashes |
| `products` | Product catalog (`name`, `description`, `price`, `imageUrl`, `stock`) |
| `carts` | One active cart per user (`userId` unique FK) |
| `cart_items` | Cart line items with unique `(cartId, productId)` constraint |
| `orders` | Order headers (`totalAmount`, `status` enum) |
| `order_items` | Purchase-time snapshots (`productName`, `unitPrice`, `quantity`, `subtotal`) |
| `refresh_tokens` | SHA-256 hashed refresh tokens with expiration timestamps |

---

## ▶️ Running the Application

### Backend

```powershell
cd backend
npm run dev     # Start dev server with tsx watch
npm run build   # Compile TypeScript to dist/
npm start       # Run compiled production server
```

Runs on: `http://localhost:5000`

### Frontend

```powershell
cd frontend
npm run dev     # Start Vite dev server
npm run lint    # Run ESLint
npm run build   # Type-check and build production bundle to dist/
npm run preview # Preview production build locally
```

Runs on: `http://localhost:5173`

---

## 📡 API Endpoints

### Base URL

`http://localhost:5000/api`

### Health & Authentication Routes

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Public | Server health check |
| `POST` | `/auth/register` | Public | Register a new user and create an empty cart |
| `POST` | `/auth/login` | Public | Authenticate user and set HTTP-only access/refresh cookies |
| `POST` | `/auth/refresh` | Cookie | Rotate refresh token and issue new HTTP-only cookies |
| `POST` | `/auth/logout` | Cookie | Revoke stored refresh token hash and clear cookies |
| `GET` | `/auth/me` | Protected | Return current authenticated user |

### Product Routes

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/products` | Public | Fetch products with server-side search and pagination |
| `GET` | `/products/:id` | Public | Fetch single product by UUID |

### `GET /products` — Supported Query Parameters

| Param | Type | Description |
| :--- | :--- | :--- |
| `page` | `number` | Page number (integer ≥ 1, default: `1`) |
| `limit` | `number` | Products per page (integer `1`–`50`, default: `12` backend / `8` frontend) |
| `search` | `string` | Case-insensitive search across `name` and `description` (max 100 chars) |

### Cart & Order Routes

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/cart` | Protected | Fetch logged-in user's cart with calculated subtotals & total |
| `POST` | `/cart/items` | Protected | Add product (`productId`, `quantity`) or increment quantity |
| `PATCH` | `/cart/items/:id` | Protected | Update cart item quantity (`1`–`100`, validated against stock) |
| `DELETE` | `/cart/items/:id` | Protected | Remove item from logged-in user's cart |
| `DELETE` | `/cart` | Protected | Clear all items from logged-in user's cart |
| `POST` | `/orders` | Protected | Transactional checkout from cart (snapshots items, decrements stock, clears cart) |
| `GET` | `/orders` | Protected | Fetch logged-in user's order history |
| `GET` | `/orders/:id` | Protected | Fetch single order with items (owner only) |

---

## 🔒 Authentication & Security

- Passwords are hashed with `bcryptjs` (12 salt rounds); password hashes are never returned by any endpoint.
- Access tokens (`15m`) and refresh tokens (`7d`) are signed with separate JWT secrets and stored exclusively in `httpOnly` cookies (`secure: true` and `sameSite: 'none'` in production; `sameSite: 'lax'` in local development).
- Refresh tokens are hashed with SHA-256 before database storage; if a valid refresh JWT is presented whose hash no longer exists in `refresh_tokens`, all sessions for that user are revoked.
- CORS is restricted to `FRONTEND_URL` with `credentials: true`, and `helmet` sets security headers.
- All database operations use Drizzle ORM parameterized queries with no raw SQL.

---

## 🛠️ Development Notes

- **URL state as source of truth**: `ProductsPage` reads `page`, `limit`, and `search` from React Router's `useSearchParams()`. Rapid typing is debounced (`450ms`) and in-flight requests are guarded with an `isCancelled` cleanup flag so stale responses never overwrite newer results.
- **Optimistic stock guard at checkout**: Inside `db.transaction`, `order.service.ts` verifies `products.stock >= item.quantity` and matches `products.stock` on update so concurrent checkouts cannot oversell inventory.
- **FOUC-free theme initialization**: A static inline script in `frontend/index.html` applies the `.dark` class before first paint, avoiding React 19's `<script>`-in-component warning while keeping `ThemeProvider` lightweight.
- **Route-based code splitting**: `AppRouter.tsx` lazy-loads page components with `React.lazy()` and `<Suspense>` to keep initial bundle chunks small.
