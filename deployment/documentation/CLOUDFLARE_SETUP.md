# Cloudflare Pages | Git configuration

1. After security clearance, connect the sanitized Git repository to a **new** Pages project. For the pilot use `infra/render-r2-week` as its primary branch; allow only trusted development branches for previews. Protect staging and previews with Access or equivalent before sharing. Configure build watch paths to include `Frontend/*` only and verify nested file triggers.
2. Root `Frontend`, React (Vite) or custom preset, Node 22, `SKIP_DEPENDENCY_INSTALL=true` with explicit build below, output `dist`. Set **both** build contexts independently. Use the staging API origin even for the staging project's primary branch.

```sh
node -e "const u=new URL(process.env.VITE_API_URL); if(u.protocol!=='https:'||u.origin!==process.env.VITE_API_URL)process.exit(1)" && npm ci && npm run build
```

3. Publish only `dist`. Check public fixtures, secrets, source maps, sizes and unexpected third-party calls. [Pages SPA fallback](https://developers.cloudflare.com/pages/configuration/serving-pages/) applies without a root `404.html`; no `_redirects` required. Verify direct routes and refresh. Keep CDN caching for static assets; avoid caching authenticated responses.
4. Set FRONTEND_URL on Render to the stable staging Pages origin. At Oracle handoff set it on the VM too, restart learn-api, then rebuild a trusted preview with the Oracle staging API origin. The browser contacts Nginx directly; allow tester IPs, not Pages IPs. After approval use a separate production project with protected release branch, production API origin, staging-only preview settings and custom domain per DNS_CONFIGURATION.md. Confirm HTTPS redirect, certificate, cache behavior and rebuild after any public variable change.
