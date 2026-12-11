import { useEffect, useMemo, useState } from 'react';
import { Download, ScanLine } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import Badge from '../components/common/Badge.jsx';
import Button from '../components/common/Button.jsx';
import DataTable from '../components/common/DataTable.jsx';
import FilterBar from '../components/common/FilterBar.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import Panel from '../components/common/Panel.jsx';
import AdjustStockModal from '../components/forms/AdjustStockModal.jsx';
import { useStockMaster } from '../context/StockMasterProvider.jsx';
import { useToast } from '../context/ToastProvider.jsx';
import { getInventoryRows } from '../data/selectors.js';
import { downloadCsv, toCsv } from '../utils/csv.js';
import { formatMoney, formatNumber } from '../utils/format.js';

export default function InventoryPage() {
  const { data } = useStockMaster();
  const notify = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [warehouseId, setWarehouseId] = useState('');
  const [status, setStatus] = useState('');
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [selected, setSelected] = useState({});
  useEffect(() => {
    const filter = searchParams.get('status');
    if (filter === 'low') setStatus('Low Stock');
    else if (filter === 'out') setStatus('Out of Stock');
    if (searchParams.get('adjust') === '1') {
      setSelected({});
      setAdjustOpen(true);
    }
    if (filter || searchParams.has('adjust')) setSearchParams({}, { replace: true });
  }, [searchParams, setSearchParams]);
  const rows = useMemo(() => getInventoryRows(data).filter((item) =>
    (!query.trim() || `${item.product?.name ?? ''} ${item.product?.sku ?? ''} ${item.product?.barcode ?? ''}`.toLowerCase().includes(query.trim().toLowerCase())) &&
    (!warehouseId || item.warehouseId === warehouseId) && (!status || item.stockStatus === status),
  ), [data, query, warehouseId, status]);
  const totals = rows.reduce((result, row) => ({ units: result.units + row.quantityOnHand, available: result.available + row.availableQuantity, value: result.value + row.inventoryValue }), { units: 0, available: 0, value: 0 });
  const columns = [
    { key: 'product', label: 'Product / SKU', sortValue: (item) => item.product?.name ?? '', render: (item) => <span className="block min-w-44"><Link to={`/products/${item.productId}`} className="block font-semibold text-paper hover:text-lime-300">{item.product?.name ?? 'Former product'}</Link><code className="mt-1 block font-mono text-[9px] text-lime-300">{item.product?.sku ?? 'SKU archived'}</code></span> },
    { key: 'warehouse', label: 'Warehouse', sortValue: (item) => item.warehouse?.name ?? '', render: (item) => <Link to={item.warehouse ? `/warehouses/${item.warehouse.id}` : '/warehouses'} className="block min-w-36 text-[10px] text-paper-2 hover:text-lime-300">{item.warehouse?.name ?? 'Former warehouse'}</Link> },
    { key: 'onHand', label: 'On hand', sortValue: (item) => item.quantityOnHand, render: (item) => <span className="font-mono text-paper-2">{formatNumber(item.quantityOnHand)}</span> },
    { key: 'reserved', label: 'Reserved', sortValue: (item) => item.reservedQuantity, render: (item) => <span className="font-mono text-muted">{formatNumber(item.reservedQuantity)}</span> },
    { key: 'available', label: 'Available', sortValue: (item) => item.availableQuantity, render: (item) => <span className="font-mono font-semibold text-paper">{formatNumber(item.availableQuantity)}</span> },
    { key: 'status', label: 'Status', sortValue: (item) => item.stockStatus, render: (item) => <Badge value={item.stockStatus} /> },
    { key: 'value', label: 'Stock value', sortValue: (item) => item.inventoryValue, render: (item) => <span className="whitespace-nowrap font-mono text-[10px] text-paper-2">{formatMoney(item.inventoryValue)}</span> },
    { key: 'action', label: 'Action', render: (item) => <button type="button" onClick={() => { setSelected({ productId: item.productId, warehouseId: item.warehouseId }); setAdjustOpen(true); }} className="inline-flex items-center gap-1.5 px-2 py-1 text-[9px] font-semibold uppercase text-lime-300 hover:bg-ink-800"><ScanLine aria-hidden="true" size={12} /> Adjust</button> },
  ];
  const exportCsv = () => {
    try {
      downloadCsv(`stockmaster-inventory-${new Date().toISOString().slice(0, 10)}.csv`, toCsv(['Product', 'SKU', 'Warehouse', 'On hand', 'Reserved', 'Available', 'Status', 'Stock value NGN'], rows.map((item) => [item.product?.name, item.product?.sku, item.warehouse?.name, item.quantityOnHand, item.reservedQuantity, item.availableQuantity, item.stockStatus, item.inventoryValue])));
      notify(`${rows.length} inventory locations exported.`);
    } catch (error) { notify(error instanceof Error ? error.message : 'CSV export failed.', 'error'); }
  };
  return (
    <div className="mx-auto w-full max-w-[1700px] px-4 pb-12 pt-6 sm:px-6 sm:pt-8 lg:px-8">
      <PageHeader eyebrow="Stock control / location ledger" title="Inventory" description="Review stock by product and warehouse. Record an adjustment with a reason to preserve the audit trail." action={<><Button variant="outline" icon={Download} onClick={exportCsv}>Export CSV</Button><Button icon={ScanLine} onClick={() => { setSelected({}); setAdjustOpen(true); }}>Adjust stock</Button></>} />
      <div className="mb-4 grid gap-2 sm:grid-cols-3">{[['On-hand units', formatNumber(totals.units)], ['Available to sell', formatNumber(totals.available)], ['Inventory cost value', formatMoney(totals.value)]].map(([label, value]) => <div key={label} className="border border-ink-800 bg-ink-900 p-3"><p className="font-mono text-[8px] uppercase tracking-wide text-muted">{label}</p><p className="mt-1 font-mono text-lg font-semibold text-paper">{value}</p></div>)}</div>
      <Panel title="Location-level inventory" eyebrow={`${rows.length} product / warehouse rows`} bodyClassName="overflow-hidden">
        <FilterBar query={query} onQueryChange={setQuery} placeholder="Search product, SKU or barcode…" filters={[
          { label: 'Warehouse', value: warehouseId, onChange: setWarehouseId, options: data.warehouses.map((item) => ({ value: item.id, label: item.name })) },
          { label: 'Status', value: status, onChange: setStatus, options: ['Healthy', 'Low Stock', 'Critical', 'Out of Stock'] },
        ]} onReset={() => { setQuery(''); setWarehouseId(''); setStatus(''); }} />
        <DataTable rows={rows} columns={columns} emptyTitle="No inventory rows found" emptyDescription="Change the filters or add stock to a product." mobileRender={(item) => <div className="space-y-2"><div className="flex items-start justify-between gap-2"><Link to={`/products/${item.productId}`} className="text-xs font-semibold text-paper">{item.product?.name ?? 'Former product'}</Link><Badge value={item.stockStatus} /></div><p className="font-mono text-[9px] text-lime-300">{item.product?.sku ?? 'Archived SKU'}</p><p className="text-[9px] text-muted">{item.warehouse?.name ?? 'Former warehouse'}</p><div className="flex justify-between font-mono text-[9px] text-paper-2"><span>{item.quantityOnHand} on hand · {item.reservedQuantity} reserved</span><strong>{item.availableQuantity} available</strong></div><div className="flex justify-end"><button type="button" onClick={() => { setSelected({ productId: item.productId, warehouseId: item.warehouseId }); setAdjustOpen(true); }} className="text-[9px] font-semibold uppercase text-lime-300">Adjust stock</button></div></div>} />
      </Panel>
      <AdjustStockModal open={adjustOpen} onClose={() => setAdjustOpen(false)} productId={selected.productId ?? ''} warehouseId={selected.warehouseId ?? ''} />
    </div>
  );
}
