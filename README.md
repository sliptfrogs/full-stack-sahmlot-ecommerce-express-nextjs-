# Sahmlot E-Commerce Monorepo

A full-stack e-commerce application with a Next.js frontend, an Express API,
and PostgreSQL through Sequelize.

## Applications

- Storefront: `apps/web` (Next.js, React, Tailwind CSS, TanStack Query)
- API: `apps/api` (Express, Sequelize, PostgreSQL)
- Local URLs:
  - Storefront: <http://localhost:3000>
  - API health check: <http://localhost:3001/health>
  - Swagger API docs: <http://localhost:3001/api-docs>

## Fresh-clone setup (recommended: Docker)

This runs the frontend, API, and PostgreSQL without installing PostgreSQL or
Node.js on the host.

### Prerequisites

- Git
- Docker Desktop (or Docker Engine with Docker Compose)
- GNU Make (optional; direct Docker commands are shown below too)

### 1. Clone and enter the repository

```bash
git clone <repository-url>
cd full-stack-sahmlot-ecommerce-express-nextjs-
```

### 2. Create the environment file

```bash
cp .env.example .env
```

Before sharing or deploying the application, edit `.env` and replace the JWT
secrets and development admin password. If Node.js is installed, generate each
JWT secret with:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Cloudinary and Stripe test credentials can remain as placeholders when first
exploring the storefront. Image uploads and payment flows require valid
credentials.

### 3. Start the full stack

```bash
make up
```

Without Make:

```bash
docker compose up -d --build
```

The first build can take several minutes. Check readiness with:

```bash
docker compose ps
docker compose logs -f api frontend
```

Open <http://localhost:3000>. The API automatically creates its tables and
seeds the initial categories, brand, collection, and development admin account.

Stop the stack while keeping database data:

```bash
make down
```

To deliberately delete all local database data and start over:

```bash
docker compose down -v
```

## Local Node.js development

Use this option when you want Node.js hot reload on the host. PostgreSQL can
still run in Docker.

### Prerequisites

- Node.js 20.9 or newer (Node.js 22 LTS is recommended)
- npm
- PostgreSQL 15 or newer, or Docker for the database only

### 1. Bootstrap the workspace

```bash
make bootstrap
```

This installs all npm workspaces and creates these ignored local files if they
do not exist:

- `.env` for Docker Compose
- `apps/api/.env` for the API
- `apps/web/.env.local` for the frontend

Without Make, run:

```bash
npm install
cp .env.example .env
cp apps/api/.env.example apps/api/.env
printf 'NEXT_PUBLIC_API_URL=http://localhost:3001/v1/api\n' > apps/web/.env.local
```

Edit `apps/api/.env` if your local PostgreSQL username, password, database, or
port differs from the example. Replace its JWT secrets and admin password too.

### 2. Start PostgreSQL

```bash
make db-up
```

This starts only the `postgres` service from Docker Compose on port 5432. If you
already run PostgreSQL locally, create the database named in `apps/api/.env`
instead and skip this command.

### 3. Start both applications

```bash
make dev
```

The API runs at <http://localhost:3001> and the frontend at
<http://localhost:3000>. Press `Ctrl+C` to stop the Node.js processes, then run
`make db-down` if you also want to stop PostgreSQL.

You can start each application separately with `make api` and `make web`.

## Useful commands

| Command | Purpose |
|---|---|
| `make help` | Show all project commands |
| `make dev` | Run frontend and API locally |
| `make build` | Build all workspaces |
| `make lint` | Lint all workspaces |
| `make test` | Run available workspace tests |
| `make up` | Start the complete Docker stack |
| `make logs` | Follow Docker logs |
| `make ps` | Show Docker service status |
| `make rebuild` | Rebuild and restart the Docker stack |
| `make down` | Stop the Docker stack without deleting data |
| `make migrate` | Run the category migration locally |

## Troubleshooting

### Port 3000, 3001, or 5432 is already in use

Stop the program using that port. If PostgreSQL already runs on port 5432, use
it directly for local development or stop it before starting the Docker
database.

### The API cannot connect to PostgreSQL

- Docker stack: `DB_HOST` is set to `postgres` automatically by Compose.
- Local Node.js: `DB_HOST` in `apps/api/.env` should normally be `localhost`.
- Confirm the database is ready with `docker compose ps` and inspect errors with
  `docker compose logs postgres api`.

### The frontend cannot reach the API

Confirm `NEXT_PUBLIC_API_URL=http://localhost:3001/v1/api` in `.env` for Docker
or in `apps/web/.env.local` for local Node.js, then restart the frontend.

### Docker changes are not appearing

```bash
make rebuild
```

## More documentation

- [System architecture](docs/ARCHITECTURE.md)
- [Backend API documentation](docs/BACKEND_API_DOCUMENTATION.md)
- [Frontend documentation](docs/FRONTEND_DOCUMENTATION.md)
- [API filtering contract](docs/API-FILTERING.md)
- [Detailed API README](apps/api/README.md)
