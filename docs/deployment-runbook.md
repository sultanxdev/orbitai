# Deployment Runbook

## Edge Landing (`apps/web`) — Cloudflare Workers & Pages

- **Custom domain:** `orbitai.sultanx.dev` (attached via Cloudflare Workers Domains, zone `sultanx.dev`, DNS-only/Worker-managed TLS).
- **Important SIP note:** Never route SIP signaling (port 5060) or RTP media (UDP 10000–20000) through the Cloudflare HTTP proxy.
- **Manual Deploy (Workers + Static Assets):** `pnpm deploy:web` or `pnpm --filter @orbitai/web run deploy` (runs `vite build`, `tsc -p tsconfig.worker.json`, and `wrangler deploy` from `apps/web`).
- **Manual Deploy (Cloudflare Pages fallback):** `pnpm --filter @orbitai/web build && pnpm --filter @orbitai/web exec wrangler pages deploy dist/client --project-name=<your-pages-project>`.
- **Automatic GitHub CI/CD (`.github/workflows/ci.yml`):**
  - Runs `lint`, `typecheck`, `test`, `build`, and `wrangler deploy --dry-run` on PRs and pushes to `main`.
  - Automatically deploys `apps/web` to Cloudflare Workers on push to `main` (and `workflow_dispatch`).
  - Required GitHub Actions secret: `CLOUDFLARE_API_TOKEN` (with Workers Scripts Edit + Workers Routes Edit permissions) and `CLOUDFLARE_ACCOUNT_ID`.
  - Optional GitHub Actions variable: `CLOUDFLARE_PAGES_PROJECT` (if set, also deploys `apps/web/dist/client` to Cloudflare Pages).
- **Cloudflare Dashboard Git Integration (if using Workers Builds or Pages directly):**
  - **Root directory:** `apps/web`
  - **Build command:** `pnpm install && pnpm --filter @orbitai/web build`
  - **Deploy command (Workers):** `npx wrangler deploy`
  - **Output directory (Pages):** `dist/client`
- **Verify:** `GET https://orbitai.sultanx.dev/health`, `GET https://orbitai.sultanx.dev/ready`, and `GET https://orbitai.sultanx.dev/`.

## Local Stack (`infra/docker`)

```bash
docker compose -f infra/docker/docker-compose.yml up -d
```

## Rollback

- Application releases are tagged semantically (`v0.1.0`, etc.). Roll back Worker versions in Cloudflare Workers Deployments or redeploy the previous Git tag.
- Workflow versions are immutable per call session; roll back by publishing the prior validated workflow JSON version.
