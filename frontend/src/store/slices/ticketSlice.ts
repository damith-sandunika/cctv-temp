import type { StateCreator } from 'zustand';
import api from '../../services/api';
import { isLiveBackendSession } from '../../services/portalApi';
import { mapTicketFromApi } from '../../services/portalMappers';
import { notifyApiError } from '../../utils/apiError';
import type { ServiceTicket, TicketStatus, TicketPriority } from '../../types/ticket';

export interface TicketSlice {
  tickets: ServiceTicket[];
  addTicket: (ticket: Omit<ServiceTicket, 'id' | 'ticketNumber' | 'createdAt' | 'updatedAt'>) => ServiceTicket;
  updateTicket: (id: string, patch: Partial<ServiceTicket>) => void;
  updateTicketStatus: (id: string, status: TicketStatus, notes?: string) => void;
  assignTechnician: (ticketId: string, techId: string, techName: string, techPhone: string, priority?: TicketPriority) => void;
  deleteTicket: (id: string) => void;
}

const stamp = () => new Date().toISOString().replace('T', ' ').substring(0, 16);

export const createTicketSlice: StateCreator<TicketSlice, [], [], TicketSlice> = (set, get) => ({
  tickets: [],
  addTicket: (newTicketData) => {
    const tempId = `tkt-${Date.now()}`;
    const ticketNumber = `TKT-${Math.floor(10000 + Math.random() * 90000)}`;
    const now = stamp();
    const created: ServiceTicket = { ...newTicketData, id: tempId, ticketNumber, createdAt: now, updatedAt: now };
    set((s) => ({ tickets: [created, ...s.tickets] }));
    if (isLiveBackendSession()) {
      api.post('/tickets', { ...newTicketData, ticketNumber }).then((res) => {
        const persisted = mapTicketFromApi(res.data);
        set((s) => ({ tickets: s.tickets.map((t) => (t.id === tempId ? persisted : t)) }));
      }).catch((err) => {
        set((s) => ({ tickets: s.tickets.filter((t) => t.id !== tempId) }));
        notifyApiError(err, 'Failed to submit service ticket');
      });
    }
    return created;
  },
  updateTicket: (id, patch) => {
    const prev = get().tickets;
    set({ tickets: prev.map((t) => (t.id === id ? { ...t, ...patch, updatedAt: stamp() } : t)) });
    if (isLiveBackendSession() && /^\d+$/.test(id)) {
      api.put(`/tickets/${id}`, patch).then((res) => {
        const persisted = mapTicketFromApi(res.data);
        set((s) => ({ tickets: s.tickets.map((t) => (t.id === id ? persisted : t)) }));
      }).catch((err) => { set({ tickets: prev }); notifyApiError(err, 'Failed to update ticket'); });
    }
  },
  updateTicketStatus: (id, status, notes) => {
    const prev = get().tickets;
    set({ tickets: prev.map((t) => (t.id === id ? { ...t, status, resolutionNotes: notes ?? t.resolutionNotes, updatedAt: stamp() } : t)) });
    if (isLiveBackendSession() && /^\d+$/.test(id)) {
      api.put(`/tickets/${id}`, { status, resolutionNotes: notes })
        .catch((err) => { set({ tickets: prev }); notifyApiError(err, 'Failed to update ticket status'); });
    }
  },
  assignTechnician: (ticketId, techId, techName, techPhone, priority) => {
    const prev = get().tickets;
    set({
      tickets: prev.map((t) =>
        t.id === ticketId ? { ...t, status: 'ASSIGNED' as TicketStatus, assignedTechnicianId: techId, assignedTechnicianName: techName, assignedTechnicianPhone: techPhone, priority: priority || t.priority, updatedAt: stamp() } : t
      ),
    });
    if (isLiveBackendSession() && /^\d+$/.test(ticketId)) {
      api.put(`/tickets/${ticketId}`, { status: 'ASSIGNED', assignedTechnicianId: techId, assignedTechnicianName: techName, assignedTechnicianPhone: techPhone, priority })
        .catch((err) => { set({ tickets: prev }); notifyApiError(err, 'Failed to assign technician'); });
    }
  },
  deleteTicket: (id) => {
    const prev = get().tickets;
    set({ tickets: prev.filter((t) => t.id !== id) });
    if (isLiveBackendSession() && /^\d+$/.test(id)) {
      api.delete(`/tickets/${id}`).catch((err) => { set({ tickets: prev }); notifyApiError(err, 'Failed to delete ticket'); });
    }
  },
});
