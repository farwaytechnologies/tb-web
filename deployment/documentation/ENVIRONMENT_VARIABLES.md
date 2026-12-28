# Environment mapping

Only public values in Pages. During the pilot supply the backend variables marked Oracle below in Render's environment dashboard instead, with Render-assigned PORT, Node 22 and production runtime mode. Use `smtp-relay.brevo.com`, port `2525`, sandbox SMTP login/key and verified test sender on both staging hosts. After transfer VM settings live in root-only `/etc/learn/api.env` except unit-managed defaults. Local development uses isolated credentials. Never reuse exposed secrets. Restart `learn-api` after authorized VM setting updates; rebuild Pages for public setting changes.

|Variable|Provider / purpose|Required|Production|Staging / development|
|---|---|---|---|---|
|RESUME_STORAGE|Render/Oracle backend selector|Required for pilot and transfer|r2 after separate approval|r2 on staging; local disk for isolated dev only|
|R2_ACCOUNT_ID|Backend S3 endpoint account|R2 mode|Approved account|Staging account|
|R2_BUCKET|Backend private bucket|R2 mode|Separate private bucket|Confirmed dedicated test bucket|
|R2_ACCESS_KEY_ID|Backend S3 credential ID|R2 mode|Bucket-scoped|Per-host staging credential|
|R2_SECRET_ACCESS_KEY|Backend S3 signing secret|R2 mode|Private|Separate scoped secret per host|
|VITE_API_URL|Pages public API origin|Yes|https://api.learn.techborg.in|Assigned staging HTTPS origin / localhost:8000 locally, no trailing slash or `/api`|
|VITE_RAZORPAY_KEY_ID|Pages public checkout ID|Optional|Prefer order response keyId|Omit for pilot|
|NODE_VERSION|Pages build|Recommended|22|22|
|SKIP_DEPENDENCY_INSTALL|Pages explicit npm ci|Per setup|true|true on Pages, omit locally|
|NODE_ENV|Oracle systemd|Unit default|production|production on VM, development locally|
|PORT|Oracle systemd|Unit default|8000 internal|8000; do not override in api.env|
|MONGO_URI|Oracle DB secret|Yes|Existing verified TLS database|Authorized isolated test DB|
|JWT_SECRET|Oracle signing secret|Yes|Owner-managed key|Independent strong test key|
|ADMIN_ACCESS_CODE|Backend only, never a Vite variable|Admin sign-in and code-based signup|Separate owner-managed secret|Set a fresh random code privately in Render before deploying the access changes. Never reuse the old client code.|
|RAZORPAY_KEY_ID|Backend merchant ID|Payments|Approved merchant|Omit for pilot|
|RAZORPAY_KEY_SECRET|Backend payment secret|Payments|Live secret|Omit for pilot|
|EMAIL_HOST|Oracle SMTP host|Reset mail|Approved relay|Sandbox relay|
|EMAIL_PORT|Oracle SMTP port|Default 587|Approved port|Test SMTP port|
|EMAIL_USER|Oracle mail login|Reset mail|Sender account|Sandbox login|
|EMAIL_PASS|Oracle mail password|Reset mail|Private app password|Sandbox password|
|EMAIL_FROM|Oracle sender|Optional; set explicitly|Verified sender|Test sender|
|FRONTEND_URL|Allowed browser origin and reset link origin|Yes|https://learn.techborg.in|https://techborg-learn-staging.pages.dev or http://localhost:5173 locally; no trailing slash|
|OCI_STAGING_HOST|GitHub environment variable|Automated staging|Never|Assigned SSH host|
|OCI_STAGING_SSH_KEY|GitHub secret|Automated staging|Never|Dedicated staging private key|
|OCI_STAGING_KNOWN_HOSTS|GitHub secret|Automated staging|Never|Pinned verified SSH host entry|

`API_HOST` and `DEPLOY_PUBLIC_KEY` are temporary operator inputs for host setup only. Pages preview and primary contexts must be configured separately.
