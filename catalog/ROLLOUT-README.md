# Catalogue rollout package

The complete 14-image rollout archive is prepared outside this repository. It contains the 14 renamed PNGs, the image map, a 14-item CSV with final raw-image URL mappings, and rollout instructions.

## Required repository placement

Extract the archive at the repository root. It must create:
- `catalog/alphamoon-meta-catalogue-draft.csv`
- `catalog/image-map.csv`
- `catalog/images/AM-SRV-01.png` through `AM-SRV-06.png`
- `catalog/images/AM-PRD-01.png` through `AM-PRD-04.png`
- `catalog/images/AM-DIG-01.png` through `AM-DIG-04.png`

The CSV's raw image URLs target the `catalogue-feed-draft` branch. They will resolve only after the 14 PNGs are committed there.

## Meta import gate

The 14 offers are quote-based and their CSV price fields are intentionally blank. Do not substitute zero or a nominal amount. Confirm a Meta-supported service catalogue/feed route and the category taxonomy before importing. The artwork/feed package is prepared; Commerce Manager import and WhatsApp connection are not yet completed.

## Release sequence

1. Commit the extracted `catalog/` folder to `catalogue-feed-draft`.
2. Verify all 14 raw image URLs return successfully.
3. Resolve Meta price and category validation.
4. Import the validated feed into Commerce Manager.
5. Connect the approved catalogue to WhatsApp Business.
6. Merge to `main` only after the feed is accepted and the image URLs are live.
