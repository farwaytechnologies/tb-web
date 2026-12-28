# Rollback

Staging: npm install or syntax failures occur before activation. On failed post-switch checks `receive.sh` restores the prior release and restarts it; initial failure stops the service. This is a single-instance restart, not zero downtime. For interrupted deploys inspect `readlink /srv/learn/releases/current` and the service journal. With staging deployments paused, select a known good absolute release directory, atomically replace `current` using `ln -sT` to a new temporary link then `mv -Tf` over `current`, restart `learn-api` and check `/` and `/api/courses`. Leave `/srv/learn/uploads` intact. This does not revert environment settings, database writes or host configuration.

Trigger on data divergence, unexpected access, failed login, TLS errors, missing materials, payment failures or elevated errors. Obtain rollback authority before cutover. Keep prior releases and DNS export available.

1. Pause releases, quiesce writes on both stacks, drain jobs and preserve logs and both upload trees. Identify the last verified single writer.
2. Check the previous backend against the unchanged database and approved current credentials. Never restore compromised credentials. Reconcile new uploads under explicit approval, verify checksums against references and stop if data integrity is uncertain.
3. Restore previous domain bindings, record values, TTLs and proxy settings from the export; remove only newly added migration records as authorized. Restore prior frontend artifact with its corresponding API origin. Check cached clients and both hosts during propagation.
4. Verify TLS, login, course reads, uploaded files and dashboards before resuming a single writer. Reconcile outstanding payment events and email jobs without repeating them. Monitor until stable and notify owners.
5. Never overwrite current database writes with a pre-cutover snapshot. If corruption is suspected, isolate and obtain a separate recovery decision. Retain both deployments and backups until sign-off.
