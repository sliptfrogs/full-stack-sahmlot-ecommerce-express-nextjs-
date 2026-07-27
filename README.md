# Sahmlot E-Commerce — Full-Stack Project

A modern, full-stack luxury e-commerce platform built with:

- **Frontend**: Next.js 16 + Tailwind CSS v4 + TypeScript + TanStack Query v5 + Zustand
- **Backend**: Express.js + Sequelize ORM + Swagger OpenAPI 3.0
- **Database**: PostgreSQL 15
- **Payment & Storage**: Stripe API + Cloudinary SDK

---

## 🚀 Quick Start (Docker — One Command)

To build and launch the entire platform (Database + Express API + Next.js Web App):

```bash
# 1. Clone the repository
git clone <your-repo-url> full-stack
cd full-stack

# 2. Copy environment variables
cp .env.example .env

# 3. Launch full stack with Docker Compose
docker compose up --build
```

Docker will automatically:
1. Start **PostgreSQL 15** on `localhost:5432` with healthcheck verification.
2. Build and start **Express REST API** on `http://localhost:3001`.
3. Build and start **Next.js Frontend** on `http://localhost:3000`.

---

## 🌐 Service & Documentation Links

| Service | Location | Description |
|---|---|---|
| **Frontend Web App** | `http://localhost:3000` | Storefront & Customer Portal |
| **Admin Dashboard** | `http://localhost:3000/admin` | Store Management Portal |
| **Swagger API Docs** | `http://localhost:3001/api-docs` | OpenAPI 3.0 Interactive Documentation |
| **Express API Base** | `http://localhost:3001/v1/api` | REST API Base Endpoint |
| **PostgreSQL Database** | `localhost:5432` | Relational Database |

---

## 📚 Detailed Documentation & Demo Resources

- 📐 [System Architecture & ER Diagrams (SA & ERD)](docs/SYSTEM_ARCHITECTURE_AND_ERD.md)
- 🛠️ [Backend API Documentation](docs/BACKEND_API_DOCUMENTATION.md)
- 🎨 [Frontend Application Documentation](docs/FRONTEND_DOCUMENTATION.md)

---

## ⚙️ Environment Configuration

All environment variables are managed from a single `.env` file at the repository root:

```bash
cp .env.example .env
```

| Variable | Description |
|---|---|
| `JWT_ACCESS_SECRET` | Secret key for access tokens |
| `JWT_REFRESH_SECRET` | Secret key for refresh tokens |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud account name |
| `CLOUDINARY_API_KEY` | Cloudinary API Key |
| `CLOUDINARY_API_SECRET` | Cloudinary API Secret |
| `STRIPE_SECRET_KEY` | Stripe secret key for payment processing |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signature secret |
| `NEXT_PUBLIC_API_URL` | Public API URL (default: `http://localhost:3001/v1/api`) |

---

## 🛠 Local Development (Without Docker)

```bash
# Terminal 1 — Database (PostgreSQL)
docker run -e POSTGRES_DB=sneaker_db -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres -p 5432:5432 postgres:15-alpine

# Terminal 2 — Express API
cd -api-sahmlot-ecmmerce-express.js
npm install
npm run dev

# Terminal 3 — Next.js Frontend
cd ecommerce-shop
npm install
pnpm run dev
```

---

## 📦 Useful Docker Commands

```bash
# Build and run all services
docker compose up --build

# Run in background mode
docker compose up --build -d

# View live logs
docker compose logs -f

# View logs for a specific service
docker compose logs -f api
docker compose logs -f frontend

# Stop containers
docker compose down

# Stop and wipe database volume
docker compose down -v
```

---

## 📁 Project Structure

```
full-stack/
├── docker-compose.yml                  ← One-command Docker orchestration
├── .env.example                        ← Global environment template
├── docs/                               ← System documentation
│   ├── BACKEND_API_DOCUMENTATION.md    ← REST API & Swagger guide
│   └── FRONTEND_DOCUMENTATION.md       ← Next.js architecture guide
├── ecommerce-shop/                     ← Next.js Frontend App
│   ├── Dockerfile
│   ├── app/                            ← App Router pages & loading.tsx
│   ├── components/                     ← Square design UI components
│   ├── context/                        ← API-synced Cart & Wishlist context
│   ├── hooks/                          ← TanStack Query v5 hooks
│   └── ...
└── -api-sahmlot-ecmmerce-express.js/        ← Express API App
    ├── Dockerfile
    ├── app.js
    ├── src/
    │   ├── config/swagger.config.js    ← Swagger OpenAPI specification
    │   ├── controllers/
    │   ├── models/
    │   ├── routes/
    │   └── services/
    └── ...
```
