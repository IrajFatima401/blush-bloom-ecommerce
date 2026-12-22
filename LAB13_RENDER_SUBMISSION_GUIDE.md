# Lab 13 — Render Deployment, Docker Image & CI/CD Submission Guide (Roll No. 241900)

Everything inside **`e:\submission 10`** is now built, verified, and ready for GitHub Actions CI/CD, GitHub Container Registry (GHCR), and Render.com Docker deployment.

---

## Part 1 — Push Your Repository to GitHub

1. Create a **new empty GitHub repository** (for example: `blush-bloom-ecommerce`).
   - Do **not** initialize with README, `.gitignore`, or license.
2. In PowerShell, push `e:\submission 10` (replace `<YOUR_USERNAME>` and `<YOUR_REPO>`):

```powershell
cd "e:\submission 10"
git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO>.git
git push -u origin main
```

3. Immediately open your GitHub repo → **Actions** tab.
   - The **Blush & Bloom CI/CD Pipeline** starts automatically and runs all 4 stages:
     1. **1. Build React & NestJS** (`npm ci`, `tsc --noEmit`, Vite & NestJS build)
     2. **2. PostgreSQL Integration & API Tests** (Postgres 16 container + `/api/health` + strict `test_flow.py`)
     3. **3. Docker Build, Smoke Test & Push (GHCR)** (`docker compose config`, builds `./Dockerfile`, runs the actual container against Postgres 16, pushes `ghcr.io/<username>/<repo>:latest`)
     4. **4. Deploy Docker Image to Render Cloud** (summary & Render deploy hook)
   - Wait until Stage 3 turns green ✅ (takes ~3–5 minutes).

> **Note:** On the right sidebar of your GitHub repository page, you will now see a **Packages** section containing your published Docker image `ghcr.io/<your_username>/<your_repo>:latest`!

---

## Part 2 — Deploy on Render.com (Choose Option A OR Option B)

### Option A (Fastest & Easiest): Render Blueprint (`render.yaml`) — Builds `./Dockerfile` + Auto-Provisions Free Postgres 16

1. Go to https://dashboard.render.com and sign in with GitHub.
2. Click **New + → Blueprint**.
3. Select your `<YOUR_REPO>` repository and click **Connect**.
4. Render automatically detects `render.yaml` and shows two resources in **Singapore** region:
   - `blush-bloom-db` (PostgreSQL 16, **Free**)
   - `blush-bloom-atelier` (Web Service, **Docker** runtime from `./Dockerfile`, **Free**, Health Check `/api/health`)
5. Click **Apply** / **Deploy Blueprint**.
6. Wait ~3–5 minutes for the database to start and Docker image to build & boot.
   - Once **Live**, your URL will look like: `https://blush-bloom-atelier.onrender.com` (or with a random suffix if taken).
   - **Important:** Render Free Web Services sleep after 15 minutes of inactivity, so the very first visit may take 30–50 seconds to wake up.
   - **Free Postgres Note:** Render Free PostgreSQL databases expire after 30 days (plenty for Lab 13 grading & demo).

### Option B (Showcases Direct Registry Pull): Deploy the Pre-Built GHCR Docker Image

Use this option if your instructor explicitly wants to see Render pulling a pre-built Docker image URL (`ghcr.io/...:latest`) from your CI/CD pipeline:

1. In GitHub → your repo → **Packages** → click your package → **Package settings** → scroll to Danger Zone → **Change visibility** → **Public** (so Render can pull the image without registry credentials).
2. In Render Dashboard → **New + → Postgres** → name `blush-bloom-db`, database `blush_bloom`, user `blush_bloom_user`, PostgreSQL **16**, region **Singapore**, plan **Free** → Create Database.
   - Copy its **Internal Database URL** (`postgres://...`).
3. In Render Dashboard → **New + → Web Service** → select **Existing Image**.
4. Enter Image URL:
   ```text
   ghcr.io/<YOUR_USERNAME>/<YOUR_REPO>:latest
   ```
   *(all lowercase!)*
5. Set:
   - **Name:** `blush-bloom-atelier`
   - **Region:** `Singapore` (same region as DB!)
   - **Instance Type:** `Free`
   - **Environment Variables:**
     - `NODE_ENV` = `production`
     - `PORT` = `3000`
     - `DB_SYNCHRONIZE` = `true`
     - `DB_SSL` = `true`
     - `DATABASE_URL` = *(paste the Internal Database URL)*
   - **Advanced → Health Check Path:** `/api/health`
6. Click **Deploy Web Service**.

---

## Part 3 — Connect GitHub Actions CD to Render (Deploy Hook + Health Verification)

1. In Render Dashboard → open `blush-bloom-atelier` → **Settings** → scroll to **Deploy Hook** → copy the URL.
2. In GitHub Repo → **Settings → Secrets and variables → Actions → New repository secret**:
   - Name: `RENDER_DEPLOY_HOOK_URL` → Value: *(paste Render Deploy Hook URL)*
   - Name: `RENDER_APP_URL` → Value: *(paste your live Render URL, e.g., `https://blush-bloom-atelier.onrender.com`)*
3. *(Optional for Option A only)* In Render → **Settings → Build & Deploy → Auto-Deploy**, switch to **Off** so GitHub Actions Stage 4 triggers Render cleanly **strictly after** CI + Docker smoke test + GHCR push succeed (avoids duplicate deploys).
4. In GitHub → **Actions → Blush & Bloom CI/CD Pipeline → Run workflow** (or push a tiny edit) to see all **4 green checkmarks** including **4. Deploy Docker Image to Render Cloud**!

---

## Part 4 — Verify Your Live Endpoints

Open each link in your browser (replace with your actual Render URL):

- **Storefront UI:** `https://<your-app>.onrender.com/`
- **API Healthcheck (DB status):** `https://<your-app>.onrender.com/api/health` → should show `"status":"ok"` and `"database":"connected"`
- **Seeded Catalog API:** `https://<your-app>.onrender.com/api/products` → should show 8 seeded products (`Rose Glow Serum`, etc.)

---

## Part 5 — Exact Submission Checklist (Link + Screenshots)

Paste these links at the top of your submission PDF/document:
- **Live Render URL:** `https://<your-app>.onrender.com/`
- **Healthcheck URL:** `https://<your-app>.onrender.com/api/health`
- **GitHub Repository URL:** `https://github.com/<YOUR_USERNAME>/<YOUR_REPO>`
- **Published Docker Image (GHCR):** `ghcr.io/<your_username>/<your_repo>:latest`

Capture these **screenshots** for full marks:
1. **GitHub Actions — All 4 Stages Green ✅** (showing Build, Integration Tests, Docker Build/Smoke Test/Push, and Render Deploy)
2. **GitHub Actions — Stage 3 Job Summary** (showing Docker image size, smoke-test pass, and published GHCR image tags)
3. **GitHub Packages (GHCR)** page showing your pushed Docker image (`latest` + `sha-...`)
4. **Render Dashboard — Service Overview & Status `Live`** (showing Docker runtime / image URL + Singapore region + live `.onrender.com` URL)
5. **Render Settings / Environment Variables** (blur/hide the password portion of `DATABASE_URL` before submitting!) showing `NODE_ENV`, `PORT`, `DB_SYNCHRONIZE`, `DB_SSL`, `DATABASE_URL`, and Health Check Path `/api/health`
6. **Render Postgres Database Dashboard** (`blush-bloom-db` Available, PostgreSQL 16)
7. **Render Deploy Logs** showing NestJS startup + Seeded categories/products/promo codes + `Your service is live`
8. **Live Storefront UI** open in browser on `https://<your-app>.onrender.com/` (plus `/api/health` JSON showing `"database": "connected"`)
9. **Configuration Files Screenshot (optional/bonus):** VS Code view of `Dockerfile`, `docker-compose.yml`, `render.yaml`, and `.github/workflows/ci-cd.yml`
