# Arcane Cardworks Product Manager

A small, client-side catalog utility for loading, reviewing, editing, and exporting Arcane Cardworks products. Product data is processed in your browser and is not uploaded to a server.

**Demo:** [Watch the demo on YouTube](https://youtu.be/sAIZf_PwSDs)

## Run the application

1. Keep `index.html`, `styles.css`, and `app.js` in the same folder.
2. Open `index.html` in a modern browser.
3. If your browser restricts local-file behavior, serve the folder with any static HTTP server and open the local address it provides. No build step or package installation is required.

The Lato font is loaded from Google Fonts when an internet connection is available; a system sans-serif font is used as a fallback.

## Use the catalog

1. Select **Load JSON file** and choose a catalog file ending in `.json`.
2. Review the filename, product count, and any record-level import issues in the file manager.
3. Search across product fields with the product-list search box.
4. Choose **Add new product** or **Edit** to open the product form. Save applies valid changes; Cancel or Escape discards the form draft.
5. Use each row’s stock action to switch between **In Stock** and **Out of Stock**. The quantity is an independent value and is not changed by the stock action.
6. Choose **Delete** and confirm to remove a product.
7. Choose **Save JSON** to download the current catalog. The app downloads a new file named `arcane-cw-products.json`; it does not overwrite the source file.

Loading another catalog while the current catalog has unsaved edits requires confirmation. Canceling keeps the current catalog. A failed import also leaves the current catalog unchanged.

## JSON format and validation assumptions

The application expects a top-level JSON array. Each product uses these fields:

| Field | Type | Requirement |
| --- | --- | --- |
| `id` | String (safe integer values in imported JSON are converted to strings) | Required and unique |
| `name` | String | Required |
| `imageUrl` | String | Optional; if provided, must be an HTTP or HTTPS URL |
| `description` | String | Optional |
| `price` | Number | Required, non-negative, and no more than two decimal places |
| `inStock` | Boolean | Required |
| `quantity` | Integer | Required and non-negative |

For example:

```json
[
  {
    "id": "001",
    "name": "Greninja",
    "imageUrl": "https://example.com/greninja.jpg",
    "description": "A collectible card.",
    "price": 21,
    "inStock": true,
    "quantity": 4
  }
]
```

The ID is treated as a string so leading zeroes can be preserved. Additional JSON fields on imported products are retained when editing and exporting. The first valid record for a duplicate ID is retained; later duplicates are reported and excluded. Invalid records are reported by their one-based position. A malformed file, unsupported top-level structure, empty catalog, or file with no valid records does not replace the active catalog. A partially valid file replaces it with the valid records and shows each excluded record.

Price values with more than two decimal places are rejected rather than rounded. Stock status and quantity can be set independently; setting a product out of stock does not change its quantity. These are implementation assumptions because the production catalog schema and business rules were not provided. Confirm the field names and rules with the catalog owner before using the exported file with a production website.

## Accessibility and compatibility

The interface supports keyboard use, visible focus, labeled form controls, announced status messages, and a horizontally scrollable product table on narrow screens. It uses standard browser APIs including the File API, JSON parsing, the native dialog element, and Blob downloads. Use an up-to-date browser for best compatibility.
