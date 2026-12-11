import { useMemo, useState } from 'react';
import { Download, ArrowDownToLine, ArrowUpFromLine, ArrowLeftRight, RotateCcw, ScanLine } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import Badge from '../components/common/Badge.jsx';
import Button from '../components/common/Button.jsx';
import DataTable from '../components/common/DataTable.jsx';
import FilterBar from '../components/common/FilterBar.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import Panel from '../components/common/Panel.jsx';
import { useStockMaster } from '../context/StockMasterProvider.jsx';
import { useToast } from '../context/ToastProvider.jsx';
import { MOVEMENT_TYPES } from '../data/sampleData.js';
import { downloadCsv, toCsv } from '../utils/csv.js';
import { formatDate, formatNumber } from '../utils/format.js';

const iconFor = {
  'Stock received': ArrowDownToLine,
  'Stock sold': ArrowUpFromLine,
  'Stock transferred': ArrowLeftRight,
  'Stock adjustment': ScanLine,
  'Damaged stock': RotateCcw,
  'Returned stock': RotateCcw,
};

export default function MovementsPage() {
  const { data } = useStockMaster();
  const notify = useToast();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [type, setType] = useState('');
  const [warehouseId, setWarehouseId] = useState('');
  const productId = searchParams.get('product') ?? '';
  const product = data.products.find((item) => item.id === productId);
  const rows = useMemo(() => data.movements.filter((item) =>
    (!type || item.type === type) &&
    (!warehouseId || item.sourceWarehouseId === warehouseId || item.destinationWarehouseId === warehouseId) &&
    (!productId || item.productId === productId) &&
    (!query.trim() || `${item.reference} ${item.productName} ${item.sku} ${item.referenceDocument} ${item.reason}`.toLowerCase().includes(query.trim().toLowerCase())),
  ).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)), [data.movements, type, warehouseId, productId, query]);
  const positive = rows.filter((item) => item.quantityChange > 0).reduce((sum, item) => sum + item.quantityChange, 0);
  const negative = rows.filter((item) => item.quantityChange < 0).reduce((sum, item) => sum + Math.abs(item.quantityChange), 0);
  const columns = [
    { key: 'reference', label: 'Movement', sortValue: (item) => item.createdAt, render: (item) => <span className="block min-w-32"><code className="block font-mono text-[10px] font-semibold text-lime-300">{item.reference}</code><span className="mt-1 block text-[9px] text-muted">{formatDate(item.createdAt, true)}</span></span> },
    { key: 'type', label: 'Movement type', sortValue: (item) => item.type, render: (item) => { const Icon = iconFor[item.type] ?? ScanLine; return <span className="inline-flex min-w-32 items-center gap-2 text-[10px] text-paper-2"><Icon aria-hidden="true" size={13} className="text-muted" />{item.type}</span>; } },
    { key: 'product', label: 'Product / SKU', sortValue: (item) => item.productName, render: (item) => <span className="block min-w-40"><Link to={item.productId ? `/products/${item.productId}` : '/products'} className="block font-semibold text-paper hover:text-lime-300">{item.productName}</Link><code className="mt-1 block font-mono text-[9px] text-muted">{item.sku}</code></span> },
    { key: 'quantity', label: 'Quantity', sortValue: (item) => item.quantityChange, render: (item) => <span className={`font-mono text-xs font-bold ${item.quantityChange > 0 ? 'text-lime-300' : 'text-amber-300'}`}>{item.quantityChange > 0 ? '+' : '−'}{formatNumber(Math.abs(item.quantityChange))}</span> },
    { key: 'warehouse', label: 'Warehouse route', sortValue: (item) => item.sourceWarehouseName, render: (item) => <span className="block min-w-40 text-[9px] text-paper-2">{item.sourceWarehouseName}{item.destinationWarehouseName && <span className="block text-muted">→ {item.destinationWarehouseName}</span>}</span> },
    { key: 'document', label: 'Document / reason', render: (item) => <span className="block min-w-36"><span className="block font-mono text-[9px] text-paper-2">{item.referenceDocument}</span><span className="mt-1 block max-w-48 truncate text-[9px] text-muted">{item.reason}</span></span> },
  ];
  const exportCsv = () => {
    try { downloadCsv(`stockmaster-movements-${new Date().toISOString().slice(0, 10)}.csv`, toCsv(['Reference', 'Date', 'Type', 'Product', 'SKU', 'Quantity change', 'Source warehouse', 'Destination warehouse', 'Document', 'Reason'], rows.map((item) => [item.reference, item.createdAt, item.type, item.productName, item.sku, item.quantityChange, item.sourceWarehouseName, item.destinationWarehouseName, item.referenceDocument, item.reason]))); notify(`${rows.length} movements exported.`); } catch (error) { notify(error instanceof Error ? error.message : 'CSV export failed.', 'error'); }
  };
  return (
    <div className="mx-auto w-full max-w-[1700px] px-4 pb-12 pt-6 sm:px-6 sm:pt-8 lg:px-8">
      <PageHeader eyebrow="Audit trail / immutable ledger" title="Stock Movements" description="Every receipt, dispatch, transfer and adjustment is recorded here for operational traceability." action={<Button variant="outline" icon={Download} onClick={exportCsv}>Export CSV</Button>} />
      {product && <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border border-lime-300/20 bg-lime-300/5 p-3"><p className="text-[10px] text-paper-2">Showing ledger entries for <span className="font-semibold text-lime-300">{product.name}</span> · {product.sku}</p><Link to="/movements" className="text-[9px] font-semibold uppercase tracking-wide text-lime-300">Clear product filter</Link></div>}
      <div className="mb-4 grid gap-2 sm:grid-cols-3">{[['Ledger entries', formatNumber(rows.length)], ['Units added', `+${formatNumber(positive)}`], ['Units removed', `−${formatNumber(negative)}`]].map(([label, value]) => <div key={label} className="border border-ink-800 bg-ink-900 p-3"><p className="font-mono text-[8px] uppercase tracking-wide text-muted">{label}</p><p className="mt-1 font-mono text-lg font-semibold text-paper">{value}</p></div>)}</div>
      <Panel title="Movement ledger" eyebrow="Newest entries first" bodyClassName="overflow-hidden">
        <FilterBar query={query} onQueryChange={setQuery} placeholder="Search reference, product, SKU or document…" filters={[
          { label: 'Type', value: type, onChange: setType, options: MOVEMENT_TYPES },
          { label: 'Warehouse', value: warehouseId, onChange: setWarehouseId, options: data.warehouses.map((item) => ({ value: item.id, label: item.name })) },
        ]} onReset={() => { setQuery(''); setType(''); setWarehouseId(''); }} />
        <DataTable rows={rows} columns={columns} emptyTitle="No movements found" emptyDescription="No ledger entries match the selected filters." mobileRender={(item) => { const Icon = iconFor[item.type] ?? ScanLine; return <div className="space-y-2"><div className="flex items-start justify-between gap-3"><span className="inline-flex items-center gap-2 text-[10px] font-semibold text-paper-2"><Icon aria-hidden="true" size={13} />{item.type}</span><Badge value={item.type} /></div><code className="font-mono text-[9px] text-lime-300">{item.reference} · {formatDate(item.createdAt)}</code><p className="text-[10px] font-semibold text-paper">{item.productName}</p><p className="text-[9px] text-muted">{item.sourceWarehouseName}{item.destinationWarehouseName ? ` → ${item.destinationWarehouseName}` : ''} · {item.referenceDocument}</p><p className={`font-mono text-[11px] font-bold ${item.quantityChange > 0 ? 'text-lime-300' : 'text-amber-300'}`}>{item.quantityChange > 0 ? '+' : '−'}{Math.abs(item.quantityChange)} units</p></div>; }} />
      </Panel>
    </div>
  );
}
