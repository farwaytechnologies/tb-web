# DNS — proposed only

|Owner|Record|Target|
|---|---|---|
|learn.techborg.in|CNAME|Pending actual Pages custom-domain instructions|
|api.learn.techborg.in|A|Pending verified stable Oracle production IPv4 address|

No targets assigned here. Do not use a temporary VM address for production. Confirm stable IP eligibility and cost. No AAAA unless IPv6 is configured, secured and tested. Use existing authorized staging names and assigned Pages URLs; never use production DNS for staging.

After staging sign-off, export records, proxy flags, TTLs, verification records, domain bindings and CAA. Obtain explicit production and DNS approval before edits or platform domain attachment. Preserve all unrelated records. Lower applicable TTLs in advance. Prepare valid TLS and independently verify API access control, then switch the API first and Pages second. Review automatic DNS changes, use end-to-end verified TLS and test from multiple resolvers. Direct Oracle DNS requires an origin certificate for the full nested hostname. Check redirects, caches and both hosts during propagation. Restore TTLs after acceptance; see ROLLBACK_PLAN.md.
