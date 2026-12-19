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


## Phase 3 — Team collaboration and governance
- [x] Add a Change Log view for Cloudflare deployment activity, newest first.
- [ ] Extend the Change Log to record authenticated user actions, actor identity, affected item, and before/after details.
- [ ] Make the Change Log searchable/filterable by date, user, project, and event type; distinguish user actions from automated/system events.
- [x] Replace the starter My Tasks heading with a team To-do and task-suggestion interface (local preview only).
- [x] Add a task suggestion form with title and context (local preview only).
- [ ] Add authenticated user identity, priority, and optional project link to suggestions.
- [x] Show submitted local-preview suggestions separately from official To-do items.
- [ ] Persist pending proposals in shared storage and enforce the unanimous approval gate server-side.
- [ ] Require approval from every currently authorised team member, including an explicit Mithran approval, before a suggestion becomes an official To-do.
- [ ] Show each person's approval state and retain the proposal/decision history in the Change Log.
- [ ] Define how membership changes affect pending votes (for example, freeze the eligible voter list when a proposal is submitted) before implementation.
- [x] Add a floating chat-head launcher and dismissible pop-up with a ChatGPT webview attempt and open-in-new-tab fallback.
- [x] Test embedded ChatGPT using the user-provided mobile screenshot; iframe is blocked by the destination.
- [x] Replace the broken iframe with a clear launch panel and direct ChatGPT browser-tab link.
- [ ] Verify the revised pop-up after the next Cloudflare Pages deployment.
- [ ] If ChatGPT blocks iframe/webview embedding or the experience is unreliable, use a secured API-powered assistant in the same pop-up instead; never expose API keys in client-side code.
- [ ] Keep the assistant panel available across Control Room views without obscuring primary navigation or content.

## Collaboration rules
- A suggestion is not a task until all eligible authorised users have approved it, including Mithran.
- Record who suggested it, who approved/rejected it, and when; do not silently convert suggestions into tasks.
- Approved items enter the shared To-do list and receive an owner, status, and due date when assigned.

## Data notes
- Build identifier currently displays the deployment commit SHA, not a semantic application version.
- Project data comes from the read-only Cloudflare Pages Function.
- The endpoint is currently temporarily unauthenticated; do not expose private project metadata until access protection is restored.
- The task checklist is currently a starter UI and does not persist changes.
- Alpha-Copilot currently answers using the live Cloudflare project snapshot; open-ended AI is not connected yet.


## Implementation boundary
- The Change Log currently displays Cloudflare deployment events only; authenticated user/system audit events require a protected backend.
- Task suggestions currently use this browser's localStorage for UI preview only. They are not shared, votes are not recorded, and no suggestion can become an official task yet.
- The ChatGPT pop-up attempts to load https://chatgpt.com in an iframe. If ChatGPT blocks embedding, users can open it in a new tab. This must be tested in the deployed browser/device.
- Do not represent the Control Room as a secure collaborative workspace until authentication, role management, shared persistence, and server-enforced unanimous approval are implemented.


## Live event log implementation
- [x] Add a D1-backed Pages Function at /api/admin/log for bounded event writes and recent-event reads.
- [x] Add SQL migration at migrations/0001_control_room_logs.sql.
- [x] Add client polling every 10 seconds and capture dashboard-open, JavaScript-error, and unhandled-rejection events.
- [ ] Create a Cloudflare D1 database, apply the migration, and bind it to Pages as CONTROL_ROOM_DB.
- [ ] Protect /admin/* and /api/admin/* with a Cloudflare Access application before use. The endpoint reads the Access identity header and must never be exposed outside Access.
- [ ] Validate the Cloudflare Access JWT server-side (team domain and audience) before trusting identity headers; do not rely on a bare header if the route is not protected by Access.
- [ ] Add rate limits, retention policy, and server-side audit coverage for task approvals and administrative changes.

## Live log safety notes
- The API requires a D1 binding and an Access identity header; it is not production-ready until Cloudflare Access and JWT validation are configured.
- The current browser reports dashboard-open and JavaScript errors only. Do not log passwords, tokens, message contents, or sensitive personal data.
- This is a backend event log, not a file that the assistant continuously watches. The dashboard polls it; entries can be inspected when the user shares access/results in a conversation.


## Temporary handover log
- See `admin/live-log.json` for the lightweight development-session log. Update it when making material project changes; it is not a live runtime log.
