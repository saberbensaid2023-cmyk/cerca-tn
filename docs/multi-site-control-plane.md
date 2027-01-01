# Cerca Multi-Site Control Plane

## Status

Architecture decision only. This document does not claim that authentication, a database, APIs, connected sites, or a working admin dashboard have been implemented.

## Product decision

Cerca will be the central control panel for sites the owner controls. The owner signs in once, selects a site, and manages that site's content and settings without separately opening its public website or signing in to its CMS.

Each site keeps its own identity, domain, design, content rules, and settings. The central panel provides one control surface; it does not force every site to look or behave alike.

## Core architecture

- **Central admin application:** one authenticated entry point and site switcher.
- **Central control database:** records registered sites, operator memberships, capabilities, connection health, and audit events.
- **Site adapters:** a versioned API contract implemented by each owned site. The central panel sends commands to an adapter; it must not rely on browser automation or shared passwords.
- **Per-site data boundaries:** site-specific listings, users, settings, and media remain scoped to their site unless an explicit cross-site action is selected.
- **Command delivery:** durable command/outbox records, idempotency keys, retries with backoff, and visible per-site outcomes prevent silent loss and duplicate publishing.
- **Audit trail:** record who changed what, which site was affected, when, and whether the operation succeeded.

## First supported management areas

1. Site overview and connection status.
2. Listings: create, edit, publish, pause, delete, and view sync status.
3. Categories and site-specific settings.
4. Users and roles, subject to each site's permissions.
5. Analytics and operational health where a site exposes reliable data.

A feature is shown as available only after the selected site's adapter advertises and passes a capability check.

## Security requirements

- Use one central identity provider with MFA support; never store site passwords in the control panel.
- Enforce role-based access and site-level authorization on every server request.
- Keep service credentials server-side, encrypted at rest, scoped per site, and revocable.
- Never expose service-role keys, adapter secrets, or private credentials in browser code.
- Enable row-level security for exposed database tables and test cross-site isolation.
- Log administrative changes without recording passwords, tokens, or sensitive payloads.
- Require explicit confirmation for destructive bulk actions.
- Treat a disconnected site as unavailable; do not report a command as successful until the adapter confirms it.

## Data and synchronization rules

- A listing has a stable internal ID and a separate per-site external ID.
- Each command carries a unique idempotency key and expected record version.
- Updates use version checks to prevent overwriting a newer edit.
- Deletes and pauses are explicit operations, not inferred from a failed sync.
- A bulk action reports success, failure, or pending state separately for every site.
- No cross-posting is automatic by default. The operator chooses target sites and reviews site-specific field mapping before publishing.

## Delivery sequence

### Phase 0 — prerequisites
Confirm the sites and domains the owner controls; create a dedicated Cerca Supabase project (do not reuse unrelated projects); choose the deployment target and verify its cost/plan before creating infrastructure.

### Phase 1 — secure control plane
Implement central authentication, site registry, operator roles, audit log, and site connection health. Add database migrations and row-level security tests.

### Phase 2 — first site adapter
Connect Cerca itself through a versioned server-side adapter. Verify read, create, update, pause, and delete against test records before enabling real listings.

### Phase 3 — dashboard
Build the site switcher and management screens on top of verified APIs. Display per-site outcomes and never use mock data as if it were live.

### Phase 4 — additional sites
Register each owned site only after its adapter is implemented, credentials are configured securely, and isolation tests pass.

## Acceptance criteria

- One login opens the central panel and lists only authorized sites.
- Switching sites changes the data scope and available capabilities.
- A user without permission cannot read or modify another site.
- A create/update/delete command is not marked successful until confirmed by that site's adapter.
- Retrying a command does not create duplicate listings.
- A failure on one site does not silently affect other sites.
- Audit history identifies the operator, target site, operation, timestamp, and result.
- Automated build, unit tests, API tests, and cross-site authorization tests pass before production use.

## Current constraints

The current repository is a small Next.js frontend scaffold. It has no database, authentication, admin routes, API layer, listing persistence, or site adapters. The connected Supabase account currently exposes a project named `agrodias`; it is unrelated and must not be reused for Cerca. No new paid infrastructure should be created without explicit approval.
