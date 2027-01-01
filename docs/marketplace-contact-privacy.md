# Cerca contact preferences and privacy

Status: tested domain helper only; not connected to accounts, listings, messaging or a backend.

## Defaults and consent
- New listings default to internal contact only.
- WhatsApp and phone-call options require explicit seller selection.
- A WhatsApp link is generated only when the seller opted in and supplied a valid phone number.
- A phone-call link requires the seller to explicitly set phone visibility to public.
- Never include a raw phone number in public listing JSON by default.
- Do not infer consent from a phone number being present in a profile or signup form.

## Data contract
A listing may store:
- `methods`: one or more of `internal`, `whatsapp`, `phone_call`.
- `phone`: private normalized contact value, accessible only to trusted server code.
- `phoneVisibility`: `private` or `public`; public visibility is required for `phone_call`.

The server must derive listing ownership from the verified session and reject contact preference changes by non-owners. Public responses should return only the allowed contact actions, not the private source phone field.

## Current implementation
`lib/marketplace/contact-preferences.mjs` validates preferences and builds safe action links. Tests cover defaults, explicit opt-in, Tunisia's +216 default country code, visibility, invalid methods and URL encoding. This helper is not an authorization boundary and is not wired into the frontend or database. Server-side ownership checks, rate limits, privacy policy and abuse controls remain required.
