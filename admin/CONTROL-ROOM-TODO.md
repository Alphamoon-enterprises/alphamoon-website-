# Alphamoon Control Room — Build checklist

## Phase 1 — Dashboard experience
- [x] Keep the live Cloudflare Pages API connection.
- [x] Replace the horizontally scrolling deployments table with recent project cards.
- [x] Show only projects with a deployment update in the last 24 hours.
- [x] Sort cards newest update first.
- [x] Show production and preview links, Git repository, branch and short build/commit reference.
- [x] Make each project card open its production/live Pages URL.
- [x] Add Classic / Modern appearance selection.
- [x] Use the existing Alphamoon logo asset.
- [x] Add responsive layout and settings entry.
- [x] Add Alpha-Copilot panel shell and astronaut chat-head artwork.
- [ ] Replace the temporary avatar fallback with the approved master-keshu image.
- [ ] Connect Alpha-Copilot to a secured AI provider endpoint.

## Phase 2 — Settings and assistant
- [ ] Persist appearance and layout preferences across devices.
- [ ] Add proper account authentication before enabling AI requests.
- [ ] Add secure server-side AI key and request limits.
- [ ] Add Copilot context actions: explain deployment, compare builds, find live URL, inspect branch.
- [ ] Add assistant conversation history.

## Data notes
- “Build” currently uses the deployment commit hash (short SHA). It is not a semantic app version such as 1.2.3.
- Cloudflare project/deployment metadata is currently served by the temporary unauthenticated read-only endpoint. Re-enable access protection before treating the Control Room as private.
- The approved Keshu master image was not found in this website repository at the previously referenced paths. Do not substitute a generated avatar.
