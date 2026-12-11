import { useMemo } from 'react';
import { AlertTriangle, Database, RotateCcw, Save, ShieldCheck } from 'lucide-react';
import Button from '../components/common/Button.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import Panel from '../components/common/Panel.jsx';
import RecordForm from '../components/forms/RecordForm.jsx';
import { useStockMaster } from '../context/StockMasterProvider.jsx';
import { useToast } from '../context/ToastProvider.jsx';
import { STOCKMASTER_STORAGE_KEY } from '../data/stockmasterService.js';
import { formatDate, formatNumber } from '../utils/format.js';

export default function SettingsPage() {
  const { data, source, status, updatePreferences, restoreSampleData } = useStockMaster();
  const notify = useToast();
  const initialValues = useMemo(() => ({
    businessName: data.preferences.businessName,
    userName: data.preferences.userName,
    userRole: data.preferences.userRole,
    defaultWarehouseId: data.preferences.defaultWarehouseId,
    lowStockThreshold: String(data.preferences.lowStockThreshold),
    enabledAlerts: Object.entries(data.preferences.alerts).filter(([, enabled]) => enabled).map(([key]) => key),
  }), [data.preferences]);
  const fields = useMemo(() => [
    { key: 'businessName', label: 'Demo business name', required: true },
    { key: 'userName', label: 'Demo operator name', required: true },
    { key: 'userRole', label: 'Demo role label', required: true },
    { key: 'defaultWarehouseId', label: 'Default warehouse', type: 'select', required: true, options: data.warehouses.map((item) => ({ value: item.id, label: item.name })) },
    { key: 'lowStockThreshold', label: 'Global low-stock buffer (units)', type: 'number', min: 0, required: true, hint: 'Adds a workspace-wide buffer to each product reorder point when displaying stock health.' },
    { key: 'enabledAlerts', label: 'Demo notification preferences', type: 'checkboxes', options: [{ value: 'lowStock', label: 'Low-stock reminders' }, { value: 'purchaseOrders', label: 'Purchase-order updates' }, { value: 'transfers', label: 'Transfer updates' }], wide: true },
  ], [data.warehouses]);
  const save = (values) => {
    const enabled = new Set(values.enabledAlerts);
    const result = updatePreferences({
      businessName: values.businessName.trim(),
      userName: values.userName.trim(),
      userRole: values.userRole.trim(),
      defaultWarehouseId: values.defaultWarehouseId,
      lowStockThreshold: Number(values.lowStockThreshold),
      alerts: { lowStock: enabled.has('lowStock'), purchaseOrders: enabled.has('purchaseOrders'), transfers: enabled.has('transfers') },
    });
    if (!result.ok) return result;
    notify('Workspace preferences saved to this browser.');
    return result;
  };
  const reset = () => {
    if (!window.confirm('Replace all saved StockMaster changes with the original fictional sample data? This cannot be undone.')) return;
    const result = restoreSampleData();
    notify(result.message ?? 'Sample workspace restored.', result.status === 'ready' ? 'success' : 'warning');
  };
  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-12 pt-6 sm:px-6 sm:pt-8 lg:px-8">
      <PageHeader eyebrow="Workspace / local configuration" title="Settings" description="Configure the demo workspace and inspect where its fictional records are stored. No account or authentication is connected." />
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-3">
          <Panel title="Workspace preferences" eyebrow="Saved in the current browser" bodyClassName="p-4 sm:p-5"><RecordForm key={data.preferences.businessName} fields={fields} initialValues={initialValues} onSubmit={save} submitLabel="Save preferences" /></Panel>
          <Panel title="Demo boundaries" eyebrow="Frontend-only safeguards" bodyClassName="space-y-3 p-4">
            <Notice icon={ShieldCheck} title="No real accounts" text="Operator name and role are display preferences only. There are no passwords, permissions or authentication." />
            <Notice icon={Database} title="Browser-local data" text="Changes are saved in this browser profile and are not shared across devices or users. Clearing browser storage removes them." />
            <Notice icon={AlertTriangle} title="Simulated workflows" text="Orders, receiving, dispatch and transfers update fictional local records only. No supplier, payment, barcode or shipping integrations are connected." />
          </Panel>
        </div>
        <div className="space-y-3">
          <Panel title="Storage diagnostics" eyebrow="Versioned local demo state" bodyClassName="space-y-3 p-4">
            <Diagnostic label="Storage key" value={STOCKMASTER_STORAGE_KEY} />
            <Diagnostic label="Data source" value={source ?? 'Unavailable'} />
            <Diagnostic label="Storage status" value={status} />
            <Diagnostic label="Products / stock rows" value={`${formatNumber(data.products.length)} / ${formatNumber(data.inventory.length)}`} />
            <Diagnostic label="Last updated" value={formatDate(new Date(), true)} />
          </Panel>
          <Panel title="Reset demo data" eyebrow="Destructive local action" bodyClassName="p-4">
            <p className="text-[10px] leading-5 text-muted">Restore the original StockMaster sample records and remove all changes made in this browser. Export any information you want to keep first.</p>
            <Button variant="danger" icon={RotateCcw} onClick={reset} className="mt-4 w-full">Restore sample workspace</Button>
          </Panel>
        </div>
      </div>
    </div>
  );
}

function Diagnostic({ label, value }) {
  return <div className="flex items-center justify-between gap-3 border-b border-ink-800 pb-2 last:border-0 last:pb-0"><span className="font-mono text-[8px] uppercase tracking-wide text-muted">{label}</span><span className="break-all text-right font-mono text-[9px] font-semibold text-paper-2">{value}</span></div>;
}

function Notice({ icon: Icon, title, text }) {
  return <div className="flex gap-3 border border-ink-800 bg-ink-950 p-3"><Icon aria-hidden="true" size={15} className="mt-0.5 shrink-0 text-lime-300" /><span><strong className="block text-[10px] text-paper-2">{title}</strong><span className="mt-1 block text-[9px] leading-5 text-muted">{text}</span></span></div>;
}
