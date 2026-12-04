# Arcane Cardworks Product File Manager

## Overview / Problem Statement

Arcane Cardworks maintains its product catalog in a manually edited JSON file. Manual edits can introduce formatting or data errors that prevent the store website from using the catalog. Employees need a simple browser-based utility to load, review, add, edit, and delete product listings; manage stock status and quantity; and export a consistently formatted JSON file.

The application will use a three-part workflow, based on the supplied wireframe:

1. **File management:** load a product JSON file and show its filename, the number of products loaded, and any file or record errors.
2. **Product list:** review the catalog, search product data, add or edit a listing, change stock, delete a product, and save the catalog.
3. **Product form:** add or edit a product using fields for ID, card name, image URL, description, price, stock status, and stock quantity. Save or cancel the form.

The application is a client-side HTML/CSS/JavaScript utility. It does not publish changes to the store website; employees download the exported JSON and use the existing process to replace the catalog file.

## Stakeholders / Users

- **Store employees:** load and maintain product listings; the primary users.
- **Store/catalog manager:** owns catalog quality and decides product data conventions.
- **Website maintainer:** consumes the exported JSON and defines any schema or compatibility requirements.

## Functional Requirements

### File management

- **FR-1:** The application shall allow an employee to select and load a local JSON file through a file picker.
- **FR-2:** After a successful load, the application shall display the selected filename, the number of products loaded, and the product list.
- **FR-3:** The application shall parse and validate the selected file before updating the current catalog. A JSON syntax error or unsupported top-level structure shall leave the current catalog unchanged and display a clear error. Where available, the error shall identify the line and column.
- **FR-4:** If the JSON is syntactically valid but contains invalid product records, the application shall load the valid records and replace the current catalog with those records. It shall identify each excluded record by its position in the file and the invalid field or reason; it shall not silently discard records.
- **FR-5:** If no valid product records are found, the application shall report that no products could be loaded and retain the current catalog. Whether an empty file should instead replace the current catalog is an open question.
- **FR-6:** The application shall allow the employee to export the current catalog as a downloadable, consistently formatted JSON file named `arcane-cw-products.json` by default. Export shall download a new file and shall not overwrite the source file.
- **FR-7:** The application shall prevent export if any product currently in the catalog fails validation and shall identify the product and fields that need correction. Invalid records excluded during file loading shall be reported separately from the active catalog.
- **FR-8:** Before loading another file when the current catalog has unsaved changes, the application shall warn the employee and allow them to cancel or proceed.
- **FR-9:** The application shall show a success message after a file is loaded or exported. A partial load shall clearly report the number of records loaded and the number and locations of records excluded.

### Product list

- **FR-10:** The application shall display each product in a table or equivalent list with its ID, card name, price, stock status, stock quantity, and actions.
- **FR-11:** The application shall provide a search field that can find products by any product field, including ID, card name, price, stock status, and stock quantity. Search shall filter the displayed list without changing the catalog.
- **FR-12:** The employee shall be able to open a product form to edit an existing product. The form shall be prefilled with that product’s current values.
- **FR-13:** The employee shall be able to open a blank product form to add a product.
- **FR-14:** The employee shall be able to mark a product out of stock or in stock. The list shall visibly reflect its status and quantity.
- **FR-15:** The employee shall be able to delete a product. The application shall ask for confirmation before deletion; confirming shall remove the product from the current catalog and update the displayed list and product count. Canceling shall leave the catalog unchanged.
- **FR-16:** Changes made in the product form shall not update the catalog until the employee selects Save. Cancel shall discard that form’s unsaved changes.
- **FR-17:** After a successful add, edit, stock change, or deletion, the product list and product count shall reflect the current catalog. The application shall show a success message after each operation.

### Product form and data validation

- **FR-18:** The form shall provide fields for product ID, card name, image URL, description, price, stock status, and stock quantity, consistent with the wireframe and confirmed data needs.
- **FR-19:** ID, card name, price, stock status, and stock quantity shall be required. ID shall be unique within the catalog. Image URL and description may be optional; when provided, each shall be a string.
- **FR-20:** Price shall be a non-negative number represented to two decimal places. The application shall make any rounding visible to the employee and reflect the final value in the form before or upon save.
- **FR-21:** Stock quantity shall be a non-negative number. Stock status shall be represented as “In Stock” or “Out of Stock.” The application shall validate both fields.
- **FR-22:** The application shall reject duplicate product IDs when adding or editing a product, except when the existing product retains its own ID.
- **FR-23:** Validation errors shall be shown next to the relevant field or form action and shall explain how to correct the issue. The form shall retain entered values after validation fails.
- **FR-24:** The application shall show a success message after a product is saved. Invalid values shall not be silently changed; any price rounding shall be visible as specified in FR-20.

## Non-Functional Requirements

- **NFR-1 — Data integrity:** The application shall not replace the current catalog when JSON syntax or top-level structure is invalid. For a syntactically valid file containing a mix of valid and invalid records, it shall load only valid records and clearly report all excluded records.
- **NFR-2 — Compatibility:** Exported JSON shall be syntactically valid, consistently formatted, and conform to the product schema agreed with the website maintainer.
- **NFR-3 — Usability:** Controls shall have clear labels and status/error messages. The layout shall follow the supplied wireframe’s file-management, product-list, and add/edit-form organization.
- **NFR-4 — Accessibility:** The application shall support keyboard operation, associate form labels with their controls, provide visible focus states, and not rely on color alone to convey stock status or errors.
- **NFR-5 — Responsiveness:** The main workflow shall remain usable on desktop and tablet viewport sizes; the product list shall adapt or scroll rather than hide essential actions.
- **NFR-6 — Privacy and security:** Product file contents shall be processed locally in the browser and shall not be uploaded to a remote service. The application shall render product text as data, not executable markup.
- **NFR-7 — Reliability:** The application shall distinguish a loaded catalog from a catalog with unsaved edits and shall warn before an action that would replace those edits.
- **NFR-8 — Error reporting:** File-level errors shall identify the parse location when available. Product validation and data-import errors shall identify the affected product position or ID and field whenever possible.

## Assumptions

- The utility is for internal employees and does not require user accounts or role-based permissions.
- The initial release is a single-user, browser-based tool with no server-side storage or synchronization.
- A product has an ID, card name, price, stock status, and stock quantity. Image URL and description are string fields and are not required.
- Product IDs are treated as identifiers and must be unique; the exact property names and ID format are not yet confirmed.
- Stock status and stock quantity are separate required values. The rules relating a quantity of zero to the status are not yet confirmed.
- Price values are stored with at most two decimal places. The exact rounding rule for values with more than two decimal places is not yet confirmed.
- The application edits one catalog at a time. Export downloads a new file using `arcane-cw-products.json` by default.
- The search control shown in the wireframe applies to the product list and searches all product fields.
- The application shall preserve supported product data when loading and exporting; handling of additional fields not yet defined in the schema requires confirmation.

## Constraints

- The implementation shall use HTML, CSS, and JavaScript and run in a modern browser.
- Browser file-access permissions limit the application to files explicitly selected by the employee; the application cannot silently modify the source file on disk.
- The application must preserve compatibility with the production website’s existing data format. Any schema change requires agreement from the website maintainer.
- The wireframe is a layout reference, not a final visual design specification. It depicts file management, a product table, search, add/edit form, and JSON save action.
- No backend, database, or product-catalog API is specified for this release.

## Open Questions

1. What is the exact current JSON structure (for example, a top-level array or an object containing a product array), and what are the exact property names and capitalization?
2. What is the required data type and format for product IDs? Should IDs with leading zeros be preserved as strings?
3. Should additional product properties not represented in the form be preserved unchanged during load, edit, and export?
4. Should a stock quantity of zero automatically set status to “Out of Stock,” or can employees set status and quantity independently? Must quantities be whole numbers?
5. If a price has more than two decimal places, should it be rounded or rejected, and which rounding rule should be used?
6. If two imported records have the same ID, should both records be excluded and reported, or should one be retained?
7. Should a syntactically valid file with zero valid products replace the current catalog with an empty list, or should the current catalog remain loaded?
8. What catalog size, browser versions, and device sizes should define performance and responsive-support acceptance criteria?
9. Should canceling an edited form or leaving/reloading the page with unsaved changes require a confirmation?
10. Is there an established process for validating an exported file against the production website before replacing its catalog?
