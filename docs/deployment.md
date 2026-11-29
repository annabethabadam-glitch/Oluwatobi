# FLOW CRM — Self-Hosted Deployment & Fork CI Guide

**Applies to:** `annabethabadam-glitch/Oluwatobi` (`twenty-front`, `twenty-server`, `twenty-shared`, `twenty-docker`, `.github/workflows`)

This runbook covers three deployment paths that cannot run end-to-end inside the memory-constrained, database-less sandbox:

1. **Local Development & Self-Hosted Docker Stack** (`Postgres 16` + `Redis 7` + `twenty-server` + `worker` + `twenty-front`)
2. **Railway Production Deployment** (`Dockerfile`, `.github/workflows/cd-ghcr-railway.yaml`)
3. **GitHub Actions CI on a Fork** (`annabethabadam-glitch/Oluwatobi`)

---

## 1. Local Development Infrastructure (Source Checkout + Docker DB/Redis)

Use `packages/twenty-docker/docker-compose.dev.yml` when running `twenty-server` and `twenty-front` directly from source.

### 1.1 Start PostgreSQL 16 and Redis 7

```bash
cd packages/twenty-docker
docker compose -f docker-compose.dev.yml up -d
```

Exposed development services (`packages/twenty-docker/docker-compose.dev.yml`):

| Service | Image | Host Port | Notes |
| --- | --- | --- | --- |
| `db` | `postgres:16` | `5432` | User `postgres`, DB `default`, data in `dev-db-data` volume |
| `redis` | `redis:7` | `6379` | Runs with `--maxmemory-policy noeviction` |

### 1.2 Configure `.env` Files (Never Commit `.env`)

`.gitignore` excludes `**/**/.env`. Copy examples locally and replace placeholders before starting services:

```bash
cp packages/twenty-server/.env.example packages/twenty-server/.env
cp packages/twenty-front/.env.example packages/twenty-front/.env
```

Required / security-critical `packages/twenty-server/.env` settings:

```env
PG_DATABASE_URL=postgres://postgres:postgres@localhost:5432/default
REDIS_URL=redis://localhost:6379
SERVER_URL=http://localhost:3000
APP_SECRET=<generate-with: openssl rand -base64 32>
OPENAI_API_KEY=<server-only OpenAI key for FLOW AI agents/chat>
```

> **Security invariant:** Keep `OPENAI_API_KEY`, `APP_SECRET`, `ENCRYPTION_KEY`, and `PG_DATABASE_URL` strictly server-side (`packages/twenty-server/.env` or secret store). Never place AI keys in `packages/twenty-front/.env` or `VITE_*` variables.

### 1.3 Run Migrations and Start Dev Servers

```bash
# 1. Build shared workspace packages
npx nx build twenty-shared

# 2. Initialize/sync database & run migrations
npx nx database:reset twenty-server   # or: npx nx run twenty-server:database:migrate:prod

# 3. Start backend API + worker (port 3000) and frontend Vite dev server (port 3001)
npx nx start twenty-server
npx nx start twenty-front
```

Note on Node version: `package.json` specifies `engines.node: ^26.5.1`; in Node 22 environments pass `YARN_ENABLE_CONSTRAINTS_CHECKS=0` during `yarn --immutable` if needed.

---

## 2. Self-Hosted Production Deployment (`packages/twenty-docker/docker-compose.yml`)

`packages/twenty-docker/docker-compose.yml` defines four services:

- `server` (`twentycrm/twenty:${TAG:-latest}`, port `3000`, healthcheck `http://localhost:3000/healthz`)
- `worker` (`yarn worker:prod`, runs with `DISABLE_DB_MIGRATIONS="true"` and `DISABLE_CRON_JOBS_REGISTRATION="true"`)
- `db` (`postgres:16`, volume `db-data`)
- `redis` (`redis`, `--maxmemory-policy noeviction`)

### 2.1 Production Secrets & Environment Checklist

Copy `packages/twenty-docker/.env.example` to `packages/twenty-docker/.env` and customize **every** secret before bringing up containers:

1. **Strong database password** (no URL-unsafe special characters):
   ```bash
   openssl rand -hex 32
   ```
   Set `PG_DATABASE_PASSWORD=<generated>`.
2. **Encryption and app secrets**:
   ```bash
   openssl rand -base64 32   # ENCRYPTION_KEY
   openssl rand -base64 32   # APP_SECRET
   ```
3. **Public HTTPS `SERVER_URL`**:
   Set `SERVER_URL=https://crm.yourdomain.com` behind a TLS reverse proxy (Caddy/Nginx/ALB).
4. **FLOW AI Agent Key** (if enabling OpenAI chat/agents):
   Pass `OPENAI_API_KEY` to `server` and `worker` environments via `.env` or secret manager; never expose it to client bundles.
5. **Storage**:
   Keep `STORAGE_TYPE=local` (persisted via `server-local-data` volume) or configure `STORAGE_TYPE=S3` with `STORAGE_S3_REGION`, `STORAGE_S3_NAME`, `STORAGE_S3_ENDPOINT`, `STORAGE_S3_ACCESS_KEY_ID`, and `STORAGE_S3_SECRET_ACCESS_KEY`.

### 2.2 Customizing the Docker Image for FLOW CRM Changes

Upstream `packages/twenty-docker/docker-compose.yml` pulls `twentycrm/twenty:${TAG:-latest}`. To deploy FLOW CRM customizations from this repository (`twenty-shared`, `twenty-front`, `twenty-server`), build from `packages/twenty-docker/twenty/Dockerfile` and point `server` and `worker` `image:` to your built image tag (e.g., `flow-crm:local` or your container registry tag):

```bash
docker build -f packages/twenty-docker/twenty/Dockerfile -t flow-crm:local .
TAG=local docker compose -f packages/twenty-docker/docker-compose.yml up -d
```

---

## 3. Railway Production Deployment (`server` + `worker` + `Postgres` + `Redis`)

FLOW CRM provides a root `Dockerfile` so Railway builds the production `twenty` (`twenty-server` + compiled `twenty-front`) stage without requiring deprecated Config-as-Code (`railway.toml` opt-ins disabled for new services after `2026-08-28`) and without hitting the `twenty-app-dev` stage in `packages/twenty-docker/twenty/Dockerfile`:

| File | Purpose |
| --- | --- |
| `Dockerfile` | Multi-stage production build (`twenty` target: `twenty-server` + `twenty-front` static bundle) with `/app/railway-entrypoint.sh` |
| `.github/workflows/cd-ghcr-railway.yaml` | GitHub Actions workflow pushing `ghcr.io/<owner>/oluwatobi:latest` on `main` pushes or manual dispatch |

What `/app/railway-entrypoint.sh` automatically handles on Railway:

- Maps Railway's injected `PORT` to `NODE_PORT` when `NODE_PORT` is unset (Twenty's NestJS entrypoint listens on `NODE_PORT`, not `PORT`).
- Falls back `DATABASE_URL` to `PG_DATABASE_URL` if only `DATABASE_URL` is configured.
- Appends `?family=0` to `*.railway.internal` `REDIS_URL` / `REDIS_QUEUE_URL` values so `ioredis` resolves Railway's IPv6 private network.
- Sets `NODE_OPTIONS="--max-old-space-size=768"` when `NODE_OPTIONS` is unset and cgroup memory limit is `<= 1.2 GiB`.
- Waits up to `60s` for PostgreSQL readiness before running migrations (`DISABLE_DB_MIGRATIONS != "true"`).

> **Memory & Build Warning:** Importing `packages/twenty-server/dist/app.module.js` alone consumes ~`695 MB` RSS (`474 MB` heap) before database migrations, GraphQL schema setup, or worker queues, and building `twenty-front` requires ~`4–6 GB` RAM. A `1 GB` Railway Free/Trial limit is prone to OOM (`exit 137`); upgrade to Railway Hobby/Pro with `2–4 GB` RAM for `flow-crm-server` and `1–2 GB` for `flow-crm-worker`, and build the image in GitHub Actions (`cd-ghcr-railway.yaml`, `16 GiB` runner) then deploy `ghcr.io/annabethabadam-glitch/oluwatobi:latest`.

### 3.1 Provision Services in One Railway Project

1. **PostgreSQL** — Add Railway's managed **PostgreSQL** database service.
2. **Redis** — Add Railway's managed **Redis** database service.
3. **Server (`flow-crm-server`)** — Deploy from GitHub (`annabethabadam-glitch/Oluwatobi`, branch with `Dockerfile` merged) or from Docker Image `ghcr.io/annabethabadam-glitch/oluwatobi:latest`:
   - **Builder**: `Dockerfile` (auto-detected from root `Dockerfile`; do not use Railpack).
   - **Networking**: Click **Generate Domain**.
   - **Custom Start Command**: Leave empty (uses `ENTRYPOINT ["/app/railway-entrypoint.sh"]` + `CMD ["node", "dist/main"]`).
   - **Healthcheck Path**: `/healthz`.
   - **Wait for CI**: Leave **off** (fork PRs without `twentyhq` secrets fail upstream SSO/drift workflows).
   - **Persistent Storage**: Prefer `STORAGE_TYPE=S3` (S3 or Cloudflare R2) in multi-service deployments, or mount a Railway Volume at `/app/packages/twenty-server/.local-storage` for single-server `STORAGE_TYPE=local`.
4. **Worker (`flow-crm-worker`)** — Add a second service from the same repo/image:
   - **Builder**: `Dockerfile` (or same GHCR image).
   - **Custom Start Command**: `/app/railway-entrypoint.sh yarn worker:prod`.
   - **Healthcheck Path**: Leave empty (worker has no HTTP listener).
   - **Public Networking**: None needed.

### 3.2 Required Railway Environment Variables

Generate secrets locally first:

```bash
openssl rand -base64 32   # APP_SECRET
openssl rand -base64 32   # ENCRYPTION_KEY
```

Set these variables on **`flow-crm-server`**:

```env
PG_DATABASE_URL=${{Postgres.DATABASE_URL}}
REDIS_URL=${{Redis.REDIS_URL}}
SERVER_URL=https://${{RAILWAY_PUBLIC_DOMAIN}}
APP_SECRET=<generated-base64-32>
ENCRYPTION_KEY=<generated-base64-32>
DISABLE_DB_MIGRATIONS=false
DISABLE_CRON_JOBS_REGISTRATION=false
STORAGE_TYPE=local
OPENAI_API_KEY=<server-only-openai-key>
```

Set these variables on **`flow-crm-worker`** (use the **same** `APP_SECRET`, `ENCRYPTION_KEY`, `PG_DATABASE_URL`, `REDIS_URL`, `STORAGE_*`, and `OPENAI_API_KEY` as `flow-crm-server`):

```env
PG_DATABASE_URL=${{Postgres.DATABASE_URL}}
REDIS_URL=${{Redis.REDIS_URL}}
SERVER_URL=https://${{flow-crm-server.RAILWAY_PUBLIC_DOMAIN}}
APP_SECRET=<same-generated-base64-32>
ENCRYPTION_KEY=<same-generated-base64-32>
DISABLE_DB_MIGRATIONS=true
DISABLE_CRON_JOBS_REGISTRATION=true
STORAGE_TYPE=local
OPENAI_API_KEY=<server-only-openai-key>
```

> **Railway Postgres SSL note:** Over Railway's internal network (`postgres.railway.internal`), leave `PG_SSL_ALLOW_SELF_SIGNED` unset (`false`). Only set `PG_SSL_ALLOW_SELF_SIGNED=true` if connecting over an external TLS database URL (`*.proxy.rlwy.net` or managed Postgres requiring self-signed certs).

---

## 4. Enabling GitHub Actions CI on the Fork (`annabethabadam-glitch/Oluwatobi`)

GitHub disables Actions workflows by default on new repository forks, and several upstream Twenty workflows target hosted larger-runner labels (`ubuntu-latest-8-cores`, `ubuntu-latest-2-cores`) that are only provisioned on GitHub Enterprise/Team plans or configured runners.

### 4.1 Enable Actions in Repository Settings

1. Open `https://github.com/annabethabadam-glitch/Oluwatobi/actions`.
2. Click **"I understand my workflows, go ahead and enable them"** (or under **Settings → Actions → General**, select **Allow all actions and reusable workflows**).
3. Push a new commit or re-open / synchronize PR `#1` (`arena/4988e71d-oluwatobi`) to trigger PR checks.

### 4.2 Runner Labels on Personal Forks

Before enabling full CI on PRs, audit runner availability in your fork:

- Workflows using `ci-pick-runner.yaml` default to `ubuntu-latest` (`CI_FALLBACK_RUNNER` variable optional).
- Workflows that hardcode larger runners (for example `front-sb-build` in `.github/workflows/ci-front.yaml` using `ubuntu-latest-8-cores`, and jobs in `ci-server-integration-test.yaml`) will queue indefinitely on a personal/free fork unless either:
  - larger GitHub runners / self-hosted runners with matching labels are configured, **or**
  - fork-specific workflow runner labels are adjusted to `ubuntu-latest` (matching your runner quota).

### 4.3 Full Quality Gates Outside Memory-Constrained Sandboxes

Run the complete checks in CI or on a host with `>= 8–16 GiB` RAM (and Postgres 16 + Redis 7 for integration suites):

```bash
# Formatting & unused-file/export check
npx oxfmt --check
npx nx lint twenty-shared && npx nx lint twenty-front && npx nx lint twenty-server
npx knip

# Type checking
npx nx typecheck twenty-shared
npx nx typecheck twenty-server
npx nx typecheck twenty-front

# Unit + build checks
npx nx test twenty-shared
npx nx test twenty-front
npx nx test twenty-server
npx nx build twenty-front
npx nx build twenty-server

# Backend integration tests (requires Postgres 16 + Redis 7)
npx nx test:integration twenty-server
```
