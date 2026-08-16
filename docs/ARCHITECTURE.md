# Architecture

## Overview
This repository uses an npm workspace monorepo structure containing a Next.js 16 frontend and an Express 5 backend API.

```text
Browser
   ↓
Next.js (React Server Components + TanStack Query)
   ↓
Express API (ES Modules, REST)
   ↓
Sequelize ORM
   ↓
PostgreSQL
```

## Directory Structure
- `apps/web`: Next.js frontend
- `apps/api`: Express.js backend API
- `packages`: (Reserved for shared packages if needed)

## Frontend Architecture
- **Framework**: Next.js (App Router)
- **Data Fetching**: Axios + TanStack React Query (`useProductsQuery`, `useProductByIdQuery`)
- **State Management**: Zustand
- **Styling**: Tailwind CSS + shadcn

## Backend Architecture
- **Framework**: Express.js
- **Pattern**: Routes -> Controllers -> Services
- **Database**: PostgreSQL with Sequelize ORM

## Docker Workflow
The `docker-compose.yml` builds `apps/web` and `apps/api` using their respective Dockerfiles, along with a `postgres` container. Internal networking uses the `sahmlot-network` and containers communicate using service hostnames (e.g., `postgres`, `api`).
