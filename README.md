# Cerca.tn

**Lo que buscas, más cerca.** A Tunisia-wide marketplace for products, services and job opportunities.

## Current implementation

This repository currently contains the first responsive frontend scaffold:
- Arabic-first RTL landing page with an Arabic/French language switch.
- Arabic/French category discovery with a small curated synonym list that includes common Tunisian Arabic terms. This filters the 12 local category definitions only; it does not search listings.
- Responsive search field for category discovery; no location selector is currently exposed because location filtering is not implemented.
- The 12 current top-level categories cover vehicles, property, electronics, home and furniture, services, jobs, fashion, agriculture, pets, sports and leisure, babies and children, and professional equipment.
- Responsive layout for desktop and mobile.
- Document language and text direction update when the user switches languages.

## Important limitations

This is an early frontend foundation, not a live marketplace. The Render service is configured on its free plan, but a configured service does not mean every latest GitHub commit is deployed or that marketplace workflows are live. The production framework is Next.js 16.5.3; CI runs a production build and reports npm audit findings. The following are **not implemented or connected**:
- User registration, login, and account management.
- Real listings, listing creation, editing, and deletion.
- Database, image storage, and messaging.
- Search backend, location filtering, and AI features.
- Moderation, reporting, and anti-fraud workflows.
- A Render web service and the default `onrender.com` address are configured; a custom domain is not documented as connected.

The login and publish controls are placeholders. Category discovery runs locally in the browser, but there is no listing search. Do not treat them as working marketplace services.

## Run locally

Requires Node.js 18.17 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

To create a production build:

```bash
npm run build
npm start
```

## Marketplace data model

The proposed production schema, ownership rules, moderation lifecycle, location model and security requirements are documented in [docs/marketplace-data-model.md](docs/marketplace-data-model.md). This is a design document only; no Cerca database or authentication project has been provisioned.

## Recommended next milestones

1. Validate the frontend build and continue accessibility and responsive checks.
2. Design the PostgreSQL data model and authorization rules before adding user data.
3. Implement authentication and listing management.
4. Add secure image uploads, reporting, moderation, and anti-scam safeguards.
5. Implement Tunisia-wide governorate/city filtering and Arabic/French/Darja-aware search.
6. Add AI-assisted categorization and listing quality checks only after the core listing flow is reliable.

## Project principles

- Serve all of Tunisia, not a single city or region.
- Support individuals, shops, companies, service providers, and job seekers.
- Keep the experience simple, multilingual, and usable on low-end mobile devices.
- Never display sample or fabricated listings as real user listings.
