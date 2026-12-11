import { useMemo } from 'react';
import { Download, FileBarChart2 } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import Button from '../components/common/Button.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import Panel from '../components/common/Panel.jsx';
import { useStockMaster } from '../context/StockMasterProvider.jsx';
import { useToast } from '../context/ToastProvider.jsx';
import { getProductsWithStock, getStockStatusCounts, getWarehouseSummary } from '../data/selectors.js';
import { downloadCsv, toCsv } from '../utils/csv.js';
import { formatCompactMoney, formatMoney, formatNumber } from '../utils/format.js';

const colors = { Healthy: '#a7e746', 'Low Stock': '#f3c65e', Critical: '#f18d77', 'Out of Stock': '#bb5143' };

export default function ReportsPage() {
  const { data } = useStockMaster();
  const notify = useToast();
  const products = useMemo(() => getProductsWithStock(data), [data]);
  const statusCounts = getStockStatusCounts(data);
  const inventoryValue = data.inventory.reduce((sum, item) => sum + item.quantityOnHand * (data.products.find((product) => product.id === item.productId)?.costPrice ?? 0), 0);
  const categoryRows = data.categories.map((category) => {
    const items = products.filter((item) => item.categoryId === category.id);
    return {
      name: category.name,
      skuCount: items.length,
      onHand: items.reduce((sum, item) => sum + item.quantityOnHand, 0),
      value: items.reduce((sum, item) => sum + item.inventoryValue, 0),
      lowStock: items.filter((item) => ['Low Stock', 'Critical', 'Out of Stock'].includes(item.stockStatus)).length,
    };
  }).sort((a, b) => b.value - a.value);
  const warehouseRows = data.warehouses.map((item) => getWarehouseSummary(data, item.id)).sort((a, b) => b.inventoryValue - a.inventoryValue);
  const movementRows = data.movements.reduce((summary, item) => {
    const record = summary[item.type] ?? { type: item.type, entries: 0, unitsIn: 0, unitsOut: 0 };
    record.entries += 1;
    if (item.quantityChange > 0) record.unitsIn += item.quantityChange;
    else record.unitsOut += Math.abs(item.quantityChange);
    summary[item.type] = record;
    return summary;
  }, {});
  const exportReport = () => {
    try {
      const body = [
        ['INVENTORY VALUATION', ''],
        ['Generated', new Date().toISOString()],
        ['Business', data.preferences.businessName],
        ['Total inventory value (NGN)', inventoryValue],
        ['Total on-hand units', data.inventory.reduce((sum, item) => sum + item.quantityOnHand, 0)],
        [],
        ['CATEGORY', 'SKU COUNT', 'UNITS ON HAND', 'COST VALUE NGN', 'LOW-STOCK SKUS'],
        ...categoryRows.map((item) => [item.name, item.skuCount, item.onHand, item.value, item.lowStock]),
        [],
        ['WAREHOUSE', 'ADDRESS', 'UNITS ON HAND', 'CAPACITY UNITS', 'CAPACITY %', 'COST VALUE NGN'],
        ...warehouseRows.map((item) => [item.warehouse.name, item.warehouse.address, item.totalUnits, item.warehouse.capacityUnits, item.capacityPercent, item.inventoryValue]),
        [],
        ['MOVEMENT TYPE', 'ENTRIES', 'UNITS IN', 'UNITS OUT'],
        ...Object.values(movementRows).map((item) => [item.type, item.entries, item.unitsIn, item.unitsOut]),
      ];
      downloadCsv(`stockmaster-inventory-report-${new Date().toISOString().slice(0, 10)}.csv`, toCsv([], body));
      notify('Inventory report exported as CSV.');
    } catch (error) { notify(error instanceof Error ? error.message : 'Report export failed.', 'error'); }
  };
  const statusChart = Object.entries(statusCounts).filter(([, value]) => value > 0).map(([name, value]) => ({ name, value, fill: colors[name] ?? '#77827a' }));
  return (
    <div className="mx-auto w-full max-w-[1700px] px-4 pb-12 pt-6 sm:px-6 sm:pt-8 lg:px-8">
      <PageHeader eyebrow="Operations intelligence / local analysis" title="Reports" description="A live snapshot of inventory valuation, stock health, warehouse utilisation and movement activity. All values are derived from this browser’s demo records." action={<Button icon={Download} onClick={exportReport}>Export report CSV</Button>} />
      <div className="mb-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Inventory valuation" value={formatCompactMoney(inventoryValue)} note="Cost × on-hand units" />
        <Metric label="Units across network" value={formatNumber(data.inventory.reduce((sum, item) => sum + item.quantityOnHand, 0))} note="Includes reserved quantities" />
        <Metric label="SKUs below reorder" value={formatNumber((statusCounts['Low Stock'] ?? 0) + (statusCounts.Critical ?? 0) + (statusCounts['Out of Stock'] ?? 0))} note="Low stock, critical or empty" />
        <Metric label="Ledger entries" value={formatNumber(data.movements.length)} note="Historical + demo activity" />
      </div>
      <div className="grid gap-3 xl:grid-cols-[minmax(0,1.15fr)_minmax(300px,0.85fr)]">
        <Panel title="Inventory value by category" eyebrow="Cost valuation · NGN" bodyClassName="px-3 pb-4 pt-2 sm:px-4">
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%"><BarChart data={categoryRows} margin={{ left: 0, right: 12, top: 10, bottom: 45 }}><CartesianGrid stroke="#252e28" strokeDasharray="3 5" vertical={false} /><XAxis dataKey="name" axisLine={false} tickLine={false} interval={0} angle={-24} textAnchor="end" height={60} tick={{ fill: '#99a59b', fontSize: 8 }} /><YAxis tickFormatter={formatCompactMoney} axisLine={false} tickLine={false} tick={{ fill: '#718076', fontSize: 8 }} /><Tooltip formatter={(value) => formatMoney(value)} contentStyle={{ background: '#171d19', borderColor: '#39453d', color: '#f3f5f0', fontSize: 10 }} /><Bar dataKey="value" name="Cost value" fill="#a7e746" radius={[2, 2, 0, 0]} /></BarChart></ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Product stock health" eyebrow="Current available stock" bodyClassName="p-4">
          <div className="h-[220px]"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={statusChart} dataKey="value" nameKey="name" innerRadius={56} outerRadius={86} paddingAngle={3} stroke="none">{statusChart.map((item) => <Cell key={item.name} fill={item.fill} />)}</Pie><Tooltip contentStyle={{ background: '#171d19', borderColor: '#39453d', color: '#f3f5f0', fontSize: 10 }} /></PieChart></ResponsiveContainer></div>
          <div className="space-y-2">{statusChart.map((item) => <div key={item.name} className="flex items-center justify-between gap-3 text-[10px]"><span className="flex items-center gap-2 text-muted"><span className="size-2" style={{ background: item.fill }} />{item.name}</span><span className="font-mono font-semibold text-paper-2">{item.value} SKUs</span></div>)}</div>
        </Panel>
      </div>
      <div className="mt-3 grid gap-3 xl:grid-cols-2">
        <Panel title="Category inventory summary" eyebrow="Item and stock health">
          <div className="divide-y divide-ink-800">{categoryRows.map((item) => <div key={item.name} className="grid grid-cols-[minmax(0,1.4fr)_0.6fr_0.7fr_1fr] items-center gap-2 px-4 py-3"><span className="truncate text-[10px] font-semibold text-paper-2">{item.name}</span><span className="text-right font-mono text-[9px] text-muted">{item.skuCount} SKUs</span><span className="text-right font-mono text-[9px] text-paper-2">{formatNumber(item.onHand)}</span><span className="text-right font-mono text-[9px] text-lime-300">{formatCompactMoney(item.value)}</span></div>)}</div>
        </Panel>
        <Panel title="Warehouse valuation" eyebrow="Cost on-hand by location">
          <div className="divide-y divide-ink-800">{warehouseRows.map((item) => <div key={item.warehouse.id} className="flex items-center gap-3 px-4 py-3"><span className="flex size-8 shrink-0 items-center justify-center bg-ink-800 text-lime-300"><FileBarChart2 aria-hidden="true" size={14} /></span><span className="min-w-0 flex-1"><span className="block truncate text-[10px] font-semibold text-paper-2">{item.warehouse.name}</span><span className="mt-1 block font-mono text-[8px] text-muted">{formatNumber(item.totalUnits)} units · {item.capacityPercent}% capacity</span></span><span className="font-mono text-[10px] font-semibold text-paper-2">{formatMoney(item.inventoryValue)}</span></div>)}</div>
        </Panel>
        <Panel title="Movement activity" eyebrow="Logged units by transaction type" className="xl:col-span-2">
          <div className="grid grid-cols-[minmax(0,1.4fr)_0.6fr_0.7fr_0.7fr] gap-2 border-b border-ink-800 bg-ink-950 px-4 py-2 font-mono text-[8px] uppercase tracking-wide text-muted"><span>Movement type</span><span className="text-right">Entries</span><span className="text-right">Units in</span><span className="text-right">Units out</span></div>
          {Object.values(movementRows).map((item) => <div key={item.type} className="grid grid-cols-[minmax(0,1.4fr)_0.6fr_0.7fr_0.7fr] gap-2 border-b border-ink-800 px-4 py-3 last:border-0"><span className="truncate text-[10px] text-paper-2">{item.type}</span><span className="text-right font-mono text-[9px] text-muted">{item.entries}</span><span className="text-right font-mono text-[9px] text-lime-300">{formatNumber(item.unitsIn)}</span><span className="text-right font-mono text-[9px] text-amber-300">{formatNumber(item.unitsOut)}</span></div>)}
        </Panel>
      </div>
      <p className="mt-3 border border-ink-800 bg-ink-900 p-3 text-[9px] leading-5 text-muted">Reports are illustrative and calculated entirely in the browser. The historical sample ledger is not a full accounting reconciliation; the valuation report uses the current inventory snapshot and catalogue cost prices.</p>
    </div>
  );
}

function Metric({ label, value, note }) {
  return <div className="border border-ink-800 bg-ink-900 p-4"><p className="font-mono text-[8px] uppercase tracking-wide text-muted">{label}</p><p className="mt-2 font-mono text-xl font-bold text-paper">{value}</p><p className="mt-1 text-[9px] text-muted">{note}</p></div>;
}
