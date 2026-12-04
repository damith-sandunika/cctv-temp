import type { StateCreator } from 'zustand';
import api from '../../services/api';
import { isLiveBackendSession } from '../../services/portalApi';
import { notifyApiError } from '../../utils/apiError';
import type { ClientProfile, CustomerAsset } from '../../types/client';

export interface ClientCreateInput extends Omit<ClientProfile, 'id' | 'clientCode' | 'registeredDate' | 'registeredAssetsCount' | 'activeTicketsCount'> {
  username?: string;
  password?: string;
}

export interface ClientSlice {
  clients: ClientProfile[];
  clientAssets: CustomerAsset[];
  addClient: (client: ClientCreateInput) => void;
  updateClient: (id: string, patch: Partial<ClientProfile>) => void;
  deleteClient: (id: string) => void;
  addCustomerAsset: (asset: Omit<CustomerAsset, 'id'>) => void;
  updateCustomerAsset: (id: string, patch: Partial<CustomerAsset>) => void;
  deleteCustomerAsset: (id: string) => void;
}

export const createClientSlice: StateCreator<ClientSlice, [], [], ClientSlice> = (set, get) => ({
  clients: [],
  clientAssets: [],
  addClient: (clientData) => {
    const tempId = `cli-${Date.now()}`;
    const newClient: ClientProfile = {
      ...clientData, id: tempId, clientCode: `CLI-${Math.floor(100 + Math.random() * 900)}`,
      registeredDate: new Date().toISOString().substring(0, 10), registeredAssetsCount: 0, activeTicketsCount: 0,
    };
    set((s) => ({ clients: [...s.clients, newClient] }));
    if (isLiveBackendSession()) {
      api.post('/clients', clientData).then((res) => {
        const persisted = { ...res.data, id: String(res.data.id) };
        set((s) => ({ clients: s.clients.map((c) => (c.id === tempId ? persisted : c)) }));
      }).catch((err) => {
        set((s) => ({ clients: s.clients.filter((c) => c.id !== tempId) }));
        notifyApiError(err, 'Failed to save client to database');
      });
    }
  },
  updateClient: (id, patch) => {
    const prev = get().clients;
    set({ clients: prev.map((c) => (c.id === id ? { ...c, ...patch } : c)) });
    if (isLiveBackendSession() && /^\d+$/.test(id)) {
      api.put(`/clients/${id}`, patch).then((res) => {
        const persisted = { ...res.data, id: String(res.data.id) };
        set((s) => ({ clients: s.clients.map((c) => (c.id === id ? persisted : c)) }));
      }).catch((err) => { set({ clients: prev }); notifyApiError(err, 'Failed to update client'); });
    }
  },
  deleteClient: (id) => {
    const prev = get().clients;
    set({ clients: prev.filter((c) => c.id !== id) });
    if (isLiveBackendSession() && /^\d+$/.test(id)) {
      api.delete(`/clients/${id}`).catch((err) => { set({ clients: prev }); notifyApiError(err, 'Failed to delete client'); });
    }
  },
  addCustomerAsset: (assetData) => {
    const tempId = `ast-${Date.now()}`;
    set((s) => ({ clientAssets: [...s.clientAssets, { ...assetData, id: tempId }] }));
    if (isLiveBackendSession()) {
      api.post('/assets', assetData).then((res) => {
        const persisted = { ...res.data, id: String(res.data.id) };
        set((s) => ({ clientAssets: s.clientAssets.map((a) => (a.id === tempId ? persisted : a)) }));
      }).catch((err) => {
        set((s) => ({ clientAssets: s.clientAssets.filter((a) => a.id !== tempId) }));
        notifyApiError(err, 'Failed to save equipment');
      });
    }
  },
  updateCustomerAsset: (id, patch) => {
    const prev = get().clientAssets;
    set({ clientAssets: prev.map((a) => (a.id === id ? { ...a, ...patch } : a)) });
    if (isLiveBackendSession() && /^\d+$/.test(id)) {
      api.put(`/assets/${id}`, patch).then((res) => {
        const persisted = { ...res.data, id: String(res.data.id) };
        set((s) => ({ clientAssets: s.clientAssets.map((a) => (a.id === id ? persisted : a)) }));
      }).catch((err) => { set({ clientAssets: prev }); notifyApiError(err, 'Failed to update equipment'); });
    }
  },
  deleteCustomerAsset: (id) => {
    const prev = get().clientAssets;
    set({ clientAssets: prev.filter((a) => a.id !== id) });
    if (isLiveBackendSession() && /^\d+$/.test(id)) {
      api.delete(`/assets/${id}`).catch((err) => { set({ clientAssets: prev }); notifyApiError(err, 'Failed to delete equipment'); });
    }
  },
});
