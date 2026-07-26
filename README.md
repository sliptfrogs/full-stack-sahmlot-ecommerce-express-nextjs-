# Sahmlot E-Commerce — Full-Stack Project

A full-stack e-commerce application built with:

- **Frontend**: Next.js 16 + Tailwind CSS + TypeScript
- **Backend**: Express.js + Sequelize ORM
- **Database**: PostgreSQL 15

---

## 🚀 Quick Start (Docker — One Command)

```bash
# 1. Clone the repository
git clone <your-repo-url> full-stack
cd full-stack

# 2. Copy environment variables and fill in your secrets
cp .env.example .env
# → Edit .env with your Cloudinary and Stripe keys

# 3. Start everything (database + API + frontend)
docker compose up --build
```

That's it. Docker will:
1. Start a **PostgreSQL 15** database
2. Build and start the **Express API** on `http://localhost:3001`
3. Build and start the **Next.js frontend** on `http://localhost:3000`

---

## 🌐 Service URLs

| Service    | URL                              |
|------------|----------------------------------|
| Frontend   | http://localhost:3000            |
| API        | http://localhost:3001/v1/api     |
| Admin      | http://localhost:3000/admin      |
| PostgreSQL | localhost:5432                   |

---

## ⚙️ Environment Variables

All environment variables are managed from a **single `.env` file at the root** of this folder.

```bash
cp .env.example .env
```

Key variables to configure:

| Variable | Description |
|---|---|
| `JWT_ACCESS_SECRET` | Secret key for access tokens |
| `JWT_REFRESH_SECRET` | Secret key for refresh tokens |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name (image uploads) |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `STRIPE_SECRET_KEY` | Stripe secret key (payments) |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook secret |
| `NEXT_PUBLIC_API_URL` | Public API URL (default: `http://localhost:3001/v1/api`) |

---

## 🛠 Development (Without Docker)

If you want to run services locally without Docker:

```bash
# Terminal 1 — PostgreSQL (must be running locally or via Docker)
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

## 📦 Docker Commands Reference

```bash
# Start all services (build if needed)
docker compose up --build

# Start in background
docker compose up --build -d

# Stop all services
docker compose down

# Stop and remove volumes (wipes DB data)
docker compose down -v

# View logs
docker compose logs -f

# View logs for a specific service
docker compose logs -f api
docker compose logs -f frontend
docker compose logs -f postgres

# Rebuild a single service
docker compose build api
docker compose build frontend
```

---

## 📁 Project Structure

```
full-stack/
├── docker-compose.yml            ← Run everything with one command
├── .env.example                  ← Copy to .env and fill in secrets
├── .env                          ← Your local secrets (git-ignored)
├── ecommerce-shop/               ← Next.js frontend
│   ├── Dockerfile
│   ├── app/
│   ├── components/
│   └── ...
└── -api-sahmlot-ecmmerce-express.js/  ← Express API
    ├── Dockerfile
    ├── app.js
    ├── src/
    └── ...
```
