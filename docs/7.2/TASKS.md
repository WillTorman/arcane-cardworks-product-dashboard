# Arcane Cardworks Product File Manager — Development Tasks

Tasks are listed in implementation order within each phase. Dependencies name actual prerequisites; a task can start once all listed tasks are complete. Complete **T01** before implementing schema-dependent parsing, validation, or serialization.

## Phase 1 — Confirm the data contract

| ID | Task | Description | Expected outcome | Depends on |
|---|---|---|---|---|
| T01 | Confirm the catalog schema and rules | Review a representative catalog with the website maintainer and catalog owner. Decide the top-level JSON shape, property names/types, ID format, unknown-field handling, duplicate-ID import behavior, empty/zero-valid-record behavior, quantity rules, and price precision/rounding. | An approved example JSON file and a written decision for every schema-dependent open question in SPEC.md. | None |

## Phase 2 — Build the static interface

| ID | Task | Description | Expected outcome | Depends on |
|---|---|---|---|---|
| T02 | Create the static application shell | Add `index.html`, `css/styles.css`, and the JavaScript entry point. Load the app without a framework or build step. | The page opens in a modern browser and loads its local CSS and JavaScript without errors. | None |
| T03 | Add accessible workflow markup | Add the file-management area, product-list table, search and action controls, and add/edit dialog with all specified fields. Use semantic elements, labels, and status/error regions. | All required controls and fields are present, labeled, keyboard reachable, and grouped in the wireframe's workflow. | T02 |
| T04 | Style the wireframe layout | Apply the specified palette and Lato font; style the file view, list, form overlay, focus states, messages, and responsive table/layout. | The three areas visually follow the wireframe; essential controls remain usable at desktop and tablet widths. | T03 |

## Phase 3 — Implement product state and interactions

| ID | Task | Description | Expected outcome | Depends on |
|---|---|---|---|---|
| T05 | Define product validation | Implement reusable validation for the approved field names/types, required fields, unique IDs, price, stock status, quantity, and optional strings. | Valid products pass; invalid fields and duplicate IDs produce specific, actionable errors without mutating data. | T01, T02 |
| T06 | Add in-memory catalog state | Track products, source filename, search query, form draft, edit target, dirty status, and import issues in one application state. | Catalog and UI state can be updated through explicit operations without relying on DOM contents as data storage. | T02 |
| T07 | Render and search the product list | Render ID, card name, price, status, quantity, and actions; filter all product fields from the search input. | The list and count reflect the catalog; searching changes only visible rows and clearing search restores the full list. | T03, T04, T05, T06 |
| T08 | Implement add and edit forms | Open a blank form for add and a prefilled form for edit. Validate on save; retain entered values on error; discard draft on Cancel. | A valid save adds or updates exactly one product; invalid save leaves the catalog unchanged; Cancel discards the draft. | T03, T04, T05, T06 |
| T09 | Implement stock and delete actions | Add per-product controls to switch stock status and to request confirmation before deletion. Update catalog, count, and dirty state after confirmed changes. | Stock changes are visible and persisted in memory; confirmed delete removes the selected product; canceling deletion changes nothing. | T06, T07 |

## Phase 4 — Implement JSON import and export

| ID | Task | Description | Expected outcome | Depends on |
|---|---|---|---|---|
| T10 | Parse and validate selected JSON files | Read only a user-selected file; parse JSON, check its top-level structure, and validate records individually. Keep the active catalog unchanged for syntax/structure errors; report excluded record positions and reasons on partial loads. | Valid files load; malformed files preserve the current catalog; partial loads show which records were excluded and why. | T01, T05, T06 |
| T11 | Protect unsaved catalogs during import | Before replacing a dirty catalog, ask whether to proceed. Update source filename and load summary only after a successful replacement. | Cancel leaves catalog and metadata unchanged; proceeding replaces the catalog and reports filename, count, and any excluded records. | T06, T10 |
| T12 | Export the current catalog as JSON | Validate the active catalog, serialize using the approved schema and formatting, and download as `arcane-cw-products.json` by default. | Valid data downloads as parseable JSON; invalid data blocks export with product/field details; the source file is never overwritten. | T01, T05, T06 |
| T13 | Add operation feedback | Show success/error feedback for load, partial load, product save, stock change, delete, and export. Use accessible status/error announcements. | Each successful or failed operation gives clear, contextual feedback without relying on color alone. | T03, T08, T09, T10, T11, T12 |

## Phase 5 — Verify end-to-end behavior

| ID | Task | Description | Expected outcome | Depends on |
|---|---|---|---|---|
| T14 | Verify import and recovery cases | In a browser, test the approved valid catalog, malformed JSON, unsupported top-level data, mixed valid/invalid records, and a file with no valid products. | Each case produces the specified result; file-level failures and no-valid-record cases preserve the current catalog. | T10, T11, T13 |
| T15 | Verify product editing workflows | Test search, add, edit, invalid and duplicate values, stock changes, delete confirmation/cancel, and form cancel. | All interactions update only intended catalog data and maintain accurate list/count/dirty state. | T07, T08, T09, T13 |
| T16 | Verify export and dirty-state behavior | Test export after edits, invalid active data, and loading another file both after canceling and accepting the dirty warning. | Export contains the current approved schema and changes; invalid export is blocked; import confirmation protects unsaved work. | T11, T12, T13 |
| T17 | Check accessibility and responsive use | Keyboard-test the workflow and inspect focus, labels, status announcements, non-color cues, contrast, and desktop/tablet layouts. | Users can complete the main workflow without a mouse; key information/actions remain available across supported viewport sizes. | T04, T13, T14, T15, T16 |

## Phase 6 — Document the application

| ID | Task | Description | Expected outcome | Depends on |
|---|---|---|---|---|
| T18 | Write the application README | Document how to start the static app, load a JSON catalog, use search/add/edit/stock/delete/export, and understand assumptions and limitations. | README instructions match the verified application and explain local-only file handling, schema, and download behavior. | T01, T14, T15, T16 |

## Optional stretch tasks

These are not required for the initial release and should not delay the core tasks.

| ID | Task | Description | Expected outcome | Depends on |
|---|---|---|---|---|
| S01 | Add sortable product columns | Allow sorting by ID, name, price, and stock status without changing catalog order or exported data. | Users can sort the displayed rows; search and sorting work together and do not mutate product records. | T07 |
| S02 | Add drag-and-drop file loading | Provide a drop target that uses the same validation and dirty-catalog confirmation as the file picker. | Dropped JSON follows the existing import behavior and reports the same errors. | T10, T11, T13 |
| S03 | Add larger-catalog usability support | If expected catalog sizes warrant it, add pagination or another measured rendering optimization. | The list remains responsive at an agreed catalog-size threshold without hiding search or row actions. | T14, T15, T17 |