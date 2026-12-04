import type { StateCreator } from 'zustand';
import api from '../../services/api';
import { isLiveBackendSession } from '../../services/portalApi';
import { mapReportFromApi } from '../../services/portalMappers';
import { notifyApiError } from '../../utils/apiError';
import type { TechnicianReport } from '../../types/technician';

export interface ReportSlice {
  techReports: TechnicianReport[];
  addTechnicianReport: (report: Omit<TechnicianReport, 'id' | 'reportNumber' | 'createdAt'>) => void;
  updateTechnicianReport: (id: string, patch: Partial<TechnicianReport>) => void;
  updateReportStatus: (id: string, status: 'APPROVED' | 'REJECTED') => void;
  deleteTechnicianReport: (id: string) => void;
}

export const createReportSlice: StateCreator<ReportSlice, [], [], ReportSlice> = (set, get) => ({
  techReports: [],
  addTechnicianReport: (reportData) => {
    const tempId = `rep-${Date.now()}`;
    const reportNumber = `TR-${Math.floor(10000 + Math.random() * 90000)}`;
    const newReport: TechnicianReport = {
      ...reportData, id: tempId, reportNumber, createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
    };
    set((s) => ({ techReports: [newReport, ...s.techReports] }));
    if (isLiveBackendSession()) {
      api.post('/technical-reports', { ...reportData, reportNumber, partsUsedJson: JSON.stringify(reportData.partsUsed || []) }).then((res) => {
        const persisted = mapReportFromApi(res.data);
        set((s) => ({ techReports: s.techReports.map((r) => (r.id === tempId ? persisted : r)) }));
      }).catch((err) => {
        set((s) => ({ techReports: s.techReports.filter((r) => r.id !== tempId) }));
        notifyApiError(err, 'Failed to submit technical report');
      });
    }
  },
  updateTechnicianReport: (id, patch) => {
    const prev = get().techReports;
    set({ techReports: prev.map((r) => (r.id === id ? { ...r, ...patch } : r)) });
    if (isLiveBackendSession() && /^\d+$/.test(id)) {
      const body = patch.partsUsed ? { ...patch, partsUsedJson: JSON.stringify(patch.partsUsed) } : patch;
      api.put(`/technical-reports/${id}`, body).then((res) => {
        const persisted = mapReportFromApi(res.data);
        set((s) => ({ techReports: s.techReports.map((r) => (r.id === id ? persisted : r)) }));
      }).catch((err) => { set({ techReports: prev }); notifyApiError(err, 'Failed to update report'); });
    }
  },
  updateReportStatus: (id, status) => {
    const prev = get().techReports;
    set({ techReports: prev.map((r) => (r.id === id ? { ...r, status } : r)) });
    if (isLiveBackendSession() && /^\d+$/.test(id)) {
      api.put(`/technical-reports/${id}/status`, null, { params: { status } })
        .catch((err) => { set({ techReports: prev }); notifyApiError(err, 'Failed to update report status'); });
    }
  },
  deleteTechnicianReport: (id) => {
    const prev = get().techReports;
    set({ techReports: prev.filter((r) => r.id !== id) });
    if (isLiveBackendSession() && /^\d+$/.test(id)) {
      api.delete(`/technical-reports/${id}`).catch((err) => { set({ techReports: prev }); notifyApiError(err, 'Failed to delete report'); });
    }
  },
});
