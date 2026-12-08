# Catalogue rollout — status and release gates

## Current repository state

- Working branch: `catalogue-feed-draft`
- Pull request: #12 — remains open and draft
- Catalogue items: 14
- Artwork: 14 individual PNGs committed under `catalog/images/`
- Image map: `image-map.csv`
- Feed: `alphamoon-meta-catalogue-draft.csv`
- Feed image links: mapped to the matching raw GitHub image URLs on this branch
- Main branch: unchanged by this rollout work

## Item groups

- Core services: AM-SRV-01 through AM-SRV-06
- Starter packages: AM-PRD-01 through AM-PRD-04
- Digital products: AM-DIG-01 through AM-DIG-04

## Work completed

1. Confirmed all 14 artwork files exist in the branch.
2. Confirmed the feed has 14 item IDs and matching image URL paths.
3. Confirmed the image map lists the same 14 item IDs and filenames.
4. Kept all prices blank rather than inventing commercial pricing.
5. Kept the branch and pull request separate from `main`.

## Remaining blockers before Meta import

1. Obtain real prices where Meta requires them. All 14 price cells are currently blank. Do not use zero as a placeholder.
2. Decide whether to maintain separate Commerce Manager catalogues for professional services and digital products/apps/software. Meta's catalogue setup distinguishes these item types.
3. Map the items to valid categories for the chosen catalogue type using Commerce Manager's field mapping and diagnostics.
4. Open every destination URL in a browser and verify that it loads, matches the item and has a clear enquiry or product action.
5. In Commerce Manager, confirm business eligibility, country availability, item approval and WhatsApp catalogue availability.
6. Import the validated feed, review item diagnostics, and only then connect the approved catalogue to WhatsApp Business.

## Release boundary

No Commerce Manager import, WhatsApp connection, PR merge or production deployment is represented as completed by this repository update. Keep PR #12 open and unmerged until the owner approves the validated release.
