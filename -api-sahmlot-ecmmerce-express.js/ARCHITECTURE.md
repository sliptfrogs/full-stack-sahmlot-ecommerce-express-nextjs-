# 🏗️ System Architecture — Sahmlot E-Commerce API

## Table of Contents
- [Architecture Overview](#architecture-overview)
- [System Diagram](#system-diagram)
- [Layer Architecture](#layer-architecture)
- [Database Schema](#database-schema)
- [Entity Relationship Diagram](#entity-relationship-diagram)
- [Authentication Flow](#authentication-flow)
- [Payment Flow (Stripe)](#payment-flow-stripe)
- [Order Lifecycle (State Machine)](#order-lifecycle-state-machine)
- [File Upload Flow (Cloudinary)](#file-upload-flow-cloudinary)
- [API Route Map](#api-route-map)
- [Security Design](#security-design)
- [Design Decisions](#design-decisions)

---

## Architecture Overview

The API follows a **3-layer MVC architecture** (Routes → Controllers → Services → Models) backed by PostgreSQL. External services (Stripe, Cloudinary) are accessed via dedicated config modules.

```
┌───────────────────────────────────────────────────────────────────────┐
│                          CLIENT (Web / Mobile)                        │
└───────────────────────────┬───────────────────────────────────────────┘
                            │  HTTP / HTTPS
                            ▼
┌───────────────────────────────────────────────────────────────────────┐
│                          Express.js App (app.js)                      │
│                                                                       │
│   CORS  │  express.json()  │  express.static()  │  Request Logger     │
└──────────────────────┬────────────────────────────────────────────────┘
                       │
          ┌────────────▼────────────┐
          │       ROUTES LAYER      │  (src/routes/*.route.js)
          │  auth, user, product,   │
          │  cart, order, payment,  │
          │  admin, address, ...    │
          └────────────┬────────────┘
                       │
          ┌────────────▼────────────┐
          │    MIDDLEWARE LAYER     │
          │  protect (JWT verify)   │
          │  authorizeRoles (RBAC)  │
          │  express-validator      │
          │  Multer + Cloudinary    │
          └────────────┬────────────┘
                       │
          ┌────────────▼────────────┐
          │    CONTROLLER LAYER     │  (src/controllers/*.controller.js)
          │  HTTP request parsing   │
          │  calls service layer    │
          │  formats HTTP response  │
          └────────────┬────────────┘
                       │
          ┌────────────▼────────────┐
          │     SERVICE LAYER       │  (src/services/*.service.js)
          │  All business logic     │
          │  Transaction handling   │
          │  Stripe / Cloudinary    │
          │  Error propagation      │
          └────────────┬────────────┘
                       │
          ┌────────────▼────────────┐
          │      MODEL LAYER        │  (src/models/*.model.js)
          │  Sequelize ORM          │
          │  Table definitions      │
          │  Association config     │
          └────────────┬────────────┘
                       │
          ┌────────────▼────────────┐
          │      PostgreSQL 15      │
          │  (Docker / Managed DB)  │
          └─────────────────────────┘
```

---

## System Diagram

```
                         ┌─────────────────────────────────────┐
                         │          External Services           │
                         │                                     │
                         │  ┌───────────┐   ┌───────────────┐ │
                         │  │  Stripe   │   │  Cloudinary   │ │
                         │  │  (Payments│   │  (Images CDN) │ │
                         │  └─────┬─────┘   └──────┬────────┘ │
                         └────────┼────────────────┼──────────┘
                                  │ Webhook         │ Upload
              ┌───────────────────▼─────────────────▼──────────┐
              │              Express.js API Server               │
              │                  Port 3000                       │
              │                                                  │
              │  ┌──────────────────────────────────────────┐   │
              │  │           Route / Controller / Service    │   │
              │  │  auth │ user │ product │ cart │ order     │   │
              │  │  payment │ admin │ address │ coupon ...   │   │
              │  └──────────────────┬───────────────────────┘   │
              │                     │ Sequelize ORM              │
              │  ┌──────────────────▼───────────────────────┐   │
              │  │              PostgreSQL 15                │   │
              │  │                                          │   │
              │  │  users │ products │ orders │ payments    │   │
              │  │  carts │ coupons │ reviews │ variants    │   │
              │  └──────────────────────────────────────────┘   │
              └──────────────────────────────────────────────────┘
```

---

## Layer Architecture

### 1. Routes Layer (`src/routes/`)
- **Responsibility:** Define URL patterns and HTTP verbs, apply middleware chains, call controllers.
- **Pattern:** `Router.METHOD(path, [...middleware], controller)`
- **Does NOT contain:** Business logic, DB queries, or external service calls.

### 2. Middleware Layer (`src/middlewares/`)
- **`protect`** — Verifies JWT access token from `Authorization: Bearer <token>` header. Attaches decoded `{ id, email, role }` to `req.user`.
- **`authorizeRoles(...roles)`** — Checks `req.user.role` against allowed roles array.
- **`express-validator` schemas** — Located in `src/middlewares/request/`. Validates and sanitizes request body before reaching controllers.
- **`upload.middleware.js`** — Multer configuration for multi-file uploads (product gallery).
- **`upload.single.middleware.js`** — Single thumbnail file upload + Cloudinary upload middleware.
- **`handleValidationError`** — Intercepts express-validator errors and returns 400 with a field-level error list.

### 3. Controller Layer (`src/controllers/`)
- **Responsibility:** Parse the HTTP request, call one service function, format and return the HTTP response.
- **Pattern:** Every controller function is `async (req, res) => { try { ... } catch (error) { sendErrorResponse } }`
- **Does NOT contain:** Business logic or DB queries.

### 4. Service Layer (`src/services/`)
- **Responsibility:** All business logic — DB transactions, validation rules, external API calls (Stripe, Cloudinary), error throwing.
- **Pattern:** Pure async functions that `throw new ApiError(message, statusCode)` on failure.
- **Transaction management:** Complex multi-step writes (checkout, register) use `sequelize.transaction()` with full rollback on error.

### 5. Model Layer (`src/models/`)
- **Responsibility:** Define table schema and Sequelize model config.
- **`src/models/index.js`** — Imports all models and defines all Sequelize associations in one place (prevents circular imports).

---

## Database Schema

### Users Domain

```
user_tb
├── id (PK, INT, auto-increment)
├── email (STRING, unique)
├── password_hash (TEXT)
├── role (ENUM: ADMIN | USER)
├── isActive (BOOLEAN)
└── last_login (DATE)

user_profile_tb
├── id (PK)
├── user_id (FK → user_tb.id, unique)
├── first_name (STRING)
├── last_name (STRING)
├── phone_number (STRING)
└── avatar_url (TEXT)

user_address_tb
├── id (PK)
├── user_id (FK → user_tb.id, unique)
├── address_one (TEXT, NOT NULL)
├── address_two (TEXT)
└── city (STRING)
```

### Product Domain

```
products (product_tb)
├── id (PK, INT, auto-increment)
├── title (STRING, NOT NULL)
├── slug (STRING, unique)
├── description (TEXT)
├── category_id (FK → categories)
├── brand_id (FK → brands)
├── collection_id (FK → collections, nullable)
├── created_by (FK → user_tb)
├── material, fit, fabric_weight (STRING)
├── care_instruction, shipping_info, return_policy (TEXT)
├── minimum_order_quantity (INT, default: 1)
├── thumbnail_url (TEXT)
├── status (ENUM: DRAFT | ACTIVE | ARCHIVED)
├── is_featured (BOOLEAN)
├── rating_avg (FLOAT)
├── reviews_count, like_count (INT)
└── [paranoid: soft deletes via deleted_at]

product_variants
├── id (PK)
├── product_id (FK → products)
├── sku (STRING, unique)
├── color, color_hex (STRING)
├── size (ENUM: XS | S | M | L | XL | XXL)
├── price_cents (INT, price in cents)
├── compare_at_price_cents (INT, optional)
├── stock_quantity (INT)
├── image_url (TEXT)
├── barcode, weight_grams (optional)
└── is_active (BOOLEAN)

product_images
├── id (PK)
├── product_id (FK → products)
└── image_url (TEXT)

product_reviews_tb
├── id (PK)
├── product_id (FK → products)
├── user_id (FK → user_tb)
├── rating (INT)
└── comment (TEXT)

ProductTags (junction table)
├── product_id (FK)
└── tag_id (FK)
```

### Commerce Domain

```
cart_tb
├── id (PK)
├── user_id (FK → user_tb, unique)
└── status (ENUM: ACTIVE | CHECKED_OUT)

cart_items_tb
├── id (PK)
├── cart_id (FK → cart_tb)
├── product_id (FK → products)
├── variant_id (FK → product_variants)
├── quantity (INT)
└── price_at_time (DECIMAL)

order_tb
├── id (PK)
├── user_id (FK → user_tb)
├── email, phone (STRING, NOT NULL)
├── shipping_first_name, shipping_last_name (STRING)
├── shipping_address, shipping_city (STRING)
├── shipping_state, shipping_zip_code, shipping_country (STRING, nullable)
├── status (ENUM: PENDING | PAID | PROCESSING | SHIPPED | DELIVERED | CANCELLED | FAILED)
├── payment_method (ENUM: CREDIT_CARD | STRIPE | CASH)
├── subtotal_amount, discount_amount, total_amount (DECIMAL 10,2)
├── coupon_id (FK → coupons, nullable)
└── notes (TEXT, nullable)

order_items_tb
├── id (PK)
├── order_id (FK → order_tb)
├── product_id (FK → products)
├── variant_id (FK → product_variants, nullable)
├── price (DECIMAL)
└── quantity (INT)

payment_tb
├── id (PK, BIGINT)
├── order_id (FK → order_tb, unique)
├── bank_id (nullable, legacy)
├── method (ENUM: STRIPE | FAKE_BANK | CASH)
├── amount (DECIMAL 12,2)
├── currency (STRING 3, default: 'usd')
├── status (ENUM: PENDING | PAID | FAILED | EXPIRED | REFUNDED)
├── transaction_ref (STRING)
├── stripe_session_id (STRING, unique)
├── stripe_payment_intent_id (STRING, unique)
└── paid_at (DATE)

coupon_tb
├── id (PK)
├── code (STRING, unique)
├── discount_type (ENUM: FIXED | PERCENTAGE)
├── discount_value (DECIMAL)
└── [validity fields]

coupon_usages_tb (junction)
├── coupon_id (FK)
└── user_id (FK)
```

---

## Entity Relationship Diagram

```
User ──────────────────────────────────────────────────────────┐
 │ hasOne                                                        │ hasMany
 ├── UserProfile (1:1)                                           ├── Order
 ├── UserAddress (1:1)                                          │
 ├── Cart (1:1)                                                 │
 │    └── CartItems (1:N)                                       │
 │         ├── Product (N:1)                                    │
 │         └── ProductVariant (N:1)                             │
 │                                                               │
 ├── [M:N via Wishlist] ──── Product                            │
 ├── [M:N via Favorite] ──── Product                            │
 ├── [M:N via ProductLike] ── Product                           │
 ├── [M:N via RecentlyViewed] ─ Product                         │
 └── Reviews (1:N) ──────────── Product                        │
                                                                 │
Product ─────────────────────────────────────────────────────────┘
 ├── Category (N:1)
 ├── Brand (N:1)
 ├── Collection (N:1, optional)
 ├── ProductVariants (1:N)
 ├── ProductImages (1:N)
 ├── Reviews (1:N)
 ├── [M:N via ProductTags] ─── Tag
 └── OrderItems (1:N)
      └── Order (N:1)
           ├── OrderItems (1:N)
           ├── Payment (1:1)
           ├── User (N:1)
           └── Coupon (N:1, optional)
```

---

## Authentication Flow

```
┌─────────┐     POST /auth/login      ┌─────────────┐
│  Client │ ─────────────────────────▶│  Auth Route  │
└─────────┘   { email, password }     └──────┬──────┘
                                             │
                                    ┌────────▼────────┐
                                    │  Auth Service    │
                                    │ 1. Find user     │
                                    │ 2. bcrypt.compare│
                                    │ 3. generateTokens│
                                    └────────┬─────────┘
                                             │
                                    { accessToken (15m),
                                      refreshToken (7d) }
                                             │
┌─────────┐    Authorization: Bearer         │
│  Client │ ◀────────────────────────────────┘
└────┬────┘    <accessToken>
     │
     │  GET /protected-route
     │  Authorization: Bearer <accessToken>
     ▼
┌────────────────────┐
│  protect middleware │
│  verifyAccessToken()│
│  → req.user = { id,│
│    email, role }   │
└─────────┬──────────┘
          │
    ┌─────▼──────┐
    │ authorizeRoles│
    │ checks role   │
    └─────┬─────────┘
          │
    ┌─────▼────────┐
    │  Controller  │
    └──────────────┘

──── Token Refresh ────

POST /auth/refresh (Authorization: Bearer <refreshToken>)
  → protectRefreshToken middleware verifies refresh token
  → generateTokens() creates new access + refresh tokens
  → returns { accessToken, refreshToken }
```

---

## Payment Flow (Stripe)

```
┌─────────┐                                               ┌─────────┐
│  Client │                                               │  Stripe │
└────┬────┘                                               └────┬────┘
     │                                                         │
     │  1. POST /orders/checkout (with shipping info)          │
     │─────────────────────────────▶                           │
     │                              CreateCheckoutService       │
     │                              - Validates cart items     │
     │                              - Applies coupon           │
     │                              - Creates Order (PENDING)  │
     │                              - Removes items from cart  │
     │◀─────────────────────────────                           │
     │  { orderId, status: PENDING }                           │
     │                                                         │
     │  2. POST /payment/checkout { orderId }                  │
     │─────────────────────────────▶                           │
     │                              createStripeCheckoutService │
     │                              - Validates order status   │
     │                              - Creates Payment (PENDING)│
     │                              ─────────────────────────▶ │
     │                              stripe.checkout.sessions   │
     │                              .create(line_items, ...)   │
     │                              ◀───────────────────────── │
     │                              { id: 'cs_...', url: '...' }│
     │                              Updates Payment.session_id  │
     │◀─────────────────────────────                           │
     │  { checkoutUrl }                                        │
     │                                                         │
     │  3. Redirect to Stripe Checkout page                    │
     │────────────────────────────────────────────────────────▶│
     │                                                         │
     │  4. User pays on Stripe                                 │
     │                                                         │
     │                              ◀────── Webhook ───────────│
     │                              checkout.session.completed  │
     │                              - Order → PAID             │
     │                              - Payment → PAID           │
     │                              - paid_at = now()          │
     │                                                         │
     │  5. Stripe redirects to FRONTEND_URL/payment/success    │
     │◀────────────────────────────────────────────────────────│
```

### Refund Flow

```
ADMIN: POST /payment/refund { paymentId }
  → Find payment, verify status === PAID
  → stripe.refunds.create({ payment_intent: paymentIntentId })
  → Payment.status = REFUNDED
  → Order.status = CANCELLED
  ← { refundId, status, amount }
```

---

## Order Lifecycle (State Machine)

```
                    ┌─────────┐
      CHECKOUT ────▶│ PENDING │◀──── Created on checkout
                    └────┬────┘
                         │
              ┌──────────┴──────────┐
              │    Stripe webhook    │
              │  checkout.session    │
              │  .completed          │
              ▼                     ▼
          ┌──────┐           ┌──────────┐
          │ PAID │           │  FAILED  │ ◀── webhook expired/failed
          └──┬───┘           └──────────┘
             │
     ADMIN sets status
             │
             ▼
       ┌────────────┐
       │ PROCESSING │
       └─────┬──────┘
             │
     ADMIN ships order
             │
             ▼
        ┌────────┐
        │SHIPPED │
        └───┬────┘
            │
    Delivered to customer
            │
            ▼
       ┌──────────┐
       │ DELIVERED│  ◀── Terminal state
       └──────────┘

Any stage → CANCELLED (Admin only, except DELIVERED)
PAID → REFUNDED via Stripe → triggers CANCELLED
```

**State-machine validation in `UpdateOrderStatusService`:**

```javascript
PENDING    → [PAID, CANCELLED, FAILED]
PAID       → [PROCESSING, CANCELLED]
PROCESSING → [SHIPPED, CANCELLED]
SHIPPED    → [DELIVERED]
DELIVERED  → [] (terminal)
CANCELLED  → [] (terminal)
FAILED     → [] (terminal)
```

---

## File Upload Flow (Cloudinary)

```
POST /product  (multipart/form-data)
     │
     ▼
uploadProductThumbnail (Multer)
  - Accepts: image/jpeg, image/png, image/webp
  - Field: 'thumbnail'
  - Max size: defined in middleware
     │
     ▼
uploadThumbnailToCloudinary (middleware)
  - Uploads to Cloudinary
  - Attaches req.cloudinaryUrls.thumbnail[0] = "<url>"
     │
     ▼
productValidation (express-validator)
     │
     ▼
createProductController
  → createProductService
      - thumbnailUrl = req.cloudinaryUrls.thumbnail[0]
      - Product.create({ thumbnail_url: thumbnailUrl, ... })
```

---

## API Route Map

```
Base: /v1/api

AUTH
  POST   /auth/register
  POST   /auth/login
  POST   /auth/refresh

USER
  GET    /user/me                       [USER]
  PATCH  /user/profile                  [USER]
  PATCH  /user/change-password          [USER]
  POST   /user                          [PUBLIC]
  GET    /user                          [ADMIN]

ADDRESS
  GET    /address                       [USER]
  POST   /address                       [USER]
  PATCH  /address                       [USER]
  DELETE /address                       [USER]

CATEGORY
  POST   /category                      [ADMIN]
  GET    /category                      [PUBLIC]
  GET    /category/:id                  [PUBLIC]
  PATCH  /category/:id                  [ADMIN]
  DELETE /category/:id                  [ADMIN]

BRAND
  POST   /brand                         [ADMIN]
  GET    /brand                         [PUBLIC]
  GET    /brand/:id                     [PUBLIC]
  PATCH  /brand/:id                     [ADMIN]
  DELETE /brand/:id                     [ADMIN]

COLLECTION
  POST   /collection                    [ADMIN]
  GET    /collection                    [PUBLIC]

PRODUCT
  GET    /product/search                [PUBLIC]  ← filters + pagination
  GET    /product/popular               [PUBLIC]
  GET    /product                       [USER]
  POST   /product                       [ADMIN]   ← multipart/form-data
  GET    /product/:id                   [PUBLIC]
  PATCH  /product/:id                   [ADMIN]   ← multipart/form-data
  DELETE /product/:id                   [ADMIN]

PRODUCT VARIANT
  GET    /product-variant               [PUBLIC]  ← filters + pagination
  GET    /product-variant/product/:id   [PUBLIC]
  GET    /product-variant/:id           [PUBLIC]
  POST   /product-variant               [ADMIN]
  PATCH  /product-variant/:id           [ADMIN]
  DELETE /product-variant/:id           [ADMIN]

REVIEW
  POST   /review                        [USER]
  GET    /review/:productId             [PUBLIC]
  DELETE /review/:id                    [USER/ADMIN]

LIKE
  POST   /like                          [USER]
  DELETE /like                          [USER]

WISHLIST
  POST   /wishlist                      [USER]
  GET    /wishlist                      [USER]
  DELETE /wishlist/:productId           [USER]

FAVORITE
  POST   /favorite                      [USER]
  GET    /favorite                      [USER]
  DELETE /favorite/:productId           [USER]

RECENTLY VIEWED
  POST   /recently-viewed               [USER]
  GET    /recently-viewed               [USER]

CART
  GET    /cart                          [USER]
  POST   /cart                          [USER]
  PATCH  /cart/:productId               [USER]
  DELETE /cart/:productId               [USER]
  DELETE /cart                          [USER]

COUPON
  POST   /coupon                        [ADMIN]
  GET    /coupon                        [ADMIN]
  DELETE /coupon/:id                    [ADMIN]

ORDERS
  POST   /orders/checkout               [USER]
  GET    /orders/checkouts              [USER]
  GET    /orders/:orderId               [USER]
  GET    /orders/admin/all              [ADMIN]
  PATCH  /orders/admin/:orderId/status  [ADMIN]

PAYMENT
  POST   /payment/checkout              [USER]
  GET    /payment/order/:orderId        [USER]
  GET    /payment/admin/all             [ADMIN]
  POST   /payment/refund                [ADMIN]

ADMIN
  GET    /admin/dashboard               [ADMIN]

STRIPE WEBHOOK (raw body — not under /v1/api)
  POST   /api/webhooks/stripe           [Stripe only]

HEALTH
  GET    /health                        [PUBLIC]
```

---

## Security Design

| Concern | Implementation |
|---|---|
| **Authentication** | JWT (HS256) with short-lived access tokens (15 min) |
| **Authorization** | Role-based (`ADMIN` / `USER`) enforced per route |
| **Password Storage** | `bcrypt` with configurable salt rounds (default: 10) |
| **Stripe Webhook Integrity** | `stripe.webhooks.constructEvent()` verifies signature using `STRIPE_WEBHOOK_SECRET` |
| **Raw Body for Webhook** | `express.raw()` applied BEFORE `express.json()` — Stripe requires raw body |
| **SQL Injection** | Sequelize ORM with parameterized queries |
| **CORS** | Configurable via `CORS_ORIGIN` env var |
| **Input Validation** | express-validator on all write endpoints |
| **Environment Secrets** | dotenvx — secrets never committed |

---

## Design Decisions

### Why `price_cents` in ProductVariant?
Floating-point math causes precision errors with currency. Storing price as integers (cents) avoids rounding issues (e.g., `$19.99` → `1999`).

### Why `alter: true` in development?
Allows Sequelize to auto-apply model changes (new columns, ENUM values) without dropping tables, making iterative development safe.

### Why one Payment per Order?
The `Payment.order_id` column has a `UNIQUE` constraint. If a checkout session expires and the user retries, `findOrCreate` re-uses the same Payment record and updates the `stripe_session_id`. This prevents duplicate charges.

### Why separate `CartItems.price_at_time`?
Product prices can change. The cart captures the price at the time of adding, ensuring the checkout total is predictable even if an admin updates the product price before checkout.

### Why a state-machine for orders?
Prevents illegal status transitions (e.g., DELIVERED → SHIPPED) that could corrupt order history or trigger incorrect webhook handling. Each transition is explicitly allowed or rejected.

### Why `paranoid: true` on Products?
Soft deletes (`deleted_at`) preserve order history. If a product is "deleted", existing orders still reference valid product data.
