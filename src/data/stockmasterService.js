import { createSampleData } from './sampleData.js';
import { validateStockMasterData } from './validateStockMasterData.js';

export const STOCKMASTER_STORAGE_KEY = 'stockmaster:v1';

function getStorage() {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

function validStorage(storage) {
  return storage && typeof storage.getItem === 'function' && typeof storage.setItem === 'function';
}

function result(data, status, message = null, source = null) {
  return { data, status, message, source };
}

function save(data, storage) {
  const validation = validateStockMasterData(data);
  if (!validation.valid) {
    return result(data, 'invalid', `The change was not saved: ${validation.errors[0]}`, 'invalid');
  }
  if (!validStorage(storage)) {
    return result(data, 'unavailable', 'Browser storage is unavailable. Changes are available for this session only.', 'memory');
  }
  try {
    storage.setItem(STOCKMASTER_STORAGE_KEY, JSON.stringify(data));
    return result(data, 'ready', null, 'saved');
  } catch {
    return result(data, 'unavailable', 'Browser storage could not save this change. It is available for this session only.', 'memory');
  }
}

export function loadStockMasterData(storage = getStorage()) {
  if (!validStorage(storage)) {
    return result(createSampleData(), 'unavailable', 'Browser storage is unavailable. Sample data is available for this session only.', 'memory');
  }
  let stored;
  try {
    stored = storage.getItem(STOCKMASTER_STORAGE_KEY);
  } catch {
    return result(createSampleData(), 'unavailable', 'Browser storage could not be read. Sample data is available for this session only.', 'memory');
  }
  if (stored === null) {
    const sample = createSampleData();
    const seeded = save(sample, storage);
    return seeded.status === 'ready' ? { ...seeded, source: 'seeded' } : seeded;
  }
  let data;
  try {
    data = JSON.parse(stored);
  } catch {
    return result(null, 'invalid', 'Saved StockMaster data is not valid JSON. It has been left untouched; restore sample data to replace it.', 'invalid');
  }
  const validation = validateStockMasterData(data);
  if (!validation.valid) {
    return result(null, 'invalid', `Saved StockMaster data is malformed. It has been left untouched; restore sample data to replace it. ${validation.errors[0]}`, 'invalid');
  }
  return result(data, 'ready', null, 'saved');
}

export function persistStockMasterData(data, storage = getStorage()) {
  return save(data, storage);
}

export function resetStockMasterData(storage = getStorage()) {
  const data = createSampleData();
  const saved = save(data, storage);
  return saved.status === 'ready' ? { ...saved, source: 'seeded' } : saved;
}
