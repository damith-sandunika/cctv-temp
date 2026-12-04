import type { StateCreator } from 'zustand';
import api from '../../services/api';
import { isLiveBackendSession, type AdminUserAccount } from '../../services/portalApi';
import { notifyApiError } from '../../utils/apiError';

export interface AdminUserSlice {
  adminUsers: AdminUserAccount[];
  addAdminUser: (payload: { username: string; fullName: string; email: string; password: string; role: string }) => void;
  updateAdminUser: (id: string, payload: { fullName?: string; email?: string; role?: string; password?: string }) => void;
  toggleAdminUserStatus: (id: string) => void;
  deleteAdminUser: (id: string) => void;
}

export const createAdminUserSlice: StateCreator<AdminUserSlice, [], [], AdminUserSlice> = (set, get) => ({
  adminUsers: [],
  addAdminUser: (payload) => {
    if (!isLiveBackendSession()) return;
    api.post('/users/admins', payload).then((res) => {
      set((s) => ({ adminUsers: [...s.adminUsers, res.data] }));
    }).catch((err) => notifyApiError(err, 'Failed to create staff account'));
  },
  updateAdminUser: (id, payload) => {
    if (!isLiveBackendSession() || !/^\d+$/.test(id)) return;
    api.put(`/users/admins/${id}`, payload).then((res) => {
      set((s) => ({ adminUsers: s.adminUsers.map((u) => (u.id === id ? res.data : u)) }));
    }).catch((err) => notifyApiError(err, 'Failed to update staff account'));
  },
  toggleAdminUserStatus: (id) => {
    const prev = get().adminUsers;
    set({ adminUsers: prev.map((u) => (u.id === id ? { ...u, status: u.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE' } : u)) });
    if (isLiveBackendSession() && /^\d+$/.test(id)) {
      api.put(`/users/admins/${id}/toggle`).catch((err) => { set({ adminUsers: prev }); notifyApiError(err, 'Failed to toggle status'); });
    }
  },
  deleteAdminUser: (id) => {
    const prev = get().adminUsers;
    set({ adminUsers: prev.filter((u) => u.id !== id) });
    if (isLiveBackendSession() && /^\d+$/.test(id)) {
      api.delete(`/users/admins/${id}`).catch((err) => { set({ adminUsers: prev }); notifyApiError(err, 'Failed to delete staff account'); });
    }
  },
});
