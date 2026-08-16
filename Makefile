.PHONY: help bootstrap init install dev web api build lint test up down restart logs ps rebuild migrate docker-migrate db-up db-down db-logs

help:
	@echo "Monorepo Commands"
	@echo ""
	@echo "Setup"
	@echo "  make bootstrap   Initialize the project (install deps, setup env vars)"
	@echo "  make init        Alias for make bootstrap"
	@echo ""
	@echo "Development"
	@echo "  make install     Install workspace dependencies"
	@echo "  make dev         Start frontend + backend"
	@echo "  make web         Start frontend only"
	@echo "  make api         Start backend only"
	@echo ""
	@echo "Build"
	@echo "  make build       Build all applications"
	@echo "  make lint        Run lint"
	@echo "  make test        Run tests"
	@echo "  make migrate     Run category hierarchy migration locally"
	@echo ""
	@echo "Docker"
	@echo "  make up          Start complete Docker stack"
	@echo "  make down        Stop Docker stack"
	@echo "  make restart     Restart Docker stack"
	@echo "  make logs        Follow Docker logs"
	@echo "  make ps          Show containers"
	@echo "  make rebuild     Rebuild and restart"
	@echo "  make docker-migrate  Run category migration in the API container"
	@echo ""
	@echo "Database"
	@echo "  make db-up       Start database"
	@echo "  make db-down     Stop database"
	@echo "  make db-logs     Show database logs"

bootstrap:
	@echo "🚀 Bootstrapping the project..."
	@if [ ! -f .env ]; then cp .env.example .env; echo "✅ Created .env"; fi
	@if [ ! -f apps/api/.env ]; then cp apps/api/.env.example apps/api/.env; echo "✅ Created apps/api/.env"; fi
	@if [ ! -f apps/web/.env.local ]; then touch apps/web/.env.local; echo "NEXT_PUBLIC_API_URL=http://localhost:3001/v1/api" > apps/web/.env.local; echo "✅ Created apps/web/.env.local"; fi
	@echo "📦 Installing dependencies..."
	@npm install
	@echo "✅ Bootstrap complete! You can now run 'make dev' to start the project."

init: bootstrap

install:
	npm install

dev:
	npm run dev

web:
	npm run dev:web

api:
	npm run dev:api

build:
	npm run build

lint:
	npm run lint

test:
	npm test --workspaces --if-present

migrate:
	npm run migrate:categories --workspace=apps/api

up:
	docker compose up -d --build

down:
	docker compose down

restart:
	docker compose restart

logs:
	docker compose logs -f

ps:
	docker compose ps

rebuild:
	docker compose up -d --build

docker-migrate:
	docker compose exec api npm run migrate:categories

db-up:
	docker compose up -d postgres

db-down:
	docker compose stop postgres

db-logs:
	docker compose logs -f postgres
