import api from './api';
import type { UserRole } from '../types/auth';
import type { ClientProfile, CustomerAsset, SystemAnnouncement } from '../types/client';
import type { Technician } from '../types/technician';
import { mapProductFromApi, mapReportFromApi, mapRequestFromApi, mapTicketFromApi } from './portalMappers';

export interface AdminUserAccount {
  id: string;
  username: string;
  name: string;
  email: string;
  role: string;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface SystemSettingsPayload {
  jwtExpiryHours: number;
  backupFrequency: string;
  emailAlerts: boolean;
  lowStockThreshold: number;
  databaseStatus?: string;
}

export const isLiveBackendSession = (): boolean => Boolean(localStorage.getItem('lumina_token'));

export const portalApi = {
  async fetchSnapshotForRole(role: UserRole) {
    const isAdmin = role === 'ROLE_ADMIN' || role === 'ROLE_SUPER_ADMIN';
    const isSuper = role === 'ROLE_SUPER_ADMIN';
    const isTech = role === 'ROLE_TECHNICIAN';
    const isClient = role === 'ROLE_CLIENT';

    const [tRes, pRes, rRes, aRes, cRes, assetRes, techRes, repRes, admRes] = await Promise.all([
      api.get('/tickets'),
      api.get('/products'),
      api.get('/product-requests'),
      api.get('/announcements'),
      isAdmin || isClient ? api.get('/clients') : Promise.resolve({ data: [] }),
      isAdmin || isClient ? api.get('/assets') : Promise.resolve({ data: [] }),
      isAdmin ? api.get('/technicians') : Promise.resolve({ data: [] }),
      isAdmin || isTech ? api.get('/technical-reports') : Promise.resolve({ data: [] }),
      isSuper ? api.get('/users/admins') : Promise.resolve({ data: [] }),
    ]);

    return {
      tickets: (tRes.data as Record<string, unknown>[]).map(mapTicketFromApi),
      inventory: (pRes.data as Record<string, unknown>[]).map(mapProductFromApi),
      productRequests: (rRes.data as Record<string, unknown>[]).map(mapRequestFromApi),
      announcements: (aRes.data as Record<string, unknown>[]).map((n) => ({ ...(n as unknown as SystemAnnouncement), id: String(n.id) })),
      clients: (cRes.data as Record<string, unknown>[]).map((c) => ({ ...(c as unknown as ClientProfile), id: String(c.id) })),
      clientAssets: (assetRes.data as Record<string, unknown>[]).map((a) => ({ ...(a as unknown as CustomerAsset), id: String(a.id) })),
      technicians: (techRes.data as Record<string, unknown>[]).map((t) => ({ ...(t as unknown as Technician), id: String(t.id) })),
      techReports: (repRes.data as Record<string, unknown>[]).map(mapReportFromApi),
      adminUsers: admRes.data as AdminUserAccount[],
    };
  },
  getSettings: async (): Promise<SystemSettingsPayload> => (await api.get('/settings')).data,
  saveSettings: async (payload: SystemSettingsPayload): Promise<SystemSettingsPayload> => (await api.put('/settings', payload)).data,
};
