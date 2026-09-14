# Sahmlot E-Commerce

[English](README.md) | [ភាសាខ្មែរ](README.kh.md)

Sahmlot is a full-stack fashion e-commerce platform for a Cambodia-made natural-fiber clothing brand. It combines a customer storefront, account and checkout flows, an admin dashboard, a REST API, and a relational database in one npm workspaces monorepo.

The project is built with **Next.js 16 + React 19 + TypeScript** on the frontend, **Express 5 + Sequelize 6** on the backend, and **PostgreSQL 15** for persistent data. **Stripe** handles hosted checkout, **Cloudinary** handles uploaded images, and **Docker Compose** can run the complete local stack.

> Project status: **working development/MVP stage**. The main end-to-end commerce architecture and many features are implemented. It is suitable for local development, learning, demos, and continued product development, but it still needs the production-readiness work described in [Current stage and readiness](#current-stage-and-readiness) before serving real customers.

## Table of contents

- [What the project does](#what-the-project-does)
- [Current stage and readiness](#current-stage-and-readiness)
- [Technology stack](#technology-stack)
- [System architecture](#system-architecture)
- [Features](#features)
- [Repository structure](#repository-structure)
- [Data model](#data-model)
- [API overview](#api-overview)
- [Quick start with Docker](#quick-start-with-docker)
- [Local Node.js development](#local-nodejs-development)
- [Environment variables](#environment-variables)
- [Commands](#commands)
- [Testing and code quality](#testing-and-code-quality)
- [Deployment notes](#deployment-notes)
- [Troubleshooting](#troubleshooting)
- [Further documentation](#further-documentation)

## What the project does

The application covers the main journeys of a modern clothing store:

1. A visitor browses the home page, category pages, collections, search results, and product details.
2. The visitor can register or sign in, then maintain a profile, address, wishlist, recently viewed list, and cart.
3. Products can contain images and multiple variants such as color, size, SKU, price, and stock quantity.
4. A customer creates an order and starts a Stripe Checkout Session.
5. Stripe redirects the customer to success or cancellation pages and sends signed events to the backend webhook.
6. An administrator uses the admin portal to manage products, variants, categories, collections, brands, navigation menus, orders, and users.

Although the backend package is historically named `sneaker-api` and the default database is `sneaker_db`, the current frontend identity and catalog are for **Sahmlot natural-fiber clothing**.

## Current stage and readiness

### Implemented now

- Working monorepo with frontend and backend npm workspaces
- Responsive storefront and product discovery pages
- Customer and administrator authentication using JWT
- Catalog, hierarchical categories, variants, inventory fields, filtering, and search
- Cart, wishlist, favorites, likes, reviews, recently viewed items, addresses, and profiles
- Orders, coupons, Stripe Checkout integration, and Stripe webhook handling
- Admin dashboard for core catalog and order operations
- PostgreSQL models and Sequelize relationships
- Swagger/OpenAPI UI, health endpoint, Dockerfiles, and local Docker Compose workflow
- Basic Jest tests plus opt-in database integration tests for category hierarchy/filtering

### Maturity assessment

| Area | Current stage | Notes |
|---|---|---|
| Product scope | MVP / active development | Major commerce flows exist, but final business rules and UX should be validated. |
| Frontend | Functional development build | Broad page and component coverage; no dedicated frontend test suite is currently configured. |
| Backend | Functional REST API | Layered Routes → Controllers → Services design with validation and authorization. |
| Database | Development-ready | Sequelize models are extensive; development startup uses schema synchronization. |
| Integrations | Implemented but credential-dependent | Stripe payment and Cloudinary upload flows require valid test or production credentials. |
| Automated testing | Early | Basic unit checks and optional database integration coverage exist; critical commerce paths need more tests. |
| Containers | Development and production targets provided | Root Compose intentionally selects the development stages and enables live reload. |
| Production readiness | Not complete | Requires secure secrets, migrations, observability, backups, production Compose/orchestration, security review, and fuller testing. |

### Recommended work before production

- Replace development defaults and rotate all JWT, database, Stripe, Cloudinary, and admin credentials.
- Use versioned Sequelize migrations in production; do not rely on `sequelize.sync({ alter: true })` for production schema changes.
- Create a production deployment definition that uses each Dockerfile's `runner` stage instead of the development stages selected by `docker-compose.yml`.
- Add frontend tests, API endpoint tests, authorization tests, Stripe webhook tests, and full checkout end-to-end tests.
- Add rate limiting, security headers, request-size limits, structured logging, monitoring, alerting, and an audit of CORS/cookie settings.
- Define database backup, restore, rollback, and disaster-recovery procedures.
- Confirm stock reservation, payment idempotency, coupon concurrency, refund, cancellation, tax, shipping, and privacy rules.
- Run accessibility, responsive-browser, performance, and security reviews.

## Technology stack

### Frontend (`apps/web`)

| Technology | Version | Responsibility |
|---|---:|---|
| Next.js | 16.2.4 | React framework, App Router, routing, layouts, build, and server/client rendering |
| React / React DOM | 19.2.4 | Component-based user interface |
| TypeScript | 5.x | Static typing for frontend code |
| Tailwind CSS | 4.2.4 | Utility-first styling |
| PostCSS / Autoprefixer | 8.5 / 10.5 | CSS processing and browser prefixing |
| TanStack Query | 5.101.4 | Server-state fetching, caching, mutations, and invalidation |
| Axios | 1.18.1 | HTTP client for the Express API |
| Zustand | 5.0.14 | Lightweight client state, including authentication/UI stores |
| Formik | 2.4.9 | Form state and submission |
| Zod | 4.4.3 | Schema-based validation |
| Radix UI / shadcn | 1.x / 4.6 | Accessible UI primitives and component patterns |
| Framer Motion | 12.38 | UI animation |
| Swiper | 12.1 | Touch-friendly collection/content sliders |
| Lucide React | 1.31 | Icons |
| Sonner | 2.0.7 | Toast notifications |
| `clsx`, `tailwind-merge`, `class-variance-authority` | current locked versions | Conditional classes and component variants |
| ESLint | 9.x | Frontend static analysis |

The web app uses the **App Router**. Its `dev` command explicitly uses Webpack (`next dev --webpack`) even though modern Next.js also supports Turbopack.

### Backend (`apps/api`)

| Technology | Version | Responsibility |
|---|---:|---|
| Node.js | 20.9+ locally; 22 Alpine in Docker | JavaScript runtime |
| Express | 5.2.1 | REST API and middleware pipeline |
| ES Modules | package setting | Native `import`/`export` module system |
| Sequelize | 6.37.8 | ORM, models, relationships, queries, and schema synchronization |
| PostgreSQL / `pg` | PostgreSQL 15 / `pg` 8.22 | Relational database and Node.js driver |
| JWT / `jsonwebtoken` | 9.0.3 | Access and refresh token signing/verification |
| bcrypt | 6.0.0 | Password hashing |
| express-validator | 7.3.1 | Request validation middleware |
| Multer | 2.0.2 | Multipart file upload handling |
| Cloudinary SDK | 2.9.0 | Remote product/profile image storage |
| Stripe SDK | 22.3.2 | Checkout Sessions, payment status, and webhook verification |
| CORS | 2.8.6 | Browser-origin access policy |
| dotenv | 17.2.3 | Environment configuration loading |
| Swagger JSDoc / Swagger UI Express | 6.3 / 5.0 | OpenAPI generation and interactive API documentation |
| Jest / Supertest | 30.2 / 7.2 | Unit/integration test tooling |
| Nodemon | 3.1.11 | Backend development auto-reload |
| ESLint / Prettier | 8.39 / 3.8 | Backend linting and formatting |

### Infrastructure and development tools

| Tool | Use |
|---|---|
| npm workspaces | Manages `apps/web` and `apps/api` from one root lockfile |
| Docker | Multi-stage development and production images for both applications |
| Docker Compose | Runs frontend, API, PostgreSQL, named volumes, health checks, and an isolated network |
| GNU Make | Short aliases for setup, development, build, test, migration, and Docker commands |
| GitHub Actions configuration | A backend CI definition exists under `apps/api/.github/workflows`; GitHub only auto-discovers workflows under the repository-root `.github/workflows`, so relocate it if repository-wide CI is required |

## System architecture

```text
Browser
   │
   │ HTTP on localhost:3000
   ▼
Next.js 16 / React 19 frontend
   │  Axios + TanStack Query
   │  REST requests to /v1/api
   ▼
Express 5 API on localhost:3001
   │  Routes → middleware → controllers → services
   │  Sequelize ORM
   ▼
PostgreSQL 15 on localhost:5432

External services:
Express API ──► Cloudinary (image storage)
Express API ──► Stripe (Checkout and payment APIs)
Stripe      ──► POST /api/webhooks/stripe (signed webhook events)
```

### Frontend architecture

- `app/` contains route segments, layouts, loading UI, error/not-found UI, and pages.
- `components/` contains storefront, reusable UI, and admin components.
- `hooks/` wraps API operations such as authentication, cart, categories, products, orders, payment, reviews, and wishlist.
- `context/` provides cart, wishlist, and recently viewed state to the component tree.
- `store/` contains Zustand stores for authentication and UI state.
- `lib/api.ts` creates the Axios client using `NEXT_PUBLIC_API_URL`.
- `lib/adapters.ts` translates backend data into frontend view models.
- `lib/validations.ts` and `lib/zodFormikAdapter.ts` connect form schemas and Formik.
- `public/` contains static storefront imagery and framework assets.

### Backend architecture

The API follows a layered flow:

```text
HTTP request
  → route
  → validation/authentication/role/upload middleware
  → controller
  → service
  → Sequelize model
  → PostgreSQL
  → ApiResponse or centralized error middleware
```

- **Routes** map HTTP methods and paths.
- **Middleware** validates inputs, verifies JWTs, enforces roles, handles uploads, and normalizes errors.
- **Controllers** translate HTTP requests/responses to application calls.
- **Services** implement business and data-access behavior.
- **Models** define tables, fields, and associations.
- **Webhooks** process Stripe events with the raw request body required for signature verification.

The Stripe webhook is registered before `express.json()` in `app.js`; changing that order will break Stripe signature verification.

### Docker architecture

The root `docker-compose.yml` creates:

- `frontend`: Next.js development container on port `3000`
- `api`: Express/Nodemon development container on port `3001`
- `postgres`: PostgreSQL 15 Alpine on port `5432`
- `sahmlot-network`: internal bridge network
- `postgres_data`: persistent database volume
- separate `node_modules` volumes and a `.next` cache volume to avoid host/container conflicts

The API waits for the PostgreSQL health check. Both application Dockerfiles run as the non-root `node` user and include separate `development` and production `runner` stages.

## Features

### Customer storefront

- Editorial home page with hero, promotions, categories, collections, brand marquee, feature content, and trust information
- Clothing catalog routes for Men/Women category trees and nested slugs
- Shop, category, search, and product-detail pages
- Product filtering by supported catalog fields such as category/subcategory, collection, brand, price, size, and color
- Popular products and server-provided filter options
- Product images, compare-at pricing, variants, sizes, colors, SKU, and stock fields
- Product quick-view modal and recently viewed history
- Responsive navigation, configurable navigation menus, announcement bar, footer, cart drawer, loading UI, and navigation progress

### Customer account and social features

- Registration, login, logout, refresh-token flows, and current-user lookup
- Customer profile and password changes
- Address create/read/update/delete
- Wishlist, favorites, product likes, reviews, and recently viewed items
- Order history and individual order detail pages

### Cart, checkout, and orders

- Authenticated cart retrieval
- Add, update quantity, remove one item, and clear cart
- Coupon records and protected coupon lookup
- Order creation and checkout history/detail
- Stripe Checkout Session creation
- Payment status lookup/verification endpoints
- Stripe webhook endpoint using raw-body signature verification
- Checkout success and cancellation pages
- Administrator order status updates

### Admin portal

- Separate administrator login page and role-protected backend endpoints
- Overview dashboard
- Product creation, editing, deletion, filtering, and image input
- Product variant creation and stock/price fields
- Category hierarchy management
- Brand, collaboration-brand, and collection management
- Configurable navigation menu management and reordering
- Order listing, order detail, and status management
- User listing and administrator creation endpoints

## Repository structure

```text
.
├── apps/
│   ├── api/                 # Express REST API
│   │   ├── migrations/      # Versioned/manual migration files
│   │   ├── scripts/         # Migration runner scripts
│   │   ├── src/
│   │   │   ├── config/      # DB, Cloudinary, Stripe, Swagger, admin seed
│   │   │   ├── constants/   # Shared backend enums/constants
│   │   │   ├── controllers/ # HTTP controllers
│   │   │   ├── middlewares/ # Auth, role, validation, uploads, errors
│   │   │   ├── models/      # Sequelize models and associations
│   │   │   ├── routes/      # REST route declarations
│   │   │   ├── services/    # Business/data-access logic
│   │   │   ├── utils/       # JWT, errors, responses, async helpers
│   │   │   └── webhooks/    # Stripe webhook handler
│   │   ├── tests/           # Jest and database integration tests
│   │   ├── app.js           # Express composition and server startup
│   │   └── Dockerfile       # API development/production stages
│   └── web/                 # Next.js frontend
│       ├── app/             # App Router pages and layouts
│       ├── components/      # Storefront, admin, and UI components
│       ├── context/         # React context providers
│       ├── hooks/           # TanStack Query/API hooks
│       ├── lib/             # API client, adapters, validation, utilities
│       ├── public/          # Static assets
│       ├── store/           # Zustand stores
│       ├── types/           # TypeScript domain types
│       └── Dockerfile       # Web development/production stages
├── docs/                    # Architecture and feature/API documentation
├── .env.example             # Root Docker environment template
├── docker-compose.yml       # Complete local development stack
├── Makefile                 # Common command aliases
├── package.json             # Root workspace scripts
└── package-lock.json        # Reproducible dependency lockfile
```

## Data model

The Sequelize layer includes these main entities:

| Domain | Models / relationships |
|---|---|
| Identity | `User` has one `UserProfile` and one `UserAddress`; users can have customer/admin roles |
| Catalog | `Product` belongs to `Category`, `Brand`, and `Collection`; categories support parent/child hierarchy |
| Product detail | A product has many `ProductImage`, `ProductVariant`, and `Reviews`, and many-to-many `Tag` records |
| Engagement | Users and products connect through `Wishlist`, `Favorite`, and `ProductLike`; `RecentlyViewed` records browsing history |
| Cart | A user cart contains `CartItems` linked to products/variants |
| Commerce | `Order` has many `OrderItems`; order items reference products and optional variants |
| Payment | An order has a payment record used to track Stripe-related state |
| Promotion | `Coupon` and `CouponUsage` represent discounts and redemption history |
| Content/navigation | `CollabBrand` and `NavigationMenu` support storefront merchandising/navigation |

Important deletion rules include `CASCADE` for dependent user/product records, `SET NULL` for optional catalog ownership, and `RESTRICT` where historical commerce references should be preserved. Review the model definitions before changing deletion behavior.

## API overview

- Base URL: `http://localhost:3001/v1/api`
- Health check: `GET http://localhost:3001/health`
- Swagger UI: `http://localhost:3001/api-docs`
- Alternative Swagger UI: `http://localhost:3001/v1/api-docs`
- Stripe webhook: `POST http://localhost:3001/api/webhooks/stripe`

### Route groups

| Prefix | Purpose | Typical access |
|---|---|---|
| `/auth` | Login, admin login, logout, registration, access-token refresh | Public/session |
| `/user` | Current profile, password/profile changes, users, admin creation | Customer/Admin |
| `/address` | Customer shipping/contact address CRUD | Customer |
| `/admin` | Admin overview/statistics | Admin |
| `/product` | Catalog list, search, filters, popular items, detail, product mutation | Public read/Admin write |
| `/product-variant` | Variant lookup and management | Mixed/Admin write |
| `/category` | Enums, category tree/list/detail, category management | Public read/Admin write |
| `/collection` | Collection list and management | Public read/Admin write |
| `/brand` | Brand management | Admin in the current route definitions |
| `/collab-brands` | Collaboration-brand display and management | Public read/Admin write |
| `/navigation-menu` | Storefront menus plus admin CRUD/reordering | Public read/Admin write |
| `/like`, `/review`, `/wishlist`, `/favorite` | Product engagement | Mixed/authenticated |
| `/recently-viewed` | Store and retrieve browsing history | Authenticated |
| `/cart` | Cart retrieval and mutation | Authenticated |
| `/coupon` | Coupon creation, lookup, list, deletion | Authenticated/Admin depending on operation |
| `/orders` | Create/list/read orders and update status | Customer/Admin |
| `/payment` | Stripe checkout and payment queries/verification | Authenticated/Admin depending on operation |

Use Swagger UI and the route source for the exact current request bodies, parameters, and response schemas. JWT-protected endpoints expect the authorization mechanism implemented by `auth.middleware.js`; role-sensitive endpoints additionally require `ADMIN`.

## Quick start with Docker

This is the easiest fresh-clone setup. It does not require Node.js or PostgreSQL on the host.

### Prerequisites

- Git
- Docker Desktop, or Docker Engine with Docker Compose
- GNU Make is optional

### 1. Clone the repository

```bash
git clone <repository-url>
cd full-stack-sahmlot-ecommerce-express-nextjs-
```

### 2. Create local configuration

```bash
cp .env.example .env
```

Edit `.env`. At minimum, replace both JWT secrets and the seeded development admin password. If Node.js is available, generate each JWT secret separately:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Cloudinary and Stripe placeholders allow the stack to start, but upload and payment operations need valid credentials. Use Stripe test credentials during development.

### 3. Start all services

```bash
make up
```

Without Make:

```bash
docker compose up -d --build
```

The first image build can take several minutes. Check service readiness:

```bash
docker compose ps
docker compose logs -f api frontend
```

### 4. Open the application

| Service | URL |
|---|---|
| Storefront | <http://localhost:3000> |
| Admin login | <http://localhost:3000/admin/login> |
| API health | <http://localhost:3001/health> |
| Swagger API docs | <http://localhost:3001/api-docs> |

During development startup, Sequelize authenticates, synchronizes models, and seeds the configured admin if it does not already exist.

### 5. Stop the stack

Keep PostgreSQL data:

```bash
make down
```

Delete containers **and all data in the local PostgreSQL volume**:

```bash
docker compose down -v
```

The second command is destructive and should only be used when a clean local database is intentional.

## Local Node.js development

Use this workflow for host-based Next.js Fast Refresh and Nodemon reload while optionally keeping only PostgreSQL in Docker.

### Prerequisites

- Node.js 20.9 or newer; Node.js 22 LTS is recommended and matches the Docker images
- npm
- PostgreSQL 15+, or Docker for the database service

### 1. Bootstrap

```bash
make bootstrap
```

This installs workspace dependencies and creates missing ignored files:

- `.env` for root Docker Compose
- `apps/api/.env` for the host API
- `apps/web/.env.local` for the host frontend

Equivalent manual commands:

```bash
npm install
cp .env.example .env
cp apps/api/.env.example apps/api/.env
printf 'NEXT_PUBLIC_API_URL=http://localhost:3001/v1/api\n' > apps/web/.env.local
```

Update `apps/api/.env` for your database and external-service credentials.

For Stripe Checkout, replace `STRIPE_SECRET_KEY=sk_test_...` in
`apps/api/.env` with a real Stripe test-mode secret key. `make dev` does not
read the root `.env` for API secrets. The root `.env` is used by Docker
Compose, while `apps/api/.env` is used when the API runs locally. Environment
files are ignored by Git, so every developer must create their own copies.

Do not send or commit a Stripe secret key. Each developer should use a key from
their own Stripe test account (or receive it through an approved secret
manager), then restart `make dev` after changing the file.

### 2. Start PostgreSQL

```bash
make db-up
```

This starts only the Compose `postgres` service. If PostgreSQL is already installed locally, create the configured database and skip this command.

### 3. Start frontend and API

```bash
make dev
```

Or run one workspace at a time:

```bash
make web
make api
```

`make dev` launches both workspace scripts in one shell. Press `Ctrl+C` to stop them. If Docker PostgreSQL is still running, stop it with `make db-down`.

## Environment variables

Never commit `.env`, `apps/api/.env`, or `apps/web/.env.local`. Values beginning with `NEXT_PUBLIC_` are embedded into browser-accessible frontend code and must never contain secrets.

| Variable | Required for | Example/default | Description |
|---|---|---|---|
| `PORT` | API | `3001` | Express listening port |
| `NODE_ENV` | API/containers | `development` | Runtime mode |
| `CORS_ORIGIN` | API | `http://localhost:3000` | Allowed browser origin |
| `DB_HOST` | API | `localhost` or `postgres` | PostgreSQL host; use `postgres` inside Compose |
| `DB_PORT` | API | `5432` | PostgreSQL port |
| `DB_NAME` | API/Compose | `sneaker_db` | Database name |
| `DB_USER` | API/Compose | `postgres` | Database user |
| `DB_PASSWORD` | API/Compose | local placeholder | Database password; replace outside local development |
| `DB_SSL` | hosted database | `false` | Enables Sequelize PostgreSQL SSL options when `true` |
| `JWT_ACCESS_SECRET` | auth | no safe default | Signs short-lived access tokens |
| `JWT_ACCESS_EXPIRED_IN` | auth | `15m` | Access token lifetime |
| `JWT_REFRESH_SECRET` | auth | no safe default | Signs refresh tokens; must differ from access secret |
| `JWT_REFRESH_EXPIRED_IN` | auth | `7d` | Refresh token lifetime |
| `BCRYPT_SALT_ROUNDS` | auth | `10` | Password hash cost |
| `ADMIN_EMAIL` | seed | `admin@gmail.com` | Development admin created on first startup |
| `ADMIN_PASSWORD` | seed | placeholder | Development admin password; always replace it |
| `CLOUDINARY_CLOUD_NAME` | uploads | provider value | Cloudinary account name |
| `CLOUDINARY_API_KEY` | uploads | provider value | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | uploads | secret provider value | Cloudinary API secret |
| `STRIPE_SECRET_KEY` | checkout | `sk_test_...` in development | Server-side Stripe key |
| `STRIPE_WEBHOOK_SECRET` | webhook | `whsec_...` | Verifies Stripe webhook signatures |
| `NEXT_PUBLIC_API_URL` | frontend | `http://localhost:3001/v1/api` | Browser-visible API base URL |
| `BACKEND_URL` | backend | `http://localhost:3001` | Public backend URL where required |
| `FRONTEND_URL` | Stripe redirects | `http://localhost:3000` | Checkout success/cancel origin |
| `WATCHPACK_POLLING` | Docker frontend | `true` | Reliable file watching across mounted volumes |

## Commands

Run `make help` for the current command list.

| Command | Purpose |
|---|---|
| `make bootstrap` | Create missing local env files and run `npm install` |
| `make install` | Install all workspace dependencies |
| `make dev` | Start frontend and API locally |
| `make web` | Start only Next.js on port 3000 |
| `make api` | Start only Express on port 3001 |
| `make build` | Build all workspaces |
| `make lint` | Lint all workspaces |
| `make test` | Run test scripts where present |
| `make migrate` | Run the category hierarchy migration locally |
| `make up` | Build and start the complete Docker stack |
| `make down` | Stop/remove stack containers while keeping named volumes |
| `make restart` | Restart Compose services |
| `make logs` | Follow all Compose logs |
| `make ps` | Show Compose service state |
| `make rebuild` | Rebuild and restart the stack |
| `make docker-migrate` | Run the category migration inside the API container |
| `make db-up` | Start only PostgreSQL |
| `make db-down` | Stop only PostgreSQL |
| `make db-logs` | Follow PostgreSQL logs |

Direct npm examples:

```bash
npm run dev:web
npm run dev:api
npm run build
npm run lint
npm test --workspaces --if-present
```

## Testing and code quality

### Current coverage

- `apps/api/tests/app.test.js` contains basic Jest/environment sanity tests.
- `apps/api/tests/category-hierarchy.integration.test.js` validates Men/Women hierarchy behavior, search scoping, facets, variants, and invalid category combinations.
- Database integration tests run only when `RUN_DB_TESTS=true` and require a prepared database with expected seed data.
- The frontend currently has linting but no configured unit/component/end-to-end test script.

Run the normal checks:

```bash
make lint
make test
make build
```

Run database integration tests only after configuring a disposable test database:

```bash
RUN_DB_TESTS=true npm test --workspace=apps/api
```

Do not point destructive or mutation-heavy integration tests at production data.

## Deployment notes

Both Dockerfiles contain production `runner` stages, but the root Compose file selects `target: development`. A production deployment should:

1. Build the `runner` targets with the correct `NEXT_PUBLIC_API_URL` build argument.
2. use managed secrets rather than committed env files;
3. use a managed or backed-up PostgreSQL instance with SSL as appropriate;
4. run explicit migrations before application rollout;
5. configure HTTPS, reverse proxy/load balancer, trusted CORS origins, and Stripe's production webhook URL;
6. add centralized logs, metrics, error reporting, readiness/liveness checks, and alerts;
7. verify Cloudinary/Stripe production configuration and webhook idempotency;
8. define rollback and database restore procedures.

See `apps/api/DEPLOYMENT.md` for additional backend-oriented deployment material, but validate it against the current code and hosting platform before use.

## Troubleshooting

### Port 3000, 3001, or 5432 is already in use

Stop the existing process or change the relevant port mapping/configuration. If PostgreSQL already runs on `5432`, use it directly for host development or stop it before starting Compose PostgreSQL.

### API cannot connect to PostgreSQL

- In Docker Compose, `DB_HOST` must resolve to the service name `postgres`.
- For a host-run API, `DB_HOST` is normally `localhost`.
- Confirm credentials and database name match.
- Inspect status and logs:

```bash
docker compose ps
docker compose logs postgres api
```

### Frontend cannot reach the API

Confirm the correct value exists before starting/building Next.js:

```text
NEXT_PUBLIC_API_URL=http://localhost:3001/v1/api
```

For Docker it comes from root `.env`; for host development it normally comes from `apps/web/.env.local`. Restart or rebuild the frontend after changing it.

### Uploads fail

Check all three Cloudinary variables and inspect API logs. Placeholder credentials are enough to boot the service but not to upload files.

### Stripe checkout or webhook fails

- Use matching Stripe test keys while developing.
- Set `FRONTEND_URL` for redirect destinations.
- Forward Stripe events to `/api/webhooks/stripe`.
- Set the matching `STRIPE_WEBHOOK_SECRET`.
- Do not move the webhook route below `express.json()`.

### Stripe Checkout does not open

- For `make dev`, confirm `apps/api/.env` contains a real `sk_test_...` value;
  changing only the root `.env` does not configure the local API.
- For `make up`, put the key in the root `.env`, because Compose passes that
  file to the API container.
- Check the API terminal for `Payment checkout error`. The browser only
  redirects after `POST /v1/api/payment/checkout` returns a `checkoutUrl`.
- Use a Stripe test-mode key and Stripe test card data; never enter a real card
  while testing.

### Docker changes are not appearing

```bash
make rebuild
```

For frontend file-watching issues, confirm `WATCHPACK_POLLING=true` in the container.

### Schema changes cause unexpected database behavior

Development currently enables Sequelize `alter`. Back up valuable local data and prefer the explicit migration workflow for controlled changes. Never use `force: true` unless intentionally deleting all tables/data.

## Further documentation

- [System architecture](docs/ARCHITECTURE.md)
- [Backend API documentation](docs/BACKEND_API_DOCUMENTATION.md)
- [Frontend documentation](docs/FRONTEND_DOCUMENTATION.md)
- [API filtering contract](docs/API-FILTERING.md)
- [Detailed API README](apps/api/README.md)
- [Detailed web README](apps/web/README.md)
- [Khmer README](README.kh.md)
