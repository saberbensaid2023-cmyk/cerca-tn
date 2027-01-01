# External marketplace reuse assessment

## Decision

Keep Cerca on Next.js for now. Do not replace the current application with Osclass or WordPress/HivePress until a measured prototype proves that a migration is cheaper and better. The current repository already contains a working bilingual category-search foundation and listing-draft validation; a platform swap would discard or duplicate that work.

This is a technical assessment, not a claim that any external software has been integrated.

## Feature comparison

| Capability | Osclass | HivePress | Cerca today | Recommended action |
|---|---|---|---|---|
| Listings and listing lifecycle | Core classifieds workflow | Listing management | Draft validation only; no persistence or publishing | Rebuild equivalent workflow in the existing stack after backend approval |
| Categories and subcategories | Categories and custom fields | Listing categories | 8 top-level categories, bilingual subcategories, local search | Keep and expand the current taxonomy |
| Search and filters | Core search, custom fields, search URLs | Custom-field search filters | Category search only; no database-backed listing search | Use PostgreSQL full-text search later; add filters only against real listing data |
| Locations | Location hierarchy | Location search | 24 governorates in validation/data-model plan; no live listing location filter | Use governorate-first, optional city refinement |
| Accounts and moderation | Core users and moderation | Registration and moderation | Not implemented | Build secure owner/moderator roles before public publishing |
| Images/media | Core media management | Listing media support | Not implemented | Add validated uploads and moderation before launch |
| Favorites and reviews | Extension/plugin ecosystem | Favorites and ratings/reviews | Not implemented | Later phase, after accounts and listings |
| Admin | Back office | WordPress admin/editor | No production admin | Build only the admin functions Cerca actually needs |

## Reuse and licensing

### Osclass

- Repository: https://github.com/osclass-classifieds/Osclass
- Documentation: https://docs.osclass-classifieds.com/
- The repository identifies its core as Apache License 2.0 and describes a PHP/MySQL classifieds application with listings, categories, locations, custom fields, users, moderation, search, media, administration, themes and plugins.
- Its stack is PHP/MySQL, while Cerca is Next.js/React. Embedding the whole application would create a second runtime, a second application architecture and additional operational work.
- Best use for Cerca now: study its listing lifecycle, location/category model, moderation boundaries, search URL conventions and extension points. Reimplement suitable behavior in TypeScript/PostgreSQL rather than importing PHP code.
- Before copying any file, inspect that exact file's license header and any bundled third-party notices, dependencies, themes, plugins, fonts and images. Do not assume every extension or asset shares the core license.

### HivePress

- Repository: https://github.com/hivepress/hivepress
- The repository identifies the plugin as GPL-3.0 and describes WordPress-based listings, custom fields, search filters, location search, reviews, private messages, favorites and moderation.
- Best use for Cerca now: feature and workflow reference only. Do not copy GPL-licensed code into the Next.js codebase without a deliberate licensing review of the distribution and derivative-work implications. WordPress/PHP is also a separate runtime.

### Commercial reference: Tayara

- Public website: https://www.tayara.tn/
- Use public pages only to study user-facing patterns: category depth, filter discoverability, listing cards, publishing flow and navigation.
- Do not copy proprietary source code, images, text, user data or scrape listings for Cerca without permission. Recreate only general product ideas with Cerca's own interface and content.

## Priority gaps and sequence

1. **Backend and trust foundation:** dedicated Cerca database, authentication, ownership, moderation states, RLS/access rules and audit history. No backend has been created yet. Do not reuse the unrelated AgroDías Supabase project or create paid infrastructure without approval.
2. **Real listing lifecycle:** owner draft → submission → moderation → publication/pause/archive. A user must not be able to publish directly by changing a browser field.
3. **Media safety:** server-side file validation, upload limits, storage permissions and moderation.
4. **Database-backed search:** title/description search, Arabic/French normalization, Tunisian Darija synonyms, governorate/category filters and truthful result counts.
5. **Favorites, saved searches, alerts, messaging and reviews:** only after identity and listing access rules are tested.

## Current verified scope

- Next.js/React frontend scaffold.
- Arabic/French category interface.
- Eight top-level categories and bilingual subcategory labels.
- Category search can match subcategory terms.
- Listing draft validation covers product/service/job, the eight category slugs and all 24 governorate slugs.
- No production database, authentication, listing persistence, media storage, moderation console or public publishing is implemented.

## Sources reviewed

- Osclass repository and feature/architecture description: https://github.com/osclass-classifieds/Osclass
- Osclass documentation: https://docs.osclass-classifieds.com/introduction-to-osclass-i2
- HivePress repository and GPL-3.0 identification: https://github.com/hivepress/hivepress
- Tayara public category/navigation reference: https://www.tayara.tn/
