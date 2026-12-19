# Alphamoon Control Room — Build checklist

## Phase 1 — Workspace structure
- [x] Keep the live Cloudflare Pages read-only API connection.
- [x] Add a desktop sidebar and mobile slide-out sidebar.
- [x] Lock default landing view to Overview.
- [x] Show projects updated in the last 24 hours first, newest first.
- [x] Add All Projects view with search.
- [x] Add Live Websites view for production and preview URLs.
- [x] Add Git Repositories view for source and branch details.
- [x] Add Alpha-Copilot view with dashboard-aware quick answers.
- [x] Add My Tasks starter checklist.
- [x] Add Integrations status view.
- [x] Add Settings & Appearance view.
- [x] Support Classic / Modern layout and Warm Light / Night themes.
- [x] Use Alphamoon logo and preserved Keshu master portrait.
- [x] Keep project cards sharp-cornered in Classic and soft in Modern.

## Phase 2 — Security and persistence
- [ ] Re-enable authentication / access protection for project metadata before treating the dashboard as private.
- [ ] Persist appearance preferences across devices.
- [ ] Store and edit tasks persistently.
- [ ] Add project-specific deployment history and version details.
- [ ] Connect Alpha-Copilot to a secured AI provider endpoint with server-side secrets and request limits.
- [ ] Add assistant conversation history.

## Data notes
- Build identifier currently displays the deployment commit SHA, not a semantic application version.
- Project data comes from the read-only Cloudflare Pages Function.
- The endpoint is currently temporarily unauthenticated; do not expose private project metadata until access protection is restored.
- The task checklist is currently a starter UI and does not persist changes.
- Alpha-Copilot currently answers using the live Cloudflare project snapshot; open-ended AI is not connected yet.
