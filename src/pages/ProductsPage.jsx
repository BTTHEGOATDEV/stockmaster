import { useEffect, useMemo, useState } from 'react';
import { Download, LayoutGrid, List, Package, Plus, ScanLine, Trash2 } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import Badge from '../components/common/Badge.jsx';
import Button from '../components/common/Button.jsx';
import DataTable from '../components/common/DataTable.jsx';
import FilterBar from '../components/common/FilterBar.jsx';
import Modal from '../components/common/Modal.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import Panel from '../components/common/Panel.jsx';
import RecordForm from '../components/forms/RecordForm.jsx';
import { useStockMaster } from '../context/StockMasterProvider.jsx';
import { useToast } from '../context/ToastProvider.jsx';
import { getProductsWithStock } from '../data/selectors.js';
import { downloadCsv, toCsv } from '../utils/csv.js';
import { formatMoney, formatNumber } from '../utils/format.js';

const createDefaults = Object.freeze({ name: '', sku: '', barcode: '', description: '', categoryId: '', brand: '', costPrice: '', sellingPrice: '', reorderLevel: 10, warehouseId: '', supplierId: '', initialStock: 0 });
const cellAction = 'inline-flex size-8 items-center justify-center text-muted hover:bg-red-950 hover:text-red-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime-300';

export default function ProductsPage() {
  const { data, createRecord, updateRecord, deleteRecord } = useStockMaster();
  const notify = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [status, setStatus] = useState('');
  const [view, setView] = useState('table');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  useEffect(() => {
    const editId = searchParams.get('edit');
    if (editId) {
      const record = data.products.find((item) => item.id === editId);
      if (record) { setEditing(record); setOpen(true); }
      setSearchParams({}, { replace: true });
    } else if (searchParams.get('new') === '1') {
      setEditing(null);
      setOpen(true);
      setSearchParams({}, { replace: true });
    }
  }, [data.products, searchParams, setSearchParams]);
  const rows = useMemo(() => getProductsWithStock(data).filter((item) =>
    (!query.trim() || `${item.name} ${item.sku} ${item.barcode} ${item.brand}`.toLowerCase().includes(query.trim().toLowerCase())) &&
    (!categoryId || item.categoryId === categoryId) &&
    (!status || item.stockStatus === status),
  ), [data, query, categoryId, status]);
  const categories = useMemo(() => new Map(data.categories.map((item) => [item.id, item.name])), [data.categories]);
  const warehouses = useMemo(() => new Map(data.warehouses.map((item) => [item.id, item.name])), [data.warehouses]);
  const initialValues = useMemo(() => editing ? ({
    name: editing.name,
    sku: editing.sku,
    barcode: editing.barcode,
    description: editing.description,
    categoryId: editing.categoryId,
    brand: editing.brand,
    costPrice: editing.costPrice,
    sellingPrice: editing.sellingPrice,
    reorderLevel: editing.reorderLevel,
    warehouseId: editing.primaryWarehouseId,
    supplierId: editing.supplierId ?? '',
  }) : { ...createDefaults, warehouseId: data.preferences.defaultWarehouseId }, [data.preferences.defaultWarehouseId, editing]);
  const fields = useMemo(() => [
    { key: 'name', label: 'Product name', required: true },
    { key: 'brand', label: 'Brand', required: true },
    { key: 'sku', label: 'SKU', hint: 'Leave blank to generate a unique StockMaster SKU.' },
    { key: 'barcode', label: 'Barcode', hint: 'Leave blank to generate a demo barcode.' },
    { key: 'categoryId', label: 'Category', type: 'select', required: true, placeholder: 'Select category', options: data.categories.map((item) => ({ value: item.id, label: item.name })) },
    { key: 'supplierId', label: 'Primary supplier', type: 'select', placeholder: 'No supplier selected', options: [{ value: '', label: 'No supplier selected' }, ...data.suppliers.map((item) => ({ value: item.id, label: item.name }))] },
    { key: 'costPrice', label: 'Cost price (NGN)', type: 'number', min: 0, required: true },
    { key: 'sellingPrice', label: 'Selling price (NGN)', type: 'number', min: 0, required: true },
    { key: 'reorderLevel', label: 'Reorder level (units)', type: 'number', min: 0, required: true },
    { key: 'warehouseId', label: 'Primary warehouse', type: 'select', required: true, options: data.warehouses.map((item) => ({ value: item.id, label: item.name })) },
    ...(!editing ? [{ key: 'initialStock', label: 'Initial stock (units)', type: 'number', min: 0, required: true }] : []),
    { key: 'description', label: 'Product description', type: 'textarea', rows: 3, wide: true },
  ], [data.categories, data.suppliers, data.warehouses, editing]);
  const save = (values) => {
    const normalized = {
      ...values,
      costPrice: Number(values.costPrice),
      sellingPrice: Number(values.sellingPrice),
      reorderLevel: Number(values.reorderLevel),
    };
    if (editing) {
      normalized.primaryWarehouseId = values.warehouseId;
      delete normalized.warehouseId;
    } else {
      normalized.initialStock = Number(values.initialStock);
    }
    const result = editing ? updateRecord('product', editing.id, normalized) : createRecord('product', normalized);
    if (!result.ok) return result;
    notify(result.message ?? `Product ${editing ? 'updated' : 'created'} successfully.`, result.message ? 'warning' : 'success');
    setOpen(false);
    setEditing(null);
    return result;
  };
  const edit = (product) => { setEditing(product); setOpen(true); };
  const remove = (product) => {
    if (!window.confirm(`Delete ${product.name}? Historical records are retained, but open orders must be cleared first.`)) return;
    const result = deleteRecord('product', product.id);
    if (!result.ok) notify(result.error, 'error');
    else notify(result.message ?? `${product.name} was removed from the active catalogue.`, result.message ? 'warning' : 'success');
  };
  const exportRows = () => {
    const content = toCsv(['Product', 'SKU', 'Barcode', 'Category', 'Brand', 'Cost (NGN)', 'Price (NGN)', 'Available', 'On hand', 'Warehouse', 'Stock status'], rows.map((item) => [item.name, item.sku, item.barcode, categories.get(item.categoryId), item.brand, item.costPrice, item.sellingPrice, item.availableQuantity, item.quantityOnHand, item.warehouseName, item.stockStatus]));
    try { downloadCsv(`stockmaster-products-${new Date().toISOString().slice(0, 10)}.csv`, content); notify(`${rows.length} products exported.`); } catch (error) { notify(error instanceof Error ? error.message : 'CSV export failed.', 'error'); }
  };
  const columns = [
    { key: 'name', label: 'Product / SKU', sortValue: (item) => item.name, render: (item) => <span className="block min-w-44"><span className="block font-semibold text-paper">{item.name}</span><code className="mt-1 block font-mono text-[9px] text-lime-300">{item.sku}</code></span> },
    { key: 'category', label: 'Category', sortValue: (item) => categories.get(item.categoryId) ?? '', render: (item) => <span className="text-[10px] text-muted">{categories.get(item.categoryId)}</span> },
    { key: 'stock', label: 'Available', sortValue: (item) => item.availableQuantity, render: (item) => <span className="font-mono font-semibold text-paper-2">{formatNumber(item.availableQuantity)}</span> },
    { key: 'status', label: 'Stock status', sortValue: (item) => item.stockStatus, render: (item) => <Badge value={item.stockStatus} /> },
    { key: 'sellingPrice', label: 'Unit price', sortValue: (item) => item.sellingPrice, render: (item) => <span className="whitespace-nowrap font-mono text-[10px] text-paper-2">{formatMoney(item.sellingPrice)}</span> },
    { key: 'warehouse', label: 'Primary warehouse', sortValue: (item) => warehouses.get(item.primaryWarehouseId) ?? '', render: (item) => <span className="block min-w-36 text-[10px] text-muted">{warehouses.get(item.primaryWarehouseId) ?? 'Unassigned'}</span> },
    { key: 'actions', label: 'Actions', render: (item) => <div className="flex items-center gap-1"><button type="button" onClick={() => edit(item)} className="px-2 py-1 text-[9px] font-semibold uppercase tracking-wide text-lime-300 hover:bg-ink-800">Edit</button><button type="button" aria-label={`Delete ${item.name}`} onClick={() => remove(item)} className={cellAction}><Trash2 aria-hidden="true" size={14} /></button></div> },
  ];
  return (
    <div className="mx-auto w-full max-w-[1700px] px-4 pb-12 pt-6 sm:px-6 sm:pt-8 lg:px-8">
      <PageHeader eyebrow="Catalogue / SKU control" title="Products" description="Manage product identities, commercial pricing, primary locations and reorder thresholds." action={<><Button variant="outline" icon={Download} onClick={exportRows}>Export CSV</Button><Button icon={Plus} onClick={() => { setEditing(null); setOpen(true); }}>Add product</Button></>} />
      <div className="mb-4 grid gap-2 sm:grid-cols-3">
        <div className="border border-ink-800 bg-ink-900 p-3"><p className="font-mono text-[8px] uppercase tracking-wide text-muted">Catalogue size</p><p className="mt-1 font-mono text-xl font-semibold text-paper">{data.products.length}<span className="ml-1 text-[9px] font-normal text-muted">SKUs</span></p></div>
        <div className="border border-ink-800 bg-ink-900 p-3"><p className="font-mono text-[8px] uppercase tracking-wide text-muted">Categories</p><p className="mt-1 font-mono text-xl font-semibold text-paper">{data.categories.length}</p></div>
        <div className="border border-ink-800 bg-ink-900 p-3"><p className="font-mono text-[8px] uppercase tracking-wide text-muted">Suppliers</p><p className="mt-1 font-mono text-xl font-semibold text-paper">{data.suppliers.length}</p></div>
      </div>
      <Panel title="Product catalogue" eyebrow="Master item file" action={<div className="flex gap-1 border border-ink-800 p-0.5"><button type="button" aria-label="Table view" aria-pressed={view === 'table'} onClick={() => setView('table')} className={`flex size-7 items-center justify-center ${view === 'table' ? 'bg-lime-400 text-ink-950' : 'text-muted hover:bg-ink-800'}`}><List aria-hidden="true" size={14} /></button><button type="button" aria-label="Card view" aria-pressed={view === 'cards'} onClick={() => setView('cards')} className={`flex size-7 items-center justify-center ${view === 'cards' ? 'bg-lime-400 text-ink-950' : 'text-muted hover:bg-ink-800'}`}><LayoutGrid aria-hidden="true" size={14} /></button></div>} bodyClassName="overflow-hidden">
        <FilterBar query={query} onQueryChange={setQuery} placeholder="Search product, SKU, barcode or brand…" filters={[
          { label: 'Category', value: categoryId, onChange: setCategoryId, options: data.categories.map((item) => ({ value: item.id, label: item.name })) },
          { label: 'Stock', value: status, onChange: setStatus, options: ['Healthy', 'Low Stock', 'Critical', 'Out of Stock'] },
        ]} onReset={() => { setQuery(''); setCategoryId(''); setStatus(''); }} />
        {view === 'table' ? <DataTable rows={rows} columns={columns} rowHref={(item) => `/products/${item.id}`} emptyTitle="No products found" emptyDescription="Try a different search or add a new catalogue product." mobileRender={(item) => <div className="space-y-2"><div className="flex items-start justify-between gap-3"><Link to={`/products/${item.id}`} className="text-xs font-semibold text-paper">{item.name}</Link><Badge value={item.stockStatus} /></div><code className="font-mono text-[9px] text-lime-300">{item.sku} · {item.barcode}</code><div className="flex items-center justify-between gap-2 text-[10px] text-muted"><span>{categories.get(item.categoryId)} · {warehouses.get(item.primaryWarehouseId)}</span><span className="font-mono text-paper-2">{formatNumber(item.availableQuantity)} available</span></div><div className="flex justify-end gap-3"><button type="button" onClick={() => edit(item)} className="text-[9px] font-semibold uppercase text-lime-300">Edit</button><button type="button" onClick={() => remove(item)} className="text-[9px] font-semibold uppercase text-red-300">Delete</button></div></div>} /> :
          <div className="grid gap-2 p-3 sm:grid-cols-2 xl:grid-cols-3">{rows.map((item) => <article key={item.id} className="border border-ink-800 bg-ink-950 p-4"><div className="flex items-start justify-between gap-3"><span className="flex size-9 items-center justify-center bg-ink-800 text-lime-300"><Package aria-hidden="true" size={17} /></span><Badge value={item.stockStatus} /></div><Link to={`/products/${item.id}`} className="mt-3 block text-sm font-semibold text-paper hover:text-lime-300">{item.name}</Link><code className="mt-1 block font-mono text-[9px] text-lime-300">{item.sku}</code><p className="mt-3 text-[10px] text-muted">{categories.get(item.categoryId)} · {item.brand}</p><div className="mt-4 flex items-end justify-between border-t border-ink-800 pt-3"><div><p className="font-mono text-[8px] uppercase text-muted">Available</p><p className="mt-1 font-mono text-lg font-bold text-paper">{item.availableQuantity}<span className="ml-1 text-[9px] font-normal text-muted">units</span></p></div><div className="text-right"><p className="font-mono text-[8px] uppercase text-muted">Selling price</p><p className="mt-1 font-mono text-xs font-semibold text-paper-2">{formatMoney(item.sellingPrice)}</p></div></div><div className="mt-3 flex justify-between border-t border-ink-800 pt-2"><button type="button" onClick={() => edit(item)} className="text-[9px] font-semibold uppercase tracking-wide text-lime-300">Edit</button><button type="button" onClick={() => remove(item)} aria-label={`Delete ${item.name}`} className="text-[9px] font-semibold uppercase tracking-wide text-red-300">Delete</button></div></article>)}</div>
        }
      </Panel>
      <Modal open={open} onClose={() => { setOpen(false); setEditing(null); }} title={editing ? 'Edit product' : 'Create product'} wide>
        <p className="mb-4 text-[10px] leading-5 text-muted">StockMaster SKUs and barcodes are local demo identifiers. Initial stock is recorded at the selected warehouse.</p>
        <RecordForm key={editing?.id ?? 'new-product'} fields={fields} initialValues={initialValues} onSubmit={save} onCancel={() => { setOpen(false); setEditing(null); }} submitLabel={editing ? 'Save changes' : 'Create product'} />
      </Modal>
    </div>
  );
}
