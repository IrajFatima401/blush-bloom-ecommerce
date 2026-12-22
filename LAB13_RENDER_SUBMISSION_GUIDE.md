# Lab 13 — Zero-Credit-Card Docker + CI/CD + Neon Postgres Deployment Guide (Roll No. 241900)

Your GitHub Actions CI/CD pipeline is **already live and green** on **`IrajFatima401/blush-bloom-ecommerce`**, and your Docker image is published to:
`ghcr.io/irajfatima401/blush-bloom-ecommerce:latest`

Since Render prompted for a credit card on your account, use either **Back4app Containers** or **Blitz.cloud** below — **both are 100% free with NO credit card required**, paired with your **Neon PostgreSQL** project (`winter-breeze-73651675`).

---

## Step 1 — Copy Your Real Neon PostgreSQL Connection String

1. Open your Neon project **`winter-breeze-73651675`** on https://console.neon.tech.
2. Click the **`Connect`** button (top-right).
3. On the **Connection string** tab *(not "AI Prompt")*, check **Show password** and click **Copy**.
4. It looks like:
   ```text
   postgresql://neondb_owner:YOUR_PASSWORD@ep-xxxxx.aws.neon.tech/neondb?sslmode=require
   ```

---

## Step 2 — Deploy Your Docker Container (Pick ONE Zero-Card Host)

### Option 1 (Recommended — Deploys Your Pre-Built GHCR Docker Image Directly): **Blitz.cloud**
1. First make your GHCR image public:
   - Open https://github.com/IrajFatima401/blush-bloom-ecommerce → **Packages** (right sidebar) → click **`blush-bloom-ecommerce`** → **Package settings** → **Change visibility → Public**.
2. Go to https://blitz.cloud and sign in with **GitHub** (no card required).
3. Click **New App / Deploy Container Image** and enter:
   ```text
   ghcr.io/irajfatima401/blush-bloom-ecommerce:latest
   ```
4. Set **Port** to **`3000`** (if asked in Advanced Settings) and add these **Environment Variables**:
   - `NODE_ENV` = `production`
   - `PORT` = `3000`
   - `DB_SYNCHRONIZE` = `true`
   - `DB_SSL` = `true`
   - `DATABASE_URL` = *(paste your Neon `postgresql://...` connection string)*
5. Deploy and open the generated `https://...` URL!

---

### Option 2 (Builds `./Dockerfile` Directly From GitHub + Auto-Deploys on Push): **Back4app Containers**
1. Go to https://www.back4app.com (or https://containers.back4app.com) and sign up / log in with **GitHub** (**no credit card required**).
2. Click **Build new app → Containers as a Service**.
3. Connect GitHub and select repository **`IrajFatima401/blush-bloom-ecommerce`** (branch **`main`**).
4. Keep **Root Directory** as `./` (it automatically detects `./Dockerfile` at root).
5. In **Environment Variables**, add:
   - `NODE_ENV` = `production`
   - `PORT` = `3000`
   - `DB_SYNCHRONIZE` = `true`
   - `DB_SSL` = `true`
   - `DATABASE_URL` = *(paste your Neon `postgresql://...` connection string)*
6. Click **Create App** and wait ~3–5 minutes for the Docker build and deployment to finish.
7. You will get a live `https://<your-app>.b4a.run` URL!

*(If Back4app routes to port `8080` by default in container settings, either set Back4app Port to `3000` or change `PORT=8080` in Back4app env vars — NestJS listens dynamically on `process.env.PORT`.)*

---

## Step 3 — Connect Live Health Check to GitHub Actions (Optional Bonus)
1. Copy your live app URL (`https://...b4a.run` or `https://...blitz.cloud`).
2. In GitHub → **Settings → Secrets and variables → Actions → New repository secret**:
   - `LIVE_APP_URL` = *(paste your live URL)*
3. Every push to `main` now builds, tests with Postgres 16, smoke-tests the Docker image, pushes to GHCR, auto-deploys, and verifies `/api/health`!

---

## Step 4 — Verify & Take Submission Screenshots
Open your live links:
- Storefront: `https://<your-live-url>/`
- API Healthcheck: `https://<your-live-url>/api/health` → `"status":"ok"`, `"database":"connected"`
- Catalog API: `https://<your-live-url>/api/products` → 8 seeded products

Include these in your submission:
1. **Links:** Live Storefront URL, `/api/health` URL, GitHub Repo (`https://github.com/IrajFatima401/blush-bloom-ecommerce`), and Docker Image (`ghcr.io/irajfatima401/blush-bloom-ecommerce:latest`).
2. **Screenshots:**
   - GitHub Actions run showing all 4 stages green ✅ + Stage 3 Job Summary
   - GitHub Packages showing `ghcr.io/irajfatima401/blush-bloom-ecommerce:latest`
   - Cloud Host Dashboard (Back4app / Blitz.cloud) showing **Available/Running** container, Docker config, and **Environment Variables** *(blur the password inside `DATABASE_URL`!)*
   - Neon Database Dashboard (`winter-breeze-73651675`)
   - Live Storefront UI + `/api/health` JSON in browser
