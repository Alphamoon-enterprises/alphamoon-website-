# Alphamoon Meta catalogue feed — draft

This folder contains a draft feed assembled from the catalogue data supplied for Alphamoon Enterprises.

## Files

- `alphamoon-meta-catalogue-draft.csv` — 14 catalogue rows across Core Services, Starter Kits & Digital Products, and Our Products.

## Validation status: NOT READY TO IMPORT

The CSV is syntactically structured with 18 columns, 14 unique item IDs, UTF-8 text, and quoted fields escaped for CSV. It is intentionally a draft, not a production feed.

### Blocking items

1. **Quote-only pricing:** the `price` field is blank for all 14 entries. Meta's standard product catalogue feed requires a price in number + ISO currency format (for example, `1000.00 INR`). Do not replace this with `0.00 INR` unless the item is genuinely free. Add an actual starting/flat price, or confirm a different Meta-supported catalogue path for quote-only services before import.
2. **Service taxonomy:** the supplied `fb_product_category` value `services` is not verified as a valid Meta category value. Confirm the accepted category taxonomy in Commerce Manager's feed mapping/diagnostics before relying on it.
3. **Temporary artwork:** current `image_link` URLs are brief placeholders that encode poster-art direction as text. They are not final editorial catalogue artwork. Replace them with publicly accessible, final images (prefer clean 1:1 images without embedded copy) before production.
4. **Service-page mapping:** the current feed groups/labels do not exactly mirror the live website's six service cards. In particular, the website combines digital marketing and campaigns, and lists software development and web development separately. Confirm whether the catalogue should follow the website structure or the supplied catalogue naming.
5. **Product readiness:** Parrot 2, Smolr, Paprly and Tripzy are included because they were in the supplied data. Confirm each is ready for public catalogue display and that its destination page is live.

### Other notes

- `description` contains plain text; `rich_text_description` contains limited HTML.
- `status=active` and `visibility=published` are retained from the supplied draft. Check whether `visibility` is needed for the selected Meta feed type.
- Product URLs are pointed to individual product pages where present; the Tripzy card currently links to the homepage products section because it does not have a dedicated linked card page in the inspected homepage markup.
- The feed is not connected to Commerce Manager or WhatsApp by this change.

## Before import

Resolve the blockers, validate the feed using Meta Commerce Manager's field mapping and item diagnostics, and only then schedule a feed URL. Do not treat a successful CSV parse as confirmation that Meta accepts every field or that these service listings are eligible for WhatsApp catalogue display.
