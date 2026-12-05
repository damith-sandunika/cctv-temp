import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UserRole } from '../types/auth';
import { createTicketSlice, type TicketSlice } from './slices/ticketSlice';
import { createInventorySlice, type InventorySlice } from './slices/inventorySlice';
import { createTechnicianSlice, type TechnicianSlice } from './slices/technicianSlice';
import { createReportSlice, type ReportSlice } from './slices/reportSlice';
import { createClientSlice, type ClientSlice } from './slices/clientSlice';
import { createRequestSlice, type RequestSlice } from './slices/requestSlice';
import { createAdminUserSlice, type AdminUserSlice } from './slices/adminUserSlice';
import { createSystemSlice, type SystemSlice } from './slices/systemSlice';
import { isLiveBackendSession, portalApi } from '../services/portalApi';
import { notifyApiError } from '../utils/apiError';

export type AppDataStore = TicketSlice &
  InventorySlice &
  TechnicianSlice &
  ReportSlice &
  ClientSlice &
  RequestSlice &
  AdminUserSlice &
  SystemSlice & {
    syncWithBackend: (role: UserRole | null) => Promise<void>;
    resetStoreData: () => void;
  };

export const useAppDataStore = create<AppDataStore>()(
  persist(
    (set, get, api) => ({
      ...createTicketSlice(set, get, api),
      ...createInventorySlice(set, get, api),
      ...createTechnicianSlice(set, get, api),
      ...createReportSlice(set, get, api),
      ...createClientSlice(set, get, api),
      ...createRequestSlice(set, get, api),
      ...createAdminUserSlice(set, get, api),
      ...createSystemSlice(set, get, api),
      resetStoreData: () => {
        set({
          tickets: [], inventory: [], technicians: [], techReports: [],
          clients: [], clientAssets: [], announcements: [], productRequests: [], adminUsers: [],
          backendConnected: false, lastSyncedAt: null,
        });
      },
      syncWithBackend: async (role) => {
        if (!role || !isLiveBackendSession() || get().isSyncing) return;
        set({ isSyncing: true });
        try {
          const snapshot = await portalApi.fetchSnapshotForRole(role);
          const settings = role === 'ROLE_SUPER_ADMIN' ? await portalApi.getSettings() : get().systemSettings;
          set({ ...snapshot, systemSettings: settings, backendConnected: true, lastSyncedAt: new Date().toISOString() });
        } catch (err) {
          set({ backendConnected: false });
          notifyApiError(err, 'Failed to sync data with backend server');
        } finally {
          set({ isSyncing: false });
        }
      },
    }),
    { name: 'lumina-portal-data-storage' }
  )
);
