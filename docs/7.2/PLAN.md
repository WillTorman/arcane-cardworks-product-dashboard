# Arcane Cardworks Product File Manager — Implementation Plan

## 1. Project overview

Build a small, client-side utility that lets Arcane Cardworks employees load a product catalog from JSON, review and search products, add and edit listings, change stock status, delete products, and download an updated JSON file. The application will use only vanilla HTML, CSS, and JavaScript; catalog data stays in the browser and is never uploaded.

The workflow follows the supplied wireframe:

1. **File management:** select a JSON file and show its filename, loaded-product count, and any load errors.
2. **Product list:** browse and search the catalog, edit or change the stock status of a product, add a product, delete a product, and save the catalog as JSON.
3. **Product form:** use a form overlay for adding or editing a product, with Save and Cancel actions.

The detailed behavior and validation requirements are defined in [SPEC.md](../7.1/SPEC.md). The wireframe is the layout and workflow reference; where it differs from the specification, implement the specified behavior and retain the wireframe's overall organization.

## 2. File structure and architecture

Keep the application as a static set of files with clear separation between markup, presentation, and behavior:

```text
project-root/
├── index.html              # Page structure and accessible UI regions
├── css/
│   └── styles.css          # Layout, responsive rules, and visual design
├── js/
│   ├── app.js              # Startup and event wiring
│   ├── state.js            # In-memory catalog and UI state
│   ├── products.js         # Product validation and add/edit/stock/delete operations
│   └── files.js            # JSON import, parse/validation reporting, and export
├── README.md               # Setup, usage, assumptions, and limitations
└── docs/
    ├── 7.1/
    │   └── SPEC.md
    └── 7.2/
        ├──  PLAN.md
        └──  TASKS.md
```

Use plain browser APIs (`File`, `FileReader` or `Blob.text()`, `JSON.parse`, and object URLs) without a framework, build step, backend, or external runtime dependency. Keep schema-specific serialization and validation decisions centralized so the format can be aligned with the website's existing catalog once its exact shape is confirmed.

## 3. UI implementation approach

- Implement the wireframe's three connected areas: a file-management view, a product-list view, and an add/edit form displayed as a dialog or overlay.
- The file-management view provides a clearly labeled JSON file picker, selected filename, product count, success/error feedback, and a route into the loaded catalog.
- The list view presents ID, card name, price, stock status, stock quantity, and actions in a semantic table. Include search, Add New Product, and Save JSON controls. Provide edit, stock-status, and confirmed-delete actions for each product.
- The form contains ID, card name, image URL, description, price, stock status, and stock quantity fields. Prefill all values for edits; keep entered values and show field-specific messages when validation fails. Save applies changes; Cancel discards the form draft.
- Keep the selected search query while the list re-renders. Search all product fields without modifying the catalog.
- Use the supplied palette (`#03045e`, `#0077b6`, `#00b4d8`, `#90e0ef`, `#caf0f8`) for brand, action, and supporting colors. Use Lato from Google Fonts with a sensible system-font fallback.
- Ensure keyboard access, visible focus, associated form labels, semantic status/error announcements, sufficient contrast, and stock/error cues that do not rely on color alone. On narrower screens, let the table scroll or adapt without hiding essential actions.
- Keep interaction feedback close to the relevant view, including load, partial-load, save/export, validation, and delete-confirmation messages.

## 4. Data handling and validation strategy

### Import

1. Read only the file selected by the employee; do not make network requests or attempt to modify the source file.
2. Parse JSON and verify the agreed top-level structure before considering any catalog replacement. On syntax or top-level-structure failure, retain the current catalog and report the error; include line and column when available.
3. Validate each product independently. Load valid records when some records are invalid, and report each excluded record's position and invalid field/reason. Do not silently drop records.
4. If there are no valid records, report the outcome and retain the current catalog, following SPEC.md FR-5 until the open question about empty catalogs is resolved.
5. Before replacing a dirty catalog, ask for confirmation. Cancel must leave both the active data and file metadata unchanged.
6. On success, update the filename and count and show a success or partial-success message.

### Product validation and export

- Required fields: unique ID, card name, non-negative price, stock status, and non-negative stock quantity. Image URL and description are optional strings.
- Keep IDs in the agreed representation so identifiers such as those with leading zeroes are not accidentally changed. Reject duplicate IDs, except when an edit retains its existing ID.
- Treat stock status and quantity as separately validated values until the zero-quantity rule is agreed. Confirm whether quantities must be whole numbers.
- Enforce price precision to two decimal places. Make any permitted rounding visible before or when saving; confirm the rounding policy before implementation.
- Validate a product on form submission and validate the full active catalog before export. Block export for invalid active data and identify the affected product and fields.
- Serialize valid data as consistently formatted JSON and download it as `arcane-cw-products.json` by default. Never overwrite the source file. Resolve the exact production property names, top-level shape, and handling of unrecognized fields with the website maintainer before finalizing import/export.
- Render imported and user-entered strings as text, not HTML, to avoid interpreting catalog data as executable markup.

## 5. State management approach

Maintain a single in-memory application state, for example:

```text
catalog       Current valid product records
sourceName    Name of the most recently loaded file, if any
searchQuery   Current product-list filter
formDraft     Temporary add/edit values while the form is open
editingId     Product ID being edited, or null when adding
dirty         Whether catalog changes have occurred since load/export
loadIssues    Invalid imported-record details for the current load
```

All catalog changes go through focused operations for add, edit, stock update, and delete. Each operation validates before committing, updates the dirty flag and visible count, and re-renders the affected UI. Search and form drafts do not mutate catalog data. Import is transactional at the file level: parsing and top-level checks happen before the current catalog is replaced; partial record validation is reported as specified. A successful export clears the dirty flag only for the catalog version that was exported.

## 6. Implementation phases

1. **Confirm data contract:** obtain a representative production JSON file and settle top-level shape, property names/types, ID format, unknown-field preservation, duplicate-ID import behavior, zero-valid-record behavior, and stock/price rules.
2. **Create static shell and visual system:** add the HTML views, responsive styling, palette, Lato, semantic regions, and accessible navigation/feedback.
3. **Implement state and product operations:** add catalog state, searching, add/edit drafts, validation, stock updates, delete confirmation, dirty tracking, and count updates.
4. **Implement import and export:** add file selection, safe parsing, record-level validation/reporting, dirty-catalog confirmation, and formatted JSON download.
5. **Integrate and verify workflows:** exercise complete file-to-edit-to-export flows and ensure the UI matches the wireframe while meeting SPEC.md.
6. **Document handoff:** write README.md with launch steps, JSON loading, feature instructions, assumptions, and limitations.

## 7. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Production JSON schema or property naming is unknown. | Confirm a representative file and website-maintainer contract before implementing serialization; keep mapping logic centralized. |
| Import errors or partial records could damage the working catalog or conceal data loss. | Parse and check structure before replacement; retain the current catalog on file-level failure; explicitly enumerate excluded records. |
| Browser file permissions may be mistaken for direct save/overwrite support. | Clearly document that loading requires explicit selection and saving downloads a new file. |
| Dirty changes may be lost when another file is loaded. | Prompt before replacement and test both cancel and proceed paths. |
| Price precision, quantity/status coupling, or duplicate IDs may be interpreted inconsistently. | Resolve the corresponding SPEC.md open questions with the catalog owner; encode the agreed rules in shared validation. |
| Long product names, large catalogs, or smaller screens may make the table hard to use. | Use responsive layout/table overflow, preserve access to row actions, and verify on desktop and tablet sizes. |
| Product content could be rendered unsafely or controls could be inaccessible. | Use text rendering, semantic markup, labels, keyboard-operable controls, visible focus, and non-color status/error cues. |

## 8. README.md contents

README.md should explain:

- **How to start the application:** open `index.html` in a supported modern browser; if browser restrictions prevent local-file behavior, provide a simple static local-server option without adding a runtime dependency.
- **How to load JSON:** choose **Load JSON File**, select the catalog, and interpret the filename, product count, success/partial-load status, and validation errors.
- **How to use the features:** search the list; add or edit products; change stock status; delete with confirmation; save/export JSON; and handle the unsaved-changes warning.
- **Assumptions and limitations:** client-side/local-only processing, no accounts or server synchronization, file selection is explicit, export downloads a new file rather than overwriting the source, supported schema and validation rules, and any unresolved catalog-format constraints.

## 9. Definition of done

- The application uses only vanilla HTML, CSS, and JavaScript and runs in a modern browser without a backend.
- The file-management, product-list, and add/edit-form workflows follow the wireframe and are usable at desktop and tablet sizes.
- A valid JSON catalog loads and shows its filename and product count; syntax/top-level failures preserve the existing catalog; mixed valid/invalid records produce complete, actionable reports.
- Search filters across product fields without changing catalog data.
- Employees can add and edit products, mark products in or out of stock, and delete products only after confirmation. Validation prevents invalid or duplicate product data from being saved.
- Dirty catalogs are protected from accidental replacement, and Cancel discards only the current form draft.
- Export downloads consistently formatted JSON in the agreed production schema, blocks invalid active data, and does not overwrite the source file.
- Labels, focus, keyboard interaction, status feedback, and error reporting meet the accessibility and usability requirements in SPEC.md.
- README.md describes startup, loading JSON, feature usage, assumptions, and limitations.
- The agreed schema and all decisions that affect data integrity are documented and reflected in validation and import/export behavior.