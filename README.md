# Cerca.tn

**Lo que buscas, más cerca.** A Tunisia-wide, Arabic-first marketplace for products, services and job opportunities.

## Implemented in the repository

- Arabic-first RTL interface with Arabic/French language switching.
- Twelve top-level marketplace categories and all 24 Tunisian governorates.
- Category discovery with Arabic, French and Tunisian Darija aliases, spelling normalization and typo tolerance.
- Listing draft validation for products, services and jobs, including prices, salary ranges and required contract details.
- Neon Managed Better Auth integration: sign-up, sign-in, session verification and email-OTP password recovery.
- Server API for creating, listing, editing and deleting a user's private drafts.
- Public search API for published listings only, with bounded text, category, governorate and listing-type filters.
- PostgreSQL schema, category-field seed, owner-scoped RLS policies and a dedicated least-privilege application role migration.
- Automated Node.js regression tests and a production Next.js build in GitHub Actions.

## Current production status

- Render web service is deployed on the **Free** plan in Frankfurt and tracks the `main` branch.
- Neon project migrations `0001` through `0006` have been applied in the production branch, as confirmed by the project owner on 2027-01-01.
- The owner confirmed setting the dedicated `cerca_app` database connection string in Render. The server rejects database URLs that do not use the `cerca_app` role.
- A real password-recovery email containing an OTP was received, confirming that the email delivery path is active. The complete OTP verification → password change → subsequent sign-in flow has not yet been independently verified end-to-end.
- Latest recorded GitHub Actions build check passed for commit `fe68c06c4e0bfde7e4564bebe54fa7b34c5623c2`; the corresponding Render deployment reached `live`.

## Features not yet production-complete

- New listings are saved as private drafts. Public publication and a moderator approval workflow are not yet available.
- Image upload/storage and public listing galleries are not live.
- Private buyer/seller messaging is not live.
- User-facing reporting, anti-fraud enforcement and a moderation dashboard are not live.
- Saved-search and advertising-control modules have supporting code/tests or design documentation, but must not be described as fully operational without production integration and verification.
- Search currently uses parameterized PostgreSQL `ILIKE` matching; indexing and performance need measurement with real traffic.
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
- Use the non-privileged `cerca_app` database role for application requests; reserve administrative credentials for migrations.
- Keep hosting and database usage on free tiers. Never upgrade or enable paid usage without explicit approval.

## Moderation queue work in progress

An owner-only endpoint has been added to move a private draft into `pending_review`. Its production database policy is migration `0007_allow_owner_listing_submission.sql`; that migration is committed but not yet applied to Neon production, so submission remains disabled in the live UI. The account page contains a feature-flagged submission control; it stays disabled unless `NEXT_PUBLIC_LISTING_SUBMISSION_ENABLED=true` is set after migration application and verification. The endpoint does not publish listings. Do not apply it until the migration is reviewed and then verified with owner and cross-account tests.
