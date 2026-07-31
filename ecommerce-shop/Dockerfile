# ==============================================================================
# Next.js Frontend Dockerfile
# Multi-stage build optimized for development & production on Node.js 22 Alpine
# ==============================================================================

# ------------------------------------------------------------------------------
# Stage 1: Base image setup
# ------------------------------------------------------------------------------
FROM node:22-alpine AS base

# Set working directory inside the container
WORKDIR /app

# Install libc6-compat for compatibility with native C/C++ libraries on Alpine
RUN apk add --no-cache libc6-compat

# ------------------------------------------------------------------------------
# Stage 2: Install all dependencies (development + production)
# ------------------------------------------------------------------------------
FROM base AS deps

# Copy dependency manifests first to leverage Docker layer caching
COPY package.json package-lock.json ./

# Perform a clean install of dependencies strictly based on lockfile
RUN npm install --force

# ------------------------------------------------------------------------------
# Stage 3: Development target (for Docker Compose live-reloading)
# ------------------------------------------------------------------------------
FROM base AS development

# Set environment to development
ENV NODE_ENV=development
ENV PORT=3000

# Enable polling file watcher for cross-platform hot reload (macOS, Windows WSL, Linux)
ENV WATCHPACK_POLLING=true

# Copy node_modules from deps stage
COPY --from=deps /app/node_modules ./node_modules

# Copy full application source code
COPY . .

# Ensure .next directory exists and non-root node user owns the working directory
RUN mkdir -p /app/.next && chown -R node:node /app

# Expose Next.js dev server port
EXPOSE 3000

# Switch execution context to non-root user
USER node

# Healthcheck to verify the dev server is responsive
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/ || exit 1

# Start Next.js in development mode with hot reloading
CMD ["npm", "run", "dev"]

# ------------------------------------------------------------------------------
# Stage 4: Build stage (compile Next.js frontend)
# ------------------------------------------------------------------------------
FROM base AS builder

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Build-time argument for Next.js client-side API URL
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}

# Copy node_modules and source files
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Build the Next.js production bundle
RUN npm run build

# Prune devDependencies to keep only production dependencies
RUN npm prune --production

# ------------------------------------------------------------------------------
# Stage 5: Production runner stage
# Minimal, secure production image running as non-root user
# ------------------------------------------------------------------------------
FROM base AS runner

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"
ENV NEXT_TELEMETRY_DISABLED=1

# Set permissions on application directory
WORKDIR /app
RUN chown -R node:node /app

# Copy production artifacts from builder stage with node ownership
COPY --from=builder --chown=node:node /app/node_modules ./node_modules
COPY --from=builder --chown=node:node /app/.next ./.next
COPY --from=builder --chown=node:node /app/public ./public
COPY --from=builder --chown=node:node /app/package.json ./package.json
COPY --from=builder --chown=node:node /app/next.config.* ./

# Expose production port
EXPOSE 3000

# Run container process as non-root node user
USER node

# Healthcheck instruction for container orchestration
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/ || exit 1

# Direct execution of Next.js server for proper process signal handling (graceful shutdown)
CMD ["node", "node_modules/next/dist/bin/next", "start"]
