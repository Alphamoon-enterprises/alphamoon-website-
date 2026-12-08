# Alphamoon catalogue artwork

Fourteen 1536 × 1536 PNG catalogue artworks have been prepared and renamed by catalogue item ID.

## Repository layout

`catalog/images/AM-SRV-01.png` through `AM-DIG-04.png`

## Mapping

See `image-map.csv` for the exact source-to-item mapping and intended raw GitHub URLs.

## Upload status

The PNG files are packaged in the supplied `alphamoon-catalogue-images-14.zip`. They are not yet present in this repository. Extract the archive at the repository root so that its `catalog/images/` folder is added to this branch. After that, update the feed's `image_link` fields to the URLs in `image-map.csv`.

## Meta readiness

The catalogue feed remains a draft. The 14 price fields are blank because the offers are quote-based; this must be resolved using a Meta-supported approach before import. Validate category taxonomy and item eligibility in Commerce Manager as well.
