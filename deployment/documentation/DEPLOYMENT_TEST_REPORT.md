# Validation | 2026-12-28 — staging pending

Pilot start / staging origins / revision / earliest eligible handoff: pending successful live deployment. January 4 review scheduled, not a DNS switch.

- Pilot frontend build passed. Render YAML parsed as Free; provider validation pending. Lockfile added only aws4fetch 1.0.20. Node 22 production install with lifecycle scripts disabled passed.
- Local Express multipart integration with synthetic data and mocked database, R2 HTTP transport and SMTP: signed PUT/GET/DELETE, private retrieval, zero résumé disk writes, anonymous 401, student 403, admin success, missing object 404 and required TLS with certificate verification on 2525 passed. Render without R2 rejected. Real S3 permissions, SMTP delivery and restart persistence remain untested.

Local checks in a temporary workspace excluding both `.env` files, Node 22.15.0:

- Both lockfile installs passed. Frontend `npm run build` exited 0 with a non-routable test origin. Compiled JS included that origin and excluded the legacy API host, localhost:8000 and malformed literal variable path. No root 404. Vite warned about a large chunk.
- Backend loaded with MongoDB connection mocked and listener restricted to loopback for the test. `/` returned 200. Login OPTIONS returned 204 with wildcard origin and authorization/content-type allowed. Mongoose warned about reserved `isNew`. No actual DB, auth or payment verification.
- Oracle workflow parsed as YAML. Nginx syntax passed in Docker with a disposable certificate. In Debian a mocked deployment with a real Git archive switched releases, rejected an unhealthy candidate and restored the previous symlink. npm, systemctl and HTTP checks were simulated in that rollback test. Local Debian lacks `/usr/bin/npm`; verify the actual unit on the VM. No live SSH, certificate issuance, SMTP, persistent disk, VM or Pages deployment tested.
- Public production HEAD returned 403 from Cloudflare here; obtain authorized browser baseline. No production functional comparison completed.

## Required staging evidence — all pending

Record revision, assigned origins, date, browser, expected/actual behavior and redacted evidence. Use isolated synthetic accounts and files. Compare to owner-approved production behavior without production writes.

- [ ] Desktop/mobile home, navigation, direct URLs, refresh, certificates, referrals and browser errors.
- [ ] Register, login, persist through reload, expiry, logout, reset email and role access for students, tutors, sales and admins. Verify token handling and no unexpected cookies.
- [ ] Dashboards, profile/settings, password change, contact and innovation administration, listings, management, enrollment approval, progress, materials, available PDFs/media and course text/images.
- [ ] Free enrollment, existing invoice views, rewards, exams, community, blogs, jobs, support, CMS, news, notifications and visitor end-session beacon.
- Razorpay setup and paid checkout tests deferred by request. Payment behavior remains unverified.
- [ ] JSON/DOCX import and synthetic résumé upload, private-file protection, durable reads after redeploy, file size and memory limits.
- [ ] HTTPS, CORS including preflight, origin isolation, DB connectivity, connection budget, rate limits, startup, logs and build artifacts. Verify no production API traffic.
- [ ] Single-side commits, failed deploy recovery, backup restore rehearsal, rollback and production comparison. Require owner acceptance before DNS.
