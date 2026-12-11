import { useMemo } from 'react';
import { ArrowLeft, Building2, Mail, MapPin, Pencil, Phone, Package, Truck } from 'lucide-react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import Badge from '../components/common/Badge.jsx';
import Button from '../components/common/Button.jsx';
import DataTable from '../components/common/DataTable.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import Panel from '../components/common/Panel.jsx';
import { useStockMaster } from '../context/StockMasterProvider.jsx';
import { formatDate, formatMoney } from '../utils/format.js';

export default function SupplierDetailPage() {
  const { supplierId } = useParams();
  const navigate = useNavigate();
  const { data } = useStockMaster();
  const supplier = data.suppliers.find((item) => item.id === supplierId);
  const products = useMemo(() => data.products.filter((item) => item.supplierId === supplierId), [data.products, supplierId]);
  const orders = useMemo(() => data.purchaseOrders.filter((item) => item.supplierId === supplierId || (item.supplierName === supplier?.name && !item.supplierId)).sort((a, b) => b.orderDate.localeCompare(a.orderDate)), [data.purchaseOrders, supplier, supplierId]);
  if (!supplier) return <Navigate to="/suppliers" replace />;
  const orderColumns = [
    { key: 'reference', label: 'Purchase order', sortValue: (item) => item.reference, render: (item) => <span className="font-mono text-[10px] font-semibold text-lime-300">{item.reference}</span> },
    { key: 'date', label: 'Order date', sortValue: (item) => item.orderDate, render: (item) => <span className="text-[10px] text-paper-2">{formatDate(item.orderDate)}</span> },
    { key: 'lines', label: 'Items', sortValue: (item) => item.lines.length, render: (item) => <span className="font-mono text-[10px] text-paper-2">{item.lines.length} items</span> },
    { key: 'total', label: 'Total', sortValue: (item) => item.total, render: (item) => <span className="font-mono text-[10px] text-paper-2">{formatMoney(item.total)}</span> },
    { key: 'status', label: 'Status', sortValue: (item) => item.status, render: (item) => <Badge value={item.status} /> },
  ];
  return (
    <div className="mx-auto w-full max-w-[1500px] px-4 pb-12 pt-6 sm:px-6 sm:pt-8 lg:px-8">
      <PageHeader eyebrow="Procurement / supplier detail" title={supplier.name} description={supplier.company} action={<><Link to="/suppliers" className="inline-flex h-9 items-center gap-2 border border-ink-700 px-3 text-[10px] font-semibold uppercase text-paper-2 hover:bg-ink-800"><ArrowLeft aria-hidden="true" size={13} /> Suppliers</Link><Button variant="outline" icon={Pencil} onClick={() => navigate(`/suppliers?edit=${supplierId}`)}>Edit supplier</Button></>} />
      <div className="mb-4 grid gap-2 sm:grid-cols-3"><Metric label="Linked catalogue items" value={products.length} icon={Package} /><Metric label="Purchase orders" value={orders.length} icon={Truck} /><Metric label="Open commitments" value={orders.filter((item) => !['Received', 'Cancelled'].includes(item.status)).length} icon={Building2} /></div>
      <div className="grid gap-3 xl:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)]">
        <div className="space-y-3">
          <Panel title="Supplier profile" eyebrow="Fictional demo directory" bodyClassName="space-y-2 p-4">
            <Info icon={Building2} label="Company" value={supplier.company} />
            <Info icon={Mail} label="Email" value={supplier.email} href={`mailto:${supplier.email}`} />
            <Info icon={Phone} label="Phone" value={supplier.phone} href={`tel:${supplier.phone}`} />
            <Info icon={MapPin} label="Location" value={supplier.location} />
            <div className="border border-ink-800 bg-ink-950 p-3"><p className="font-mono text-[8px] uppercase tracking-wide text-muted">Supplied categories</p><div className="mt-2 flex flex-wrap gap-1">{supplier.categoryIds.map((id) => data.categories.find((item) => item.id === id)).filter(Boolean).map((item) => <Badge key={item.id} value={item.name} />)}</div></div>
            {supplier.notes && <p className="border border-ink-800 bg-ink-950 p-3 text-[10px] leading-5 text-muted">{supplier.notes}</p>}
          </Panel>
          <Panel title="Linked catalogue" eyebrow={`${products.length} products`}>
            {products.length ? <div className="divide-y divide-ink-800">{products.slice(0, 8).map((item) => <div key={item.id} className="flex items-center justify-between gap-3 px-4 py-3"><div className="min-w-0"><Link to={`/products/${item.id}`} className="block truncate text-[10px] font-semibold text-paper hover:text-lime-300">{item.name}</Link><code className="mt-1 block font-mono text-[9px] text-muted">{item.sku}</code></div><span className="font-mono text-[9px] text-paper-2">{formatMoney(item.costPrice)}</span></div>)}</div> : <p className="p-4 text-[10px] text-muted">No products currently reference this supplier.</p>}
          </Panel>
        </div>
        <Panel title="Purchase history" eyebrow="Supplier commitments" bodyClassName="overflow-hidden">
          <DataTable rows={orders} columns={orderColumns} emptyTitle="No purchase orders" emptyDescription="Purchase orders created with this supplier appear here." mobileRender={(item) => <div className="flex items-center justify-between gap-2"><span><span className="block font-mono text-[10px] font-semibold text-lime-300">{item.reference}</span><span className="mt-1 block text-[9px] text-muted">{formatDate(item.orderDate)} · {formatMoney(item.total)}</span></span><Badge value={item.status} /></div>} />
        </Panel>
      </div>
    </div>
  );
}

function Metric({ label, value, icon: Icon }) {
  return <div className="flex items-center gap-3 border border-ink-800 bg-ink-900 p-4"><span className="flex size-9 items-center justify-center bg-ink-800 text-lime-300"><Icon aria-hidden="true" size={16} /></span><span><span className="block font-mono text-[8px] uppercase tracking-wide text-muted">{label}</span><span className="mt-1 block font-mono text-lg font-semibold text-paper">{value}</span></span></div>;
}

function Info({ icon: Icon, label, value, href }) {
  const text = <span className="mt-1 block break-all text-[10px] font-medium text-paper-2">{value}</span>;
  return <div className="flex items-center gap-2.5 border border-ink-800 bg-ink-950 p-3"><Icon aria-hidden="true" size={14} className="shrink-0 text-lime-300" /><span className="min-w-0"><span className="block font-mono text-[8px] uppercase text-muted">{label}</span>{href ? <a href={href} className="hover:text-lime-300">{text}</a> : text}</span></div>;
}
