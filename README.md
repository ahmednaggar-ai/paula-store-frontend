# PAULA Store Frontend

Standalone Angular e-commerce frontend for **PAULA** — currently focused on two product lines only: motorcycle **hoodies** and motorcycle **masks** (helmet-ready balaclavas).

This project is fully separated from the NestJS backend (`Paula_Store_Backend`). It currently runs against typed mock API services and is structured so switching to the real HTTP API requires only environment configuration.

## Stack

- Angular 22 (standalone components)
- TypeScript (strict)
- Angular Signals
- Angular Router + lazy-loaded feature routes
- Reactive Forms
- RxJS
- HttpClient + interceptors
- SCSS
- PrimeNG 22
- Chart.js (admin sales chart)

## Features

### Storefront
- Home, Shop, Product Details, Cart, Checkout
- About, Contact, FAQ, Order Tracking
- Filtering (category, price, size, color), sorting, search
- Image gallery, size/color selection, cart persistence
- Responsive navigation + mobile menu

### Admin (`/admin`)
- Separate admin layout (sidebar + header)
- JWT-ready auth with route guards (not menu hiding)
- Dashboard stats, sales chart, recent orders, low-stock alerts
- Products CRUD (images, price, discount, sizes, colors, stock, visibility)
- Categories, Orders, Customers, Settings

## Getting started

```bash
cd Paula_Store_Frontend
npm install
npm start
```

App URL: [http://localhost:4200](http://localhost:4200)

### Scripts

| Command | Description |
|---|---|
| `npm start` | Dev server |
| `npm run build` | Production build |
| `npm run watch` | Dev watch build |
| `npm test` | Unit tests |

## Mock admin login

When `environment.useMockApi` is `true`:

- **Email:** `admin@paula.store`
- **Password:** `Admin123!`

Protected routes use `adminGuard` / `authGuard`. Final authorization must still be enforced by the backend.

## Backend integration

Environment files:

- `src/environments/environment.ts` (development)
- `src/environments/environment.production.ts` (production)

Key flags:

```ts
apiUrl: 'http://localhost:3000/api'
useMockApi: true
```

To connect the real backend:

1. Point `apiUrl` at your Nest API.
2. Set `useMockApi: false`.
3. Keep the same REST shapes expected by the services under `src/app/core/services/`.

Services already branch on `useMockApi` and otherwise call HttpClient endpoints such as:

- `POST /api/auth/login`
- `GET/POST/PUT/DELETE /api/products`
- `GET/POST/PUT/DELETE /api/categories`
- `GET/PATCH /api/orders`
- `GET /api/customers`
- `GET /api/dashboard`

Auth interceptor attaches `Authorization: Bearer <token>`. Error interceptor logs out on `401`.

## Architecture

```text
src/app/
  core/
    auth/
    guards/
    interceptors/
    services/
    models/
    data/                # mock catalog (dev only)
  shared/
    components/
    pipes/
  features/
    storefront/
    admin/
  layouts/
    storefront-layout/
    admin-layout/
```

Business logic lives in services. Components stay presentational and use Signals for UI state.

## Design

Dark charcoal theme, white typography, orange accent (`#E85D04`), bold Oswald/Manrope typography, premium product cards, and distinct but related storefront/admin visual identities.

## Notes

- Cart state is stored in `localStorage` for the storefront session.
- Image “upload” in admin converts selected files to data URLs for mock mode; replace with real multipart upload when the API is available.
- Do not treat mock auth as production security.
