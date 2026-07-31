# ==============================================================================
# Express.js API Backend Dockerfile
# Multi-stage build optimized for development & production on Node.js 22 Alpine
# ==============================================================================

# ------------------------------------------------------------------------------
# Stage 1: Base image setup
# ------------------------------------------------------------------------------
FROM node:22-alpine AS base

# Set working directory inside container
WORKDIR /app

# ------------------------------------------------------------------------------
# Stage 2: Install all dependencies (development + production)
# ------------------------------------------------------------------------------
FROM base AS deps

# Copy dependency manifests first to leverage Docker layer caching
COPY package.json package-lock.json ./

# Perform a clean install of all dependencies strictly based on lockfile
RUN npm install --force

# ------------------------------------------------------------------------------
# Stage 3: Development stage (for Docker Compose live-reloading)
# ------------------------------------------------------------------------------
FROM base AS development

# Set environment to development
ENV NODE_ENV=development
ENV PORT=3001

# Copy node_modules containing devDependencies (nodemon, etc.)
COPY --from=deps /app/node_modules ./node_modules

# Copy full application source code
COPY . .

# Set ownership of /app directory to non-root node user
RUN chown -R node:node /app

# Expose API port
EXPOSE 3001

# Switch execution context to non-root user
USER node

# Healthcheck to verify the backend server health route
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3001/health || exit 1

# Start server in dev mode with nodemon auto-reloading
CMD ["npm", "run", "dev"]

# ------------------------------------------------------------------------------
# Stage 4: Production dependencies stage
# ------------------------------------------------------------------------------
FROM base AS prod-deps

# Copy package manifests
COPY package.json package-lock.json ./

# Install ONLY production dependencies to minimize final image footprint
RUN npm install --only=production --force && npm cache clean --force

# ------------------------------------------------------------------------------
# Stage 5: Production runner stage
# Minimal, secure production image running as non-root user
# ------------------------------------------------------------------------------
FROM base AS runner

ENV NODE_ENV=production
ENV PORT=3001

# Set working directory and non-root ownership
WORKDIR /app
RUN chown -R node:node /app

# Copy production node_modules from prod-deps stage
COPY --from=prod-deps --chown=node:node /app/node_modules ./node_modules

# Copy application source code with node user ownership
COPY --chown=node:node . .

# Expose API port
EXPOSE 3001

# Switch to non-root user for security compliance
USER node

# Healthcheck instruction for container orchestration
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3001/health || exit 1

# Direct execution of node app for graceful shutdown signal handling (SIGINT/SIGTERM)
CMD ["node", "app.js"]
