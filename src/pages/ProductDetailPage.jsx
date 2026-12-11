import { useMemo, useState } from 'react';
import { ArrowLeft, Barcode, Boxes, CircleDollarSign, MapPin, Pencil, ScanLine, Trash2, Truck } from 'lucide-react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import AdjustStockModal from '../components/forms/AdjustStockModal.jsx';
import Badge from '../components/common/Badge.jsx';
import Button from '../components/common/Button.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import Panel from '../components/common/Panel.jsx';
import { useStockMaster } from '../context/StockMasterProvider.jsx';
import { useToast } from '../context/ToastProvider.jsx';
import { getProductStock } from '../data/selectors.js';
import { formatDate, formatMoney, formatNumber } from '../utils/format.js';

export default function ProductDetailPage() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const notify = useToast();
  const { data, deleteRecord } = useStockMaster();
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [adjustWarehouseId, setAdjustWarehouseId] = useState('');
  const product = data.products.find((item) => item.id === productId);
  const stock = product ? getProductStock(data, product.id) : null;
  const category = data.categories.find((item) => item.id === product?.categoryId);
  const supplier = data.suppliers.find((item) => item.id === product?.supplierId);
  const rows = useMemo(() => data.inventory.filter((item) => item.productId === productId).map((item) => ({ ...item, warehouse: data.warehouses.find((warehouse) => warehouse.id === item.warehouseId) })), [data.inventory, data.warehouses, productId]);
  const movements = useMemo(() => data.movements.filter((item) => item.productId === productId).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 10), [data.movements, productId]);
  const purchaseLines = data.purchaseOrders.flatMap((order) => order.lines.filter((line) => line.productId === productId).map((line) => ({ ...line, order }))).slice(0, 6);
  const salesLines = data.salesOrders.flatMap((order) => order.lines.filter((line) => line.productId === productId).map((line) => ({ ...line, order }))).slice(0, 6);
  if (!product) return <Navigate to="/products" replace />;
  const remove = () => {
    if (!window.confirm(`Delete ${product.name}? Historical references will retain SKU snapshots.`)) return;
    const result = deleteRecord('product', product.id);
    if (!result.ok) notify(result.error, 'error');
    else { notify(result.message ?? 'Product removed from the active catalogue.', result.message ? 'warning' : 'success'); navigate('/products'); }
  };
  return (
    <div className="mx-auto w-full max-w-[1500px] px-4 pb-12 pt-6 sm:px-6 sm:pt-8 lg:px-8">
      <PageHeader eyebrow={`${category?.name ?? 'Product'} / product record`} title={product.name} description={product.description} action={<><Link to="/products" className="inline-flex h-9 items-center gap-2 border border-ink-700 px-3 text-[10px] font-semibold uppercase text-paper-2 hover:bg-ink-800"><ArrowLeft aria-hidden="true" size={13} /> Catalogue</Link><Button variant="outline" icon={Pencil} onClick={() => navigate('/products?edit=' + product.id)}>Edit product</Button><Button icon={ScanLine} onClick={() => { setAdjustWarehouseId(product.primaryWarehouseId); setAdjustOpen(true); }}>Adjust stock</Button></>} />
      <div className="mb-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
        <div className="border border-ink-800 bg-ink-900 p-4"><p className="font-mono text-[8px] uppercase tracking-wide text-muted">Available units</p><p className="mt-2 font-mono text-2xl font-bold text-paper">{formatNumber(stock.availableQuantity)}</p><Badge value={stock.status} /></div>
        <div className="border border-ink-800 bg-ink-900 p-4"><p className="font-mono text-[8px] uppercase tracking-wide text-muted">Cost price</p><p className="mt-2 font-mono text-lg font-semibold text-paper">{formatMoney(product.costPrice)}</p></div>
        <div className="border border-ink-800 bg-ink-900 p-4"><p className="font-mono text-[8px] uppercase tracking-wide text-muted">Selling price</p><p className="mt-2 font-mono text-lg font-semibold text-lime-300">{formatMoney(product.sellingPrice)}</p></div>
        <div className="border border-ink-800 bg-ink-900 p-4"><p className="font-mono text-[8px] uppercase tracking-wide text-muted">Reorder point</p><p className="mt-2 font-mono text-2xl font-bold text-paper">{product.reorderLevel}</p><p className="mt-1 text-[9px] text-muted">Available units before replenishment</p></div>
      </div>
      <div className="grid gap-3 xl:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)]">
        <div className="space-y-3">
          <Panel title="Item information" eyebrow="Product identity" action={<button type="button" onClick={remove} className="inline-flex h-7 items-center gap-1.5 px-2 text-[9px] font-semibold uppercase tracking-wide text-red-300 hover:bg-red-950/30"><Trash2 aria-hidden="true" size={12} /> Delete</button>} bodyClassName="grid gap-4 p-4 sm:grid-cols-2">
            {[['SKU', product.sku, Boxes], ['Barcode', product.barcode, Barcode], ['Brand', product.brand, CircleDollarSign], ['Category', category?.name ?? 'Uncategorised', Boxes], ['Primary warehouse', data.warehouses.find((item) => item.id === product.primaryWarehouseId)?.name ?? 'Unassigned', MapPin], ['Supplier', supplier?.name ?? 'Not assigned', Truck]].map(([label, value, Icon]) => <div key={label} className="flex min-w-0 items-center gap-3 border border-ink-800 bg-ink-950 p-3"><span className="flex size-8 shrink-0 items-center justify-center bg-ink-800 text-lime-300"><Icon aria-hidden="true" size={14} /></span><span className="min-w-0"><span className="block font-mono text-[8px] uppercase tracking-wide text-muted">{label}</span><span className="mt-1 block truncate text-[10px] font-semibold text-paper-2">{value}</span></span></div>)}
          </Panel>
          <Panel title="Warehouse locations" eyebrow="Current stock by site">
            {rows.length ? <div className="divide-y divide-ink-800">{rows.map((row) => <div key={row.id} className="flex items-center gap-3 px-4 py-3"><WarehouseIcon /><div className="min-w-0 flex-1"><p className="truncate text-[10px] font-semibold text-paper-2">{row.warehouse?.name ?? 'Former warehouse'}</p><p className="mt-1 font-mono text-[8px] text-muted">{formatNumber(row.reservedQuantity)} reserved · {formatNumber(row.quantityOnHand - row.reservedQuantity)} available</p></div><span className="font-mono text-sm font-bold text-paper">{formatNumber(row.quantityOnHand)}</span><Button variant="outline" onClick={() => { setAdjustWarehouseId(row.warehouseId); setAdjustOpen(true); }} className="min-h-7 px-2 py-1 text-[8px]">Adjust</Button></div>)}</div> : <div className="p-5 text-xs text-muted">No inventory records exist for this item.</div>}
          </Panel>
          <Panel title="Movement history" eyebrow="Recent ledger activity" action={<Link to={`/movements?product=${product.id}`} className="font-mono text-[9px] uppercase text-lime-300">Full ledger →</Link>}>
            {movements.length ? <div className="divide-y divide-ink-800">{movements.map((item) => <div key={item.id} className="flex items-center gap-3 px-4 py-3"><span className={`font-mono text-xs font-bold ${item.quantityChange > 0 ? 'text-lime-300' : 'text-amber-300'}`}>{item.quantityChange > 0 ? '+' : ''}{item.quantityChange}</span><div className="min-w-0 flex-1"><p className="text-[10px] font-semibold text-paper-2">{item.type}</p><p className="mt-0.5 font-mono text-[8px] text-muted">{item.reference} · {item.reason}</p></div><time className="text-[9px] text-muted">{formatDate(item.createdAt)}</time></div>)}</div> : <div className="p-5 text-xs text-muted">No movement history is linked to this product.</div>}
          </Panel>
        </div>
        <div className="space-y-3">
          <Panel title="Order activity" eyebrow="Recent purchase and sales lines">
            <div className="border-b border-ink-800 p-4"><p className="mb-2 font-mono text-[8px] font-bold uppercase tracking-wide text-lime-300">Purchases</p>{purchaseLines.length ? purchaseLines.map(({ order, quantity }) => <div key={`${order.id}-${quantity}`} className="mb-2 flex items-center justify-between gap-2 last:mb-0"><span className="min-w-0"><Link to="/purchase-orders" className="block truncate text-[10px] font-medium text-paper-2 hover:text-lime-300">{order.reference} · {order.supplierName}</Link><span className="text-[8px] text-muted">{formatDate(order.orderDate)}</span></span><span className="font-mono text-[10px] font-semibold text-lime-300">+{quantity}</span></div>) : <p className="text-[9px] text-muted">No purchase lines found.</p>}</div>
            <div className="p-4"><p className="mb-2 font-mono text-[8px] font-bold uppercase tracking-wide text-amber-300">Sales</p>{salesLines.length ? salesLines.map(({ order, quantity }) => <div key={`${order.id}-${quantity}`} className="mb-2 flex items-center justify-between gap-2 last:mb-0"><span className="min-w-0"><Link to="/sales-orders" className="block truncate text-[10px] font-medium text-paper-2 hover:text-lime-300">{order.reference} · {order.customerName}</Link><span className="text-[8px] text-muted">{formatDate(order.orderDate)}</span></span><span className="font-mono text-[10px] font-semibold text-amber-300">−{quantity}</span></div>) : <p className="text-[9px] text-muted">No sales lines found.</p>}</div>
          </Panel>
          <Panel title="Unit economics" eyebrow="Pricing reference" bodyClassName="p-4">
            <div className="space-y-3">{[['Unit cost', formatMoney(product.costPrice)], ['Selling price', formatMoney(product.sellingPrice)], ['Gross margin / unit', formatMoney(product.sellingPrice - product.costPrice)], ['Margin rate', `${product.sellingPrice ? Math.round((product.sellingPrice - product.costPrice) / product.sellingPrice * 100) : 0}%`], ['Current stock value', formatMoney(stock.quantityOnHand * product.costPrice)]].map(([label, value]) => <div key={label} className="flex items-center justify-between gap-3 border-b border-ink-800 pb-2 last:border-0 last:pb-0"><span className="text-[10px] text-muted">{label}</span><span className="font-mono text-[10px] font-semibold text-paper-2">{value}</span></div>)}</div>
          </Panel>
        </div>
      </div>
      <AdjustStockModal open={adjustOpen} onClose={() => setAdjustOpen(false)} productId={product.id} warehouseId={adjustWarehouseId} />
    </div>
  );
}

function WarehouseIcon() {
  return <span className="flex size-8 shrink-0 items-center justify-center bg-ink-800 text-lime-300"><MapPin aria-hidden="true" size={14} /></span>;
}
