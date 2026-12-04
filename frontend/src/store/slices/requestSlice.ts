import type { StateCreator } from 'zustand';
import api from '../../services/api';
import { isLiveBackendSession } from '../../services/portalApi';
import { mapRequestFromApi } from '../../services/portalMappers';
import { notifyApiError } from '../../utils/apiError';
import type { ProductRequest, ProductRequestStatus } from '../../types/productRequest';

export interface RequestSlice {
  productRequests: ProductRequest[];
  addProductRequest: (request: Omit<ProductRequest, 'id' | 'requestNumber' | 'createdAt'>) => void;
  updateProductRequest: (id: string, patch: Partial<ProductRequest>) => void;
  updateRequestStatus: (id: string, status: ProductRequestStatus, reviewerName: string, notes?: string) => void;
  deleteProductRequest: (id: string) => void;
}

export const createRequestSlice: StateCreator<RequestSlice, [], [], RequestSlice> = (set, get) => ({
  productRequests: [],
  addProductRequest: (reqData) => {
    const tempId = `pr-${Date.now()}`;
    const requestNumber = `REQ-${Math.floor(1000 + Math.random() * 9000)}`;
    const newReq: ProductRequest = { ...reqData, id: tempId, requestNumber, createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16) };
    set((s) => ({ productRequests: [newReq, ...s.productRequests] }));
    if (isLiveBackendSession()) {
      api.post('/product-requests', { ...reqData, requestNumber, requestedItemsJson: JSON.stringify(reqData.items || []) }).then((res) => {
        const persisted = mapRequestFromApi(res.data);
        set((s) => ({ productRequests: s.productRequests.map((r) => (r.id === tempId ? persisted : r)) }));
      }).catch((err) => {
        set((s) => ({ productRequests: s.productRequests.filter((r) => r.id !== tempId) }));
        notifyApiError(err, 'Failed to submit product request');
      });
    }
  },
  updateProductRequest: (id, patch) => {
    const prev = get().productRequests;
    set({ productRequests: prev.map((r) => (r.id === id ? { ...r, ...patch } : r)) });
    if (isLiveBackendSession() && /^\d+$/.test(id)) {
      const body = patch.items ? { ...patch, requestedItemsJson: JSON.stringify(patch.items) } : patch;
      api.put(`/product-requests/${id}`, body).then((res) => {
        const persisted = mapRequestFromApi(res.data);
        set((s) => ({ productRequests: s.productRequests.map((r) => (r.id === id ? persisted : r)) }));
      }).catch((err) => { set({ productRequests: prev }); notifyApiError(err, 'Failed to update product request'); });
    }
  },
  updateRequestStatus: (id, status, reviewerName, notes) => {
    const prev = get().productRequests;
    const now = new Date().toISOString().replace('T', ' ').substring(0, 16);
    set({ productRequests: prev.map((req) => (req.id === id ? { ...req, status, reviewedBy: reviewerName, reviewedAt: now, adminNotes: notes ?? req.adminNotes } : req)) });
    if (isLiveBackendSession() && /^\d+$/.test(id)) {
      api.put(`/product-requests/${id}/status`, null, { params: { status, reviewer: reviewerName, notes } })
        .catch((err) => { set({ productRequests: prev }); notifyApiError(err, 'Failed to update request status'); });
    }
  },
  deleteProductRequest: (id) => {
    const prev = get().productRequests;
    set({ productRequests: prev.filter((r) => r.id !== id) });
    if (isLiveBackendSession() && /^\d+$/.test(id)) {
      api.delete(`/product-requests/${id}`).catch((err) => { set({ productRequests: prev }); notifyApiError(err, 'Failed to delete product request'); });
    }
  },
});
