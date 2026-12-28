# Techborg Learn | Cloudflare Pages + Oracle Cloud

Week one: the Pages staging build calls Render Free over HTTPS. Express stores new résumés in private R2 and sends reset mail through Brevo over STARTTLS on 2525. MongoDB stays with its current provider over TLS. See RENDER_SETUP.md. No production data is needed for the pilot.

Destination: `learn.techborg.in` serves the static React build from Pages. The browser calls `https://api.learn.techborg.in` directly with existing routes and Bearer headers. Nginx terminates TLS and proxies to Express on port 8000 on a dedicated Ubuntu VM. Keep R2 and Brevo through the handoff so URLs, documents and mail are independent of the compute host.

Staging requires distinct origins, isolated test data, restricted access and sandbox integrations. Validate the JSON end-session beacon separately; wildcard CORS is not sufficient for credentialed requests. No same-origin proxy is assumed.

Pages Git watches `Frontend/*`. Render watches `Backend` on `infra/render-r2-week`. `.github/workflows/oracle-staging.yml` watches Backend and Oracle infrastructure on `infra/cloudflare-oracle`. Only runtime files are sent; dependencies are installed on the target architecture. Root-owned host configuration changes require manual review and installation. systemd restarts the API, checks gate release acceptance, and failed checks trigger rollback. `/srv/learn/uploads` covers legacy local files only when configured; R2 needs separate backup.

No production deployment job is enabled. After explicit approval, use a separate protected environment, server and branch with the reviewed release, secrets and DNS. Keep old hosting available. Do not promote the tester-only Nginx policy as public production security.
