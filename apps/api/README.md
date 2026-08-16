# 🛒 Sahmlot E-Commerce API

> A production-ready, full-featured REST API for e-commerce platforms — built with **Express.js**, **PostgreSQL**, **Sequelize ORM**, **Stripe Payments**, and **Cloudinary** image hosting.

[![Node.js](https://img.shields.io/badge/Node.js-v24+-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org)
[![Express.js](https://img.shields.io/badge/Express.js-v5-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-v15-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://postgresql.org)
[![Stripe](https://img.shields.io/badge/Stripe-Payment-635BFF?style=flat-square&logo=stripe&logoColor=white)](https://stripe.com)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=flat-square&logo=docker&logoColor=white)](https://docker.com)

---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Local Development](#local-development)
  - [Docker](#docker)
- [Environment Variables](#-environment-variables)
- [API Reference](#-api-reference)
- [Authentication](#-authentication)
- [Stripe Integration](#-stripe-integration)
- [File Uploads](#-file-uploads-cloudinary)
- [Error Handling](#-error-handling)
- [Deployment](#-deployment)

---

## ✨ Features

### 🔐 Auth & Users
- JWT-based authentication with **access token** (15 min) + **refresh token** (7 days)
- Role-based access control: `USER` and `ADMIN`
- User registration, login, profile update, and password change
- User address management (create, update, delete)

### 🛍️ Products
- Full product CRUD with thumbnail + gallery images (Cloudinary)
- Product variants (size, color, SKU, stock, price in cents)
- Categories, Brands, and Collections
- Tags support (many-to-many)
- Product search with keyword, filters, price range, and pagination
- Popular products (ranked by PAID order sales)

### 🛒 Shopping
- Cart (add, update quantity, remove item, clear all)
- Wishlist, Favorites, and Product Likes
- Recently Viewed products
- Coupon system (FIXED and PERCENTAGE discounts)
- Product reviews with ratings

### 📦 Orders
- Checkout from cart with full shipping details
- Order status lifecycle: `PENDING → PAID → PROCESSING → SHIPPED → DELIVERED`
- Admin can update order status with state-machine validation
- Full order history for users; paginated all-orders view for admins

### 💳 Payments (Stripe)
- Stripe Checkout Session creation
- Webhook listener handles: `checkout.session.completed`, `expired`, `payment_intent.failed/succeeded`, `charge.refunded`
- Admin refund endpoint via Stripe API
- Payment tracking: `PENDING → PAID → REFUNDED / EXPIRED / FAILED`

### 📊 Admin Dashboard
- Total revenue, orders, users, products
- Orders breakdown by status
- Top 10 best-selling products
- Monthly revenue chart (last 6 months)

---

## 🧱 Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js v24+ (ESM) |
| Framework | Express.js v5 |
| Database | PostgreSQL 15 |
| ORM | Sequelize v6 |
| Auth | JWT (jsonwebtoken) |
| Payments | Stripe v22 |
| File Storage | Cloudinary v2 |
| File Upload | Multer v2 |
| Validation | express-validator |
| Password Hashing | bcrypt |
| Containerization | Docker + Docker Compose |
| Testing | Jest + Supertest |
| Linting | ESLint + Prettier |

---

## 📁 Project Structure

```
.
├── app.js                          # Entry point — Express app + DB connection
├── package.json
├── Dockerfile
├── docker-compose.yml
├── .env.example
│
└── src/
    ├── config/
    │   ├── SequelizeORM.js         # Sequelize instance
    │   ├── cloudinary.js           # Cloudinary SDK config
    │   └── stripe.config.js        # Stripe SDK config
    │
    ├── models/
    │   ├── index.js                # All model associations
    │   ├── user.model.js
    │   ├── user.profile.model.js
    │   ├── user.address.model.js
    │   ├── products.model.js
    │   ├── product.variant.model.js
    │   ├── product.image.model.js
    │   ├── product.reviews.model.js
    │   ├── productLike.model.js
    │   ├── category.model.js
    │   ├── brand.model.js
    │   ├── collection.model.js
    │   ├── tag.model.js
    │   ├── cart.model.js
    │   ├── cart.items.model.js
    │   ├── order.model.js
    │   ├── order.items.model.js
    │   ├── payment.model.js
    │   ├── coupon.model.js
    │   ├── coupon.usages.model.js
    │   ├── wishlist.model.js
    │   ├── favorite.model.js
    │   └── recently.viewed.model.js
    │
    ├── services/                   # Business logic layer
    │   ├── auth.service.js
    │   ├── user.service.js
    │   ├── address.service.js      # NEW
    │   ├── product.service.js
    │   ├── productVariant.service.js
    │   ├── category.service.js
    │   ├── brand.service.js
    │   ├── collection.service.js
    │   ├── cart.service.js
    │   ├── order.service.js
    │   ├── payment.service.js      # NEW
    │   ├── admin.service.js        # NEW
    │   ├── coupon.service.js
    │   ├── wishlist.service.js
    │   ├── favorite.service.js
    │   ├── like.service.js
    │   └── recently.view.service.js
    │
    ├── controllers/                # HTTP layer — delegates to services
    │   ├── auth.controller.js
    │   ├── user.controller.js
    │   ├── address.controller.js   # NEW
    │   ├── product.controller.js
    │   ├── product.variant.controller.js
    │   ├── category.controller.js
    │   ├── brand.controller.js
    │   ├── collection.controller.js
    │   ├── cart.controller.js
    │   ├── order.controller.js
    │   ├── payment.controller.js   # NEW
    │   ├── admin.controller.js     # NEW
    │   ├── coupon.controller.js
    │   ├── wishlist.controller.js
    │   ├── favorite.controller.js
    │   ├── like.controller.js
    │   ├── review.controller.js
    │   └── recently.view.controller.js
    │
    ├── routes/                     # Express routers
    │   ├── auth.route.js
    │   ├── user.route.js
    │   ├── address.route.js        # NEW
    │   ├── product.route.js
    │   ├── product.variant.route.js
    │   ├── category.route.js
    │   ├── brand.route.js
    │   ├── collection.route.js
    │   ├── cart.route.js
    │   ├── order.route.js
    │   ├── payment.route.js
    │   ├── admin.route.js          # NEW
    │   ├── coupon.route.js
    │   ├── wishlist.route.js
    │   ├── favorite.route.js
    │   ├── like.route.js
    │   ├── review.route.js
    │   └── recently.view.route.js
    │
    ├── middlewares/
    │   ├── auth.middleware.js      # JWT protect + refresh
    │   ├── role.middleware.js      # authorizeRoles('ADMIN'|'USER')
    │   ├── upload.middleware.js    # Multer multi-file upload
    │   ├── upload.single.middlware.js
    │   ├── errorHandling.middleware.js
    │   ├── handleValidationError.middleware.js
    │   └── request/               # express-validator schemas
    │       ├── checkout.validation.request.js
    │       ├── product.validate.request.js
    │       └── ...
    │
    ├── utils/
    │   ├── ApiError.util.js        # Custom error class
    │   ├── ApiResponse.util.js     # sendSuccess / sendError helpers
    │   ├── jwt.js                  # Token generation & verification
    │   ├── catchAsync.js
    │   └── PasswordGeneration.util.js
    │
    └── webhooks/
        └── stripe.webhook.js       # Stripe event handler
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js v18+
- PostgreSQL 15+
- A [Stripe](https://stripe.com) account
- A [Cloudinary](https://cloudinary.com) account

### Local Development

**1. Clone the repository**
```bash
git clone <your-repo-url>
cd -api-sahmlot-ecmmerce-express.js
```

**2. Install dependencies**
```bash
npm install
```

**3. Set up environment variables**
```bash
cp .env.example .env
# Edit .env with your actual values
```

**4. Start a local PostgreSQL database**
```bash
# Using Docker (recommended)
docker run -d \
  --name sahmlot-postgres \
  -e POSTGRES_DB=sneaker_db \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -p 5432:5432 \
  postgres:15
```

**5. Start the dev server**
```bash
npm run dev
```

The API will be running at `http://localhost:3000` and Sequelize will auto-sync models.

---

### Docker

**Start all services (API + PostgreSQL)**
```bash
docker-compose up -d --build
```

**View logs**
```bash
docker-compose logs -f api
```

**Stop services**
```bash
docker-compose down

# Stop AND delete database data (full reset)
docker-compose down -v
```

**Rebuild after code changes**
```bash
docker-compose down && docker-compose up -d --build
```

---

## 🔧 Environment Variables

Copy `.env.example` to `.env` and fill in all values:

```env
# Server
PORT=3000
NODE_ENV=development
CORS_ORIGIN=*

# PostgreSQL
DB_HOST=localhost          # Use 'postgres' inside Docker
DB_PORT=5432
DB_NAME=sneaker_db
DB_USER=postgres
DB_PASSWORD=postgres

# JWT
JWT_ACCESS_SECRET=<random-64-char-hex>
JWT_ACCESS_EXPIRED_IN=15m
JWT_REFRESH_SECRET=<different-random-64-char-hex>
JWT_REFRESH_EXPIRED_IN=7d

# Bcrypt
BCRYPT_SALT_ROUNDS=10

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# URLs
BACKEND_URL=http://localhost:3000
FRONTEND_URL=http://localhost:3001
```

> **Generate JWT secrets:**
> ```bash
> node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
> ```

---

## 📡 API Reference

### Base URL
```
http://localhost:3000/v1/api
```

### Stripe Webhook
```
POST http://localhost:3000/api/webhooks/stripe
```

---

### 🔐 Auth — `/v1/api/auth`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | — | Register a new user |
| POST | `/auth/login` | — | Login and get tokens |
| POST | `/auth/refresh` | Refresh Token | Get a new access token |

**Register body:**
```json
{
  "email": "user@example.com",
  "password_hash": "mypassword",
  "first_name": "John",
  "last_name": "Doe",
  "phone_number": "+1234567890"
}
```

**Login response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "email": "user@example.com",
    "role": "USER",
    "profile": { "first_name": "John", "last_name": "Doe" },
    "tokens": {
      "accessToken": "eyJ...",
      "refreshToken": "eyJ..."
    }
  }
}
```

---

### 👤 User — `/v1/api/user`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/user/me` | USER | Get my profile |
| PATCH | `/user/profile` | USER | Update profile |
| PATCH | `/user/change-password` | USER | Change password |
| GET | `/user` | ADMIN | Get all users |

**Change password body:**
```json
{
  "old_password": "current123",
  "new_password": "newpassword456"
}
```

---

### 📍 Address — `/v1/api/address`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/address` | USER | Get my address |
| POST | `/address` | USER | Create address |
| PATCH | `/address` | USER | Update address |
| DELETE | `/address` | USER | Delete address |

**Address body:**
```json
{
  "address_one": "123 Main St",
  "address_two": "Apt 4B",
  "city": "New York",
  "state": "NY",
  "zip_code": "10001",
  "country": "US"
}
```

---

### 📦 Products — `/v1/api/product`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/product/search` | — | Search + filter products |
| GET | `/product/popular` | — | Top selling products |
| GET | `/product` | USER | Get all products |
| GET | `/product/:id` | — | Get product by ID |
| POST | `/product` | ADMIN | Create product |
| PATCH | `/product/:id` | ADMIN | Update product |
| DELETE | `/product/:id` | ADMIN | Delete product |

**Search query params:**
```
GET /product/search?q=sneaker&category_id=1&brand_id=2&min_price=50&max_price=200&status=ACTIVE&is_featured=true&page=1&limit=20&sort_by=rating_avg&sort_order=DESC
```

---

### 🎨 Product Variants — `/v1/api/product-variant`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/product-variant` | — | Get all variants (filterable) |
| GET | `/product-variant/:id` | — | Get variant by ID |
| GET | `/product-variant/product/:productId` | — | Get all variants for a product |
| POST | `/product-variant` | ADMIN | Create new variant |
| PATCH | `/product-variant/:id` | ADMIN | Update variant by ID |
| DELETE | `/product-variant/:id` | ADMIN | Delete variant by ID |

**Create/Update Variant Body:**
```json
{
  "product_id": 1,
  "sku": "WHT-TEE-L",
  "color": "White",
  "color_hex": "#FFFFFF",
  "size": "L",
  "price_cents": 2999,
  "compare_at_price_cents": 3999,
  "stock_quantity": 50,
  "image_url": "https://res.cloudinary.com/...",
  "barcode": "1234567890",
  "weight_grams": 200,
  "is_active": true
}
```

---

### 🛒 Cart — `/v1/api/cart`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/cart` | USER | Get cart items |
| POST | `/cart` | USER | Add item to cart |
| PATCH | `/cart/:productId` | USER | Update item quantity |
| DELETE | `/cart/:productId` | USER | Remove item |
| DELETE | `/cart` | USER | Clear entire cart |

---

### 📋 Orders — `/v1/api/orders`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/orders/checkout` | USER | Create order from cart |
| GET | `/orders/checkouts` | USER | Get my orders |
| GET | `/orders/:orderId` | USER | Get single order |
| GET | `/orders/admin/all` | ADMIN | Get all orders (paginated) |
| PATCH | `/orders/admin/:orderId/status` | ADMIN | Update order status |

**Checkout body:**
```json
{
  "items": [{ "product_id": 1, "quantity": 2 }],
  "payment_method": "STRIPE",
  "email": "user@example.com",
  "phone": "+1234567890",
  "shipping_first_name": "John",
  "shipping_last_name": "Doe",
  "shipping_address": "123 Main St",
  "shipping_city": "New York",
  "shipping_state": "NY",
  "shipping_zip_code": "10001",
  "shipping_country": "US",
  "coupon_code": "SAVE10",
  "notes": "Please leave at door"
}
```

**Update status body:**
```json
{ "status": "SHIPPED" }
```

---

### 💳 Payments — `/v1/api/payment`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/payment/checkout` | USER | Create Stripe Checkout Session |
| GET | `/payment/order/:orderId` | USER | Get payment status |
| GET | `/payment/admin/all` | ADMIN | List all payments |
| POST | `/payment/refund` | ADMIN | Issue full refund |

**Create checkout session body:**
```json
{ "orderId": 5 }
```

**Checkout response:**
```json
{
  "data": {
    "orderId": 5,
    "paymentId": 12,
    "sessionId": "cs_test_...",
    "checkoutUrl": "https://checkout.stripe.com/pay/cs_test_...",
    "amount": 149.99,
    "currency": "usd"
  }
}
```

**Refund body (Admin):**
```json
{ "paymentId": 12 }
```

---

### 🏷️ Coupons — `/v1/api/coupon`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/coupon` | ADMIN | Create coupon |
| GET | `/coupon` | ADMIN | List coupons |
| DELETE | `/coupon/:id` | ADMIN | Delete coupon |

---

### 📊 Admin Dashboard — `/v1/api/admin`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/admin/dashboard` | ADMIN | Full analytics overview |

**Query params:** `?start_date=2026-01-01&end_date=2026-12-31`

**Response:**
```json
{
  "data": {
    "overview": {
      "totalRevenue": 9820.50,
      "totalOrders": 148,
      "totalUsers": 312,
      "totalProducts": 85,
      "activeProducts": 72,
      "newUsersThisMonth": 14
    },
    "ordersByStatus": {
      "PAID": 90, "SHIPPED": 30, "DELIVERED": 20, "PENDING": 8
    },
    "topProducts": [...],
    "monthlyRevenue": [...]
  }
}
```

---

### Other Routes

| Group | Base Path | Description |
|---|---|---|
| Categories | `/v1/api/category` | CRUD for product categories |
| Brands | `/v1/api/brand` | CRUD for brands |
| Collections | `/v1/api/collection` | CRUD for collections |
| Variants | `/v1/api/product-variant` | Product variant management |
| Reviews | `/v1/api/review` | Product reviews |
| Wishlist | `/v1/api/wishlist` | Save products to wishlist |
| Favorites | `/v1/api/favorite` | Favorite products |
| Likes | `/v1/api/like` | Like products |
| Recently Viewed | `/v1/api/recently-viewed` | Track viewed products |

---

## 🔐 Authentication

All protected routes require a `Bearer` token in the `Authorization` header:

```http
Authorization: Bearer <your-access-token>
```

**Token lifecycle:**

```
Login → { accessToken (15m), refreshToken (7d) }
           ↓ expires
POST /auth/refresh → { new accessToken }
```

### 👑 Promoting Users to ADMIN Role

By default, all registered users are created with the `USER` role. To grant a user `ADMIN` privileges:

**Via Docker CLI:**
```bash
docker exec sahmlot-postgres psql -U postgres -d sneaker_db -c "UPDATE user_tbs SET role = 'ADMIN' WHERE email = 'user@example.com';"
```

**Via Database Client (TablePlus, DBeaver, etc.):**
1. Connect to PostgreSQL on `localhost:5432` (`DB_NAME`: `sneaker_db`, `DB_USER`: `postgres`, `DB_PASSWORD`: `postgres`).
2. Open table `user_tbs` and set `role` column to `'ADMIN'`.

*(Users must re-authenticate after role changes to issue a new JWT token).*

---

## 💳 Stripe Integration

### Flow

```
User → POST /orders/checkout  →  Creates Order (PENDING)
     → POST /payment/checkout →  Creates Stripe Session
     → Redirected to Stripe Checkout page
     → Stripe fires webhook → Order marked PAID
     → User redirected to /payment/success
```

### Webhook Setup (Local)

Use [Stripe CLI](https://stripe.com/docs/stripe-cli) to forward webhooks locally:

```bash
stripe listen --forward-to http://localhost:3000/api/webhooks/stripe
```

Copy the `whsec_...` signing secret into your `.env` as `STRIPE_WEBHOOK_SECRET`.

### Handled Events

| Event | Action |
|---|---|
| `checkout.session.completed` | Marks Order → `PAID`, Payment → `PAID` |
| `checkout.session.expired` | Marks Order → `FAILED`, Payment → `EXPIRED` |
| `payment_intent.payment_failed` | Marks Order + Payment → `FAILED` |
| `payment_intent.succeeded` | Safety net — marks Payment → `PAID` |
| `charge.refunded` | Marks Payment → `REFUNDED`, Order → `CANCELLED` |

---

## 🖼️ File Uploads (Cloudinary)

Product images are uploaded via `multipart/form-data` and stored in Cloudinary.

**Product creation** (multipart):
```
POST /v1/api/product
Content-Type: multipart/form-data

Fields: title, slug, description, category_id, brand_id, ...
Files:  thumbnail (single), product_images (multiple)
```

---

## ❗ Error Handling

All errors follow a consistent shape:

```json
{
  "success": false,
  "message": "Order not found",
  "errors": []
}
```

| HTTP Code | Meaning |
|---|---|
| `400` | Bad request / validation error |
| `401` | Unauthenticated (missing or expired token) |
| `403` | Forbidden (insufficient role) |
| `404` | Resource not found |
| `409` | Conflict (duplicate, already paid, etc.) |
| `500` | Internal server error |

---

## 🐳 Deployment

See [`DEPLOYMENT.md`](./DEPLOYMENT.md) for full deployment instructions including Docker, environment setup, and production considerations.

**Quick production start:**
```bash
NODE_ENV=production node app.js
```

---

## 🏥 Health Check

```bash
curl http://localhost:3000/health
```

```json
{
  "status": "ok",
  "uptime": 3600.25,
  "timestamp": "2026-07-24T14:00:00.000Z"
}
```

---

## 🧪 Running Tests

```bash
npm test
```

---

## 📜 Scripts

| Script | Command | Description |
|---|---|---|
| `dev` | `npm run dev` | Start with nodemon (hot reload) |
| `start` | `npm start` | Production start |
| `test` | `npm test` | Run Jest tests |
| `lint` | `npm run lint` | ESLint check |
| `lint:fix` | `npm run lint:fix` | Auto-fix lint issues |
| `format` | `npm run format` | Prettier format |

---

## ❤️ Author

Built with ❤️ for **Sahmlot E-Commerce Platform**
