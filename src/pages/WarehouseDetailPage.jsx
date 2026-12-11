import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowLeftRight, Boxes, MapPin, Pencil, Phone, ScanLine, Truck, UserRound, Warehouse as WarehouseIcon } from 'lucide-react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import AdjustStockModal from '../components/forms/AdjustStockModal.jsx';
import Badge from '../components/common/Badge.jsx';
import Button from '../components/common/Button.jsx';
import DataTable from '../components/common/DataTable.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import Panel from '../components/common/Panel.jsx';
import { useStockMaster } from '../context/StockMasterProvider.jsx';
import { formatDate, formatMoney, formatNumber } from '../utils/format.js';
import { getWarehouseSummary } from '../data/selectors.js';

export default function WarehouseDetailPage() {
  const { warehouseId } = useParams();
  const navigate = useNavigate();
  const { data } = useStockMaster();
  const [adjustOpen, setAdjustOpen] = useState(false);
  const summary = getWarehouseSummary(data, warehouseId);
  const rows = useMemo(() => summary?.rows.filter((item) => item.quantityOnHand > 0 || item.reservedQuantity > 0).sort((a, b) => b.quantityOnHand - a.quantityOnHand) ?? [], [summary]);
  const purchaseOrders = data.purchaseOrders.filter((item) => item.warehouseId === warehouseId).slice(0, 5);
  const transfers = data.transfers.filter((item) => item.sourceWarehouseId === warehouseId || item.destinationWarehouseId === warehouseId).slice(0, 5);
  if (!summary) return <Navigate to="/warehouses" replace />;
  const columns = [
    { key: 'product', label: 'Product / SKU', sortValue: (item) => item.product?.name ?? '', render: (item) => <span className="block min-w-40"><Link to={`/products/${item.productId}`} className="block font-semibold text-paper hover:text-lime-300">{item.product?.name ?? 'Former product'}</Link><code className="mt-1 block font-mono text-[9px] text-muted">{item.product?.sku ?? 'Archived SKU'}</code></span> },
    { key: 'onHand', label: 'On hand', sortValue: (item) => item.quantityOnHand, render: (item) => <span className="font-mono text-paper-2">{formatNumber(item.quantityOnHand)}</span> },
    { key: 'available', label: 'Available', sortValue: (item) => item.availableQuantity, render: (item) => <span className="font-mono font-semibold text-paper">{formatNumber(item.availableQuantity)}</span> },
    { key: 'status', label: 'Stock status', sortValue: (item) => item.stockStatus, render: (item) => <Badge value={item.stockStatus} /> },
    { key: 'value', label: 'Cost value', sortValue: (item) => item.inventoryValue, render: (item) => <span className="font-mono text-[10px] text-paper-2">{formatMoney(item.inventoryValue)}</span> },
  ];
  return (
    <div className="mx-auto w-full max-w-[1600px] px-4 pb-12 pt-6 sm:px-6 sm:pt-8 lg:px-8">
      <PageHeader eyebrow="Network / warehouse detail" title={summary.warehouse.name} description={summary.warehouse.address} action={<><Link to="/warehouses" className="inline-flex h-9 items-center gap-2 border border-ink-700 px-3 text-[10px] font-semibold uppercase text-paper-2 hover:bg-ink-800"><ArrowLeft aria-hidden="true" size={13} /> Warehouses</Link><Button variant="outline" icon={Pencil} onClick={() => navigate(`/warehouses?edit=${warehouseId}`)}>Edit site</Button><Button icon={ScanLine} onClick={() => setAdjustOpen(true)}>Adjust stock</Button></>} />
      <div className="mb-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Units on hand" value={formatNumber(summary.totalUnits)} icon={Boxes} />
        <Metric label="Product SKUs" value={formatNumber(summary.productCount)} icon={WarehouseIcon} />
        <Metric label="Inventory cost value" value={formatMoney(summary.inventoryValue)} icon={Truck} />
        <Metric label="Capacity used" value={`${summary.capacityPercent}%`} icon={MapPin} />
      </div>
      <div className="grid gap-3 xl:grid-cols-[minmax(0,1.3fr)_minmax(300px,0.7fr)]">
        <div className="min-w-0 space-y-3">
          <Panel title="Stock by SKU" eyebrow={`${rows.length} active inventory rows`} bodyClassName="overflow-hidden"><DataTable rows={rows} columns={columns} emptyTitle="No stock at this site" emptyDescription="Use a purchase receipt, transfer, or stock adjustment to add product inventory." mobileRender={(item) => <div className="space-y-2"><div className="flex items-start justify-between gap-2"><Link to={`/products/${item.productId}`} className="text-[11px] font-semibold text-paper">{item.product?.name}</Link><Badge value={item.stockStatus} /></div><code className="font-mono text-[9px] text-muted">{item.product?.sku}</code><p className="font-mono text-[9px] text-paper-2">{item.quantityOnHand} on hand · {item.availableQuantity} available · {formatMoney(item.inventoryValue)}</p></div>} /></Panel>
          <Panel title="Warehouse profile" eyebrow="Accountability and capacity" bodyClassName="grid gap-3 p-4 sm:grid-cols-2">
            <Info icon={UserRound} label="Site manager" value={summary.warehouse.manager} />
            <Info icon={Phone} label="Contact" value={summary.warehouse.phone || 'Not provided'} />
            <Info icon={MapPin} label="Address" value={summary.warehouse.address} />
            <Info icon={WarehouseIcon} label="Capacity" value={`${formatNumber(summary.totalUnits)} / ${formatNumber(summary.warehouse.capacityUnits)} units`} />
            <div className="sm:col-span-2"><div className="h-2 bg-ink-800"><div className="h-full bg-lime-400" style={{ width: `${summary.capacityPercent}%` }} /></div><p className="mt-1.5 text-right font-mono text-[8px] uppercase text-muted">{summary.capacityPercent}% of configured capacity</p></div>
          </Panel>
        </div>
        <div className="min-w-0 space-y-3">
          <Panel title="Inbound purchase orders" eyebrow="Receiving destination" action={<Link to="/purchase-orders" className="font-mono text-[9px] uppercase text-lime-300">All POs →</Link>}>
            {purchaseOrders.length ? <div className="divide-y divide-ink-800">{purchaseOrders.map((order) => <div key={order.id} className="flex items-center justify-between gap-2 px-4 py-3"><div className="min-w-0"><p className="truncate font-mono text-[9px] font-semibold text-lime-300">{order.reference}</p><p className="mt-1 truncate text-[9px] text-muted">{order.supplierName} · {formatDate(order.expectedDelivery)}</p></div><Badge value={order.status} /></div>)}</div> : <p className="p-4 text-[10px] text-muted">No purchase orders for this site.</p>}
          </Panel>
          <Panel title="Transfer activity" eyebrow="Network movement">
            {transfers.length ? <div className="divide-y divide-ink-800">{transfers.map((transfer) => <div key={transfer.id} className="flex items-center gap-2 px-4 py-3"><ArrowLeftRight aria-hidden="true" size={13} className="shrink-0 text-muted" /><div className="min-w-0 flex-1"><p className="truncate font-mono text-[9px] font-semibold text-lime-300">{transfer.reference}</p><p className="mt-1 truncate text-[9px] text-muted">{transfer.sourceWarehouseName} → {transfer.destinationWarehouseName}</p></div><Badge value={transfer.status} /></div>)}</div> : <p className="p-4 text-[10px] text-muted">No transfers involving this site.</p>}
          </Panel>
        </div>
      </div>
      <AdjustStockModal open={adjustOpen} onClose={() => setAdjustOpen(false)} warehouseId={warehouseId} />
    </div>
  );
}

function Metric({ label, value, icon: Icon }) {
  return <div className="flex items-center gap-3 border border-ink-800 bg-ink-900 p-4"><span className="flex size-9 items-center justify-center bg-ink-800 text-lime-300"><Icon aria-hidden="true" size={16} /></span><span className="min-w-0"><span className="block font-mono text-[8px] uppercase tracking-wide text-muted">{label}</span><span className="mt-1 block truncate font-mono text-lg font-semibold text-paper">{value}</span></span></div>;
}

function Info({ icon: Icon, label, value }) {
  return <div className="flex items-center gap-2.5 border border-ink-800 bg-ink-950 p-3"><Icon aria-hidden="true" size={14} className="shrink-0 text-lime-300" /><span className="min-w-0"><span className="block font-mono text-[8px] uppercase text-muted">{label}</span><span className="mt-1 block break-words text-[10px] font-medium text-paper-2">{value}</span></span></div>;
}
