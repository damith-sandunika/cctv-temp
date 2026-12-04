import type { StateCreator } from 'zustand';
import api from '../../services/api';
import { isLiveBackendSession } from '../../services/portalApi';
import { mapProductFromApi } from '../../services/portalMappers';
import { notifyApiError } from '../../utils/apiError';
import type { InventoryProduct, StockStatus, StockTransactionType } from '../../types/inventory';

export interface InventorySlice {
  inventory: InventoryProduct[];
  addProduct: (product: Omit<InventoryProduct, 'id' | 'sku' | 'status'>) => void;
  updateProduct: (id: string, patch: Partial<Omit<InventoryProduct, 'id' | 'status'>>) => void;
  updateStock: (id: string, delta: number, type: StockTransactionType) => void;
  deleteProduct: (id: string) => void;
}

const calcStatus = (stock: number, limit: number): StockStatus =>
  stock <= 0 ? 'OUT_OF_STOCK' : stock <= limit ? 'LOW_STOCK' : 'IN_STOCK';

export const createInventorySlice: StateCreator<InventorySlice, [], [], InventorySlice> = (set, get) => ({
  inventory: [],
  addProduct: (productData) => {
    const tempId = `prod-${Date.now()}`;
    const sku = `SKU-${Math.floor(1000 + Math.random() * 9000)}`;
    const newProduct: InventoryProduct = {
      ...productData, id: tempId, sku, status: calcStatus(productData.currentStock, productData.thresholdLimit),
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    };
    set((s) => ({ inventory: [newProduct, ...s.inventory] }));
    if (isLiveBackendSession()) {
      api.post('/products', { ...productData, sku }).then((res) => {
        const persisted = mapProductFromApi(res.data);
        set((s) => ({ inventory: s.inventory.map((p) => (p.id === tempId ? persisted : p)) }));
      }).catch((err) => {
        set((s) => ({ inventory: s.inventory.filter((p) => p.id !== tempId) }));
        notifyApiError(err, 'Failed to save product');
      });
    }
  },
  updateProduct: (id, patch) => {
    const prev = get().inventory;
    set({
      inventory: prev.map((item) => {
        if (item.id !== id) return item;
        const merged = { ...item, ...patch };
        return { ...merged, status: calcStatus(merged.currentStock, merged.thresholdLimit), updatedAt: new Date().toISOString() };
      }),
    });
    if (isLiveBackendSession() && /^\d+$/.test(id)) {
      api.put(`/products/${id}`, patch).then((res) => {
        const persisted = mapProductFromApi(res.data);
        set((s) => ({ inventory: s.inventory.map((p) => (p.id === id ? persisted : p)) }));
      }).catch((err) => { set({ inventory: prev }); notifyApiError(err, 'Failed to update product'); });
    }
  },
  updateStock: (id, delta, _type) => {
    const prev = get().inventory;
    set({
      inventory: prev.map((item) => {
        if (item.id !== id) return item;
        const newStock = Math.max(0, item.currentStock + delta);
        return { ...item, currentStock: newStock, status: calcStatus(newStock, item.thresholdLimit), updatedAt: new Date().toISOString() };
      }),
    });
    if (isLiveBackendSession() && /^\d+$/.test(id)) {
      api.put(`/products/${id}/stock`, null, { params: { delta } })
        .catch((err) => { set({ inventory: prev }); notifyApiError(err, 'Failed to adjust stock'); });
    }
  },
  deleteProduct: (id) => {
    const prev = get().inventory;
    set({ inventory: prev.filter((p) => p.id !== id) });
    if (isLiveBackendSession() && /^\d+$/.test(id)) {
      api.delete(`/products/${id}`).catch((err) => { set({ inventory: prev }); notifyApiError(err, 'Failed to delete product'); });
    }
  },
});
