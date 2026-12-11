import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  adjustStock as adjustStockOperation,
  completeTransfer,
  createPurchaseOrder as createPurchaseOrderOperation,
  createRecord as createRecordOperation,
  createSalesOrder as createSalesOrderOperation,
  createTransfer as createTransferOperation,
  deleteRecord as deleteRecordOperation,
  dispatchSalesOrder,
  receivePurchaseOrder as receivePurchaseOrderOperation,
  updatePreferences as updatePreferencesOperation,
  updatePurchaseOrder as updatePurchaseOrderOperation,
  updatePurchaseOrderStatus as updatePurchaseOrderStatusOperation,
  updateRecord as updateRecordOperation,
  updateSalesOrder as updateSalesOrderOperation,
  updateSalesOrderStatus as updateSalesOrderStatusOperation,
  updateTransfer as updateTransferOperation,
  updateTransferStatus as updateTransferStatusOperation,
} from '../data/stockmasterOperations.js';
import {
  loadStockMasterData,
  persistStockMasterData,
  resetStockMasterData,
} from '../data/stockmasterService.js';

const StockMasterContext = createContext(null);

export function StockMasterProvider({ children }) {
  const [loadState, setLoadState] = useState(() => loadStockMasterData());
  const run = useCallback((operation) => {
    if (!loadState.data) return { ok: false, error: 'StockMaster data is unavailable.' };
    try {
      const result = operation(loadState.data);
      const saved = persistStockMasterData(result.data);
      if (saved.status !== 'invalid') setLoadState(saved);
      return {
        ...result,
        ok: saved.status !== 'invalid',
        data: saved.data,
        error: saved.status === 'invalid' ? saved.message : null,
        message: saved.message,
      };
    } catch (error) {
      return {
        ok: false,
        error: error instanceof Error ? error.message : 'The change could not be saved.',
      };
    }
  }, [loadState.data]);
  const createRecord = useCallback((kind, input) => run((data) => createRecordOperation(data, kind, input)), [run]);
  const updateRecord = useCallback((kind, id, updates) => run((data) => updateRecordOperation(data, kind, id, updates)), [run]);
  const deleteRecord = useCallback((kind, id) => run((data) => deleteRecordOperation(data, kind, id)), [run]);
  const adjustStock = useCallback((input) => run((data) => adjustStockOperation(data, input)), [run]);
  const createPurchaseOrder = useCallback((input) => run((data) => createPurchaseOrderOperation(data, input)), [run]);
  const updatePurchaseOrder = useCallback((id, updates) => run((data) => updatePurchaseOrderOperation(data, id, updates)), [run]);
  const updatePurchaseOrderStatus = useCallback((id, status) => run((data) => updatePurchaseOrderStatusOperation(data, id, status)), [run]);
  const receivePurchaseOrder = useCallback((id) => run((data) => receivePurchaseOrderOperation(data, id)), [run]);
  const createSalesOrder = useCallback((input) => run((data) => createSalesOrderOperation(data, input)), [run]);
  const updateSalesOrder = useCallback((id, updates) => run((data) => updateSalesOrderOperation(data, id, updates)), [run]);
  const updateSalesOrderStatus = useCallback((id, status) => run((data) => updateSalesOrderStatusOperation(data, id, status)), [run]);
  const dispatchOrder = useCallback((id) => run((data) => dispatchSalesOrder(data, id)), [run]);
  const createTransfer = useCallback((input) => run((data) => createTransferOperation(data, input)), [run]);
  const updateTransfer = useCallback((id, updates) => run((data) => updateTransferOperation(data, id, updates)), [run]);
  const updateTransferStatus = useCallback((id, status) => run((data) => updateTransferStatusOperation(data, id, status)), [run]);
  const completeStockTransfer = useCallback((id) => run((data) => completeTransfer(data, id)), [run]);
  const updatePreferences = useCallback((updates) => run((data) => updatePreferencesOperation(data, updates)), [run]);
  const restoreSampleData = useCallback(() => {
    const restored = resetStockMasterData();
    setLoadState(restored);
    return restored;
  }, []);

  const value = useMemo(() => ({
    ...loadState,
    createRecord,
    updateRecord,
    deleteRecord,
    adjustStock,
    createPurchaseOrder,
    updatePurchaseOrder,
    updatePurchaseOrderStatus,
    receivePurchaseOrder,
    createSalesOrder,
    updateSalesOrder,
    updateSalesOrderStatus,
    dispatchOrder,
    createTransfer,
    updateTransfer,
    updateTransferStatus,
    completeStockTransfer,
    updatePreferences,
    restoreSampleData,
  }), [
    loadState, createRecord, updateRecord, deleteRecord, adjustStock,
    createPurchaseOrder, updatePurchaseOrder, updatePurchaseOrderStatus, receivePurchaseOrder,
    createSalesOrder, updateSalesOrder, updateSalesOrderStatus, dispatchOrder,
    createTransfer, updateTransfer, updateTransferStatus, completeStockTransfer,
    updatePreferences, restoreSampleData,
  ]);
  return <StockMasterContext.Provider value={value}>{children}</StockMasterContext.Provider>;
}

export function useStockMaster() {
  const value = useContext(StockMasterContext);
  if (!value) throw new Error('useStockMaster must be used within a StockMasterProvider.');
  return value;
}
