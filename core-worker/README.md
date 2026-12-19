# Alphamoon Core

A shared API for Alphamoon Pages projects (Workspace, Doc Mentor and future tools).

## Deploy

1. Create a Cloudflare D1 database named `alphamoon-core`.
2. Replace `database_id` in `wrangler.toml`.
3. Configure Worker variables:
   - `ACCESS_TEAM_DOMAIN`: e.g. `your-team.cloudflareaccess.com`
   - `ACCESS_AUD`: Access application audience tag for the Worker hostname
   - `ALLOWED_ORIGINS`: JSON array of exact HTTPS origins, e.g. `["https://alpha-moon.pages.dev","https://doc-mentor.pages.dev"]`
   - `USER_ROLES`: JSON map of authorised emails to roles, e.g. `{"admin@example.com":"admin","member@example.com":"member"}`
4. Protect the Worker hostname with a Cloudflare Access application. Use the same Access identity policy for every approved Pages project.
5. Apply the D1 migration with Wrangler: `npx wrangler d1 migrations apply alphamoon-core --remote`.
6. Deploy from this directory: `npx wrangler deploy`.

The Worker validates the Cloudflare Access JWT signature, issuer, expiry and audience. Do not replace this with a client-supplied email header. Set Access policy and CORS allowlist deliberately; CORS is not authentication.

## API

- `GET/POST /v1/records`
- `GET/POST /v1/crew` (admin writes)
- `GET/POST /v1/clients` (admin writes)
- `GET/POST /v1/suggestions`
- `PATCH /v1/suggestions` with `{ "id": 1, "decision": "approve" | "reject" }`
- `GET /v1/tasks`

A task is created only when every email in `USER_ROLES` has an explicit approval vote. Ensure Mithran and every other authorised member are included in that map. Admin is a role, not an automatic approval.

Browser calls must use `credentials: "include"` and the Worker hostname must be covered by Cloudflare Access. Each Pages origin must be listed exactly in `ALLOWED_ORIGINS`.

## Important

This is the first API foundation. Configure the Worker, Access application, D1 database and environment values before connecting production Pages clients. Keep private account details out of API responses and never store passwords or tokens in D1.
