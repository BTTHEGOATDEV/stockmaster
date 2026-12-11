import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { StockMasterProvider } from './context/StockMasterProvider.jsx';
import { ToastProvider } from './context/ToastProvider.jsx';
import AppShell from './layouts/AppShell.jsx';

const DashboardPage = lazy(() => import('./pages/DashboardPage.jsx'));
const EntityRegistryPage = lazy(() => import('./pages/EntityRegistryPage.jsx'));
const InventoryPage = lazy(() => import('./pages/InventoryPage.jsx'));
const MovementsPage = lazy(() => import('./pages/MovementsPage.jsx'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.jsx'));
const OrdersPage = lazy(() => import('./pages/OrdersPage.jsx'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage.jsx'));
const ProductsPage = lazy(() => import('./pages/ProductsPage.jsx'));
const ReportsPage = lazy(() => import('./pages/ReportsPage.jsx'));
const SettingsPage = lazy(() => import('./pages/SettingsPage.jsx'));
const SupplierDetailPage = lazy(() => import('./pages/SupplierDetailPage.jsx'));
const WarehouseDetailPage = lazy(() => import('./pages/WarehouseDetailPage.jsx'));

export default function App() {
  return (
    <StockMasterProvider>
      <ToastProvider>
        <Suspense fallback={<div className="min-h-40 px-5 py-12 text-center font-mono text-[10px] uppercase tracking-wide text-muted">Loading workspace…</div>}>
          <Routes>
            <Route element={<AppShell />}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="products" element={<ProductsPage />} />
              <Route path="products/:productId" element={<ProductDetailPage />} />
              <Route path="categories" element={<EntityRegistryPage type="categories" />} />
              <Route path="inventory" element={<InventoryPage />} />
              <Route path="warehouses" element={<EntityRegistryPage type="warehouses" />} />
              <Route path="warehouses/:warehouseId" element={<WarehouseDetailPage />} />
              <Route path="transfers" element={<OrdersPage type="transfer" />} />
              <Route path="purchase-orders" element={<OrdersPage type="purchase" />} />
              <Route path="suppliers" element={<EntityRegistryPage type="suppliers" />} />
              <Route path="suppliers/:supplierId" element={<SupplierDetailPage />} />
              <Route path="sales-orders" element={<OrdersPage type="sales" />} />
              <Route path="movements" element={<MovementsPage />} />
              <Route path="reports" element={<ReportsPage />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </Suspense>
      </ToastProvider>
    </StockMasterProvider>
  );
}
