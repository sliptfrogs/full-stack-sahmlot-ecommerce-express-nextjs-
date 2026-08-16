# Sahmlot E-Commerce Monorepo

## Project Overview
A modern, full-stack e-commerce solution with a Next.js (App Router) frontend and an Express API backend using PostgreSQL and Sequelize.

## Architecture
- **Frontend**: Next.js, Tailwind CSS, TanStack Query
- **Backend**: Express, Sequelize ORM
- **Database**: PostgreSQL

## Requirements
- Node.js (v18+)
- PostgreSQL (or Docker)

## Installation & Setup

1. Install all dependencies:
```bash
npm install
```

2. Environment Variables:
Copy `.env.example` to `.env` in both `apps/web` and `apps/api` and fill in your DB credentials.

## Manual Development
Start both frontend and backend using Makefile:
```bash
make dev
```
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:3001`

## Docker Development
To run the full stack (Frontend, Backend, Postgres) via Docker:
```bash
make up
```

## Makefile Commands
- `make dev` - Start dev servers
- `make build` - Build production assets
- `make up` - Start Docker stack
- `make down` - Stop Docker stack
- `make logs` - View Docker logs
- `make db-up` - Start only Postgres DB

## Filtering API
Read the [API Filtering Contract](./docs/API-FILTERING.md) for details on supported product query parameters.
