# FLOW CRM — Self-Hosted Deployment & Fork CI Guide

**Applies to:** `annabethabadam-glitch/Oluwatobi` (`twenty-front`, `twenty-server`, `twenty-shared`, `twenty-docker`, `.github/workflows`)

This runbook covers two environments that cannot run directly inside the memory-constrained, database-less sandbox:

1. **Local Development & Self-Hosted Docker Stack** (`Postgres 16` + `Redis 7` + `twenty-server` + `worker` + `twenty-front`)
2. **GitHub Actions CI on a Fork** (`annabethabadam-glitch/Oluwatobi`)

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

## 3. Enabling GitHub Actions CI on the Fork (`annabethabadam-glitch/Oluwatobi`)

GitHub disables Actions workflows by default on new repository forks, and several upstream Twenty workflows target hosted larger-runner labels (`ubuntu-latest-8-cores`, `ubuntu-latest-2-cores`) that are only provisioned on GitHub Enterprise/Team plans or configured runners.

### 3.1 Enable Actions in Repository Settings

1. Open `https://github.com/annabethabadam-glitch/Oluwatobi/actions`.
2. Click **"I understand my workflows, go ahead and enable them"** (or under **Settings → Actions → General**, select **Allow all actions and reusable workflows**).
3. Push a new commit or re-open / synchronize PR `#1` (`arena/4988e71d-oluwatobi`) to trigger PR checks.

### 3.2 Runner Labels on Personal Forks

Before enabling full CI on PRs, audit runner availability in your fork:

- Workflows using `ci-pick-runner.yaml` default to `ubuntu-latest` (`CI_FALLBACK_RUNNER` variable optional).
- Workflows that hardcode larger runners (for example `front-sb-build` in `.github/workflows/ci-front.yaml` using `ubuntu-latest-8-cores`, and jobs in `ci-server-integration-test.yaml`) will queue indefinitely on a personal/free fork unless either:
  - larger GitHub runners / self-hosted runners with matching labels are configured, **or**
  - fork-specific workflow runner labels are adjusted to `ubuntu-latest` (matching your runner quota).

### 3.3 Full Quality Gates Outside Memory-Constrained Sandboxes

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
