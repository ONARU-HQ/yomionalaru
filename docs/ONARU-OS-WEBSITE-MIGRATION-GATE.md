# ONARU OS website migration gate (2026-12-29)

Audited source: `1b98698952ce7694bcc6016bb9e3cde92a66fee2`. Non-production Cloudflare preview `fedd8101` loads home and Thinking with the ONARU OS public key. Production remains unchanged. A successful build does not verify the CMS.

## Findings and scope

- Browser client already targets `website`; server admin, authenticated middleware and sitemap previously defaulted to `public`. This candidate pins all four clients to `website` and makes the schema explicit in TypeScript. Legacy generated types are not evidence of live schema parity.
- The live `website.staff` policy limits authenticated reads to `auth.uid()`; existing website policies use `owner`, `admin`, `editor`. Integration sync previously had no middleware. This candidate requires authenticated identity and an owner/admin self-membership check before invoking its privileged worker. Errors deny access.
- The live schema has five tables: `articles`, `enquiries`, `enquiry_notes`, `settings`, `staff`. All have actual RLS policies; anonymous access to published articles and the public settings allowlist exists. Existing live data and access policies were not modified.
- CMS uses absent `profiles`, `user_roles`, `invitations`, `categories`, `tags`, `companies`, `portfolio`, `testimonials`, `speaking`, `books`, `resources`, `newsletter_subscribers`, `contacts`, `media_library`, `audit_logs`, `page_views`, `ventures`, `ecosystem_updates`, `work_projects`, `journey_milestones`, `archive_entries`, `press_mentions`, `speaking_topics`, `integration_sources`, `integration_cache`. The old migrations create objects in `public`, including an auth.users trigger and role helpers; do not run those migrations against shared ONARU OS. The legacy role display and permissions need reconciliation with authoritative `website.staff` and its existing RLS rules.
- The cached-integration public endpoint requires a separate payload review: a generic endpoint response must not be exposed as public data without a verified field allowlist. Do not enable integration sync or provision a new service-role key for this preview.

## Verification and release

Five source-level Node regression assertions pass. Existing TypeScript compiler transpiles all six changed TS files. Exact dependency build, live authenticated staff access, application-level tests and migration rehearsal are not verified. No new dependencies installed; no production schema, credentials, deployments, or customer records changed.

Before production: reconcile missing tables through additive isolated website migrations; preserve existing article/enquiry/settings semantics; test RLS as synthetic anon, outsider, editor and owner against disposable local database, verify no public-schema writes and no global auth trigger; verify public payload allowlist; test actual authenticated CMS, article publishing, contact, newsletter, roles, sitemap and public preview. Only promote when this release gate passes. Never infer legacy source data or staff authorization from local defaults.
