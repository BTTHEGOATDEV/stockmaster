import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import DataNotice from '../components/common/DataNotice.jsx';
import Sidebar from '../components/layout/Sidebar.jsx';
import TopBar from '../components/layout/TopBar.jsx';
import { useStockMaster } from '../context/StockMasterProvider.jsx';
import { useToast } from '../context/ToastProvider.jsx';

const sectionTitles = [
  ['/dashboard', 'Overview'],
  ['/products', 'Products'],
  ['/categories', 'Categories'],
  ['/inventory', 'Inventory'],
  ['/warehouses', 'Warehouses'],
  ['/transfers', 'Stock Transfers'],
  ['/purchase-orders', 'Purchase Orders'],
  ['/suppliers', 'Suppliers'],
  ['/sales-orders', 'Sales Orders'],
  ['/movements', 'Stock Movements'],
  ['/reports', 'Reports'],
  ['/settings', 'Settings'],
];

function getTitle(path) {
  return sectionTitles.find(([route]) => path.startsWith(route))?.[1] ?? 'StockMaster';
}

export default function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const dialogRef = useRef(null);
  const location = useLocation();
  const notify = useToast();
  const { data, status, message, restoreSampleData } = useStockMaster();
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (mobileOpen && !dialog.open) dialog.showModal();
    else if (!mobileOpen && dialog.open) dialog.close();
  }, [mobileOpen]);
  useEffect(() => setMobileOpen(false), [location.pathname]);
  const reset = () => {
    if (!window.confirm('Replace all saved StockMaster demo changes with the original fictional sample data?')) return;
    const result = restoreSampleData();
    notify(result.message ?? 'Sample inventory restored.', result.status === 'ready' ? 'success' : 'warning');
  };
  return (
    <div className="min-h-screen bg-paper text-ink-950">
      <div className="flex min-h-screen">
        <Sidebar />
        <div className="min-w-0 flex-1">
          <TopBar title={getTitle(location.pathname)} onMenuOpen={() => setMobileOpen(true)} />
          <main id="main-content" className="min-w-0">
            <DataNotice status={status} message={message} onReset={reset} />
            {data ? <Outlet /> : <div className="mx-auto max-w-xl px-5 py-20 text-center"><h1 className="text-lg font-semibold">Saved inventory data is unavailable</h1><p className="mt-2 text-sm leading-6 text-slate-600">Restore the fictional sample workspace using the notice above before continuing.</p></div>}
          </main>
        </div>
      </div>
      <dialog ref={dialogRef} aria-label="Mobile navigation" onCancel={(event) => { event.preventDefault(); setMobileOpen(false); }} onClose={() => setMobileOpen(false)} onClick={(event) => { if (event.target === event.currentTarget) setMobileOpen(false); }} className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-[min(19rem,88vw)] max-w-none border-0 bg-transparent p-0 text-left backdrop:bg-black/65 md:hidden">
        <Sidebar mobile onNavigate={() => setMobileOpen(false)} />
      </dialog>
    </div>
  );
}
