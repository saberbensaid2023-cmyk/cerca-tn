# Cerca listing moderation and reports (design, not deployed)

## Scope
This policy layer is specific to Cerca's marketplace listings and the entities in `marketplace-data-model.md`. It does not create authentication, a database, storage, an admin UI, or a live anti-fraud service.

## Listing lifecycle
Use the canonical states already defined by the data model:
- `draft`: private to its owner.
- `pending_review`: submitted and awaiting a moderation decision.
- `published`: eligible for public search.
- `paused`: hidden by the owner or a moderator.
- `rejected`: rejected by moderation; visible only to the owner and moderators.
- `archived`: inactive and not publicly searchable.

Do not add a competing `removed` state. A future takedown can be represented as a moderator transition to `archived`, with a reason and immutable audit event. If legal retention later requires a distinct tombstone, add it as a deliberate schema migration.

## Allowed transitions
| Actor | From | To |
|---|---|---|
| Owner | draft | pending_review |
| Owner | published | paused |
| Owner | paused | pending_review |
| Owner | rejected | draft |
| Moderator/admin | pending_review | published or rejected |
| Moderator/admin | published | paused or archived |
| Moderator/admin | paused | published or archived |
| Moderator/admin | rejected | draft or archived |
| Moderator/admin | archived | none |

An owner cannot set a listing to `published`, `rejected` or `archived`, change moderation fields, or review reports. Moderator actions require a reason and create an audit event containing actor, role, prior/new state, reason and timestamp. The pure policy helper is a domain guard, not an authorization boundary: the server must derive the actor from a verified session and enforce the transition atomically.

## Reports
Reasons: `fraud`, `duplicate`, `misleading`, `prohibited`, `spam`, `other`.
Statuses: `open`, `triaged`, `resolved`, `dismissed`.
A report references a listing and reporter account, has optional bounded details and up to five evidence references. Evidence references point to separately protected objects; report rows must not contain uploaded file bytes or expose private evidence publicly.

The same account cannot create a second active report for the same listing and reason. A moderator may triage, resolve or dismiss reports; owners cannot review reports about their own ads. Enforce uniqueness/rate limits in the database/API as well as in this pure helper to prevent concurrent duplicates and scripted abuse.

## Submission checks and anti-abuse boundaries
The queue assessment reuses `validateListingDraft` and accepts a draft into `pending_review` only when current Cerca taxonomy validation passes. This is client-independent domain logic, but it is not live until called by a trusted server route.

Before public launch, implement server-side:
- verified account identity and role checks (never trust a browser-supplied role or owner ID);
- atomic status changes and append-only moderation audit events;
- per-account/IP report and submission rate limits, bot protection and honeypot handling;
- report uniqueness constraints and abuse monitoring;
- private evidence storage, access controls, retention and takedown process;
- tests with anonymous, owner, moderator and admin identities.

Do not automatically publish from AI output or a client request. AI may prioritize review signals, but a human moderator or an explicitly approved trusted policy must control publication.

## Current implementation status
`lib/marketplace/moderation.mjs` provides pure lifecycle guards, report validation/deduplication checks and review-queue assessment. Automated tests cover the domain rules. No database, auth provider, API route, rate limiter, bot defense, moderation dashboard or live enforcement is created by these files.
