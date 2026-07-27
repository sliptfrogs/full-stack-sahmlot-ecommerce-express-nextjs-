# 🛠 Sahmlot Express REST API — Backend Documentation

Welcome to the backend engineering documentation for the **Sahmlot E-Commerce REST API**.

---

## 📚 Interactive Swagger Documentation

The API includes built-in interactive OpenAPI 3.0 documentation powered by `swagger-ui-express` and `swagger-jsdoc`.

- **Swagger UI URL**: `http://localhost:3001/api-docs` or `http://localhost:3001/v1/api-docs`
- **OpenAPI Version**: `3.0.0`
- **Specification Format**: JSON / YAML

---

## 🚀 Tech Stack

- **Framework**: Express.js (ES Modules `type: "module"`)
- **Database ORM**: Sequelize 6 with PostgreSQL 15
- **Authentication**: JWT (Access Token + Refresh Token in HttpOnly Cookies & Bearer Headers)
- **Image Storage**: Cloudinary SDK
- **Payment Processing**: Stripe API & Webhook Verification
- **Validation**: express-validator & Zod

---

## ⚙️ Environment Configuration

| Variable | Type | Default | Description |
|---|---|---|---|
| `PORT` | `number` | `3001` | Express server port |
| `NODE_ENV` | `string` | `development` | Runtime environment (`development` / `production`) |
| `DB_HOST` | `string` | `localhost` | PostgreSQL host |
| `DB_PORT` | `number` | `5432` | PostgreSQL port |
| `DB_NAME` | `string` | `sneaker_db` | PostgreSQL database name |
| `DB_USER` | `string` | `postgres` | PostgreSQL username |
| `DB_PASSWORD` | `string` | `postgres` | PostgreSQL password |
| `JWT_ACCESS_SECRET` | `string` | `secret` | Access token signing secret |
| `JWT_ACCESS_EXPIRED_IN` | `string` | `15m` | Access token expiration duration |
| `JWT_REFRESH_SECRET` | `string` | `secret` | Refresh token signing secret |
| `JWT_REFRESH_EXPIRED_IN` | `string` | `7d` | Refresh token expiration duration |
| `CLOUDINARY_CLOUD_NAME` | `string` | - | Cloudinary cloud account name |
| `CLOUDINARY_API_KEY` | `string` | - | Cloudinary API Key |
| `CLOUDINARY_API_SECRET` | `string` | - | Cloudinary API Secret |
| `STRIPE_SECRET_KEY` | `string` | - | Stripe Secret Key |
| `STRIPE_WEBHOOK_SECRET` | `string` | - | Stripe Webhook Secret |

---

## 📡 API Endpoint Index (`/v1/api`)

### 🔐 Auth & Users (`/auth`, `/user`)
- `POST /v1/api/auth/register` — Create new customer profile
- `POST /v1/api/auth/login` — Customer login & JWT issuance
- `POST /v1/api/admin/login` — Administrator login
- `GET /v1/api/auth/me` — Get current authenticated user profile
- `POST /v1/api/auth/logout` — Revoke active session

### 🛍️ Products & Catalog (`/product`, `/category`, `/collection`, `/brand`)
- `GET /v1/api/product` — Query catalog with filtering (category, collection, brand, price)
- `GET /v1/api/product/:slug` — Get single product by slug or numeric ID
- `POST /v1/api/product` — [ADMIN] Create new product record with base `price` & `compare_at`
- `PATCH /v1/api/product/:id` — [ADMIN] Update product entity
- `DELETE /v1/api/product/:id` — [ADMIN] Remove product entity from database
- `GET /v1/api/category` — Fetch all categories
- `GET /v1/api/collection` — Fetch all collections
- `GET /v1/api/collab-brands` — Fetch marquee collaboration brands

### 🎨 Product Variants (`/product-variant`)
- `POST /v1/api/product-variant` — Create product size/color variant with SKU & stock
- `PATCH /v1/api/product-variant/:id` — Update variant attributes
- `DELETE /v1/api/product-variant/:id` — Remove variant

### 🛒 Cart (`/cart`)
- `GET /v1/api/cart` — Fetch active cart items for authenticated user
- `POST /v1/api/cart/add` — Add product item to cart (`{ product_id, quantity }`)
- `PATCH /v1/api/cart` — Update item quantity (`{ productId, quantity }`)
- `DELETE /v1/api/cart/remove/:id` — Delete product from cart
- `DELETE /v1/api/cart/clear` — Empty active cart

### 💖 Wishlist (`/wishlist`)
- `GET /v1/api/wishlist` — Fetch user's wished products
- `POST /v1/api/wishlist` — Add product to wishlist (`{ product_id }`)
- `DELETE /v1/api/wishlist` — Remove product from wishlist (`{ product_id }`)

### 💳 Orders & Payments (`/orders`, `/payment`)
- `GET /v1/api/orders` — List customer order history
- `POST /v1/api/orders` — Create new checkout order
- `PATCH /v1/api/orders/admin/:id/status` — [ADMIN] Update order status (`PENDING`, `PROCESSING`, `SHIPPED`, `DELIVERED`, `CANCELLED`)
- `POST /v1/api/payment/create-checkout-session` — Generate Stripe Checkout Session

---

## 🗄️ Database Architecture (Sequelize ORM)

- `products`: Base product info (`title`, `slug`, `price`, `compare_at`, `price_cents`, `category_id`, `collection_id`, `brand_id`)
- `product_variant_tb`: Stock & variant overrides (`sku`, `color`, `color_hex`, `size`, `stock_quantity`, `price_cents`)
- `cart_tb` & `cart_items_tb`: User active shopping bag and line items
- `wishlist_tb`: Persistent user wishlist items
- `orders` & `order_items`: Completed purchase transactions
