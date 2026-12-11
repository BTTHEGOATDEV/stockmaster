import { useMemo } from 'react';
import { useStockMaster } from '../../context/StockMasterProvider.jsx';
import { useToast } from '../../context/ToastProvider.jsx';
import Modal from '../common/Modal.jsx';
import RecordForm from './RecordForm.jsx';

const adjustmentTypes = ['Stock increase', 'Stock decrease', 'Damaged stock', 'Stock correction'];

export default function AdjustStockModal({ open, onClose, productId = '', warehouseId = '' }) {
  const { data, adjustStock } = useStockMaster();
  const notify = useToast();
  const initialValues = useMemo(() => ({
    productId,
    warehouseId: warehouseId || data.preferences.defaultWarehouseId,
    adjustmentType: 'Stock increase',
    quantity: 1,
    correctionDelta: '',
    reason: '',
    referenceDocument: '',
  }), [data.preferences.defaultWarehouseId, productId, warehouseId]);
  const fields = useMemo(() => [
    { key: 'productId', label: 'Product', type: 'select', required: true, placeholder: 'Select product', options: data.products.filter((item) => item.active).map((item) => ({ value: item.id, label: `${item.name} · ${item.sku}` })) },
    { key: 'warehouseId', label: 'Warehouse', type: 'select', required: true, options: data.warehouses.map((item) => ({ value: item.id, label: item.name })) },
    { key: 'adjustmentType', label: 'Adjustment type', type: 'select', required: true, options: adjustmentTypes },
    { key: 'quantity', label: 'Quantity (units)', type: 'number', min: 1, required: true },
    { key: 'correctionDelta', label: 'Correction direction', type: 'number', step: 1, placeholder: 'Use +5 or -5', hint: 'Only used for Stock correction. Enter a signed whole number matching the quantity.' },
    { key: 'reason', label: 'Reason', type: 'textarea', rows: 3, required: true, wide: true, placeholder: 'Explain the count, damage or operational reason.' },
    { key: 'referenceDocument', label: 'Reference document', placeholder: 'Optional: count sheet or internal reference', wide: true },
  ], [data.products, data.warehouses]);
  const submit = (values) => {
    const result = adjustStock(values);
    if (!result.ok) return result;
    notify(result.message ?? `${values.adjustmentType} recorded for ${result.record.productName}.`, result.message ? 'warning' : 'success');
    onClose();
    return result;
  };
  return (
    <Modal open={open} onClose={onClose} title="Adjust stock">
      <p className="mb-4 text-[10px] leading-5 text-muted">Each adjustment updates available inventory and creates a permanent entry in the local movement ledger.</p>
      <RecordForm key={`${open}-${productId}-${warehouseId}`} fields={fields} initialValues={initialValues} onSubmit={submit} onCancel={onClose} submitLabel="Record adjustment" />
    </Modal>
  );
}
