import { useMemo, useState } from 'react';
import { Bell, ChevronDown, Menu, Plus, Search, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStockMaster } from '../../context/StockMasterProvider.jsx';
import { stockForProduct, stockStatus } from '../../data/stockmasterOperations.js';

const quickLinks = [
  ['Add product', '/products?new=1'],
  ['New purchase order', '/purchase-orders?new=1'],
  ['New sales order', '/sales-orders?new=1'],
  ['Request transfer', '/transfers?new=1'],
  ['Adjust stock', '/inventory?adjust=1'],
];

export default function TopBar({ title, onMenuOpen }) {
  const { data } = useStockMaster();
  const [search, setSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const results = useMemo(() => {
    if (!data || search.trim().length < 2) return [];
    const needle = search.trim().toLowerCase();
    return data.products
      .filter((product) => `${product.name} ${product.sku} ${product.barcode}`.toLowerCase().includes(needle))
      .slice(0, 5);
  }, [data, search]);
  const lowStock = data?.products.filter((product) => stockStatus(product, stockForProduct(data, product.id).availableQuantity, data.preferences.lowStockThreshold) !== 'Healthy').length ?? 0;
  const pendingOrders = data?.preferences.alerts.purchaseOrders ? data.purchaseOrders.filter((order) => ['Pending Approval', 'Approved', 'Ordered', 'Partially Received'].includes(order.status)).length ?? 0 : 0;
  const stockAlerts = data?.preferences.alerts.lowStock ? lowStock : 0;
  const pendingTransfers = data?.preferences.alerts.transfers ? data.transfers.filter((transfer) => ['Pending', 'In Transit'].includes(transfer.status)).length ?? 0 : 0;
  return (
    <header className="sticky top-0 z-30 border-b border-ink-800 bg-ink-950/95 px-3 py-3 backdrop-blur sm:px-5 lg:px-7">
      <div className="mx-auto flex max-w-[1700px] items-center gap-3">
        <button type="button" onClick={onMenuOpen} aria-label="Open navigation" className="flex size-9 shrink-0 items-center justify-center border border-ink-700 text-muted hover:bg-ink-800 hover:text-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime-300 md:hidden"><Menu aria-hidden="true" size={17} /></button>
        <div className="hidden min-w-36 md:block">
          <p className="truncate font-mono text-[8px] font-semibold uppercase tracking-[0.18em] text-ink-700">{data?.preferences.businessName ?? 'StockMaster / Ops'}</p>
          <p className="mt-0.5 truncate text-xs font-semibold text-paper-2">{title}</p>
        </div>
        <div className="relative hidden min-w-0 flex-1 lg:block">
          <Search aria-hidden="true" size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input type="search" aria-label="Search StockMaster" aria-expanded={searchOpen && results.length > 0} value={search} onChange={(event) => { setSearch(event.target.value); setSearchOpen(true); }} onFocus={() => setSearchOpen(true)} onKeyDown={(event) => { if (event.key === 'Escape') setSearchOpen(false); }} placeholder="Find product, SKU or barcode…" className="h-9 w-full max-w-[470px] border border-ink-700 bg-ink-900 pl-10 pr-9 text-xs text-paper outline-none placeholder:text-muted focus:border-lime-400 focus:ring-2 focus:ring-lime-400/20" />
          {search && <button type="button" aria-label="Clear search" onClick={() => { setSearch(''); setSearchOpen(false); }} className="absolute right-2 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center text-muted hover:text-paper"><X aria-hidden="true" size={13} /></button>}
          {searchOpen && search.length >= 2 && <div className="absolute left-0 right-0 top-11 z-50 border border-ink-700 bg-ink-900 p-1 shadow-xl">{results.length ? results.map((item) => <Link key={item.id} to={`/products/${item.id}`} onClick={() => { setSearch(''); setSearchOpen(false); }} className="flex items-center justify-between gap-3 px-3 py-2.5 text-xs hover:bg-ink-800"><span className="truncate font-medium text-paper">{item.name}</span><code className="shrink-0 font-mono text-[9px] text-lime-300">{item.sku}</code></Link>) : <p className="px-3 py-2.5 text-xs text-muted">No products match that search.</p>}</div>}
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          <span className="hidden items-center gap-1.5 border border-lime-400/25 bg-lime-400/10 px-2.5 py-1 font-mono text-[8px] font-bold uppercase tracking-[0.12em] text-lime-300 sm:inline-flex"><span className="size-1.5 animate-pulse bg-lime-400" />Demo</span>
          <div className="relative">
            <button type="button" aria-label="Quick add" aria-expanded={quickOpen} onClick={() => setQuickOpen((value) => !value)} className="inline-flex h-9 items-center gap-1.5 bg-lime-400 px-3 text-[10px] font-bold uppercase tracking-wide text-ink-950 hover:bg-lime-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime-300"><Plus aria-hidden="true" size={14} /> <span className="hidden sm:inline">Quick add</span></button>
            {quickOpen && <div className="absolute right-0 top-11 z-50 w-48 border border-ink-700 bg-ink-900 p-1 shadow-xl">{quickLinks.map(([label, to]) => <Link key={to} to={to} onClick={() => setQuickOpen(false)} className="block px-3 py-2.5 text-xs text-paper-2 hover:bg-ink-800 hover:text-lime-300">{label}</Link>)}</div>}
          </div>
          <div className="relative">
            <button type="button" aria-label={`Notifications: ${stockAlerts} stock alerts, ${pendingOrders} open orders and ${pendingTransfers} transfers`} aria-expanded={alertsOpen} onClick={() => setAlertsOpen((value) => !value)} className="relative flex size-9 items-center justify-center border border-ink-700 text-muted hover:bg-ink-800 hover:text-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime-300"><Bell aria-hidden="true" size={16} />{stockAlerts + pendingOrders + pendingTransfers > 0 && <span aria-hidden="true" className="absolute right-1.5 top-1.5 size-1.5 bg-amber-300 ring-2 ring-ink-950" />}</button>
            {alertsOpen && <div className="absolute right-0 top-11 z-50 w-[min(20rem,calc(100vw-2rem))] border border-ink-700 bg-ink-900 shadow-xl"><div className="border-b border-ink-800 px-4 py-3"><p className="text-xs font-semibold text-paper">Operations alerts</p><p className="mt-1 text-[10px] text-muted">Based on saved demo inventory</p></div>{data?.preferences.alerts.lowStock && <Link to="/inventory?status=low" onClick={() => setAlertsOpen(false)} className="block border-b border-ink-800 px-4 py-3 hover:bg-ink-850"><p className="text-xs font-semibold text-amber-300">{lowStock} products need a stock review</p><p className="mt-1 text-[10px] text-muted">Open the inventory alert queue.</p></Link>}{data?.preferences.alerts.purchaseOrders && <Link to="/purchase-orders" onClick={() => setAlertsOpen(false)} className="block border-b border-ink-800 px-4 py-3 hover:bg-ink-850"><p className="text-xs font-semibold text-paper-2">{pendingOrders} purchase orders in progress</p><p className="mt-1 text-[10px] text-muted">Review incoming replenishment.</p></Link>}{data?.preferences.alerts.transfers && <Link to="/transfers" onClick={() => setAlertsOpen(false)} className="block px-4 py-3 hover:bg-ink-850"><p className="text-xs font-semibold text-paper-2">{pendingTransfers} transfers pending or in transit</p><p className="mt-1 text-[10px] text-muted">Review warehouse movements.</p></Link>}</div>}
          </div>
          <div className="relative">
            <button type="button" aria-label="Open user profile menu" aria-expanded={profileOpen} onClick={() => setProfileOpen((value) => !value)} className="flex h-9 items-center gap-2 border border-ink-700 px-1.5 text-left hover:bg-ink-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime-300"><span className="flex size-6 items-center justify-center bg-ink-700 font-mono text-[9px] font-bold text-lime-300">{data?.preferences.userName.split(' ').map((part) => part[0]).join('') ?? 'SM'}</span><span className="hidden text-[10px] font-semibold text-paper-2 sm:block">{data?.preferences.userName ?? 'Demo user'}</span><ChevronDown aria-hidden="true" size={12} className="hidden text-muted sm:block" /></button>
            {profileOpen && <div className="absolute right-0 top-11 z-50 w-56 border border-ink-700 bg-ink-900 p-3 shadow-xl"><p className="text-xs font-semibold text-paper">{data?.preferences.userName ?? 'Demo user'}</p><p className="mt-1 text-[10px] text-muted">{data?.preferences.userRole ?? 'StockMaster demo profile'}</p><p className="mt-3 border-t border-ink-800 pt-3 font-mono text-[9px] uppercase tracking-wide text-lime-300">Local-only simulation</p></div>}
          </div>
        </div>
      </div>
      <div className="mt-2 flex items-center gap-2 md:hidden">
        <p className="min-w-0 flex-1 truncate text-xs font-semibold text-paper-2">{title}</p>
        <span className="font-mono text-[8px] font-bold uppercase tracking-[0.15em] text-lime-300">Demo</span>
      </div>
      <div className="relative mt-2 lg:hidden">
        <Search aria-hidden="true" size={13} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        <input type="search" aria-label="Search StockMaster" value={search} onChange={(event) => { setSearch(event.target.value); setSearchOpen(true); }} placeholder="Search products or SKU…" className="h-9 w-full border border-ink-700 bg-ink-900 pl-9 pr-3 text-[11px] text-paper outline-none placeholder:text-muted focus:border-lime-400" />
        {searchOpen && search.length >= 2 && <div className="absolute left-0 right-0 top-10 z-50 border border-ink-700 bg-ink-900 p-1 shadow-xl">{results.length ? results.map((item) => <Link key={item.id} to={`/products/${item.id}`} onClick={() => { setSearch(''); setSearchOpen(false); }} className="flex items-center justify-between gap-3 px-3 py-2.5 text-xs hover:bg-ink-800"><span className="truncate text-paper">{item.name}</span><code className="font-mono text-[9px] text-lime-300">{item.sku}</code></Link>) : <p className="px-3 py-2 text-xs text-muted">No matching products.</p>}</div>}
      </div>
    </header>
  );
}
