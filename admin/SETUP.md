# Alphamoon Control Room — setup (no billing / no Zero Trust)

The private dashboard is at `/admin/`. Authentication is handled by Pages Functions using a signed, HttpOnly session cookie. No Cloudflare Zero Trust activation or payment method is required for this approach.

## Add these under Workers & Pages → alpha-moon → Settings → Variables and Secrets

Add all values to the Pages project environment (Production; add Preview too only if you intend to test on preview deployments):

| Name | Type | Purpose |
|---|---|---|
| `CF_API_TOKEN` | Secret | Existing read-only `dash-alpha-monitor` token |
| `CF_ACCOUNT_ID` | Text | Alphamoon Cloudflare account ID |
| `ADMIN_USERNAME` | Secret | Admin login username |
| `ADMIN_PASSWORD` | Secret | A strong, unique admin password |
| `ADMIN_SESSION_SECRET` | Secret | Random secret of at least 32 characters |

Do not put any secret in GitHub, frontend code, screenshots, or chat. You may use the username `Admin`; choose a fresh password rather than reusing a password exposed in previous chat context. Generate the session secret with a password manager's random generator.

## Login and API

- Login: `POST /api/admin/login`
- Session check: `GET /api/admin/session`
- Logout: `POST /api/admin/logout`
- Cloudflare data: `GET /api/admin/cloudflare`

The API token remains server-side. The dashboard only requests Pages projects and deployment metadata. It has no deployment, delete, DNS, or account-editing controls.

## Important production hardening

Before putting this on a public URL, add a Cloudflare WAF/rate-limiting rule for `/api/admin/login` to slow repeated password guesses. Use a strong unique password. The session expires after eight hours and uses Secure, HttpOnly, SameSite=Strict cookie flags. This simple login does not provide Google sign-in or multi-factor authentication yet.

After adding/changing variables, trigger a new Pages deployment. Open `https://alpha-moon.pages.dev/admin/` and sign in. If login returns 503, check the three admin secrets. If project data returns 503, check `CF_API_TOKEN` and `CF_ACCOUNT_ID`. If data returns 502, inspect Pages Function logs and verify the token's Pages Read permission.
