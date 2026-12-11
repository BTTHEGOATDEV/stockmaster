import {
  MOVEMENT_TYPES,
  PURCHASE_STATUSES,
  SALES_STATUSES,
  TRANSFER_STATUSES,
} from './sampleData.js';

const idFor = (prefix) => {
  const uuid = globalThis.crypto?.randomUUID?.();
  return uuid ? `${prefix}-${uuid}` : `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
};
const text = (value, label) => {
  if (typeof value !== 'string' || !value.trim()) throw new Error(`${label} is required.`);
  return value.trim();
};
const positiveInt = (value, label) => {
  const number = Number(value);
  if (!Number.isInteger(number) || number <= 0) throw new Error(`${label} must be a whole number greater than zero.`);
  return number;
};
const nonNegative = (value, label) => {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) throw new Error(`${label} must be zero or more.`);
  return number;
};
const now = () => new Date().toISOString();
const collectionFor = {
  product: 'products',
  category: 'categories',
  warehouse: 'warehouses',
  supplier: 'suppliers',
};
const referenceFor = {
  purchaseOrder: ['purchaseOrder', 'PO'],
  salesOrder: ['salesOrder', 'SO'],
  transfer: ['transfer', 'TR'],
  movement: ['movement', 'SM'],
};

function nextReference(data, kind) {
  const [counter, prefix] = referenceFor[kind];
  const next = (data.counters[counter] ?? 0) + 1;
  return {
    reference: `${prefix}-${new Date().getFullYear()}-${String(next).padStart(4, '0')}`,
    counters: { ...data.counters, [counter]: next },
  };
}

function nextSku(data, categoryId) {
  const category = data.categories.find((item) => item.id === categoryId);
  if (!category) throw new Error('Choose a valid product category.');
  let sequence = (data.counters.product ?? data.products.length) + 1;
  let sku;
  do {
    sku = `SM-${category.code}-${String(sequence).padStart(4, '0')}`;
    sequence += 1;
  } while (data.products.some((item) => item.sku.toUpperCase() === sku.toUpperCase()));
  return { sku, counter: sequence - 1 };
}

function findInventory(data, productId, warehouseId) {
  return data.inventory.find((item) => item.productId === productId && item.warehouseId === warehouseId);
}

function putInventory(data, productId, warehouseId, quantityOnHand, reservedQuantity = 0) {
  const current = findInventory(data, productId, warehouseId);
  if (quantityOnHand < 0 || reservedQuantity < 0 || reservedQuantity > quantityOnHand) {
    throw new Error('This change would make available stock negative.');
  }
  const row = current
    ? { ...current, quantityOnHand, reservedQuantity }
    : {
        id: idFor(`stock-${productId}`),
        productId,
        warehouseId,
        quantityOnHand,
        reservedQuantity,
      };
  return {
    ...data,
    inventory: current
      ? data.inventory.map((item) => item.id === current.id ? row : item)
      : [...data.inventory, row],
  };
}

function getWarehouseName(data, id) {
  return data.warehouses.find((item) => item.id === id)?.name ?? 'Former warehouse';
}

function createMovement(data, values) {
  const { reference, counters } = nextReference(data, 'movement');
  const movement = {
    id: idFor('movement'),
    reference,
    type: values.type,
    productId: values.productId,
    productName: values.productName,
    sku: values.sku,
    quantityChange: values.quantityChange,
    sourceWarehouseId: values.sourceWarehouseId,
    sourceWarehouseName: values.sourceWarehouseName ?? getWarehouseName(data, values.sourceWarehouseId),
    destinationWarehouseId: values.destinationWarehouseId ?? null,
    destinationWarehouseName: values.destinationWarehouseId
      ? values.destinationWarehouseName ?? getWarehouseName(data, values.destinationWarehouseId)
      : null,
    referenceDocument: values.referenceDocument ?? 'Manual adjustment',
    reason: text(values.reason, 'Movement reason'),
    createdAt: now(),
  };
  if (!MOVEMENT_TYPES.includes(movement.type)) throw new Error('Choose a valid movement type.');
  return { ...data, counters, movements: [movement, ...data.movements] };
}

function lineItems(data, lines, priceKey) {
  if (!Array.isArray(lines) || !lines.length) throw new Error('Add at least one product line.');
  return lines.map((line) => {
    const product = data.products.find((item) => item.id === line.productId);
    if (!product) throw new Error('Choose an active product for every order line.');
    const quantity = positiveInt(line.quantity, 'Quantity');
    const result = {
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      quantity,
    };
    if (priceKey) {
      const price = nonNegative(line[priceKey] ?? (priceKey === 'unitCost' ? product.costPrice : product.sellingPrice), priceKey === 'unitCost' ? 'Unit cost' : 'Unit price');
      result[priceKey] = price;
    }
    if (line.warehouseId !== undefined) {
      if (!data.warehouses.some((item) => item.id === line.warehouseId)) throw new Error('Choose a valid warehouse for each sales line.');
      result.warehouseId = line.warehouseId;
    }
    return result;
  });
}

function orderTotal(lines, priceKey) {
  return lines.reduce((sum, line) => sum + line.quantity * line[priceKey], 0);
}

export function stockForProduct(data, productId) {
  const rows = data.inventory.filter((item) => item.productId === productId);
  return rows.reduce((summary, item) => ({
    quantityOnHand: summary.quantityOnHand + item.quantityOnHand,
    reservedQuantity: summary.reservedQuantity + item.reservedQuantity,
    availableQuantity: summary.availableQuantity + item.quantityOnHand - item.reservedQuantity,
  }), { quantityOnHand: 0, reservedQuantity: 0, availableQuantity: 0 });
}

export function stockStatus(product, availableQuantity, lowStockThreshold = 0) {
  if (availableQuantity <= 0) return 'Out of Stock';
  if (availableQuantity <= Math.floor(product.reorderLevel / 2)) return 'Critical';
  if (availableQuantity <= product.reorderLevel + lowStockThreshold) return 'Low Stock';
  return 'Healthy';
}

export function createRecord(data, kind, input) {
  const collection = collectionFor[kind];
  if (!collection) throw new Error('Unsupported record type.');
  const createdAt = now();
  let record;
  let nextData = data;
  if (kind === 'product') {
    const name = text(input.name, 'Product name');
    const categoryId = text(input.categoryId, 'Category');
    const generatedSku = input.sku?.trim() ? null : nextSku(nextData, categoryId);
    const sku = input.sku?.trim() || generatedSku.sku;
    if (!nextData.categories.some((item) => item.id === categoryId)) throw new Error('Choose a valid product category.');
    if (nextData.products.some((item) => item.sku.toUpperCase() === sku.toUpperCase())) throw new Error('This SKU is already in use.');
    let barcode = input.barcode?.trim() ?? '';
    if (!barcode) {
      const base = `SM${Date.now().toString().slice(-10)}`;
      barcode = base;
      let suffix = 1;
      while (nextData.products.some((item) => item.barcode === barcode)) {
        barcode = `${base}${suffix}`;
        suffix += 1;
      }
    }
    if (nextData.products.some((item) => item.barcode === barcode)) throw new Error('This barcode is already in use.');
    const warehouseId = text(input.warehouseId, 'Warehouse');
    if (!nextData.warehouses.some((item) => item.id === warehouseId)) throw new Error('Choose a valid warehouse.');
    const supplierId = input.supplierId || null;
    if (supplierId && !nextData.suppliers.some((item) => item.id === supplierId)) throw new Error('Choose a valid supplier.');
    const reorderLevel = Number(input.reorderLevel ?? 0);
    if (!Number.isInteger(reorderLevel) || reorderLevel < 0) throw new Error('Reorder level must be zero or more whole units.');
    record = {
      id: idFor('product'),
      name,
      sku,
      barcode,
      description: input.description?.trim() ?? '',
      categoryId,
      brand: text(input.brand, 'Brand'),
      costPrice: nonNegative(input.costPrice, 'Cost price'),
      sellingPrice: nonNegative(input.sellingPrice, 'Selling price'),
      reorderLevel,
      primaryWarehouseId: warehouseId,
      supplierId,
      createdAt,
      active: true,
    };
    const initialStock = Number(input.initialStock ?? 0);
    if (!Number.isInteger(initialStock) || initialStock < 0) throw new Error('Initial stock must be zero or more whole units.');
    const stock = {
      id: idFor(`stock-${record.id}`),
      productId: record.id,
      warehouseId,
      quantityOnHand: initialStock,
      reservedQuantity: 0,
    };
    nextData = {
      ...nextData,
      inventory: [...nextData.inventory, stock],
      counters: {
        ...nextData.counters,
        product: Math.max(nextData.counters.product ?? 0, generatedSku?.counter ?? 0, nextData.products.length + 1),
      },
    };
    if (initialStock > 0) {
      nextData = createMovement(nextData, {
        type: 'Stock adjustment',
        productId: record.id,
        productName: record.name,
        sku: record.sku,
        quantityChange: initialStock,
        sourceWarehouseId: warehouseId,
        referenceDocument: 'Opening stock',
        reason: 'Opening quantity recorded when the product was created.',
      });
    }
  } else if (kind === 'category') {
    const name = text(input.name, 'Category name');
    if (nextData.categories.some((item) => item.name.toLowerCase() === name.toLowerCase())) throw new Error('A category with this name already exists.');
    const code = input.code?.trim().toUpperCase() || name.replace(/[^A-Z0-9]/gi, '').slice(0, 3).toUpperCase();
    if (!code) throw new Error('Category code must contain at least one letter or number.');
    record = { id: idFor('category'), name, code, description: input.description?.trim() ?? '', createdAt };
  } else if (kind === 'warehouse') {
    const name = text(input.name, 'Warehouse name');
    if (nextData.warehouses.some((item) => item.name.toLowerCase() === name.toLowerCase())) throw new Error('A warehouse with this name already exists.');
    const capacityUnits = positiveInt(input.capacityUnits, 'Warehouse capacity');
    record = { id: idFor('warehouse'), name, address: text(input.address, 'Address'), manager: text(input.manager, 'Manager'), phone: input.phone?.trim() ?? '', capacityUnits, createdAt };
  } else {
    const name = text(input.name, 'Supplier name');
    if (nextData.suppliers.some((item) => item.name.toLowerCase() === name.toLowerCase())) throw new Error('A supplier with this name already exists.');
    const categoryIds = Array.isArray(input.categoryIds) ? input.categoryIds : [];
    if (categoryIds.some((id) => !nextData.categories.some((category) => category.id === id))) throw new Error('Choose valid supplier categories.');
    record = { id: idFor('supplier'), name, company: text(input.company, 'Supplier company'), email: text(input.email, 'Email').toLowerCase(), phone: text(input.phone, 'Phone'), location: text(input.location, 'Location'), categoryIds, notes: input.notes?.trim() ?? '', createdAt };
  }
  return { record, data: { ...nextData, [collection]: [record, ...nextData[collection]] } };
}

export function updateRecord(data, kind, recordId, updates) {
  const collection = collectionFor[kind];
  if (!collection) throw new Error('Unsupported record type.');
  const current = data[collection].find((item) => item.id === recordId);
  if (!current) throw new Error('The requested record could not be found.');
  const candidate = { ...current, ...updates };
  if (kind === 'product') {
    candidate.name = text(candidate.name, 'Product name');
    candidate.sku = text(candidate.sku, 'SKU');
    candidate.barcode = text(candidate.barcode, 'Barcode');
    candidate.brand = text(candidate.brand, 'Brand');
    candidate.categoryId = text(candidate.categoryId, 'Category');
    if (!data.categories.some((item) => item.id === candidate.categoryId)) throw new Error('Choose a valid product category.');
    if (data.products.some((item) => item.id !== recordId && item.sku.toUpperCase() === candidate.sku.toUpperCase())) throw new Error('This SKU is already in use.');
    if (data.products.some((item) => item.id !== recordId && item.barcode === candidate.barcode)) throw new Error('This barcode is already in use.');
    candidate.costPrice = nonNegative(candidate.costPrice, 'Cost price');
    candidate.sellingPrice = nonNegative(candidate.sellingPrice, 'Selling price');
    candidate.reorderLevel = Number(candidate.reorderLevel);
    if (!Number.isInteger(candidate.reorderLevel) || candidate.reorderLevel < 0) throw new Error('Reorder level must be zero or more whole units.');
    candidate.primaryWarehouseId = text(candidate.primaryWarehouseId, 'Warehouse');
    if (!data.warehouses.some((item) => item.id === candidate.primaryWarehouseId)) throw new Error('Choose a valid warehouse.');
    if (candidate.supplierId && !data.suppliers.some((item) => item.id === candidate.supplierId)) throw new Error('Choose a valid supplier.');
  } else if (kind === 'category') {
    candidate.name = text(candidate.name, 'Category name');
    if (data.categories.some((item) => item.id !== recordId && item.name.toLowerCase() === candidate.name.toLowerCase())) throw new Error('A category with this name already exists.');
    candidate.code = text(candidate.code, 'Category code').toUpperCase();
    if (data.categories.some((item) => item.id !== recordId && item.code.toUpperCase() === candidate.code)) throw new Error('A category with this code already exists.');
  } else if (kind === 'warehouse') {
    candidate.name = text(candidate.name, 'Warehouse name');
    candidate.address = text(candidate.address, 'Address');
    candidate.manager = text(candidate.manager, 'Manager');
    candidate.phone = candidate.phone?.trim() ?? '';
    candidate.capacityUnits = positiveInt(candidate.capacityUnits, 'Warehouse capacity');
    if (data.warehouses.some((item) => item.id !== recordId && item.name.toLowerCase() === candidate.name.toLowerCase())) throw new Error('A warehouse with this name already exists.');
  } else {
    candidate.name = text(candidate.name, 'Supplier name');
    candidate.company = text(candidate.company, 'Supplier company');
    candidate.email = text(candidate.email, 'Email').toLowerCase();
    candidate.phone = text(candidate.phone, 'Phone');
    candidate.location = text(candidate.location, 'Location');
    candidate.categoryIds = Array.isArray(candidate.categoryIds) ? candidate.categoryIds : [];
    if (candidate.categoryIds.some((id) => !data.categories.some((category) => category.id === id))) throw new Error('Choose valid supplier categories.');
    candidate.notes = candidate.notes?.trim() ?? '';
  }
  return {
    record: candidate,
    data: { ...data, [collection]: data[collection].map((item) => item.id === recordId ? candidate : item) },
  };
}

export function deleteRecord(data, kind, recordId) {
  const collection = collectionFor[kind];
  if (!collection) throw new Error('Unsupported record type.');
  const record = data[collection].find((item) => item.id === recordId);
  if (!record) throw new Error('The requested record could not be found.');
  let next = { ...data, [collection]: data[collection].filter((item) => item.id !== recordId) };
  if (kind === 'category' && (data.products.some((item) => item.categoryId === recordId) || data.suppliers.some((item) => item.categoryIds.includes(recordId)))) {
    throw new Error('Move this category’s products and supplier associations before deleting it.');
  }
  if (kind === 'warehouse') {
    if (data.warehouses.length <= 1) throw new Error('At least one warehouse must remain in the workspace.');
    if (data.inventory.some((item) => item.warehouseId === recordId && (item.quantityOnHand > 0 || item.reservedQuantity > 0))) {
      throw new Error('Move or remove all stock in this warehouse before deleting it.');
    }
    if (data.purchaseOrders.some((item) => !['Received', 'Cancelled'].includes(item.status) && item.warehouseId === recordId) ||
        data.salesOrders.some((item) => !['Completed', 'Cancelled'].includes(item.status) && item.lines.some((line) => line.warehouseId === recordId))) {
      throw new Error('Complete or cancel open orders that reference this warehouse before deleting it.');
    }
    if (data.transfers.some((item) => item.status !== 'Completed' && item.status !== 'Cancelled' && (item.sourceWarehouseId === recordId || item.destinationWarehouseId === recordId))) {
      throw new Error('Complete or cancel open transfers before deleting this warehouse.');
    }
    next.inventory = next.inventory.filter((item) => item.warehouseId !== recordId);
    next.products = next.products.map((item) => item.primaryWarehouseId === recordId ? { ...item, primaryWarehouseId: next.warehouses[0]?.id ?? '' } : item);
    next.purchaseOrders = next.purchaseOrders.map((item) => item.warehouseId === recordId ? { ...item, warehouseId: null } : item);
    next.salesOrders = next.salesOrders.map((item) => ({ ...item, lines: item.lines.map((line) => line.warehouseId === recordId ? { ...line, warehouseId: null } : line) }));
    next.transfers = next.transfers.map((item) => ({
      ...item,
      sourceWarehouseId: item.sourceWarehouseId === recordId ? null : item.sourceWarehouseId,
      destinationWarehouseId: item.destinationWarehouseId === recordId ? null : item.destinationWarehouseId,
    }));
    next.movements = next.movements.map((item) => ({
      ...item,
      sourceWarehouseId: item.sourceWarehouseId === recordId ? null : item.sourceWarehouseId,
      destinationWarehouseId: item.destinationWarehouseId === recordId ? null : item.destinationWarehouseId,
    }));
    if (next.preferences.defaultWarehouseId === recordId) next.preferences = { ...next.preferences, defaultWarehouseId: next.warehouses[0]?.id ?? '' };
  }
  if (kind === 'supplier') {
    if (data.purchaseOrders.some((item) => item.supplierId === recordId && !['Received', 'Cancelled'].includes(item.status))) {
      throw new Error('Complete or cancel outstanding purchase orders before deleting this supplier.');
    }
    next.products = next.products.map((item) => item.supplierId === recordId ? { ...item, supplierId: null } : item);
    next.purchaseOrders = next.purchaseOrders.map((item) => item.supplierId === recordId ? { ...item, supplierId: null } : item);
  }
  if (kind === 'product') {
    const activePurchase = data.purchaseOrders.some((order) => !['Received', 'Cancelled'].includes(order.status) && order.lines.some((line) => line.productId === recordId));
    const activeSale = data.salesOrders.some((order) => !['Completed', 'Cancelled'].includes(order.status) && order.lines.some((line) => line.productId === recordId));
    const activeTransfer = data.transfers.some((order) => !['Completed', 'Cancelled'].includes(order.status) && order.lines.some((line) => line.productId === recordId));
    if (activePurchase || activeSale || activeTransfer) throw new Error('Remove this product from open orders and transfers before deleting it.');
    next.inventory = next.inventory.filter((item) => item.productId !== recordId);
    const historicLines = (order) => ({ ...order, lines: order.lines.map((line) => line.productId === recordId ? { ...line, productId: null } : line) });
    next.purchaseOrders = next.purchaseOrders.map(historicLines);
    next.salesOrders = next.salesOrders.map(historicLines);
    next.transfers = next.transfers.map(historicLines);
    next.movements = next.movements.map((item) => item.productId === recordId ? { ...item, productId: null } : item);
  }
  return { record, data: next };
}

export function createPurchaseOrder(data, input) {
  const supplier = data.suppliers.find((item) => item.id === input.supplierId);
  if (!supplier) throw new Error('Choose a valid supplier.');
  const warehouseId = input.warehouseId || data.preferences.defaultWarehouseId;
  if (!data.warehouses.some((item) => item.id === warehouseId)) throw new Error('Choose a valid receiving warehouse.');
  const lines = lineItems(data, input.lines, 'unitCost');
  const { reference, counters } = nextReference(data, 'purchaseOrder');
  const order = {
    id: idFor('purchase-order'),
    reference,
    supplierId: supplier.id,
    supplierName: supplier.name,
    warehouseId,
    orderDate: input.orderDate || new Date().toISOString().slice(0, 10),
    expectedDelivery: text(input.expectedDelivery, 'Expected delivery date'),
    status: input.status || 'Draft',
    lines,
    total: orderTotal(lines, 'unitCost'),
    notes: input.notes?.trim() ?? '',
    createdAt: now(),
    receivedAt: null,
  };
  if (!PURCHASE_STATUSES.includes(order.status) || order.status === 'Received') throw new Error('Choose a valid initial purchase order status.');
  return { record: order, data: { ...data, counters, purchaseOrders: [order, ...data.purchaseOrders] } };
}

export function updatePurchaseOrder(data, orderId, updates) {
  const current = data.purchaseOrders.find((item) => item.id === orderId);
  if (!current) throw new Error('Purchase order not found.');
  if (!['Draft', 'Pending Approval'].includes(current.status)) throw new Error('Only draft or pending purchase orders can be edited.');
  const supplier = data.suppliers.find((item) => item.id === (updates.supplierId ?? current.supplierId));
  if (!supplier) throw new Error('Choose a valid supplier.');
  const lines = lineItems(data, updates.lines ?? current.lines, 'unitCost');
  const warehouseId = updates.warehouseId ?? current.warehouseId;
  if (!data.warehouses.some((item) => item.id === warehouseId)) throw new Error('Choose a valid receiving warehouse.');
  const record = {
    ...current,
    ...updates,
    supplierId: supplier.id,
    supplierName: supplier.name,
    lines,
    warehouseId,
    total: orderTotal(lines, 'unitCost'),
  };
  return { record, data: { ...data, purchaseOrders: data.purchaseOrders.map((item) => item.id === orderId ? record : item) } };
}

export function updateTransfer(data, transferId, updates) {
  const current = data.transfers.find((item) => item.id === transferId);
  if (!current) throw new Error('Transfer not found.');
  if (current.status !== 'Draft') throw new Error('Only draft transfers can be edited.');
  const sourceWarehouseId = updates.sourceWarehouseId ?? current.sourceWarehouseId;
  const destinationWarehouseId = updates.destinationWarehouseId ?? current.destinationWarehouseId;
  if (!data.warehouses.some((item) => item.id === sourceWarehouseId) || !data.warehouses.some((item) => item.id === destinationWarehouseId)) {
    throw new Error('Choose valid source and destination warehouses.');
  }
  if (sourceWarehouseId === destinationWarehouseId) throw new Error('Choose two different warehouses.');
  const lines = lineItems(data, updates.lines ?? current.lines, null);
  const record = {
    ...current,
    ...updates,
    sourceWarehouseId,
    sourceWarehouseName: getWarehouseName(data, sourceWarehouseId),
    destinationWarehouseId,
    destinationWarehouseName: getWarehouseName(data, destinationWarehouseId),
    lines,
  };
  return { record, data: { ...data, transfers: data.transfers.map((item) => item.id === transferId ? record : item) } };
}

export function updatePurchaseOrderStatus(data, orderId, status) {
  if (!PURCHASE_STATUSES.includes(status) || ['Received', 'Partially Received'].includes(status)) {
    throw new Error('Receive stock using the purchase receipt action; partial receipts are not supported in this demo.');
  }
  const order = data.purchaseOrders.find((item) => item.id === orderId);
  if (!order) throw new Error('Purchase order not found.');
  const allowed = {
    Draft: ['Pending Approval', 'Approved', 'Cancelled'],
    'Pending Approval': ['Draft', 'Approved', 'Cancelled'],
    Approved: ['Ordered', 'Cancelled'],
    Ordered: ['Cancelled'],
    'Partially Received': ['Cancelled'],
    Received: [],
    Cancelled: [],
  };
  if (!allowed[order.status].includes(status)) throw new Error(`A ${order.status.toLowerCase()} purchase order cannot move to ${status.toLowerCase()}.`);
  const record = { ...order, status };
  return { record, data: { ...data, purchaseOrders: data.purchaseOrders.map((item) => item.id === orderId ? record : item) } };
}

export function receivePurchaseOrder(data, orderId) {
  const order = data.purchaseOrders.find((item) => item.id === orderId);
  if (!order) throw new Error('Purchase order not found.');
  if (order.status === 'Received' || order.receivedAt) throw new Error('This purchase order has already been received.');
  if (order.status === 'Cancelled') throw new Error('Cancelled purchase orders cannot be received.');
  if (order.status !== 'Ordered') throw new Error('Only an ordered purchase order can be received.');
  let next = data;
  for (const line of order.lines) {
    if (!line.productId) throw new Error(`Product ${line.sku} is no longer active and cannot be received.`);
    const product = next.products.find((item) => item.id === line.productId);
    if (!product) throw new Error(`Product ${line.sku} could not be found.`);
    const current = findInventory(next, product.id, order.warehouseId);
    const updated = putInventory(next, product.id, order.warehouseId, (current?.quantityOnHand ?? 0) + line.quantity, current?.reservedQuantity ?? 0);
    next = createMovement(updated, {
      type: 'Stock received',
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      quantityChange: line.quantity,
      sourceWarehouseId: order.warehouseId,
      referenceDocument: order.reference,
      reason: `Purchase order received from ${order.supplierName}.`,
    });
  }
  const record = { ...order, status: 'Received', receivedAt: now() };
  next = { ...next, purchaseOrders: next.purchaseOrders.map((item) => item.id === orderId ? record : item) };
  return { record, data: next };
}

export function createSalesOrder(data, input) {
  const lines = lineItems(data, input.lines, 'unitPrice').map((line, index) => {
    const warehouseId = input.lines[index].warehouseId || data.products.find((item) => item.id === line.productId)?.primaryWarehouseId;
    if (!data.warehouses.some((item) => item.id === warehouseId)) throw new Error('Choose a valid dispatch warehouse.');
    return { ...line, warehouseId };
  });
  const { reference, counters } = nextReference(data, 'salesOrder');
  const order = {
    id: idFor('sales-order'),
    reference,
    customerName: text(input.customerName, 'Customer name'),
    customerEmail: input.customerEmail?.trim() ?? '',
    orderDate: input.orderDate || new Date().toISOString().slice(0, 10),
    status: input.status || 'Draft',
    lines,
    total: orderTotal(lines, 'unitPrice'),
    notes: input.notes?.trim() ?? '',
    createdAt: now(),
    dispatchedAt: null,
  };
  if (!SALES_STATUSES.includes(order.status) || ['Dispatched', 'Completed'].includes(order.status)) throw new Error('Choose a valid initial sales order status.');
  return { record: order, data: { ...data, counters, salesOrders: [order, ...data.salesOrders] } };
}

export function updateSalesOrder(data, orderId, updates) {
  const current = data.salesOrders.find((item) => item.id === orderId);
  if (!current) throw new Error('Sales order not found.');
  if (!['Draft', 'Confirmed'].includes(current.status) || current.dispatchedAt) throw new Error('Only draft or confirmed sales orders can be edited.');
  const lines = lineItems(data, updates.lines ?? current.lines, 'unitPrice').map((line, index) => {
    const warehouseId = updates.lines?.[index]?.warehouseId || current.lines[index]?.warehouseId || data.products.find((item) => item.id === line.productId)?.primaryWarehouseId;
    if (!data.warehouses.some((item) => item.id === warehouseId)) throw new Error('Choose a valid dispatch warehouse.');
    return { ...line, warehouseId };
  });
  const record = { ...current, ...updates, lines, total: orderTotal(lines, 'unitPrice') };
  return { record, data: { ...data, salesOrders: data.salesOrders.map((item) => item.id === orderId ? record : item) } };
}

export function dispatchSalesOrder(data, orderId) {
  const order = data.salesOrders.find((item) => item.id === orderId);
  if (!order) throw new Error('Sales order not found.');
  if (order.dispatchedAt || ['Dispatched', 'Completed'].includes(order.status)) throw new Error('This sales order has already been dispatched.');
  if (!['Confirmed', 'Processing', 'Ready for Dispatch'].includes(order.status)) throw new Error('Confirm and prepare this sales order before dispatch.');
  let next = data;
  for (const line of order.lines) {
    const product = next.products.find((item) => item.id === line.productId);
    if (!product) throw new Error(`Product ${line.sku} could not be found.`);
    const current = findInventory(next, product.id, line.warehouseId);
    const available = (current?.quantityOnHand ?? 0) - (current?.reservedQuantity ?? 0);
    if (available < line.quantity) throw new Error(`Not enough available ${product.name} in ${getWarehouseName(next, line.warehouseId)}. ${available} available; ${line.quantity} requested.`);
    const updated = putInventory(next, product.id, line.warehouseId, current.quantityOnHand - line.quantity, current.reservedQuantity);
    next = createMovement(updated, {
      type: 'Stock sold',
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      quantityChange: -line.quantity,
      sourceWarehouseId: line.warehouseId,
      referenceDocument: order.reference,
      reason: `Sales order dispatched to ${order.customerName}.`,
    });
  }
  const record = { ...order, status: 'Dispatched', dispatchedAt: now() };
  next = { ...next, salesOrders: next.salesOrders.map((item) => item.id === orderId ? record : item) };
  return { record, data: next };
}

export function updateSalesOrderStatus(data, orderId, status) {
  if (!SALES_STATUSES.includes(status)) throw new Error('Choose a valid sales order status.');
  if (status === 'Dispatched') return dispatchSalesOrder(data, orderId);
  const order = data.salesOrders.find((item) => item.id === orderId);
  if (!order) throw new Error('Sales order not found.');
  if (status === 'Completed' && !order.dispatchedAt) throw new Error('Dispatch this order before marking it completed.');
  if (order.dispatchedAt && status === 'Cancelled') throw new Error('A dispatched sales order cannot be cancelled.');
  if (order.dispatchedAt && !['Dispatched', 'Completed'].includes(status)) throw new Error('A dispatched order cannot return to a pre-dispatch status.');
  const allowed = {
    Draft: ['Confirmed', 'Cancelled'],
    Confirmed: ['Draft', 'Processing', 'Cancelled'],
    Processing: ['Confirmed', 'Ready for Dispatch', 'Cancelled'],
    'Ready for Dispatch': ['Processing', 'Cancelled'],
    Dispatched: ['Completed'],
    Completed: [],
    Cancelled: [],
  };
  if (!allowed[order.status].includes(status)) throw new Error(`A ${order.status.toLowerCase()} sales order cannot move to ${status.toLowerCase()}.`);
  const record = { ...order, status };
  return { record, data: { ...data, salesOrders: data.salesOrders.map((item) => item.id === orderId ? record : item) } };
}

export function createTransfer(data, input) {
  const sourceWarehouseId = text(input.sourceWarehouseId, 'Source warehouse');
  const destinationWarehouseId = text(input.destinationWarehouseId, 'Destination warehouse');
  if (sourceWarehouseId === destinationWarehouseId) throw new Error('Choose two different warehouses.');
  if (!data.warehouses.some((item) => item.id === sourceWarehouseId) || !data.warehouses.some((item) => item.id === destinationWarehouseId)) throw new Error('Choose valid source and destination warehouses.');
  const lines = lineItems(data, input.lines, null);
  const { reference, counters } = nextReference(data, 'transfer');
  const transfer = {
    id: idFor('transfer'),
    reference,
    sourceWarehouseId,
    sourceWarehouseName: getWarehouseName(data, sourceWarehouseId),
    destinationWarehouseId,
    destinationWarehouseName: getWarehouseName(data, destinationWarehouseId),
    requestDate: input.requestDate || new Date().toISOString().slice(0, 10),
    expectedArrival: text(input.expectedArrival, 'Expected arrival date'),
    status: input.status || 'Draft',
    lines,
    notes: input.notes?.trim() ?? '',
    createdAt: now(),
    completedAt: null,
  };
  if (!TRANSFER_STATUSES.includes(transfer.status) || transfer.status === 'Completed') throw new Error('Choose a valid initial transfer status.');
  return { record: transfer, data: { ...data, counters, transfers: [transfer, ...data.transfers] } };
}

export function completeTransfer(data, transferId) {
  const transfer = data.transfers.find((item) => item.id === transferId);
  if (!transfer) throw new Error('Transfer not found.');
  if (transfer.status === 'Completed' || transfer.completedAt) throw new Error('This transfer has already been completed.');
  if (transfer.status === 'Cancelled') throw new Error('Cancelled transfers cannot be completed.');
  if (transfer.status !== 'In Transit') throw new Error('Move this transfer to In Transit before completing it.');
  let next = data;
  for (const line of transfer.lines) {
    const product = next.products.find((item) => item.id === line.productId);
    if (!product) throw new Error(`Product ${line.sku} could not be found.`);
    const source = findInventory(next, product.id, transfer.sourceWarehouseId);
    const available = (source?.quantityOnHand ?? 0) - (source?.reservedQuantity ?? 0);
    if (available < line.quantity) throw new Error(`Not enough available ${product.name} in ${transfer.sourceWarehouseName}. ${available} available; ${line.quantity} requested.`);
    const subtract = putInventory(next, product.id, transfer.sourceWarehouseId, source.quantityOnHand - line.quantity, source.reservedQuantity);
    next = createMovement(subtract, {
      type: 'Stock transferred',
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      quantityChange: -line.quantity,
      sourceWarehouseId: transfer.sourceWarehouseId,
      destinationWarehouseId: transfer.destinationWarehouseId,
      referenceDocument: transfer.reference,
      reason: `Transfer dispatched to ${transfer.destinationWarehouseName}.`,
    });
    const destination = findInventory(next, product.id, transfer.destinationWarehouseId);
    const add = putInventory(next, product.id, transfer.destinationWarehouseId, (destination?.quantityOnHand ?? 0) + line.quantity, destination?.reservedQuantity ?? 0);
    next = createMovement(add, {
      type: 'Stock transferred',
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      quantityChange: line.quantity,
      sourceWarehouseId: transfer.sourceWarehouseId,
      destinationWarehouseId: transfer.destinationWarehouseId,
      referenceDocument: transfer.reference,
      reason: `Transfer received from ${transfer.sourceWarehouseName}.`,
    });
  }
  const record = { ...transfer, status: 'Completed', completedAt: now() };
  next = { ...next, transfers: next.transfers.map((item) => item.id === transferId ? record : item) };
  return { record, data: next };
}

export function updateTransferStatus(data, transferId, status) {
  if (!TRANSFER_STATUSES.includes(status)) throw new Error('Choose a valid transfer status.');
  if (status === 'Completed') return completeTransfer(data, transferId);
  const transfer = data.transfers.find((item) => item.id === transferId);
  if (!transfer) throw new Error('Transfer not found.');
  if (transfer.status === 'Completed') throw new Error('Completed transfers cannot be changed.');
  const allowed = {
    Draft: ['Pending', 'Cancelled'],
    Pending: ['In Transit', 'Cancelled'],
    'In Transit': ['Cancelled'],
    Completed: [],
    Cancelled: [],
  };
  if (!allowed[transfer.status].includes(status)) throw new Error(`A ${transfer.status.toLowerCase()} transfer cannot move to ${status.toLowerCase()}.`);
  const record = { ...transfer, status };
  return { record, data: { ...data, transfers: data.transfers.map((item) => item.id === transferId ? record : item) } };
}

export function adjustStock(data, input) {
  const product = data.products.find((item) => item.id === input.productId);
  const warehouse = data.warehouses.find((item) => item.id === input.warehouseId);
  if (!product || !warehouse) throw new Error('Choose a valid product and warehouse.');
  const quantity = Number(input.quantity);
  if (!Number.isInteger(quantity) || quantity <= 0) throw new Error('Quantity must be a whole number greater than zero.');
  const current = findInventory(data, product.id, warehouse.id);
  const currentOnHand = current?.quantityOnHand ?? 0;
  const reserved = current?.reservedQuantity ?? 0;
  let delta;
  let movementType = 'Stock adjustment';
  switch (input.adjustmentType) {
    case 'Stock increase':
      delta = quantity;
      break;
    case 'Stock decrease':
      delta = -quantity;
      break;
    case 'Damaged stock':
      delta = -quantity;
      movementType = 'Damaged stock';
      break;
    case 'Stock correction':
      delta = Number(input.correctionDelta);
      if (!Number.isInteger(delta) || delta === 0 || Math.abs(delta) !== quantity) throw new Error('Enter a non-zero whole-number correction that matches the adjustment quantity.');
      break;
    default:
      throw new Error('Choose a valid adjustment type.');
  }
  if (currentOnHand + delta < reserved) throw new Error('This adjustment would make available stock negative.');
  const updated = putInventory(data, product.id, warehouse.id, currentOnHand + delta, reserved);
  const next = createMovement(updated, {
    type: movementType,
    productId: product.id,
    productName: product.name,
    sku: product.sku,
    quantityChange: delta,
    sourceWarehouseId: warehouse.id,
    referenceDocument: input.referenceDocument?.trim() || 'Manual adjustment',
    reason: text(input.reason, 'Adjustment reason'),
  });
  return { record: next.movements[0], data: next };
}

export function updatePreferences(data, updates) {
  const preferences = { ...data.preferences, ...updates, alerts: { ...data.preferences.alerts, ...(updates.alerts ?? {}) } };
  if (preferences.currency !== 'NGN') throw new Error('StockMaster demo prices are stored in Nigerian naira (NGN).');
  if (!data.warehouses.some((item) => item.id === preferences.defaultWarehouseId)) throw new Error('Choose a valid default warehouse.');
  if (!Number.isInteger(Number(preferences.lowStockThreshold)) || Number(preferences.lowStockThreshold) < 0) throw new Error('Global low-stock threshold must be zero or more whole units.');
  preferences.lowStockThreshold = Number(preferences.lowStockThreshold);
  return { data: { ...data, preferences } };
}
