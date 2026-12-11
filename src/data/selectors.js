import { stockForProduct, stockStatus } from './stockmasterOperations.js';

export function getProductStock(data, productId) {
  const summary = stockForProduct(data, productId);
  const product = data.products.find((item) => item.id === productId);
  return {
    ...summary,
    status: product ? stockStatus(product, summary.availableQuantity, data.preferences.lowStockThreshold) : 'Out of Stock',
  };
}

export function getProductsWithStock(data) {
  return data.products.map((product) => {
    const stock = stockForProduct(data, product.id);
    const primaryRow = data.inventory.find((item) => item.productId === product.id && item.warehouseId === product.primaryWarehouseId);
    const warehouse = data.warehouses.find((item) => item.id === (primaryRow?.warehouseId ?? product.primaryWarehouseId));
    return {
      ...product,
      ...stock,
      stockStatus: stockStatus(product, stock.availableQuantity, data.preferences.lowStockThreshold),
      warehouseName: warehouse?.name ?? 'Unassigned',
      inventoryValue: stock.quantityOnHand * product.costPrice,
    };
  });
}

export function getInventoryRows(data) {
  return data.inventory.map((stock) => {
    const product = data.products.find((item) => item.id === stock.productId);
    const warehouse = data.warehouses.find((item) => item.id === stock.warehouseId);
    const category = data.categories.find((item) => item.id === product?.categoryId);
    return {
      ...stock,
      product,
      warehouse,
      category,
      availableQuantity: stock.quantityOnHand - stock.reservedQuantity,
      stockStatus: product ? stockStatus(product, stock.quantityOnHand - stock.reservedQuantity, data.preferences.lowStockThreshold) : 'Out of Stock',
      inventoryValue: (product?.costPrice ?? 0) * stock.quantityOnHand,
    };
  });
}

export function getWarehouseSummary(data, warehouseId) {
  const warehouse = data.warehouses.find((item) => item.id === warehouseId);
  if (!warehouse) return null;
  const rows = getInventoryRows(data).filter((item) => item.warehouse?.id === warehouseId);
  const totalUnits = rows.reduce((sum, item) => sum + item.quantityOnHand, 0);
  return {
    warehouse,
    rows,
    productCount: rows.filter((item) => item.quantityOnHand > 0).length,
    totalUnits,
    inventoryValue: rows.reduce((sum, item) => sum + item.inventoryValue, 0),
    capacityPercent: Math.min(100, Math.round(totalUnits / warehouse.capacityUnits * 100)),
  };
}

export function getStockStatusCounts(data) {
  return getProductsWithStock(data).reduce((counts, product) => {
    counts[product.stockStatus] = (counts[product.stockStatus] ?? 0) + 1;
    return counts;
  }, {});
}
