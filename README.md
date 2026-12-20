# Blush & Bloom — Full-Stack E-Commerce Store (Docker + CI/CD + Cloud Deployment)

**Live Production Deployment (Fly.io + Docker + Fly Postgres):**
- **Storefront UI:** https://blush-bloom-atelier-241900.fly.dev/
- **API Healthcheck:** https://blush-bloom-atelier-241900.fly.dev/api/health
- **Catalog API:** https://blush-bloom-atelier-241900.fly.dev/api/products

**React 18 + Vite ↔ NestJS 10 REST API ↔ TypeORM ↔ PostgreSQL 16**

---

## 1. Architecture Overview (Lab 13)

### Containerization (`Dockerfile` & `docker-compose.yml`)
1. **Unified Multi-Stage Production Container (`./Dockerfile`)**:
   - **Stage 1 (`frontend-builder`)**: `node:20-alpine` installs & compiles the React + Vite storefront (`blush-bloom-react/dist`).
   - **Stage 2 (`backend-builder`)**: `node:20-alpine` installs & compiles the NestJS + TypeORM backend (`blush-bloom-nest/dist`).
   - **Stage 3 (`production`)**: Lean non-root `node:20-alpine` image (`appuser`) containing production `node_modules`, NestJS `dist/`, and the compiled React bundle in `./public`, exposing port `3000` with a built-in `HEALTHCHECK` against `GET /api/health`.
2. **3-Tier Service Stack (`./docker-compose.yml`)**:
   - `postgres`: `postgres:16-alpine` with persistent volume `blush_bloom_pgdata` and `pg_isready` health check.
   - `backend`: Built from `blush-bloom-nest/Dockerfile`, waits for `postgres` healthy status.
   - `frontend`: Built from `blush-bloom-react/Dockerfile` using `nginx:1.27-alpine` + `nginx.conf` reverse-proxying `/api/*` to `backend:3000`.

### CI/CD Pipeline (`.github/workflows/ci-cd.yml`)

```mermaid
flowchart LR
  A["Push / PR to main"] --> B["1. ci-build-and-lint\nBuild React & NestJS + tsc"]
  B --> C["2. integration-tests\nPostgres 16 Service + /api/health + test_flow.py"]
  C --> D["3. docker-build-and-push\nMulti-Stage Buildx + Push ghcr.io"]
  D --> E["4. deploy-production\nFly.io (flyctl deploy) / Render Hook"]
```

---

## 2. Run Locally with Docker Compose

```bash
docker compose up --build -d
```
- **Frontend (Nginx + React)**: http://localhost:8080
- **Backend API & Healthcheck**: http://localhost:3000/api/health
- **PostgreSQL 16**: `localhost:5432`

---

## 3. Deploy to Fly.io (Free Tier with `fly.toml`)

1. Install Fly CLI (Windows PowerShell):
   ```powershell
   powershell -Command "iwr https://fly.io/install.ps1 -useb | iex"
   ```
2. Log in to Fly.io:
   ```powershell
   fly auth login
   ```
3. Create a managed Fly Postgres cluster & deploy the multi-stage `Dockerfile`:
   ```powershell
   fly postgres create --name blush-bloom-pg --region sin
   fly launch --copy-config --no-deploy
   fly postgres attach blush-bloom-pg
   fly deploy --remote-only
   ```
4. For GitHub Actions CD (`deploy-production` job), generate a token and add it to **GitHub Repo -> Settings -> Secrets and variables -> Actions** as `FLY_API_TOKEN`:
   ```powershell
   fly tokens create deploy -x 999999h
   ```

---

## 4. Alternative Free Cloud Deployment: Render.com (`render.yaml`)

1. Push this repository to GitHub.
2. In [Render Dashboard](https://dashboard.render.com/), choose **New -> Blueprint** and select your repository.
3. Render automatically reads `render.yaml` to provision:
   - Free PostgreSQL database (`blush-bloom-db`)
   - Free Docker Web Service (`blush-bloom-atelier`) built from `./Dockerfile` with `/api/health` health checks and `DATABASE_URL` auto-injected.
4. Copy the Render **Deploy Hook URL** into GitHub Secret `RENDER_DEPLOY_HOOK_URL` to trigger automatic deployments after CI passes.
