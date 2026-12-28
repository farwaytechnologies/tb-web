# Oracle Cloud Always Free | staging runbook

For the Render handoff, deploy the reviewed R2-capable revision from MIGRATION_PLAN.md and explicitly set `RESUME_STORAGE=r2` plus all bucket credentials in `api.env`. Verify Brevo on 2525 instead of testing only 587. Keep the private bucket in place; changing to disk would strand existing references.

## 1. Provision only after security clearance

Resolve INFRASTRUCTURE_AUDIT.md findings, particularly exposed credentials and Git history. Use an existing authorized, isolated test database and synthetic files. No production writes. Confirm tenancy, home region, existing consumption and Always Free eligibility in the console. Stop on any charge, trial-only item, paid fallback or unavailable capacity.

Create a **new** Always Free eligible Ubuntu 24.04 LTS ARM VM, proposed VM.Standard.A1.Flex with 1 OCPU, 6 GB RAM and 50 GB boot storage. Do not overwrite an existing VM. Confirm the attached boot volume will be preserved on termination; separately back up uploads. Verify network charges before allocating a public address. Record assigned IP and host key privately. No fabricated DNS targets.

- Apply OCI network security group, subnet and host firewall rules together. Use key-only SSH from approved administrative and deployment egress addresses. Do not open SSH to the world. GitHub-hosted runners use changing addresses: if a narrow authorized SSH path is unavailable, use manual delivery from an approved host below and leave automation disabled pending a trusted runner.
- Permit 443 only from approved tester IPs, port 80 for ACME HTTP-01 if used. Deny public 8000 on IPv4 and IPv6; Express binds all interfaces. Confirm no permissive inherited network rule. Use a direct, existing staging hostname with valid DNS and certificate control. Do not change production DNS.
- Permit required egress for package downloads, DNS, TLS, the existing database and sandbox integrations. Authorize only the VM egress address at the database provider. Confirm database name and TLS verification, including SRV resolution. Check SMTP 587 and receipt before sign-off.

## 2. Install on the fresh staging VM

Use a supported Node 22 distribution for the VM architecture providing `/usr/bin/node` and `/usr/bin/npm`. Verify package provenance. Install `nginx`, `certbot`, `curl`, `gettext-base`, `openssh-server`, `sudo`, `util-linux`, `tar` and CA certificates. Use a dedicated Ed25519 deployment key, separate from the administrator key. Transfer only the reviewed `deployment/oracle` directory and deployment **public** key. Never copy the repository's `.env` files.

From that directory on the VM, with `DEPLOY_PUBLIC_KEY` set to the absolute public key filename:

```bash
sudo bash install.sh "$DEPLOY_PUBLIC_KEY"
sudo systemd-analyze verify /etc/systemd/system/learn-api.service
sudoedit /etc/learn/api.env
sudoedit /etc/learn/testers.conf
```

The one-time installer creates separate service and deployment users and a forced SSH receiver. Review this trust boundary: anyone authorized to deploy can execute application code with staging credentials. Restrict repository and workflow edits. Keep `api.env` root-owned mode 0600, systemd `KEY=value` syntax, no shell exports. Populate from ENVIRONMENT_VARIABLES.md. Set `testers.conf` to one Nginx `allow` directive per actual approved tester IP, with semicolons. An empty file denies all HTTPS clients.

## 3. HTTPS

Set `API_HOST` to the **actual** authorized staging hostname without scheme or port. On a fresh host confirm HTTP challenge files under `/var/www/html/.well-known/acme-challenge/` are reachable via that hostname before issuing a certificate. If DNS or certificate authorization is unavailable, stop. Do not disable verification.

```bash
sudo certbot certonly --webroot -w /var/www/html -d "${API_HOST:?}"
envsubst '${API_HOST}' < nginx.conf | sudo tee /etc/nginx/sites-available/learn-staging >/dev/null
sudo ln -s /etc/nginx/sites-available/learn-staging /etc/nginx/sites-enabled/learn-staging
sudo nginx -t && sudo systemctl reload nginx
sudo certbot renew --dry-run
```

Confirm certificate paths match the issued files, enable renewal timer and configure successful renewal to reload Nginx. Review default sites and ensure none expose the backend. Keep the tester IP restriction on **all** proxied routes, including résumés.

## 4. GitHub staging delivery

Protect `infra/cloudflare-oracle` and restrict GitHub environment `oracle-staging` to that branch. Set variable `OCI_STAGING_HOST` to the actual SSH host. Set secrets `OCI_STAGING_SSH_KEY` to the dedicated private key and `OCI_STAGING_KNOWN_HOSTS` to the matching verified host-key line from a trusted console. Never paste keys into chat. Enable only when runner network access is restricted as above. Review workflow before push. No production credentials.

Manual equivalent from a trusted Linux operator machine with verified SSH config, dedicated identity and clean reviewed Git commit at repository root:

```bash
set -eo pipefail
git archive --format=tar HEAD:Backend Server.js package.json package-lock.json api controllers middleware models routes |
  ssh -T -o StrictHostKeyChecking=yes "learn-deploy@${OCI_STAGING_HOST:?}" "$(git rev-parse HEAD)"
```

Check `systemctl status learn-api`, restricted journal output, local `/` and database-backed `/api/courses`, then HTTPS from allowed and denied networks. Check upload persistence across deployment and reboot, disk capacity, backup recovery, outbound email, client IP attribution and credential isolation. Monitor logs without publishing them. Keep known-good releases; review disk usage and manually prune only verified obsolete releases. See ROLLBACK_PLAN.md.
