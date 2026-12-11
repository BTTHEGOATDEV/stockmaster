import { useEffect, useMemo, useState } from 'react';
import { ArrowDownToLine, ArrowLeftRight, Check, PackageCheck, Plus, Truck } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import Badge from '../components/common/Badge.jsx';
import Button from '../components/common/Button.jsx';
import DataTable from '../components/common/DataTable.jsx';
import FilterBar from '../components/common/FilterBar.jsx';
import Modal from '../components/common/Modal.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import Panel from '../components/common/Panel.jsx';
import OrderLines from '../components/forms/OrderLines.jsx';
import RecordForm from '../components/forms/RecordForm.jsx';
import { useStockMaster } from '../context/StockMasterProvider.jsx';
import { useToast } from '../context/ToastProvider.jsx';
import { PURCHASE_STATUSES, SALES_STATUSES, TRANSFER_STATUSES } from '../data/sampleData.js';
import { downloadCsv, toCsv } from '../utils/csv.js';
import { formatDate, formatMoney, formatNumber, toDateInput } from '../utils/format.js';

const today = toDateInput();
const defaultLines = (kind) => [{ productId: '', quantity: 1, ...(kind === 'purchase' ? { unitCost: '' } : kind === 'sales' ? { unitPrice: '' } : {}) }];

export default function OrdersPage({ type }) {
  const { data, createPurchaseOrder, updatePurchaseOrder, updatePurchaseOrderStatus, receivePurchaseOrder, createSalesOrder, updateSalesOrder, updateSalesOrderStatus, createTransfer, updateTransfer, updateTransferStatus } = useStockMaster();
  const notify = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [pendingStatus, setPendingStatus] = useState({});
  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setEditing(null);
      setOpen(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);
  const config = {
    purchase: { collection: 'purchaseOrders', title: 'Purchase Orders', eyebrow: 'Procurement / inbound stock', description: 'Track supplier commitments and receive stock into the right warehouse.', noun: 'purchase order', statuses: PURCHASE_STATUSES },
    sales: { collection: 'salesOrders', title: 'Sales Orders', eyebrow: 'Fulfilment / outbound stock', description: 'Track customer orders from confirmation to dispatch, with availability checks at the warehouse.', noun: 'sales order', statuses: SALES_STATUSES },
    transfer: { collection: 'transfers', title: 'Stock Transfers', eyebrow: 'Network / inter-site movement', description: 'Move stock between warehouses with balanced source and destination ledger entries.', noun: 'transfer', statuses: TRANSFER_STATUSES },
  }[type];
  const rows = useMemo(() => data[config.collection].filter((item) =>
    (!status || item.status === status) &&
    (!query.trim() || `${item.reference} ${item.supplierName ?? ''} ${item.customerName ?? ''} ${item.sourceWarehouseName ?? ''} ${item.destinationWarehouseName ?? ''}`.toLowerCase().includes(query.trim().toLowerCase())),
  ), [config.collection, data, query, status]);
  const initialValues = useMemo(() => editing ? {
    ...(type === 'purchase' ? { supplierId: editing.supplierId ?? '', warehouseId: editing.warehouseId ?? '', orderDate: editing.orderDate, expectedDelivery: editing.expectedDelivery, notes: editing.notes } : {}),
    ...(type === 'sales' ? { customerName: editing.customerName, customerEmail: editing.customerEmail ?? '', orderDate: editing.orderDate, notes: editing.notes } : {}),
    ...(type === 'transfer' ? { sourceWarehouseId: editing.sourceWarehouseId ?? '', destinationWarehouseId: editing.destinationWarehouseId ?? '', requestDate: editing.requestDate, expectedArrival: editing.expectedArrival, notes: editing.notes } : {}),
  } : {
    ...(type === 'purchase' ? { supplierId: '', warehouseId: data.preferences.defaultWarehouseId, orderDate: today, expectedDelivery: today, notes: '' } : {}),
    ...(type === 'sales' ? { customerName: '', customerEmail: '', orderDate: today, notes: '' } : {}),
    ...(type === 'transfer' ? { sourceWarehouseId: data.preferences.defaultWarehouseId, destinationWarehouseId: data.warehouses.find((item) => item.id !== data.preferences.defaultWarehouseId)?.id ?? '', requestDate: today, expectedArrival: today, notes: '' } : {}),
  }, [data.preferences.defaultWarehouseId, data.warehouses, editing, type]);
  const fields = useMemo(() => {
    if (type === 'purchase') return [
      { key: 'supplierId', label: 'Supplier', type: 'select', required: true, placeholder: 'Select supplier', options: data.suppliers.map((item) => ({ value: item.id, label: item.name })) },
      { key: 'warehouseId', label: 'Receiving warehouse', type: 'select', required: true, options: data.warehouses.map((item) => ({ value: item.id, label: item.name })) },
      { key: 'orderDate', label: 'Order date', type: 'date', required: true },
      { key: 'expectedDelivery', label: 'Expected delivery', type: 'date', required: true },
      { key: 'notes', label: 'Procurement notes', type: 'textarea', rows: 2, wide: true },
    ];
    if (type === 'sales') return [
      { key: 'customerName', label: 'Customer / business', required: true },
      { key: 'customerEmail', label: 'Customer email', type: 'email' },
      { key: 'orderDate', label: 'Order date', type: 'date', required: true },
      { key: 'notes', label: 'Order notes', type: 'textarea', rows: 2, wide: true },
    ];
    return [
      { key: 'sourceWarehouseId', label: 'Source warehouse', type: 'select', required: true, options: data.warehouses.map((item) => ({ value: item.id, label: item.name })) },
      { key: 'destinationWarehouseId', label: 'Destination warehouse', type: 'select', required: true, options: data.warehouses.map((item) => ({ value: item.id, label: item.name })) },
      { key: 'requestDate', label: 'Request date', type: 'date', required: true },
      { key: 'expectedArrival', label: 'Expected arrival', type: 'date', required: true },
      { key: 'notes', label: 'Transfer notes', type: 'textarea', rows: 2, wide: true },
    ];
  }, [data.suppliers, data.warehouses, type]);
  const save = (values, lines) => {
    const result = type === 'purchase'
      ? editing ? updatePurchaseOrder(editing.id, { ...values, lines }) : createPurchaseOrder({ ...values, lines })
      : type === 'sales'
        ? editing ? updateSalesOrder(editing.id, { ...values, lines }) : createSalesOrder({ ...values, lines })
        : editing ? updateTransfer(editing.id, { ...values, lines }) : createTransfer({ ...values, lines });
    if (!result.ok) return result;
    notify(result.message ?? `${config.noun[0].toUpperCase()}${config.noun.slice(1)} ${editing ? 'updated' : 'created'} as ${result.record.reference}.`, result.message ? 'warning' : 'success');
    setOpen(false);
    setEditing(null);
    return result;
  };
  const applyStatus = (item) => {
    const next = pendingStatus[item.id] ?? item.status;
    if (next === item.status) return;
    const action = type === 'purchase' ? updatePurchaseOrderStatus : type === 'sales' ? updateSalesOrderStatus : updateTransferStatus;
    const result = action(item.id, next);
    if (!result.ok) notify(result.error, 'error');
    else { notify(result.message ?? `${item.reference} moved to ${next}.`, result.message ? 'warning' : 'success'); setPendingStatus((current) => ({ ...current, [item.id]: next })); }
  };
  const receive = (item) => {
    if (!window.confirm(`Receive all items on ${item.reference} into ${data.warehouses.find((warehouse) => warehouse.id === item.warehouseId)?.name ?? 'the selected warehouse'}? This updates stock and cannot be undone.`)) return;
    const result = receivePurchaseOrder(item.id);
    if (!result.ok) notify(result.error, 'error');
    else notify(result.message ?? `${item.reference} received. Inventory and the movement ledger were updated.`, result.message ? 'warning' : 'success');
  };
  const statusOptions = (item) => type === 'purchase' ? ({
    Draft: ['Pending Approval', 'Approved', 'Cancelled'],
    'Pending Approval': ['Draft', 'Approved', 'Cancelled'],
    Approved: ['Ordered', 'Cancelled'],
    Ordered: ['Cancelled'],
    'Partially Received': ['Cancelled'],
    Received: [],
    Cancelled: [],
  }[item.status] ?? []) : type === 'sales' ? ({
    Draft: ['Confirmed', 'Cancelled'],
    Confirmed: ['Draft', 'Processing', 'Cancelled'],
    Processing: ['Confirmed', 'Ready for Dispatch', 'Cancelled'],
    'Ready for Dispatch': ['Processing', 'Dispatched', 'Cancelled'],
    Dispatched: ['Completed'],
    Completed: [],
    Cancelled: [],
  }[item.status] ?? []) : ({
    Draft: ['Pending', 'Cancelled'],
    Pending: ['In Transit', 'Cancelled'],
    'In Transit': ['Completed', 'Cancelled'],
    Completed: [],
    Cancelled: [],
  }[item.status] ?? []);
  const columns = type === 'purchase' ? [
    { key: 'reference', label: 'Purchase order', sortValue: (item) => item.reference, render: (item) => <span className="block min-w-32"><code className="block font-mono text-[10px] font-semibold text-lime-300">{item.reference}</code><span className="mt-1 block text-[9px] text-muted">Order date {formatDate(item.orderDate)}</span></span> },
    { key: 'supplier', label: 'Supplier / destination', sortValue: (item) => item.supplierName, render: (item) => <span className="block min-w-36"><span className="block font-semibold text-paper-2">{item.supplierName}</span><span className="mt-1 block text-[9px] text-muted">{data.warehouses.find((wh) => wh.id === item.warehouseId)?.name ?? 'Former warehouse'}</span></span> },
    { key: 'lines', label: 'Lines', sortValue: (item) => item.lines.length, render: (item) => <span className="font-mono text-[10px] text-paper-2">{item.lines.length} items · {formatNumber(item.lines.reduce((sum, line) => sum + line.quantity, 0))} units</span> },
    { key: 'expected', label: 'Expected', sortValue: (item) => item.expectedDelivery, render: (item) => <span className="text-[10px] text-paper-2">{formatDate(item.expectedDelivery)}</span> },
    { key: 'total', label: 'Order total', sortValue: (item) => item.total, render: (item) => <span className="font-mono text-[10px] text-paper-2">{formatMoney(item.total)}</span> },
    { key: 'status', label: 'Status', sortValue: (item) => item.status, render: (item) => <Badge value={item.status} /> },
    { key: 'actions', label: 'Workflow', render: (item) => <WorkflowAction item={item} options={statusOptions(item)} selected={pendingStatus[item.id] ?? item.status} onSelect={(value) => setPendingStatus((current) => ({ ...current, [item.id]: value }))} onApply={() => applyStatus(item)} onEdit={['Draft', 'Pending Approval'].includes(item.status) ? () => { setEditing(item); setOpen(true); } : null} onReceive={item.status === 'Ordered' ? () => receive(item) : null} /> },
  ] : type === 'sales' ? [
    { key: 'reference', label: 'Sales order', sortValue: (item) => item.reference, render: (item) => <span className="block min-w-32"><code className="block font-mono text-[10px] font-semibold text-lime-300">{item.reference}</code><span className="mt-1 block text-[9px] text-muted">{formatDate(item.orderDate)}</span></span> },
    { key: 'customer', label: 'Customer', sortValue: (item) => item.customerName, render: (item) => <span className="block min-w-36"><span className="block font-semibold text-paper-2">{item.customerName}</span><span className="mt-1 block text-[9px] text-muted">{item.customerEmail || 'No email recorded'}</span></span> },
    { key: 'lines', label: 'Order lines', sortValue: (item) => item.lines.length, render: (item) => <span className="font-mono text-[10px] text-paper-2">{item.lines.length} items · {item.lines.reduce((sum, line) => sum + line.quantity, 0)} units</span> },
    { key: 'total', label: 'Order value', sortValue: (item) => item.total, render: (item) => <span className="font-mono text-[10px] text-paper-2">{formatMoney(item.total)}</span> },
    { key: 'status', label: 'Status', sortValue: (item) => item.status, render: (item) => <Badge value={item.status} /> },
    { key: 'actions', label: 'Workflow', render: (item) => <WorkflowAction item={item} options={statusOptions(item)} selected={pendingStatus[item.id] ?? item.status} onSelect={(value) => setPendingStatus((current) => ({ ...current, [item.id]: value }))} onApply={() => applyStatus(item)} onEdit={['Draft', 'Confirmed'].includes(item.status) && !item.dispatchedAt ? () => { setEditing(item); setOpen(true); } : null} /> },
  ] : [
    { key: 'reference', label: 'Transfer', sortValue: (item) => item.reference, render: (item) => <span className="block min-w-32"><code className="block font-mono text-[10px] font-semibold text-lime-300">{item.reference}</code><span className="mt-1 block text-[9px] text-muted">{formatDate(item.requestDate)}</span></span> },
    { key: 'route', label: 'Warehouse route', sortValue: (item) => item.sourceWarehouseName, render: (item) => <span className="block min-w-48 text-[10px] text-paper-2">{item.sourceWarehouseName}<span className="mx-1.5 text-lime-300">→</span>{item.destinationWarehouseName}</span> },
    { key: 'lines', label: 'Items / units', sortValue: (item) => item.lines.length, render: (item) => <span className="font-mono text-[10px] text-paper-2">{item.lines.length} items · {item.lines.reduce((sum, line) => sum + line.quantity, 0)} units</span> },
    { key: 'arrival', label: 'Expected arrival', sortValue: (item) => item.expectedArrival, render: (item) => <span className="text-[10px] text-paper-2">{formatDate(item.expectedArrival)}</span> },
    { key: 'status', label: 'Status', sortValue: (item) => item.status, render: (item) => <Badge value={item.status} /> },
    { key: 'actions', label: 'Workflow', render: (item) => <WorkflowAction item={item} options={statusOptions(item)} selected={pendingStatus[item.id] ?? item.status} onSelect={(value) => setPendingStatus((current) => ({ ...current, [item.id]: value }))} onApply={() => applyStatus(item)} onEdit={item.status === 'Draft' ? () => { setEditing(item); setOpen(true); } : null} /> },
  ];
  const exportRows = () => {
    const headers = type === 'purchase' ? ['Reference', 'Supplier', 'Warehouse', 'Order date', 'Expected delivery', 'Status', 'Items', 'Total NGN'] : type === 'sales' ? ['Reference', 'Customer', 'Order date', 'Status', 'Items', 'Total NGN'] : ['Reference', 'Source warehouse', 'Destination warehouse', 'Request date', 'Expected arrival', 'Status', 'Items'];
    const output = rows.map((item) => type === 'purchase' ? [item.reference, item.supplierName, data.warehouses.find((warehouse) => warehouse.id === item.warehouseId)?.name, item.orderDate, item.expectedDelivery, item.status, item.lines.length, item.total] : type === 'sales' ? [item.reference, item.customerName, item.orderDate, item.status, item.lines.length, item.total] : [item.reference, item.sourceWarehouseName, item.destinationWarehouseName, item.requestDate, item.expectedArrival, item.status, item.lines.length]);
    try { downloadCsv(`stockmaster-${config.collection}-${today}.csv`, toCsv(headers, output)); notify(`${rows.length} ${config.title.toLowerCase()} exported.`); } catch (error) { notify(error instanceof Error ? error.message : 'CSV export failed.', 'error'); }
  };
  const statusStats = config.statuses.slice(0, 4).map((value) => [value, data[config.collection].filter((item) => item.status === value).length]);
  return (
    <div className="mx-auto w-full max-w-[1700px] px-4 pb-12 pt-6 sm:px-6 sm:pt-8 lg:px-8">
      <PageHeader eyebrow={config.eyebrow} title={config.title} description={config.description} action={<><Button variant="outline" icon={ArrowDownToLine} onClick={exportRows}>Export CSV</Button><Button icon={Plus} onClick={() => { setEditing(null); setOpen(true); }}>New {config.noun}</Button></>} />
      <div className="mb-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">{statusStats.map(([label, count]) => <div key={label} className="flex items-center justify-between border border-ink-800 bg-ink-900 p-3"><span className="font-mono text-[8px] uppercase tracking-wide text-muted">{label}</span><span className="font-mono text-lg font-semibold text-paper">{count}</span></div>)}</div>
      <Panel title={`${config.title} register`} eyebrow={`${rows.length} of ${data[config.collection].length} records`} bodyClassName="overflow-hidden">
        <FilterBar query={query} onQueryChange={setQuery} placeholder={`Search ${config.noun} reference, party or warehouse…`} filters={[{ label: 'Status', value: status, onChange: setStatus, options: config.statuses }]} onReset={() => { setQuery(''); setStatus(''); }} />
        <DataTable rows={rows} columns={columns} emptyTitle={`No ${config.title.toLowerCase()} found`} emptyDescription="Try a different search or create a new record." mobileRender={(item) => <div className="space-y-2"><div className="flex items-start justify-between gap-2"><code className="font-mono text-[10px] font-semibold text-lime-300">{item.reference}</code><Badge value={item.status} /></div><p className="text-[10px] text-paper-2">{type === 'purchase' ? `${item.supplierName} · ${data.warehouses.find((warehouse) => warehouse.id === item.warehouseId)?.name ?? 'Warehouse removed'}` : type === 'sales' ? item.customerName : `${item.sourceWarehouseName} → ${item.destinationWarehouseName}`}</p><p className="font-mono text-[9px] text-muted">{item.lines.reduce((sum, line) => sum + line.quantity, 0)} units · {type !== 'transfer' && formatMoney(item.total)}</p><WorkflowAction item={item} options={statusOptions(item)} selected={pendingStatus[item.id] ?? item.status} onSelect={(value) => setPendingStatus((current) => ({ ...current, [item.id]: value }))} onApply={() => applyStatus(item)} onEdit={type === 'purchase' ? ['Draft', 'Pending Approval'].includes(item.status) ? () => { setEditing(item); setOpen(true); } : null : type === 'sales' ? ['Draft', 'Confirmed'].includes(item.status) && !item.dispatchedAt ? () => { setEditing(item); setOpen(true); } : null : item.status === 'Draft' ? () => { setEditing(item); setOpen(true); } : null} onReceive={type === 'purchase' && item.status === 'Ordered' ? () => receive(item) : null} /></div>} />
      </Panel>
      {open && <OrderEditor key={`${type}-${editing?.id ?? 'new'}`} type={type} title={`${editing ? 'Edit' : 'Create'} ${config.noun}`} fields={fields} initialValues={initialValues} editing={editing} data={data} onCancel={() => { setOpen(false); setEditing(null); }} onSave={save} />}
    </div>
  );
}

function WorkflowAction({ item, options, selected, onSelect, onApply, onEdit, onReceive }) {
  return <div className="flex min-w-40 flex-col items-start gap-1.5">
    {options.length > 0 && <div className="flex items-center gap-1"><select aria-label={`Next status for ${item.reference}`} value={selected} onChange={(event) => onSelect(event.target.value)} className="h-7 min-w-28 border border-ink-700 bg-ink-950 px-1.5 text-[9px] text-paper-2">{[item.status, ...options].map((value) => <option key={value} value={value}>{value}</option>)}</select><button type="button" aria-label={`Apply status to ${item.reference}`} onClick={onApply} disabled={selected === item.status} className="flex size-7 items-center justify-center bg-ink-800 text-lime-300 hover:bg-ink-700 disabled:opacity-30"><Check aria-hidden="true" size={13} /></button></div>}
    <div className="flex items-center gap-2">{onEdit && <button type="button" onClick={onEdit} className="text-[9px] font-semibold uppercase text-lime-300 hover:text-lime-200">Edit</button>}{onReceive && <button type="button" onClick={onReceive} className="inline-flex items-center gap-1 text-[9px] font-semibold uppercase text-lime-300 hover:text-lime-200"><Truck aria-hidden="true" size={11} /> Receive</button>}</div>
  </div>;
}

function OrderEditor({ type, title, fields, initialValues, editing, data, onCancel, onSave }) {
  const [lines, setLines] = useState(() => editing ? editing.lines.map((line) => ({ ...line })) : defaultLines(type));
  return <Modal open onClose={onCancel} title={title} wide>
    <p className="mb-4 text-[10px] leading-5 text-muted">
      {type === 'purchase' ? 'Receiving an ordered purchase order adds quantities to its destination and records each receipt in the movement ledger.' : type === 'sales' ? 'Dispatching a sales order checks available stock at each selected warehouse before deducting units.' : 'Completing a transfer deducts from the source and adds the same units to the destination.'}
    </p>
    <RecordForm key={`${type}-${editing?.id ?? 'new'}`} fields={fields} initialValues={initialValues} onSubmit={(values) => onSave(values, lines)} onCancel={onCancel} submitLabel={editing ? 'Save changes' : `Create ${type === 'purchase' ? 'purchase order' : type === 'sales' ? 'sales order' : 'transfer'}`}>
      <OrderLines lines={lines} onChange={setLines} products={data.products} warehouses={data.warehouses} valueKey={type === 'sales' ? 'unitPrice' : 'unitCost'} priceLabel={type === 'sales' ? 'Unit price' : 'Unit cost'} withWarehouse={type === 'sales'} withPrice={type !== 'transfer'} />
    </RecordForm>
  </Modal>;
}
