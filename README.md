# PAULA Store Frontend

Angular storefront and admin dashboard for **PAULA** motorcycle apparel (hoodies and helmet-ready masks).

The app talks to the live API at `https://paula-store-backend-production.up.railway.app/api`. Set `useMockApi` to `true` in the environment file only when you want the local mock catalog instead of that API.

## Stack

- Angular 22 (standalone components)
- TypeScript (strict)
- Angular Signals
- Angular Router with lazy-loaded routes
- Reactive Forms
- RxJS and HttpClient
- SCSS
- PrimeNG and Chart.js (admin sales chart)

## Features

### Storefront

- Home, shop, product details, cart, and checkout
- About, contact, FAQ, and order tracking
- Category, price, size, and search filters, plus sorting
- Cart saved in `localStorage`
- Prices shown in EGP

### Admin (`/admin`)

- Login and logout with a JWT from the API
- Route guards protect the dashboard (hiding a menu item is not enough)
- Stats, sales chart, recent orders, and low-stock products
- Products: create, edit, delete, and show or hide
- Categories, orders, customers, and settings
- Product and category images upload through the shared image endpoint (maximum 8 images per product)

## Getting started

The live API is already running. Then:

```bash
cd Paula_Store_Frontend
npm install
npm start
```

App: [http://localhost:4200](http://localhost:4200)

| Command | Description |
|---|---|
| `npm start` | Dev server |
| `npm run build` | Production build |
| `npm run watch` | Dev watch build |
| `npm test` | Unit tests |

## Environment

- Development: `src/environments/environment.ts`
- Production: `src/environments/environment.production.ts`

```ts
apiUrl: 'https://paula-store-backend-production.up.railway.app/api'
useMockApi: false
tokenStorageKey: 'paula_admin_token'
userStorageKey: 'paula_admin_user'
```

The login form starts empty. The browser can suggest a login it has saved for this site. After `npm run seed` in the API, the admin account is `admin@paula.store` / `Admin123!` (from the API `.env`).

## Auth

| Action | Request |
|---|---|
| Sign in | `POST /api/auth/login` with `{ email, password }` |
| Sign out | `POST /api/auth/logout` with `Authorization: Bearer <accessToken>` |

The access token and user are stored in `localStorage`. Logout calls the API first, then removes `paula_admin_token` and `paula_admin_user`. The API blacklists that token, so a later dashboard request with it returns `401`. Any other `401` also sends the admin back to `/admin/login`.

Roles accepted by the dashboard: `admin` and `manager`.

## API the dashboard uses

Base URL: `https://paula-store-backend-production.up.railway.app/api`

Protected calls send `Authorization: Bearer <accessToken>`. Errors use `{ "message": "..." }`.

| Method | Path | Who |
|---|---|---|
| `POST` | `/api/auth/login` | Public |
| `POST` | `/api/auth/logout` | Admin |
| `GET` | `/api/dashboard` | Admin |
| `GET` | `/api/products` | Public list. Admin list includes drafts |
| `GET` | `/api/products/slug/:id` | Public. `:id` may be an id or a slug |
| `GET` | `/api/products/:id` | Public |
| `GET` | `/api/products/:id/related?limit=4` | Public |
| `POST` | `/api/products` | Admin |
| `PUT` | `/api/products/:id` | Admin |
| `PATCH` | `/api/products/:id/visibility` | Admin |
| `DELETE` | `/api/products/:id` | Admin |
| `GET` | `/api/categories` | Public. Bare array |
| `GET` | `/api/categories/slug/:slug` | Public |
| `POST` / `PUT` / `DELETE` | `/api/categories` | Admin |
| `GET` | `/api/orders` | Admin. Query: `search`, `status`, `customerId` |
| `GET` | `/api/orders/:id` | Admin |
| `PATCH` | `/api/orders/:id/status` | Admin. Body: `{ "status": "shipped" }` |
| `POST` | `/api/orders` | Public checkout |
| `GET` | `/api/orders/track` | Public. Query: `orderNumber`, `email` |
| `GET` | `/api/customers` | Admin |
| `GET` | `/api/customers/:id` | Admin |
| `POST` | `/api/uploads/images` | Admin. Also `POST /api/uploads` |
| `GET` | `/api/storefront/bootstrap` | Public |
| `GET` | `/api/storefront/shop-meta` | Public. Price filter currency is `EGP` |
| `GET` | `/api/faqs` | Public |
| `POST` | `/api/contact` | Public |
| `POST` | `/api/newsletter` | Public |

Product list responses are `{ data, total, page, pageSize }`. Orders, categories, and customers are bare arrays.

Register these routes before `/:id` on the API: `GET /api/orders/track`, `GET /api/products/slug/:id`, `GET /api/categories/slug/:slug`.

### Images

`POST /api/uploads/images` accepts multipart field `files` (bulk) or `file` (one image). JPEG, PNG, WebP, and GIF. At most 8 images per request, and a product can store at most 8 image URLs. The admin form sends `attach=false` and saves the returned URLs with the product or category.

### Checkout rules the API must match

- The client sends `productId`, `size`, `color`, and `quantity`. The API sets prices from the catalog.
- Sale price is `price * (1 - discountPercent / 100)`, rounded to 2 decimals.
- Shipping is `0` when the amount after discount is at least `150`, otherwise `12`.
- New orders start as `pending`. Moving an order to `shipped` without a tracking number sets one.

## Layout

```text
src/app/
  core/          auth, guards, interceptors, services, models
  shared/        components and pipes
  features/      storefront and admin pages
  layouts/       storefront and admin shells
```

Services own the HTTP calls. Pages keep UI state in Signals.

## Design

Dark charcoal surfaces, white type, orange accent `#E85D04`.
