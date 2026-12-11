import {
  MOVEMENT_TYPES,
  PURCHASE_STATUSES,
  SALES_STATUSES,
  TRANSFER_STATUSES,
} from './sampleData.js';

const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const isText = (value) => typeof value === 'string' && value.trim().length > 0;
const isDate = (value) => typeof value === 'string' && Number.isFinite(Date.parse(value));
const hasUniqueIds = (items) =>
  Array.isArray(items) &&
  items.every((item) => isRecord(item) && isText(item.id)) &&
  new Set(items.map((item) => item.id)).size === items.length;

export function validateStockMasterData(data) {
  const errors = [];
  if (!isRecord(data) || data.schemaVersion !== 1) {
    return { valid: false, errors: ['Workspace data must use the supported version 1 schema.'] };
  }
  const collections = [
    'categories',
    'warehouses',
    'suppliers',
    'products',
    'inventory',
    'purchaseOrders',
    'salesOrders',
    'transfers',
    'movements',
  ];
  for (const name of collections) {
    if (!hasUniqueIds(data[name])) errors.push(`${name} must contain records with unique IDs.`);
  }
  if (errors.length) return { valid: false, errors };

  const categoryIds = new Set(data.categories.map((item) => item.id));
  const warehouseIds = new Set(data.warehouses.map((item) => item.id));
  const supplierIds = new Set(data.suppliers.map((item) => item.id));
  const productIds = new Set(data.products.map((item) => item.id));
  const productById = new Map(data.products.map((item) => [item.id, item]));
  const productWarehouseKeys = new Set();
  const validOptionalId = (id, ids) => id === null || id === undefined || ids.has(id);

  if (!data.categories.every((item) => isText(item.name) && isText(item.code) && isDate(item.createdAt))) {
    errors.push('Category records contain missing required fields.');
  }
  if (!data.warehouses.every((item) =>
    isText(item.name) && isText(item.address) && isText(item.manager) &&
    Number.isFinite(item.capacityUnits) && item.capacityUnits > 0 && isDate(item.createdAt))) {
    errors.push('Warehouse records contain missing fields or invalid capacity.');
  }
  if (!data.suppliers.every((item) =>
    isText(item.name) && isText(item.company) && isText(item.email) &&
    Array.isArray(item.categoryIds) && item.categoryIds.every((id) => categoryIds.has(id)) &&
    isDate(item.createdAt))) {
    errors.push('Supplier records contain missing fields or invalid category references.');
  }
  if (!data.products.every((item) =>
    isText(item.name) && isText(item.sku) && isText(item.barcode) &&
    categoryIds.has(item.categoryId) &&
    validOptionalId(item.supplierId, supplierIds) &&
    warehouseIds.has(item.primaryWarehouseId) &&
    Number.isFinite(item.costPrice) && item.costPrice >= 0 &&
    Number.isFinite(item.sellingPrice) && item.sellingPrice >= 0 &&
    Number.isInteger(item.reorderLevel) && item.reorderLevel >= 0 &&
    isDate(item.createdAt))) {
    errors.push('Product records contain missing fields or invalid references.');
  }
  if (
    new Set(data.products.map((item) => item.sku.toUpperCase())).size !== data.products.length ||
    new Set(data.products.map((item) => item.barcode)).size !== data.products.length
  ) {
    errors.push('Product SKUs and barcodes must be unique.');
  }
  if (!data.inventory.every((item) => {
    const key = `${item.productId}:${item.warehouseId}`;
    const unique = !productWarehouseKeys.has(key);
    productWarehouseKeys.add(key);
    return productIds.has(item.productId) && warehouseIds.has(item.warehouseId) &&
      Number.isInteger(item.quantityOnHand) && item.quantityOnHand >= 0 &&
      Number.isInteger(item.reservedQuantity) && item.reservedQuantity >= 0 &&
      item.reservedQuantity <= item.quantityOnHand && unique;
  })) {
    errors.push('Inventory records contain invalid quantities, duplicate locations, or broken references.');
  }

  const validLines = (lines, priceKey) =>
    Array.isArray(lines) && lines.length > 0 && lines.every((line) =>
      isRecord(line) && isText(line.productName) && isText(line.sku) &&
      validOptionalId(line.productId, productIds) &&
      Number.isInteger(line.quantity) && line.quantity > 0 &&
      (priceKey === null || (Number.isFinite(line[priceKey]) && line[priceKey] >= 0)));
  if (!data.purchaseOrders.every((item) =>
    isText(item.reference) && isText(item.supplierName) &&
    validOptionalId(item.supplierId, supplierIds) &&
    validOptionalId(item.warehouseId, warehouseIds) &&
    PURCHASE_STATUSES.includes(item.status) && isDate(item.orderDate) &&
    isDate(item.expectedDelivery) && validLines(item.lines, 'unitCost') &&
    Number.isFinite(item.total) && item.total >= 0 && isDate(item.createdAt))) {
    errors.push('Purchase orders contain invalid fields, line items, or references.');
  }
  if (!data.salesOrders.every((item) =>
    isText(item.reference) && isText(item.customerName) &&
    SALES_STATUSES.includes(item.status) && isDate(item.orderDate) &&
    validLines(item.lines, 'unitPrice') &&
    item.lines.every((line) => validOptionalId(line.warehouseId, warehouseIds)) &&
    Number.isFinite(item.total) && item.total >= 0 && isDate(item.createdAt))) {
    errors.push('Sales orders contain invalid fields, line items, or references.');
  }
  if (!data.transfers.every((item) =>
    isText(item.reference) && isText(item.sourceWarehouseName) &&
    isText(item.destinationWarehouseName) &&
    validOptionalId(item.sourceWarehouseId, warehouseIds) &&
    validOptionalId(item.destinationWarehouseId, warehouseIds) &&
    item.sourceWarehouseId !== item.destinationWarehouseId &&
    TRANSFER_STATUSES.includes(item.status) && isDate(item.requestDate) &&
    isDate(item.expectedArrival) && validLines(item.lines, null) &&
    isDate(item.createdAt))) {
    errors.push('Transfers contain invalid fields, line items, or references.');
  }
  if (!data.movements.every((item) =>
    isText(item.reference) && MOVEMENT_TYPES.includes(item.type) &&
    isText(item.productName) && isText(item.sku) &&
    validOptionalId(item.productId, productIds) &&
    Number.isInteger(item.quantityChange) && item.quantityChange !== 0 &&
    validOptionalId(item.sourceWarehouseId, warehouseIds) &&
    validOptionalId(item.destinationWarehouseId, warehouseIds) &&
    isText(item.sourceWarehouseName) && isDate(item.createdAt))) {
    errors.push('Stock movements contain missing fields or invalid references.');
  }
  if (!isRecord(data.preferences) ||
      !isText(data.preferences.businessName) ||
      data.preferences.currency !== 'NGN' ||
      !warehouseIds.has(data.preferences.defaultWarehouseId) ||
      !isRecord(data.preferences.alerts) ||
      !Object.values(data.preferences.alerts).every((value) => typeof value === 'boolean') ||
      !Number.isInteger(data.preferences.lowStockThreshold) ||
      data.preferences.lowStockThreshold < 0 ||
      !isRecord(data.counters) ||
      !['product', 'category', 'warehouse', 'supplier', 'purchaseOrder', 'salesOrder', 'transfer', 'movement']
        .every((key) => Number.isInteger(data.counters[key]) && data.counters[key] >= 0)) {
    errors.push('Workspace preferences or record counters are invalid.');
  }

  if (data.inventory.some((item) => !productById.has(item.productId))) {
    errors.push('Inventory references products that do not exist.');
  }
  return { valid: errors.length === 0, errors };
}
