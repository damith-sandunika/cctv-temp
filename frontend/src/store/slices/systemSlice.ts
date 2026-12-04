import type { StateCreator } from 'zustand';
import api from '../../services/api';
import { isLiveBackendSession, portalApi, type SystemSettingsPayload } from '../../services/portalApi';
import { notifyApiError } from '../../utils/apiError';
import type { SystemAnnouncement } from '../../types/client';

export interface SystemSlice {
  systemSettings: SystemSettingsPayload;
  announcements: SystemAnnouncement[];
  backendConnected: boolean;
  isSyncing: boolean;
  lastSyncedAt: string | null;
  globalSearchQuery: string;
  setGlobalSearchQuery: (q: string) => void;
  updateSystemSettings: (next: SystemSettingsPayload) => Promise<void>;
  loadSystemSettings: () => Promise<void>;
  addAnnouncement: (ann: Omit<SystemAnnouncement, 'id'>) => void;
  updateAnnouncement: (id: string, patch: Partial<SystemAnnouncement>) => void;
  deleteAnnouncement: (id: string) => void;
}

const DEFAULT_SETTINGS: SystemSettingsPayload = {
  jwtExpiryHours: 24, backupFrequency: 'DAILY', emailAlerts: true, lowStockThreshold: 5, databaseStatus: 'Connecting...',
};

export const createSystemSlice: StateCreator<SystemSlice, [], [], SystemSlice> = (set, get) => ({
  systemSettings: DEFAULT_SETTINGS,
  announcements: [],
  backendConnected: false,
  isSyncing: false,
  lastSyncedAt: null,
  globalSearchQuery: '',
  setGlobalSearchQuery: (q) => set({ globalSearchQuery: q }),
  updateSystemSettings: async (next) => {
    set({ systemSettings: next });
    if (isLiveBackendSession()) {
      try {
        const saved = await portalApi.saveSettings(next);
        set({ systemSettings: saved, backendConnected: true });
      } catch (err) { notifyApiError(err, 'Failed to save system settings'); }
    }
  },
  loadSystemSettings: async () => {
    if (!isLiveBackendSession()) return;
    try {
      const loaded = await portalApi.getSettings();
      set({ systemSettings: loaded, backendConnected: true });
    } catch { set({ backendConnected: false }); }
  },
  addAnnouncement: (ann) => {
    const tempId = `ann-${Date.now()}`;
    set((s) => ({ announcements: [{ ...ann, id: tempId }, ...s.announcements] }));
    if (isLiveBackendSession()) {
      api.post('/announcements', { ...ann, isActive: true }).then((res) => {
        const persisted = { ...res.data, id: String(res.data.id) };
        set((s) => ({ announcements: s.announcements.map((a) => (a.id === tempId ? persisted : a)) }));
      }).catch((err) => {
        set((s) => ({ announcements: s.announcements.filter((a) => a.id !== tempId) }));
        notifyApiError(err, 'Failed to publish announcement');
      });
    }
  },
  updateAnnouncement: (id, patch) => {
    const prev = get().announcements;
    set({ announcements: prev.map((a) => (a.id === id ? { ...a, ...patch } : a)) });
    if (isLiveBackendSession() && /^\d+$/.test(id)) {
      api.put(`/announcements/${id}`, patch).then((res) => {
        const persisted = { ...res.data, id: String(res.data.id) };
        set((s) => ({ announcements: s.announcements.map((a) => (a.id === id ? persisted : a)) }));
      }).catch((err) => { set({ announcements: prev }); notifyApiError(err, 'Failed to update announcement'); });
    }
  },
  deleteAnnouncement: (id) => {
    const prev = get().announcements;
    set({ announcements: prev.filter((a) => a.id !== id) });
    if (isLiveBackendSession() && /^\d+$/.test(id)) {
      api.delete(`/announcements/${id}`).catch((err) => { set({ announcements: prev }); notifyApiError(err, 'Failed to delete announcement'); });
    }
  },
});
