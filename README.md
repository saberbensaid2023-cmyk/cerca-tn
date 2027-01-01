# Cerca.tn

**Lo que buscas, más cerca.** A Tunisia-wide marketplace for products, services and job opportunities.

## Implemented in the repository

- Arabic-first RTL interface with Arabic/French language switching.
- Twelve top-level marketplace categories and 24 Tunisian governorates in the database seed.
- Category discovery with Arabic, French, Tunisian Arabic/Darja aliases, spelling normalization and typo tolerance.
- Listing draft validation for products, services and jobs, including prices, job salary ranges and required contract details.
- Neon Managed Better Auth integration code: sign-up, sign-in and server-side session verification.
- Server API for creating, listing, editing and deleting a user's private drafts.
- Public search API for published listings only, with bounded text, category, governorate and listing-type filters.
- PostgreSQL schema, category-field seed, owner-scoped RLS policies and a dedicated least-privilege application role migration.
- Automated Node.js tests and a production Next.js build in GitHub Actions.

## Important live-service limitations

The repository contains these backend implementations, but they are **not yet live on the production site**:

- Neon migrations 0001–0006 have now been applied successfully by the user in Neon SQL Editor. The user confirmed successful COMMIT results for migrations 0005 and 0006 on 2027-01-01.
- Neon Managed Better Auth is not yet configured in Render. The secure environment variables `NEON_AUTH_BASE_URL` and `NEON_AUTH_COOKIE_SECRET` are still required.
- Migration 0006 has created the dedicated `cerca_app` role. Its password still needs to be generated/reset in Neon and its connection string stored securely in Render as `NEON_DATABASE_URL`. Do not use the privileged `neondb_owner` role for application traffic because it bypasses RLS.
- The latest authentication and database changes have not been deployed to Render. Deploy only when the existing free build capacity allows; do not upgrade or enable paid usage.
- There is no public listing publication or moderator workflow yet. New listings remain private drafts.
- Image upload/storage, private messaging, reporting UI, and anti-fraud operations are not live.
- Search currently uses parameterized PostgreSQL `ILIKE` matching; large-scale search needs measured indexing and performance work.
- No sample or fabricated listings are presented as real user content.

## Run locally

Requires Node.js 20.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Run tests and a production build:

```bash
npm run test:search
npm run build
```

## Project principles

- Serve all of Tunisia, not a single city or region.
- Support individuals, shops, companies, service providers and job seekers.
- Keep the experience multilingual, simple and usable on low-end mobile devices.
- Keep database credentials and auth secrets out of Git, client bundles, logs and chat.
- Use a non-privileged database role for application requests; reserve administrative credentials for migrations.
- Keep the deployment and database on free tiers. Never upgrade or add billing credentials without explicit approval.