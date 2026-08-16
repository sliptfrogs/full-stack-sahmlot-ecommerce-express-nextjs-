# Monorepo Migration Guide

## Old Structure
- `ecommerce-shop/` -> Independent Next.js app
- `-api-sahmlot-ecmmerce-express.js/` -> Independent Express app

## New Structure
The project was migrated to an npm workspaces monorepo:
- `apps/web/` -> Next.js frontend
- `apps/api/` -> Express backend

## Changes Made
- Moved frontend to `apps/web`.
- Moved backend to `apps/api`.
- Added root `package.json` with npm workspaces configuration.
- Created root `Makefile` for simplified developer commands (`make dev`, `make up`, etc.).
- Updated `docker-compose.yml` build contexts to point to `apps/web` and `apps/api`.
- Refactored `searchProductsService` backend filtering logic to properly handle variants and "New Arrivals" queries, ensuring full synchronization with the frontend.
