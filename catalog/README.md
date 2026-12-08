# Alphamoon Meta catalogue — working draft

This branch contains a 14-item catalogue working set for Alphamoon Enterprises.

## Repository contents

- `alphamoon-meta-catalogue-draft.csv` — 14 item records: 6 core services, 4 starter packages and 4 in-house digital products.
- `image-map.csv` — item ID to committed artwork filename and public raw-image URL.
- `images/` — all 14 individual PNG artworks, named by catalogue item ID.
- `ROLLOUT-README.md` — rollout status, validation and release gates.

## Verified in this branch

- 14 unique item IDs are present in the CSV.
- All 14 mapped image files exist under `catalog/images/`.
- The CSV `image_link` values point to the corresponding raw GitHub files on this branch.
- Artwork is square PNG, 1536 × 1536 px.
- The branch is a draft and is not merged into `main`.

## Not ready for Meta import

The feed is intentionally not marked production-ready.

1. **Price is missing for all 14 items.** Meta's catalogue data guidance requires a price in number + ISO currency format for product listings. These services and software are quote-based / pricing not yet confirmed. Do not enter zero or invent a starting price. Confirm a Meta-supported approach for quote-based professional services and provide real prices for any items that require them.
2. **Catalogue type needs to be selected correctly.** Meta distinguishes professional services from digital products/apps and software. The 14-item master list mixes these types. Confirm the intended Commerce Manager catalogue type and whether separate service and software catalogues are required before import.
3. **Category mapping must be validated in Commerce Manager.** The current `fb_product_category=services` values are working labels, not verified Meta taxonomy values. Map each item to the category options accepted by the selected catalogue type.
4. **Destination URLs need a live browser check.** Confirm each product/service destination is public, loads correctly on mobile, and describes the matching offer. Tripzy currently points to the homepage products section because no dedicated product page is included in this repository snapshot.
5. **Item eligibility and account availability are Meta-side checks.** Validate the business portfolio, country availability, commerce eligibility, item diagnostics and WhatsApp catalogue support in Commerce Manager.

## Important

- Do not replace missing prices with `0.00 INR` or a nominal amount.
- Do not claim Meta approval based on a valid CSV or working image URLs.
- Do not merge this branch into `main` until the feed has passed Meta diagnostics and the owner approves release.
