# Catalogue rollout package

This branch contains the draft catalogue feed, item-to-image map, and rollout notes. The supplied 14-tile artwork collage has been split into 14 square PNG assets locally, but those binary files are not yet committed under `catalog/images/`.

## Required repository placement

Commit these files under `catalog/images/`:

- `AM-SRV-01.png` through `AM-SRV-06.png`
- `AM-PRD-01.png` through `AM-PRD-04.png`
- `AM-DIG-01.png` through `AM-DIG-04.png`

See `image-map.csv` for the intended public raw-image URLs. The CSV's current `image_link` values remain placeholders until the images are committed and verified.

## Meta import gate

The 14 offers are quote-based and their CSV price fields are intentionally blank. Do not substitute zero or a nominal amount. Confirm a Meta-supported service catalogue/feed route and the category taxonomy before importing. Commerce Manager import and WhatsApp connection have not been completed.

## Release sequence

1. Commit all 14 PNG files to `catalog/images/` on `catalogue-feed-draft`.
2. Replace the placeholder `image_link` values in the CSV with the verified raw GitHub URLs.
3. Verify all 14 raw image URLs return successfully.
4. Resolve Meta price and category validation.
5. Import the validated feed into Commerce Manager.
6. Connect the approved catalogue to WhatsApp Business.
7. Merge to `main` only after the feed is accepted and the image URLs are live.

The pull request must remain unmerged until the release gates are complete.
