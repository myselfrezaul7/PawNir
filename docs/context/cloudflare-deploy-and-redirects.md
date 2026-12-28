# Cloudflare Workers Hosting & Free Edge 301 Redirects

PawNir (`https://pawnir.com`) uses **Cloudflare Workers (`@opennextjs/cloudflare`)** as its primary hosting platform (unlimited free bandwidth, Dhaka + Singapore edge PoPs, free SSL) with **Cloudflare Free DNS Redirect Rules** handling zero-quota 301 redirects for legacy domains.

## 1. Local Preview & Deploy

```bash
pnpm run build:cf  # Build .open-next/worker.js & .open-next/assets via @opennextjs/cloudflare
pnpm preview:cf    # Build with @opennextjs/cloudflare and preview locally on workerd
pnpm deploy:cf     # Build and deploy to Cloudflare Workers (requires `wrangler login`)
```

**Cloudflare Workers Builds (Dashboard Settings):**
- **Build command**: `pnpm run build:cf` *(NOT `pnpm run build`, which only outputs `.next/`)*
- **Deploy command**: `npx wrangler deploy`

Configuration files:
- [`open-next.config.ts`](../../open-next.config.ts) — OpenNext Cloudflare adapter
- [`wrangler.jsonc`](../../wrangler.jsonc) — Worker name (`pawnir`), `nodejs_compat`, static `ASSETS` binding
- [`vercel.json`](../../vercel.json) — Reference/fallback host-based 301 redirect rules (kept valid & loop-free)
- [`scripts/open-next-build.mjs`](../../scripts/open-next-build.mjs) — Cross-platform OpenNext CLI launcher; on Windows remaps pnpm standalone junctions into `.open-next/server-functions/*` with directory-junction fallback when symlink creation returns `EPERM` (no admin/WSL required). Used by `pnpm build` and `pnpm build:cf`.

## 2. Cloudflare Dashboard Free Edge Redirect Rules

Add these under **Rules → Redirect Rules** on each domain (DNS proxied with orange cloud):

1. **`www.pawnir.com`** → Dynamic 301 to `concat("https://pawnir.com", http.request.uri.path)`
2. **`kuttawaala.com` & `www.kuttawaala.com`**:
   - `/adopt` → 301 `https://pawnir.com/dogs/adopt`
   - `/report` → 301 `https://pawnir.com/dogs/report`
   - `/find-vet` → 301 `https://pawnir.com/vets`
   - `/resources/*` → 301 `https://pawnir.com/guides/*`
   - Fallback (all other paths) → 301 `https://pawnir.com/dogs`
3. **`catwaala.com` & `www.catwaala.com`**:
   - `/adopt` → 301 `https://pawnir.com/cats/adopt`
   - `/report` → 301 `https://pawnir.com/cats/report`
   - `/find-vet` → 301 `https://pawnir.com/vets`
   - `/resources/*` → 301 `https://pawnir.com/guides/*`
   - Fallback (all other paths) → 301 `https://pawnir.com/cats`

> **Loop Guard**: Never add a redirect rule that matches bare `pawnir.com`.
