import { useEffect, useMemo, useState } from 'react';
import { Download, Pencil, Plus, Trash2 } from 'lucide-react';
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
import { getWarehouseSummary } from '../data/selectors.js';
import { downloadCsv, toCsv } from '../utils/csv.js';
import { formatNumber } from '../utils/format.js';

const configurations = {
  categories: {
    kind: 'category',
    collection: 'categories',
    eyebrow: 'Catalogue / classification',
    title: 'Categories',
    description: 'Organise the product catalogue into clear purchasing and reporting groups.',
    noun: 'category',
    defaults: { name: '', code: '', description: '' },
    fields: [
      { key: 'name', label: 'Category name', required: true },
      { key: 'code', label: 'Short code', hint: 'Leave blank to derive a code from the name.' },
      { key: 'description', label: 'Description', type: 'textarea', rows: 3, wide: true },
    ],
  },
  warehouses: {
    kind: 'warehouse',
    collection: 'warehouses',
    eyebrow: 'Network / locations',
    title: 'Warehouses',
    description: 'Manage storage sites, accountable leads and practical capacity limits.',
    noun: 'warehouse',
    defaults: { name: '', address: '', manager: '', phone: '', capacityUnits: 1000 },
    fields: [
      { key: 'name', label: 'Warehouse name', required: true },
      { key: 'manager', label: 'Site manager', required: true },
      { key: 'address', label: 'Street address', required: true, wide: true },
      { key: 'phone', label: 'Site phone' },
      { key: 'capacityUnits', label: 'Capacity (units)', type: 'number', min: 1, required: true },
    ],
  },
  suppliers: {
    kind: 'supplier',
    collection: 'suppliers',
    eyebrow: 'Procurement / partners',
    title: 'Suppliers',
    description: 'Maintain the fictional supplier directory used by purchasing workflows.',
    noun: 'supplier',
    defaults: { name: '', company: '', email: '', phone: '', location: '', categoryIds: [], notes: '' },
    fields: (data) => [
      { key: 'name', label: 'Supplier contact', required: true },
      { key: 'company', label: 'Company', required: true },
      { key: 'email', label: 'Email address', type: 'email', required: true },
      { key: 'phone', label: 'Phone number', type: 'tel', required: true },
      { key: 'location', label: 'Location', required: true },
      { key: 'categoryIds', label: 'Product categories', type: 'checkboxes', options: data.categories.map((item) => ({ value: item.id, label: item.name })), wide: true },
      { key: 'notes', label: 'Procurement notes', type: 'textarea', rows: 3, wide: true },
    ],
  },
};

export default function EntityRegistryPage({ type }) {
  const config = configurations[type];
  const { data, createRecord, updateRecord, deleteRecord } = useStockMaster();
  const notify = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  useEffect(() => {
    const editId = searchParams.get('edit');
    if (editId) {
      const record = data[config.collection].find((item) => item.id === editId);
      if (record) { setEditing(record); setOpen(true); }
      setSearchParams({}, { replace: true });
    } else if (searchParams.get('new') === '1') {
      setEditing(null);
      setOpen(true);
      setSearchParams({}, { replace: true });
    }
  }, [config.collection, data, searchParams, setSearchParams]);
  const records = data[config.collection];
  const rows = useMemo(() => records.filter((item) => `${item.name} ${item.company ?? ''} ${item.code ?? ''} ${item.address ?? ''} ${item.location ?? ''}`.toLowerCase().includes(query.trim().toLowerCase())), [records, query]);
  const fields = useMemo(() => typeof config.fields === 'function' ? config.fields(data) : config.fields, [config, data]);
  const initialValues = useMemo(() => {
    if (!editing) return config.defaults;
    if (type === 'warehouses') return { ...editing, capacityUnits: String(editing.capacityUnits) };
    return editing;
  }, [config.defaults, editing, type]);
  const save = (values) => {
    const normalized = type === 'warehouses' ? { ...values, capacityUnits: Number(values.capacityUnits) } : values;
    const result = editing ? updateRecord(config.kind, editing.id, normalized) : createRecord(config.kind, normalized);
    if (!result.ok) return result;
    notify(result.message ?? `${config.noun[0].toUpperCase()}${config.noun.slice(1)} ${editing ? 'updated' : 'created'}.`, result.message ? 'warning' : 'success');
    setOpen(false);
    setEditing(null);
    return result;
  };
  const remove = (record) => {
    if (!window.confirm(`Delete ${record.name}? ${type === 'warehouses' ? 'The warehouse must be empty and clear of open transactions.' : 'Records that still depend on this item may prevent deletion.'}`)) return;
    const result = deleteRecord(config.kind, record.id);
    if (!result.ok) notify(result.error, 'error');
    else notify(result.message ?? `${record.name} deleted.`, result.message ? 'warning' : 'success');
  };
  const exportRows = () => {
    const headers = type === 'categories' ? ['Category', 'Code', 'Product count', 'Description'] : type === 'warehouses' ? ['Warehouse', 'Manager', 'Address', 'Capacity units', 'Occupied units', 'Capacity percent'] : ['Supplier', 'Company', 'Email', 'Phone', 'Location', 'Categories'];
    const values = rows.map((item) => {
      if (type === 'categories') return [item.name, item.code, data.products.filter((product) => product.categoryId === item.id).length, item.description];
      if (type === 'warehouses') { const summary = getWarehouseSummary(data, item.id); return [item.name, item.manager, item.address, item.capacityUnits, summary.totalUnits, summary.capacityPercent]; }
      return [item.name, item.company, item.email, item.phone, item.location, item.categoryIds.map((id) => data.categories.find((category) => category.id === id)?.name).filter(Boolean).join(', ')];
    });
    try { downloadCsv(`stockmaster-${type}-${new Date().toISOString().slice(0, 10)}.csv`, toCsv(headers, values)); notify(`${rows.length} ${config.title.toLowerCase()} exported.`); } catch (error) { notify(error instanceof Error ? error.message : 'CSV export failed.', 'error'); }
  };
  const columns = type === 'categories' ? [
    { key: 'name', label: 'Category', sortValue: (item) => item.name, render: (item) => <span className="font-semibold text-paper">{item.name}</span> },
    { key: 'code', label: 'Code', sortValue: (item) => item.code, render: (item) => <code className="font-mono text-[10px] text-lime-300">{item.code}</code> },
    { key: 'products', label: 'Products', sortValue: (item) => data.products.filter((product) => product.categoryId === item.id).length, render: (item) => <span className="font-mono text-paper-2">{data.products.filter((product) => product.categoryId === item.id).length}</span> },
    { key: 'description', label: 'Description', render: (item) => <span className="block max-w-sm truncate text-[10px] text-muted">{item.description}</span> },
    { key: 'actions', label: 'Actions', render: (item) => <RecordActions onEdit={() => { setEditing(item); setOpen(true); }} onDelete={() => remove(item)} name={item.name} /> },
  ] : type === 'warehouses' ? [
    { key: 'name', label: 'Warehouse / site', sortValue: (item) => item.name, render: (item) => <span className="block min-w-44"><span className="block font-semibold text-paper">{item.name}</span><span className="mt-1 block max-w-56 truncate text-[9px] text-muted">{item.address}</span></span> },
    { key: 'manager', label: 'Manager', sortValue: (item) => item.manager, render: (item) => <span className="text-[10px] text-paper-2">{item.manager}</span> },
    { key: 'products', label: 'SKUs on hand', sortValue: (item) => getWarehouseSummary(data, item.id).productCount, render: (item) => <span className="font-mono text-paper-2">{getWarehouseSummary(data, item.id).productCount}</span> },
    { key: 'capacity', label: 'Capacity', sortValue: (item) => item.capacityUnits, render: (item) => { const summary = getWarehouseSummary(data, item.id); return <span className="min-w-28"><span className="block font-mono text-[10px] text-paper-2">{formatNumber(summary.totalUnits)} / {formatNumber(item.capacityUnits)}</span><span className="mt-1 block h-1 bg-ink-700"><span className="block h-full bg-lime-400" style={{ width: `${summary.capacityPercent}%` }} /></span></span>; } },
    { key: 'actions', label: 'Actions', render: (item) => <RecordActions onEdit={() => { setEditing(item); setOpen(true); }} onDelete={() => remove(item)} name={item.name} /> },
  ] : [
    { key: 'name', label: 'Supplier', sortValue: (item) => item.name, render: (item) => <span className="block min-w-40"><span className="block font-semibold text-paper">{item.name}</span><span className="mt-1 block text-[9px] text-muted">{item.company}</span></span> },
    { key: 'location', label: 'Location', sortValue: (item) => item.location, render: (item) => <span className="text-[10px] text-paper-2">{item.location}</span> },
    { key: 'categories', label: 'Categories', render: (item) => <span className="block max-w-48 truncate text-[10px] text-muted">{item.categoryIds.map((id) => data.categories.find((category) => category.id === id)?.name).filter(Boolean).join(', ') || 'None'}</span> },
    { key: 'email', label: 'Contact', sortValue: (item) => item.email, render: (item) => <span className="block min-w-40"><span className="block text-[10px] text-paper-2">{item.email}</span><span className="mt-1 block text-[9px] text-muted">{item.phone}</span></span> },
    { key: 'actions', label: 'Actions', render: (item) => <RecordActions onEdit={() => { setEditing(item); setOpen(true); }} onDelete={() => remove(item)} name={item.name} /> },
  ];
  const stats = type === 'categories' ? [['Active categories', records.length], ['Products assigned', data.products.filter((item) => item.active).length], ['Unassigned products', data.products.filter((item) => !records.some((category) => category.id === item.categoryId)).length]] :
    type === 'warehouses' ? [['Operating sites', records.length], ['Total capacity', formatNumber(records.reduce((sum, item) => sum + item.capacityUnits, 0))], ['Units on hand', formatNumber(data.inventory.reduce((sum, item) => sum + item.quantityOnHand, 0))]] :
      [['Active suppliers', records.length], ['Linked products', data.products.filter((item) => item.supplierId).length], ['Open purchase orders', data.purchaseOrders.filter((item) => !['Received', 'Cancelled'].includes(item.status)).length]];
  return (
    <div className="mx-auto w-full max-w-[1700px] px-4 pb-12 pt-6 sm:px-6 sm:pt-8 lg:px-8">
      <PageHeader eyebrow={config.eyebrow} title={config.title} description={config.description} action={<><Button variant="outline" icon={Download} onClick={exportRows}>Export CSV</Button><Button icon={Plus} onClick={() => { setEditing(null); setOpen(true); }}>Add {config.noun}</Button></>} />
      <div className="mb-4 grid gap-2 sm:grid-cols-3">{stats.map(([label, value]) => <div key={label} className="border border-ink-800 bg-ink-900 p-3"><p className="font-mono text-[8px] uppercase tracking-wide text-muted">{label}</p><p className="mt-1 font-mono text-xl font-semibold text-paper">{value}</p></div>)}</div>
      <Panel title={`${config.title} directory`} eyebrow={`${records.length} master records`} bodyClassName="overflow-hidden">
        <FilterBar query={query} onQueryChange={setQuery} placeholder={`Search ${config.title.toLowerCase()}…`} onReset={() => setQuery('')} />
        <DataTable rows={rows} columns={columns} rowHref={type === 'warehouses' ? (item) => `/warehouses/${item.id}` : type === 'suppliers' ? (item) => `/suppliers/${item.id}` : undefined} emptyTitle={`No ${config.title.toLowerCase()} found`} emptyDescription="Try a different search or create a new record." mobileRender={(item) => <div className="space-y-2"><div className="flex items-start justify-between gap-3"><span className="text-xs font-semibold text-paper">{item.name}</span>{type === 'categories' && <Badge value={item.code} />}</div><p className="text-[10px] text-muted">{type === 'categories' ? `${data.products.filter((product) => product.categoryId === item.id).length} products · ${item.description}` : type === 'warehouses' ? `${item.manager} · ${item.address} · ${getWarehouseSummary(data, item.id).totalUnits.toLocaleString()} units` : `${item.company} · ${item.location} · ${item.email}`}</p><div className="flex justify-end gap-3"><button type="button" onClick={() => { setEditing(item); setOpen(true); }} className="text-[9px] font-semibold uppercase text-lime-300">Edit</button><button type="button" onClick={() => remove(item)} className="text-[9px] font-semibold uppercase text-red-300">Delete</button>{type !== 'categories' && <Link to={`/${type}/${item.id}`} className="text-[9px] font-semibold uppercase text-paper-2">Details</Link>}</div></div>} />
      </Panel>
      <Modal open={open} onClose={() => { setOpen(false); setEditing(null); }} title={`${editing ? 'Edit' : 'Create'} ${config.noun}`} wide={type === 'suppliers'}>
        <RecordForm key={`${type}-${editing?.id ?? 'new'}`} fields={fields} initialValues={initialValues} onSubmit={save} onCancel={() => { setOpen(false); setEditing(null); }} submitLabel={editing ? 'Save changes' : `Create ${config.noun}`} />
      </Modal>
    </div>
  );
}

function RecordActions({ onEdit, onDelete, name }) {
  return <div className="flex items-center gap-1"><button type="button" onClick={onEdit} aria-label={`Edit ${name}`} className="flex size-8 items-center justify-center text-muted hover:bg-ink-800 hover:text-lime-300"><Pencil aria-hidden="true" size={13} /></button><button type="button" onClick={onDelete} aria-label={`Delete ${name}`} className="flex size-8 items-center justify-center text-muted hover:bg-red-950 hover:text-red-300"><Trash2 aria-hidden="true" size={13} /></button></div>;
}
