# Sahmlot E-Commerce — ឯកសារភាសាខ្មែរ

[English](README.md) | [ភាសាខ្មែរ](README.kh.md)

Sahmlot គឺជា full-stack fashion e-commerce platform សម្រាប់ brand សម្លៀកបំពាក់ natural-fiber ដែលរចនា និងផលិតនៅកម្ពុជា។ Project នេះរួមបញ្ចូល customer storefront, account និង checkout flow, admin dashboard, REST API និង relational database នៅក្នុង npm workspaces monorepo តែមួយ។

Frontend ប្រើ **Next.js 16 + React 19 + TypeScript**, backend ប្រើ **Express 5 + Sequelize 6**, ហើយ persistent data រក្សាទុកក្នុង **PostgreSQL 15**។ **Stripe** ប្រើសម្រាប់ hosted checkout, **Cloudinary** ប្រើសម្រាប់ image upload ហើយ **Docker Compose** អាចដំណើរការ full stack ទាំងមូលនៅ local។

> ស្ថានភាព Project: **working development/MVP stage**។ Core commerce architecture និង feature សំខាន់ៗជាច្រើនបាន implement រួច។ វាសមស្របសម្រាប់ local development, ការសិក្សា, demo និងការបន្តអភិវឌ្ឍ product ប៉ុន្តែមុនប្រើជាមួយ customer ពិត ត្រូវបំពេញ production-readiness work ដែលរៀបរាប់ខាងក្រោម។

> ចំណាំភាសា: technical word និងឈ្មោះ technology ដូចជា Next.js, Express, API, JWT, Docker, Stripe, Cloudinary, PostgreSQL, frontend, backend និង deployment ត្រូវបានរក្សាជា English ដើម្បីជៀសវាងការយល់ច្រឡំក្នុងពេលអភិវឌ្ឍ។

## មាតិកា

- [Project នេះធ្វើអ្វី](#project-នេះធ្វើអ្វី)
- [Stage និង production readiness](#stage-និង-production-readiness)
- [Technology stack](#technology-stack)
- [System architecture](#system-architecture)
- [Feature](#feature)
- [Repository structure](#repository-structure)
- [Data model](#data-model)
- [API overview](#api-overview)
- [ចាប់ផ្តើមលឿនជាមួយ Docker](#ចាប់ផ្តើមលឿនជាមួយ-docker)
- [Local Node.js development](#local-nodejs-development)
- [Environment variables](#environment-variables)
- [Command សំខាន់ៗ](#command-សំខាន់ៗ)
- [Testing និង code quality](#testing-និង-code-quality)
- [Deployment notes](#deployment-notes)
- [Troubleshooting](#troubleshooting)

## Project នេះធ្វើអ្វី

Application នេះគ្របដណ្តប់ journey សំខាន់ៗរបស់ online clothing store៖

1. Visitor អាចមើល home page, category, collection, search result និង product detail។
2. Visitor អាច register ឬ login បន្ទាប់មកគ្រប់គ្រង profile, address, wishlist, recently viewed និង cart។
3. Product មួយអាចមាន image ច្រើន និង variant ច្រើន ដូចជា color, size, SKU, price និង stock quantity។
4. Customer បង្កើត order និងចាប់ផ្តើម Stripe Checkout Session។
5. Stripe redirect customer ទៅ success ឬ cancellation page ហើយផ្ញើ signed event ទៅ backend webhook។
6. Administrator ប្រើ admin portal ដើម្បីគ្រប់គ្រង product, variant, category, collection, brand, navigation menu, order និង user។

ទោះបី backend package មានឈ្មោះចាស់ថា `sneaker-api` និង default database ឈ្មោះ `sneaker_db` ក៏ដោយ ប៉ុន្តែ frontend identity និង catalog បច្ចុប្បន្នគឺ **Sahmlot natural-fiber clothing**។

## Stage និង production readiness

### អ្វីដែលបាន implement រួច

- npm workspaces monorepo ដែលមាន frontend និង backend
- Responsive storefront និង product discovery page
- Customer និង administrator authentication ដោយប្រើ JWT
- Catalog, hierarchical category, variant, inventory field, filtering និង search
- Cart, wishlist, favorite, like, review, recently viewed, address និង profile
- Order, coupon, Stripe Checkout integration និង Stripe webhook handling
- Admin dashboard សម្រាប់ catalog និង order operation សំខាន់ៗ
- PostgreSQL model និង Sequelize relationship
- Swagger/OpenAPI UI, health endpoint, Dockerfile និង Docker Compose workflow
- Basic Jest test និង opt-in database integration test សម្រាប់ category hierarchy/filtering

### ការវាយតម្លៃ maturity

| ផ្នែក | Stage បច្ចុប្បន្ន | សេចក្តីពន្យល់ |
|---|---|---|
| Product scope | MVP / active development | Major commerce flow មានរួច ប៉ុន្តែត្រូវ validate business rule និង UX ចុងក្រោយ។ |
| Frontend | Functional development build | មាន page និង component ច្រើន ប៉ុន្តែមិនទាន់មាន dedicated frontend test suite។ |
| Backend | Functional REST API | ប្រើ layered design: Routes → Controllers → Services ជាមួយ validation និង authorization។ |
| Database | Development-ready | មាន Sequelize model ច្រើន; development startup ប្រើ schema synchronization។ |
| Integration | Implemented but credential-dependent | Stripe និង Cloudinary ត្រូវការ test ឬ production credential ត្រឹមត្រូវ។ |
| Automated testing | Early stage | មាន basic test និង optional database integration test ប៉ុន្តែ critical commerce path ត្រូវការ test បន្ថែម។ |
| Container | មាន development និង production target | Root Compose ជ្រើស development stage និងបើក live reload។ |
| Production readiness | មិនទាន់រួចរាល់ | ត្រូវការ secure secret, migration, observability, backup, production orchestration, security review និង testing បន្ថែម។ |

### ការងារដែលគួរធ្វើមុន production

- ប្តូរ development default និង rotate JWT, database, Stripe, Cloudinary និង admin credential ទាំងអស់។
- ប្រើ versioned Sequelize migration ក្នុង production; កុំពឹងលើ `sequelize.sync({ alter: true })` សម្រាប់ production schema change។
- បង្កើត production deployment definition ដែលប្រើ Dockerfile `runner` stage មិនមែន development stage ក្នុង root `docker-compose.yml`។
- បន្ថែម frontend test, API endpoint test, authorization test, Stripe webhook test និង full checkout end-to-end test។
- បន្ថែម rate limiting, security header, request-size limit, structured logging, monitoring, alerting និង audit CORS/cookie setting។
- កំណត់ database backup, restore, rollback និង disaster-recovery procedure។
- Validate stock reservation, payment idempotency, coupon concurrency, refund, cancellation, tax, shipping និង privacy rule។
- ធ្វើ accessibility, responsive-browser, performance និង security review។

## Technology stack

### Frontend (`apps/web`)

| Technology | Version | តួនាទី |
|---|---:|---|
| Next.js | 16.2.4 | React framework, App Router, routing, layout, build និង server/client rendering |
| React / React DOM | 19.2.4 | បង្កើត component-based user interface |
| TypeScript | 5.x | Static typing សម្រាប់ frontend code |
| Tailwind CSS | 4.2.4 | Utility-first styling |
| PostCSS / Autoprefixer | 8.5 / 10.5 | CSS processing និង browser prefix |
| TanStack Query | 5.101.4 | Server-state fetching, cache, mutation និង invalidation |
| Axios | 1.18.1 | HTTP client សម្រាប់ភ្ជាប់ Express API |
| Zustand | 5.0.14 | Lightweight client state សម្រាប់ authentication/UI store |
| Formik | 2.4.9 | Form state និង submit handling |
| Zod | 4.4.3 | Schema-based validation |
| Radix UI / shadcn | 1.x / 4.6 | Accessible UI primitive និង component pattern |
| Framer Motion | 12.38 | UI animation |
| Swiper | 12.1 | Touch-friendly slider |
| Lucide React | 1.31 | Icon |
| Sonner | 2.0.7 | Toast notification |
| `clsx`, `tailwind-merge`, `class-variance-authority` | locked version បច្ចុប្បន្ន | Conditional class និង component variant |
| ESLint | 9.x | Frontend static analysis |

Web app ប្រើ **App Router**។ `dev` command ប្រើ Webpack ដោយច្បាស់ (`next dev --webpack`) ទោះបី Next.js សម័យថ្មីគាំទ្រ Turbopack ក៏ដោយ។

### Backend (`apps/api`)

| Technology | Version | តួនាទី |
|---|---:|---|
| Node.js | 20.9+ នៅ local; 22 Alpine ក្នុង Docker | JavaScript runtime |
| Express | 5.2.1 | REST API និង middleware pipeline |
| ES Modules | package setting | ប្រើ native `import`/`export` |
| Sequelize | 6.37.8 | ORM, model, relationship, query និង schema synchronization |
| PostgreSQL / `pg` | PostgreSQL 15 / `pg` 8.22 | Relational database និង Node.js driver |
| JWT / `jsonwebtoken` | 9.0.3 | Sign និង verify access/refresh token |
| bcrypt | 6.0.0 | Password hashing |
| express-validator | 7.3.1 | Request validation middleware |
| Multer | 2.0.2 | Multipart file upload handling |
| Cloudinary SDK | 2.9.0 | Remote product/profile image storage |
| Stripe SDK | 22.3.2 | Checkout Session, payment status និង webhook verification |
| CORS | 2.8.6 | Browser-origin access policy |
| dotenv | 17.2.3 | Load environment configuration |
| Swagger JSDoc / Swagger UI Express | 6.3 / 5.0 | បង្កើត OpenAPI និង interactive API docs |
| Jest / Supertest | 30.2 / 7.2 | Unit/integration test tooling |
| Nodemon | 3.1.11 | Backend development auto-reload |
| ESLint / Prettier | 8.39 / 3.8 | Backend linting និង formatting |

### Infrastructure និង development tool

| Tool | ការប្រើប្រាស់ |
|---|---|
| npm workspaces | គ្រប់គ្រង `apps/web` និង `apps/api` តាម root lockfile តែមួយ |
| Docker | Multi-stage development និង production image សម្រាប់ app ទាំងពីរ |
| Docker Compose | ដំណើរការ frontend, API, PostgreSQL, named volume, health check និង isolated network |
| GNU Make | Command ខ្លីសម្រាប់ setup, development, build, test, migration និង Docker |
| GitHub Actions configuration | មាន backend CI file នៅ `apps/api/.github/workflows`; GitHub ស្វែងរក workflow ស្វ័យប្រវត្តិតែនៅ root `.github/workflows` ដូច្នេះត្រូវ relocate ប្រសិនបើចង់បាន repository-wide CI |

## System architecture

```text
Browser
   │
   │ HTTP on localhost:3000
   ▼
Next.js 16 / React 19 frontend
   │  Axios + TanStack Query
   │  REST request ទៅ /v1/api
   ▼
Express 5 API on localhost:3001
   │  Routes → middleware → controllers → services
   │  Sequelize ORM
   ▼
PostgreSQL 15 on localhost:5432

External services:
Express API ──► Cloudinary (image storage)
Express API ──► Stripe (Checkout និង payment API)
Stripe      ──► POST /api/webhooks/stripe (signed webhook event)
```

### Frontend architecture

- `app/` មាន route segment, layout, loading UI, not-found UI និង page។
- `components/` មាន storefront component, reusable UI និង admin component។
- `hooks/` wrap API operation ដូចជា auth, cart, category, product, order, payment, review និង wishlist។
- `context/` ផ្តល់ cart, wishlist និង recently viewed state ទៅ component tree។
- `store/` មាន Zustand store សម្រាប់ authentication និង UI state។
- `lib/api.ts` បង្កើត Axios client ដោយប្រើ `NEXT_PUBLIC_API_URL`។
- `lib/adapters.ts` បម្លែង backend data ទៅ frontend view model។
- `lib/validations.ts` និង `lib/zodFormikAdapter.ts` ភ្ជាប់ form schema ជាមួយ Formik។
- `public/` រក្សាទុក static image និង framework asset។

### Backend architecture

API ប្រើ layered flow៖

```text
HTTP request
  → route
  → validation/authentication/role/upload middleware
  → controller
  → service
  → Sequelize model
  → PostgreSQL
  → ApiResponse ឬ centralized error middleware
```

- **Routes** កំណត់ HTTP method និង path។
- **Middleware** validate input, verify JWT, enforce role, handle upload និង normalize error។
- **Controllers** ភ្ជាប់ HTTP request/response ទៅ application call។
- **Services** ផ្ទុក business logic និង data-access behavior។
- **Models** កំណត់ table, field និង association។
- **Webhooks** process Stripe event ដោយប្រើ raw request body សម្រាប់ signature verification។

Stripe webhook ត្រូវបាន register មុន `express.json()` ក្នុង `app.js`; បើប្តូរលំដាប់នេះ Stripe signature verification នឹងខូច។

### Docker architecture

Root `docker-compose.yml` បង្កើត៖

- `frontend`: Next.js development container នៅ port `3000`
- `api`: Express/Nodemon development container នៅ port `3001`
- `postgres`: PostgreSQL 15 Alpine នៅ port `5432`
- `sahmlot-network`: internal bridge network
- `postgres_data`: persistent database volume
- `node_modules` volume ដាច់ដោយឡែក និង `.next` cache volume ដើម្បីជៀស host/container conflict

API រង់ចាំ PostgreSQL health check។ Dockerfile ទាំងពីររត់ជា non-root `node` user និងមាន `development` និង production `runner` stage ដាច់ដោយឡែក។

## Feature

### Customer storefront

- Editorial home page មាន hero, promotion, category, collection, brand marquee, feature content និង trust information
- Clothing catalog route សម្រាប់ Men/Women category tree និង nested slug
- Shop, category, search និង product-detail page
- Product filtering តាម category/subcategory, collection, brand, price, size និង color
- Popular product និង filter option ដែលមកពី server
- Product image, compare-at price, variant, size, color, SKU និង stock field
- Product quick-view modal និង recently viewed history
- Responsive navigation, configurable navigation menu, announcement bar, footer, cart drawer, loading UI និង navigation progress

### Customer account និង social feature

- Registration, login, logout, refresh-token flow និង current-user lookup
- Customer profile និង password change
- Address create/read/update/delete
- Wishlist, favorite, product like, review និង recently viewed
- Order history និង individual order detail page

### Cart, checkout និង order

- Authenticated cart retrieval
- Add item, update quantity, remove item និង clear cart
- Coupon record និង protected coupon lookup
- Order creation និង checkout history/detail
- Stripe Checkout Session creation
- Payment status lookup/verification endpoint
- Stripe webhook endpoint ប្រើ raw-body signature verification
- Checkout success និង cancellation page
- Administrator order status update

### Admin portal

- Administrator login page ដាច់ដោយឡែក និង role-protected backend endpoint
- Overview dashboard
- Product create, edit, delete, filter និង image input
- Product variant creation ជាមួយ stock/price field
- Category hierarchy management
- Brand, collaboration-brand និង collection management
- Configurable navigation menu management និង reordering
- Order list, detail និង status management
- User list និង administrator creation endpoint

## Repository structure

```text
.
├── apps/
│   ├── api/                 # Express REST API
│   │   ├── migrations/      # Versioned/manual migration file
│   │   ├── scripts/         # Migration runner
│   │   ├── src/
│   │   │   ├── config/      # DB, Cloudinary, Stripe, Swagger, admin seed
│   │   │   ├── constants/   # Backend enum/constant
│   │   │   ├── controllers/ # HTTP controller
│   │   │   ├── middlewares/ # Auth, role, validation, upload, error
│   │   │   ├── models/      # Sequelize model និង association
│   │   │   ├── routes/      # REST route
│   │   │   ├── services/    # Business/data-access logic
│   │   │   ├── utils/       # JWT, error, response, async helper
│   │   │   └── webhooks/    # Stripe webhook handler
│   │   ├── tests/           # Jest និង database integration test
│   │   ├── app.js           # Express composition និង server startup
│   │   └── Dockerfile       # API development/production stage
│   └── web/                 # Next.js frontend
│       ├── app/             # App Router page និង layout
│       ├── components/      # Storefront, admin និង UI component
│       ├── context/         # React context provider
│       ├── hooks/           # TanStack Query/API hook
│       ├── lib/             # API client, adapter, validation, utility
│       ├── public/          # Static asset
│       ├── store/           # Zustand store
│       ├── types/           # TypeScript domain type
│       └── Dockerfile       # Web development/production stage
├── docs/                    # Architecture និង feature/API docs
├── .env.example             # Root Docker environment template
├── docker-compose.yml       # Complete local development stack
├── Makefile                 # Common command alias
├── package.json             # Root workspace script
└── package-lock.json        # Reproducible dependency lockfile
```

## Data model

Sequelize layer មាន entity សំខាន់ៗ៖

| Domain | Model / relationship |
|---|---|
| Identity | `User` មាន `UserProfile` មួយ និង `UserAddress` មួយ; user អាចមាន customer/admin role |
| Catalog | `Product` belongs to `Category`, `Brand` និង `Collection`; category គាំទ្រ parent/child hierarchy |
| Product detail | Product មាន `ProductImage`, `ProductVariant`, `Reviews` ច្រើន និង many-to-many `Tag` |
| Engagement | User និង product ភ្ជាប់តាម `Wishlist`, `Favorite`, `ProductLike`; `RecentlyViewed` រក្សា browsing history |
| Cart | User cart មាន `CartItems` ដែលភ្ជាប់ product/variant |
| Commerce | `Order` មាន `OrderItems` ច្រើន; order item reference ទៅ product និង optional variant |
| Payment | Order មាន payment record សម្រាប់តាមដាន Stripe-related state |
| Promotion | `Coupon` និង `CouponUsage` តំណាងឱ្យ discount និង redemption history |
| Content/navigation | `CollabBrand` និង `NavigationMenu` គាំទ្រ storefront merchandising/navigation |

Deletion rule សំខាន់ៗមាន `CASCADE` សម្រាប់ dependent user/product record, `SET NULL` សម្រាប់ optional catalog ownership និង `RESTRICT` នៅកន្លែងដែលត្រូវរក្សា historical commerce reference។ ពិនិត្យ model definition មុនប្តូរ deletion behavior។

## API overview

- Base URL: `http://localhost:3001/v1/api`
- Health check: `GET http://localhost:3001/health`
- Swagger UI: `http://localhost:3001/api-docs`
- Alternative Swagger UI: `http://localhost:3001/v1/api-docs`
- Stripe webhook: `POST http://localhost:3001/api/webhooks/stripe`

### Route group

| Prefix | គោលបំណង | Access ទូទៅ |
|---|---|---|
| `/auth` | Login, admin login, logout, registration, access-token refresh | Public/session |
| `/user` | Current profile, password/profile update, user list, admin creation | Customer/Admin |
| `/address` | Customer address CRUD | Customer |
| `/admin` | Admin overview/statistic | Admin |
| `/product` | Catalog list, search, filter, popular, detail និង product mutation | Public read/Admin write |
| `/product-variant` | Variant lookup និង management | Mixed/Admin write |
| `/category` | Enum, category tree/list/detail និង management | Public read/Admin write |
| `/collection` | Collection list និង management | Public read/Admin write |
| `/brand` | Brand management | Admin តាម route បច្ចុប្បន្ន |
| `/collab-brands` | Collaboration-brand display និង management | Public read/Admin write |
| `/navigation-menu` | Storefront menu និង admin CRUD/reordering | Public read/Admin write |
| `/like`, `/review`, `/wishlist`, `/favorite` | Product engagement | Mixed/authenticated |
| `/recently-viewed` | រក្សា និងទាញយក browsing history | Authenticated |
| `/cart` | Cart retrieval និង mutation | Authenticated |
| `/coupon` | Coupon create, lookup, list និង delete | Authenticated/Admin អាស្រ័យលើ operation |
| `/orders` | Create/list/read order និង update status | Customer/Admin |
| `/payment` | Stripe checkout និង payment query/verification | Authenticated/Admin អាស្រ័យលើ operation |

ប្រើ Swagger UI និង route source ដើម្បីមើល request body, parameter និង response schema បច្ចុប្បន្នឱ្យបានត្រឹមត្រូវ។ JWT-protected endpoint ត្រូវការ authorization mechanism ក្នុង `auth.middleware.js`; role-sensitive endpoint ត្រូវការ `ADMIN` បន្ថែម។

## ចាប់ផ្តើមលឿនជាមួយ Docker

នេះជាវិធីងាយបំផុតសម្រាប់ fresh clone ហើយមិនត្រូវការ Node.js ឬ PostgreSQL នៅលើ host ទេ។

### Prerequisites

- Git
- Docker Desktop ឬ Docker Engine ជាមួយ Docker Compose
- GNU Make ជាជម្រើស

### 1. Clone repository

```bash
git clone <repository-url>
cd full-stack-sahmlot-ecommerce-express-nextjs-
```

### 2. បង្កើត local configuration

```bash
cp .env.example .env
```

កែ `.env`។ យ៉ាងហោចណាស់ត្រូវប្តូរ JWT secret ទាំងពីរ និង seeded development admin password។ ប្រសិនបើមាន Node.js អាច generate JWT secret ម្តងមួយៗដោយ៖

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Cloudinary និង Stripe placeholder អនុញ្ញាតឱ្យ stack start ប៉ុន្តែ upload និង payment operation ត្រូវការ credential ត្រឹមត្រូវ។ ប្រើ Stripe test credential ក្នុង development។

### 3. Start service ទាំងអស់

```bash
make up
```

បើគ្មាន Make៖

```bash
docker compose up -d --build
```

First build អាចចំណាយពេលច្រើននាទី។ ពិនិត្យ service៖

```bash
docker compose ps
docker compose logs -f api frontend
```

### 4. បើក application

| Service | URL |
|---|---|
| Storefront | <http://localhost:3000> |
| Admin login | <http://localhost:3000/admin/login> |
| API health | <http://localhost:3001/health> |
| Swagger API docs | <http://localhost:3001/api-docs> |

ពេល development startup, Sequelize authenticate, synchronize model និង seed admin ដែលបាន configure ប្រសិនបើ account នោះមិនទាន់មាន។

### 5. Stop stack

រក្សាទុក PostgreSQL data៖

```bash
make down
```

លុប container និង **data ទាំងអស់ក្នុង local PostgreSQL volume**៖

```bash
docker compose down -v
```

Command ទីពីរគឺ destructive; ប្រើតែនៅពេលចង់បាន clean local database ពិតប្រាកដ។

## Local Node.js development

ប្រើ workflow នេះសម្រាប់ Next.js Fast Refresh និង Nodemon reload នៅលើ host ដោយអាចរក្សាតែ PostgreSQL ក្នុង Docker។

### Prerequisites

- Node.js 20.9 ឬថ្មីជាង; Node.js 22 LTS ត្រូវបានណែនាំ និងត្រូវគ្នាជាមួយ Docker image
- npm
- PostgreSQL 15+ ឬ Docker សម្រាប់ database service

### 1. Bootstrap

```bash
make bootstrap
```

Command នេះ install workspace dependency និងបង្កើត ignored file ដែលខ្វះ៖

- `.env` សម្រាប់ root Docker Compose
- `apps/api/.env` សម្រាប់ host API
- `apps/web/.env.local` សម្រាប់ host frontend

Manual command ដែលស្មើគ្នា៖

```bash
npm install
cp .env.example .env
cp apps/api/.env.example apps/api/.env
printf 'NEXT_PUBLIC_API_URL=http://localhost:3001/v1/api\n' > apps/web/.env.local
```

Update `apps/api/.env` សម្រាប់ database និង external-service credential របស់អ្នក។

### 2. Start PostgreSQL

```bash
make db-up
```

នេះ start តែ Compose `postgres` service។ បើមាន PostgreSQL local រួច សូមបង្កើត database តាម configuration ហើយរំលង command នេះ។

### 3. Start frontend និង API

```bash
make dev
```

ឬ run workspace ម្តងមួយ៖

```bash
make web
make api
```

`make dev` launch workspace script ទាំងពីរក្នុង shell មួយ។ ចុច `Ctrl+C` ដើម្បី stop។ បើ Docker PostgreSQL នៅដំណើរការ អាច stop ដោយ `make db-down`។

## Environment variables

កុំ commit `.env`, `apps/api/.env` ឬ `apps/web/.env.local`។ Value ដែលចាប់ផ្តើមដោយ `NEXT_PUBLIC_` នឹងត្រូវ embed ក្នុង browser-accessible frontend code ដូច្នេះមិនត្រូវដាក់ secret ទេ។

| Variable | ប្រើសម្រាប់ | Example/default | ពន្យល់ |
|---|---|---|---|
| `PORT` | API | `3001` | Express listening port |
| `NODE_ENV` | API/container | `development` | Runtime mode |
| `CORS_ORIGIN` | API | `http://localhost:3000` | Browser origin ដែលអនុញ្ញាត |
| `DB_HOST` | API | `localhost` ឬ `postgres` | PostgreSQL host; ប្រើ `postgres` ក្នុង Compose |
| `DB_PORT` | API | `5432` | PostgreSQL port |
| `DB_NAME` | API/Compose | `sneaker_db` | Database name |
| `DB_USER` | API/Compose | `postgres` | Database user |
| `DB_PASSWORD` | API/Compose | local placeholder | Database password; ត្រូវប្តូរនៅក្រៅ local development |
| `DB_SSL` | hosted database | `false` | បើក Sequelize PostgreSQL SSL option ពេល `true` |
| `JWT_ACCESS_SECRET` | auth | គ្មាន safe default | Sign short-lived access token |
| `JWT_ACCESS_EXPIRED_IN` | auth | `15m` | Access token lifetime |
| `JWT_REFRESH_SECRET` | auth | គ្មាន safe default | Sign refresh token; ត្រូវខុសពី access secret |
| `JWT_REFRESH_EXPIRED_IN` | auth | `7d` | Refresh token lifetime |
| `BCRYPT_SALT_ROUNDS` | auth | `10` | Password hash cost |
| `ADMIN_EMAIL` | seed | `admin@gmail.com` | Development admin ដែលបង្កើតពេល startup ដំបូង |
| `ADMIN_PASSWORD` | seed | placeholder | Development admin password; ត្រូវប្តូរជានិច្ច |
| `CLOUDINARY_CLOUD_NAME` | upload | provider value | Cloudinary account name |
| `CLOUDINARY_API_KEY` | upload | provider value | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | upload | secret provider value | Cloudinary API secret |
| `STRIPE_SECRET_KEY` | checkout | `sk_test_...` ក្នុង development | Server-side Stripe key |
| `STRIPE_WEBHOOK_SECRET` | webhook | `whsec_...` | Verify Stripe webhook signature |
| `NEXT_PUBLIC_API_URL` | frontend | `http://localhost:3001/v1/api` | Browser-visible API base URL |
| `BACKEND_URL` | backend | `http://localhost:3001` | Public backend URL នៅកន្លែងដែលត្រូវការ |
| `FRONTEND_URL` | Stripe redirect | `http://localhost:3000` | Checkout success/cancel origin |
| `WATCHPACK_POLLING` | Docker frontend | `true` | Reliable file watching សម្រាប់ mounted volume |

## Command សំខាន់ៗ

Run `make help` ដើម្បីមើល command list បច្ចុប្បន្ន។

| Command | គោលបំណង |
|---|---|
| `make bootstrap` | បង្កើត local env file ដែលខ្វះ និង run `npm install` |
| `make install` | Install workspace dependency ទាំងអស់ |
| `make dev` | Start frontend និង API នៅ local |
| `make web` | Start តែ Next.js នៅ port 3000 |
| `make api` | Start តែ Express នៅ port 3001 |
| `make build` | Build workspace ទាំងអស់ |
| `make lint` | Lint workspace ទាំងអស់ |
| `make test` | Run test script ដែលមាន |
| `make migrate` | Run category hierarchy migration នៅ local |
| `make up` | Build និង start Docker stack ទាំងមូល |
| `make down` | Stop/remove container ប៉ុន្តែរក្សា named volume |
| `make restart` | Restart Compose service |
| `make logs` | Follow Compose log ទាំងអស់ |
| `make ps` | បង្ហាញ Compose service state |
| `make rebuild` | Rebuild និង restart stack |
| `make docker-migrate` | Run category migration ក្នុង API container |
| `make db-up` | Start តែ PostgreSQL |
| `make db-down` | Stop តែ PostgreSQL |
| `make db-logs` | Follow PostgreSQL log |

Direct npm example៖

```bash
npm run dev:web
npm run dev:api
npm run build
npm run lint
npm test --workspaces --if-present
```

## Testing និង code quality

### Coverage បច្ចុប្បន្ន

- `apps/api/tests/app.test.js` មាន basic Jest/environment sanity test។
- `apps/api/tests/category-hierarchy.integration.test.js` test Men/Women hierarchy, search scope, facet, variant និង invalid category combination។
- Database integration test run តែពេល `RUN_DB_TESTS=true` និងត្រូវការ prepared database ដែលមាន expected seed data។
- Frontend បច្ចុប្បន្នមាន linting ប៉ុន្តែមិនទាន់មាន unit/component/end-to-end test script។

Run normal check៖

```bash
make lint
make test
make build
```

Run database integration test បន្ទាប់ពី configure disposable test database៖

```bash
RUN_DB_TESTS=true npm test --workspace=apps/api
```

កុំភ្ជាប់ destructive ឬ mutation-heavy integration test ទៅ production data។

## Deployment notes

Dockerfile ទាំងពីរមាន production `runner` stage ប៉ុន្តែ root Compose ជ្រើស `target: development`។ Production deployment គួរ៖

1. Build `runner` target ជាមួយ `NEXT_PUBLIC_API_URL` build argument ត្រឹមត្រូវ។
2. ប្រើ managed secret មិនមែន committed env file។
3. ប្រើ managed ឬ backed-up PostgreSQL ជាមួយ SSL តាមតម្រូវការ។
4. Run explicit migration មុន application rollout។
5. Configure HTTPS, reverse proxy/load balancer, trusted CORS origin និង Stripe production webhook URL។
6. បន្ថែម centralized log, metric, error reporting, readiness/liveness check និង alert។
7. Verify Cloudinary/Stripe production configuration និង webhook idempotency។
8. កំណត់ rollback និង database restore procedure។

មើល `apps/api/DEPLOYMENT.md` សម្រាប់ backend deployment material បន្ថែម ប៉ុន្តែត្រូវ validate ជាមួយ code និង hosting platform បច្ចុប្បន្នមុនប្រើ។

## Troubleshooting

### Port 3000, 3001 ឬ 5432 ត្រូវបានប្រើរួច

Stop process ដែលកំពុងប្រើ port នោះ ឬប្តូរ port mapping/configuration។ បើ PostgreSQL local កំពុង run នៅ `5432` អាចប្រើវាផ្ទាល់សម្រាប់ host development ឬ stop វាមុន start Compose PostgreSQL។

### API មិនអាច connect PostgreSQL

- ក្នុង Docker Compose, `DB_HOST` ត្រូវជា service name `postgres`។
- សម្រាប់ API ដែល run នៅ host, `DB_HOST` ជាទូទៅគឺ `localhost`។
- ពិនិត្យ credential និង database name ឱ្យត្រូវគ្នា។
- ពិនិត្យ status និង log៖

```bash
docker compose ps
docker compose logs postgres api
```

### Frontend មិនអាច connect API

ពិនិត្យ value នេះមុន start/build Next.js៖

```text
NEXT_PUBLIC_API_URL=http://localhost:3001/v1/api
```

សម្រាប់ Docker វាមកពី root `.env`; សម្រាប់ host development វាមកពី `apps/web/.env.local`។ Restart ឬ rebuild frontend បន្ទាប់ពីប្តូរ។

### Upload មិនដំណើរការ

ពិនិត្យ Cloudinary variable ទាំងបី និង API log។ Placeholder credential អាច boot service ប៉ុន្តែមិនអាច upload file។

### Stripe checkout ឬ webhook មិនដំណើរការ

- ប្រើ Stripe test key ដែលត្រូវគ្នាក្នុង development។
- កំណត់ `FRONTEND_URL` សម្រាប់ redirect destination។
- Forward Stripe event ទៅ `/api/webhooks/stripe`។
- កំណត់ `STRIPE_WEBHOOK_SECRET` ដែលត្រូវគ្នា។
- កុំផ្លាស់ទី webhook route ទៅក្រោម `express.json()`។

### Docker source change មិនបង្ហាញ

```bash
make rebuild
```

សម្រាប់ frontend file-watching issue ពិនិត្យ `WATCHPACK_POLLING=true` ក្នុង container។

### Schema change បង្ក database behavior មិនរំពឹងទុក

Development បច្ចុប្បន្នបើក Sequelize `alter`។ Backup local data ដែលមានតម្លៃ ហើយប្រើ explicit migration workflow សម្រាប់ controlled change។ កុំប្រើ `force: true` លុះត្រាតែចង់លុប table/data ទាំងអស់ដោយចេតនា។

## ឯកសារបន្ថែម

- [System architecture](docs/ARCHITECTURE.md)
- [Backend API documentation](docs/BACKEND_API_DOCUMENTATION.md)
- [Frontend documentation](docs/FRONTEND_DOCUMENTATION.md)
- [API filtering contract](docs/API-FILTERING.md)
- [Detailed API README](apps/api/README.md)
- [Detailed web README](apps/web/README.md)
- [English README](README.md)
