import { useState } from 'react';
import {
  ArrowLeftRight,
  BarChart3,
  Boxes,
  Building2,
  ClipboardList,
  FileBox,
  LayoutDashboard,
  Package,
  PackageCheck,
  Settings,
  Truck,
  Warehouse,
  X,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';

const navigation = [
  { label: 'Overview', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Products', to: '/products', icon: Package },
  { label: 'Categories', to: '/categories', icon: Boxes },
  { label: 'Inventory', to: '/inventory', icon: ClipboardList },
  { label: 'Warehouses', to: '/warehouses', icon: Warehouse },
  { label: 'Stock Transfers', to: '/transfers', icon: ArrowLeftRight },
  { label: 'Purchase Orders', to: '/purchase-orders', icon: FileBox },
  { label: 'Suppliers', to: '/suppliers', icon: Truck },
  { label: 'Sales Orders', to: '/sales-orders', icon: PackageCheck },
  { label: 'Stock Movements', to: '/movements', icon: ArrowLeftRight },
  { label: 'Reports', to: '/reports', icon: BarChart3 },
  { label: 'Settings', to: '/settings', icon: Settings },
];

export default function Sidebar({ mobile = false, onNavigate }) {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <aside className={mobile ? 'flex h-full w-full flex-col bg-ink-950 text-paper' : `sticky top-0 hidden h-screen shrink-0 flex-col border-r border-ink-800 bg-ink-950 text-paper md:flex ${collapsed ? 'w-[70px]' : 'w-[70px] lg:w-[244px]'}`}>
      <div className="flex h-[68px] shrink-0 items-center justify-between border-b border-ink-800 px-3.5">
        <NavLink to="/dashboard" onClick={onNavigate} aria-label="StockMaster overview" className="flex min-w-0 items-center gap-3 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime-300">
          <span className="flex size-10 shrink-0 items-center justify-center bg-lime-400 font-mono text-lg font-black tracking-[-0.1em] text-ink-950">SM</span>
          <span className={`${mobile ? 'block' : collapsed ? 'hidden' : 'hidden lg:block'} min-w-0`}>
            <span className="block truncate text-[14px] font-bold tracking-tight text-paper">STOCK<span className="text-lime-400">MASTER</span></span>
            <span className="mt-0.5 block font-mono text-[8px] uppercase tracking-[0.18em] text-muted">Inventory control</span>
          </span>
        </NavLink>
        {mobile ? (
          <button type="button" onClick={onNavigate} aria-label="Close navigation" className="flex size-9 items-center justify-center text-muted hover:bg-ink-800 hover:text-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime-300"><X aria-hidden="true" size={17} /></button>
        ) : (
          <button type="button" onClick={() => setCollapsed((value) => !value)} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} className="hidden size-7 items-center justify-center text-muted hover:bg-ink-800 hover:text-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime-300 lg:flex">{collapsed ? '›' : '‹'}</button>
        )}
      </div>
      <div className="flex items-center justify-between px-4 pb-2 pt-5">
        <p className="font-mono text-[8px] font-semibold uppercase tracking-[0.19em] text-ink-700">Operations</p>
        {!mobile && !collapsed && <span className="hidden size-1.5 bg-lime-400 lg:block" />}
      </div>
      <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto px-2.5 pb-4">
        <ul className="space-y-0.5">
          {navigation.map(({ label, to, icon: Icon }) => (
            <li key={to}>
              <NavLink to={to} onClick={onNavigate} title={!mobile ? label : undefined} className={({ isActive }) => [
                'group flex min-h-10 items-center gap-3 px-2.5 text-[11px] font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime-300',
                isActive ? 'bg-lime-400 text-ink-950' : 'text-slate-400 hover:bg-ink-850 hover:text-paper',
                !mobile && collapsed && 'justify-center px-0',
              ].filter(Boolean).join(' ')}>
                {({ isActive }) => <><Icon aria-hidden="true" size={16} strokeWidth={isActive ? 2.2 : 1.8} className="shrink-0" /><span className={mobile ? '' : collapsed ? 'hidden' : 'hidden lg:inline'}>{label}</span>{isActive && <span aria-hidden="true" className="ml-auto hidden size-1 bg-ink-950 lg:block" />}</>}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className={`border-t border-ink-800 p-3.5 ${mobile ? 'block' : collapsed ? 'hidden' : 'hidden lg:block'}`}>
        <div className="border border-ink-800 bg-ink-900 p-3">
          <p className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-lime-400">Demo instance</p>
          <p className="mt-1 text-[10px] leading-4 text-slate-400">Fictional stock · Local browser storage</p>
          <div className="mt-3 flex items-center justify-between border-t border-ink-800 pt-2.5 font-mono text-[8px] uppercase tracking-wider text-ink-700"><span>NGN / WAT</span><Building2 aria-hidden="true" size={12} /></div>
        </div>
      </div>
    </aside>
  );
}
