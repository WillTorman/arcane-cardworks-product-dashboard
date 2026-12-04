"use strict";

(() => {
  const state = {
    products: [],
    sourceName: "",
    searchQuery: "",
    editingId: null,
    dirty: false,
  };

  const elements = {
    fileInput: document.querySelector("#catalog-file"),
    fileName: document.querySelector("#file-name"),
    fileCount: document.querySelector("#file-count"),
    fileMessage: document.querySelector("#file-message"),
    importIssues: document.querySelector("#import-issues"),
    productCount: document.querySelector("#product-count"),
    productSearch: document.querySelector("#product-search"),
    searchSummary: document.querySelector("#search-summary"),
    productRows: document.querySelector("#product-rows"),
    emptyState: document.querySelector("#empty-state"),
    productMessage: document.querySelector("#product-message"),
    addProduct: document.querySelector("#add-product"),
    saveJson: document.querySelector("#save-json"),
    dialog: document.querySelector("#product-dialog"),
    form: document.querySelector("#product-form"),
    formTitle: document.querySelector("#form-title"),
    formIntro: document.querySelector("#form-intro"),
    formError: document.querySelector("#form-error"),
    closeDialog: document.querySelector("#close-dialog"),
    cancelForm: document.querySelector("#cancel-form"),
  };

  const fields = {
    id: document.querySelector("#product-id"),
    name: document.querySelector("#product-name"),
    imageUrl: document.querySelector("#product-image"),
    description: document.querySelector("#product-description"),
    price: document.querySelector("#product-price"),
    quantity: document.querySelector("#product-quantity"),
    inStock: document.querySelector("#product-in-stock"),
  };

  const currencyFormatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  });

  function setMessage(element, message, kind = "") {
    element.textContent = message;
    if (kind) {
      element.dataset.kind = kind;
    } else {
      delete element.dataset.kind;
    }
  }

  function formatCount(count) {
    return `${count} ${count === 1 ? "product" : "products"}`;
  }

  function validateProduct(product, products, ignoredIndex = -1) {
    const errors = {};
    const id = typeof product.id === "string" ? product.id.trim() : "";
    const name = typeof product.name === "string" ? product.name.trim() : "";
    const priceValue = String(product.price ?? "").trim();
    const quantityValue = String(product.quantity ?? "").trim();
    const price = Number(priceValue);
    const quantity = Number(quantityValue);

    if (!id) {
      errors.id = "Enter a product ID.";
    } else if (products.some((item, index) => index !== ignoredIndex && item.id === id)) {
      errors.id = "This ID is already in use. Enter a unique ID.";
    }
    if (!name) {
      errors.name = "Enter a card name.";
    }
    if (product.imageUrl !== undefined && typeof product.imageUrl !== "string") {
      errors.imageUrl = "Image URL must be text.";
    } else if (typeof product.imageUrl === "string" && product.imageUrl.trim()) {
      try {
        const url = new URL(product.imageUrl.trim());
        if (url.protocol !== "http:" && url.protocol !== "https:") {
          errors.imageUrl = "Use an http or https image URL.";
        }
      } catch {
        errors.imageUrl = "Enter a complete URL, such as https://example.com/card.jpg.";
      }
    }
    if (typeof product.description !== "undefined" && typeof product.description !== "string") {
      errors.description = "Description must be text.";
    }
    if (!priceValue || !Number.isFinite(price) || price < 0) {
      errors.price = "Enter a price of zero or more.";
    } else if (!/^\d+(?:\.\d{1,2})?$/.test(priceValue)) {
      errors.price = "Use no more than two decimal places.";
    }
    if (!quantityValue || !Number.isFinite(quantity) || !Number.isInteger(quantity) || quantity < 0) {
      errors.quantity = "Enter a whole-number quantity of zero or more.";
    }
    if (typeof product.inStock !== "boolean") {
      errors.inStock = "Choose whether this product is in stock.";
    }
    return errors;
  }

  function normalizeImportedProduct(record, index, seenIds) {
    if (!record || typeof record !== "object" || Array.isArray(record)) {
      return { issue: `Record ${index + 1}: expected a product object.` };
    }

    let id = record.id;
    if (typeof id === "number" && Number.isSafeInteger(id)) {
      id = String(id);
    }
    if (typeof id === "string") {
      id = id.trim();
    }

    const normalized = {
      ...record,
      id,
      name: record.name,
      imageUrl: record.imageUrl === undefined ? "" : record.imageUrl,
      description: record.description === undefined ? "" : record.description,
      price: record.price,
      inStock: record.inStock,
      quantity: record.quantity,
    };
    const errors = validateProduct(normalized, []);
    const reasons = Object.entries(errors).map(([field, message]) => `${field}: ${message}`);

    if (typeof record.price !== "number") {
      reasons.push("price: must be a JSON number.");
    }
    if (typeof record.quantity !== "number") {
      reasons.push("quantity: must be a JSON number.");
    }

    if (!errors.id && seenIds.has(normalized.id)) {
      reasons.push(`ID "${normalized.id}" duplicates an earlier record.`);
    }
    if (reasons.length > 0) {
      return { issue: `Record ${index + 1}: ${reasons.join(" ")}` };
    }

    normalized.id = normalized.id.trim();
    normalized.name = normalized.name.trim();
    normalized.imageUrl = normalized.imageUrl.trim();
    normalized.description = normalized.description.trim();
    normalized.price = Number(normalized.price);
    normalized.quantity = Number(normalized.quantity);
    seenIds.add(normalized.id);
    return { product: normalized };
  }

  function renderIssues(issues) {
    elements.importIssues.replaceChildren();
    elements.importIssues.hidden = issues.length === 0;
    for (const issue of issues) {
      const item = document.createElement("li");
      item.textContent = issue;
      elements.importIssues.append(item);
    }
  }

  function renderProducts() {
    const query = state.searchQuery.trim().toLocaleLowerCase();
    const visibleProducts = state.products
      .map((product, index) => ({ product, index }))
      .filter(({ product }) => !query || JSON.stringify(product).toLocaleLowerCase().includes(query));

    elements.productRows.replaceChildren();
    for (const { product, index } of visibleProducts) {
      const row = document.createElement("tr");
      const idCell = document.createElement("td");
      idCell.textContent = product.id;

      const nameCell = document.createElement("td");
      nameCell.className = "product-name-cell";
      nameCell.textContent = product.name;

      const priceCell = document.createElement("td");
      priceCell.textContent = currencyFormatter.format(product.price);

      const stockCell = document.createElement("td");
      const stockLabel = document.createElement("span");
      stockLabel.className = `stock-status${product.inStock ? "" : " out"}`;
      stockLabel.textContent = product.inStock ? "In Stock" : "Out of Stock";
      stockCell.append(stockLabel);

      const quantityCell = document.createElement("td");
      quantityCell.textContent = String(product.quantity);

      const actionsCell = document.createElement("td");
      const actions = document.createElement("div");
      actions.className = "row-actions";
      actions.append(
        createRowButton("Edit", `Edit ${product.name}`, () => openForm(index)),
        createRowButton(
          product.inStock ? "Mark out" : "Mark in stock",
          `${product.inStock ? "Mark" : "Mark"} ${product.name} ${product.inStock ? "out of stock" : "in stock"}`,
          () => toggleStock(index),
        ),
        createRowButton("Delete", `Delete ${product.name}`, () => deleteProduct(index), true),
      );
      actionsCell.append(actions);
      row.append(idCell, nameCell, priceCell, stockCell, quantityCell, actionsCell);
      elements.productRows.append(row);
    }

    elements.productCount.textContent = formatCount(state.products.length);
    elements.fileCount.textContent = formatCount(state.products.length);
    elements.searchSummary.textContent = query
      ? `${visibleProducts.length} of ${state.products.length} shown`
      : "";
    elements.emptyState.classList.toggle("is-visible", visibleProducts.length === 0);
    elements.emptyState.querySelector("h3").textContent = state.products.length === 0
      ? "No products to show"
      : "No matching products";
    elements.emptyState.querySelector("p").textContent = state.products.length === 0
      ? "Load a catalog or add your first product to get started."
      : "Try another search term or clear your search.";
  }

  function createRowButton(label, accessibleName, action, isDanger = false) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `row-button${isDanger ? " row-button-danger" : ""}`;
    button.textContent = label;
    button.setAttribute("aria-label", accessibleName);
    button.addEventListener("click", action);
    return button;
  }

  function markDirty() {
    state.dirty = true;
  }

  function toggleStock(index) {
    const product = state.products[index];
    product.inStock = !product.inStock;
    markDirty();
    renderProducts();
    setMessage(
      elements.productMessage,
      `${product.name} marked ${product.inStock ? "in stock" : "out of stock"}.`,
      "success",
    );
  }

  function deleteProduct(index) {
    const product = state.products[index];
    const confirmed = window.confirm(`Delete "${product.name}" (ID ${product.id}) from this catalog?`);
    if (!confirmed) return;

    state.products.splice(index, 1);
    markDirty();
    renderProducts();
    setMessage(elements.productMessage, `${product.name} was deleted.`, "success");
  }

  function clearFormErrors() {
    for (const [name, field] of Object.entries(fields)) {
      field.removeAttribute("aria-invalid");
      document.querySelector(`#error-${name}`).textContent = "";
    }
    elements.formError.hidden = true;
    elements.formError.textContent = "";
  }

  function showFormErrors(errors) {
    clearFormErrors();
    const names = Object.keys(errors);
    for (const name of names) {
      const field = fields[name];
      if (!field) continue;
      field.setAttribute("aria-invalid", "true");
      document.querySelector(`#error-${name}`).textContent = errors[name];
    }
    elements.formError.textContent = "Please correct the highlighted fields and try again.";
    elements.formError.hidden = false;
    fields[names[0]]?.focus();
  }

  function openForm(index = -1) {
    clearFormErrors();
    state.editingId = index === -1 ? null : state.products[index].id;
    const product = index === -1 ? {
      id: "",
      name: "",
      imageUrl: "",
      description: "",
      price: "",
      quantity: "",
      inStock: true,
    } : state.products[index];

    elements.form.reset();
    fields.id.value = product.id;
    fields.name.value = product.name;
    fields.imageUrl.value = product.imageUrl || "";
    fields.description.value = product.description || "";
    fields.price.value = product.price === "" ? "" : String(product.price);
    fields.quantity.value = product.quantity === "" ? "" : String(product.quantity);
    fields.inStock.checked = product.inStock;
    elements.formTitle.textContent = index === -1 ? "Add product" : "Edit product";
    elements.formIntro.textContent = index === -1
      ? "Add the product details below."
      : `Update the details for ${product.name}.`;
    elements.dialog.showModal();
    fields.id.focus();
  }

  function closeForm() {
    if (elements.dialog.open) {
      elements.dialog.close();
    }
  }

  function saveProduct(event) {
    event.preventDefault();
    const product = {
      id: fields.id.value.trim(),
      name: fields.name.value.trim(),
      imageUrl: fields.imageUrl.value.trim(),
      description: fields.description.value.trim(),
      price: fields.price.value.trim(),
      quantity: fields.quantity.value.trim(),
      inStock: fields.inStock.checked,
    };
    const editingIndex = state.editingId === null
      ? -1
      : state.products.findIndex((item) => item.id === state.editingId);
    const errors = validateProduct(product, state.products, editingIndex);

    if (Object.keys(errors).length > 0) {
      showFormErrors(errors);
      return;
    }

    product.price = Number(Number(product.price).toFixed(2));
    product.quantity = Number(product.quantity);
    if (editingIndex >= 0) {
      const existing = state.products[editingIndex];
      state.products[editingIndex] = { ...existing, ...product };
      setMessage(elements.productMessage, `${product.name} was updated.`, "success");
    } else {
      state.products.push(product);
      setMessage(elements.productMessage, `${product.name} was added.`, "success");
    }
    markDirty();
    renderProducts();
    closeForm();
  }

  function showParseError(error) {
    const message = error instanceof Error ? error.message : "The file could not be read.";
    const locationMatch = message.match(/position\s+(\d+)/i);
    if (!locationMatch) return `Invalid JSON: ${message}`;
    const source = error.sourceText || "";
    const position = Number(locationMatch[1]);
    const precedingText = source.slice(0, position);
    const line = precedingText.split("\n").length;
    const column = position - precedingText.lastIndexOf("\n");
    return `Invalid JSON near line ${line}, column ${column}. Check the file formatting and try again.`;
  }

  async function loadFile(file) {
    if (!file) return;
    if (state.dirty && !window.confirm("You have unsaved catalog changes. Loading another file will discard them. Continue?")) {
      elements.fileInput.value = "";
      setMessage(elements.fileMessage, "Load canceled. Your unsaved catalog changes are unchanged.", "warning");
      return;
    }

    let text;
    try {
      text = await file.text();
    } catch (error) {
      console.error("Could not read the selected product catalog.", error);
      setMessage(elements.fileMessage, `Could not read "${file.name}". Please try the file again.`, "error");
      renderIssues([]);
      elements.fileInput.value = "";
      return;
    }

    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch (error) {
      error.sourceText = text;
      setMessage(elements.fileMessage, showParseError(error), "error");
      renderIssues([]);
      elements.fileInput.value = "";
      return;
    }

    if (!Array.isArray(parsed)) {
      setMessage(elements.fileMessage, "Unsupported JSON structure. The file must contain a top-level array of products.", "error");
      renderIssues([]);
      elements.fileInput.value = "";
      return;
    }

    const imported = [];
    const issues = [];
    const seenIds = new Set();
    parsed.forEach((record, index) => {
      const result = normalizeImportedProduct(record, index, seenIds);
      if (result.product) {
        imported.push(result.product);
      } else {
        issues.push(result.issue);
      }
    });

    if (imported.length === 0) {
      const noProductsMessage = parsed.length === 0
        ? "No products were found. Your current catalog was not changed."
        : "No valid products could be loaded. Your current catalog was not changed.";
      setMessage(elements.fileMessage, noProductsMessage, "error");
      renderIssues(issues);
      elements.fileInput.value = "";
      return;
    }

    state.products = imported;
    state.sourceName = file.name;
    state.searchQuery = "";
    state.dirty = false;
    elements.productSearch.value = "";
    elements.fileName.textContent = state.sourceName;
    renderProducts();
    renderIssues(issues);
    if (issues.length > 0) {
      setMessage(
        elements.fileMessage,
        `Loaded ${formatCount(imported.length)} from ${file.name}; excluded ${issues.length} invalid ${issues.length === 1 ? "record" : "records"}.`,
        "warning",
      );
    } else {
      setMessage(elements.fileMessage, `Successfully loaded ${formatCount(imported.length)} from ${file.name}.`, "success");
    }
    setMessage(elements.productMessage, "", "");
    elements.fileInput.value = "";
  }

  function exportProducts() {
    const errors = [];
    state.products.forEach((product, index) => {
      const productErrors = validateProduct(product, state.products, index);
      if (Object.keys(productErrors).length > 0) {
        errors.push(`${product.name || `Record ${index + 1}`} (ID ${product.id || "missing"}): ${Object.values(productErrors).join(" ")}`);
      }
    });

    if (errors.length > 0) {
      setMessage(elements.productMessage, `Export blocked. Correct these products first: ${errors.join(" ")}`, "error");
      return;
    }
    if (state.products.length === 0) {
      setMessage(elements.productMessage, "There are no products to export. Add a product or load a catalog first.", "error");
      return;
    }

    try {
      const json = JSON.stringify(state.products, null, 2);
      const blob = new Blob([json], { type: "application/json" });
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = "arcane-cw-products.json";
      link.hidden = true;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch (error) {
      console.error("Could not export the product catalog.", error);
      setMessage(elements.productMessage, "The JSON file could not be created. Please try again.", "error");
      return;
    }

    state.dirty = false;
    setMessage(elements.productMessage, "Catalog exported as arcane-cw-products.json.", "success");
  }

  elements.fileInput.addEventListener("change", (event) => {
    loadFile(event.currentTarget.files?.[0]);
  });
  elements.productSearch.addEventListener("input", (event) => {
    state.searchQuery = event.currentTarget.value;
    renderProducts();
  });
  elements.addProduct.addEventListener("click", () => openForm());
  elements.saveJson.addEventListener("click", exportProducts);
  elements.form.addEventListener("submit", saveProduct);
  elements.cancelForm.addEventListener("click", closeForm);
  elements.closeDialog.addEventListener("click", closeForm);
  elements.dialog.addEventListener("close", () => {
    state.editingId = null;
    clearFormErrors();
  });

  renderProducts();
})();
