# Alphamoon Meta catalogue — working draft

This branch contains a 14-item master catalogue and two provisional feed splits for Commerce Manager planning.

## Files

- `alphamoon-meta-catalogue-draft.csv` — master list of all 14 items.
- `professional-services-feed-draft.csv` — 10 core-service and starter-package records.
- `digital-products-feed-draft.csv` — 4 in-house software/product records.
- `image-map.csv` — item ID to committed artwork filename and public raw-image URL.
- `images/` — all 14 individual PNG artworks named by item ID.
- `ROLLOUT-README.md` — current status and release gates.

## Verified repository checks

- Master CSV: 14 records and 14 unique IDs.
- Service split: 10 records.
- Digital product split: 4 records.
- Image map: 14 records matching the catalogue IDs.
- All 14 PNG files exist in `catalog/images/`, square at 1536 × 1536 px.
- Master CSV image links point to the matching raw GitHub image files on this branch.
- No placeholder image URLs remain.
- Product naming uses **Paperly** consistently.

## Import status: NOT READY

The split files are planning drafts, not approved production feeds.

1. **Price is missing for all 14 items.** Meta's catalogue data guidance requires price information for product listings. These offers are quote-based or have no confirmed public price. Do not enter zero or invent a starting price. Confirm the accepted workflow for quote-based professional services and provide real prices wherever required.
2. **Catalogue type must be confirmed.** Meta distinguishes professional services from digital products/apps and software. The two split files are separated on that basis as a provisional structure; confirm the exact catalogue types available in this business portfolio before importing.
3. **Category mapping is unverified.** The current `fb_product_category` values are working labels, not confirmed Meta taxonomy values. Use Commerce Manager field mapping and item diagnostics.
4. **Destination pages require a live browser check.** Verify every item URL on mobile and desktop, and ensure each destination describes the matching offer. Tripzy currently links to the homepage products section because a dedicated product page is not included in this repository snapshot.
5. **Account eligibility is Meta-side.** Confirm business portfolio control, country availability, commerce eligibility, item approval and WhatsApp catalogue availability in Commerce Manager.

## Do not

- Replace missing prices with `0.00 INR` or a nominal amount.
- Treat a valid CSV or working image URL as Meta approval.
- Merge this branch into `main` before the feed passes Meta diagnostics and the owner approves release.
