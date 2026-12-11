import { useMemo } from 'react';
import { AlertTriangle, ArrowRight, ArrowUpRight, Boxes, CircleDollarSign, ClipboardList, Package, PackageX, ScanLine, Truck, Warehouse } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Link } from 'react-router-dom';
import Badge from '../components/common/Badge.jsx';
import MetricCard from '../components/common/MetricCard.jsx';
import Panel from '../components/common/Panel.jsx';
import { useStockMaster } from '../context/StockMasterProvider.jsx';
import { getInventoryRows, getProductsWithStock, getWarehouseSummary } from '../data/selectors.js';
import { formatCompactMoney, formatDate, formatMoney, formatNumber } from '../utils/format.js';

const chartColors = ['#a7e746', '#83bd31', '#d2f08e', '#e7a934', '#e07861', '#708178', '#4b5a50', '#a8b5aa', '#d3ddce', '#5a8061'];
const panelTone = 'border border-ink-800 bg-ink-900';

function SectionLink({ to, children }) {
  return <Link to={to} className="inline-flex items-center gap-1 font-mono text-[9px] font-semibold uppercase tracking-wide text-lime-300 hover:text-lime-100">{children}<ArrowRight aria-hidden="true" size={12} /></Link>;
}

export default function DashboardPage() {
  const { data } = useStockMaster();
  const products = useMemo(() => getProductsWithStock(data), [data]);
  const inventory = useMemo(() => getInventoryRows(data), [data]);
  const statusCounts = products.reduce((counts, item) => ({ ...counts, [item.stockStatus]: (counts[item.stockStatus] ?? 0) + 1 }), {});
  const totalUnits = inventory.reduce((sum, item) => sum + item.quantityOnHand, 0);
  const totalValue = inventory.reduce((sum, item) => sum + item.inventoryValue, 0);
  const lowProducts = products.filter((item) => ['Low Stock', 'Critical', 'Out of Stock'].includes(item.stockStatus));
  const pendingPOs = data.purchaseOrders.filter((item) => ['Pending Approval', 'Approved', 'Ordered', 'Partially Received'].includes(item.status));
  const pendingTransfers = data.transfers.filter((item) => ['Pending', 'In Transit'].includes(item.status));
  const warehouses = data.warehouses.map((item) => getWarehouseSummary(data, item.id));
  const recentMovements = [...data.movements].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 6);
  const recentOrders = data.purchaseOrders.filter((item) => !['Received', 'Cancelled'].includes(item.status)).slice(0, 4);
  const topProducts = [...products].sort((a, b) => (b.sellingPrice - b.costPrice) * b.quantityOnHand - (a.sellingPrice - a.costPrice) * a.quantityOnHand).slice(0, 5);
  const categoryDistribution = data.categories.map((category, index) => {
    const categoryProducts = products.filter((item) => item.categoryId === category.id);
    return { name: category.name, units: categoryProducts.reduce((sum, product) => sum + product.quantityOnHand, 0), value: categoryProducts.reduce((sum, product) => sum + product.inventoryValue, 0), color: chartColors[index % chartColors.length] };
  }).filter((item) => item.units > 0);
  const weeks = useMemo(() => {
    const total = inventory.reduce((sum, item) => sum + item.inventoryValue, 0);
    return Array.from({ length: 8 }, (_, index) => {
      const start = new Date();
      start.setDate(start.getDate() - (7 - index) * 7);
      start.setHours(0, 0, 0, 0);
      const deltaAfter = data.movements.filter((item) => new Date(item.createdAt) >= start).reduce((sum, item) => {
        const product = data.products.find((record) => record.id === item.productId);
        const value = item.quantityChange * (product?.costPrice ?? 0);
        return item.type === 'Stock transferred' ? sum : sum + value;
      }, 0);
      return { label: `W${index + 1}`, value: Math.max(0, total - deltaAfter) };
    }).concat([{ label: 'Now', value: total }]);
  }, [data.movements, data.products, inventory]);
  const movementTrend = useMemo(() => Array.from({ length: 7 }, (_, index) => {
    const day = new Date();
    day.setDate(day.getDate() - (6 - index));
    const key = day.toISOString().slice(0, 10);
    const items = data.movements.filter((movement) => movement.createdAt.slice(0, 10) === key);
    return {
      label: new Intl.DateTimeFormat('en-NG', { weekday: 'short' }).format(day),
      received: items.filter((item) => item.quantityChange > 0 && item.type !== 'Stock transferred').reduce((sum, item) => sum + item.quantityChange, 0),
      issued: Math.abs(items.filter((item) => item.quantityChange < 0 && item.type !== 'Stock transferred').reduce((sum, item) => sum + item.quantityChange, 0)),
    };
  }), [data.movements]);
  const quickActions = [
    { label: 'Add product', to: '/products?new=1', icon: Package },
    { label: 'Receive stock', to: '/purchase-orders?new=1', icon: Truck },
    { label: 'Adjust inventory', to: '/inventory?adjust=1', icon: ScanLine },
    { label: 'Transfer stock', to: '/transfers?new=1', icon: Warehouse },
  ];
  return (
    <div className="mx-auto w-full max-w-[1700px] px-4 pb-12 pt-6 sm:px-6 sm:pt-8 lg:px-8">
      <div className="relative mb-5 overflow-hidden border border-ink-800 bg-ink-950 px-5 py-5 sm:px-7 sm:py-6">
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/2 opacity-30 lg:block" style={{ backgroundImage: 'linear-gradient(90deg, #101411 0%, transparent 35%), repeating-linear-gradient(90deg, transparent 0, transparent 35px, #39453d 36px, transparent 37px), repeating-linear-gradient(0deg, transparent 0, transparent 35px, #39453d 36px, transparent 37px)' }} />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-[9px] font-bold uppercase tracking-[0.22em] text-lime-400">Inventory operations / live overview</p>
            <h1 className="mt-2 text-[26px] font-semibold leading-tight tracking-[-0.045em] text-white sm:text-[34px]">Warehouse command centre</h1>
            <p className="mt-2 max-w-2xl text-xs leading-5 text-slate-400">Stock position, incoming supply and distribution activity across your Nigerian warehouse network.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {quickActions.map(({ label, to, icon: Icon }) => <Link key={to} to={to} className="inline-flex h-9 items-center gap-2 border border-ink-700 bg-ink-900 px-3 text-[9px] font-semibold uppercase tracking-wide text-paper-2 hover:border-lime-400/50 hover:text-lime-300"><Icon aria-hidden="true" size={13} />{label}</Link>)}
          </div>
        </div>
        <div className="relative mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-ink-800 pt-3 font-mono text-[8px] uppercase tracking-[0.13em] text-ink-700">
          <span className="flex items-center gap-1.5"><span className="size-1.5 bg-lime-400" />{data.warehouses.length} active sites</span>
          <span>Last sync: local browser state</span>
          <span>Snapshot: {formatDate(new Date())}</span>
        </div>
      </div>
      <div className="mb-2 flex items-center justify-between"><p className="font-mono text-[9px] font-bold uppercase tracking-[0.17em] text-ink-700">Key stock indicators</p><p className="font-mono text-[8px] uppercase tracking-wide text-ink-700">Read from current inventory records</p></div>
      <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Total products" value={data.products.length} note="Active catalogue SKUs" icon={Package} number href="/products" />
        <MetricCard label="Total stock units" value={totalUnits} note={`${formatNumber(data.inventory.length)} product / location rows`} icon={Boxes} number href="/inventory" tone="paper" />
        <MetricCard label="Inventory valuation" value={formatCompactMoney(totalValue)} note="Based on cost price × on hand" icon={CircleDollarSign} href="/reports" />
        <MetricCard label="Low-stock items" value={lowProducts.length} note={`${statusCounts.Critical ?? 0} critical · ${statusCounts['Out of Stock'] ?? 0} out`} icon={AlertTriangle} number href="/inventory?status=low" tone={lowProducts.length ? 'amber' : 'lime'} />
        <MetricCard label="Out of stock" value={statusCounts['Out of Stock'] ?? 0} note="No available units to pick" icon={PackageX} number href="/inventory?status=out" tone="red" />
        <MetricCard label="Purchase orders" value={pendingPOs.length} note="Awaiting receipt or next step" icon={ClipboardList} number href="/purchase-orders" tone="paper" />
        <MetricCard label="Transfers in flight" value={pendingTransfers.length} note="Pending or on the move" icon={ArrowUpRight} number href="/transfers" tone="paper" />
        <MetricCard label="Warehouse network" value={data.warehouses.length} note={`${warehouses.reduce((sum, item) => sum + item.capacityPercent, 0) / Math.max(1, warehouses.length) | 0}% average capacity`} icon={Warehouse} number href="/warehouses" />
      </div>
      <div className="mt-4 grid gap-3 xl:grid-cols-[1.3fr_0.9fr]">
        <Panel title="Indicative inventory value" eyebrow="Reverse estimate / sample history" action={<span className="font-mono text-[9px] text-muted">NGN · COST BASIS</span>} bodyClassName="px-3 pb-3 pt-1 sm:px-4">
          <div className="h-[235px]">
            <ResponsiveContainer width="100%" height="100%"><AreaChart data={weeks} margin={{ left: 0, right: 12, top: 10, bottom: 0 }}><defs><linearGradient id="stockValueGradient" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#a7e746" stopOpacity={0.28} /><stop offset="95%" stopColor="#a7e746" stopOpacity={0} /></linearGradient></defs><CartesianGrid stroke="#252e28" strokeDasharray="3 5" vertical={false} /><XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#99a59b', fontSize: 9, fontFamily: 'monospace' }} /><YAxis tickFormatter={(value) => formatCompactMoney(value).replace('NGN', '').trim()} axisLine={false} tickLine={false} tick={{ fill: '#718076', fontSize: 9, fontFamily: 'monospace' }} /><Tooltip formatter={(value) => formatMoney(value)} contentStyle={{ background: '#171d19', borderColor: '#39453d', color: '#f3f5f0', fontSize: 10 }} /><Area type="monotone" dataKey="value" name="Inventory value" stroke="#a7e746" strokeWidth={2} fill="url(#stockValueGradient)" /></AreaChart></ResponsiveContainer>
          </div>
          <p className="px-1 text-[9px] leading-4 text-muted">Estimated from the current stock snapshot and available sample movements; this is not a reconciled historical valuation.</p>
        </Panel>
        <Panel title="Stock movement" eyebrow="Units / last 7 days" action={<SectionLink to="/movements">Ledger</SectionLink>} bodyClassName="px-3 pb-3 pt-1 sm:px-4">
          <div className="h-[235px]">
            <ResponsiveContainer width="100%" height="100%"><BarChart data={movementTrend} margin={{ left: -18, right: 5, top: 10, bottom: 0 }}><CartesianGrid stroke="#252e28" strokeDasharray="3 5" vertical={false} /><XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#99a59b', fontSize: 9 }} /><YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#718076', fontSize: 9 }} /><Tooltip contentStyle={{ background: '#171d19', borderColor: '#39453d', color: '#f3f5f0', fontSize: 10 }} /><Bar dataKey="received" name="Added" fill="#a7e746" radius={[2, 2, 0, 0]} /><Bar dataKey="issued" name="Issued" fill="#e7a934" radius={[2, 2, 0, 0]} /></BarChart></ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 font-mono text-[8px] uppercase tracking-wide text-muted"><span className="flex items-center gap-1.5"><i className="size-1.5 bg-lime-400" />Added</span><span className="flex items-center gap-1.5"><i className="size-1.5 bg-amber-300" />Issued</span></div>
        </Panel>
      </div>
      <div className="mt-3 grid gap-3 xl:grid-cols-[0.9fr_1.2fr_1fr]">
        <Panel title="Stock by category" eyebrow="On-hand distribution" action={<SectionLink to="/categories">Categories</SectionLink>} bodyClassName="p-4">
          <div className="h-40"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={categoryDistribution} dataKey="units" nameKey="name" innerRadius={45} outerRadius={68} paddingAngle={2} stroke="none">{categoryDistribution.map((item) => <Cell key={item.name} fill={item.color} />)}</Pie><Tooltip contentStyle={{ background: '#171d19', borderColor: '#39453d', color: '#f3f5f0', fontSize: 10 }} /></PieChart></ResponsiveContainer></div>
          <div className="mt-2 space-y-1.5">{categoryDistribution.slice(0, 5).map((item) => <div key={item.name} className="flex items-center gap-2"><span className="size-1.5" style={{ background: item.color }} /><span className="min-w-0 flex-1 truncate text-[9px] text-slate-400">{item.name}</span><span className="font-mono text-[9px] text-paper-2">{formatNumber(item.units)}</span></div>)}</div>
        </Panel>
        <Panel title="Warehouse capacity" eyebrow="Utilisation / physical units" action={<SectionLink to="/warehouses">Sites</SectionLink>} bodyClassName="divide-y divide-ink-800">
          {warehouses.map((item) => <Link key={item.warehouse.id} to={`/warehouses/${item.warehouse.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-ink-850/70"><span className="flex size-8 shrink-0 items-center justify-center bg-ink-800 text-lime-300"><Warehouse aria-hidden="true" size={14} /></span><span className="min-w-0 flex-1"><span className="block truncate text-[10px] font-semibold text-paper-2">{item.warehouse.name}</span><span className="mt-1.5 block h-1 w-full bg-ink-800"><span className={`block h-full ${item.capacityPercent >= 85 ? 'bg-amber-300' : 'bg-lime-400'}`} style={{ width: `${item.capacityPercent}%` }} /></span></span><span className="w-10 text-right font-mono text-[9px] text-muted">{item.capacityPercent}%</span></Link>)}
        </Panel>
        <Panel title="Low-stock watch" eyebrow="Replenishment queue" action={<SectionLink to="/inventory?status=low">All alerts</SectionLink>} bodyClassName="divide-y divide-ink-800">
          {lowProducts.length ? lowProducts.slice(0, 5).map((item) => <Link key={item.id} to={`/products/${item.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-ink-850/70"><span className={`flex size-8 shrink-0 items-center justify-center ${item.stockStatus === 'Out of Stock' || item.stockStatus === 'Critical' ? 'bg-red-300/10 text-red-300' : 'bg-amber-300/10 text-amber-300'}`}><AlertTriangle aria-hidden="true" size={14} /></span><span className="min-w-0 flex-1"><span className="block truncate text-[10px] font-semibold text-paper-2">{item.name}</span><span className="font-mono text-[8px] text-muted">{item.sku} · Reorder at {item.reorderLevel}</span></span><span className="text-right"><span className="block font-mono text-xs font-bold text-paper">{item.availableQuantity}</span><Badge value={item.stockStatus} /></span></Link>) : <div className="px-4 py-8 text-center text-[10px] text-muted">All products have healthy stock.</div>}
        </Panel>
      </div>
      <div className="mt-3 grid gap-3 xl:grid-cols-2">
        <Panel title="Recent stock movements" eyebrow="Latest ledger entries" action={<SectionLink to="/movements">View ledger</SectionLink>} bodyClassName="divide-y divide-ink-800">
          {recentMovements.map((item) => <div key={item.id} className="flex items-center gap-3 px-4 py-3"><span className={`flex size-7 shrink-0 items-center justify-center font-mono text-[10px] font-bold ${item.quantityChange > 0 ? 'bg-lime-400/10 text-lime-300' : 'bg-amber-300/10 text-amber-300'}`}>{item.quantityChange > 0 ? '+' : '−'}</span><span className="min-w-0 flex-1"><span className="block truncate text-[10px] font-semibold text-paper-2">{item.productName}</span><span className="font-mono text-[8px] text-muted">{item.reference} · {item.type}</span></span><span className={`font-mono text-xs font-bold ${item.quantityChange > 0 ? 'text-lime-300' : 'text-amber-300'}`}>{item.quantityChange > 0 ? '+' : ''}{item.quantityChange}</span><span className="hidden w-20 text-right text-[9px] text-muted sm:block">{formatDate(item.createdAt, true)}</span></div>)}
        </Panel>
        <Panel title="Incoming purchase orders" eyebrow="Supply pipeline" action={<SectionLink to="/purchase-orders">All orders</SectionLink>} bodyClassName="divide-y divide-ink-800">
          {recentOrders.length ? recentOrders.map((order) => <Link key={order.id} to="/purchase-orders" className="flex items-center gap-3 px-4 py-3 hover:bg-ink-850/70"><span className="flex size-8 shrink-0 items-center justify-center bg-ink-800 text-lime-300"><Truck aria-hidden="true" size={14} /></span><span className="min-w-0 flex-1"><span className="block truncate text-[10px] font-semibold text-paper-2">{order.supplierName}</span><span className="font-mono text-[8px] text-muted">{order.reference} · ETA {formatDate(order.expectedDelivery)}</span></span><span className="text-right"><span className="block font-mono text-[10px] font-semibold text-paper-2">{formatCompactMoney(order.total)}</span><Badge value={order.status} /></span></Link>) : <div className="px-4 py-8 text-center text-[10px] text-muted">No incoming purchase orders.</div>}
        </Panel>
      </div>
      <Panel title="Top product contribution" eyebrow="Gross margin × units on hand" className="mt-3" action={<SectionLink to="/products">Catalogue</SectionLink>} bodyClassName="grid gap-2 p-3 sm:grid-cols-2 xl:grid-cols-5">
        {topProducts.map((item, index) => <Link key={item.id} to={`/products/${item.id}`} className="border border-ink-800 bg-ink-950 p-3 hover:border-lime-500/40"><div className="flex items-center justify-between font-mono text-[8px] uppercase tracking-wide text-muted"><span>#{String(index + 1).padStart(2, '0')}</span><span>{item.sku}</span></div><p className="mt-2 truncate text-[10px] font-semibold text-paper-2">{item.name}</p><div className="mt-2 flex items-end justify-between"><span className="text-[9px] text-muted">{formatNumber(item.quantityOnHand)} units</span><span className="font-mono text-[10px] font-semibold text-lime-300">{formatCompactMoney((item.sellingPrice - item.costPrice) * item.quantityOnHand)}</span></div></Link>)}
      </Panel>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border border-ink-800 bg-ink-900 px-4 py-3">
        <div className="flex items-center gap-2 text-[10px] text-muted"><AlertTriangle aria-hidden="true" size={13} className="text-amber-300" />Demo inventory only. No live supplier, barcode scanner or dispatch integrations are connected.</div>
        <Link to="/reports" className="inline-flex items-center gap-1 font-mono text-[9px] font-semibold uppercase tracking-wide text-lime-300 hover:text-lime-100">Open reports <ArrowUpRight aria-hidden="true" size={12} /></Link>
      </div>
    </div>
  );
}
