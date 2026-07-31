# 🛒 Sahmlot Luxury E-Commerce — Full-Stack Docker Platform

A high-performance, modern full-stack luxury e-commerce platform built with Next.js 16, Express.js, and PostgreSQL. Completely dockerized with production-ready multi-stage builds, non-root security, automated health checks, and cross-platform live reloading.

---

## ⚡ Quick Start (Docker — One Command)

To launch the complete platform (PostgreSQL 15 + Express API + Next.js Web App) in **development mode with live reload**:

```bash
# 1. Clone the repository
git clone <your-repo-url> full-stack
cd full-stack

# 2. Prepare environment variables
cp .env.example .env

# 3. Launch full stack with Docker Compose
docker compose up --build
```

Docker automatically performs the following:
1. Initializes **PostgreSQL 15** database on `localhost:5432` with automated health check verification.
2. Builds and starts the **Express REST API** on `http://localhost:3001` with nodemon auto-reloading.
3. Builds and starts the **Next.js Frontend** on `http://localhost:3000` with Fast Refresh hot reloading.

---

## 🌐 Service Endpoints & Documentation

| Service | Local URL | Description |
|---|---|---|
| 🛍️ **Storefront Web App** | [http://localhost:3000](http://localhost:3000) | Next.js 16 Customer Storefront |
| 🔑 **Admin Dashboard** | [http://localhost:3000/admin](http://localhost:3000/admin) | Store Management Portal |
| 📑 **Swagger OpenAPI Docs** | [http://localhost:3001/api-docs](http://localhost:3001/api-docs) | Interactive API Documentation |
| 🔌 **Express API Base** | [http://localhost:3001/v1/api](http://localhost:3001/v1/api) | Backend REST API Base Endpoint |
| 💚 **API Healthcheck** | [http://localhost:3001/health](http://localhost:3001/health) | System Health & Uptime Status |
| 🗄️ **PostgreSQL Database** | `localhost:5432` | Relational Database (`sneaker_db`) |

---

## 👑 Managing User Roles (Promoting Users to Admin)

By default, newly registered users are assigned the `USER` role. To access the **Admin Dashboard** (`http://localhost:3000/admin`), you can promote any registered user to an `ADMIN`:

### Option 1: Via Docker Command (Recommended — 1 Command)
Run this command in your terminal while Docker containers are running:

```bash
docker exec sahmlot-postgres psql -U postgres -d sneaker_db -c "UPDATE user_tbs SET role = 'ADMIN' WHERE email = 'your_email@example.com';"
```

### Option 2: Via Database GUI (TablePlus, DBeaver, Postico, etc.)
1. Connect to PostgreSQL using your GUI database client:
   - **Host**: `localhost` | **Port**: `5432`
   - **Database**: `sneaker_db` | **User**: `postgres` | **Password**: `postgres`
2. Open table **`user_tbs`**.
3. Find your user by `email` and change the `role` column from `'USER'` to `'ADMIN'`.

*(Note: After updating the role in the database, log out and log back in on the frontend to refresh your JWT authentication session).*


---

## 🐋 Docker Architecture & Best Practices

The repository includes a state-of-the-art Docker configuration designed for both local development speed and production efficiency:

### 1. Multi-Stage Builds (`Node.js 22 Alpine`)
Both frontend and backend utilize 5-stage Dockerfiles (`base` ➔ `deps` ➔ `development` ➔ `builder` / `prod-deps` ➔ `runner`):
- **`deps` stage**: Caches all npm dependencies using `npm ci`. Re-runs only when `package.json` or `package-lock.json` changes.
- **`development` stage**: Enables hot-reloading (`WATCHPACK_POLLING=true` for Next.js and `nodemon` for Express) with mounted source code.
- **`builder` / `prod-deps` stage**: Compiles Next.js assets and prunes `devDependencies` so only production dependencies are installed.
- **`runner` stage**: Ultra-lean, secure production image.

### 2. Security & Non-Root Execution
- Containers run under the unprivileged `node` user (`USER node` with UID/GID 1000) to adhere to security best practices.
- File ownership is set via `--chown=node:node` during asset transfers.

### 3. Automated Health Checks (`HEALTHCHECK`)
- **Database**: Uses `pg_isready` to ensure database readiness before starting dependent services.
- **Backend**: Queries `http://localhost:3001/health` with `wget`.
- **Frontend**: Queries `http://localhost:3000/` with `wget`.

### 4. Cross-Platform Volume Isolation
- Host source code is mounted into containers for instant feedback during code edits.
- Named volumes (`backend_node_modules`, `frontend_node_modules`, `frontend_next`) isolate Linux `node_modules` from host operating systems (macOS, Windows WSL, Linux), eliminating binary architecture conflicts.

### 5. Graceful Shutdown
- Container commands use array form `CMD ["node", ...]` (or `CMD ["node", "node_modules/next/dist/bin/next", "start"]`) so processes execute as PID 1, allowing `SIGINT` and `SIGTERM` signals to shut down servers cleanly without dropping connections.

---

## 🛠️ Essential Docker Commands

```bash
# Start all services in foreground
docker compose up

# Build/rebuild images and start containers
docker compose up --build

# Run all services in background (detached mode)
docker compose up -d

# View live consolidated logs
docker compose logs -f

# View live logs for a single service
docker compose logs -f api
docker compose logs -f frontend

# Stop containers without deleting volumes
docker compose down

# Stop containers and wipe database/node_modules persistent volumes
docker compose down -v
```

---

## ⚙️ Environment Variables (`.env`)

All services inherit configuration from the root `.env` file (`.env.example` provided):

```bash
cp .env.example .env
```

Key environment configurations:

```ini
# --- Database ---
DB_HOST=postgres
DB_PORT=5432
DB_NAME=sneaker_db
DB_USER=postgres
DB_PASSWORD=postgres

# --- Authentication & JWT ---
JWT_ACCESS_SECRET=your_jwt_access_secret_key
JWT_ACCESS_EXPIRED_IN=15m
JWT_REFRESH_SECRET=your_jwt_refresh_secret_key
JWT_REFRESH_EXPIRED_IN=7d
BCRYPT_SALT_ROUNDS=10

# --- Cloudinary & Stripe Integrations ---
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# --- Frontend ---
NEXT_PUBLIC_API_URL=http://localhost:3001/v1/api
```

---

## 💻 Local Development (Without Docker)

If you prefer running services directly on your host machine:

```bash
# 1. PostgreSQL (Run DB via Docker)
docker run -d -p 5432:5432 -e POSTGRES_DB=sneaker_db -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres postgres:15-alpine

# 2. Express API Backend
cd -api-sahmlot-ecmmerce-express.js
npm install
npm run dev

# 3. Next.js Frontend
cd ../ecommerce-shop
npm install
npm run dev
```

---

## 📁 Repository Structure

```
full-stack/
├── docker-compose.yml                      # Full-stack orchestrator
├── .env.example                            # Global environment template
├── docs/                                   # Architectural specifications
│   ├── BACKEND_API_DOCUMENTATION.md        # API & Swagger specifications
│   ├── FRONTEND_DOCUMENTATION.md           # Next.js architecture guide
│   └── SYSTEM_ARCHITECTURE_AND_ERD.md      # ERD & System diagrams
├── ecommerce-shop/                         # Next.js 16 Frontend App
│   ├── Dockerfile                          # Multi-stage Dockerfile (Node 22 Alpine)
│   ├── .dockerignore                       # Build exclusion rules
│   ├── app/                                # Next.js App Router pages
│   ├── components/                         # UI components
│   ├── context/                            # Cart & Wishlist React state
│   ├── hooks/                              # TanStack Query custom hooks
│   └── package.json
└── -api-sahmlot-ecmmerce-express.js/        # Express.js API Backend
    ├── Dockerfile                          # Multi-stage Dockerfile (Node 22 Alpine)
    ├── .dockerignore                       # Build exclusion rules
    ├── app.js                              # Server entrypoint with graceful shutdown
    ├── src/
    │   ├── config/                         # Sequelize & Swagger configuration
    │   ├── controllers/                    # Route handlers
    │   ├── models/                         # Sequelize models & relations
    │   ├── routes/                         # Express router routes
    │   └── services/                       # Business logic services
    └── package.json
```
