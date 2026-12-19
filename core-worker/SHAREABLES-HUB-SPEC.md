# Alphamoon Core — Shareables Hub

## Purpose
A central, versioned source of truth for shared content, assets, brand identity, design tokens, links, and product configuration consumed by Alphamoon products.

## Access model
- Public/product read access: authenticated product API keys can read published shareables only.
- Team read access: authenticated Core users can browse all published shareables in the dashboard.
- Admin write access: only Core administrators can create, update, archive/delete, publish, and change defaults.
- No product client may write to the Core database.
- Keep admin identity separate from product API-key identity.
- Store API keys as hashes; show the raw key only once at creation. Support scopes, per-key revocation, expiry and rotation.
- Prefer Cloudflare Access for dashboard login/MFA. Enforce admin authorization server-side on every mutation.

## Shareable categories
1. Brand identity: brand name, tagline, logo variants, icon, brand descriptions.
2. Design system: default colour palettes, semantic tokens, typography/font pairs, font weights, spacing, radii, shadows, component style preferences.
3. Assets: images, SVGs, documents, downloadable files, asset metadata, alt text, version and usage rights.
4. Business/contact: address, phone, email, support contact, office hours, map links. Fields may be marked TBD/unpublished.
5. Links: website, social profiles, app stores, documentation, support, legal/privacy links.
6. Product defaults: shared placeholders, empty states, default labels, date/number formats, locale, timezone and feature defaults.
7. Content snippets: reusable descriptions, notices, CTA labels, footer text and legal copy.
8. Integrations/config: non-secret public settings and endpoint references. Never store secrets or private tokens as shareables.

## Data model
- shareable_categories: id, slug, name, description, sort_order, active.
- shareables: id, category_id, key, title, value_json, summary, status (draft/published/archived), tags, version, created_by, updated_by, created_at, updated_at, published_at.
- assets: id, storage_key, filename, mime_type, size_bytes, checksum, alt_text, metadata_json, status, version.
- product_clients: id, product_key, display_name, status, allowed_origins, created_at, revoked_at.
- api_keys: id, product_client_id, key_hash, key_prefix, scopes_json, expires_at, last_used_at, revoked_at, created_by.
- access_logs: id, api_key_id, product_client_id, route, method, status_code, request_id, ip_hash, user_agent_summary, created_at.
- admin_audit_logs: id, admin_id, action, entity_type, entity_id, before_json, after_json, created_at.
- settings: key, value_json, updated_by, updated_at.

## API principles
- Version API under /api/v1.
- Read endpoints: GET /shareables, GET /shareables/:key, GET /categories, GET /assets/:id/metadata.
- Product key auth via Authorization: Bearer <key>; never put keys in URLs or browser-visible source code.
- Scope keys to specific product and read permissions. Apply rate limits and origin restrictions as defence-in-depth, not as a replacement for key authentication.
- Support category, tag, status and key filters; pagination; ETag/If-None-Match; explicit version metadata.
- Do not expose drafts, archived items or admin-only metadata to product keys.
- Dashboard writes use authenticated admin session + CSRF protection; all write endpoints reject product API keys.
- Admin CRUD: categories, shareables, assets, links, defaults, product clients and API keys.
- Record every admin mutation in admin_audit_logs.

## Access log retention
- Retain detailed API access logs for 30 days, then automatically purge them.
- Keep admin audit events separately for a longer configurable retention period; do not purge them with API logs.
- Avoid storing raw API keys, full request bodies, secrets or unnecessary personal data in logs.
- Provide admin filters by product, key, route, status and date; show usage counts and last-used timestamps.

## Admin dashboard
- Overview: active products, published shareables, API usage, errors and key health.
- Shareables manager: category filter, search, draft/publish/archive, version history and preview.
- Brand kit: colour tokens, font pairs, logo and asset library.
- Business profile: contact/address fields with TBD and publish controls.
- Links manager: CRUD, ordering, labels and product visibility.
- Product/API access: register products, issue scoped keys, rotate/revoke keys, allowed origins.
- Logs: 30-day API access log viewer and separate admin audit history.
- Settings: global defaults and per-product overrides. Global defaults apply unless a product-specific override exists.

## Initial default content (editable by admins)
- Brand: Alphamoon Enterprises.
- Positioning: Ideas. Strategy. Growth.
- Preferred visual direction: editorial, spacious, warm off-white (#F6F3EE), deep charcoal (#1A1A1A), muted warm gold (#C28B37).
- Suggested heading/body font pair: Manrope + Inter (confirm licensing and availability before bundling; use robust system fallbacks).
- Address, phone, email, support contact and other unconfirmed business details: TBD; never invent or publish.
- Store palettes as semantic tokens (background, surface, text, muted, primary, accent, border, success, warning, danger), not just a single colour value.

## Security and operational requirements
- Validate JSON schemas and size limits for every write.
- Use parameterized SQL, prepared statements and atomic D1 batches/transactions for related writes.
- Verify Access JWT issuer, audience, signature, expiry and not-before.
- Keep Cloudflare secrets in Worker secrets, not repository files.
- Add rate limiting, request IDs, structured error responses, security headers and CORS allowlist.
- Use object storage (e.g. R2) for binary assets; D1 stores metadata and references.
- Add backups, migration discipline, health endpoint, monitoring and deployment smoke tests.
- Document API key rotation and incident response.

## Rollout
1. Provision D1 and R2, configure Worker secrets and Cloudflare Access.
2. Implement schema/migrations and seed only confirmed defaults.
3. Implement admin dashboard and admin-only CRUD.
4. Implement product registration and scoped API-key authentication.
5. Implement read APIs, category filtering, caching and SDK.
6. Implement 30-day access-log expiry and separate admin audit retention.
7. Connect one pilot product, validate permissions, then onboard the rest.
8. Deploy to production only after security tests and smoke tests pass.
