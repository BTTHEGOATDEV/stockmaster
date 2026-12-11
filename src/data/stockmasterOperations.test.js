import test from 'node:test';
import assert from 'node:assert/strict';
import { createSampleData } from './sampleData.js';
import {
  adjustStock,
  completeTransfer,
  createPurchaseOrder,
  createRecord,
  createSalesOrder,
  createTransfer,
  deleteRecord,
  receivePurchaseOrder,
  stockStatus,
  updatePurchaseOrderStatus,
  updateSalesOrderStatus,
  updateTransfer,
  updateTransferStatus,
} from './stockmasterOperations.js';
import { loadStockMasterData, persistStockMasterData, STOCKMASTER_STORAGE_KEY } from './stockmasterService.js';
import { validateStockMasterData } from './validateStockMasterData.js';

test('sample workspace has expected volume and consistent references', () => {
  const data = createSampleData();
  assert.equal(data.categories.length, 10);
  assert.equal(data.warehouses.length, 4);
  assert.equal(data.suppliers.length, 12);
  assert.equal(data.products.length, 50);
  assert.equal(data.purchaseOrders.length, 15);
  assert.equal(data.salesOrders.length, 15);
  assert.equal(data.transfers.length, 12);
  assert.equal(data.movements.length, 50);
  assert.equal(validateStockMasterData(data).valid, true);
  assert.equal(stockStatus({ reorderLevel: 10 }, 11, 1), 'Low Stock');
  assert.equal(stockStatus({ reorderLevel: 10 }, 12, 1), 'Healthy');
});

test('new product creation validates catalogue fields and seeds inventory', () => {
  const data = createSampleData();
  const result = createRecord(data, 'product', {
    name: 'Demo carton sealer',
    brand: 'PrimePack',
    categoryId: data.categories[7].id,
    warehouseId: data.warehouses[0].id,
    supplierId: data.suppliers[0].id,
    costPrice: '12000',
    sellingPrice: '16000',
    reorderLevel: '5',
    initialStock: '9',
  });
  assert.match(result.record.sku, /^SM-PKG-\d{4}$/);
  assert.equal(result.data.inventory.find((item) => item.productId === result.record.id).quantityOnHand, 9);
  assert.equal(result.data.movements[0].productId, result.record.id);
  assert.equal(result.data.movements[0].quantityChange, 9);
  assert.equal(validateStockMasterData(result.data).valid, true);
  assert.throws(() => createRecord(result.data, 'product', {
    name: 'Duplicate sku item',
    brand: 'PrimePack',
    sku: result.record.sku,
    categoryId: data.categories[7].id,
    warehouseId: data.warehouses[0].id,
    costPrice: 1,
    sellingPrice: 2,
    reorderLevel: 1,
    initialStock: 0,
  }), /SKU is already in use/);
});

test('stock adjustment changes location quantity and records an auditable movement', () => {
  const data = createSampleData();
  const product = data.products[0];
  const row = data.inventory.find((item) => item.productId === product.id && item.warehouseId === product.primaryWarehouseId);
  const result = adjustStock(data, {
    productId: product.id,
    warehouseId: product.primaryWarehouseId,
    adjustmentType: 'Stock increase',
    quantity: 4,
    reason: 'Verified cycle count correction.',
    referenceDocument: 'COUNT-2026-001',
  });
  const updated = result.data.inventory.find((item) => item.id === row.id);
  assert.equal(updated.quantityOnHand, row.quantityOnHand + 4);
  assert.equal(result.record.quantityChange, 4);
  assert.equal(result.record.referenceDocument, 'COUNT-2026-001');
  assert.equal(validateStockMasterData(result.data).valid, true);
});

test('purchase order receipt is ordered-only and cannot be applied twice', () => {
  let data = createSampleData();
  const product = data.products[1];
  const warehouse = data.warehouses[0];
  const created = createPurchaseOrder(data, {
    supplierId: data.suppliers[0].id,
    warehouseId: warehouse.id,
    expectedDelivery: '2026-12-30',
    lines: [{ productId: product.id, quantity: 3, unitCost: product.costPrice }],
  });
  data = updatePurchaseOrderStatus(created.data, created.record.id, 'Approved').data;
  data = updatePurchaseOrderStatus(data, created.record.id, 'Ordered').data;
  const before = data.inventory.find((item) => item.productId === product.id && item.warehouseId === warehouse.id)?.quantityOnHand ?? 0;
  const received = receivePurchaseOrder(data, created.record.id);
  const after = received.data.inventory.find((item) => item.productId === product.id && item.warehouseId === warehouse.id).quantityOnHand;
  assert.equal(after, before + 3);
  assert.equal(received.record.status, 'Received');
  assert.throws(() => receivePurchaseOrder(received.data, created.record.id), /already been received/);
  assert.equal(validateStockMasterData(received.data).valid, true);
});

test('sales dispatch refuses unavailable stock without changing the source data', () => {
  const data = createSampleData();
  const product = data.products.find((item) => !data.inventory.some((stock) =>
    stock.productId === item.id && stock.warehouseId === item.primaryWarehouseId && stock.quantityOnHand - stock.reservedQuantity > 0,
  ));
  const warehouse = data.warehouses[0];
  const created = createSalesOrder(data, {
    customerName: 'Fictional test customer',
    lines: [{ productId: product.id, quantity: 500, unitPrice: product.sellingPrice, warehouseId: warehouse.id }],
  });
  let next = updateSalesOrderStatus(created.data, created.record.id, 'Confirmed').data;
  next = updateSalesOrderStatus(next, created.record.id, 'Processing').data;
  next = updateSalesOrderStatus(next, created.record.id, 'Ready for Dispatch').data;
  const before = JSON.stringify(next.inventory);
  assert.throws(() => updateSalesOrderStatus(next, created.record.id, 'Dispatched'), /Not enough available/);
  assert.equal(JSON.stringify(next.inventory), before);
});

test('draft transfers edit safely and completion balances both warehouse locations', () => {
  let data = createSampleData();
  const product = data.products.find((item) => data.inventory.some((stock) =>
    stock.productId === item.id && stock.warehouseId === item.primaryWarehouseId && stock.quantityOnHand - stock.reservedQuantity >= 2,
  ));
  const source = data.inventory.find((item) => item.productId === product.id && item.quantityOnHand - item.reservedQuantity >= 2);
  const destination = data.warehouses.find((item) => item.id !== source.warehouseId);
  const created = createTransfer(data, {
    sourceWarehouseId: source.warehouseId,
    destinationWarehouseId: destination.id,
    expectedArrival: '2026-12-30',
    lines: [{ productId: product.id, quantity: 2 }],
  });
  const edited = updateTransfer(created.data, created.record.id, {
    notes: 'Approved inter-site restock.',
    lines: [{ productId: product.id, quantity: 2 }],
  });
  assert.equal(Object.hasOwn(edited.record.lines[0], 'null'), false);
  data = updateTransferStatus(edited.data, created.record.id, 'Pending').data;
  data = updateTransferStatus(data, created.record.id, 'In Transit').data;
  const sourceBefore = data.inventory.find((item) => item.productId === product.id && item.warehouseId === source.warehouseId).quantityOnHand;
  const destinationBefore = data.inventory.find((item) => item.productId === product.id && item.warehouseId === destination.id)?.quantityOnHand ?? 0;
  const completed = completeTransfer(data, created.record.id);
  assert.equal(completed.data.inventory.find((item) => item.productId === product.id && item.warehouseId === source.warehouseId).quantityOnHand, sourceBefore - 2);
  assert.equal(completed.data.inventory.find((item) => item.productId === product.id && item.warehouseId === destination.id).quantityOnHand, destinationBefore + 2);
  assert.equal(completed.data.movements.filter((item) => item.referenceDocument === created.record.reference).length, 2);
  assert.equal(validateStockMasterData(completed.data).valid, true);
});

test('category and warehouse deletion preserve required references', () => {
  const data = createSampleData();
  assert.throws(() => deleteRecord(data, 'category', data.categories[0].id), /products and supplier associations/);
  assert.throws(() => deleteRecord(data, 'warehouse', data.warehouses[0].id), /stock in this warehouse/);
  const removedWarehouseId = data.warehouses[3].id;
  const withoutReferences = {
    ...data,
    inventory: data.inventory.filter((item) => item.warehouseId !== removedWarehouseId),
    purchaseOrders: data.purchaseOrders.map((order) => order.warehouseId === removedWarehouseId && !['Received', 'Cancelled'].includes(order.status) ? { ...order, status: 'Cancelled' } : order),
    salesOrders: data.salesOrders.map((order) => order.lines.some((line) => line.warehouseId === removedWarehouseId) && !['Completed', 'Cancelled'].includes(order.status) ? { ...order, status: 'Cancelled' } : order),
    transfers: data.transfers.map((transfer) => (transfer.sourceWarehouseId === removedWarehouseId || transfer.destinationWarehouseId === removedWarehouseId) && !['Completed', 'Cancelled'].includes(transfer.status) ? { ...transfer, status: 'Cancelled' } : transfer),
  };
  const deleted = deleteRecord(withoutReferences, 'warehouse', removedWarehouseId);
  assert.equal(validateStockMasterData(deleted.data).valid, true);
});

test('malformed storage is reported without replacing saved content', () => {
  const storage = {
    value: '{bad json',
    getItem(key) { assert.equal(key, STOCKMASTER_STORAGE_KEY); return this.value; },
    setItem(key, value) { assert.equal(key, STOCKMASTER_STORAGE_KEY); this.value = value; },
  };
  const loaded = loadStockMasterData(storage);
  assert.equal(loaded.status, 'invalid');
  assert.equal(loaded.data, null);
  assert.equal(storage.value, '{bad json');
});

test('versioned storage persists and reloads a valid workspace', () => {
  const storage = {
    value: null,
    getItem() { return this.value; },
    setItem(_key, value) { this.value = value; },
  };
  const data = createSampleData();
  const saved = persistStockMasterData(data, storage);
  assert.equal(saved.status, 'ready');
  assert.equal(loadStockMasterData(storage).data.products.length, 50);
  assert.equal(validateStockMasterData(JSON.parse(storage.value)).valid, true);
});
