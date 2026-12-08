# Catalogue rollout package

This branch contains the 14-item draft catalogue feed, the item-to-image map, rollout notes, and all 14 individual PNG artwork files under `catalog/images/`.

## Artwork

- `AM-SRV-01.png` through `AM-SRV-06.png`
- `AM-PRD-01.png` through `AM-PRD-04.png`
- `AM-DIG-01.png` through `AM-DIG-04.png`

The 14 PNGs are crops from the supplied editorial collage. The CSV's `image_link` fields now point to their raw GitHub URLs on this branch.

## Meta import gate

The 14 offers are quote-based and their CSV price fields are intentionally blank. Do not substitute zero or a nominal amount. Confirm a Meta-supported service catalogue/feed route and the category taxonomy before importing. Commerce Manager import and WhatsApp connection have not been completed.

## Release sequence

1. Verify all 14 raw image URLs return successfully.
2. Resolve Meta price and category validation.
3. Import the validated feed into Commerce Manager.
4. Connect the approved catalogue to WhatsApp Business.
5. Merge to `main` only after the feed is accepted and the image URLs are live.

The pull request must remain unmerged until the release gates are complete.
