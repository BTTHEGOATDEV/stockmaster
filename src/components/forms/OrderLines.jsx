import { Plus, Trash2 } from 'lucide-react';
import { formatMoney } from '../../utils/format.js';
import Button from '../common/Button.jsx';

const inputClass = 'w-full border border-ink-700 bg-ink-950 px-2.5 py-2 text-[10px] text-paper outline-none focus:border-lime-400';

export default function OrderLines({ lines, onChange, products, warehouses, priceLabel = 'Unit cost', valueKey = 'unitCost', withWarehouse = false, withPrice = true }) {
  const setLine = (index, key, value) => onChange(lines.map((line, rowIndex) => rowIndex === index ? { ...line, [key]: value } : line));
  const addLine = () => onChange([...lines, { productId: '', quantity: 1, ...(withPrice ? { [valueKey]: '' } : {}), ...(withWarehouse ? { warehouseId: warehouses[0]?.id ?? '' } : {}) }]);
  const removeLine = (index) => onChange(lines.filter((_, rowIndex) => rowIndex !== index));
  const total = lines.reduce((sum, line) => sum + (Number(line.quantity) || 0) * (Number(line[valueKey]) || 0), 0);
  return (
    <div className="sm:col-span-2">
      <div className="mb-2 flex items-center justify-between gap-3"><p className="text-[10px] font-semibold uppercase tracking-[0.09em] text-muted">Order lines</p><Button type="button" variant="outline" icon={Plus} onClick={addLine} className="min-h-8 px-2.5 py-1 text-[9px]">Add line</Button></div>
      <div className="space-y-2">
        {lines.map((line, index) => {
          const product = products.find((item) => item.id === line.productId);
          return <div key={`${index}-${line.productId}`} className={`grid gap-2 border border-ink-800 bg-ink-950 p-2.5 sm:items-end ${withPrice && withWarehouse ? 'sm:grid-cols-[minmax(0,1.8fr)_0.7fr_0.9fr_1.1fr_auto]' : withPrice ? 'sm:grid-cols-[minmax(0,1.8fr)_0.7fr_0.9fr_auto]' : 'sm:grid-cols-[minmax(0,1.8fr)_0.8fr_auto]'}`}>
            <label className="text-[9px] font-semibold uppercase tracking-wide text-muted">Product<select required value={line.productId} onChange={(event) => { const next = products.find((item) => item.id === event.target.value); onChange(lines.map((row, rowIndex) => rowIndex === index ? { ...row, productId: event.target.value, ...(withPrice ? { [valueKey]: next ? valueKey === 'unitCost' ? next.costPrice : next.sellingPrice : '' } : {}), ...(withWarehouse ? { warehouseId: row.warehouseId ?? next?.primaryWarehouseId ?? warehouses[0]?.id ?? '' } : {}) } : row)); }} className={`${inputClass} mt-1.5`}><option value="">Select product</option>{products.filter((item) => item.active).map((item) => <option key={item.id} value={item.id}>{item.name} · {item.sku}</option>)}</select></label>
            <label className="text-[9px] font-semibold uppercase tracking-wide text-muted">Quantity<input required type="number" min="1" step="1" value={line.quantity} onChange={(event) => setLine(index, 'quantity', event.target.value)} className={`${inputClass} mt-1.5`} /></label>
            {withPrice && <label className="text-[9px] font-semibold uppercase tracking-wide text-muted">{priceLabel}<input required type="number" min="0" step="1" value={line[valueKey]} onChange={(event) => setLine(index, valueKey, event.target.value)} className={`${inputClass} mt-1.5`} /></label>}
            {withWarehouse && <label className="text-[9px] font-semibold uppercase tracking-wide text-muted">Warehouse<select required value={line.warehouseId ?? warehouses[0]?.id ?? ''} onChange={(event) => setLine(index, 'warehouseId', event.target.value)} className={`${inputClass} mt-1.5`}>{warehouses.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>}
            <div className="flex items-center justify-between gap-2 sm:contents">{withPrice && <span className="text-[10px] font-semibold text-paper-2 sm:text-right">{product ? formatMoney((Number(line.quantity) || 0) * (Number(line[valueKey]) || 0)) : '—'}</span>}<button type="button" aria-label={`Remove product line ${index + 1}`} onClick={() => removeLine(index)} disabled={lines.length === 1} className="flex size-8 items-center justify-center text-muted hover:bg-red-950 hover:text-red-300 disabled:opacity-30"><Trash2 aria-hidden="true" size={14} /></button></div>
          </div>;
        })}
      </div>
      {withPrice && <div className="mt-2 flex justify-end gap-3 border-t border-ink-800 pt-2 font-mono text-[10px] uppercase tracking-wide"><span className="text-muted">Order total</span><span className="font-semibold text-lime-300">{formatMoney(total)}</span></div>}
    </div>
  );
}
