# Alphamoon Control Room — setup

The Control Room lives at `/admin/`. It is intentionally not linked from the public navigation and is marked `noindex`. A hidden URL is not authentication: protect both `/admin/*` and `/api/admin/*` with Cloudflare Access before using it with account data.

## 1. Configure Cloudflare Access

Create a self-hosted Access application for `alpha-moon.pages.dev/admin/*` and another application (or a matching protected path policy) for `alpha-moon.pages.dev/api/admin/*`. Use the same Access team and an allow policy limited to the admin's identity. Enable Google as an identity provider if desired. Cloudflare Access supplies the login experience; do not implement credentials in browser JavaScript.

Copy the Access application's AUD tag and your team domain (for example, `your-team.cloudflareaccess.com`).

## 2. Add Pages environment variables

In Cloudflare Dashboard → Workers & Pages → alpha-moon → Settings → Variables and Secrets, add these as encrypted secrets/variables:

- `CF_API_TOKEN` — the read-only API token. Never put this in the repository or frontend.
- `CF_ACCOUNT_ID` — the Alphamoon Cloudflare Account ID.
- `CF_ACCESS_TEAM_DOMAIN` — team domain only, e.g. `your-team.cloudflareaccess.com`.
- `CF_ACCESS_AUD` — the AUD tag for the Access application protecting the API route.

The API token should have Cloudflare Pages: Read. The Pages function independently verifies the Cloudflare Access JWT before it uses the token.

## 3. Deploy and test

Deploy the Pages project from the main branch. Open `https://alpha-moon.pages.dev/admin/`. After Access authentication, the dashboard requests `/api/admin/cloudflare`. It returns Pages projects, production branch, custom domains, and up to ten recent deployments per project.

If the API returns 401, check Access protection and the team domain/AUD. If it returns 503, check the API token and Account ID secrets. If it returns 502, inspect the Pages Function logs and confirm the token's Pages Read permission.

## Security notes

- The dashboard is read-only. It has no deploy, delete, edit, or DNS actions.
- Do not share the API token in chat, screenshots, source control, or browser storage.
- The account token is stored server-side as a Cloudflare secret.
- The browser never receives the Cloudflare API token.
- The Access JWT is verified against the team's published signing keys, issuer, expiry, and app AUD.
- The API route must be covered by Cloudflare Access, not merely the HTML page.
