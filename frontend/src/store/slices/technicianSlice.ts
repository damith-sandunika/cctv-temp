import type { StateCreator } from 'zustand';
import api from '../../services/api';
import { isLiveBackendSession } from '../../services/portalApi';
import { notifyApiError } from '../../utils/apiError';
import type { Technician, TechnicianStatus } from '../../types/technician';

export interface TechnicianCreateInput extends Omit<Technician, 'id' | 'employeeId' | 'activeJobsCount' | 'completedJobsCount' | 'averageRating'> {
  username?: string;
  password?: string;
}

export interface TechnicianSlice {
  technicians: Technician[];
  addTechnician: (tech: TechnicianCreateInput) => void;
  updateTechnician: (id: string, patch: Partial<Technician>) => void;
  updateTechnicianStatus: (id: string, status: TechnicianStatus) => void;
  deleteTechnician: (id: string) => void;
}

export const createTechnicianSlice: StateCreator<TechnicianSlice, [], [], TechnicianSlice> = (set, get) => ({
  technicians: [],
  addTechnician: (techData) => {
    const tempId = `tech-${Date.now()}`;
    const newTech: Technician = {
      ...techData, id: tempId, employeeId: `TECH-${Math.floor(100 + Math.random() * 900)}`,
      activeJobsCount: 0, completedJobsCount: 0, averageRating: 5.0,
    };
    set((s) => ({ technicians: [...s.technicians, newTech] }));
    if (isLiveBackendSession()) {
      api.post('/technicians', techData).then((res) => {
        const persisted = { ...res.data, id: String(res.data.id) };
        set((s) => ({ technicians: s.technicians.map((t) => (t.id === tempId ? persisted : t)) }));
      }).catch((err) => {
        set((s) => ({ technicians: s.technicians.filter((t) => t.id !== tempId) }));
        notifyApiError(err, 'Failed to save technician');
      });
    }
  },
  updateTechnician: (id, patch) => {
    const prev = get().technicians;
    set({ technicians: prev.map((t) => (t.id === id ? { ...t, ...patch } : t)) });
    if (isLiveBackendSession() && /^\d+$/.test(id)) {
      api.put(`/technicians/${id}`, patch).then((res) => {
        const persisted = { ...res.data, id: String(res.data.id) };
        set((s) => ({ technicians: s.technicians.map((t) => (t.id === id ? persisted : t)) }));
      }).catch((err) => { set({ technicians: prev }); notifyApiError(err, 'Failed to update technician'); });
    }
  },
  updateTechnicianStatus: (id, status) => {
    const prev = get().technicians;
    set({ technicians: prev.map((t) => (t.id === id ? { ...t, status } : t)) });
    if (isLiveBackendSession() && /^\d+$/.test(id)) {
      api.put(`/technicians/${id}/status`, null, { params: { status } })
        .catch((err) => { set({ technicians: prev }); notifyApiError(err, 'Failed to update status'); });
    }
  },
  deleteTechnician: (id) => {
    const prev = get().technicians;
    set({ technicians: prev.filter((t) => t.id !== id) });
    if (isLiveBackendSession() && /^\d+$/.test(id)) {
      api.delete(`/technicians/${id}`)
        .catch((err) => { set({ technicians: prev }); notifyApiError(err, 'Failed to delete technician'); });
    }
  },
});
