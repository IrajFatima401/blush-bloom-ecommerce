# ==============================================================================
# Stage 1: Build React + Vite Frontend
# ==============================================================================
FROM node:20-alpine AS frontend-builder

WORKDIR /app/frontend
COPY blush-bloom-react/package*.json ./
RUN npm ci

COPY blush-bloom-react/ ./
RUN npm run build

# ==============================================================================
# Stage 2: Build NestJS + TypeORM Backend
# ==============================================================================
FROM node:20-alpine AS backend-builder

WORKDIR /app/backend
COPY blush-bloom-nest/package*.json ./
RUN npm ci

COPY blush-bloom-nest/ ./
RUN npm run build

# ==============================================================================
# Stage 3: Lean Production Image (Non-Root, Serves React + NestJS API)
# ==============================================================================
FROM node:20-alpine AS production

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

RUN addgroup -g 1000 -S appgroup && adduser -u 1000 -S appuser -G appgroup

COPY blush-bloom-nest/package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=backend-builder /app/backend/dist ./dist
COPY --from=frontend-builder /app/frontend/dist ./public

RUN chown -R appuser:appgroup /app
USER appuser

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD sh -c 'wget -qO- "http://127.0.0.1:${PORT:-3000}/api/health" || exit 1'

CMD ["node", "--max-old-space-size=220", "dist/main.js"]
