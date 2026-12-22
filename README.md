# Blush & Bloom — Full-Stack E-Commerce Store (Docker + CI/CD + Render Deployment)

**Lab 13 — Containerization, Complete CI/CD Pipeline & Cloud Deployment on Render.com**  
**Stack:** React 18 + Vite ↔ NestJS 10 REST API ↔ TypeORM ↔ PostgreSQL 16 ↔ Docker ↔ GitHub Actions (GHCR) ↔ Render.com

> Follow **[LAB13_RENDER_SUBMISSION_GUIDE.md](./LAB13_RENDER_SUBMISSION_GUIDE.md)** for exact step-by-step GitHub, Render, GHCR, and screenshot instructions to complete your submission.

---

## 1. Architecture Overview (Lab 13)

### Containerization (`Dockerfile` & `docker-compose.yml`)
1. **Unified Multi-Stage Production Image (`./Dockerfile`)**:
   - **Stage 1 (`frontend-builder`)**: `node:20-alpine` builds the React + Vite storefront (`blush-bloom-react/dist`).
   - **Stage 2 (`backend-builder`)**: `node:20-alpine` compiles the NestJS + TypeORM API (`blush-bloom-nest/dist`).
   - **Stage 3 (`production`)**: Minimal non-root `node:20-alpine` image (`appuser`) containing production `node_modules`, NestJS `dist/`, and the React bundle in `./public`. Includes a dynamic `${PORT:-3000}` `HEALTHCHECK` against `GET /api/health`.
2. **3-Tier Local Orchestration (`./docker-compose.yml`)**:
   - `postgres`: `postgres:16-alpine` with named volume `blush_bloom_pgdata` and `pg_isready` health check.
   - `backend`: Built from `blush-bloom-nest/Dockerfile`, starts once `postgres` is healthy.
   - `frontend`: Built from `blush-bloom-react/Dockerfile` using `nginx:1.27-alpine` + `nginx.conf` reverse-proxying `/api/*` to `backend:3000`.

### 4-Stage CI/CD Pipeline (`.github/workflows/ci-cd.yml`)

```mermaid
flowchart LR
  A["Push / PR to main"] --> B["1. ci-build-and-lint\nReact Vite + NestJS tsc/build"]
  B --> C["2. integration-tests\nPostgres 16 + /api/health + test_flow.py"]
  C --> D["3. docker-build-and-push\nBuildx + Container Smoke Test + Push GHCR"]
  D --> E["4. deploy-production\nRender Deploy Hook / Blueprint + Health Check"]
```

- **Stage 1:** Compiles React and typechecks/builds NestJS (`tsc --noEmit && npm run build`), uploading `compiled-dist` artifacts.
- **Stage 2:** Spins up a live `postgres:16-alpine` service container, boots NestJS, waits for `/api/health` (`"connected"`), and runs strict assertions via `blush-bloom-nest/test_flow.py`.
- **Stage 3:** Validates `docker-compose.yml`, builds the multi-stage `./Dockerfile` with Buildx + GitHub cache, **smoke-tests the actual Docker image** connected to a PostgreSQL 16 container (checks `/api/health`, seeded `/api/products`, and bundled React `/`), then pushes to **GitHub Container Registry (`ghcr.io/<owner>/<repo>:latest`)**.
- **Stage 4:** Triggers deployment to **Render.com** via `RENDER_DEPLOY_HOOK_URL` (or automatically via `render.yaml` `autoDeployTrigger: checksPass`), followed by an optional post-deploy health check.

---

## 2. Run Locally with Docker Compose

```bash
docker compose up --build -d
```
- **Frontend (Nginx + React):** http://localhost:8080
- **Backend API & Healthcheck:** http://localhost:3000/api/health
- **Catalog API:** http://localhost:3000/api/products
- **PostgreSQL 16:** `localhost:5432`

---

## 3. Deploy to Render.com

### Option A — Render Blueprint (`render.yaml`, Recommended for Free Tier)
1. Push this repository to GitHub (`main` branch).
2. In [Render Dashboard](https://dashboard.render.com/), click **New + → Blueprint** and connect your GitHub repository.
3. Render reads `render.yaml` and automatically provisions:
   - **Free PostgreSQL 16 Database** (`blush-bloom-db`, region `singapore`)
   - **Free Docker Web Service** (`blush-bloom-atelier`, region `singapore`, `runtime: docker`, `./Dockerfile`, `/api/health`, SSL `DATABASE_URL`)
   - Waits for GitHub Actions CI checks before auto-deploying (`autoDeployTrigger: checksPass`).

### Option B — Deploy Pre-Built Docker Image Directly from GHCR
1. After Stage 3 of GitHub Actions finishes, open your GitHub repo **Packages → blush-bloom → Package settings → Change visibility → Public**.
2. In Render, create a **Free PostgreSQL** database (`blush-bloom-db`, region `singapore`).
3. Click **New + → Web Service → Existing Image** and enter `ghcr.io/<your-github-username>/<your-repo>:latest`.
4. Add env vars (`NODE_ENV=production`, `PORT=3000`, `DB_SYNCHRONIZE=true`, `DB_SSL=true`, `DATABASE_URL=<Internal Database URL>`), set Health Check Path `/api/health`, and add Render's **Deploy Hook URL** to GitHub Secret `RENDER_DEPLOY_HOOK_URL`.
