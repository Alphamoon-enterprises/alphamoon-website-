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
- [ ] Add a Change Log view that records meaningful Control Room changes with timestamp, actor, action, affected item, and before/after details where appropriate.
- [ ] Make the Change Log searchable/filterable by date, user, project, and event type; distinguish user actions from automated/system events.
- [ ] Replace the starter My Tasks checklist with a collaborative task proposal workflow.
- [ ] Allow any authorised user to suggest a task with a title, context, priority, and optional project link.
- [ ] Keep new proposals in a Pending Suggestions queue; do not add them to the official To-do list until consensus is reached.
- [ ] Require approval from every currently authorised team member, including an explicit Mithran approval, before a suggestion becomes an official To-do.
- [ ] Show each person's approval state and retain the proposal/decision history in the Change Log.
- [ ] Define how membership changes affect pending votes (for example, freeze the eligible voter list when a proposal is submitted) before implementation.
- [ ] Add a floating chat-head launcher that opens a compact, dismissible assistant pop-up panel.
- [ ] Prototype loading ChatGPT inside the panel using a webview/embedded browser, and verify sign-in, cookies, mobile behaviour, and embedding restrictions.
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
