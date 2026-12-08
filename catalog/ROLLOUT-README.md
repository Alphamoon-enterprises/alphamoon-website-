# Catalogue rollout — status and release gates

## Current state

- Branch: `catalogue-feed-draft`
- Pull request #12: open and draft
- Master catalogue: 14 items
- Provisional service feed: 10 items
- Provisional digital-products feed: 4 items
- Artwork: all 14 PNGs committed under `catalog/images/`
- Image map: 14 item-to-file mappings
- Main branch: unchanged by this rollout work

## Work completed in the branch

1. Verified all 14 artwork files exist in GitHub.
2. Verified the master feed and image map each contain 14 matching item IDs.
3. Verified all master-feed image URLs use the corresponding raw GitHub path; no placeholder image URLs remain.
4. Created provisional feed splits: 10 services/starter packages and 4 digital products.
5. Corrected the product name to Paperly and normalized the Alphamoon Enterprises brand spelling.
6. Updated this rollout documentation to reflect the actual repository state.

## Remaining blockers before Meta import

1. **Pricing:** all 14 price cells remain blank. Obtain actual approved prices or confirm a Meta-supported quote-based workflow. Never use zero as a placeholder.
2. **Catalogue type:** confirm whether Commerce Manager should use separate Professional Services and Digital Products / Apps & Software catalogues. The two feed splits are provisional, not yet Meta-validated.
3. **Category mapping:** validate every category and field in Commerce Manager's feed mapping and item diagnostics.
4. **Destination QA:** open all 14 links in a browser on mobile and desktop; verify matching content, working enquiry/product actions and no broken routes.
5. **Meta account checks:** verify business portfolio permissions, country availability, commerce eligibility and WhatsApp catalogue support.
6. **Import and connect:** upload the approved feed(s), resolve diagnostics, then connect the approved catalogue(s) to WhatsApp Business.

## Release boundary

No Commerce Manager import, WhatsApp connection, PR merge or production deployment is represented as completed. Keep PR #12 open and unmerged until the release gates are complete and the owner approves the rollout.
