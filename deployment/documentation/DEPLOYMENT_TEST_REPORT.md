# Validation | 2026-12-28 — staging smoke checks passed

Pilot observation start: 2026-12-28 09:23 UTC (14:53 IST, rounded up). Earliest seven-day handoff: 2027-01-04 09:23 UTC, subject to successful validation and approval. The scheduled January 4 morning review precedes that threshold and is not a DNS switch.

- Staging branch `infra/render-r2-week`, published snapshot `c37484a`. Pages: https://techborg-learn-staging.pages.dev. Render: https://techborg-learn-week-staging.onrender.com.
- Render reported live and MongoDB connected after setting FRONTEND_URL and redeploying. API root 200, courses 200 with JSON array, unauthenticated applications request 401.
- Pages home, `/login`, `/courses` returned 200 with SPA shell. Browser rendered navigation and made requests to staging; browser cross-origin course read returned 200. Deployed JS contained staging origin and no old Render or localhost API base.
- Staging Chromium: registered one synthetic student using the normal Sign Up form and a non-deliverable test address. Sign In opened `/user/dashboard`. Refresh retained the student and rendered the dashboard. Navbar logout cleared user and token and returned to `/login`. The test record remains in staging. No credentials recorded.
- At 375 CSS pixels, home, login and courses rendered with navigation and no horizontal overflow. Real-device interaction remains untested.
- Initial GET `/api/courses`, `/api/jobs` and `/api/learn` each returned 200 with zero entries. A synthetic tutor subsequently registered, signed in, opened the dashboard and created one free course (`Staging QA: Web Basics`) and one learning entry (`Staging QA HTML`). API reads confirmed each had one module. The public catalog showed the free course and the learning detail page rendered the saved lesson text.
- A second synthetic student submitted enrollment in the free course through `/enroll`. The page displayed “Enrollment Submitted!” without any Razorpay checkout or payment API request. Both new sessions were logged out; test records remain in staging.
- Owner completed staging administrator signup and login. The dashboard rendered. Accepted the unique synthetic enrollment for `Staging QA: Web Basics`; the status remained Accepted after refresh. Student-side progress remains untested.
- Created `QA ONLY - Test Listing` through the staging dashboard and submitted a synthetic 635-byte PDF through its application form (201). Admin listing and file download returned 200. The file matched the original byte for byte, and an independent remote read from `techborg-render-pilot` matched its SHA-256 digest. Anonymous file access returned 401; authenticated response used `Cache-Control: private, no-store`. Retained the synthetic object for restart testing. These results do not establish private access for all users or R2 delete permission.
- After correcting the Brevo SMTP login, Render reported a successful deployment and MongoDB connection. The owner confirmed receipt of the staging password-reset email. Link redemption, password changes and token expiry were not tested.
- After the SMTP redeployment, an independent R2 read returned the original 635-byte synthetic PDF with an identical SHA-256 digest. This confirms storage persistence; a fresh authenticated download through the redeployed API remains pending.
- Post-redeploy API regression check: `/` returned 200, `/api/courses` returned 200 with the synthetic free course, and an anonymous GET `/api/applications` returned 401. Local `infra/cloudflare-oracle` was aligned with the isolated pilot commit `c37484a` for handoff preparation. No Oracle push or VM deployment occurred.
- Signed-out browser check: 390px-wide frames rendered the course, learning and job lists and their direct detail/application URLs with the expected synthetic content and no horizontal overflow. Each list's mobile menu opened and exposed the login link. A signed-out request for the synthetic PDF returned 401 after redeploy. Live login preflight returned 204 with wildcard origin, authorization and content-type; origin restrictions are not enforced. Public production GET returned 403 from the test environment, preventing comparison.
- **Live release blocker:** The deployed pilot embeds an admin code and accepts client-supplied roles. The approved local fixes need a fresh backend-only `ADMIN_ACCESS_CODE`, coordinated frontend/backend deployment and live retesting. Review existing privileged accounts and rotate exposed credentials before production or real applicant data.

### Local access changes (not deployed)

- `cd Backend` then `node --test test/access.test.js` exercises Express on loopback with synthetic accounts and model doubles. Covers origin checks, role registration, admin login, banned accounts, account ownership, sales referral scoping, tutor edits and restricted routes. No live database or provider calls.
- The homepage and tutor dashboard use aggregate statistics. Legacy course and blog ownership is name-based; ambiguous tutor names are denied and a reserved byline cannot be claimed during tutor signup or rename. Names are mutable and uniqueness is not enforced by the database. Review existing assignments and plan stable owner IDs separately before relying on this for production.
- Staging-targeted frontend build passed with existing CSS syntax and bundle size warnings. Recheck all roles, including sales referrals, private downloads and visitor tracking after an approved staging deployment.

- Pilot frontend build passed. Render YAML parsed as Free; provider validation pending. Lockfile added only aws4fetch 1.0.20. Node 22 production install with lifecycle scripts disabled passed.
- Local Express multipart integration with synthetic data and mocked database, R2 HTTP transport and SMTP: signed PUT/GET/DELETE, private retrieval, zero résumé disk writes, anonymous 401, student 403, admin success, missing object 404 and required TLS with certificate verification on 2525 passed. Render without R2 rejected.

Local checks in a temporary workspace excluding both `.env` files, Node 22.15.0:

- Both lockfile installs passed. Frontend `npm run build` exited 0 with a non-routable test origin. Compiled JS included that origin and excluded the legacy API host, localhost:8000 and malformed literal variable path. No root 404. Vite warned about a large chunk.
- Backend loaded with MongoDB connection mocked and listener restricted to loopback for the test. `/` returned 200. Login OPTIONS returned 204 with wildcard origin and authorization/content-type allowed. Mongoose warned about reserved `isNew`. No actual DB, auth or payment verification.
- Oracle workflow parsed as YAML. Nginx syntax passed in Docker with a disposable certificate. In Debian a mocked deployment with a real Git archive switched releases, rejected an unhealthy candidate and restored the previous symlink. npm, systemctl and HTTP checks were simulated in that rollback test. Local Debian lacks `/usr/bin/npm`; verify the actual unit on the VM. No live SSH, certificate issuance, SMTP, persistent disk, VM or Pages deployment tested.
- Public production HEAD returned 403 from Cloudflare here; obtain authorized browser baseline. No production functional comparison completed.

## Required staging evidence — full scenarios pending

Record revision, assigned origins, date, browser, expected/actual behavior and redacted evidence. Use isolated synthetic accounts and files. Compare to owner-approved production behavior without production writes.

- [ ] Desktop/mobile home, navigation, direct URLs, refresh, certificates, referrals and browser errors.
- [x] Student signup, login, dashboard refresh and logout on the deployed staging site.
- [x] Tutor signup, login, dashboard, course and learning entry creation, lesson display, free enrollment submission and logout.
- [x] Staging admin login, dashboard, enrollment approval, test listing, synthetic résumé submission, R2 verification and anonymous download denial.
- [x] Password-reset email delivery to the owner's inbox (owner-confirmed).
- [ ] Reset link redemption, token expiry, sales flows, broader access restrictions and unexpected cookies.
- [ ] Profile/settings, password change, contact and innovation administration, progress, materials, available PDFs/media and course text/images.
- [ ] Existing invoice views, rewards, exams, community, blogs, jobs, support, CMS, news, notifications and visitor end-session beacon.
- Razorpay setup and paid checkout tests deferred by request. Payment behavior remains unverified.
- [ ] JSON/DOCX import, non-admin file protection on staging, durable reads after redeploy, file size and memory limits.
- [ ] HTTPS, CORS including preflight, origin isolation, DB connectivity, connection budget, rate limits, startup, logs and build artifacts. Verify no production API traffic.
- [ ] Single-side commits, failed deploy recovery, backup restore rehearsal, rollback and production comparison. Require owner acceptance before DNS.
