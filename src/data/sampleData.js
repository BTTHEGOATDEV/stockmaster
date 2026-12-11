export const PURCHASE_STATUSES = [
  'Draft',
  'Pending Approval',
  'Approved',
  'Ordered',
  'Partially Received',
  'Received',
  'Cancelled',
];
export const SALES_STATUSES = [
  'Draft',
  'Confirmed',
  'Processing',
  'Ready for Dispatch',
  'Dispatched',
  'Completed',
  'Cancelled',
];
export const TRANSFER_STATUSES = [
  'Draft',
  'Pending',
  'In Transit',
  'Completed',
  'Cancelled',
];
export const MOVEMENT_TYPES = [
  'Stock received',
  'Stock sold',
  'Stock transferred',
  'Stock adjustment',
  'Damaged stock',
  'Returned stock',
];
export const STOCK_STATUSES = ['Healthy', 'Low Stock', 'Critical', 'Out of Stock'];

const categorySeeds = [
  ['Computers & Laptops', 'CMP'],
  ['Printers & Scanners', 'PRN'],
  ['Office Furniture', 'OFC'],
  ['Networking', 'NET'],
  ['Mobile Accessories', 'MOB'],
  ['Electrical Equipment', 'ELC'],
  ['Household Products', 'HOM'],
  ['Packaging Materials', 'PKG'],
  ['Industrial Supplies', 'IND'],
  ['Storage & Shelving', 'STO'],
];

const warehouseSeeds = [
  ['Lagos Central Warehouse', '14 Acme Road, Ogba, Ikeja, Lagos', 'Kemi Afolayan', 2800],
  ['Abuja Distribution Centre', 'Plot 22, Idu Industrial District, Abuja', 'Bala Mohammed', 2200],
  ['Ibadan Storage Facility', '7 Oluyole Estate Road, Ibadan, Oyo', 'Tunde Bakare', 1800],
  ['Port Harcourt Depot', '18 Trans-Amadi Industrial Layout, Port Harcourt', 'Chika Nwosu', 1600],
];

const supplierSeeds = [
  ['Delta Office Technologies', 'Delta Office Supplies Ltd', 'orders@deltaoffice.example', '+234 1 555 4021', 'Ikeja, Lagos'],
  ['Mainland Computer Hub', 'Mainland Systems Nigeria', 'sales@mainlandhub.example', '+234 1 555 4032', 'Yaba, Lagos'],
  ['Apex Network Distributors', 'Apex Network Distribution', 'trade@apexnet.example', '+234 9 555 4103', 'Garki, Abuja'],
  ['Crestline Furniture Works', 'Crestline Manufacturing Co.', 'supply@crestline.example', '+234 2 555 4304', 'Bodija, Ibadan'],
  ['NorthBridge Electricals', 'NorthBridge Electrical Nigeria', 'orders@northbridge.example', '+234 84 555 4505', 'Trans-Amadi, Port Harcourt'],
  ['PrimePack Nigeria', 'PrimePack Packaging Limited', 'hello@primepack.example', '+234 1 555 4606', 'Apapa, Lagos'],
  ['Kano Digital Wholesale', 'Kano Digital Wholesale Ltd', 'sales@kanodigital.example', '+234 64 555 4707', 'Sabon Gari, Kano'],
  ['Swift Mobile Merchants', 'Swift Mobile Distribution', 'trade@swiftmobile.example', '+234 1 555 4808', 'Computer Village, Ikeja'],
  ['Greenline Industrial Supply', 'Greenline Industrial Nigeria', 'supply@greenline.example', '+234 9 555 4909', 'Kubwa, Abuja'],
  ['WestMark Home & Living', 'WestMark Retail Partners', 'orders@westmark.example', '+234 2 555 5010', 'Ring Road, Ibadan'],
  ['Orbit Print Solutions', 'Orbit Print Solutions Ltd', 'service@orbitprint.example', '+234 1 555 5111', 'Victoria Island, Lagos'],
  ['Harbour Trade Partners', 'Harbour Trade Partners Ltd', 'purchasing@harbourtrade.example', '+234 84 555 5212', 'Old GRA, Port Harcourt'],
];

const productNameSeeds = [
  ['ThinkPad E14 Gen 6', 'HP ProBook 440 G11', 'Dell Latitude 5450', 'Acer TravelMate P2', 'ASUS ExpertBook B1'],
  ['HP LaserJet Pro MFP 3103', 'Canon imageCLASS MF272dw', 'Epson EcoTank L3250', 'Brother DCP-L2640DW', 'Epson WorkForce ES-580W'],
  ['Crestline Ergonomic Task Chair', 'Oakline Executive Desk 1.4m', 'Crestline Visitor Chair Set', 'Steelcase Mobile Pedestal', 'Oakline Meeting Table 8-seat'],
  ['TP-Link Omada Wi-Fi 6 Access Point', 'Ubiquiti UniFi Switch 24 PoE', 'MikroTik hEX S Router', 'Cisco Business CBS350-24T', 'TP-Link JetStream 48-port Switch'],
  ['Anker PowerCore 20K USB-C', 'JBL Tune 510BT Headphones', 'Logitech MX Anywhere 3S', 'Baseus 100W GaN Charger', 'Samsung T7 Shield 1TB SSD'],
  ['APC Easy UPS 1600VA', 'Mikano 5.5kVA Generator', 'Luminous 2.5kVA Inverter', 'Felix Solar Panel 450W', 'NorthBridge Industrial Extension Reel'],
  ['WestMark 20L Microwave Oven', 'Haier Thermocool 120L Freezer', 'Binatone 16-inch Standing Fan', 'Scanfrost 220L Chest Freezer', 'WestMark Stainless Water Dispenser'],
  ['PrimePack 5-ply Carton 60x40cm', 'PrimePack Stretch Film 500mm', 'Kraft Padded Mailer Pack (50)', 'Recycled Corrugated Carton Bundle', 'Tamper-Evident Courier Bag (100)'],
  ['Greenline Safety Helmet (Type 1)', 'Bosch Professional Drill GSB 18V', '3M Cut-Resistant Glove (Pair)', 'Ingco 12-inch Pipe Wrench', 'Greenline Safety Boot (Size 42)'],
  ['Boltless Storage Rack 5-tier', 'Heavy-Duty Pallet Rack Bay', 'Stackable Parts Bin Set (24)', 'Wire Mesh Storage Cage', 'Adjustable Warehouse Workbench'],
];
const brandSeeds = [
  ['Lenovo', 'HP', 'Dell', 'Acer', 'ASUS'],
  ['HP', 'Canon', 'Epson', 'Brother', 'Epson'],
  ['Crestline', 'Oakline', 'Crestline', 'Steelcase', 'Oakline'],
  ['TP-Link', 'Ubiquiti', 'MikroTik', 'Cisco', 'TP-Link'],
  ['Anker', 'JBL', 'Logitech', 'Baseus', 'Samsung'],
  ['APC', 'Mikano', 'Luminous', 'Felix Solar', 'NorthBridge'],
  ['WestMark', 'Haier Thermocool', 'Binatone', 'Scanfrost', 'WestMark'],
  ['PrimePack', 'PrimePack', 'PrimePack', 'PrimePack', 'PrimePack'],
  ['Greenline', 'Bosch', '3M', 'Ingco', 'Greenline'],
  ['Boltless', 'RackPro', 'Tactix', 'Greenline', 'Boltless'],
];
const categoryBaseCosts = [480000, 95000, 185000, 68000, 24000, 140000, 45000, 8500, 18000, 42000];
const productCodes = ['LAP', 'PRN', 'OFC', 'NET', 'MOB', 'ELC', 'HOM', 'PKG', 'IND', 'STO'];

function daysAgo(days) {
  return new Date(Date.now() - days * 86400000).toISOString();
}

function dateOnly(daysFromNow) {
  return new Date(Date.now() + daysFromNow * 86400000).toISOString().slice(0, 10);
}

function createProducts(categories, suppliers, warehouses) {
  return productNameSeeds.flatMap((names, categoryIndex) =>
    names.map((name, itemIndex) => {
      const index = categoryIndex * 5 + itemIndex;
      const costPrice = categoryBaseCosts[categoryIndex] + itemIndex * Math.round(categoryBaseCosts[categoryIndex] * 0.11);
      return {
        id: `product-${String(index + 1).padStart(3, '0')}`,
        name,
        sku: `SM-${productCodes[categoryIndex]}-${String(index + 1).padStart(4, '0')}`,
        barcode: `615000${String(2600000 + index * 137).padStart(7, '0')}`,
        description: `${name}, supplied for business operations and maintained as a fictional StockMaster demo record.`,
        categoryId: categories[categoryIndex].id,
        brand: brandSeeds[categoryIndex][itemIndex],
        costPrice,
        sellingPrice: Math.round(costPrice * 1.24 / 100) * 100,
        reorderLevel: 8 + ((index * 7) % 13),
        primaryWarehouseId: warehouses[index % warehouses.length].id,
        supplierId: suppliers[(index * 3 + categoryIndex) % suppliers.length].id,
        createdAt: daysAgo(110 - index),
        active: true,
      };
    }),
  );
}

function createInventory(products, warehouses) {
  return products.flatMap((product, index) => {
    const quantity =
      index % 17 === 0 ? 0 :
        index % 13 === 0 ? 2 :
          index % 7 === 0 ? 7 + (index % 4) :
            26 + ((index * 19) % 95);
    const primary = {
      id: `stock-${product.id}-${product.primaryWarehouseId}`,
      productId: product.id,
      warehouseId: product.primaryWarehouseId,
      quantityOnHand: quantity,
      reservedQuantity: Math.min(quantity, Math.floor(quantity * 0.08)),
    };
    if (quantity === 0 || index % 6 !== 0) return [primary];
    const otherWarehouse = warehouses[(index + 1) % warehouses.length];
    return [
      primary,
      {
        id: `stock-${product.id}-${otherWarehouse.id}`,
        productId: product.id,
        warehouseId: otherWarehouse.id,
        quantityOnHand: 8 + (index % 17),
        reservedQuantity: 0,
      },
    ];
  });
}

function createPurchaseOrders(products, suppliers) {
  const statuses = ['Received', 'Received', 'Received', 'Pending Approval', 'Approved', 'Ordered', 'Partially Received', 'Draft', 'Cancelled', 'Ordered', 'Received', 'Approved', 'Pending Approval', 'Ordered', 'Draft'];
  return statuses.map((status, index) => {
    const supplier = suppliers[index % suppliers.length];
    const lines = [0, 1 + (index % 2)].map((offset) => {
      const product = products[(index * 3 + offset * 9) % products.length];
      return {
        productId: product.id,
        productName: product.name,
        sku: product.sku,
        quantity: 3 + ((index + offset * 4) % 10),
        unitCost: product.costPrice,
      };
    });
    return {
      id: `po-${String(index + 1).padStart(3, '0')}`,
      reference: `PO-2026-${String(index + 1).padStart(4, '0')}`,
      supplierId: supplier.id,
      supplierName: supplier.name,
      warehouseId: `warehouse-${String((index % 4) + 1).padStart(2, '0')}`,
      orderDate: dateOnly(-54 + index * 3),
      expectedDelivery: dateOnly(-46 + index * 3),
      status,
      lines,
      total: lines.reduce((sum, line) => sum + line.quantity * line.unitCost, 0),
      notes: index % 3 === 0 ? 'Consolidated replenishment for the next operating cycle.' : '',
      createdAt: daysAgo(54 - index * 3),
      receivedAt: status === 'Received' ? daysAgo(45 - index * 4) : null,
    };
  });
}

function createSalesOrders(products, warehouses) {
  const statuses = ['Completed', 'Dispatched', 'Completed', 'Ready for Dispatch', 'Processing', 'Confirmed', 'Draft', 'Cancelled', 'Completed', 'Confirmed', 'Processing', 'Dispatched', 'Draft', 'Ready for Dispatch', 'Completed'];
  return statuses.map((status, index) => {
    const product = products[(index * 7 + 4) % products.length];
    const lines = [
      {
        productId: product.id,
        productName: product.name,
        sku: product.sku,
        quantity: 1 + (index % 4),
        unitPrice: product.sellingPrice,
        warehouseId: warehouses[index % warehouses.length].id,
      },
    ];
    if (index % 3 === 0) {
      const second = products[(index * 7 + 11) % products.length];
      lines.push({
        productId: second.id,
        productName: second.name,
        sku: second.sku,
        quantity: 1 + (index % 3),
        unitPrice: second.sellingPrice,
        warehouseId: warehouses[(index + 1) % warehouses.length].id,
      });
    }
    return {
      id: `so-${String(index + 1).padStart(3, '0')}`,
      reference: `SO-2026-${String(index + 1).padStart(4, '0')}`,
      customerName: [
        'Meridian Business Centre', 'Abuja Medical Network', 'Olive Branch Schools',
        'Coastline Engineering', 'Kano Retail Cooperative',
      ][index % 5],
      customerEmail: `procurement${index + 1}@buyer.example`,
      orderDate: dateOnly(-29 + index * 2),
      status,
      lines,
      total: lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0),
      createdAt: daysAgo(29 - index * 2),
      dispatchedAt: ['Dispatched', 'Completed'].includes(status) ? daysAgo(18 - index) : null,
    };
  });
}

function createTransfers(warehouses, products) {
  const statuses = ['Completed', 'Completed', 'In Transit', 'Pending', 'Draft', 'Completed', 'Cancelled', 'Pending', 'Draft', 'In Transit', 'Pending', 'Completed'];
  return statuses.map((status, index) => {
    const source = warehouses[index % warehouses.length];
    const destination = warehouses[(index + 1) % warehouses.length];
    const product = products[(index * 5 + 2) % products.length];
    const lines = [{
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      quantity: 2 + (index % 7),
    }];
    return {
      id: `transfer-${String(index + 1).padStart(3, '0')}`,
      reference: `TR-2026-${String(index + 1).padStart(4, '0')}`,
      sourceWarehouseId: source.id,
      sourceWarehouseName: source.name,
      destinationWarehouseId: destination.id,
      destinationWarehouseName: destination.name,
      requestDate: dateOnly(-22 + index),
      expectedArrival: dateOnly(-18 + index),
      status,
      lines,
      createdAt: daysAgo(22 - index),
      completedAt: status === 'Completed' ? daysAgo(19 - index) : null,
    };
  });
}

function createMovements(products, warehouses, purchaseOrders, salesOrders, transfers) {
  const types = ['Stock received', 'Stock sold', 'Stock transferred', 'Stock adjustment', 'Damaged stock', 'Returned stock'];
  const transactionMovements = [
    ...purchaseOrders.filter((order) => order.status === 'Received').flatMap((order) =>
      order.lines.map((line) => ({
        type: 'Stock received',
        productId: line.productId,
        productName: line.productName,
        sku: line.sku,
        quantityChange: line.quantity,
        sourceWarehouseId: order.warehouseId,
        sourceWarehouseName: warehouses.find((item) => item.id === order.warehouseId).name,
        referenceDocument: order.reference,
        reason: 'Supplier order received.',
        createdAt: order.receivedAt,
      })),
    ),
    ...salesOrders.filter((order) => ['Dispatched', 'Completed'].includes(order.status)).flatMap((order) =>
      order.lines.map((line) => ({
        type: 'Stock sold',
        productId: line.productId,
        productName: line.productName,
        sku: line.sku,
        quantityChange: -line.quantity,
        sourceWarehouseId: line.warehouseId,
        sourceWarehouseName: warehouses.find((item) => item.id === line.warehouseId).name,
        referenceDocument: order.reference,
        reason: `Customer order ${order.customerName} dispatched.`,
        createdAt: order.dispatchedAt,
      })),
    ),
    ...transfers.filter((item) => item.status === 'Completed').flatMap((transfer) =>
      transfer.lines.map((line) => ({
        type: 'Stock transferred',
        productId: line.productId,
        productName: line.productName,
        sku: line.sku,
        quantityChange: -line.quantity,
        sourceWarehouseId: transfer.sourceWarehouseId,
        sourceWarehouseName: transfer.sourceWarehouseName,
        destinationWarehouseId: transfer.destinationWarehouseId,
        destinationWarehouseName: transfer.destinationWarehouseName,
        referenceDocument: transfer.reference,
        reason: 'Completed inter-warehouse stock transfer.',
        createdAt: transfer.completedAt,
      })),
    ),
  ];
  const movements = transactionMovements.slice(0, 28);
  for (let index = movements.length; index < 50; index += 1) {
    const product = products[(index * 11 + 3) % products.length];
    const warehouse = warehouses[(index * 3) % warehouses.length];
    const type = types[index % types.length];
    const quantityChange = type === 'Damaged stock' || type === 'Stock sold' || type === 'Stock transferred'
      ? -(1 + (index % 8))
      : 1 + (index % 14);
    movements.push({
      type,
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      quantityChange,
      sourceWarehouseId: warehouse.id,
      sourceWarehouseName: warehouse.name,
      destinationWarehouseId: null,
      destinationWarehouseName: null,
      referenceDocument: `ADJ-2026-${String(index + 1).padStart(4, '0')}`,
      reason: [
        'Cycle count reconciliation.',
        'Received supplier replenishment.',
        'Damaged during handling and removed from saleable stock.',
        'Return inspected and added back to available inventory.',
      ][index % 4],
      createdAt: daysAgo(index + 1),
    });
  }
  return movements.slice(0, 50).map((movement, index) => ({
    id: `movement-${String(index + 1).padStart(3, '0')}`,
    reference: `SM-2026-${String(index + 1).padStart(4, '0')}`,
    destinationWarehouseId: null,
    destinationWarehouseName: null,
    ...movement,
  }));
}

export function createSampleData() {
  const categories = categorySeeds.map(([name, code], index) => ({
    id: `category-${String(index + 1).padStart(2, '0')}`,
    name,
    code,
    description: `${name} stocked for the day-to-day needs of Nigerian business operations.`,
    createdAt: daysAgo(160 - index * 4),
  }));
  const warehouses = warehouseSeeds.map(([name, address, manager, capacityUnits], index) => ({
    id: `warehouse-${String(index + 1).padStart(2, '0')}`,
    name,
    address,
    manager,
    phone: `+234 ${index === 0 ? '1' : index === 1 ? '9' : index === 2 ? '2' : '84'} 555 ${String(5300 + index)}`,
    capacityUnits,
    createdAt: daysAgo(210 - index * 12),
  }));
  const suppliers = supplierSeeds.map(([name, company, email, phone, location], index) => ({
    id: `supplier-${String(index + 1).padStart(2, '0')}`,
    name,
    company,
    email,
    phone,
    location,
    categoryIds: [categories[index % 10].id, categories[(index + 3) % 10].id],
    notes: index % 3 === 0 ? 'Lead time is typically 5–7 business days after order approval.' : '',
    createdAt: daysAgo(180 - index * 6),
  }));
  const products = createProducts(categories, suppliers, warehouses);
  const inventory = createInventory(products, warehouses);
  const purchaseOrders = createPurchaseOrders(products, suppliers);
  const salesOrders = createSalesOrders(products, warehouses);
  const transfers = createTransfers(warehouses, products);
  const movements = createMovements(products, warehouses, purchaseOrders, salesOrders, transfers);
  return {
    schemaVersion: 1,
    categories,
    warehouses,
    suppliers,
    products,
    inventory,
    purchaseOrders,
    salesOrders,
    transfers,
    movements,
    preferences: {
      businessName: 'StockMaster Demo Operations',
      currency: 'NGN',
      lowStockThreshold: 1,
      defaultWarehouseId: warehouses[0].id,
      userName: 'Operations Manager',
      userRole: 'Warehouse operations · Demo',
      alerts: { lowStock: true, purchaseOrders: true, transfers: true },
    },
    counters: {
      product: products.length,
      category: categories.length,
      warehouse: warehouses.length,
      supplier: suppliers.length,
      purchaseOrder: purchaseOrders.length,
      salesOrder: salesOrders.length,
      transfer: transfers.length,
      movement: movements.length,
    },
  };
}
