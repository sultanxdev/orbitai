# Deployment Runbook

## Edge Landing (`apps/web`) — Cloudflare Workers

- **Custom domain:** `orbitai.sultanx.dev` (attached via Cloudflare Workers Domains, zone `sultanx.dev`, DNS-only/Worker-managed TLS).
- **Important SIP note:** Never route SIP signaling (port 5060) or RTP media (UDP 10000–20000) through the Cloudflare HTTP proxy.
- **Deploy:** `pnpm --filter @orbitai/web deploy` (or via Cloudflare API/Wrangler).
- **Verify:** `GET https://orbitai.sultanx.dev/health` and `GET https://orbitai.sultanx.dev/ready`.

## Local Stack (`infra/docker`)

```bash
docker compose -f infra/docker/docker-compose.yml up -d
```

## Rollback

- Application releases are tagged semantically (`v0.1.0`, etc.). Roll back Worker versions in Cloudflare Workers Deployments or redeploy the previous Git tag.
- Workflow versions are immutable per call session; roll back by publishing the prior validated workflow JSON version.
